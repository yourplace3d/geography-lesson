# Change over time: open data for "case" lessons

Research note, 9 December 2026. **Research only: nothing is built and nothing is decided.**

## The idea

Lessons that show a landscape or a town *changing*, as dated steps played on the 3D model: a river bend
moving, a glacier retreating, lava spreading, a lake filling, a town growing.

It started from a browser simulation of meandering rivers (rivers.roberthodgin.com). That is an artwork
with no stated licence and an invented landscape, so it can only be a link. The lessons use real, dated,
open data instead.

## The inverted way of building

Until now the tool came first: a layer that works for any place (steepness, satellite, water), then
lessons made with it. That needs data that covers the whole world.

For change over time the order flips: **task → place → data slice → stops.**

- A task names one phenomenon, one place and one time span ("the lava on La Palma, September to December
  2021"). Only that slice is fetched, once, cut to the square, and shipped with the lesson as a small file.
- Data that exists for one place only (a glacier's outlines since 1850, one town's growth steps) becomes
  usable. It would never make a worldwide layer.
- This is decision 10 ("topic first: the place follows from the topic") and the shape of the planned topic
  packs (plan step 5).
- Two kinds of lessons side by side: "your place" lessons that adapt to any place ("Our town in 3D") and
  **case lessons** fixed to the best example, like a textbook's Raumbeispiel.

## How this was researched, and its limits

- Web searches only, in four strands (water, glaciers, volcanoes and other fast change, towns): about 95
  searches.
- The cloud session's network cannot open the data providers' pages. **Every licence below was read in a
  search result's summary, not on the provider's page.** "Seen" means the wording appeared in a summary;
  "not confirmed" means it did not. Re-read each licence on the live page before a case ships.
- Slice sizes are estimates. Figures such as retreat in metres come from summaries and must be checked in
  the data itself.

## Cases that look ready to build

Allowed licences (decision 14): public domain, CC0, CC BY, CC BY-SA or an equal open government licence.
No NC, no ND.

| # | Case | Data | Dated steps | Licence (status) |
|---|---|---|---|---|
| 1 | **Glacier retreat:** Rhône glacier or Morteratsch (Switzerland) | Swiss Glacier Inventory outlines, GLAMOS | 1850, 1931, 1973, 2010, 2016, 2023 | CC BY 4.0 (seen) |
| 2 | **Moving river bends:** a bend of the Ucayali (Peru) | JRC Global Surface Water, yearly water history, 30 m | every year 1984–2021 (38) | "free of charge, without restriction of use", credit EC JRC/Google (seen on catalogue pages) |
| 3 | **A lake appears:** Geiseltalsee, flooded 2003–2011 | the same JRC data | every year | as 2 |
| 4 | **Forest dieback:** Harz (Brocken, Schierke, Torfhaus) | DLR Forest Canopy Cover Loss Germany, 10 m | monthly, Sept 2017–Sept 2024 | CC BY 4.0 (seen for the 2025 version) |
| 5 | **Lava and new land:** Kīlauea 2018 (Hawaii) | USGS geospatial database of the 2018 eruption | May–Sept 2018 | CC0 / US public domain (seen) |
| 6 | **Lava in Europe:** La Palma 2021 | Copernicus EMS activation EMSR546 | 64 products; 18 updates in the first three weeks | Copernicus "free, full and open access", credit line (seen in part) |
| 7 | **Flood:** Elbe, June 2013 (Dessau, Fischbeck) | Copernicus EMSN056, EMSR047 | 2 June–5 July 2013 | as 6 |
| 8 | **Glacier retreat, Austria:** Pasterze | Austrian glacier inventories, PANGAEA | about 1850, 1969, 1998, 2006, 2015 | CC BY 3.0 (seen) |
| 9 | **Lava at a town:** Grindavík 2023–2025 (Iceland) | Náttúrufræðistofnun, Sundhnúksgígaröð | Nov 2023–Apr 2025 | CC BY 4.0 (seen) |
| 10 | **Glacier collapse:** Blatten, May 2025 (Switzerland) | swisstopo Rapid Mapping orthophotos | 19 and 30 May 2025, plus older aerial years | free use, source "FOEN, swisstopo" (seen) |

Notes per case:

1. **Swiss glaciers.** Shapefiles from doi.glamos.ch, no key. A glacier's outlines are probably under
   300 kB. The length-change series (one CSV per glacier, CC BY 4.0) makes a chart beside the model.
   Inventory years are mean years (2016 uses pictures from about 2013–2018). GLAMOS says the owners' terms
   apply to third-party originals. Retreat seen in summaries: Rhône 1.9 km since 1874, Morteratsch about
   2.7 km 1900–2023, Great Aletsch 3.2 km since 1870: verify in the CSV.
2. **Ucayali.** Bends shift by more than 1 km in the series and cut off (42 cut-offs 1985–2015 over
   1,500 km; about 36 m a year on average, Schwenk et al. 2017 after Constantine et al. 2014: the summary
   could be read for either the Ucayali or the Mamoré). The data is a picture per year, so the slice has
   to be turned into outlines. No reach coordinates yet. An alternative: yearly channel masks for 80
   rivers on Dryad (Greenberg et al. 2024), licence not confirmed. German rivers are too narrow for 30 m.
3. **Geiseltalsee.** Flooding began 30 June 2003 and ended 2011 (18.4 km²). Goitzsche (1999–2002) is the
   alternative. The series ends in 2021.
4. **Harz.** The app's satellite timeline (2016 to today) already shows this with no new data. The DLR data
   adds a clean "lost by month" layer. Also: Hansen/UMD Global Forest Change, yearly, 30 m, CC BY 4.0 (seen
   on a secondary page).
5. **Kīlauea.** Not verified: whether each outline carries its date. About 700 homes lost, no deaths
   (from memory: check).
6. **La Palma.** The buried village of Todoque and the lava delta. Thousands lost their homes: handle with
   care. Not usable: Zenodo 5833771 (CC BY-NC). Not confirmed: the Cabildo's open-data portal, IGN's
   updated base map.
7. **Elbe.** EMSN056 holds "flood extent of every available source" over five weeks. The Ahr flood of 2021
   (EMSR517) is before/after only, and a far heavier subject.
8. **Pasterze.** One file for all Austria (about 4 MB). "2006" uses laser scans from 2004–2012.
9. **Grindavík.** Outlines, terrain models and orthomosaics; how to download them is not confirmed. The
   town was evacuated and houses burned.
10. **Blatten.** Pictures, not outlines: 20–40 MB per frame before shrinking. The village was destroyed and
    one person is missing: handle with care, or leave out.

## Towns growing

**No open, ready-made growth data for German medieval towns was found.** The historic towns atlases
(Deutscher Historischer Städteatlas and the Westphalian atlas in Münster, Hesse's LAGIS, Austria's) have
growth-phase maps, but none was confirmed open. LAGIS "Urkataster+" (first cadastre of about 130 towns as
GIS data) is the best lead to ask.

The realistic route: **draw three to five outlines per town ourselves** (a few kB).

1. Founding core with market, and 2. the wall ring: dates from the literature (facts are free to use; do
   not trace the atlas maps); geometry from today's street pattern in OpenStreetMap, checked against
   Merian's town view (1640s, public domain, more than 2,000 plates).
2. About 1840 and about 1900: state survey maps. North Rhine-Westphalia is confirmed open
   (dl-de/zero-2-0: Uraufnahme 1836–50, Neuaufnahme 1891–1912, as WMS), so Soest or Lemgo would work.
3. Today: OpenStreetMap.

Other sources:

- **Saxony:** SLUB Virtuelles Kartenforum, about 9,000 georeferenced maps 1782–1943, CC BY-SA 4.0 (from a
  2015 paper: recheck). **Saarland:** TK25 1935–40, dl-de/by-2-0 (seen). Bavaria, Baden-Württemberg,
  Brandenburg, Lower Saxony, Saxony-Anhalt: not confirmed.
- **OpenHistoricalMap:** CC0, features with start and end dates, tiles filterable by year. Coverage of
  German towns is patchy; its best use is as the home for outlines we draw.
- **Netherlands, BAG:** every building with its year of construction, public domain (seen). Deventer,
  Zutphen or Amersfoort could grow building by building. How reliable the years before 1900 are is not
  confirmed.
- **Modern growth, any place:** DLR World Settlement Footprint Evolution, yearly 1985–2015, 30 m,
  CC BY 4.0 (seen). Needs a 5–10 km frame.
- **The founding wave 1150–1350, as a chart:** Buringh, European urban population 700–2000, CC0 (seen).

## Checked: not usable, or not confirmed

- **Smithsonian Global Volcanism Program:** non-commercial use only. Not open.
- **Bavarian glaciers** (Bavarian Academy of Sciences): maps and areas published, no licence found. Ask.
- **WGMS** glacier database: "open access" with citation, no CC label. **RGI:** one outline per glacier,
  no series.
- **swisstopo historical maps and aerial pictures:** a time-series map service exists, and swisstopo's
  terms since March 2021 allow free use with the source named; that these terms cover the historical
  layers was not confirmed.
- **Glacier flow speed** (NASA ITS_LIVE): CC0 (seen), but coarse; only the Great Aletsch is realistic.
- **North Sea coast:** no open data for dike lines and polders by year, or for islands moving. NLWKN's
  Homeier maps (1650, 1750, 1860, 1960) are worth asking about.
- **Lignite mines:** no open dated mine-edge data. Satellite pictures are the source.
- **Etna:** flank lava flows 1610–2008 on PANGAEA, CC BY 3.0 (seen); nothing found for recent years.
- **Mount St. Helens:** public domain, but no whole-mountain "after" terrain found.
- **Fagradalsfjall 2021 and 2022:** licences not confirmed; Litla-Hrútur 2023 is NC.
- **Coast change worldwide** (Deltares Aqua Monitor, Shoreline Monitor, CoastSat): not dated frames, or
  licences not confirmed.

## What the app would need

Built once:

1. **A case file** in `public/cases/<id>.json`: the place (centre, size), the steps (each a date, a label
   and outlines in lon/lat, or a picture), and the credit with its licence.
2. **A display** for dated outlines on the ground (the step shown strong, earlier ones faint) and for a
   dated picture on the ground (as the satellite picture is laid today). It follows the engine's four
   parts in `src/data/`: source, match, time, display.
3. **A step slider with play and pause** (`time/playback.ts` exists). A stop saves which step it shows.
4. **A checked task "where next?"**: the class puts the pin where the river, lava or ice will be at the
   next step; the next step shows whether it was right. The class works out the rule from real steps.
5. **Credits** on the stop and on the "Credits" stop (decision 14).

Made per lesson:

6. **The case file itself.** A small script per source in `tools/` downloads the data, cuts it to the
   square and writes the file with its credit. It has to run where the data hosts can be reached: a
   workflow started by hand on GitHub (as planned for topic packs), not a cloud session.
7. **The stops and tasks,** checked against the curricula (plan step 6), and a second reader for the facts.

## A possible order

1. **Glacier (Rhône or Morteratsch).** Ready-made outlines in six steps, a clear licence, tiny files, and
   the relief shows what the 3D model is good for. It also starts the parked Alps lesson.
2. **River bend (Ucayali).** The case this note started from; needs the extra step from yearly pictures to
   outlines.
3. **Harz.** Can be taught today with the satellite timeline; the monthly data comes later.
4. **One medieval town** (for example Soest), with outlines drawn by hand: the first history case, next to
   "Burgen".

## To check before building

- Each licence on its live page (doi.glamos.ch, global-surface-water.appspot.com,
  mapping.emergency.copernicus.eu, geoservice.dlr.de, usgs.gov, doi.pangaea.de, gatt.natt.is,
  swisstopo.admin.ch, open.nrw.de).
- GLAMOS: whether the 1850–1973 outlines fall under third-party terms.
- Kīlauea: a date per outline? EMSR546: file formats and the dates of all products.
- Ucayali: the reach, and the migration figure in the paper itself.

## Sources (as found by search; not opened)

Water
- https://developers.google.com/earth-engine/datasets/catalog/JRC_GSW1_4_YearlyHistory
- https://global-surface-water.appspot.com/download
- https://mapping.emergency.copernicus.eu/activations/EMSN056
- https://mapping.emergency.copernicus.eu/activations/EMSR517
- https://mapping.emergency.copernicus.eu/terms-and-conditions/
- https://mapping.emergency.copernicus.eu/about/citation-guidelines/
- https://datadryad.org/dataset/doi:10.5061/dryad.wm37pvmvf
- https://science.nasa.gov/earth/earth-observatory/meandering-in-the-amazon-84833
- https://www.lmbv.de/wp-content/uploads/2021/04/Flutung_Tgb_Muecheln_2003.pdf
- https://kartenforum.slub-dresden.de/
- https://www.nlwkn.niedersachsen.de/fsk/n31_morphologie/historisches-kartenmaterial-nach-homeier-173016.html

Glaciers
- https://doi.glamos.ch/
- https://doi.glamos.ch/data/inventory/inventory_sgi2023_r2026.html
- https://doi.glamos.ch/GLAMOS_publication_and_data_policy.pdf
- https://doi.pangaea.de/10.1594/PANGAEA.844988
- https://doi.pangaea.de/10.1594/PANGAEA.887415
- https://www.swisstopo.admin.ch/en/terms-and-conditions
- https://www.swisstopo.admin.ch/en/timetravel-maps
- https://www.rapidmapping.admin.ch/files/en/pastevents.html
- https://registry.opendata.aws/its-live-data/
- https://wgms.ch/data_databaseversions/
- https://www.alpenverein.at/gletschermonitor/

Volcanoes and other fast change
- https://www.usgs.gov/news/new-usgs-data-release-geospatial-database-2018-lower-east-rift-zone-eruption-kilauea-volcano-1
- https://www.sciencebase.gov/catalog/item/5ebb4da082ce25b5136182c0
- https://mapping.emergency.copernicus.eu/activations/EMSR546/
- https://zenodo.org/record/5833771
- https://gatt.natt.is/geonetwork/srv/api/records/1134f922-4695-4b7e-a33b-a07026aa2282
- https://geoservice.dlr.de/web/datasets/fccl
- https://geoservice.dlr.de/data-assets/ef9wwc5sff75.html
- https://data-api.globalforestwatch.org/dataset/umd_tree_cover_loss
- https://volcano.si.edu/gvp_termsofuse.cfm
- https://b2find.eudat.eu/dataset/7547b6ba-5c72-573d-a872-89337fb4e3df

Towns
- https://ckan.open.nrw.de/dataset/preussische-kartenaufnahme-nw-1-25-000-uraufnahme-1836-1850-geo-nrw
- https://www.land.nrw/pressemitteilung/amtliche-daten-koennen-ohne-einschraenkungen-genutzt-werden
- https://wiki.openstreetmap.org/wiki/OpenHistoricalMap/License
- https://wiki.openstreetmap.org/wiki/Open_Historical_Map/Dates_And_Times
- https://geoservice.dlr.de/web/datasets/wsf_evo
- https://data.overheid.nl/dataset/10491-bag
- https://de.wikisource.org/wiki/Topographia_Germaniae
- https://www.uni-muenster.de/Staedtegeschichte/en/istg_digital/DHStA.html
- https://lagis.hessen.de/downloads/Faltblatt-Kartenangebote.pdf
- https://b2find.eudat.eu/dataset/13947f0e-7a1a-521b-bde1-0c58f0b798d8
