"""
How dry do Gainesville's forests get, and when?
Keetch-Byram Drought Index (KBDI) from public daily weather records.

Author : Alan Ivory, University of Florida
Data   : NOAA Global Historical Climatology Network Daily (GHCN-Daily),
         station USW00012816, Gainesville Regional Airport, Florida
         https://www.ncei.noaa.gov/products/land-based-station/global-historical-climatology-network-daily
Method : Keetch JJ, Byram GM (1968) A drought index for forest fire control.
         USDA Forest Service Research Paper SE-38 (no DOI).
         Uses 8.30 where the 1968 paper printed 0.830, the correction given by Alexander ME (1990)
         Computer calculation of the Keetch-Byram Drought Index: programmers beware!
         Fire Management Notes 51(4): 23-25 (no DOI).
Units  : the index is defined in US units, so temperature is in deg F and rain in inches.
         KBDI runs from 0 (soil full of water) to 800 (8 inches of water missing).

Run    : pip install pandas matplotlib
         python drought-index-gainesville.py
Output : drought-index-gainesville.png and drought-index-gainesville.csv
"""
import math
import pandas as pd
import matplotlib
matplotlib.use("Agg")                      # write a file, open no window
import matplotlib.pyplot as plt

# ---------- 1. settings ----------
STATION = "USW00012816"
URL = f"https://noaa-ghcn-pds.s3.amazonaws.com/csv/by_station/{STATION}.csv"
SPIN_UP = 1990                             # first year run, then dropped, so the starting value stops mattering
FIRST, LAST = 1991, 2020                   # the 30 years summarized

# ---------- 2. read the station record ----------
raw = pd.read_csv(URL, usecols=["DATE", "ELEMENT", "DATA_VALUE", "Q_FLAG"], dtype={"DATE": str, "Q_FLAG": str})
raw = raw[raw["ELEMENT"].isin(["TMAX", "PRCP"]) & raw["Q_FLAG"].isna()]   # drop values NOAA flagged as suspect
day = raw.pivot_table(index="DATE", columns="ELEMENT", values="DATA_VALUE")
day.index = pd.to_datetime(day.index, format="%Y%m%d")
day = day.reindex(pd.date_range(f"{SPIN_UP}-01-01", f"{LAST}-12-31"))

missing = day.isna().sum()
print(f"Missing days: TMAX {missing['TMAX']}, PRCP {missing['PRCP']} of {len(day)}")
tmax_f = (day["TMAX"] / 10 * 9 / 5 + 32).interpolate(limit=7)             # tenths of deg C -> deg F
rain_in = (day["PRCP"] / 10 / 25.4).fillna(0)                             # tenths of mm -> inches
if tmax_f.isna().any():
    raise SystemExit("A temperature gap is longer than 7 days. Choose another station or period.")

annual_rain = rain_in[f"{FIRST}":f"{LAST}"].groupby(lambda d: d.year).sum().mean()   # inches per year
print(f"Mean annual rain: {annual_rain:.1f} inches ({annual_rain * 25.4:.0f} mm)")

# ---------- 3. the drought index, one day at a time ----------
def kbdi(tmax, rain, annual):
    """Daily KBDI (0-800). tmax in deg F, rain in inches, annual = mean annual rain in inches."""
    q, spell, out = 0.0, 0.0, []           # q = index; spell = rain so far in this run of wet days
    for t, r in zip(tmax, rain):
        if r > 0:
            before = max(spell - 0.20, 0)  # the first 0.20 inch of each wet spell never reaches the soil
            spell += r
            net = max(spell - 0.20, 0) - before
            q = max(q - 100 * net, 0)      # one index point is 0.01 inch of water
        else:
            spell = 0.0
        drying = (800 - q) * (0.968 * math.exp(0.0486 * t) - 8.30) * 1e-3 / (1 + 10.88 * math.exp(-0.0441 * annual))
        q = min(q + max(drying, 0), 800)   # no drying on days cooler than about 44 deg F
        out.append(q)
    return pd.Series(out, index=tmax.index, name="KBDI")

index = kbdi(tmax_f, rain_in, annual_rain)[f"{FIRST}":f"{LAST}"]

# ---------- 4. summarize the 30 years by calendar day ----------
index = index[~((index.index.month == 2) & (index.index.day == 29))]      # leave out leap days
by_day = index.groupby(index.index.strftime("%m-%d")).quantile([0.10, 0.50, 0.90]).unstack()
by_day.columns = ["p10", "median", "p90"]
by_day.round(0).to_csv("drought-index-gainesville.csv", index_label="month_day")
peak = by_day["median"].idxmax()
print(f"Driest day of a typical year: {peak} (median KBDI {by_day['median'].max():.0f})")
print(by_day.groupby(by_day.index.str[:2])["median"].mean().round(0).to_string())

# ---------- 5. draw it ----------
x = pd.to_datetime("2001-" + by_day.index)                                # any non-leap year works as an axis
ink, soft, line = "#2b1910", "#69513f", "#a94409"
plt.rcParams.update({"font.size": 12, "text.color": ink, "axes.labelcolor": ink, "xtick.color": soft, "ytick.color": soft})
fig, ax = plt.subplots(figsize=(10, 5.6), facecolor="#fcf8ef")
ax.set_facecolor("#fcf8ef")
ax.fill_between(x, by_day["p10"], by_day["p90"], color="#e8c9a8", linewidth=0)
ax.plot(x, by_day["median"], color=line, linewidth=2)
at = list(by_day.index).index                                              # position of a "month-day" label
ax.annotate("Median year", (x[at("05-31")], by_day["median"].iloc[at("05-31")]), xytext=(0, 10), textcoords="offset points", ha="center", fontweight="bold")
ax.annotate("Middle 80% of years", (x[at("03-20")], 130), ha="center")
ax.set(ylim=(0, 800), xlim=(x[0], x[-1]), ylabel="Keetch-Byram Drought Index (0 = wet, 800 = driest)")
ax.set_xticks(pd.date_range("2001-01-01", periods=12, freq="MS"))
ax.set_xticklabels(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"])
ax.grid(axis="y", color="#e2d4ba", linewidth=0.8)
ax.set_axisbelow(True)
for side in ("top", "right", "left"):
    ax.spines[side].set_visible(False)
ax.tick_params(length=0)
ax.set_title(f"Soil drought through the year, Gainesville, Florida, {FIRST}-{LAST}", loc="left", fontweight="bold")
fig.text(0.01, 0.01, "Data: NOAA GHCN-Daily, station USW00012816", color=soft, fontsize=10)
fig.tight_layout(rect=(0, 0.03, 1, 1))
fig.savefig("drought-index-gainesville.png", dpi=160)
