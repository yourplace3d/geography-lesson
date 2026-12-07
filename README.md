# 3D Teaching

**Geography lessons on a 3D model of any place. A teacher collects views of the model as stops, writes a
task for each, and gives the class one link. Ready-made lessons adapt to the teacher's own place; two
example lessons on Athens show what a finished lesson can be: one in history, on the model, and one in
ethics, told as a comic on an empty stage, without the model. Free, no account, works on a tablet.**

**[Open 3D Teaching →](https://yourplace3d.github.io/geography-lesson/)** · [The app](https://yourplace3d.github.io/geography-lesson/app/) · [How it works](https://yourplace3d.github.io/geography-lesson/about/) · [Changelog](CHANGELOG.md)

(Published on this repository's GitHub Pages: see “Where it's published” below.)

## The pages

- `/` (`index.html`, `src/landing.ts`): the landing page. What it is, the example lessons (each plays in the
  app at `app/#ex=<id>`), the ready-made lessons (each opens the app at `app/#tpl=<id>`), and “Open a lesson
  file”, which turns the file into a lesson link. A lesson, view, ready-made or example link that lands here
  is passed on to the app.
- `/app/` (`app/index.html`, `src/main.ts`): the app, with the lesson builder and player in its panel.
- `/about/`: how it works, privacy and data sources.

## Lessons

A lesson is a title and up to 24 stops; a stop is a saved view (place, size, layer, camera, pin,
satellite picture) with a title and a task. It travels in the link, after the `#` (`#ls=<code>&s=<stop>`),
as compact JSON, deflated where the browser can, in base64url; the same JSON, readable, is the lesson file
(`src/lesson.ts`). The lesson being built stays on the device (`localStorage`).

**Ready-made lessons** (`src/templates.ts`, `src/ui/ready.ts`): stops set up for “your place”, with
texts in German and English (other languages get the English ones). Each says what a place needs, measured
from its model: enough buildings for a town lesson, enough height difference for a mountain one, a share
of sea for a coast one. A place that fits becomes the lesson being built; one that doesn't is refused with
the reason. The first is “Our town in 3D” (seven stops: orientation, map view, relief and contour lines,
steep streets, water and green, land use on the satellite image, the town in its region), after the
geography education standards' local-area topics.

**Example lessons** (`src/examples.ts`, `src/ui/example.ts`): a finished lesson about one real place,
to show what a lesson can be and how one is built. Unlike a ready-made lesson it doesn't adapt to the
teacher's place; only the camera adapts to the screen. It plays at once, as the class sees it (from the
start screen, or the landing page's `app/#ex=<id>`), and the address becomes its lesson link; “Change
this lesson” puts it in the builder. The first is **“Athens in 3D: who had a say?”** (“Athen in 3D: Wer
bestimmte mit?”), history for ages 10–12, after Bavaria's Gymnasium 6 unit “Die griechische Antike”,
Baden-Württemberg's 5/6 standard 3.1.3 and NRW's 5/6 Inhaltsfeld 2. Its seven stops share one 2 × 2 km
square, so the camera flies from site to site: Athens from above (508/507 BC, Cleisthenes); the Agora on
the satellite picture (the Council of 500); the Pnyx (6,000 citizens for some decisions; the class puts the
pin on it); the Kerameikos (487 BC, the first ostracism); the Acropolis with contour lines and heights twice
as tall (480 BC, the Persians: why was only one side guarded?); the theatre compared with the Pnyx; and
today's parliament (300 seats) for a written judgement: was Athens a democracy as we understand it today?
The operators climb from naming (I) to judging (III); every stop has a board part and an expected answer
that ends with the sources of its facts (Aristotle's Constitution of the Athenians, Herodotus, Plutarch,
Aristophanes, the German Archaeological Institute's Kerameikos excavation, M. H. Hansen on the assembly,
the Hellenic Parliament). Sites are placed after Wikipedia and the Pleiades gazetteer; the satellite picture
is a fixed clear day (11 September 2026), so it needs no search. Texts in German and English; the other
languages get the English ones.

The second is **“What is a good life? Philosophers in Athens”** (“Was ist ein gutes Leben? Philosophen in
Athen”, `app/#ex=philosophers`), ethics for ages 10–12, after Baden-Württemberg's 5/6 standard 3.0.2.1
“Glückliches und gutes Leben” and Bavaria's Ethik 5 unit “Wahrnehmung und Bedürfnisse”, told as a comic (see
Scenes). It plays on an empty stage (see An empty stage): its scenes are the lesson, the model of today's
city adds nothing to them, so no place is opened and nothing of one is loaded. Seven stops: the owl of
Athena (the questions are 2,400 years old); Socrates and the general Laches on the Agora (about 420 BC: what
is courage?); Plato at the Academy (about 387 BC: the cave, in three pictures); Diogenes in his jar by the
Metroon (about 350 BC: the child and the cup); Aristotle at the Lyceum (335 BC: the middle between too little
and too much, on a balance); Epicurus' Garden (306 BC: bread, a pot of cheese, and friends); and the owl
again for the class's own answer. Each of the five stops opens with its year, so the board picture becomes a timeline; the
operators climb from stating (I) to judging (III). What the figures say retells the sources freely; each
expected answer names them (Plato's Laches, Apology and Republic; Diogenes Laertius; Aristotle's
Nicomachean Ethics; Epicurus' Letter to Menoeceus and Principal Doctrines; Cicero, De finibus). Each stop
keeps its place in one 4 × 4 km square of Athens, with the pin where its figures would stand: that is where
“Change this lesson” opens the builder, and what the stop shows with “empty stage” unticked. Where the
Garden lay is not known: its place is on the road from the Dipylon gate to the Academy, without a spotlight,
and its expected answer says so.

How such a lesson is made (from the curriculum and checked sources to the script, the figures, the cameras
and the tests) and how it is shown to someone before it is published, as pictures to click through, is
written down in `.claude/skills/comic-lesson/SKILL.md`; the tools for the pictures are in `tools/preview/`
(`play.mjs` takes a picture of every press, `page.mjs` makes the page, `measure.mjs` plays every step at
several screen sizes and says where something is off screen, under the card or cut). A lesson on an empty
stage shows in those pictures as it does in the app: nothing has to stand in for the map. What was
researched and reviewed for this lesson is written down in `HANDOFF-philosophers.md`.

A stop on Public transport, Homes or Income shows its data only if the class loads the same data: the link
never carries a file, and the builder says so when such a stop is added.

**Class mode** (one projector, a class without devices): a stop can also name its task's **operator** and
hold a **board part** and an **expected answer**; a lesson names its **subject** and its **language**.
Operators and their levels of demand (AFB I–III) are the KMK's lists for geography, for history (exam
requirements, 1989 as amended 2005) and for ethics (1989 as amended 2006; `src/operators.ts`): the level
depends on the subject (`vergleichen` is II in geography and ethics, III in history; in history
`interpretieren`, `erörtern` and `darstellen` ask for all three, in ethics `gestalten`, `entwerfen` and
`debattieren` do).
The player shows the operator in the lesson's language with its level and a one-line hint, builds the board
picture from the stops before (a stop's own part waits until the teacher adds it, by its button or by the next
press of Next, Page Down or the right arrow, like a build in a slide show), keeps the expected answer behind a
button (the link and the file carry it unless the teacher ticks "Leave out the expected answers"), and has a projector view (see
Presenting). Page Down and Page Up (a presenter's clicker) move between
stops, and so do the arrow keys on the card. In the link a stop is an array by position
(`[title, task, view, check, op, board, expect, figure, headline, focus, talk]`, empty ends dropped) and the lesson carries `v`, `sj`
(subject) and `l` (language); the file has `version: 2`, `subject` and `lang`. Older links and files open:
without a subject a lesson is geography, without a language it shows in the viewer's.

**Presenting**: between stops of the same place the camera flies instead of jumping (`src/scene/flight.ts`):
it rises on a far move so the class sees where it goes and comes down on the next stop, along the
zoom-and-pan path of van Wijk and Nuij (2003), at a calm pace (0.7–3.2 s); a larger square around the same
centre loads and then flies out from the view shown; where the device asks for less motion it jumps. A stop
can open with a **big number or year and one sentence** (`figure`, `headline`): the player shows them first,
large, and the task follows on the next press, then the board part, then the next stop; going back shows a
stop as it was left. A stop can have a **spotlight** (`focus`, `<lat>,<lon>,<metres>`, set in the stop's
editor around where the pin is): once the camera has arrived, the model fades back (greyer, a shade darker than
the page) outside that circle on the ground (`src/scene/spotlight.ts`: a few lines added to every mesh's shader before it is first
drawn, one set of uniforms for the scene; `src/ui/spotlight.ts` fades it in and out). The **projector view**
keeps the screen for the model: the stop's text runs in a large bar along the bottom with a small dock of
buttons at its end, the model centres in the part above it, and the board picture shows at the top right only
when needed (a tab at each new stop, open when a part is added). The new fields come last in a stop's array,
so apps from before skip them. "Our town in 3D" opens its relief stop with the height difference measured on
the place.

**Scenes** (a stop's `talk`): a stop can have a short scene, played like a comic. Drawn figures stand on
the model where the stop's pin is (without one: at its spotlight, else in the middle of the square) and
speak in bubbles, one line per press of Next, after the opening and before the task; the pin makes way
for them. The scene is a script, one bubble per line (`src/comic/talk.ts`): `Socrates: What is courage?`
is a speech bubble, a line wholly in brackets after the name a thought, a line without a name the
narrator's box, and `[[cave-shadows]]` at the start of a line puts a picture panel in the bubble. Up to 12
lines of up to 240 characters. The cast (`src/comic/figures.ts`: Socrates, Plato, Aristotle, Diogenes in
his jar, Epicurus, a soldier, an owl, a woman, a man, a girl, a boy) answers to its names in German,
English, Spanish and Portuguese; any other name gets one of the plain figures and keeps its name. The
picture panels (`src/comic/art.ts`) are Plato's cave in three pictures and a balance for Aristotle's middle.
All of it is our own SVG drawings, animated with CSS (a figure hops and moves its mouth when its line
comes, the shadows pass along the cave's wall, the balance comes to rest); where the device asks for less
motion, nothing moves. The first two speakers stand there from the start; a third takes the place of
whoever spoke longest ago; each shows its latest line, the earlier one stepping back. The stage
(`src/ui/comic.ts`) is HTML over the model, always the same size, placed each frame at its spot on the
ground (`Viewer.screenOf`); it lays out every line once, unseen, when the camera arrives, and stands where
all of them fit on screen, clear of the stop's card, the board picture and the credits, so the figures keep
their place through the scene. Where the screen is too crowded for that (a long task in the projector's bar,
the board picture open), it makes do with room for what shows now, and at last with the one bubble being
read. On the projector everything is larger; on a narrow screen only the line being read shows, above the
figures. On the way to a stop the owl flies along, if it has a part in the
scene there or had one in the scene before. Going back shows a stop with its scene played; on to it
again, the scene starts from its first line (so Back, then Next, plays it again). In the builder a stop's
editor has the script as a text field, and the scene shows on the model as it is written.

**An empty stage** (a stop's `shows: 'stage'`): a stop can show an empty stage instead of the model, for a
scene that needs no place. The lesson's frame stays as it is (stops, a press per step, the opening, the
task with its operator, the board picture, the projector view, the link and the file); only what stands in
the model's place is different. The model is put away with all that belongs to it (its canvas, the panel,
the map's buttons and credits, the notes about loading) and nothing is loaded for the stop: a lesson whose
stops are all on the stage never opens a place, asks no map server for anything and needs no connection once
the app is there. The figures stand in the middle of what the lesson's card leaves free, larger than on the
model, in a pool of light (`.comic[data-plain]` in `src/styles.css`; the wall and the floor are the
`--stage-…` colours); one figure alone stands a little to the left, so that it and its bubble are in the
middle together; a picture's bubble stands beside the figure like a board, so the figures keep their place
when a picture comes and goes. On to the next stop nothing flies: the next cast is simply there. A tap on
the stage goes on, like Next. A lesson can mix both: the model is put away for a stop on the stage and is
back for the next. The stop keeps its view: it is the place the builder opens (“Change this lesson” on a
stage loads it then) and what the stop shows without the stage; its check and its spotlight are kept too,
and wait until it shows the model again. In the builder the stop's editor has “Show an empty stage instead of
the model”; ticked, the stage shows at once in the model's place, as the class will see it. In the link it
is the twelfth part of a stop (`'stage'`), in the file the property `shows`; a link made before opens as
before, and an older version of the app shows such a stop on the model.

## Counting

Per day, counts only (`src/count.ts`): visits (`new`: a browser seen for the first time; `back`: the
first visit of a day by one seen before; detail `landing`, `app` or `lesson`), lessons `made` (`link` or
`file`), lessons `opened` from a link, and `ready`-made lessons used (by id; the examples as `athens` and `philosophers`). Each is a call to the
database function `count_teach(kind, detail)` on Supabase, which only accepts those words and adds 1 to
that day's row in `teach_counts`; browsers can't read the table. The browser keeps one note, the day of
its last visit (`tl:seen`), to tell new from returning. Nothing is counted on local addresses or in a
browser driven by a program (the tests).

## The layers

One layer at a time, so the model doesn't get crowded. A route of your own isn't one of the layers: it
shows over whichever layer you pick.

- **Steepness:** roads and paths coloured by how steep they are, from golden yellow (3–6 %) to dark red
  (over 15 %), anywhere, from the terrain the model already has. Planning a run, a ride, a hike or a
  stroll? This is where it climbs. No green: on this map green is parks and woods, and red–green is what
  colour-blind people can't tell apart; each step is darker than the last, so the order reads without colour.
- **Traffic (Hamburg):** how many cars or bikes the City of Hamburg's counting points counted in each of the
  last 24 hours, live from its open SensorThings API, as red streets that rise with the traffic, and a bar
  chart of the day in the panel. Each count spreads along the streets around its counting point and fades
  out over a distance you set (100–500 m, 300 m to start); it follows the street network, and into smaller
  streets it fades four times as fast, so a quiet street next to a busy one stays quiet. Where counts meet,
  as at a crossing counted on every side, they add up, so the whole crossing rises. Only the white dots are
  counted; in between it's an estimate, and the panel says so. Pick an hour in the chart, or replay the day,
  and the streets rise and fall; tap a dot for that point's day. The chart is also a table. Only Hamburg so
  far; elsewhere the panel says so and offers Hamburg.
- **Public transport, from your city's timetable:** "Find timetables for this place" lists the open
  timetables the [Mobility Database](https://mobilitydatabase.org/) has for the square shown (about 2,600
  in use, worldwide), most local first, with their size; one tap loads one, and more can be added (a city's
  buses and its trains often come separately). Or load a timetable file (GTFS, a ZIP) yourself. Trams,
  buses, trains, U-Bahn and ferries move through the square as the timetable has them: a bar chart of the
  trips into the square per hour, a clock, a replay at 1 minute, 10 minutes or 1 hour a second, and the
  lines as chips. Tap a vehicle or a chip to see one line; pick any day the timetable has. The file is read
  in the browser, in a background worker, and never uploaded: a city's or a region's file works (Hamburg's
  39 MB file opens in about 10 seconds), a whole country's is too big. If the square shown has none of its
  lines, the app goes to where it is busiest. "Try Freiburg's timetable" loads Freiburg's, which we host.
  Lines are painted in their mode's colour (trains green, U-Bahn blue and dashed, trams red, buses grey,
  ferries dark yellow); replays at 10 minutes or an hour a second leave fading trails. It's the plan, not
  live, so delays don't show.
- **Homes and Income:** the buildings coloured by what homes cost, or what people earn, in the area they
  stand in, from open data you load. The panel lists the open sources we know for the place: Germany's
  2022 census (average rent per m² in 100 m squares: download the 9 MB ZIP and load it as it is), CBS for
  the Netherlands (home values per neighbourhood, incomes per district, loaded in one tap for the square),
  and Census Reporter for the US (median home value and household income per block group: download your
  county as GeoJSON). Any GeoJSON or CSV with values per area works too: grid squares (the INSPIRE codes
  the census uses), polygons in longitude/latitude, UTM or Web Mercator, or single points such as sales,
  which only show as the median of each 100 m square with at least five. Five blues, light to dark, each
  hold a fifth of the areas in the square; buildings without a value turn grey. The pin's area is outlined
  and its value shown, with how it compares. "Try" loads Freiburg's rents or Amsterdam's incomes, which we
  host. Germany publishes incomes only per town, so the Income layer has no source there yet.
- **Your route:** load a GPX or TCX file (Strava, Garmin, a race website) and pick the stretch to show; the
  model follows it, over any layer. On Steepness the line takes the steepness colours (and only the route is
  coloured), with start, finish, km markers and the steepest climbs labelled, a replay at the recorded pace,
  and a height profile. The file is read in your browser and never uploaded.
- **Satellite image:** one button lays the last confirmed photo of the square from space under the
  model, and under whichever layer is picked. "Confirmed" means checked: the Sentinel-2 satellites pass
  every few days, each picture comes with the satellite's own map of clouds, and the app shows the newest
  one that is clear over the square (at most 1 % of it under solid cloud or shadow), with its date and age. Earlier and
  Later step through the confirmed images, a month and year jump back as far as 2016, and the link carries
  the picture shown. One pixel is 10 m: good on 2–4 km, blurry on a small square, and the panel says so.
  It loads about 1–5 MB, only when asked for, and says how much it loaded.
- More layers are planned: water, energy.

## The model under the data

- **Search anything:** an address, a street, a village, a postcode or `lat, lon`, a map link, or your location.
  Postcode and county results land on their village, not in a field.
- **Any square from 300 m to 4 km**, in 100 m steps, with terrain you can exaggerate (1×–5×) and contour lines.
  Buildings stand at their mapped height; where none is mapped the app estimates it and says how many.
- **Tap a building** to pin it and see its area's value; double-tap / double-click a spot to load the area there.
- **In your language:** English, Spanish, Portuguese (Brazil) or German, from the browser's language or the picker in
  the settings. Share links carry no language, so each visitor sees their own.
- **Share it:** the link opens the same view, layer and pin. It holds coordinates only, never the address you
  typed or a file you loaded. Or download it as an image (PNG) with your own title and the data's credits.

## Controls

| | Touch | Mouse | Keyboard (model focused) |
| --- | --- | --- | --- |
| Turn and tilt | one finger | drag | arrow keys |
| Slide | two fingers | right-drag or Shift-drag | Shift + arrow keys |
| Zoom | pinch | wheel | + / − |
| Move the pin | tap a building or the ground | click | — |
| Load the area there | double-tap | double-click | — |
| North up / reset | compass / reset buttons | | N / 0 |

## Run it yourself

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/ — host it anywhere (relative paths)
npm test           # unit tests (vitest)
npm run e2e        # build + headless-browser test (needs Playwright), screenshots in e2e/out/
```

It is a static TypeScript app on three.js with no server and no API keys: the browser fetches map
tiles, terrain and address search straight from free public services.

**Where it's published.** On this repository's GitHub Pages, `https://yourplace3d.github.io/geography-lesson/`, which is `SITE_URL` in
`vite.config.ts` (or the `SITE_URL` environment variable in the build), so canonical links, preview images
and the sitemap use it. All paths are relative, so the build works under any address.
`.github/workflows/pages.yml` tests and builds on every push to `main`; it publishes only when started by
hand (Actions → “Deploy to GitHub Pages” → “Run workflow” on `main`), so nothing goes live by accident.
GitHub Pages has to be switched on once: Settings → Pages → Build and deployment → Source: “GitHub Actions”.

## How it works

```
search ─▶ geocode (Photon / Nominatim)
            │
            ▼
   ┌── terrain tiles (Terrarium PNG, AWS) ──▶ N×N height grid ──▶ terrain mesh + plinth     ─┐
   ├── vector tiles (OpenFreeMap): buildings with heights ──▶ one merged extruded mesh      ├─▶ three.js scene
   └── vector tiles: roads/water/green/sea ──▶ canvas texture draped on the terrain         ─┘
                                           └▶ sea polygons → flatten to 0 m
       (Overpass API only when the tiles fail: raw OSM, height rule, coastline flood fill)
```

- `src/geo/` — data: projection, polygon utilities, terrain tiles, Overpass queries and parsing,
  the height rule, coastline sea fill, geocoding, an IndexedDB cache for Overpass responses.
- `src/scene/` — rendering: terrain + plinth, merged building mesh, the draped map-layer texture,
  shader patches (contour lines, contact darkening), the viewer (camera, lights, controls).
- `src/data/` — the data-layer engine for overlays on the model: sources (files, links, live APIs),
  matching to the model's local metres, time and playback, and displays (ground paint, raised streets,
  moving vehicles, tinted buildings, 3D labels).
- `src/ui/` — search combobox, loading status, the image download, and a panel per layer. `src/main.ts`
  wires it together.
- Two pages: the app (`index.html`) and “How it works” (`about/index.html`).

Design notes:

- **Exaggeration applies to terrain only.** Each building vertex keeps its ground elevation and its
  height above ground, so moving the slider re-evaluates `y = (ground − ref) × ex + height` without
  rebuilding geometry; contour lines are computed per fragment from the real elevation.
- **Steepness is measured over 60 m, not between neighbouring points.** The terrain data has points 10–30 m
  apart; grades between neighbours would turn every wobble into a ramp. Runs shorter than 25 m join their
  neighbours, bridges are left out (the terrain under them is the valley), and a route runs straight across
  bridges. Steepness uses the real heights, whatever the exaggeration on screen.
- **Map layers are a texture, not geometry.** Rasterising roads/water/green into one canvas keeps
  them glued to the terrain at any exaggeration and costs no triangles; toggling a layer is a redraw.
- **The satellite image needs no server either.** The open Sentinel-2 archive stores each picture as a
  cloud-optimised GeoTIFF: tiles, with their index in the first few kilobytes. `src/geo/cog.ts` reads
  that index and then only the tiles under the square, by HTTP range requests (it reads what the archive
  stores, 8-bit deflate with the horizontal predictor, and refuses anything else). Whether a picture is
  clear is decided for the square itself, from the picture's map of clouds (a few kilobytes): the
  archive's cloud percentage is for a whole 110 km tile and says little about one spot. That map marks
  bright roofs and squares as cloud, pixel by pixel, so a sunny city can be "5 % cloudy"; real clouds
  come in patches. So only marked pixels with marked pixels all around count as solid cloud, and
  scattered marks are let through up to 8 %. Older pictures store the map in 16 bits, which is read too. The pictures are
  in UTM metres of their zone, so the square is laid into them through a grid of exactly projected points
  and painted into the ground texture, under the data layers.
- **The sea comes from coastlines, not elevation.** Terrain tiles report harbour water as ~0 m while
  polders sit below sea level, so elevation can't tell them apart. OSM coastlines (land on the left)
  are rasterised and the sea side flood-filled, then checked against the terrain before use.
- **Rural searches land on the village, not in a field.** Geocoders place a postcode or
  administrative area at the middle of its area — for rural postcodes that is open country between
  villages. Such results are resolved to the settlement the geocoder names for them, and a square
  with fewer than 10 buildings offers the nearest village or town outside it ("Kleinfelde is 2.0 km
  north-east — Go to Kleinfelde").
- **Renders on demand.** Frames are drawn only while the camera moves or something changes.

## Technical choices

- **Renderer:** three.js, not MapLibre — the physical-model look (plinth walls, contact shadow,
  raised traffic streets, moving vehicles, tinted buildings) needs full control of the geometry.
- **No server:** the browser fetches public services directly, behind small interfaces
  (`loadHeightGrid`, the tile loader, `overpass`, `suggest`) that an own tile server or geocoder could
  replace if traffic outgrows the free services.
- **Elevation:** Mapzen/AWS Terrarium tiles (worldwide, CORS, no key; ~10–30 m sources incl.
  SRTM, EU-DEM, 3DEP) instead of Copernicus GLO-30 GeoTIFFs, which need server-side processing.
- **Search engines:** the app page and a static “How it works” page (`about/`) carry titles,
  descriptions, canonical links, Open Graph images and structured data; the build writes
  `sitemap.xml` and `robots.txt` from `SITE_URL`.

## Data and licences

- Map data © OpenStreetMap contributors, ODbL. Attribution is shown in the app and on downloaded
  images; please keep “© OpenStreetMap contributors” next to anything you share.
- Vector tiles: [OpenFreeMap](https://openfreemap.org), schema © [OpenMapTiles](https://openmaptiles.org).
  Fallback map data: the [Overpass API](https://overpass-api.de).
- Terrain: Mapzen terrain tiles on AWS Open Data — see the
  [attribution list](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).
- Address search: [Photon](https://photon.komoot.io) by komoot (suggestions, place names for shared
  links) and [Nominatim](https://nominatim.org) (only when you press Enter before suggestions arrive,
  per its usage policy).
- Traffic counts: Freie und Hansestadt Hamburg, Behörde für Verkehr und
  Mobilitätswende, [Datenlizenz Deutschland – Namensnennung 2.0](https://www.govdata.de/dl-de/by-2-0),
  from the city's open [SensorThings API](https://iot.hamburg.de/). Credited in the panel and on images.
- Timetables found for a place: the [Mobility Database](https://mobilitydatabase.org/) by MobilityData,
  its list and its copies of each operator's file. Each timetable is credited in the panel with its
  operator and licence, as the list gives them.
- Freiburg's timetable (the public transport demo, `public/timetables/`): Freiburger Verkehrs AG (VAG),
  [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), cut down to the files and columns the app reads.
  It runs until 12 December 2026; replace it with the next year's file. A timetable of your own is
  credited with the operators named in it.
- Homes and Income sources, each credited in the panel and on images: Zensus 2022, Statistische Ämter
  des Bundes und der Länder ([dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0)); CBS, Kerncijfers wijken
  en buurten, via PDOK ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)); U.S. Census Bureau,
  American Community Survey 5-year estimates, via [Census Reporter](https://censusreporter.org/). The
  examples in `public/areas/` (Freiburg's rents, Amsterdam's incomes) are cut from the first two; see the
  README there.
- Satellite images: contains modified Copernicus Sentinel data (the year is shown with each image),
  free for any use under the [Copernicus terms](https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice).
  The app reads them from the [Sentinel-2 L2A archive on AWS Open Data](https://registry.opendata.aws/sentinel-2-l2a-cogs/)
  (cloud-optimised GeoTIFFs, kept by Element 84; no key, open to any site). Credited in the panel and on
  images and clips.
- Photon, Nominatim and Overpass are shared community services with fair-use limits. If the app gets
  very popular, the address search should move to an own or paid geocoder.

## Privacy

No account, no cookies, no server of its own. Visits and lessons are counted per day, numbers only (see “Counting”). A lesson link holds the lesson itself, after the `#`, which browsers never send to a server. What you type in the search box goes from
your browser to Photon or Nominatim; share links hold only coordinates and the view; map data you
loaded is cached on your device. A route file is read in your browser and never uploaded or stored, and
no search service is asked where it runs; a share link includes the route only if you tick that, and then
only the stretch shown, without times or a name. With the traffic layer on in Hamburg, the corners of the
square shown go to the City of Hamburg's traffic server to fetch its counts. A timetable file (GTFS) is
read in your browser and never uploaded or stored; reloading the page forgets it. "Find timetables for
this place" downloads the Mobility Database's whole list (the same for everyone) and picks from it on your
device; loading one downloads it from the Mobility Database, which so learns which timetable, not where.
A file of values for Homes or Income is read in your browser and never uploaded or stored; share links
carry the layer, not the file. "Load for this square" (CBS) asks PDOK's server for the square's
corners, as the traffic layer does; the other sources are links you open yourself. The satellite image is
read by your browser straight from the open archive on Amazon's cloud, only once you ask for an image;
that server so learns which part of which picture is read, as the map tile server does. Share links name
the picture shown, nothing else.

## Known limitations

- No LiDAR surface model yet, so many heights are estimates (the app says how many).
- Building parts follow Simple 3D Buildings only partly: roofs are flat, outlines hosting
  `building:part`s are dropped.
- Terrain sea-floor values are clamped at −30 m until coastlines arrive; places far below sea level
  (Dead Sea, Death Valley) are flattened by that clamp.
- No level of detail yet; the 4 km area at full density can be heavy on older phones.

## Ideas for later

- **Colour the blocks.** The OpenMapTiles building layer has a `colour` field (from OSM
  `building:colour` / `building:material`) where mappers recorded one, so a "real colours" style is
  cheap. Letting people paint their own house builds on the pin, which already marks one building.
- **More layers:** water, energy, noise; and suggestions of open sources from users, stored as links and
  checked before they're listed.
- **Sharper photos.** The satellite image is 10 m to the pixel. Many countries publish air photos at
  10–50 cm under open licences (each with its own server and terms): a sharper ground, and roofs, where
  one is known for the place. Street-level photos on façades are a much bigger job (coverage,
  licensing, matching photos to walls).

## Testing

`npm test` covers projection, terrain decoding/resampling, polygon clipping and ring assembly,
OSM parsing (multipolygons, courtyards, building parts, clipping), the height rule, the sea fill,
building-mesh winding and exaggeration, URL state, the pages, lessons (the link code, the file, damaged input), ready-made lessons (the place check, the stops made for a place), the example lessons (texts that fit, every site well inside its square, one square for all stops, the levels and openings, the sources, the satellite picture's tile, the link's length; the philosophers' scenes, cast and pictures, the same in both languages, and that it plays on an empty stage without a word about the model), stops on an empty stage (through the link and the file, its place in the link, what else is kept), scenes (the script: who speaks, thoughts, the narrator, picture panels, names in four languages, the limits; who stands on the stage after each line; the drawings), counting (new and returning visits, no counting on local addresses), routes (GPX and TCX parsing, distances, the stretch that fits
the model, hiding the ends, the replay clock, the share-link code), steepness (grades over a window,
classes, bridges, climbs, height totals, the profile), and traffic counts (the request, parsing, the last
24 hours, adding up both directions of a road, the chart's scale), and timetables (ZIP reading, CSV with
quotes, times past midnight, days and exceptions, route types, the cut to the square for trips that stop
in it, run through it on a shape or cross it straight, positions between stops, the evening before after
midnight), and values per area (map projections, numbers as statistics offices write
them, grid codes, the census's ZIP, GeoJSON in a projection or none named, Census Reporter's download,
points as medians, holes, the classes, the sources for a place), and the satellite image (the archive's
tile names for places around the world, its listings and picture names, the GeoTIFF reader on generated
files, cloud shares, the search through time, the picture laid north up, the link).

`npm run e2e` serves the build, answers Overpass and geocoding from a deterministic synthetic city
(`e2e/fixtures/synthetic-city.mjs`), uses real terrain tiles, and drives search, every control,
keyboard camera, pinning a building (click, drag, share-link round-trip, "Centre here"),
Shift-arrow and two-finger sliding, share link round-trip, the image download with your own title, an
Overpass outage with retry, a phone
viewport, and dark mode with reduced motion. Routes: a GPX from the start page, the stretch picker,
replay, the height profile, steepness on roads and on the route, hiding the ends, the opt-in route link and
opening it, a dropped TCX file, a FIT file, a phone, and that the file never leaves the browser. Traffic
(Hamburg's API answered from `e2e/fixtures/traffic.mjs`): outside Hamburg, a failed answer and retry, the
traffic streets, the spread slider and its link, the chart by pointer and keyboard, a counting point of its
own, the table, replay, bikes, and a route riding on them. Public
transport (a made-up timetable, `e2e/fixtures/transit.mjs`): the Freiburg demo, the day, the chart by
pointer and keyboard, a vehicle tapped, a line's chip, replay and its speed, the table, a
file of your own that opens where it runs, a square it doesn't reach, a file that isn't one, a phone, and
that the file never leaves the browser. Homes and Income (`e2e/fixtures/areas.mjs`): both examples, a
place with no source known, CBS in one tap for the square's box, the census's ZIP as it comes, taps on
buildings, another file and column, a file for elsewhere, files it can't use, a phone, and that the file
never leaves the browser. The satellite image (a made-up archive, `e2e/fixtures/satellite.mjs`): nothing
fetched until asked, the last confirmed image past cloudy ones, north up, earlier and later, a gap of over
a year, the start of the archive, a month, the link, another size of square, removing it, an archive that
doesn't answer, and a phone. The example lesson (Athens with its real terrain; the synthetic map has no
buildings there): from the landing page and the start screen, its openings, operators and board parts, the
camera flying to each site on the one model, the spotlights, the pin on the Pnyx, a message on the projector
clear of the stop's text, the builder, and German. Stops on an empty stage, on the philosophers' lesson
(`e2e/stage-checks.mjs`): nothing asked of the map's servers through all seven stops, the model's parts away
and the lesson's frame as ever, the figures larger and beside the card, a tap going on, pictures coming and
going without the figures moving, the projector view and the crowded end of a stop, the builder (the place
opened only then, the tick, the stage in the stop's editor), a lesson that mixes stage and model, the link,
a phone, and less motion. Scenes on the model, on the same lesson played by its link with the stage taken off
(`e2e/comic-checks.mjs`): the figures on their spot in place of the pin, a line per press and the task
after the last, the owl flying along, thoughts, the narrator's box, the picture panels, the stage on
screen and clear of the card (also on the projector and on a phone, where one bubble shows at a time), Back
and playing a scene again, the script in the builder and a scene written there, the link carrying it, and
nothing moving where less motion is asked for. It fails on any console error.

## Licence

The code is released under the [MIT Licence](LICENSE). Map data and terrain shown by the app keep
their own licences (see “Data and licences” above).
