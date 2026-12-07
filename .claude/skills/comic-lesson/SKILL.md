---
name: comic-lesson
description: How to make a lesson told as a comic in 3D Teaching (drawn figures that speak in bubbles, one line per click, on an empty stage or on the 3D model) and how to show it to the owner as pictures to click through. Use this whenever a lesson with scenes is asked for or changed, in any subject: a new example lesson, a "comic", "animation", "characters", "speech bubbles", another figure or picture panel, a lesson "without the model" or "without tiles", a preview, stills, a click-through page or a film of a lesson. Read it too before touching src/comic/, src/ui/comic.ts or the scenes in src/examples.ts, even if the request never says "comic".
---

# A lesson told as a comic

The first one is “Was ist ein gutes Leben? Philosophen in Athen” (`philosophers` in `src/examples.ts`):
seven stops, an owl that leads from thinker to thinker, Socrates, Plato, Diogenes, Aristotle and
Epicurus each saying their piece in a few bubbles. The owner called it “a start” and “done in a good
manner”, and asked that the way it was made is not lost. This is that way.

It first played on the 3D model of Athens. The owner then said that the model's tile “has no worth
here, we could as well take it out”, and that this had been the idea all along: “the UI should be
similar, the end product can show completely different”. So it plays on an empty stage now, in the
same lesson frame.

Read `HANDOFF.md` first. Its “Rules from the owner” come before anything here. What was researched
and reviewed for the first lesson (the curricula as read, every fact with how it was checked, what
each look at the screens found) is in `HANDOFF-philosophers.md`: the pattern for the notes a next
lesson should leave behind.

## What is made where

Nothing of the comic is a stored picture or a film. The app draws it in the browser each time a lesson
plays: the figures and picture panels are SVG drawings in the code, the bubbles are HTML, and what
moves is CSS. So there are three things to keep, and each has its place:

| What | Where | Changes when |
| --- | --- | --- |
| How it looks and moves: figures, bubbles, panels, the stage | `src/comic/`, `src/ui/comic.ts`, the section “a stop's scene” in `src/styles.css` | the look should change |
| What is said where: a lesson's stops and their scenes, and whether they show the model | `src/examples.ts` (an example lesson), or any lesson link or file (`talk` and `shows` on a stop) | a lesson is written or reworded |
| How a good one is made, and how it is shown | this file, and `tools/preview/` | you learn something |

A teacher needs none of this: in the builder every stop has a field “Scene, as a comic” and a tick
“Show an empty stage instead of the model”, and what is set there plays in class. Pictures and films
are only for showing an unpublished lesson to the owner.

## Stage or model?

The frame of a lesson is always the same: stops in order, a press per step, an opening, the task with
its operator, the board picture, the projector view, one link. What stands in the middle of the screen
can differ from stop to stop:

- **The model** (the default), when the place is the content: a slope, a river, a site whose position
  explains something. A scene's figures then stand on the stop's pin, small, and the model stays in view.
- **An empty stage** (`shows: 'stage'`), when the scene is the content and could be told anywhere: a
  conversation, a thought experiment, a rule. The figures stand large in the middle of the screen, in a
  pool of light. Nothing of the place is loaded, so the lesson needs no map at all.

Ask of every stop: would the class miss the model if it were gone? If not, take it out. An example whose
stops are all on the stage sets `shows: 'stage'` once, on the lesson (`ExampleLesson.shows`). A lesson
can mix both; the model is put away for a stop on the stage and back for the next.

## The lesson works with clicks

In class nothing moves on by itself: every line of a scene comes when the teacher presses Next (or
taps the empty stage), so a class reads at its own pace. Keep that in everything you show. The first
preview was a film that pressed every 2.6 seconds; the owner's answer was that it is “too fast for
them to read”, and to “work with clicks” and stills. So:

- Show a lesson as **pictures to click through** (below). They are quick to make, small, and paced by
  whoever looks at them.
