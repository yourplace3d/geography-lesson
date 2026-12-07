---
name: comic-lesson
description: How to make a lesson told as a comic in 3D Teaching (drawn figures on the 3D model that speak in bubbles, one line per click) and how to show it to the owner as pictures to click through. Use this whenever a lesson with scenes is asked for or changed, in any subject: a new example lesson, a "comic", "animation", "characters", "speech bubbles", another figure or picture panel, a preview, stills, a click-through page or a film of a lesson. Read it too before touching src/comic/, src/ui/comic.ts or the scenes in src/examples.ts, even if the request never says "comic".
---

# A lesson told as a comic

The first one is “Was ist ein gutes Leben? Philosophen in Athen” (`philosophers` in `src/examples.ts`):
seven stops in one square of Athens, an owl that leads from place to place, Socrates, Plato, Diogenes,
Aristotle and Epicurus each saying their piece in a few bubbles. The owner called it “a start” and “done
in a good manner”, and asked that the way it was made is not lost. This is that way.

Read `HANDOFF.md` first. Its “Rules from the owner” come before anything here.

## What is made where

Nothing of the comic is a stored picture or a film. The app draws it in the browser each time a lesson
plays: the figures and picture panels are SVG drawings in the code, the bubbles are HTML laid over the
model, and what moves is CSS. So there are three things to keep, and each has its place:

| What | Where | Changes when |
| --- | --- | --- |
| How it looks and moves: figures, bubbles, panels, the stage | `src/comic/`, `src/ui/comic.ts`, the section “a stop's scene” in `src/styles.css` | the look should change |
| What is said where: a lesson's stops and their scenes | `src/examples.ts` (an example lesson), or any lesson link or file (`talk` on a stop) | a lesson is written or reworded |
| How a good one is made, and how it is shown | this file, and `tools/preview/` | you learn something |

A teacher needs none of this: in the builder every stop has a field “Scene, as a comic”, and what is
typed there plays in class. Pictures and films are only for showing an unpublished lesson to the owner.

## The lesson works with clicks

In class nothing moves on by itself: every line of a scene comes when the teacher presses Next, so a
class reads at its own pace. Keep that in everything you show. The first preview was a film that
pressed every 2.6 seconds; the owner's answer was that it is “too fast for them to read”, and to “work
with clicks” and stills. So:

- Show a lesson as **pictures to click through** (below). They are quick to make, small, and paced by
  whoever looks at them.
- Make a film only when one is asked for, or to show what stills can't (a bubble popping, the owl
  flying). `tools/preview/film.mjs` then holds each step by the number of words to read.

## The recipe

1. **Hang it on a curriculum.** Read the unit in full on the states' own sites (the handoff lists
   which the sessions can reach) and say in the lesson's `basis` which units it serves. If the owner's
   topic isn't a unit of that class (the history of philosophy isn't one in class 5), hang it on the
   units the class does have, and say so in the handoff.
