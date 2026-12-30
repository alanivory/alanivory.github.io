# ============================================================
# Canopy height from airborne lidar
# San Felasco Hammock Preserve State Park, Alachua County, Florida
#
# Author : Alan Ivory, University of Florida
# Data   : USGS 3D Elevation Program (3DEP) lidar, survey "FL_Peninsular_FDEM_Alachua_2018",
#          read from the public Entwine copy: https://registry.opendata.aws/usgs-lidar/
# Method : ground points -> terrain -> height above ground -> 1 m canopy height model.
#          lidR package: Roussel JR et al. (2020) Remote Sensing of Environment 251: 112061.
#          https://doi.org/10.1016/j.rse.2020.112061
# Units  : metres, in UTM zone 17N (EPSG:32617). Section 3 prints the ground elevation as a check:
#          about 37 to 58 m here. Values near 120 to 190 would mean the file is in feet.
#
# Run    : install.packages(c("lidR", "terra", "sf", "jsonlite", "ggplot2", "RCSF"))
#          Rscript canopy-height-san-felasco.R        (about 1 to 3 minutes, needs internet)
# Output : canopy-height-san-felasco.png and canopy-height-san-felasco.tif
# ============================================================
suppressPackageStartupMessages({
  library(lidR); library(terra); library(sf); library(jsonlite); library(ggplot2)
})

options(lidR.progress = FALSE)

# ---------- 1. settings ----------
survey  <- "https://s3-us-west-2.amazonaws.com/usgs-lidar-public/FL_Peninsular_FDEM_Alachua_2018"
centre  <- c(lon = -82.4600, lat = 29.7220)   # degrees, inside the park
side_m  <- 400                                # width of the square study area, metres
depth   <- 11                                 # deepest octree level to read (higher = more points)
utm     <- 32617                              # EPSG code, UTM zone 17N, metres
gap_ht  <- 5                                  # canopy lower than this (m) counts as a gap

# ---------- 2. download only the blocks that touch the study area ----------
pt   <- st_transform(st_sfc(st_point(centre), crs = 4326), utm)
area <- st_buffer(pt, side_m / 2, endCapStyle = "SQUARE")
wide <- st_buffer(pt, side_m / 2 + 20, endCapStyle = "SQUARE")   # 20 m margin, trimmed later
box  <- st_bbox(st_transform(wide, 3857))                        # the survey is stored in web Mercator

ept  <- fromJSON(paste0(survey, "/ept.json"))
b    <- ept$bounds; edge <- b[4] - b[1]
hits <- function(key) {                       # does this block overlap the study area?
  k <- as.numeric(strsplit(key, "-")[[1]]); s <- edge / 2^k[1]
  x <- b[1] + k[2] * s; y <- b[2] + k[3] * s
  x < box["xmax"] && x + s > box["xmin"] && y < box["ymax"] && y + s > box["ymin"]
}
blocks <- character(0); todo <- "0-0-0-0"; opened <- character(0)
while (length(todo)) {                        # the index is split over several small files
  key <- todo[1]; todo <- todo[-1]; opened <- c(opened, key)
  h <- unlist(fromJSON(paste0(survey, "/ept-hierarchy/", key, ".json")))
  h <- h[vapply(names(h), hits, TRUE)]
  h <- h[as.numeric(sub("-.*", "", names(h))) <= depth]
  todo   <- union(todo, setdiff(names(h)[h == -1], opened))      # -1 means "continued in another file"
  blocks <- union(blocks, names(h)[h > 0])
}
folder <- file.path(tempdir(), "blocks"); dir.create(folder, showWarnings = FALSE)
files  <- file.path(folder, paste0(blocks, ".laz"))
message("Downloading ", length(blocks), " blocks")
options(timeout = 300)
download.file(paste0(survey, "/ept-data/", blocks, ".laz"), files, method = "libcurl", quiet = TRUE, mode = "wb")

parts <- lapply(files, function(f) {
  p <- readLAS(f, select = "xyzrnc", filter = sprintf("-drop_class 7 18 -keep_xy %f %f %f %f", box["xmin"], box["ymin"], box["xmax"], box["ymax"]))
  if (is.empty(p)) NULL else { st_crs(p) <- 3857; p }
})
las <- do.call(rbind, parts[!vapply(parts, is.null, TRUE)])
las <- st_transform(las, st_crs(utm))         # true metres on the ground
las <- filter_duplicates(clip_roi(las, st_as_sf(wide)))
message("Points: ", npoints(las), ", ", round(npoints(las) / as.numeric(st_area(wide)), 1), " per square metre")

# ---------- 3. height above ground ----------
message("Ground elevation in the file: ", paste(round(range(filter_ground(las)$Z), 1), collapse = " to "))
las <- normalize_height(las, tin())
las <- filter_poi(las, Z >= -0.5, Z <= 50)    # drop birds, noise and points below the ground surface
las$Z[las$Z < 0] <- 0

# ---------- 4. canopy height model, 1 m cells ----------
chm <- rasterize_canopy(las, res = 1, algorithm = p2r(subcircle = 0.2, na.fill = tin()))
chm <- terra::focal(chm, w = 3, fun = "median", na.rm = TRUE)    # smooths single-cell pits
chm <- crop(chm, vect(area)); names(chm) <- "height_m"
writeRaster(chm, "canopy-height-san-felasco.tif", overwrite = TRUE)

v    <- values(chm, na.rm = TRUE)
gaps <- mean(v < gap_ht) * 100
message(sprintf("Median canopy height %.1f m, 95th percentile %.1f m, tallest cell %.1f m", median(v), quantile(v, .95), max(v)))
message(sprintf("Area with canopy below %d m: %.0f%%", gap_ht, gaps))

# ---------- 5. draw it ----------
d <- as.data.frame(chm, xy = TRUE)
d$x <- d$x - min(d$x); d$y <- d$y - min(d$y)
p <- ggplot(d, aes(x, y, fill = height_m)) +
  geom_raster() +
  coord_equal(expand = FALSE) +
  scale_fill_gradientn(colours = c("#fbeeda", "#eebd86", "#d98236", "#a94409", "#5e2508"), name = "Canopy\nheight (m)", limits = c(0, NA)) +
  labs(title = "Canopy height, San Felasco Hammock, Florida, 2018",
       caption = "Data: USGS 3DEP lidar. Cells are 1 m wide.", x = "Metres east", y = "Metres north") +
  theme_minimal(base_size = 12) +
  theme(plot.background = element_rect(fill = "#fcf8ef", colour = NA), text = element_text(colour = "#2b1910"),
        axis.text = element_text(colour = "#69513f"), panel.grid = element_blank(),
        plot.title = element_text(face = "bold"), plot.title.position = "plot", plot.caption = element_text(colour = "#69513f"))
ggsave("canopy-height-san-felasco.png", p, width = 8, height = 7, dpi = 160)
