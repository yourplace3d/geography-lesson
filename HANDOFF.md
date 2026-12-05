# Handoff: 3D Teaching (was: Build your geography lesson)

State on 5 December 2026, second session (branch `3d-teaching`). Written for the next session (or person) picking this up.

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

## Decisions made so far

1. **Who builds:** the teacher builds, the class opens. Whoever receives a lesson can change it and pass on their own version.
2. **What a lesson is:** stops in order; each is a saved view plus a title and a task.
3. **Output:** plain web only. A lesson is a link, plus a small readable lesson file (JSON) when a link gets too long.
4. **Ready-made lessons:** defaults based on school curricula that teachers adapt to their own place, with a check that the place fits.
5. **Name:** 3D Teaching. **Address:** `https://mindmacher.com/A.I.teaching-3D/` (owner's choice; `SITE_URL` in `vite.config.ts`). Not connected yet: how mindmacher.com is hosted could not be seen from the session.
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

- `npm test`: 224 pass.
- `npm run e2e`: 323 checks pass (new: `e2e/landing-checks.mjs`, `e2e/ready-checks.mjs`).
- Keep both green. From a cloud session the real map services cannot be reached, so the app with real buildings can only be seen through the fixtures.

## Known gaps

- **Going live:** merge `3d-teaching` into `main`, then connect the address. If mindmacher.com is a GitHub Pages site of an account that can own this repository, a repository named `A.I.teaching-3D` would appear at that path; otherwise the domain's host needs a forward or proxy from `/A.I.teaching-3D/` to the published files. Ask the owner how mindmacher.com is hosted.
- The link preview image (`public/og.jpg`) and the about page's old screenshot (`public/screenshot.jpg`, no longer shown) still show the data app (Freiburg rents). Make a new preview image.
- The hosted Freiburg timetable example runs out on 12 December 2026.
- Lesson templates are only in German and English; Spanish and Portuguese visitors get the English texts.
- The app's start screen still lists Traffic, Homes, Income etc. as "What the model can show"; maybe trim to what suits lessons.

## Next steps

1. mindmacher.com is on Hostinger. The owner uploads a ZIP of `dist/` (folder `A.I.teaching-3D`) into `public_html` by hand; a ZIP was handed over on 5 December. Merge `3d-teaching` into `main` when the owner says yes.
2. More ready-made lessons: the Alps (needs relief, e.g. at least 600 m), the North Sea coast and coastal protection (needs sea), low mountain ranges (relief 200 m or more). Read the chosen curriculum in full first.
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

## Curriculum sources looked at

- Education standards for geography (DGfG, 2020 edition).
- Baden-Württemberg, geography classes 5 and 6 (Alps and North Sea coast units).
- Bavaria, Gymnasium class 5 (low mountain ranges, coast, coastal protection).
- Hamburg, Gymnasium lower secondary (Alps, North Sea coast).
- England, geography programmes of study, key stage 3.

Only search summaries were read, not the full documents. Read the chosen curriculum in full before writing lesson templates.