2. **Choose real places in one square.** All stops share one square of at most 4 km, so the camera
   flies from place to place instead of loading a new model. Take coordinates from sources and keep
   every place at least 300 m inside the square. Where a place isn't known, put the stop where the
   sources point, light nothing there, and say so in the expected answer (Epicurus' Garden).
3. **Check the facts before writing lines.** Sessions can't open most sources, so check against search
   summaries and keep a list of what a summary confirmed and what rests on memory; put that list in
   the handoff. Someone still has to read the lesson against the sources before it goes live.
4. **Write the stops** (`ExampleStop` in `src/examples.ts`), each in the same order as it plays:
   an opening (a year or a number, and one sentence), the scene, the task with its operator from the
   subject's list (`src/operators.ts`), the board part, the expected answer. Let the levels climb from
   I to III and end with a judgement written in the exercise book. Start each board part with the
   stop's year and the board picture becomes a timeline. End every expected answer with its sources
   (“Quellen: …”), and name there what the scene stages freely.
5. **Write each scene as a script** (`talk`), one bubble per line. See “Writing a scene”.
6. **Use the cast, or add to it.** See “Figures and picture panels”.
7. **Set the cameras.** Stand the figures on the stop's `pin`. Aim the camera past them with
   `beyond(site, azimuth, metres)`, 100 to 250 m, so they stand in the lower half of the view and the
   bubbles have room above. Spotlights are 100, 250, 500 or 1000 m.
8. **Look at every step** on the preview stage (below) and fix what you see, before anyone else looks.
9. **Tests.** Add the lesson to `tests/examples.test.ts` after the pattern of the philosophers' block,
   run `npm test`, and before a commit the full `npm run e2e`. `e2e/comic-checks.mjs` plays the
   philosophers' lesson; change it only when the behaviour changes.
10. **Write it down:** README, CHANGELOG, the about page, and the handoff (what was built, which facts
    were confirmed, what the owner saw and said).

Texts are in German and English, with the same lines in both (a test compares them). The limits a
test keeps: a task at most 230 characters, an expected answer 500, a board part 240, the opening's
number 16 and its sentence 160.

## Writing a scene

```
Am Rand des Marktes, beim Metroon, wohnt Diogenes in einem großen Tonfass.
Eule: Diogenes, du wohnst ja in einem Fass!
Diogenes: (Sieh an! Wozu trage ich dann einen Becher mit mir herum?)
Platon: [[cave-shadows]] Stellt euch Menschen vor, die in einer Höhle sitzen.
```

A line with `Name:` is a speech bubble; wholly in brackets, a thought; without a name, the narrator's
box; `[[id]]` at its start puts a picture panel in the bubble. At most 12 lines of 240 characters;
in an example keep a line under 150, about twenty words, because that is what a class 5 reads in one
go from the back of the room.

- **One thought per bubble,** in words a ten-year-old uses. A question and its answer are two lines.
- **Four to eight lines a stop.** Each line is a click; with seven stops that is about fifty.
- **Two speakers stand there from the start;** a third takes the place of whoever spoke longest ago.
  Two is calm, three is busy. A lone speaker (the owl) can open and close the lesson.
- **Let someone ask.** The owl asks what a pupil would ask; the thinker answers. It turns a lecture
  into a talk and gives the class the question before the answer.
- **End on the line that leads to the task,** best a thought or a question.
- **Retell, don't quote.** The lines put sources into a child's words; the lesson's `basis` says “frei
  nacherzählt”, the expected answer gives the passage. What is invented for the scene (who meets whom
  where, a line no source has) is named in the expected answer.
- **Don't put a picture right after the narrator.** The narrator's box stays for one more line, and
  together with a tall picture it doesn't fit above a projector's text bar. A test keeps to this.
- **Refer back.** Aristotle answers the question Socrates left open three stops earlier; the last stop
  takes up the list from the first. That is what makes seven stops one lesson.

## Figures and picture panels

The cast (`FIGURES` in `src/comic/talk.ts`, drawn in `src/comic/figures.ts`): Socrates, Plato, Aristotle,
Diogenes in his jar, Epicurus, a soldier, an owl, a woman, a man, a girl, a boy. A figure is found by
the name before the colon, in German, English, Spanish or Portuguese (`NAMES`); any other name gets the
plain woman or man and keeps its name, so a script never breaks.

To add a figure: give it an id in `FIGURES`, its names in all four languages in `NAMES`, and a `Look`
in `LOOKS` (skin, clothes, hair, beard, something in the hand). The figures are one family because
they share their parts, so prefer a new `Look` to new drawing code; draw a new part only for what
makes the figure itself (Diogenes' jar, the soldier's helmet). Keep the box of 100 × 170 with the feet
on its lower edge, the ink `#3b2a23`, and the classes on the parts that move (`fig-body`, `fig-eyes`,
`fig-arm-rest`/`-talk`, `fig-mouth-rest`/`-talk`).

To add a picture panel: an id in `ARTS`, a drawing of 320 × 200 in `src/comic/art.ts`, and its moving
parts as classes animated in `src/styles.css` (“the picture panels”). A panel is for what the model
can't show because it has no place: a thought experiment, a rule. Keep it to one idea, readable at the
size of a hand, and still under “less motion”. Give drawings with gradients or clip paths their own
ids (see `caveShadows`), since two panels can be on a page.

Everything is our own drawing. No pictures from elsewhere without their licence and credit (the
handoff's plan has picture stops for that).

After either, add the id to what `tests/talk.test.ts` expects and look at it at both sizes (below).

## Showing it: pictures to click through

Sessions can't reach the app's map tiles, so a real place is staged with stand-in buildings
(`tools/preview/`; each file's head says more). From the repository's folder:

```
npm run build
# once per place: the buildings of the square, with a margin (S W N E), about four minutes
python3 -I tools/preview/overture-buildings.py <buildings.geojson> 37.960 23.698 38.004 23.754
# a picture of every press (about 60 for a lesson, some minutes), and steps.json listing them
NODE_USE_ENV_PROXY=1 node tools/preview/play.mjs --out <folder> --cache <terrain folder> \
  --open '#ex=philosophers' --buildings <buildings.geojson> --lang de --size 1280x720 --scale 1.5 --jpg
# the page: the pictures to click through, and all the lesson's texts below them
node tools/preview/page.mjs --in <folder>
```

Then **look at the pictures yourself, every one**: is each bubble whole and on screen, are the names
under the figures visible, do the figures stand by their spot, does a tall picture still fit? Look
once with `--card` (the card beside the model) and once at a phone's size if the stage changed.

Give the owner the page, not the folder: in a cloud session, make it a private page with the session's
artifact tool (`page.mjs --fragment` writes the page without the document around it; publish the
pictures beside it under their own names). The owner already has such a page for the philosophers'
lesson: update that one, don't make a second. Say with it that the buildings are stand-ins; the credit
line in the pictures names them correctly.

The page is also what a second reader needs to check the facts: every line, task and expected answer
with its sources, in one place.

For a film (only if asked): `tools/preview/film.mjs`, a stretch at a time (`--from`, `--said`,
`--presses`), joined with `ffmpeg -f concat`.

## What was learned

- **Room is short on a projector.** The text bar takes a fifth of the height and more with a long
  task. The stage therefore lays out the whole scene once, unseen, and stands where every line fits;
  if the screen is too crowded it shows only the bubble being read. If figures end up far from their
  spot, shorten the lines or aim the camera so the spot lies lower.
- **Check at 1280 × 720.** What fits there fits on larger screens, since sizes follow the screen.
- **A stop's pin is where the figures stand,** so a stop with a scene can't also be checked with the
  pin on the same spot: the pin then is the class's answer, and the figures move to the spotlight or
  the middle.
- **Software rendering draws only a few frames of a flight.** Tests that ask what shows on the way
  have to note it from inside the page, frame by frame (see the owl's check in `e2e/comic-checks.mjs`).
- **Don't rebuild `dist/` while a preview or the browser tests run:** both read it.
- **To run TypeScript from a tool,** load it through Vite as `page.mjs` does (`ssrLoadModule`); there
  is no other runner in the repository.
- **A lesson with scenes makes a long link** (about 6,000 characters for fifty lines; the app warns
  at 8,000). The lesson file is the fallback.
