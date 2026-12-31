# Feedback Loops and Tipping Points

**[Explore the map](https://climate.planetarycouncil.org/) · [Review a data point](https://github.com/PlanetaryCouncil/tippingpoints/issues/new/choose) · [Open the JSON catalogue](https://climate.planetarycouncil.org/data/manifest.json)**

We put ice sheets, ocean circulation, forests and other climate systems on one map so people can ask how a change in one place could affect another. We welcome independent checks from researchers, curious readers and AI systems. A useful contribution can be as small as one corrected coordinate or a source that narrows a claim.

## Start with one question

Could a slowdown in Atlantic overturning have different effects on rainfall in the north and south of the Amazon?

Open **Review data** and choose **Explore Atlantic overturning**. Look for the two Amazon entries under **If it tips, it can affect**. In the [JSON inventory](data/atlas.json), these are `link-18` and `link-19`. Both run from `tipping-7` to `tipping-11`. They describe different regions, opposite effects and different evidence flags.

A reviewer can check whether the underlying studies justify those distinctions. Read the [2025 assessment, figure 2.2.5](https://publications.pik-potsdam.de/rest/items/item_34058_1/component/file_34080/content#page=27) alongside [Wunderling et al. (2024)](https://esd.copernicus.org/articles/15/41/2024/). Look for the regional scope in the original evidence. If the evidence only supports a broader claim, say so.

## Contribute a finding

1. **Identify the record.** Choose **Review on GitHub** beside a claim, interaction or weather reading. The draft includes its ID. For a missing system, [start a new review](https://github.com/PlanetaryCouncil/tippingpoints/issues/new/choose). Search [existing issues](https://github.com/PlanetaryCouncil/tippingpoints/issues) first.
2. **Check the evidence.** Cite the original source and exact page, figure, variable or query. Include the location, date, units and baseline where relevant. Distinguish an observation from a model result or a hypothesis.
3. **Report the result.** State what you could reproduce, where the evidence differs and what remains uncertain. Include the map commit or snapshot date. A confirmed value with a repeatable calculation is welcome.
4. **Propose a small change.** Suggest corrected wording, a new data point or a missing connection. For a link, identify both systems, the direction of influence, the physical or biological mechanism, its scale and any evidence against it. For a new layer, include its resolution, coverage, licence and update frequency.

An issue opens a discussion. A pull request can implement the change. Reviewers should compare the proposed change with its source, repeat the calculation where possible and record unresolved disagreements before merging. Keep a proposed interaction separate from assessed links until the evidence supports it.

### Example of a reproducible check

The included air snapshot for `site-1` in the Amazon gives **27.8 °C** on 24 December 2026. The 1991–2020 mean for 24 December at the same ERA5 grid cell is **25.9 °C**. Subtraction gives **+1.9 °C**. This checks one day at one location. It tells us nothing by itself about whether the forest has crossed a tipping point.

## For AI reviewers and data tools

The [short reviewer guide](llms.txt) also appears at the start of the [HTML source](index.html). No JavaScript is needed to read the catalogue. Follow paths relative to [manifest.json](data/manifest.json) and verify the SHA-256 of the downloaded bytes before parsing. For reproducible reviews, use the same Git commit for every file.

| File | What to check |
| --- | --- |
| [atlas.json](data/atlas.json) | 41 feedbacks, 25 potential tipping systems, 9 boundaries, 12 sites, tours, current paths and source records |
| [atlas.json](data/atlas.json) · `areas` and `interactions` | 25 tipping areas plus 3 connecting components, with 28 directional links. Watch for different regional bounds on the same pair |
| [ocean.json](data/ocean.json) | NOAA OISST v2.1 preliminary daily sea surface temperatures and anomalies against 1971–2000 |
| [air.json](data/air.json) | ERA5 daily mean air temperature at 2 m, in UTC, at the 12 sites |
| [normals.json](data/normals.json) | Calendar-day means for 1991–2020 and the historical query for each site |

Join `sourceId` or `sourceIds` to `sources[].id`. Use `locator` to find the relevant part of a publication. The feedback and tipping inventories overlap. The `related` field is for discovery. Only `interactions` encodes directed effects. Its `assessmentSourceIds` identify the assessment literature as a whole. Check individual mechanisms against those publications. A false `veryLimitedEvidence` flag does not imply high confidence.

Here is a query for the example above, using jq.

```sh
jq '.interactions[] | select(.sourceArea == "tipping-7" and .targetArea == "tipping-11")' data/atlas.json
```

AI reviewers can return one JSON object per finding. The example below checks arithmetic only. Cite the underlying publication separately when evaluating scientific claims.

```json
{
  "record": "site-1",
  "date": "2026-12-24",
  "field": "anomaly",
  "sources": ["data/air.json", "data/normals.json"],
  "method": "27.8 minus 25.9, same calendar day and grid cell",
  "result": "reproduced",
  "value": 1.9,
  "units": "degC",
  "limitations": "Checks snapshot arithmetic only"
}
```

### Weather and geographic coverage

Open **Weather & JSON** and select **Keep layer on globe** to compare temperatures with other systems. On first use, each layer checks for a newer observation date. **Download displayed JSON** captures the actual dataset in that session. Repository snapshots stay fixed until a contributor updates them.

- **Ocean.** Each 1° cell averages valid paired 0.25° pixels. The index is row × 360 + column, starting at zero in the north-west. Null means no valid pair. Preliminary data can change. Current arrows are illustrative and do not track measured velocities.
- **Air.** [ERA5 via Open-Meteo](https://open-meteo.com/en/docs/historical-weather-api) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We calculate anomalies using the nearest model cell without elevation correction. The latest shared day needs values at all sites. Air and ocean datasets use different reference periods.
- **Regions.** Each area describes the basis of its outline. Some are generalised. The `maskIndex` points into [regions.js](regions.js). See [tools/build_regions.py](tools/build_regions.py) for inputs and processing. Paths in GeoJSON use longitude then latitude.

## Run and verify

Use Python 3 and Node 20 or later. Serve the repository root with `python -m http.server` and open [localhost:8000](http://localhost:8000/). No build step is required.

```sh
node export.cjs --check
python verify.py
```

These checks compare the export with the application, validate hashes and references, check interaction bounds and reproduce air anomaly arithmetic. They also check that the HTML guide matches `llms.txt`. Scientific interpretation still needs independent review.

To compare the ocean grid with the original NOAA file, install h5py and NumPy, then run `python verify.py path/to/original.nc`. For newer readings outside the browser, run the following from the project root.

```sh
node latest.cjs ocean > latest-ocean.json
node latest.cjs air > latest-air.json
```

### Change the map

| Change | Edit |
| --- | --- |
| Site, tour or planetary boundary | [data.js](data.js) |
| Feedback, tipping system or related record | [inventory.js](inventory.js) |
| Direction, mechanism, evidence flag or region | [areas.js](areas.js) |
| Atlantic current path | [currents.js](currents.js) |
| Weather calculation | [observations.js](observations.js) |

Keep existing array positions stable because IDs depend on order. If adding a category, preserve the published inventories and document how the addition is counted. Edit the source files, run `node export.cjs` followed by `node manifest.cjs`, then repeat both verification commands. Include generated JSON in the pull request. Keep the source comment and `llms.txt` in sync.

[Three.js licence](LICENSE.txt) · [jsfive and pako notices](vendor/NOTICE.txt)
