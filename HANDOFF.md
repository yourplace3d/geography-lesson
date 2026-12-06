# Handoff: 3D Teaching (was: Build your geography lesson)

State on 5 December 2026, third session (branch `3d-teaching`). Written for the next session (or person) picking this up.

## What this is

A new app, now named **3D Teaching**: a teacher collects views of a 3D model as "stops", writes a task for each, and gets one link the class opens on any device. No server, no accounts, no keys.

- Repository: `yourplace3d/geography-lesson` (public), branch `main`.
- Started as a fresh copy of the data app "Your Place · Data" with the satellite image (from `yourplace3d/3d-city`, branch `claude/satellite-image`, commit `341ff1e`). The earlier history stays there as the fallback.
- **Nothing is live.** The publish workflow only publishes when started by hand (Actions tab, "Run workflow"), and GitHub Pages appears not to be switched on for this repository.

## Rules from the owner (keep them)

- The owner works from an iPad and is not a programmer: short, plain answers; step-by-step instructions for anything on an outside site. Say which app a change is for.
- No personal details of the owner anywhere public. Do not say where the project is run from. Do not mention the owner's other projects or domains.
- Never ask for passwords or keys in chat. Ask before anything that costs money or posts publicly in the owner's name.
- No AI model names in repo content, code comments or page text (commit attribution lines excepted).
- No pull requests unless asked. No selling push in page text.
- Nothing goes live without the owner's yes.
- Never push to `main` or `v2` of `yourplace3d/3d-city`, and never publish to `yourplace3d/3dcitydata`: those are live apps owned by another session.
- The owner's own teaching tools and material stay on their computer. Do not ask for lesson content, topics, classes, school or names, and do not try to reconstruct them. This app is built from mechanics only.
- Public contact: yourplace3d@gmail.com. Organisation: `yourplace3d`.
- **Network:** do not add hosts to the owner's Default cloud environment (6 December: the owner had them all removed again). If a session needs a blocked site, ask the owner first and suggest an environment for this project instead.

## Decisions made so far

1. **Who builds:** the teacher builds, the class opens. Whoever receives a lesson can change it and pass on their own version.
2. **What a lesson is:** stops in order; each is a saved view plus a title and a task.
3. **Output:** plain web only. A lesson is a link, plus a small readable lesson file (JSON) when a link gets too long.
4. **Ready-made lessons:** defaults based on school curricula that teachers adapt to their own place, with a check that the place fits.
5. **Name:** 3D Teaching. **Address:** `https://yourplace3d.github.io/geography-lesson/`, this repository's GitHub Pages (`SITE_URL` in `vite.config.ts`). The owner's own website only links to it (owner, 6 December: the ZIP for it was "only for linking"); do not name that website in the repository.
6. **Pages:** a landing page at `/`, the app at `/app/`, the about page at `/about/`.
7. **Counter:** Supabase, counts only: visits, lessons made and opened, ready-made lessons used.

## What is built

First session (3 commits on `main`): the lesson model (`src/lesson.ts`), builder and player (`src/ui/lesson.ts`), texts in four languages, tests.

Second session (branch `3d-teaching`, not merged yet):