- Make a film only when one is asked for, or to show what stills can't (a bubble popping, the owl
  flying). `tools/preview/film.mjs` then holds each step by the number of words to read.

## The recipe

1. **Hang it on a curriculum.** Read the unit in full on the states' own sites (the handoff lists
   which the sessions can reach) and say in the lesson's `basis` which units it serves. If the owner's
   topic isn't a unit of that class (the history of philosophy isn't one in class 5), hang it on the
   units the class does have, and say so in the handoff.
2. **Give every stop a place, in one square.** Every stop has a view, on the stage too: it is the place
   the builder opens, and what the stop shows if someone unticks the stage. Take coordinates from
   sources, keep every place at least 300 m inside one square of at most 4 km, and put the stop's `pin`
   where its figures would stand. Where a place isn't known, put the stop where the sources point,
   light nothing there, and say so in the expected answer (Epicurus' Garden).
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
7. **For stops on the model, set the cameras.** Aim the camera past the figures with
   `beyond(site, azimuth, metres)`, 100 to 250 m, so they stand in the lower half of the view and the
   bubbles have room above. Spotlights are 100, 250, 500 or 1000 m. On the stage none of this shows;
   a plain camera on the place is enough.
8. **Look at every step** (below) and fix what you see, before anyone else looks.
9. **Tests.** Add the lesson to `tests/examples.test.ts` after the pattern of the philosophers' block,
   run `npm test`, and before a commit the full `npm run e2e`. `e2e/stage-checks.mjs` plays the
   philosophers' lesson on its stage; `e2e/comic-checks.mjs` plays the same lesson on the model (its
   link with the stage taken off). Change them only when the behaviour changes.
10. **Write it down:** README, CHANGELOG, the about page, and the handoff (what was built, which facts
    were confirmed, what the owner saw and said).

Texts are in German and English, with the same lines in both (a test compares them). The limits a
test keeps: a task at most 230 characters, an expected answer 500, a board part 240, the opening's
number 16 and its sentence 160. On the stage no text may point at the model (“look at the hill”,
“as the map shows”): a test looks for such words.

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
- **Say where it is, since nothing shows it.** On the stage the narrator's box or the opening's
  sentence names the place (“Am Rand des Marktes, beim Metroon …”).
- **Retell, don't quote.** The lines put sources into a child's words; the lesson's `basis` says “frei
  nacherzählt”, the expected answer gives the passage. What is invented for the scene (who meets whom
  where, a line no source has) is named in the expected answer.
- **Don't put a picture right after the narrator.** The narrator's box stays for one more line and
  lies under the figures, where a picture's bubble wants to stand. A test keeps to this.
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
parts as classes animated in `src/styles.css` (“the picture panels”). A panel is for what has no
place: a thought experiment, a rule. Keep it to one idea, readable at the size of a hand, and still
under “less motion”. Give drawings with gradients or clip paths their own ids (see `caveShadows`),
since two panels can be on a page.

