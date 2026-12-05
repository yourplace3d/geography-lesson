# Handoff: Build your geography lesson

State on 5 December 2026. Written for the next session (or person) picking this up.

## What this is

A new app, working title **Build your geography lesson**: a teacher collects views of a 3D model as "stops", writes a task for each, and gets one link the class opens on any device. No server, no accounts, no keys.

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
3. **Output:** plain web only. A lesson is a link, plus a small readable lesson file (JSON) when a link gets too long. The earlier idea of a download pack for presentation tools was dropped by the owner.
4. **Ready-made lessons:** the owner wants defaults based on school curricula that teachers adapt to their own place, with a check that the place fits (an Alps lesson must not accept a flat coastal town). Not built yet.
5. **Code arrival:** fresh start, one first commit (the owner left the choice open).

## What is built (3 commits on `main`)

- `src/lesson.ts`: the lesson model. Validation, link code (compact JSON, deflated where the browser can, base64url; prefix `z` deflated, `j` plain), lesson file (`format: "geography-lesson"`), link form `#ls=<code>&s=<stop>`.
- `src/ui/lesson.ts`: builder in the panel (add the view shown, edit title and task, reorder, remove, retake the view, copy link, save and open a file) and player (stop n of N, task, Back, Next, "Change this lesson"). The lesson being built is kept on the device in `localStorage` under `gl:lesson`.
- `src/main.ts`: `showView()` applies a stop exactly as saved (unlike a pasted link, a stop without a satellite image removes the image). While a lesson plays, the link names the lesson and stop, not the view. `window.__yourPlace.lesson()` exposes state for tests.
- Texts in four languages (`lesson*` keys in `src/i18n/`).
- Tests: `tests/lesson.test.ts` (8) and `e2e/lesson-checks.mjs` (29 checks, including a second device, a damaged link, files, and a phone).
- `.github/workflows/pages.yml`: push to `main` tests and builds; publishing is manual only.

Limits: 24 stops, titles 80 characters, tasks 500. Links over about 8,000 characters trigger a hint to use the file instead.

## Tests

- `npm test`: 214 pass.
- `npm run e2e`: 304 checks pass (build + headless browser, fixtures for every outside service, fails on any console error).
- Keep both green. From a cloud session the real map services cannot be reached, so the app with real buildings can only be seen through the fixtures.

## Known gaps

- Start page, README, about page, page titles, `package.json` name and `SITE_URL` still say "Your Place · Data" and point at the data app's addresses. Rename before anything goes live.
- On a wide screen the player card covers the place name at the top of the panel.
- A stop on Public transport, Homes or Income opens empty for the class unless it uses a hosted example, because loaded files are not in the link. Decide: allow only layers that reload on their own, or warn when adding such a stop.
- The start page has no way to open a lesson file; the builder only appears once a place is open.
- The hosted Freiburg timetable example runs out on 12 December 2026.
- Whether the first workflow run published anything could not be checked from the session (its publish step failed; the public address is not reachable from here).

## Next steps

1. **Ask the owner (open questions):**
   - Start the ready-made lessons with four recurring topics (the Alps, the North Sea coast and coastal protection, the home town, low mountain ranges), in German and English?
   - Which curriculum first: one state's (which?) or the nationwide education standards for geography?
2. **Ready-made lessons:** a template is a lesson whose stops are either fixed example places or "your place" slots, each slot with a requirement measured from the model (height range in the square, share of sea, number of buildings). "Adapt to my place" fills the slots and refuses clearly when the place does not fit.
3. **Rename and new start page:** lesson-first landing, with "open a lesson" and the ready-made lessons.
4. **Geography tools worth adding** (ideas from an earlier brainstorm; its checks never ran, so re-test first): then-and-now satellite pairs with a line to drag, sun and shade by time of day, a water level slider (labelled as not a flood forecast), greenness from the satellite's red and near-infrared files.
5. **Satellite weak spots inherited from the data app:** dark winter pictures at high latitudes, a cloud limit that lets some cloudy pictures through, download note says 1 to 5 MB but up to about 9 MB was measured, no message for browsers without `DecompressionStream`.

## Curriculum sources looked at

- Education standards for geography (DGfG, 2020 edition).
- Baden-Württemberg, geography classes 5 and 6 (Alps and North Sea coast units).
- Bavaria, Gymnasium class 5 (low mountain ranges, coast, coastal protection).
- Hamburg, Gymnasium lower secondary (Alps, North Sea coast).
- England, geography programmes of study, key stage 3.

Only search summaries were read, not the full documents. Read the chosen curriculum in full before writing lesson templates.