- **Rename** everywhere users see it: pages, titles, manifest, service worker cache, image file names (`3d-teaching-…`), README, about page, package name. Internal names stay (`window.__yourPlace`, storage keys `yp:lang`, `gl:lesson`); `tools/` (video and preview renderers from the data app) still say the old name and are not used.
- **Landing page** `index.html` + `src/landing.ts` + `src/landing.css`: hero, ready-made lessons (link to `app/#tpl=<id>`), "Open a lesson file" (turns the file into a lesson link and opens the app), how it works, language picker. Links with `#ls=`, `#lat=` or `#tpl=` are passed on to `app/`.
- **App moved** to `app/index.html`; public files stay at the root (`../timetables`, `../areas`, `../sw.js`, `../manifest.webmanifest`).
- **Ready-made lessons:** `src/templates.ts` (templates, place check, making a lesson for a place) and `src/ui/ready.ts` (list on the app's start screen, `#tpl=` links, waiting for a place, refusing one that doesn't fit). The satellite stop gets the latest clear picture if one is found within 25 s (`SatelliteController.latest()`), otherwise its task tells the class to switch it on.
- **First lesson:** "Our town in 3D" / "Unser Ort in 3D" (`hometown`), 7 stops, needs at least 40 buildings in the 2 km square. Based on the education standards' local-area topics (orientation, map and aerial view, relief, water, land use).
- **Counter:** `src/count.ts` calls `count_teach(kind, detail)` on the Supabase project (`teach_counts` table, RLS on, no browser access to the table). Kinds: `new`/`back` (landing, app, lesson), `made` (link, file), `opened`, `ready` (template id). Not counted on local addresses or under automation. To read the numbers: `select * from teach_counts order by day desc;` in the Supabase SQL editor.
- **Fixes:** the player card stands beside the panel on wide screens; adding a stop on Public transport, Homes or Income shows a note that the class won't see that data; the start screen (app) and the landing page can open a lesson file.

## Tests

- `npm test`: 236 pass.
- `npm run e2e`: 366 checks pass (newest: `e2e/class-checks.mjs`).
- Keep both green. From a cloud session the real map services cannot be reached, so the app with real buildings can only be seen through the fixtures.

## Known gaps

- **Live since 6 December** at https://yourplace3d.github.io/geography-lesson/ (GitHub Pages of this repository; the owner switched Pages on, source "GitHub Actions"; first publish run succeeded, deployment state "success"). **Next version:** push to `main` (that only tests and builds), then start the deploy by hand: Actions → "Deploy to GitHub Pages" → "Run workflow" on `main`, or from a session `gh api -X POST repos/yourplace3d/geography-lesson/actions/workflows/pages.yml/dispatches -f ref=main` (works), and check `repos/yourplace3d/geography-lesson/deployments?environment=github-pages` and its statuses (the Pages settings API path is closed to sessions, and the session network does not reach github.io). Publish only with the owner's yes.
- The link preview image (`public/og.jpg`) and the about page's old screenshot (`public/screenshot.jpg`, no longer shown) still show the data app (Freiburg rents). Make a new preview image.
- The hosted Freiburg timetable example runs out on 12 December 2026.
- Lesson templates are only in German and English; Spanish and Portuguese visitors get the English texts.
- The app's start screen still lists Traffic, Homes, Income etc. as "What the model can show"; maybe trim to what suits lessons.

## Next steps

