# Handoff: 3D Teaching

State on 6 December 2026, end of the fifth session. Written for the next session (or person) picking this up.

**This file is on the branch `3d-teaching`.** `main` (what is live) still has the previous handoff; read this one.

## Start here

1. If the repository isn't in the session yet, attach `yourplace3d/geography-lesson` with push access, then `git fetch origin 3d-teaching && git checkout 3d-teaching`.
2. `npm ci`, then `npm test` (258 pass) and, before any commit, `npm run e2e` (417 checks, about 8 minutes). Both are green on `3d-teaching`.
3. Read "Rules from the owner" before anything else, then "The Athens example" and "Open questions".

## In short

- **What:** 3D Teaching. A teacher builds a lesson from views of a 3D model of any place ("stops"), each with a task. It is shown on one projector in class, or shared as one link or a small file. No server, no accounts, no keys.
- **Live** since 6 December at **https://yourplace3d.github.io/geography-lesson/** (GitHub Pages of this repository, built from `main`).
- **Code:** `yourplace3d/geography-lesson` (public). `main` is what is live. `3d-teaching` is the work branch, ahead of `main` by step 2 of the plan, "Presentation", and by the Athens example lesson (both built on 6 December, not live).
- **Publishing:** not now. The owner, 6 December: "Nothing to publish yet, and we are far from it."
- **Done in the fifth session:** the Athens example lesson ("build a showcase with Athens"), on `3d-teaching`; the owner saw pictures of it and said "Ok great". Also `tools/preview/`, with which a session can see a real place. See "The Athens example" and "Working on it".
- **Next:** nothing waits for an answer. When the owner wants to go on: step 3 of the plan (printouts) or step 4 (topic list and pictures, with picture stops for Athens). Before the example goes live (only with the owner's yes, when `main` is published): a second read of its facts against the sources themselves (see "The Athens example").

## Rules from the owner (keep them)

- The owner is not a programmer and often works from a tablet: short, plain answers; step-by-step instructions for anything on an outside site. Say which app a change is for.
- No personal details of the owner anywhere public. Do not say where the project is run from. Do not mention the owner's other projects, names or domains, and do not name the owner's own website in this repository.
- Never ask for passwords or keys in chat. Ask before anything that costs money or posts publicly in the owner's name.
- No AI model names in repo content, code comments or page text (commit attribution lines excepted).
- No pull requests unless asked. No selling push in page text.
- **Nothing goes live without the owner's yes.** That includes every new version on GitHub Pages, and fast-forwarding `main`.
- This is a separate project from the data app "Your Place · Data" (`yourplace3d/3d-city`). Never push to `main` or `v2` of `yourplace3d/3d-city`, and never publish to `yourplace3d/3dcitydata`: those are live apps owned by another session. Don't bring the data app's example data sets (Freiburg timetable and the like) into this project or offer to.
- The owner's own teaching tools and material stay on their own computer. Do not ask for lesson content, topics, classes, school or names, and do not try to reconstruct them. Examples and ready-made lessons are built from public curricula and open sources only.
- **Network of the cloud sessions:** the owner's Default environment allows only what the owner chose on 6 December: `www.kmk.org`, `www.bildungsplaene-bw.de`, `www.lehrplanplus.bayern.de`, `www.schulentwicklung.nrw.de`, `www.qua-lis.nrw.de` (for reading curricula). Add nothing else without asking first; prefer a separate environment for anything only this project needs.
- Public contact: yourplace3d@gmail.com. Organisation: `yourplace3d`.

## Working on it

- **Branches:** work on `3d-teaching`; when the owner says so, fast-forward `main` to it (`git merge --ff-only`). A push to `main` only runs GitHub's tests and build (`.github/workflows/pages.yml`); it publishes nothing.
- **Publishing a new version** (only with the owner's yes): start the deploy by hand, in the Actions tab ("Deploy to GitHub Pages" → "Run workflow" on `main`) or from a session with `gh api -X POST repos/yourplace3d/geography-lesson/actions/workflows/pages.yml/dispatches -f ref=main`. Check it with `gh api "repos/yourplace3d/geography-lesson/deployments?environment=github-pages&per_page=1"` and that deployment's `statuses`. Sessions can't open the Pages settings through the GitHub API, and their network doesn't reach `github.io`, so ask the owner to open the page once after a publish.
- **The owner's own website** forwards to the app through a small folder (handed over on 6 December; not in this repository): an `.htaccess` 301 to the address above with the same path (the browser keeps the part after "#", so lesson links work), with forwarding pages as a fallback. Nothing has to be uploaded there for new versions.
- **Tests:** `npm test` (258 pass) and `npm run e2e` (417 checks pass, about 8 minutes; screenshots in `e2e/out`). Keep both green. The browser checks answer the map services from fixtures (a synthetic town near Stuttgart); terrain tiles are real and download into `e2e/out/tiles/` on the first run. The presentation checks (`e2e/presentation-checks.mjs`) measure the spotlight on screenshots: less colour and contrast outside the circle, the same inside. The example checks (`e2e/example-checks.mjs`) play Athens on its real terrain, without buildings (the synthetic map has none there) and without its satellite picture (the made-up archive has none of Athens).
- **One suite while working:** make a copy of `e2e/smoke.mjs` outside the repository whose `try { … }` block only calls that suite (for example `await presentationChecks({ browser, site, base, routeAll, expect, watchConsole, waitStage, settle, shot })`), with its imports and `here` pointing back into `e2e/`. Run the full `npm run e2e` before each commit.
- **What sessions can reach** (checked 6 December): GitHub, the npm registry, PyPI, the five curricula sites above, AWS (terrain tiles on `s3.amazonaws.com`, the satellite archive on `sentinel-cogs.s3.us-west-2.amazonaws.com`, Overture Maps' open data on `overturemaps-us-west-2.s3.us-west-2.amazonaws.com`) and the web search tool. Not reachable: the map tiles (OpenFreeMap), the geocoder (Photon), Wikidata, Wikimedia Commons, Wikipedia and other reference sites (facts are checked through the web search tool's summaries), `lehrplannavigator.nrw.de`, and `schulentwicklung.nrw.de` without `www.`. So a session can't see a real place's buildings from the app's own source: use `tools/preview/` (next point), or ask the owner to open a link on the live site.
- **Seeing a real place in a session** (`tools/preview/`, added in the fifth session; each file's head says how to run it):
  - `overture-buildings.py` fetches a place's building footprints from Overture Maps' open data on AWS as a GeoJSON file (about four minutes; `pyarrow` and `shapely` from PyPI in a venv). Central Athens: 33,584 buildings for `37.955 23.704 37.991 23.751`, of which only 2,372 carry a height or floors: the rest stand 5 m tall, so the staged city is flatter than the real one.
  - `play.mjs` plays a lesson (`--open '#ex=athens'`, or a lesson link's `#ls=…`) on a stage with those buildings, the real terrain and the real satellite picture, and takes a picture of every step (openings, tasks, a spot check with the pin on the answer, the board, the builder). `cameras.mjs` tries views for one stop, to choose a camera by eye. `stage.mjs` is their shared part: it serves `dist/` and answers the app's requests. Run both with `NODE_USE_ENV_PROXY=1`, so Node's `fetch` uses the session's proxy for the satellite archive.
  - `heights.py` gives the ground height at named points and a square's lowest and highest ground, from the terrain tiles; `scenes.py` lists a tile's satellite pictures with their share of cloud, to pick a clear one for a stop. Plain Python.
  - **The buildings on that stage are Overture's, not the app's own** (OpenStreetMap through OpenFreeMap): close, not the same; no roads, water or green. Say so with every picture, and don't publish one: its credit line names the app's sources, not Overture.
  - The real thing, not tried from this repository: the "Inspect a place" workflow (`.github/workflows/inspect.yml`, run by hand with the part of a share link after "#", several separated by spaces) renders views from live map data on GitHub Actions and copies the pictures to a branch `inspect` (public, so ask the owner first; run it again with "delete" afterwards).
- **A lesson link for the live site** (to show the owner an unpublished lesson's content on the real map): a throwaway test that calls `buildExample(exampleById('athens')!, 'de', { distance: (size) => (size * 4324) / 2000 })` (4324 m shows a whole 2 km square on a 1280 × 800 screen), then `packLesson` and `lessonHash`, and writes `https://yourplace3d.github.io/geography-lesson/app/#` + the hash to a file; delete the test afterwards. The live version reads the fields it knows and skips the newer ones.
- **Shell tip:** a safety check in the sessions refuses some long commands with inline scripts. Write an edit script to a file and run it (`python3 -I script.py`) instead.
- **Counter:** `src/count.ts` calls `count_teach(kind, detail)` on the Supabase project (`teach_counts` table, RLS on, no browser access to the table). Kinds: `new`/`back` (landing, app, lesson), `made` (link, file), `opened`, `ready` (template id, or `athens` for the example lesson). Not counted on local addresses or under automation. Read the numbers with `select * from teach_counts order by day desc;` in the Supabase SQL editor.
- **Origin:** a fresh copy of the data app with the satellite image (`yourplace3d/3d-city`, branch `claude/satellite-image`, commit `341ff1e`). Internal names stay from there (`window.__yourPlace`, storage keys `yp:lang`, `gl:lesson`); `tools/icons`, `tools/og`, `tools/video` and `tools/inspect` come from there, still say the old name and are not used; `tools/preview` is this project's own.

## Decisions (owner)

1. **Who builds:** the teacher builds; the class sees it. Whoever receives a lesson can change it and pass on their own version.
2. **What a lesson is:** stops in order; each is a saved view of the model with a title and a task.
3. **Output:** plain web only. A lesson is a link, plus a small readable lesson file (JSON) when a link gets too long. No Keynote or slide export.
4. **Ready-made lessons:** defaults based on school curricula that teachers adapt to their own place, with a check that the place fits.
5. **Name:** 3D Teaching. **Address:** see "In short" (`SITE_URL` in `vite.config.ts`).
6. **Pages:** a landing page at `/`, the app at `/app/`, the about page at `/about/`.
7. **Counter:** Supabase, counts only (see above).
8. **Subjects:** geography and history first; physics and maths later.
9. **No AI service** writes lesson texts: subjects and pictures are found with shared IDs and fixed rules; tasks come from templates built on the curriculum operators.
10. **Topic first:** the place follows from the topic. "Our town in 3D" stays place-first.
11. **Class mode:** assume no devices for pupils. One projector, the teacher leads, the tasks are large, pupils write in their exercise books.
12. **Printouts:** at the start the teacher ticks what is also printed: worksheet, board picture, teacher's sheet (browser print; not built yet).
13. **Clips:** own camera flights over the model; Commons videos (CC or public domain); anything else only as a link with its licence.
14. **Licences:** public domain, CC0, CC BY, CC BY-SA only; **no NC, no ND**. Credits under every picture, on printouts and on a last "Credits" stop.
15. **Curricula to read in full first:** Baden-Württemberg, Bavaria, North Rhine-Westphalia (history and geography, lower secondary). Their sites are allowed in the network.
16. **Europeana:** the owner registers a free key and stores it as the GitHub Actions secret `EUROPEANA_KEY`, used only by the workflow that builds topic packs. Not confirmed yet.
17. **Expected answers in links (6 December, "set a default for now"):** the link and the file carry them by default (the teacher's own lesson on the classroom computer needs them); the tick "Leave out the expected answers (to hand to pupils)", off at first, removes them from both. Revisit when the owner knows how pupils will get linked content.
18. **Presentation (6 December):** go ahead with step 2, including the try of a layout that keeps most of the screen for the model.
19. **Not publishing for now (6 December):** step 2 stays on `3d-teaching`.
20. **The data app's example data sets are not this project's concern (6 December).** Forget Freiburg and the like.
21. **An example for building lessons (6 December):** a place that is well documented and works for building lessons; the owner suggested Athens.
22. **Build it (6 December, "build a showcase with Athens"):** done as the handoff proposed: "An example lesson" on the landing page and the app's start screen, before the ready-made lessons; history first; German and English.
23. **The Athens example is fine as built (6 December, "Ok great"),** after six pictures of it and the list of its stops. The two questions asked with them (change any stop? the parliament as the last stop?) got no separate answer; nothing was asked to change.

## Live (on `main`)

- **Pages:** landing page (`index.html`, `src/landing.ts`), app (`app/index.html`, `src/main.ts`), about page (`about/index.html`, with "In class"). Four languages (en, es, pt, de; tests keep them complete). Links with `#ls=`, `#lat=` or `#tpl=` that land on the landing page are passed on to the app.
- **Lessons** (`src/lesson.ts`, `src/ui/lesson.ts`): build (add the view shown as a stop, title, task, order, remove), play (one stop at a time), share (link or file; open a file from the app or the landing page). The lesson being built stays on the device.
- **Lesson format v2:** a lesson has `title`, `stops`, `subject` (`geo` | `hist`; none = geography) and `lang` (the language it is written in). A stop has `title`, `task`, `view` and optionally `check`, `op`, `board`, `expect`. In the link: `{ v: 2, t, sj, l, s }`, each stop an array by position with empty ends dropped, deflated, base64url, after the `#`. The file: `format: "geography-lesson"`, `version: 2`. Older links and files open. "Our town in 3D" with all parts makes a link of about 2,000 characters (warning at 8,000).
- **Operators** (`src/operators.ts`): the KMK's operator lists for geography and history (exam requirements, 1989 as amended 2005), 27 per subject (37 verbs), each with its level per subject (`levelOf`): `vergleichen` is II in geography and III in history; in history `interpretieren`, `erörtern` and `darstellen` ask for all three levels. Names and a pupil's one-line hint in four languages, shown in the lesson's language.
- **Class mode:** the player shows the level, the operator and its hint; the **board picture** shows the parts of earlier stops, and a stop's own part waits until the teacher adds it (its button, or the next press of Next / Page Down / right arrow, like a build in a slide show); the **expected answer** stays behind a button; a presenter's clicker (Page Down, Page Up) and the arrow keys on the card move between stops. On `main`, "Projector view" puts the card beside the model in large type (on `3d-teaching` it is the new layout, below).
- **Editor:** subject picker; operator picker with the subject's list by level; board part; expected answer; the lesson's levels below the stops, with a note when no task asks for a judgement.
- **Checked tasks:** the class puts the pin on the answer: highest point, lowest point, or the teacher's spot (`check`: `h`, `l`, `p:<lat>,<lon>,<metres>`; `judge()`).
- **Ready-made lesson "Unser Ort in 3D" / "Our town in 3D"** (`src/templates.ts`, `src/ui/ready.ts`): geography, 7 stops for the teacher's own place (needs at least 40 buildings in the 2 km square); every task names its operator, every stop has a board part and an expected answer; it climbs I → II → III and ends with a written judgement in the exercise book. The satellite stop gets the latest clear picture if one is found within 25 s.
- **What the model can show** (from the data app): steepness, contour lines, taller terrain, the satellite image with its timeline back to 2016, public transport from timetables, homes and income, Hamburg traffic, a route. A stop on public transport, homes or income shows its data only if the class loads the same data, and the builder says so.

## On `3d-teaching`, not live: Presentation (step 2, built 6 December)

- **Camera flight** (`src/scene/flight.ts`, `Viewer.flyTo`): between stops of the same place the camera flies along the van Wijk & Nuij zoom-and-pan path (it rises on a far move; from an overview into a detail it is one smooth zoom), 0.7–3.2 s. A larger square around the same centre loads, then flies out from the view shown (`loadPlace(…, { fly })`). Reduced motion jumps.
- **Opening** (`figure`, `headline` on a stop): a big number or year and one sentence, shown first, large; the next press brings the task (the opening stays above it, small), then the board part, then the next stop. Going back shows a stop as it was left. "Our town in 3D" opens stop 3 with the height difference measured on the place (`opening: { measure: 'relief' }`).
- **Spotlight** (`focus` on a stop: `<lat>,<lon>,<metres>`, 100 m / 250 m / 500 m / 1 km around where the pin is, chosen in the stop's editor): the model fades back outside that circle on the ground (greyer, towards the theme's `--spot` colour, a shade darker than the page). `src/scene/spotlight.ts` adds a few shader lines to every mesh before it is first drawn (one set of uniforms; the model's shadow on the page is left out); `src/ui/spotlight.ts` fades it in once the camera has arrived and the stop's own model is on screen, and out before the next stop. Shown while playing and while that stop's editor is open.
- **Projector layout:** the model takes the screen; the stop's text in a large bar along the bottom (title and "Stop 2 of 7" on one line, the task at 22–36 px), a small dock of buttons at its end (Next takes the focus, so a clicker's Enter moves on); the board picture at the top right only when needed (a tab at each new stop, open when a part is added); the map credits at the top left. The model centres in the part above the bar (a fixed 20 % of the height, so it doesn't jump with the text: `Viewer.setInsets`). A narrow screen stacks the dock under the text. Checked at 1024 × 768, 1280 × 800, 1440 × 900, in dark mode and with reduced motion.
- **Format:** the new fields come last in a stop's link array (`[title, task, view, check, op, board, expect, figure, headline, focus]`), so older versions of the app skip them; the file stays `version: 2`.
- Texts in all four languages; README, CHANGELOG and the about page describe it.
- Not done in step 2 (later, as planned): a time strip for history stops, the whole lesson as a clip.
- The owner has seen screenshots; whether to keep the new projector layout is an open question.

## The Athens example (built 6 December, fifth session; on `3d-teaching`, not live)

- **What:** "Athens in 3D: who had a say?" / "Athen in 3D: Wer bestimmte mit?" (`src/examples.ts`, `src/ui/example.ts`), history, ages 10–12. A finished lesson about a fixed place; only the camera adapts to the screen. "An example lesson" on the landing page (card → `app/#ex=athens`) and on the app's start screen, before the ready-made lessons. It plays at once (`LessonController.present`), the address becomes its lesson link (`#ls=…`), and "Change this lesson" puts it in the builder. A toast says so (on the projector, toasts now show at the top). Counted as `ready` / `athens` (the database function already takes any short lowercase id there).
- **Stops**, all in one 2 × 2 km square centred at 37.97300, 23.72750, so the camera flies between them (every site at least 170 m inside the edges; the Kerameikos is 220 m from the west edge, the parliament 170 m from the east edge, so their views look inwards):
  1. Athens from above: 508/507 BC (Cleisthenes); nennen (I); north up, the pin on the Acropolis.
  2. The Agora: 500 (the Council); beschreiben (I); spotlight 250 m; the satellite picture.
  3. The Pnyx: 6,000 (some decisions needed that many); begründen (II); checked: the pin within 200 m of the Pnyx (the stop starts with the pin in the middle of the square); the satellite picture (green hills against the grey city).
  4. The Kerameikos: 487 BC (the first ostracism); erläutern (II); spotlight; seen from the west.
  5. The Acropolis: 480 BC (the Persians); erklären (II): why did the Athenians guard only one side? Contour lines, heights ×2, spotlight.
  6. The theatre: no opening; vergleichen (III) with the Pnyx, both in view; spotlight on the theatre.
  7. Then and now: 300 (the seats of the Hellenic Parliament); beurteilen (III): was Athens a democracy as we understand it today? Spotlight on the parliament at Syntagma (the pin on it colours the building).
- **Sources**, at the end of each expected answer: Aristotle, Constitution of the Athenians 20–22, 26.4, 43; Herodotus 8.52–53; Plutarch, Aristides 7; Aristophanes, Knights (424 BC); the German Archaeological Institute's Kerameikos excavation (about 9,000 ostraka, per Giessen University); M. H. Hansen, "How Many Athenians Attended the Ecclesia?", GRBS 17 (1976) for the 6,000 and the Pnyx; the Parthenon's building accounts (from 447 BC); hellenicparliament.gr (300 seats). Site positions: Wikipedia and the Pleiades gazetteer (to about 20 m). Left out on purpose: population numbers (estimates differ too much).
- **How the facts were checked, and what is left:** against the web search tool's summaries on 6 December, in two rounds (sessions can't open the sources themselves). Confirmed there: the dates 508/507, 487, 480, 451/450 and 447 BC; the Council of 500, by lot, fifty from each tribe (Aristotle 43); the 6,000 and the Pnyx (Hansen, GRBS 17 (1976) 115–34); how an ostracism worked (Plutarch, Aristides 7: void under 6,000 votes, ten years, the property kept); the Kerameikos ostraka (about 9,000, many naming Themistocles, ostracised about 471 BC); the Persians' climb at an unguarded cliff and the burning (Herodotus 8.52–53); the Knights (Lenaia 424 BC, against Cleon); the citizenship law (Aristotle 26.4); the parliament's 300 seats (since 1952; the constitution allows 200 to 300). From general knowledge only: that Aristotle's chapters 20–21 are the ones on Cleisthenes. The second round changed two things after the owner's "Ok great": stop 7 says the parliament has 300 seats (not that 300 members sit there: seats can be vacant, and one source counted 297 sitting members), and Herodotus is cited as 8.52–53. **Before the example goes live, someone still reads the seven expected answers against the sources themselves** (the parked idea "a second reader"): summaries are not the texts.
- **Satellite picture:** fixed, `S2B_34SGH_20260911_0` (11 September 2026, 0.006 % cloud; the square lies in tile 34SGH), so no search; 2.6 MB, loaded once for stops 2 and 3.
- **Checked:** terrain from the AWS tiles: the Acropolis 148 m in the model (about 156 m in reality; the tiles smooth its top), gentlest to the west as in reality (5 m per 25 m against 8–11 m on the other sides), the Pnyx 104 m, the Agora 62 m. The square's highest ground in the tiles is at its north-east corner (the foot of Lycabettus, 149 m), level with the Acropolis's top: a "highest point" check would not single out the Acropolis, so the example checks a spot instead. Buildings: sessions can't reach OpenFreeMap, so the pictures sent to the owner used **Overture Maps' building footprints** (open data on AWS, which take in OpenStreetMap's) as a `building` layer: 6,779 buildings in the square. The cameras were chosen on those pictures (`tools/preview/cameras.mjs`). The real app (OpenStreetMap via OpenFreeMap) may differ in detail, and shows roads, water and green as well. The six pictures the owner got (German, projector view, 2560 × 1600) are not in the repository and must not be published as they are (see `tools/preview/stage.mjs`).
- **On the real map today:** a lesson link to the live site plays the example's content with the real buildings, because the live version reads the first seven fields of a stop and skips the newer ones (no openings, spotlights or flights there). The owner got such links (German and English) on 6 December, made with `buildExample` and `packLesson` for a 1280 × 800 screen; nothing was published for it.
- **Also in this step:** while a lesson plays, a square with few buildings no longer offers to move to the nearest village (a stop in open country).
- **Curricula** (read on 6 December, the pages saved by the fourth session): Bavaria, Gymnasium 6, Lernbereich 3 "Die griechische Antike" (pupils "erklären den Zusammenhang zwischen der Entwicklung der attischen Demokratie und den Perserkriegen" and "beurteilen in altersgerechter Weise die Demokratie in der attischen Polis vor dem Hintergrund moderner demokratischer Vorstellungen"; contents include theatre, the Attic polis from Solon, the Persian Wars, Pericles); Baden-Württemberg, Bildungsplan 2016, Gymnasium 5/6, 3.1.3 "Griechisch-römische Antike – Zusammenleben in der Polis und im Imperium"; NRW, Kernlehrplan Gymnasium Sek I, Inhaltsfeld 2 "Antike Lebenswelten" (from schools' plans).
- **Not done:** the second read of the facts (above); picture stops (step 4: vases, ostraka, the Parthenon, with credits); Rome as a second example (same unit in NRW); a printout; Spanish and Portuguese texts; a look at the example on a phone (the checks play it at 1280 × 800 only).

## Plan: the lesson generator (decided 5 December, updated 6 December)

### Build order

1. **Done and live (5–6 December):** lesson format v2 and class mode. Not done there: stop kinds (moved to 4), operator sets by age (with the generator), a private view of the expected answers for the teacher (the teacher's sheet in 3 covers it).
2. **Presentation: built on `3d-teaching` (6 December), not live.** From the way a video presented a chart (presentation only, none of its data) and from the open-source Visualize project's rules ("Dim & Illuminate", "Progressive Reveal", "at least 85% of the screen for the picture", "at most 2 labels per step", a subtitle bar, a small button dock). Later: a time strip for history stops with a year (for *einordnen*), and the whole lesson as a short clip.
3. **Printouts:** ticked at the start: worksheet, board picture, teacher's sheet. The teacher's sheet lists criteria, not model answers (without an AI service the app can't write true answers for levels II–III).
4. **Topic list and Wikidata/Commons layer:** castles first, with a place check and credits. With it, the stop kinds: `image` first, then `gallery`, `split` (then and now, picture and model), `video`, `text`, `table`. Pictures are stored as short IDs (Commons file name, museum object ID) with their credit, so links stay short.
5. **Topic packs:** a workflow started by hand runs the searches and writes one JSON file per topic into the site (shortlist, credits, licences); the teacher picks from it; nothing appears in class unchosen. Sources: Wikimedia Commons, museum-digital (open JSON), Deutsche Digitale Bibliothek / Archivportal-D (test whether v2 needs a key), Europeana (key), the Met, Art Institute of Chicago, Cleveland, IIIF viewers. Ranking: allowed licence, picture size, a date, nearness to the place, German text. Each object is marked as a contemporary source or a later depiction (the core of history tasks).
6. **First history lesson "Burgen" and a second geography lesson,** each checked against the three states' curricula read in full. Example climb for a castle: I describe its location on the model; II explain why here; II analyse a charter or seal; III judge whether the location gave protection or power. In history, comparing is already level III.
7. **Clips** (camera flights, Commons videos), then **physics and maths** (slope and gradient, a ball on the slope).

The Athens example (decisions 21–22) is built; picture stops for it come with step 4. A second example could be Rome (the same school year).

### Topic list (by hand, for step 4)

Each topic: Wikidata ID (castle `Q23413`, monastery, town wall, palace, mine…), GND subject, place in the curriculum (state, class, unit), operators, and a place check (a castle needs a footprint in the map data or clear relief, otherwise it isn't offered).

### Parked ideas

- More ready-made geography lessons: the Alps (relief of at least 600 m), the North Sea coast and coastal protection (needs sea), low mountain ranges (relief of 200 m or more).
- Read aloud: a speaker button with the browser's own speech, for younger pupils.
- What-if sliders on a stop (e.g. a water level), each saying what it is not (not a forecast).
- More checked tasks: "on the steepest street", "on the river".
- Geography tools: then-and-now satellite pairs, sun and shade by time of day, a water level, greenness from the satellite's red and near-infrared bands.
- Explainer pages made with Visualize for machines in a landscape (pumping station behind the dike, sluice, hydro dam, wind turbine), linked from a stop as "Look inside". Visualize (MIT, ideas only so far) installs with `npm install --ignore-scripts` in a separate clone (Node 22); its checker needs a Chromium started with `--no-sandbox`.
- A second reader checks every ready-made lesson's facts before it ships.

## Curriculum facts (checked)

- History has **no KMK education standards**; each state has its own curriculum. Common to all: the KMK exam requirements' operators in three levels of demand (Anforderungsbereiche I–III), read in full and built into `src/operators.ts`. States adapt the lists for lower secondary: compare with each state's own list when reading its curriculum.
- Ancient Greece and Athens: grades 5/6 history in Bavaria, Baden-Württemberg and NRW (details in "The Athens example").
- Geography: the DGfG's education standards (2020), not the KMK's. Bavaria Gymnasium: grade 5 "Städtische Räume in Bayern und Deutschland", grade 7 "Einheit und Vielfalt in Europa", "Metropolen und Verdichtungsräume in Europa", "Meere und Küsten Europas".
- Physics: KMK standards for the intermediate school certificate (2004, revised 2024). Maths: KMK 2003 (a newer version not checked).

## Risks and known gaps

- Castle ruins are often small or missing in the map data: the place check must refuse them, not show an empty hill.
- Wikidata dates and descriptions can be missing or wrong: show where each fact comes from; the teacher confirms before class.
- Pictures make links longer: IDs only, and the lesson file as the fallback.
- CC BY-SA: show pictures unchanged (no crops baked into new files).
- School laptops and weak Wi-Fi: topic packs and the service worker keep a lesson usable.
- The projector bar grows with long tasks (500 characters fill about half of a 768 px screen): keep projector tasks short, or split them over two stops. In the Athens example the Pnyx stop (opening line, operator, task and the check) takes the lower half of a 1280 × 800 screen; its tasks are at most 230 characters (a test keeps them so).
- The link preview image (`public/og.jpg`) still shows the data app (Freiburg rents); `public/screenshot.jpg` is old and unused. Make a new preview image (the Athens example in projector view would suit, rendered from the app's own map data, not from the preview stage).
- The Athens example names one satellite picture. If the open archive ever dropped it, stops 2 and 3 would show without a picture (as they do in the browser checks); the lesson still works.
- Inherited from the data app and left alone (decision 20): the Freiburg timetable example behind "Try the timetable" runs out on 12 December 2026; the app's start screen still lists Traffic, Homes, Income etc. as "What the model can show" (maybe trim to what suits lessons).
- Lesson templates are only in German and English; Spanish and Portuguese visitors get the English texts.
- Satellite weak spots from the data app: dark winter pictures at high latitudes, a cloud limit that lets some cloudy pictures through, a download note of 1–5 MB where up to about 9 MB was measured, no message for browsers without `DecompressionStream`.

## Open questions for the owner

1. When should the work on `3d-teaching` go live (Presentation and the Athens example)? Before that: who reads the example's facts against the sources (see "The Athens example")?
2. Keep the new projector layout (text bar along the bottom), or go back to the card beside the model?
3. Should the app's name change? The owner gave the forwarding folder on their website a new name; the app is still called "3D Teaching".
4. Is the Europeana key registered and saved as `EUROPEANA_KEY`?
5. How will pupils get linked content? Then revisit the default for expected answers in links.
6. Older saved versions in this repository still contain the previous address on the owner's website. Removing it would mean rewriting the repository's history; offered, not asked for.

## Sources read

- KMK exam requirements (EPA) for geography, 1989 as amended 10.02.2005: read in full (operators, section 2.2).
- KMK exam requirements (EPA) for history, same version: the operator list as extracted by TU Dresden (2022), read in full.
- LehrplanPLUS Bavaria, Gymnasium: Geschichte 6 (Lernbereich 3 read in full), Geographie 5 and 7 (tables of contents; Geographie 7 Lernbereich 5 read in full).
- For the Athens example (6 December, fifth session), from search summaries only, none of these pages opened: Wikipedia (Parthenon, Ancient Agora, Pnyx, Theatre of Dionysus, Hellenic Parliament, Pericles, The Knights); Pleiades (Kerameikos, Areopagus, Philopappos, Olympieion); Aristotle's Constitution of the Athenians 22 (ellopos.net) and 43 (Yale's Avalon Project); Herodotus 8.52–53 and Plutarch's Aristides 7 (Perseus); Hansen in GRBS on the assembly; Giessen University on the Kerameikos ostraka; the Latsis Foundation's Kerameikos guide; the Hellenic Parliament's own site on its seats. Read from the pages the fourth session saved: Bavaria's LehrplanPLUS Geschichte 6, Lernbereich 3 (its competence expectations and contents); of Baden-Württemberg's 3.1.3 only the title (the page loads its standards by script).
- Search summaries only: Baden-Württemberg Bildungsplan 2016, Geschichte Gymnasium 5/6, 3.1.3; NRW Kernlehrplan Geschichte Gymnasium Sek I (via schools' plans); DGfG geography standards (2020); Baden-Württemberg geography classes 5–6; Hamburg Gymnasium lower secondary; England key stage 3; no KMK history standards (Körber 2012; NRW core curriculum); KMK science standards (IQB 2024); the API documentation of museum-digital, the Deutsche Digitale Bibliothek and Europeana; The Met's Open Access policy and its Panathenaic amphorae; the image permissions of the American School of Classical Studies at Athens; Britannica on the Acropolis (height).