Everything is our own drawing. No pictures from elsewhere without their licence and credit (the
handoff's plan has picture stops for that).

After either, add the id to what `tests/talk.test.ts` expects and look at it at both sizes (below).

## Showing it: pictures to click through

A lesson on the stage shows in a session exactly as it does in the app: it loads nothing, so nothing
has to stand in. From the repository's folder:

```
npm run build
# a picture of every press (about 60 for a lesson, under a minute), and steps.json listing them
node tools/preview/play.mjs --out <folder> --open '#ex=philosophers' --lang de --size 1280x720 --scale 1.5 --jpg
# the page: the pictures to click through, and all the lesson's texts below them
node tools/preview/page.mjs --in <folder>
```

A lesson with stops on the model needs the place staged, since sessions can't reach the app's map
tiles: buildings from `tools/preview/overture-buildings.py` (once per place, about four minutes), then
`play.mjs` with `--buildings <file> --cache <terrain folder>` and `NODE_USE_ENV_PROXY=1`. Those
buildings are stand-ins; say so with the pictures (their credit line names them correctly). Each
tool's head says more.

Then **look at the pictures yourself, every one**: is each bubble whole and on screen, are the names
under the figures visible, does a picture's bubble fit, do the figures keep their place through a
stop? Look once with `--card` (the lesson's card beside the stage) and once at a phone's size if the
stage changed.

Then **measure it at the sizes nobody looked at**:

```
node tools/preview/measure.mjs --open '#ex=philosophers' --lang de --sizes 1280x720,1920x1080,1024x768,768x1024,390x780
node tools/preview/measure.mjs --open '#ex=philosophers' --lang de --sizes 1280x720,768x1024,390x780 --card
```

It plays every step and prints, per stop, where the figures stand at each press and what is wrong
there, if anything: something off screen, something under the card or the board picture, only one
bubble left, a board picture that does not show all its parts, a Next button out of sight. A stop whose figures move before its
task, or a step marked "off", is a thing to fix; the rest is to know and to write into the handoff.

Give the owner the page, not the folder: in a cloud session, make it a private page with the session's
artifact tool (`page.mjs --fragment` writes the page without the document around it; publish the
pictures beside it under their own names). The owner already has such a page for the philosophers'
lesson: update that one, don't make a second.

The page is also what a second reader needs to check the facts: every line, task and expected answer
with its sources, in one place.

For a film (only if asked): `tools/preview/film.mjs`, a stretch at a time (`--from`, `--said`,
`--presses`), joined with `ffmpeg -f concat`.

## What was learned

- **Room is short on a projector.** The text bar takes a fifth of the height and more with a long
  task. The stage therefore lays out the whole scene once, unseen, and stands where every line fits;
  if the screen is too crowded it shows only the bubble being read. If figures have to step aside,
  shorten the lines.
- **Check at 1280 × 720.** What fits there fits on larger screens, since sizes follow the screen.
- **On the empty stage the figures should not move within a stop.** Compare the pictures of one stop:
  the opening (a tall text bar), a text bubble, a picture's bubble. A picture's bubble stands beside
  the figure like a board for that reason; on the model it ends at the figure's knees to hide less.
- **One figure alone stands left of the middle,** so that it and its bubble are in the middle together.
- **On the model a stop's pin is where the figures stand,** so a stop with a scene can't also be
  checked with the pin on the same spot: the pin then is the class's answer, and the figures move to
  the spotlight or the middle. On the stage there is no pin: a check and a spotlight are kept but
  wait until the stop shows the model again.
- **Software rendering draws only a few frames of a flight.** Tests that ask what shows on the way
  have to note it from inside the page, frame by frame (see the owl's check in `e2e/comic-checks.mjs`).
- **A bubble overshoots its size as it pops in.** A test that measures the stage waits half a second.
- **Looking at pictures is not enough: measure every step.** Play the whole lesson at each screen size
  and note, per press, where the figures stand and whether anything is off screen or under the card.
  That is how the narrator's box, too wide for a phone, and the board picture's panel, hiding its
  newest part, were found, after the pictures had looked fine.
- **Keep board parts short.** The projector's board picture holds about four parts of two lines at
  1280 × 720; this lesson has seven.
- **The bar changes its height,** and the stage gives way to it. An opening and a long task make the
  bar taller; a narrator's box hangs below the figures' feet and needs that room. At 1280 × 720 the
  first lesson fits; at 1366 × 768, 1280 × 800 and 1024 × 768 its figures stand up to 89 px higher for
  one step. Measure the sizes a school has, not only the one the pictures were taken at, and keep
  openings and tasks short at the stops that have a narrator.
- **Don't rebuild `dist/` while a preview or the browser tests run:** both read it.
- **To run TypeScript from a tool,** load it through Vite as `page.mjs` does (`ssrLoadModule`); there
  is no other runner in the repository.
- **A lesson with scenes makes a long link** (about 6,000 characters for fifty lines; the app warns
  at 8,000). The lesson file is the fallback.