1. Publishing: see "Live since 6 December" above. The owner's own website links to the app through a small forwarding folder (handed over 6 December, not in this repository; the owner chose its name, without "A.I."): an `.htaccess` 301 to this address with the same path (the browser keeps the part after "#", so lesson links work), with forwarding pages as a fallback. The earlier copy of the app on that website is deleted.
2. **The lesson generator:** see "Plan: the lesson generator" above; it comes before more ready-made lessons. More ready-made lessons: the Alps (needs relief, e.g. at least 600 m), the North Sea coast and coastal protection (needs sea), low mountain ranges (relief 200 m or more). Read the chosen curriculum in full first.
3. A new link preview image for 3D Teaching.
4. **Geography tools worth adding** (earlier brainstorm; re-test first): then-and-now satellite pairs, sun and shade by time of day, a water level slider (labelled as not a flood forecast), greenness from the satellite's red and near-infrared files.
5. **Visualize itself, for explainer pages** (owner said yes, 5 December): it installs and runs here (`npm install --ignore-scripts` in a separate clone, Node 22 works; its checker needs a Chromium wrapper with `--no-sandbox`). Its example built and passed its own check. It suits machines inside a landscape (pumping station behind the dike, sluice, hydro dam, wind turbine), not landscape processes. Plan: explainer pages under `explainers/`, linked from a stop as "Look inside". Nothing built yet; the owner chose checked tasks first.
5. **Ideas taken from the open-source "Visualize" project** (github.com/Aaryan1524/Visualize, MIT; ideas only, no code taken):
   - *Checked tasks:* **built** (highest point, lowest point, teacher's spot; `check` on a stop: `h`, `l`, `p:<lat>,<lon>,<m>`; `judge()` in `src/lesson.ts`). Still open: "on the steepest street", "on the river".
   - *Read aloud:* a speaker button reads the stop's title and task with the browser's own speech (no download, works offline), for younger pupils and reading support.
   - *One thing in focus per stop:* at most one or two labels or markers per stop (the teacher sets them), everything else quiet; the stops build up step by step.
   - *What-if sliders* on a stop (e.g. water level), each with one line on what it is not (not a forecast).
   - *Second check of lesson texts:* every ready-made lesson's facts read by an independent reviewer before it ships.
6. **Satellite weak spots inherited from the data app:** dark winter pictures at high latitudes, a cloud limit that lets some cloudy pictures through, download note says 1 to 5 MB but up to about 9 MB was measured, no message for browsers without `DecompressionStream`.

## Plan: the lesson generator (decided 5 December 2026, third session)

Reviewed once before writing it down; the review's changes are already worked in. Build in the order of "Build order" below. Nothing of it is built yet.

### Decisions (owner)

- **Subjects:** geography and history first. Physics and maths later (slope and gradient, a ball on the slope).
- **No AI service** writes lesson texts. Subjects and pictures are found with shared IDs and fixed rules; tasks come from templates built on the curriculum operators.
- **Topic first:** the place follows from the topic (well-documented examples, optionally near the school). "Our town in 3D" stays place-first.
- **Class mode, not pupil mode:** assume no devices for pupils. One projector, the teacher leads, tasks shown large, pupils write in their exercise books.
- **Outputs:** the lesson in the browser. At the start the teacher ticks what is also printed: worksheet, board picture, teacher's sheet (browser print, print styles, nothing to install).
- **Clips:** own camera flights over the model; Commons videos (CC or public domain) played in the app; anything else only as a link with its licence.
- **Licences:** public domain, CC0, CC BY, CC BY-SA only. **No NC and no ND.** Credits under every picture, on the printouts and on a last "Credits" stop.
- **No Keynote or slide export.** Plain web only (as decided before).
- **Curricula to read first, in full:** Baden-Württemberg, Bavaria, North Rhine-Westphalia (history and geography, lower secondary).
- **Europeana:** the owner registers a free key and stores it as the GitHub Actions secret `EUROPEANA_KEY`. It is used only by the workflow that builds topic packs, never in the browser and never in chat.

### Curriculum facts (checked)

- History has **no KMK education standards**; each state has its own curriculum. Common to all states: the KMK exam requirements' **operators** in **three levels of demand** (Anforderungsbereiche I–III). **Read in full** (third session): EPA Geographie (KMK 1989, as amended 10.02.2005, section 2.2) and the EPA Geschichte operator list (same version, as extracted by TU Dresden, 2022). They are in `src/operators.ts`, 27 per subject. **The level depends on the subject:** `vergleichen` is II in geography and III in history; in history `interpretieren`, `erörtern` and `darstellen` are "übergeordnet" (all three levels), in geography `erörtern` is III and `darstellen` I. `zusammenfassen` is only in the history list; `lokalisieren` is not in geography's verb list but in its description of level I. States adapt these lists for lower secondary: compare with each state's own list when reading its curriculum.
- Geography: the DGfG's education standards (2020), not the KMK's.
- Physics: KMK standards for the intermediate school certificate (2004, revised version 2024). Maths: KMK 2003 (whether there is a newer version is not checked).

### Parts to build

1. **Lesson format v2.** A `v` field; old links and files keep opening. *(Built in step 1, except the kinds: they come with step 3, when the first stop that isn't a view exists.)* A stop gets a kind: `view` (today's), `image`, `gallery`, `split` (then and now, picture and model), `video`, `text`, `table`. Pictures are stored as short IDs (Commons file name, museum object ID) with their credit, not as full URLs, so the link stays short. Over the link limit: the lesson file.
2. **Tasks with operator and level.** Each task names its operator and level (I–III). A lesson climbs from I to III and ends with a written task for the exercise book. Age sets which operators, how many stops, how long the writing task is. Example, a castle: I describe the location on the model; II explain why here (steepness, view); II compare with a second castle; II analyse a charter or seal; III judge whether the location gave protection or power.
3. **Board picture in stages.** Each stop adds one part; the teacher can show the expected answers (*Erwartungshorizont*) step by step.
4. **Teacher's sheet: criteria, not model answers.** Without an AI service, the app cannot write true model answers for level II–III. It lists what a good answer contains (e.g. "uses two observations from the model", "names the source and its date"), taken from the template and the chosen objects. Facts in a ready-made lesson are checked by a second reader before it ships.
5. **Topic list (by hand).** Each topic: Wikidata ID (castle `Q23413`, monastery, town wall, palace, mine…), GND subject, curriculum place (state, class, unit), operators, a place check (a castle must have a footprint in the map data or clear relief, otherwise it is not offered).
6. **Finding objects without AI.** Wikidata turns a topic into examples (place, picture, dates, GND ID). The IDs then find objects in: Wikimedia Commons (CORS with `origin=*`), museum-digital (open JSON, no key), Deutsche Digitale Bibliothek / Archivportal-D (whether v2 needs a key: test first), Europeana (key), the Met, Art Institute of Chicago, Cleveland (open), IIIF viewers for deep zoom. Fixed ranking: allowed licence, then picture size, then a date, then nearness to the place, then German text.
7. **Source or later depiction.** Each object is marked as a contemporary source (charter, seal, find, old map) or a later depiction (drawing, reconstruction, photo). This is the core of the history tasks.
8. **Topic packs.** A workflow started by hand runs the searches and writes one JSON file per topic into the site (shortlist, credits, licences). The class never depends on outside services during a lesson; the key stays in GitHub. The teacher picks from the shortlist; nothing appears in class unchosen. Live search in the builder only for keyless sources.

### Build order

1. ~~Lesson format v2 + class mode (large task, board picture in stages, operator and level per task).~~ **Built** (5 December, third session), then reviewed and corrected the same day:
   - `src/operators.ts`: the KMK's operator lists for geography and history, 27 each (37 verbs), with the level per subject (`levelOf`), four languages, a pupil's hint (a history-only hint where the operator asks for more there: `vergleichen`, `darstellen`). The first version had 12 operators with one level each, which was wrong for history (`vergleichen`, `erörtern`).
   - Lesson: `subject` (`geo` | `hist`; none = geography) and `lang` (the language it is written in; set from the app's language when the first stop is added, from the template's for ready-made lessons); the player and editor show operators in the lesson's language with the subject's level. Stop: optional `op`, `board`, `expect`. Link: `{ v: 2, t, sj, l, s }`, a stop as `[title, task, view, check, op, board, expect]` with empty ends dropped; file `version: 2` with `subject`, `lang`. Old links and files open. "Our town in 3D" (7 stops, all parts) makes a link of about 2,000 characters.
   - Player: level, operator and hint; board picture up to the stop shown, newest part bold, foldable; expected answer behind a button, hidden again on the next stop; "Projector view" (`data-projector` on the app: card on the left in large type, panel, buttons, notice and mouse hint hidden, full screen where allowed; checked at 1024 × 768, 1280 × 800 and 1440 × 900); Page Down / Page Up (presenter's clicker) anywhere, arrow keys on the card.
   - Editor: subject picker; operator picker with the subject's list by level (and "all three"), an operator the list lacks stays and says so; board part; expected answer; the lesson's levels below the stops, with a note when no task judges (level III or all three).
   - Landing page, about page ("In class") and README describe teaching with the projector.
   - **Not done in step 1:** stop kinds (moved to step 3); operator sets by age (comes with the generator); a private view of the expected answers for the teacher (the printed teacher's sheet in step 2 covers it).
2. **Presentation, proposed to the owner (6 December), waiting for a yes.** From the way a video presented the chart of a site on religious history (presentation only, none of its data) and from Visualize 3.2's rules (`references/studio-director.md` in its repository: "Dim & Illuminate", "Progressive Reveal", "≥85% unobstructed canvas", "≤ 2 callouts per step", "floating subtitle bar", "bottom pill dock"):
   - fly the camera between stops of the same place instead of jumping (overview → detail);
   - fade the model outside a stop's focus (e.g. around the pin);
   - an optional headline per stop: a big number or year and one sentence, then the task on the next press (the board part reveal above is the first build of this kind);
   - later: a time strip for history stops with a year (for *einordnen*), and the whole lesson as a short clip.
   - Open question for the design: the projector card takes about 44% of the screen width; Visualize keeps ≥ 85% of the screen for the picture, with the text in a subtitle bar and the buttons in a small dock.
3. Print choices at the start: worksheet, board picture, teacher's sheet.
4. Topic list + Wikidata/Commons layer: castles first, with the place check and credits. With it, the stop kinds of the lesson format (image first), now that a stop can show more than a view.
5. Topic-pack workflow with museum-digital, DDB and Europeana.
6. First history lesson "Burgen" and a second geography lesson, each checked against the three states' curricula read in full.
7. Clips (camera flights, Commons videos), then physics and maths.

### Risks found in the review

- Castle ruins are often small or missing in the map data: the place check must refuse those, not show an empty hill.
- Wikidata dates and descriptions can be missing or wrong: show where each fact comes from, and the teacher confirms before class.
- Pictures make links longer: IDs only, and fall back to the lesson file.
- CC BY-SA: only show pictures unchanged (no crops baked into new files) to keep it simple.
- School laptops and weak Wi-Fi: topic packs and the service worker keep a lesson usable.
- Expected answers travel in the lesson link (and file). **Decided (owner, 6 December: "set a default for now"):** by default the link and the file carry them (the teacher's own lesson on the classroom computer needs them); a tick under the actions, off at first, "Leave out the expected answers (to hand to pupils)", removes them from both (`withoutExpected`). Revisit when the owner knows how pupils will get linked content.
- Reading the states' curricula needs their sites in the session's network (`www.lehrplanplus.bayern.de`, `www.bildungsplaene-bw.de`, `www.schulentwicklung.nrw.de`). The KMK and TU Dresden lists are read and in `src/operators.ts`; those two sites were removed from the network again. Not on the Default environment (see the rules): ask the owner.
- **Found after step 1 (6 December) and fixed:** a stop's board part came with its task, so the board showed the answer before the class had worked on it. It now waits until the teacher adds it (button "Add to the board picture", or the next press of Next / Page Down / right arrow, like a build in a slide show); parts of earlier stops always show; Next stays on at the last stop while its part is still to add (`boardAt`).

## Curriculum sources looked at

- KMK exam requirements (EPA) for geography, 1989 as amended 10.02.2005: read in full (operators, section 2.2).
- KMK exam requirements (EPA) for history, same version: its operator list, as extracted by TU Dresden (2022), read in full.
- Education standards for geography (DGfG, 2020 edition).
- Baden-Württemberg, geography classes 5 and 6 (Alps and North Sea coast units).
- Bavaria, Gymnasium class 5 (low mountain ranges, coast, coastal protection).
- Hamburg, Gymnasium lower secondary (Alps, North Sea coast).
- England, geography programmes of study, key stage 3.

Only search summaries were read, not the full documents. Read the chosen curriculum in full before writing lesson templates.
- History: KMK exam-rule operators and levels (TU Dresden list 2022, ISB Bavaria list); no KMK history standards (Körber 2012; NRW core curriculum). Search summaries only so far.
- KMK science standards for the intermediate certificate (revised, IQB 2024).
