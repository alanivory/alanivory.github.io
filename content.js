/* ============================================================
   ALAN IVORY WEBSITE: ALL THE TEXT LIVES HERE
   ------------------------------------------------------------
   Edit the words between the quote marks, save, and reload.
   Formatting you can use inside any text:
     *italic words*                 ->  italic
     [link text](https://...)       ->  a link
   Rules of thumb:
     - Keep the quote marks and the comma at the end of each line.
     - To add an item to a list, copy a whole { ... }, line and edit it.
     - To add a photo, put the file in the img folder and write "img/yourfile.jpg".
     - To give a study its own page, copy a whole block in "studies" near the end
       of this file. "page" becomes the address: "my-study" makes my-study.html.
     - focus: which part of a photo stays in view, e.g. "50% 30%"
       (left-right %, top-bottom %). Leave it out for the center.
   ============================================================ */
window.SITE = {

  name: "Alan Ivory",
  tagline: "I'm a landscape ecologist studying how disturbances (invasive species, urbanization, land-use change, hurricanes and insect outbreaks) reshape wildfire risk, biodiversity and wildlife habitat.",
  role: "Postdoctoral Researcher, Donovan Lab, University of Florida. Based in Gainesville and Milton, Florida.",
  cvLink: "Ivory_Alan_CV.pdf",

  /* What Google and shared links show. Visitors do not see this on the page. */
  search: {
    title: "Alan Ivory, Landscape Ecologist | University of Florida",
    description: "Alan Ivory is a landscape ecologist and postdoctoral researcher at the University of Florida who studies cogongrass, wildfire, wildlife and other disturbances.",
    otherNames: ["Alan A. Ivory II", "Alan Ivory II"],
    jobTitle: "Postdoctoral Researcher",
    photo: "img/field-lidar.jpg",
    shareImage: "img/talk-iale.jpg",
    topics: ["Landscape ecology", "Disturbance ecology", "Cogongrass (Imperata cylindrica)", "Fire ecology", "Invasive species", "Urban wildlife", "Remote sensing", "Geographic information systems"],
    /* one description per page */
    pages: {
      research: "Research by landscape ecologist Alan Ivory: cogongrass invasion and fire behavior, woody cover change in the eastern U.S., and wildlife in stormwater sewers, with publications and presentations.",
      projects: "Published and current projects by Alan Ivory, with examples in R, ArcGIS Pro, Google Earth Engine, LiDAR, FlamMap and Python.",
      outreach: "Alan Ivory's outreach with K-12 classrooms, teachers, prescribed burn associations, fire councils and invasive species partnerships in Florida.",
      teaching: "Alan Ivory's teaching at the University of Florida: natural resource sampling, forest ecology, occupancy modeling and biology labs.",
      media: "News coverage and interviews about Alan Ivory's research on stormwater sewer wildlife and cogongrass fire behavior.",
      contact: "Contact Alan Ivory, landscape ecologist at the University of Florida, about speaking, collaborations and media.",
      cv: "Education, experience, skills and awards of Alan Ivory, landscape ecologist at the University of Florida, with the full CV as a PDF.",
    },
  },

  /* The five panels at the top of the page. "goes" is the page it opens:
     research, projects, outreach, teaching or media. */
  panels: [
    { title: "Research", goes: "research", img: "img/field-lidar.jpg", focus: "78% 40%",
      blurb: "Disturbance and landscape ecology, from field plots to satellite data", prompt: "invasion × fire × wildlife × biodiversity" },
    { title: "Projects", goes: "projects", img: "img/cogongrass.jpg",
      blurb: "Published and in progress, plus the tools I build", prompt: "ls ./projects" },
    { title: "Outreach", goes: "outreach", img: "img/k12.jpg", focus: "50% 0%",
      blurb: "Scientists in Florida classrooms, museums and teacher workshops", prompt: "science in every school" },
    { title: "Teaching", goes: "teaching", img: "img/field-trip.jpg",
      blurb: "Field sampling, biology labs and occupancy modeling in R", prompt: "from field data to models" },
    { title: "Interviews & Media", goes: "media", img: "img/talk-iale.jpg", focus: "88% 50%",
      blurb: "News coverage of our sewer wildlife and cogongrass fire studies, plus radio, TV and podcasts", prompt: "nyt, bbc, abc radio …" },
  ],

  /* Under the photo panels on the home page. The three newest publications follow by themselves. */
  home: {
    features: [
      { title: "Cogongrass makes pine forests burn differently", img: "img/fire-line.jpg", alt: "A line of low flames burning along a sandy road into a pine stand",
        text: "We measured fuels in invaded and non-invaded plots from central Florida to southern Mississippi and modeled how each would burn.", link: "cogongrass-fire.html", linkText: "See the fire study" },
      { title: "Raccoons, bats and alligators use the storm drains", img: "img/raccoon-family.jpg", alt: "Infrared photo of four raccoons looking out of a concrete pipe",
        text: "Our cameras recorded 35 species living in or moving through the stormwater sewers of Alachua County, Florida.", link: "stormwater-wildlife.html", linkText: "See the videos and findings" },
    ],
    pubsTitle: "Latest publications", pubsLink: "All publications and presentations",
  },

  research: {
    intro: "I pair field data with remotely sensed data to study landscape-level trends in disturbance and what they mean for ecosystems and the people who manage them. I work in the Donovan Lab at UF's West Florida Research and Education Center in Milton, where we study how ecosystem processes shape persistence and recovery across space and time, with a particular focus on fire: shifting wildfire regimes and prescribed fire as a management tool.",
    /* fit: "contain" shows a whole figure instead of cropping it like a photo */
    themes: [
      { title: "Cogongrass and ecosystem services", img: "img/cogongrass-slope.jpg", alt: "Tall green cogongrass covering a slope under pines",
        text: "How invasion by cogongrass (*Imperata cylindrica*), a non-native grass, affects fuels and fire behavior, native plant diversity, and wildlife habitat, from central Florida to southern Mississippi. [Read the fire behavior paper](https://doi.org/10.1186/s42408-026-00574-5) in *Fire Ecology* (2026).",
        link: "cogongrass-fire.html", linkText: "More on cogongrass and fire" },
      { title: "Woody cover change across the eastern U.S.", img: "img/woody-cover.jpg", fit: "contain", alt: "Chord diagram of land-cover transitions into forest, shrub, grassland, pasture, crop and wetland classes",
        text: "Where woody cover has increased across the eastern United States, and what it replaced. Regions differ in how much of the gain comes from existing forests filling in versus other land uses converting to woody cover. [Read the paper](https://doi.org/10.1016/j.foreco.2025.123446) in *Forest Ecology and Management* (2026)." },
      { title: "Wildlife in human landscapes", img: "img/raccoon-crop.jpg", alt: "Infrared camera-trap image of a raccoon in a stormwater pipe",
        text: "Camera-trap studies of the alligators, raccoons and bats living in stormwater sewers. Raccoons were more likely to use pipes close to an exit. Southeastern myotis bats were more likely to use larger pipes, and pipes with less pavement above them. Read about [species diversity](https://www.eaglehill.us/URNAonline2/access-pages/075-Ivory-accesspage.shtml) in *Urban Naturalist* (2024), [raccoon and bat use](https://doi.org/10.1007/s11252-025-01748-w) in *Urban Ecosystems* (2025), or the [plain-language summary](https://doi.org/10.32473/EDIS-UW554-2026) from UF/IFAS Extension (2026).",
        link: "stormwater-wildlife.html", linkText: "Videos and findings from the sewers" },
    ],
  },

  /* Publications, newest first. Leave url as "" when there is no link yet. */
  publications: [
    { year: "Accepted", title: "Integrating scientific tools into K-12 education: activities, technologies, and partnerships",
      authors: "Ivory, A. II, Uhlgren, V., Killingsworth, S., Donovan, V.",
      journal: "Ask IFAS EDIS", url: "" },
    { year: "2026", title: "Fueling the fire: predicting cogongrass (*Imperata cylindrica*) impacts on fire behavior across environmental and seasonal gradients",
      authors: "Ivory, A. II, Wonkka, C., McGranahan, D., Akpejeluh, P., Kincy, S., Weidig, N., Roberts, C., Brock, K., Silva, C.A., Donovan, V.",
      journal: "Fire Ecology 22: 119", url: "https://doi.org/10.1186/s42408-026-00574-5" },
    { year: "2026", title: "Regional differences in infilling and land-use conversion characterize woody cover increases across the eastern United States",
      authors: "Ivey, M., Weidig, N., Ivory, A. II, Donovan, V.",
      journal: "Forest Ecology and Management 603: 123446", url: "https://doi.org/10.1016/j.foreco.2025.123446" },
    { year: "2026", title: "Alligators, raccoons, and bats underfoot: wildlife living in stormwater sewers",
      authors: "Ivory, A.A. II, Brock, K.M., Martin, L., Goodhard, A., Donovan, V.M., Johnson, S.A.",
      journal: "EDIS 2026(4), WEC485/UW554", url: "https://doi.org/10.32473/EDIS-UW554-2026" },
    { year: "2025", title: "Identifying the factors that influence raccoon (*Procyon lotor*) and southeastern myotis (*Myotis austroriparius*) use of stormwater sewer systems",
      authors: "Ivory, A. II, Hallett, M., Acevedo, M., Scheffers, B., Brock, K., Johnson, S.",
      journal: "Urban Ecosystems 28: 132", url: "https://doi.org/10.1007/s11252-025-01748-w" },
    { year: "2024", title: "Vertebrate diversity in stormwater sewer systems of Alachua County, Florida",
      authors: "Ivory, A., Hallett, M., Scheffers, B., Johnson, S.",
      journal: "Urban Naturalist 75", url: "https://www.eaglehill.us/URNAonline2/access-pages/075-Ivory-accesspage.shtml" },
    { year: "2021", title: "Science in School: transforming K-12 outreach through scientist teacher partnerships",
      authors: "Abramowitz, B., Ennes, M., Killingsworth, S., Antonenko, P., MacFadden, B., Ivory, A.",
      journal: "Journal of STEM Outreach 4(1)", url: "https://doi.org/10.15695/jstem/v4i1.14" },
  ],

  /* Presentations, newest first. type must be "Oral", "Poster" or "Invited panel". */
  talks: [
    { type: "Oral", date: "Apr 2026", title: "Fueling fire risk: how cogongrass invasion alters fire behavior across seasons and landscapes",
      authors: "Ivory, A. II, Wonkka, C., McGranahan, D., Akpejeluh, P., Kincy, S., Weidig, N., Roberts, C., Donovan, V.", where: "IALE North America Annual Meeting, Athens, GA" },
    { type: "Oral", date: "Mar 2026", title: "Effects of cogon grass invasion and burn seasonality on fire behavior and seedling mortality in a southeastern U.S. longleaf pine forest",
      authors: "Kincy, S., Wonkka, C., Donovan, V., McKeithen, J., McGranahan, D., Ezekannagha, E., Ivory, A. II", where: "Forestry Graduate Student Symposium, Gainesville, FL" },
    { type: "Oral", date: "Mar 2026", title: "Process-based restoration in action: linking fire behavior to multitrophic ecological effects for resilient landscapes",
      authors: "Wonkka, C., Kincy, S., Ivory, A. II, Donovan, V.", where: "Department of Forestry, Wildlife, and Environment, Auburn University, Auburn, AL" },
    { type: "Oral", date: "Dec 2025", title: "Predicting wildfire risk from cogongrass (*Imperata cylindrica*) invasion in southeastern U.S. forests",
      authors: "Ivory, A. II, Wonkka, C., McGranahan, D., Weidig, N., Kincy, S., Akpejeluh, P., Roberts, C., Donovan, V.", where: "11th International Fire Ecology and Management Congress, New Orleans, LA" },
    { type: "Oral", date: "Dec 2025", title: "Cogongrass invasion impacts on prescribed restoration fires and longleaf pine seedling mortality",
      authors: "Kincy, S., Wonkka, C., Donovan, V., McGranahan, D., McKeithen, J., Ezekannagha, E., Ivory, A. II", where: "11th International Fire Ecology and Management Congress, New Orleans, LA" },
    { type: "Oral", date: "Dec 2025", title: "The implication of forest densification for wildfire activity in the eastern U.S.",
      authors: "Donovan, V., Ivey, M., Weidig, N., Ivory, A. II, Wonkka, C.", where: "11th International Fire Ecology and Management Congress, New Orleans, LA" },
    { type: "Oral", date: "Oct 2025", title: "Changing large wildfire regime dynamics in the eastern United States",
      authors: "Donovan, V., Weidig, N., Ivey, M., Ivory, A. II, Crandall, R., Fill, J., Wonkka, C.", where: "Oak Woodlands & Forests Fire Consortium (online)" },
    { type: "Oral", date: "Aug 2025", title: "Early detection and rapid response for forests under stress",
      authors: "Müller, F., Ivory, A. II, Erland, B., Sujan, S., McKeever, S.", where: "COST Interdisciplinary Summer School on Forest Ecology, Oxford, UK" },
    { type: "Oral", date: "Apr 2025", title: "Invasive species impacts on community composition across southeastern U.S. environmental gradients",
      authors: "Ivory, A. II, Donovan, V., Wonkka, C., Akpejeluh, P., Roberts, C.", where: "IALE North America Annual Meeting, Raleigh, NC" },
    { type: "Oral", date: "Apr 2025", title: "Woody cover increases linked to forest infilling and land use conversion in the eastern United States",
      authors: "Ivey, M., Weidig, N., Ivory, A. II, Donovan, V.", where: "IALE North America Annual Meeting, Raleigh, NC" },
    { type: "Oral", date: "Apr 2025", title: "Southeastern myotis (*Myotis austroriparius*) use of stormwater sewer systems",
      authors: "Ivory, A. II, Brock, K., Johnson, S., Weidig, N., Hallett, M., Acevedo, M., Scheffers, B.", where: "Florida Bat Working Group Annual Meeting, Southeastern Bat Diversity Network, Micanopy, FL" },
    { type: "Oral", date: "Mar 2025", title: "Community shifts under cogongrass (*Imperata cylindrica*) invasion: how invasive species reshape southeastern U.S. ecosystems",
      authors: "Ivory, A., Donovan, V., Wonkka, C., Akpejeluh, P., Roberts, C.", where: "Forestry Graduate Student Symposium, Gainesville, FL" },
    { type: "Oral", date: "Nov 2023", title: "Urban wildlife in stormwater sewer systems",
      authors: "Ivory, A.", where: "WEC Master's Symposium, Gainesville, FL" },
    { type: "Oral", date: "Oct 2021", title: "The water that connects us",
      authors: "Ivory, A., Abramowitz, B., Killingsworth, S.", where: "Florida Association of Science Teachers, St. Augustine, FL" },
    { type: "Oral", date: "Sep 2021", title: "Investigating Florida's springs",
      authors: "Benavides, E., Ivory, A.", where: "Florida Institute for Human & Machine Cognition, Ocala, FL" },
    { type: "Oral", date: "Apr 2021", title: "An innovative year for Scientist in Every Florida School",
      authors: "Ivory, A.", where: "League of Environmental Educators in Florida (virtual)" },
    { type: "Poster", date: "Apr 2025", title: "Spatiotemporal patterns of *Imperata cylindrica* (cogongrass) invasion in southeastern United States",
      authors: "Akpejeluh, P., Roberts, C., Donovan, V., Wonkka, C., Ivory, A. II", where: "IALE North America Annual Meeting, Raleigh, NC" },
    { type: "Poster", date: "Mar 2025", title: "Effects of varying remotely sensed data initiation on water, energy, and carbon cycling outputs from the Ecosystem Demography model in southeastern U.S. forests",
      authors: "Brock, K., Silva, C.A., Ivory, A., Silva, C.K., Vogel, J., Santoro, G., Rezende, L., Xia, J., Bueno, I., Lopes, R., Alvites, C., Santos, T., Gurney, A., Gaskins, A.", where: "Forestry Graduate Student Symposium, Gainesville, FL" },
    { type: "Poster", date: "Mar 2024", title: "Cogongrass (*Imperata cylindrica*) impacts on ecosystem services in southeastern US forests",
      authors: "Ivory, A., Donovan, V., Wonkka, C., Roberts, C.", where: "Forestry Graduate Student Symposium, Gainesville, FL" },
    { type: "Poster", date: "Apr 2023", title: "Urban wildlife use of stormwater systems",
      authors: "Ivory, A., Johnson, S.", where: "Florida Cooperative Fish and Wildlife Research Unit, Gainesville, FL" },
    { type: "Invited panel", date: "Nov 2026", title: "Scientist in Every Florida School: building authentic STEAM partnerships that expand access, engagement, and career pathways",
      authors: "Ivory, A. II", where: "Florida Association of Teacher Educators Annual Conference, Southeastern University, Lakeland, FL" },
    { type: "Invited panel", date: "Apr 2026", title: "Ecology research panel: research and conservation applications",
      authors: "Ivory, A. II", where: "Thompson Earth Systems Institute Environmental Leaders Fellowship, University of Florida" },
  ],

  /* Projects. theme must be one of the filter keys below.
     A status of "Published" or "Live" gets an orange pin flag and is listed first. */
  projectIntro: "An orange flag marks the work that is published or live.",
  projectFilters: [
    { key: "cog", label: "Cogongrass" }, { key: "fire", label: "Fire & forests" },
    { key: "wild", label: "Wildlife" }, { key: "tool", label: "Tools" },
  ],
  projects: [
    { theme: "cog", status: "Published", title: "Cogongrass fuels and fire behavior", text: "159 invaded and non-invaded plots from central Florida to southern Mississippi, linked to fire behavior models. *Fire Ecology*, 2026." },
    { theme: "cog", status: "In progress", title: "Landscape fire spread under invasion", text: "FlamMap simulations of fire spread at different levels of invasion, fuel moisture and wind speed." },
    { theme: "cog", status: "In progress", title: "Native shrub resprouting after fire", text: "Beautyberry, yaupon holly and mayberry resprouting in invaded vs. non-invaded longleaf pine." },
    { theme: "fire", status: "Published", title: "Woody cover increase across the eastern U.S.", text: "Regional differences in infilling and land-use conversion. *Forest Ecology and Management*, 2026." },
    { theme: "fire", status: "In progress", title: "Fire refugia in longleaf pine savannas", text: "How vegetation, climate and land-use legacies relate to unburned patches in large wildfires." },
    { theme: "fire", status: "In progress", title: "Drought, stand structure and large eastern wildfires", text: "How drought and stand structure relate to large wildfires across major eastern forest types." },
    { theme: "fire", status: "In progress", title: "Fire seasonality and silver sagebrush", text: "Dormant- vs. growing-season burns and sagebrush mortality and resprouting in eastern Montana." },
    { theme: "wild", status: "Published", title: "Wildlife in stormwater sewers", text: "Vertebrate diversity and raccoon and bat use of Alachua County's sewers (*Urban Naturalist* 2024; *Urban Ecosystems* 2025)." },
    { theme: "tool", status: "In development", title: "DumR", text: "An R package that walks beginners from their variables to the right statistical test." },
    { theme: "tool", status: "Live", title: "Cogongrass Biodiversity Scenario Explorer", text: "Interactive map of predicted plant diversity at different levels of cogongrass cover across the longleaf pine range. The manuscript behind it is in review. [Open the tool](https://alanivory.org/cogongrass/)" },
    { theme: "tool", status: "Live", title: "Underground Wildlife Observer", text: "Interactive map of wildlife found in Alachua County's stormwater sewers. [Open the tool](https://www.arcgis.com/apps/dashboards/978a497c9cc04a6a9a9442e683c8dbd8)" },
  ],

  /* The skills list at the bottom of the Projects page. links and img can be left out. */
  skills: {
    title: "Skills, with examples",
    intro: "R, ArcGIS Pro and BehavePlus come from our published studies. The Earth Engine, LiDAR and Python scripts are short demonstrations on public data, separate from the published work.",
    list: [
      { name: "R", text: "We fit Bayesian models in *brms* to compare fuels and fire behavior in invaded and non-invaded forest, and occupancy models in *unmarked* to learn where raccoons and bats use stormwater pipes.",
        links: [ { label: "Fire study", url: "cogongrass-fire.html" }, { label: "Sewer study", url: "stormwater-wildlife.html" } ] },
      { name: "ArcGIS Pro", text: "We used ArcGIS Pro to select camera sites from city and campus pipe maps, trace the distance from each camera to the nearest exit, and measure the pipes around it. The Underground Wildlife Observer puts the sightings on a public ArcGIS map.",
        links: [ { label: "Open the wildlife map", url: "https://www.arcgis.com/apps/dashboards/978a497c9cc04a6a9a9442e683c8dbd8" } ] },
      { name: "Google Earth Engine", text: "This script maps how many times each part of Florida burned in large fires from 1984 to 2024, using federal burn severity maps, and adds up the burned area for each year.",
        links: [ { label: "Earth Engine script", url: "examples/burn-severity-florida.js" } ] },
      { name: "LiDAR", text: "This R script turns 6 million public laser returns into a 1 m map of canopy height for 16 hectares of San Felasco Hammock near Gainesville. The median canopy is 24 m tall, and about 2% of the area is open gaps.",
        links: [ { label: "R script", url: "examples/canopy-height-san-felasco.R" } ],
        img: "img/example-canopy-height-san-felasco.jpg", alt: "Map of canopy height at San Felasco Hammock. Most of the forest is 20 to 30 m tall, with a few pale gaps near the top edge" },
      { name: "FlamMap and BehavePlus", text: "We used BehavePlus to model surface fire in the cogongrass paper. We are now using FlamMap to simulate how fire spreads across landscapes at different levels of invasion, fuel moisture and wind speed.",
        links: [ { label: "Fire study", url: "cogongrass-fire.html" } ] },
      { name: "Python", text: "This script computes the Keetch-Byram Drought Index for Gainesville from 30 years of daily weather. In the median year, soils are driest around mid-November, with a second peak at the start of June.",
        links: [ { label: "Python script", url: "examples/drought-index-gainesville.py" } ],
        img: "img/example-drought-index-gainesville.jpg", alt: "Line chart of the Keetch-Byram Drought Index in Gainesville through the year, with peaks near June 1 and in mid-November" },
    ],
  },

  outreach: {
    intro: "I work with K-12 classrooms, teacher professional development programs, prescribed burn associations, fire councils and invasive species partnerships, and I give community talks.",
    photos: [
      { img: "img/profdev.jpg", alt: "Teachers at a professional development workshop", caption: "Professional development: AI and shark teeth for K-12 teachers" },
      { img: "img/poster.jpg", alt: "Alan discussing posters at a symposium", caption: "Talking through posters at a research symposium" },
      { img: "img/k12-class.jpg", alt: "Alan helping elementary students with an activity at their table", caption: "K-12: connecting state curriculum to current research" },
      { img: "img/k12.jpg", alt: "Alan presenting to a K-12 class", caption: "A classroom visit" },
      { img: "img/corn-snake.jpg", alt: "Alan holding a corn snake while students look on", caption: "Meeting a corn snake" },
      { img: "img/fire-outreach.jpg", alt: "Alan holding a pine cone beside a prescribed fire sign in a longleaf pine forest", caption: "Filming a lesson on prescribed fire" },
    ],
    items: [
      { title: "Scientist in Every Florida School", text: "Classroom visits pairing scientists with teachers; the program passed 5,000 classroom visits in 2025." },
      { title: "Alachua County Underground Wildlife Observer Tool", text: "An interactive map of the wildlife we documented in the county's stormwater sewers. [Open the tool](https://www.arcgis.com/apps/dashboards/978a497c9cc04a6a9a9442e683c8dbd8)" },
      { title: "Video series for students", text: "About 30 short science videos (2020 to 2022) with the Thompson Earth Systems Institute and Silver River Museum." },
      { title: "Teacher conferences", text: "Florida Association of Science Teachers (2021), Florida Institute for Human & Machine Cognition (2021), League of Environmental Educators in Florida (2021), Florida Association of Teacher Educators Annual Conference (2026)." },
    ],
  },

  teaching: {
    intro: "I teach the way I do research: out in the field first, then into R to turn data into a model that answers a question.",
    img: "img/water-sampling.jpg", alt: "Students on a boardwalk over a spring run",
    items: [
      { title: "Invited lectures: Natural Resource Sampling", text: "University of Florida, 2024, 2025 and 2026. Includes *From Field Data to Predictive Models: Mastering Occupancy in Natural Resource Sampling* (November 2024)." },
      { title: "Invited lectures: Forest Ecology", text: "University of Florida, 2025 and 2026. Includes *Field Sampling Methods for Forest Ecology* (January 2025)." },
      { title: "BSC2011L, Integrated Principles of Biology Laboratory 2", text: "University of Florida, Spring 2023. Second semester of the general biology core: inheritance, evolution, population growth, and energy flow." },
    ],
  },

  media: {
    big: "Press and profiles",
    text: "Our study of wildlife in Gainesville's stormwater sewers, alligators included, reached newsrooms worldwide, from the *New York Times* to BBC Newsround and ABC Radio in Australia. Florida outlets have since covered our 2026 paper on cogongrass and fire.",
    img: "img/bat-wingspan.jpg", alt: "Infrared photo of a bat with its wings spread inside a stormwater pipe",
    press: [
      { name: "The New York Times", url: "https://www.nytimes.com/2025/02/13/science/alligators-sewers-florida.html" },
      { name: "BBC Newsround", url: "https://www.bbc.co.uk/newsround/articles/c4g315zwv0ro" },
      { name: "New York Post", url: "https://nypost.com/2025/02/16/us-news/urban-legends-be-damned-find-out-where-gators-and-other-critters-really-are-living-in-the-sewers/" },
      { name: "The Independent", url: "https://www.independent.co.uk/news/science/florida-alligators-sewer-system-racoons-b2699687.html" },
      { name: "NDTV World", url: "https://www.ndtv.com/world-news/alligators-in-us-citys-sewer-system-moving-like-teenage-mutant-ninja-turtles-study-7709905" },
      { name: "WKMG News 6", url: "https://www.clickorlando.com/news/local/2026/09/30/this-invasive-grass-may-make-florida-burn-even-faster/" },
      { name: "Lake Okeechobee News", url: "https://lakeonews.com/stories/what-is-helping-some-florida-wildfires-burn-hotter-spread-faster,88406" },
      { name: "BBC Wildlife Magazine", url: "https://www.discoverwildlife.com/animal-facts/10usa-sewer-dwellers" },
      { name: "WUFT News", url: "https://www.wuft.org/environment/2025-10-29/interstates-below-your-feet-uf-studies-find-wildlife-thriving-in-storm-drains" },
      { name: "UF/IFAS Extension Escambia County", url: "https://blogs.ifas.ufl.edu/escambiaco/2026/09/11/are-wildlife-living-in-stormwater-sewers/" },
      { name: "News4Jax", url: "https://www.news4jax.com/weather/2025/04/08/a-wide-range-of-wildlife-made-a-home-in-the-sewers-below-this-florida-city-heres-what-researchers-found-below/" },
      { name: "WCJB TV20", url: "https://www.wcjb.com/2025/02/18/study-gators-bats-raccoons-lurk-gainesvilles-stormwater-sewer-system/" },
      { name: "Water Environment & Technology", url: "https://www.waterenvironmenttechnology-digital.com/waterenvironmenttechnology/may_2025/MobilePagedArticle.action?articleId=2058894" },
      { name: "Davidson Institute (in Hebrew)", url: "https://davidson.weizmann.ac.il/online/minutescience/%D7%94%D7%9E%D7%97%D7%A7%D7%A8%D7%99%D7%9D-%D7%94%D7%97%D7%93%D7%A9%D7%99%D7%9D-%D7%91%D7%99%D7%95%D7%AA%D7%A8-%D7%9E%D7%94%D7%A0%D7%A9%D7%9E%D7%93%D7%A2-832025" },
      { name: "UF Innovation Academy", url: "https://innovationacademy.ufl.edu/alumni-spotlight-alan-ivory/" },
      { name: "Thompson Earth Systems Institute", url: "https://www.floridamuseum.ufl.edu/earth-systems/blog/sefs-reaches-5000-classroom-visits/" },
    ],
    /* Leave url as "" when there is no link. */
    broadcasts: [
      { date: "Sep 24, 2026", show: "Fox 13 11:00 News, WTVT", url: "" },
      { date: "Oct 22, 2025", show: "Urban wildlife found in the UF sewers, University of Florida on YouTube", url: "https://www.youtube.com/watch?v=tXa32fSLsxc" },
      { date: "Jul 21, 2025", show: "Nature Disturbed podcast", url: "" },
      { date: "Apr 22, 2025", show: "UF Earth Day 2025, University of Florida social media", url: "https://www.youtube.com/shorts/hY3VWSI7OaY" },
      { date: "Apr 4, 2025", show: "WUFT First at Five", url: "" },
      { date: "Feb 22, 2025", show: "Nightlife, ABC Radio (Australia)", url: "https://www.abc.net.au/listen/programs/nightlife/nightlife/104943494" },
      { date: "Feb 21, 2025", show: "Fox & Friends, Fox News", url: "" },
      { date: "Feb 20, 2025", show: "WUFT First at Five", url: "https://youtu.be/vW9YKALDPxc" },
      { date: "Feb 19, 2025", show: "Local News Live Afternoons, WCJB TV20", url: "https://www.wcjb.com/2025/02/19/gators-bats-other-animals-adapt-urbanization-by-dwelling-sewers/" },
      { date: "Feb 19, 2025", show: "The News Junkie podcast", url: "https://www.youtube.com/live/ewgg6h3LN4o" },
    ],
  },

  contact: {
    email: "alanivory2@gmail.com",
    note: "For speaking requests, collaborations and media inquiries, email me.",
    address: ["School of Forest, Fisheries, and Geomatics Sciences", "University of Florida", "Gainesville, Florida"],
    social: [
      { name: "ORCID", url: "https://orcid.org/0000-0002-2826-0133" },
      { name: "Google Scholar", url: "https://scholar.google.com/citations?user=UZKWj2UAAAAJ" },
      { name: "X", url: "https://x.com/DrewIvory352" },
      { name: "LinkedIn", url: "https://www.linkedin.com/in/alan-ivory-4b06a8169/" },
      { name: "Instagram", url: "https://www.instagram.com/drew.ivory19/" },
    ],
    img: "img/headshot.jpg", alt: "Portrait of Alan Ivory",
  },

  /* The CV page. The button opens the full CV (cvLink at the top of this file). */
  cv: {
    intro: "A short version. The PDF has the full record of publications, presentations, outreach and media.",
    button: "Open the full CV (PDF)",
    parts: [
      { title: "Experience", rows: [
        { when: "2027 to now", title: "Postdoctoral Researcher, Donovan Lab", text: "School of Forest, Fisheries, and Geomatics Sciences, University of Florida" },
        { when: "2024 to 2026", title: "Graduate Research Assistant", text: "School of Forest, Fisheries, and Geomatics Sciences, University of Florida" },
        { when: "2023", title: "Graduate Teaching Assistant", text: "Department of Biology, University of Florida" },
        { when: "2020 to 2022", title: "Scientist in Residence", text: "Thompson Earth Systems Institute, University of Florida" },
        { when: "2020", title: "Outreach Scientist", text: "Thompson Earth Systems Institute, University of Florida" },
      ] },
      { title: "Education", rows: [
        { when: "2027", title: "PhD, Forest Resources and Conservation", text: "University of Florida" },
        { when: "2023", title: "MS, Wildlife Ecology and Conservation", text: "University of Florida" },
        { when: "2019", title: "BS, Wildlife Ecology and Conservation", text: "University of Florida" },
      ] },
      { title: "Skills", text: "ArcGIS Pro, Google Earth Engine, R, Python, LiDAR and FlamMap. [See an example of each](projects.html#skills)" },
      { title: "Awards", rows: [
        { when: "2026", title: "Student Travel Award", text: "International Association for Landscape Ecology, North America" },
        { when: "2026", title: "Travel Award (two)", text: "Thompson Earth Systems Institute" },
        { when: "2025, 2026", title: "Doris Lowe and Earl and Verna Lowe Scholarship", text: "UF College of Agricultural and Life Sciences" },
        { when: "2025", title: "Larry Korhnak Field Photography Award, runner-up" },
      ] },
      { title: "Service and memberships", text: "Peer reviewer for *Ecological Applications*. Steering committee member for the Lake Alice Watershed Management Plan (2024). Member of the International Association for Landscape Ecology, the Association of Fire Ecology, the American Alliance of Museums, the Florida Chapter of The Wildlife Society and the Florida Bat Working Group." },
    ],
  },

  /* One page per study. short = the browser tab, papers = links that match the list of publications above.
     photos can hold clips too: add video: "video/yourfile.mp4" and use img for the still picture.
     shape is how the photos in a row are cut, such as "4/3" or "16/9". */
  studies: [
    { page: "cogongrass-fire", short: "Cogongrass and fire", title: "Cogongrass and fire behavior",
      search: "How cogongrass (Imperata cylindrica) invasion changes fuels and fire behavior in southeastern U.S. pine forests, by Alan Ivory and colleagues. Fire Ecology, 2026.",
      intro: "Cogongrass (*Imperata cylindrica*) is a non-native grass that forms dense stands under southeastern pines. We asked how much it adds to the fuel on the ground, and how that changes the way a fire moves.",
      photo: { img: "img/fire-line.jpg", focus: "50% 62%", alt: "A line of low flames burning along a sandy road into a pine stand", caption: "A prescribed fire along a sandy road in a pine stand" },
      papers: ["https://doi.org/10.1186/s42408-026-00574-5"],
      parts: [
        { title: "What we did", shape: "4/3",
          text: ["We sampled 159 invaded and non-invaded plots from central Florida to southern Mississippi, in different seasons, and measured the live and dead fuel in each.",
            "We then ran those fuels through BehavePlus, a fire behavior model, and compared invaded and non-invaded forest with Bayesian models in R."],
          photos: [ { img: "img/sampling-invaded.jpg", alt: "Two researchers bent over a plot in waist-high grass under pines", caption: "Sampling a plot in tall grass" },
            { img: "img/sampling-quadrat.jpg", alt: "Two researchers standing at a square sampling frame in an open pine forest", caption: "Recording a plot in open pine forest" } ] },
        { title: "What we found",
          text: ["Invaded plots held more fuel: up to 1.96 more metric tons per hectare of live fuel and up to 1.88 more of dead fuel. The increase in live fuel was greatest in summer and at lower latitudes.",
            "Modeled fires spread faster and burned with longer flames in invaded plots, and the difference was largest in spring. Surface fires were also more likely to move into the tree crowns."],
          table: { head: ["Increase with cogongrass", "Median", "Spring"], rows: [["Rate of spread (m/min)", "+0.75", "+2.60"], ["Flame length (m)", "+0.16", "+0.80"]],
            note: "Modeled surface fire in invaded compared with non-invaded plots." } },
        { title: "Why it matters", shape: "4/3",
          text: "Managers burn these forests on purpose to keep them healthy. Our results suggest that plans based on native fuels could underestimate how fast a fire moves through cogongrass, most of all in spring.",
          photos: [ { img: "img/cogongrass-slope.jpg", alt: "Tall green cogongrass covering a slope under pines", caption: "Cogongrass under pines" },
            { img: "img/cogongrass-field.jpg", alt: "An open field of cogongrass turned orange and brown", caption: "Cogongrass after it has browned" },
            { img: "img/fire-pines.jpg", alt: "Flames about waist high moving through grass between young pines", caption: "Fire moving through young pines" } ] },
      ] },

    { page: "stormwater-wildlife", short: "Wildlife in stormwater sewers", title: "Wildlife in stormwater sewers",
      search: "Camera-trap videos and findings on the raccoons, bats, alligators and other wildlife in the stormwater sewers of Alachua County, Florida, by Alan Ivory and colleagues.",
      intro: "Stormwater pipes run under most of a city, and animals use them. We put cameras in the pipes of Alachua County, Florida, to learn which species are down there and what makes a pipe worth using.",
      photo: { img: "img/raccoon-family.jpg", focus: "50% 90%", alt: "Infrared photo of four raccoons looking out of a concrete pipe", caption: "Raccoons at a pipe opening" },
      papers: ["https://doi.org/10.1007/s11252-025-01748-w", "https://doi.org/10.32473/EDIS-UW554-2026", "https://www.eaglehill.us/URNAonline2/access-pages/075-Ivory-accesspage.shtml"],
      parts: [
        { title: "On camera", shape: "2/1", text: "Each camera recorded a 10-second video when something moved. Together they picked up 35 species.",
          photos: [
            { img: "video/raccoon-carry.jpg", video: "video/raccoon-carry.mp4", alt: "Video of a raccoon carrying its young", caption: "A raccoon carrying its young into a dead-end pipe" },
            { img: "video/otters.jpg", video: "video/otters.mp4", alt: "Video of two river otters beside a culvert at night", caption: "River otters outside a culvert" },
            { img: "video/alligator-day.jpg", video: "video/alligator-day.mp4", alt: "Video of an alligator swimming under a camera", caption: "An alligator passing under the camera" },
            { img: "video/bat-foraging.jpg", video: "video/bat-foraging.mp4", alt: "Video of a small bat flying low over leaves inside a pipe", caption: "A southeastern myotis hunting near the pipe floor" },
            { img: "video/black-racer.jpg", video: "video/black-racer.mp4", alt: "Video of a dark snake moving into a concrete pipe", caption: "A black racer entering a pipe" },
            { img: "video/alligator-fish.jpg", video: "video/alligator-fish.mp4", alt: "Infrared video of an alligator in shallow water at night", caption: "An alligator at night" } ] },
        { title: "What we did",
          text: ["We ran cameras at 33 sites from February to June 2023, for 1,921 trap-nights. Where we could, we hung each camera from the underside of a manhole so that it looked straight down at the pipe floor.",
            "We then used occupancy models, which account for animals that were there but missed, to ask which features of a pipe raccoons and southeastern myotis bats respond to."] },
        { title: "What we found", shape: "2/1",
          text: ["Raccoons turned up at 21 sites and were recorded 1,755 times. They were less likely to use a pipe the farther it was from the nearest exit.",
            "Southeastern myotis turned up at 13 sites and were recorded 418 times, mostly at three of them. They were more likely to use larger pipes, and less likely to use pipes under a lot of pavement."],
          photos: [ { img: "img/raccoon-ladder.jpg", alt: "Infrared photo of a raccoon on the metal rungs of a manhole", caption: "A raccoon on a manhole ladder" },
            { img: "img/bat-wingspan.jpg", alt: "Infrared photo of a bat with its wings spread inside a pipe", caption: "A bat in flight" },
            { img: "img/armadillo.jpg", alt: "Infrared photo of an armadillo in a concrete pipe", caption: "An armadillo in a culvert" } ] },
        { title: "Why it matters",
          text: "Cities already own this habitat, and small changes can make it safer. Flushing pipes to clear debris can endanger roosting bats, and heavy rain can trap them under a manhole cover. Checking for bats before flushing, or changing when it happens, would lower the risk." },
      ] },
  ],

  footer: "© Alan Ivory, University of Florida",
};
