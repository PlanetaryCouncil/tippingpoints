# Feedback Loops and Tipping Points

[Explore the globe](https://climate.planetarycouncil.org/)

Open **Weather & JSON** to view sea surface temperatures across the globe or daily mean air temperatures at 12 sites. Select **Keep layer on globe** to compare observations with the atlas. Atlantic current arrows are a schematic. A single day's anomaly does not measure distance to a tipping point.

Point at a tipping system to light up its area and the systems it can affect. Links and mechanisms are in `areas.js`, from the Global Tipping Points Report 2025 and Wunderling et al. (2024). Area outlines are in `regions.js`, built by `tools/build_regions.py`.

## Machine access

Start at [data/manifest.json](data/manifest.json). It lists JSON paths, SHA-256 checksums, observation dates and provider queries. The published JSON files are dated snapshots. On first opening each layer, the browser checks for recent data and keeps a dated fallback. **Download displayed JSON** exports both temperature and anomaly for the selected dataset. To fetch fresh JSON outside the browser, run these commands from the repository root with Node 20 or later.

```sh
node latest.cjs ocean > latest-ocean.json
node latest.cjs air > latest-air.json
```

- [Atlas inventory](data/atlas.json) contains sources, 41 feedbacks, 25 potential tipping systems, related IDs, locations, tours, planetary boundaries and GeoJSON LineString geometries. Links illustrate relationships. Counts overlap.
- [Ocean](data/ocean.json) contains NOAA OISST v2.1 preliminary data and anomalies relative to 1971–2000. Each cell is the arithmetic mean of valid paired source pixels. The flat index is row × 360 + column from the north-west. Null marks missing data. Preliminary files can be replaced by revised observations.
- [Air](data/air.json) uses [ERA5 via Open-Meteo](https://open-meteo.com/en/docs/historical-weather-api) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We calculated daily anomalies against [1991–2020 calendar-day means](data/normals.json). Each location includes its original climatology query. The common date requires all 12 sites. Avoid direct comparisons with ocean anomalies because reference periods and measured variables differ.

## Verification

Run `node export.cjs --check` to compare the JSON export with the application data and `python verify.py` to check links, hashes and air anomalies. To independently reproduce the ocean aggregation, install h5py and numpy and run `python verify.py path/to/original.nc` with the NOAA file referenced by the snapshot. After editing atlas data, run `node export.cjs` then `node manifest.cjs` and repeat the checks.

Serve this directory over HTTP, for example with `python -m http.server`. No build step is required. Three.js licence is in LICENSE.txt. The NetCDF reader uses jsfive 0.4.2 and pako, see vendor/NOTICE.txt.
