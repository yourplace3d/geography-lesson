# Handoff: the philosophers' lesson, its comic and the empty stage

Everything that was researched and reviewed for one topic: the lesson "Was ist ein gutes Leben?
Philosophen in Athen" (history of philosophy for class 5 ethics), the comic it is told as, and the empty
stage it plays on. State on 7 December 2026, branch `3d-teaching`; none of it is live.

Written at the owner's request ("Write a handoff on all you researched and reviewed according to this
toppic") for the next session or person who picks this topic up. It stands beside `HANDOFF.md`, the
project's handoff: **read "Rules from the owner" there first**; this file does not repeat them, nor how to
set up, test and publish. Where the two disagree about this lesson, this file is the later one.

## In short

- **The lesson:** seven stops, 50 lines of dialogue, ethics for ages 10 to 12, in German and English. An
  owl leads from thinker to thinker: Socrates, Plato, Diogenes, Aristotle, Epicurus. It ends with the
  class's own judgement in the exercise book. It is the example `philosophers` in `src/examples.ts`
  (`app/#ex=philosophers`).
- **It hangs on one unit each of two curricula,** read in full (Baden-Württemberg, Bavaria), and takes
  its operators from the KMK's exam requirements for ethics. North Rhine-Westphalia's could not be
  opened.
- **Its facts were checked against search summaries only.** Sessions cannot open the sources. Part 2
  lists every claim with how it was checked; what rests on memory is marked. **Before it goes live
  someone reads it against the sources themselves.**
- **It is told as a comic,** drawn by the app in the browser: figures, speech and thought bubbles, a
  narrator's box, four picture panels. Every line comes with one press; nothing moves on by itself.
- **It plays on an empty stage,** without the 3D model, since the owner's last word on it. The lesson's
  frame is unchanged. Nothing of a map is loaded.
- **It was reviewed by playing every step and measuring it** at eight screen sizes, with the card and
  in the projector view. Two defects were found and fixed that way. Three weak spots were found and
  are written down, not changed (part 5): the board picture's small panel on the projector, the card's
  buttons below its fold on most screens, and small jumps of the figures on some projector sizes.
- **The owner has seen** a film, stills, and twice a page of pictures to click through, and said in
  turn: "That s a start", "work with clicks", and that the 3D tile "has no worth here". Five questions
  to the owner are open (part 7).

## 1. What the owner asked and said

In order, word for word:

1. 6 December: "Read handoff try to build now a lesson about the history of philosophy for 5th grade
   ethics so add animation, maybe even like comics if you see fit".
2. 7 December, after a film of 44 seconds, five stills and a page with all the texts: "That s a start
   write a handoff. Can you save the file you produced?"
3. 7 December, on the film: "The film is good but maybe we should work with clicks. The information you
   are showing might be too fast for them to read. So you can also work with stills which should save
   time and space. Point is it s done in a good manner so i don t want to lose how you produced it. But
   there s no skill for it as it should be generated in browser right? How do we proceed?"
4. 7 December, on the pictures to click through: "But the background of the 3d print tile has no worth
   here we could as well take it out. We don t necessarily need those tiles anyway. The ui should be
   similar that was the idea the end product can show completely different".
5. 7 December, after the lesson was put on the empty stage: "Write a handoff on all you researched and
   reviewed according to this toppic".

What follows from them is recorded as decisions 24 to 27 in `HANDOFF.md`. In one line each: build it,
as a comic if it fits (24); the direction stands, it is not finished (25); show lessons as clicks and
stills, and keep the way this one was made (26); the lesson's frame is the product, the model is only
one thing it can show (27).

## 2. What was researched

### 2.1 How, and with what limits

- **Curricula** were read in full on the states' own sites, which the sessions can reach (the addresses
  are below). The copies lay in the session's scratch folder and are gone with it.
- **Everything else** was checked through the web search tool: 19 searches on 6 December for this
  lesson (2 on the curricula, 17 on places, dates and passages), one on 7 December about a credit line.
  A search returns a summary with the pages it drew on;
  **no source was opened and read**. "Confirmed" below means: a summary quoted or paraphrased the passage
  with its reference. "From memory" means: no summary covered it; it rests on what the session knew of
  the texts.
- **Not reachable from a session:** Wikipedia, Perseus, the Stanford and Internet encyclopedias of
  philosophy and other reference sites, except as named in summaries.
- **Two rules of thumb are assumptions, not research:** that a class 5 reads about twenty words (150
  characters) in one go from the back of a room, and the pace of a film (0.45 seconds a word on top of
  1.5 seconds). No study was looked up for either.

### 2.2 The curricula

**Baden-Württemberg**, Bildungsplan 2016, Gymnasium, Ethik, Klassen 5/6, unit 3.0.2.1 "Glückliches und
gutes Leben" (`www.bildungsplaene-bw.de/,Lde/LS/BP2016BW/ALLG/GYM/ETH/IK/5-6/02/01`). As read:

> Die Schülerinnen und Schüler können Glücksvorstellungen untersuchen und unterschiedliche Werte, die in
> Glücksvorstellungen und ‑versprechen enthalten sind, erschließen und bewerten. Sie können sich mit
> ihren Vorstellungen eines glücklichen und guten Lebens im Kontext von Freiheit, Gerechtigkeit und
> Verantwortung auseinandersetzen.
>
> (1) aus verschiedenen Quellen (zum Beispiel Märchen, Werbung) Vorstellungen von Glück differenziert
> herausarbeiten und eigene Glücksvorstellungen darstellen
>
> (2) Glücksvorstellungen im Hinblick auf verschiedene Aspekte (zum Beispiel Voraussetzungen, Folgen,
> Realisierbarkeit) vergleichend untersuchen und diskutieren
>
> (3) sich mit der Vereinbarkeit eigener Glücksvorstellungen mit denen anderer auseinandersetzen und die
> darin realisierten Werte (zum Beispiel Reichtum, Erfolg, Freundschaft, Gerechtigkeit,
> Selbstbestimmung) herausarbeiten und problematisieren
>
> (4) Vorstellungen eines glücklichen und guten (Zusammen‑)Lebens für ihre Zukunft entwerfen und
> beurteilen

The lesson names (1) at stop 1 (the class's own list) and (2) and (4) at stop 7 (compare the five
answers; draft and judge one's own). A search summary added that ethics in classes 5/6 was decided in
2019 and its plan took effect in 2020; that was not read on the site itself.

**Bavaria**, LehrplanPLUS, Gymnasium, Ethik 5, Lernbereich 1 "Wahrnehmung und Bedürfnisse", about 18
lessons (`www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/5/ethik`). Of its expectations the lesson
uses these (as read):

> überprüfen in überschaubaren Alltagszusammenhängen ihre ersten Urteile darauf, ob es sich dabei um
> Vorurteile handelt.
>
> machen sich eigene Bedürfnisse und die Bedürfnisse anderer bewusst und erkennen den inneren
> Zusammenhang von Bedürfnissen und Regeln.
>
> wägen in Alltagssituationen ab, ob der Verzicht auf sofortige Bedürfnisbefriedigung vorteilhaft für
> sie und andere ist.

and of its contents: "Bedingungen der Wahrnehmung (Erfahrung, Information, Subjektivität, Täuschung),
Vorurteil und Stereotyp" (stop 3, the cave) and "verschiedene Arten von Bedürfnissen: Grundbedürfnisse,
z. B. materielle und soziale Bedürfnisse" (stop 4, Diogenes).

**The KMK's exam requirements for ethics** (Einheitliche Prüfungsanforderungen Ethik, 1989, as amended
16 November 2006; `www.kmk.org/fileadmin/veroeffentlichungen_beschluesse/1989/1989_12_01-EPA-Ethik.pdf`,
section 2.2). The operators as listed there, which `src/operators.ts` now has for the subject `eth`:

| Level | Operators |
| --- | --- |
| I | benennen, beschreiben, darstellen, (den Argumentationsgang) wiedergeben, zusammenfassen, skizzieren |
| II | analysieren, untersuchen, vergleichen, gegenüberstellen, (in den Zusammenhang) einordnen, erklären, herausarbeiten, erläutern |
| III | beurteilen, bewerten, Stellung nehmen, erörtern, sich auseinandersetzen, begründen, prüfen, entwickeln |
| all three ("neue Prüfungsformen") | gestalten, entwerfen, debattieren |

The paper says of them that one operator "kann gegebenenfalls auch anderen als den angegebenen
Anforderungsbereichen zugeordnet werden". They are written for the Abitur; the app uses them for class 5
as it uses the geography and history lists, to name what a task asks for.

**North Rhine-Westphalia**, Kernlehrplan Praktische Philosophie, lower secondary: **not read.** Both
addresses on `www.schulentwicklung.nrw.de` (`/lehrplaene/lehrplan/406/klp_si_pp_2024_10_02.pdf` and
`/lehrplaene/upload/klp_SI/KLP_SI_PP.pdf`) answered with a general page instead of the file. A search
summary says the new plan applies from class 5 in 2025/26 and that the plan of 2008 had seven
"Fragenkreise"; neither was verified. So the lesson names two states, not three.

**What the curricula do not ask for:** neither state has the history of philosophy as a topic in class
5. The lesson takes the owner's topic and hangs it on the units those classes do have: the good life
(Baden-Württemberg) and perception and needs (Bavaria).

**Other units of the same classes,** from the sites' menus (only the units above were read in full):
Baden-Württemberg 5/6 has 3.0.1.1 Ich und mein Leben, 3.0.1.2 Ich und meine Freundschaften, 3.0.1.3 Ich
und die Anderen, 3.0.2.2 Regeln und Regelkonflikte, 3.0.2.3 Wahrhaftigkeit und Lüge, 3.0.3 Medien und
Wirklichkeiten, 3.0.4.1 Natur und Umwelt, 3.0.5 Glauben und Ethos. Bavaria has in class 5: Familie,
Spielen, Feste; in class 6: Judentum und Christentum, Umgang mit Medien, Dem Anderen begegnen, Konsum
und Freizeit. A next lesson of this kind could start from one of them (friendship; media and what is
real; consumption), after reading the unit.

### 2.3 The thinkers: what the lesson says, the passage, and how it was checked

| Stop | What the lesson says | Passage | Checked |
| --- | --- | --- | --- |
| 1 | The owl is Athena's bird and is on Athens' coins; the coins were called "owls" | coins from about 520–510 BC | confirmed (museum and coin pages) |
| 1 | Philosophy means love of wisdom | Greek *philosophía* | common knowledge; no summary covered it |
| 1, 7 | The questions are about 2,400 years old | the dates below | follows from them |
| 2 | Laches: brave is who stays at his post and does not run | Plato, Laches 190e | confirmed (two translations quoted) |
| 2 | Socrates: the Scythians fight even as they fall back | Laches 191a–c | confirmed |
| 2 | … and courage at sea, in illness | Laches 191d | confirmed |
| 2 | Laches: I thought I knew what courage is, now I cannot say it | Laches 194a–b | **from memory** (the search did not find it) |
| 2 | The talk ends without a result | the end of the Laches | confirmed |
| 2 | Socrates: we both know now that we do not know | after Apology 21d | 21d confirmed; the line itself is retold |
| 2 | A life in which nothing is examined is no good life for me | Apology 38a | confirmed |
| 2 | Socrates talks in the market place | Apology 17c ("in the agora at the tables") | confirmed (a secondary source quotes it) |
| 2 | Laches fell in 418 BC (expected answer) | — | **from memory** |
| 2 | "About 420 BC" for the talk | between Delium (424) and Laches' death (418) | **from memory**; the Laches names no date and no place |
| 3 | Prisoners chained in a cave since childhood see only shadows; a fire behind them; one is freed, the light hurts; he sees the things and the sun | Plato, Republic 514a–517a | confirmed (several translations) |
| 3 | The others laugh at him and want to keep their shadows | Republic 517a (there: they would kill whoever tried to free them) | confirmed, and softened for class 5 |
| 3 | In the Republic Socrates tells it to Glaucon (expected answer) | Republic VII | **from memory** |
| 3 | The Academy began about 387 BC in the grove of Akademos, outside the walls; the grounds are a park today | — | confirmed (scholars say mid-380s), except the park: a summary only says the site is open to the public |
| 4 | Diogenes lives in a big clay jar by the Metroon | Diogenes Laertius VI 23 | confirmed |
| 4 | He sees a child drink from its hands and throws his cup away | Diogenes Laertius VI 37 | confirmed (the second search) |
| 4 | People call him "the Dog" | Diogenes Laertius VI 60 | **from memory** |
| 4 | "About 350 BC" | — | an approximation; when he lived in Athens is not recorded, and the expected answer says so (he died in 323 BC: from a page title) |
| 5 | Courage lies between cowardly and reckless; generous between stingy and wasteful | Aristotle, Nicomachean Ethics II 7 | confirmed |
| 5 | The middle is not in the same place for everyone | Nicomachean Ethics II 6 (the mean "relative to us", Milo) | confirmed |
| 5 | One has to practise it, like an instrument | Nicomachean Ethics II 1 | **from memory** |
| 5 | A good life: to become good by practice, and to have friends | Nicomachean Ethics II 1, VIII 1 | **from memory** |
| 5 | The means about anger and about talking of oneself (expected answer) | Nicomachean Ethics II 7 | **from memory** |
| 5 | Aristotle teaches while walking, "so the story goes" | Diogenes Laertius V 2 | **from memory**; that *peripatos* means the walk is confirmed |
| 5 | Twenty years Plato's pupil; the Lyceum 335 BC, east of the city | — | confirmed (one page says 334, the Pleiades gazetteer 335/4); "east of the city" follows from the coordinates below |
| 6 | Epicurus buys a garden outside the gate; the school is called the Garden; 306 BC | — | confirmed (one encyclopedia: 307/306; another: 306) |
| 6 | Women belong to the school, and a slave named Mys | — | confirmed (women: "ample evidence"; the slave by name). Not claimed: that they were equals |
| 6 | Joy is the goal, but not the joy of always wanting more | Letter to Menoeceus 131–132 | **from memory** |
| 6 | To the hungry, bread and water taste like a feast | Letter to Menoeceus 130–131 | confirmed (the section number was not in the summary) |
| 6 | "Send me a little pot of cheese" | Diogenes Laertius X 11 | confirmed (translations differ: "a little pot of cheese", "some Cytherean cheese") |
| 6 | Of all that makes a life happy, friendship is the greatest | Principal Doctrine 27 | confirmed (three translations) |
| 6 | No pain in the body, no fear in the heart | Letter to Menoeceus 131 | **from memory** |
| 6 | Where the Garden lay is not known exactly: on the road from the Dipylon gate to the Academy | Cicero, De finibus V 1,3 | confirmed through an encyclopedia that cites Cicero |
| 7 | "Their places lie only a walk apart" | — | **reckoned by the session** from the coordinates below, not from a source: Agora to Academy 2.3 km, Agora to Lyceum 1.8 km, Academy to Lyceum 3.7 km in a straight line |

Dates not in a summary, taken as common knowledge: Aristotle 384–322 BC. From page titles in the
results: Socrates 469–399 BC, Diogenes about 404–323 BC. Confirmed: Plato 428/427–348/347 BC.

**Invented for the scene, in no source,** and named as such in the expected answers where it matters:
that Socrates meets Laches on the Agora; Diogenes' "It keeps the rain off. A house need do no more." and
"Whoever needs little can have little taken away. That is what I call free!"; that the owl talks with
Plato, Diogenes, Aristotle and Epicurus, and everything the owl says; the wording of every line (retold
freely, in words a ten-year-old can read: the lesson's `basis` line says so).

### 2.4 The places

Each stop keeps a place in one square of 4 × 4 km around 37.98200, 23.72600 (decision: a lesson's stops
share one square). On the empty stage they do not show; they are where "Change this lesson" opens the
builder, and what a stop shows if it is taken off the stage.

| Place | Latitude, longitude | From | Inside the square by |
| --- | --- | --- | --- |
| Acropolis (stop 1) | 37.97153, 23.72656 | the Athens example (Wikipedia, Pleiades) | 838 m |
| Agora (stops 2 and 7) | 37.97500, 23.72250 | the Athens example; a summary gives the same | 1,223 m |
| Metroon, west side of the Agora (stop 4) | 37.97521, 23.72208 | a summary (Wikipedia's Metroon entry: 37.975214, 23.722077) | 1,246 m |
| Plato's Academy, the archaeological site (stop 3) | 37.99250, 23.70810 | a summary: "one academic write-up" gives 37°59′33″N 23°42′29″E as the site's centre; Wikipedia's point for the neighbourhood differs slightly | 427 m |
| Aristotle's Lyceum, the dig by the Byzantine Museum (stop 5) | 37.97402, 23.74334 | a summary: "one aggregator" | 477 m |
| Dipylon gate, in the Kerameikos | 37.97833, 23.71861 | the Athens example | 1,351 m |
| Epicurus' Garden (stop 6) | 37.98187, 23.71598 | **not a find spot:** a point a quarter of the way from the Dipylon to the Academy | 1,120 m |

Two weak points: the Lyceum's coordinates come from one secondary listing, and the summary itself said
to check them on a map. The code's comment "about 1.5 km outside the Dipylon gate" for the Academy comes
from one source; the coordinates above give 1.8 km in a straight line. Neither figure is shown to a
class.

### 2.5 Credits and licences

- **The lesson uses nothing from elsewhere.** Figures and picture panels are the project's own drawings
  in the code (`src/comic/figures.ts`, `src/comic/art.ts`). No photograph, no map, no quoted translation.
- **On the stage no map shows,** so no map credits are due there, and the app hides them. A stop taken
  off the stage shows the model with its credits as ever.
- **The first film and the pictures of the lesson on the model** were made with stand-in buildings from
  Overture Maps. Their credit line, "© OpenStreetMap contributors, Overture Maps Foundation", was checked
  by one search on 7 December (Overture's buildings are under the ODbL because they include
  OpenStreetMap's). The first film and five early stills still carry the app's own credit line, which
  is wrong for those buildings: they are not to be published.

### 2.6 To read against the sources before it goes live

The points marked "from memory" above, in one list: Laches 194a–b; Laches' death in 418 BC and
"about 420 BC"; that Socrates tells the cave to Glaucon; Diogenes Laertius VI 60 ("the Dog"); Nicomachean
Ethics II 1 (practice, the instrument), VIII 1 (friends), II 7 (anger, truthfulness); Diogenes Laertius
V 2 (walking); Letter to Menoeceus 131–132 (twice). Also: Aristotle's dates, that the Academy's grounds
are a park, and "a walk apart". Then the Lyceum's coordinates on a map, and all seven expected answers
and 50 lines once through, in German and English.
The page of the lesson's texts (part 6) is made for this reading.

## 3. The lesson as built

| Stop | Opens with | Who speaks | The thought | Task: operator (level) | Board part |
| --- | --- | --- | --- | --- | --- |
| 1 Die Stadt der Eule | 2400 Jahre | the owl | philosophers love questions; the question: what is a good life? | benennen (I): what belongs to a good life for you? | Philosophie = Liebe zur Weisheit. Die Frage: Was ist ein gutes Leben? |
| 2 Sokrates fragt nach | um 420 v. Chr. | Socrates, Laches | keep asking until you notice what you do not know | erklären (II) | um 420 v. Chr. · Sokrates: nachfragen, bis man merkt, was man noch nicht weiß |
| 3 Platons Höhle | um 387 v. Chr. | Plato, the owl; three pictures | what we see is not always the whole truth | erläutern (II): "shadows on the wall" today | um 387 v. Chr. · Platon: Was wir sehen, ist nicht immer die ganze Wahrheit – umdrehen und prüfen |
| 4 Diogenes im Fass | um 350 v. Chr. | the narrator, the owl, Diogenes | whoever needs little is free | herausarbeiten (II) | um 350 v. Chr. · Diogenes: Wer wenig braucht, ist frei |
| 5 Aristoteles sucht die Mitte | 335 v. Chr. | the narrator, Aristotle, the owl; the balance | the middle between too little and too much, by practice | einordnen (II) | 335 v. Chr. · Aristoteles: das rechte Maß – die Mitte zwischen zu wenig und zu viel, durch Üben |
| 6 Epikurs Garten | 306 v. Chr. | the narrator, the owl, Epicurus | simple joys, no fear, and above all friends | vergleichen (II) with Diogenes | 306 v. Chr. · Epikur: einfache Freuden, keine Angst – und vor allem Freunde |
| 7 Und ihr? | 5 Antworten | the owl | five answers, and no one that convinces all | beurteilen (III), then a recipe of one's own, with reasons, in the exercise book | Und wir? Unser Rezept für ein gutes Leben – mit Begründung, im Heft |

- **In numbers:** 50 lines (5, 8, 8, 8, 8, 8, 5), the longest 118 characters; four picture panels;
  64 steps (7 openings, 50 lines, 7 board parts), one press from each to the next. The lesson's link is
  about 6,150 characters in German (the app warns at 8,000).
- **Choices made in writing it,** to keep if it is reworked (the owner: "done in a good manner"): one
  thought per bubble; the owl asks what a pupil would ask; a scene ends on the line that leads to its
  task; each thinker's stop opens with its year and its board part starts with it, so the board picture
  becomes a timeline; Aristotle answers the question Socrates left open; the last stop takes up the list
  from the first; the levels climb I, II, II, II, II, II, III.
- **All five thinkers are men,** as the school canon has them. The Garden's women appear in one line of
  the narrator. Hipparchia the Cynic could be a sixth thinker.
- **Languages:** the lesson is in German and English. The app's own words for scenes and the stage are
  in German, English, Spanish and Portuguese, and so are the figures' names.
- The recipe for making such a lesson is the project skill `.claude/skills/comic-lesson/SKILL.md`.

## 4. How it is shown: three rounds, and what each review found

### 4.1 Round one: a comic on the 3D model (6–7 December)

Built: scenes as a part of any stop (`talk`), the cast, the picture panels, the stage over the model.
The figures stood on the stop's pin; the camera flew from place to place and the owl flew along.

Found by looking at every step on a preview stage, and fixed:

- the figures were placed a frame late and the first spotlight started early (the camera's state was
  read before it moved): the stage now follows the camera after it moves;
- a tall picture's bubble ran under the credits, and the narrator's box crowded it: the stage keeps
  clear of what lies over the model, and the narrator's box leaves after one further line;
- the building under the pin stayed coloured while figures stood there;
- with the board picture open the figures were pushed under the text bar, and name labels were cut by a
  tall opening: the stage now lays out every line of a scene once, unseen, and stands where all of them
  fit; where that is impossible it shows only the bubble being read.

The owner saw a film of 44 seconds, five stills and a page of all texts: "That s a start".

### 4.2 Round two: clicks instead of a film (7 December)

The film pressed every 2.6 seconds; the owner found it too fast to read. Reviewed and changed: the
preview is pictures to click through, one per press (`tools/preview/play.mjs`, `page.mjs`); a film is
the exception and is then paced by the number of words; the stage's pictures carry the true credit line
for their stand-in buildings; the way the lesson was made became the project skill.

### 4.3 Round three: the empty stage (7 December)

The owner: the tile "has no worth here". Reviewed first, in the code: how the app goes from its start
screen to a model and into a lesson (`setMode`, `loadPlace`, `showView` in `src/main.ts`); where a
lesson asks for a place (`goTo` in `src/ui/lesson.ts`); what the comic's stage takes from the model (a
spot on the ground, the camera's arrival, the part of the screen the camera centres on). Found: a lesson
could not play without loading a place; the stage waited for a model before it showed anything; its
sizes were kept small so that the model stayed in view.

Built (details in `HANDOFF.md`, "Scenes, the empty stage and the philosophers' example"): a stop's
`shows: 'stage'`; the model put away, nothing loaded; the figures in the middle of what the lesson's
card leaves free, larger, in a pool of light; a tap on the stage goes on; a tick in the stop's editor;
the example on the stage.

**Decided on the way, with what was not taken:**

| Question | Taken | Not taken, and why |
| --- | --- | --- |
| Where does the choice live? | on each stop (`shows`); an example can set it for all its stops | on the lesson only: a lesson could then not mix a scene with a view of a place |
| What is it called? | `shows: 'stage'` | a yes/no "stage": the owner's "can show completely different" asks for more than two answers later (a picture, a table) |
| Does a stage stop keep its place? | yes | a stop without a place: the builder works on a place, an older app version would show nothing, and unticking would have nothing to show |
| What happens to the model? | hidden, kept loaded | removed: the next stop may show it again |
| How does the stage look? | plain: a wall, a floor, a pool of light, a shadow under the figures | a drawn place behind each stop (market, cave, garden): the owner's to say, asked and open; a horizon line that follows the figures: more to go wrong, little gained |
| Between stops? | the next cast is simply there | the owl flying across the stage: an idea, not built |
| At a stop's opening? | the cast stands there and waits, as on the model | an empty stage until the first line: a blank screen for one press |
| Where do the figures stand? | at a fixed height that does not follow the card as it grows and shrinks | in the middle of whatever is free at the moment: they would move with every change of the card |
| A picture's bubble? | beside the figure like a board, from above the head to below the feet | as on the model (down to the knees): the figures then had to step down each time a picture came |
| A check with the pin, a spotlight? | kept in the stop, not shown on the stage | dropped: unticking the stage would have lost them |

**Looked at, screen by screen.** Every step of the lesson was played and measured (where the figures
stand, whether anything is off screen or under the card or the board picture), with the German text,
which is the longer one:

| Screen | Result |
| --- | --- |
| Projector view, 1280 × 720 (the classroom) | All 58 pictures looked at, as overview sheets, after the last change to the stage. Within every stop the figures stay exactly where they are from the opening through all lines and the task (with the English text they stand 51 px higher at the opening of stop 4). Nothing off screen or covered. When the board picture opens with a stop's last press, the stage steps left: 84 px at stops 1 and 7, about 360 to 390 px at stops 3, 4 and 6, and at stops 2 to 6 only the bubble being read stays |
| The board picture's panel in the projector view | It scrolls where the board picture is longer than the panel. Of this lesson's 7 parts it shows 4 in full at 1280 × 720, 5 at 1366 × 768, 6 at 1280 × 800 and 1024 × 768, and all 7 only at 1920 × 1080. **Found and fixed here:** it showed its beginning, so from stop 5 on the part just added was the one out of sight; it now shows its end, with the stop's own part. (The panel's own button, which folds it, is then scrolled out of sight; the next press folds the panel anyway, and at the last stop one scrolls up.) The whole board picture at the end of the lesson still does not fit on the smaller screens |
| Projector view, 1920 × 1080 | As at 1280 × 720, only larger (type 38 px), and the whole board picture fits. At stop 6 the figures stand 36 px higher at the opening than from the first line on, and 18 px higher at the task; with the board picture open they move down 73 and 102 px (stops 2, 3) or 387 px left (stops 4, 6) |
| Projector view, 1366 × 768, 1280 × 800 and 1024 × 768 (other projectors, laptops) | Measured only; no pictures were looked at. Nothing off screen or covered. **The figures do not keep their place at every step:** at the opening of stop 4, 5 or 6 they stand 12 to 89 px higher than from the first line on (89 px at stop 6 on 1366 × 768), and at the task of stops 5 and 6 they rise by 19 to 59 px (on 1280 × 800 and 1024 × 768). The cause, measured at 1366 × 768 and 1280 × 800: the stage keeps room for every line of the stop, also for the narrator's box, which hangs below the figures' feet; the bar at the bottom is taller at an opening and with a long task (at 1366 × 768: 267 px instead of 162), and where it reaches into that room the figures stand higher for that step. With the board picture open they step aside as at 1280 × 720, by up to 414 px |
| Card beside the stage, 1280 × 720 and 1180 × 820 (a laptop, a tablet lying) | The scene: nothing moves at any step, both bubbles always show, nothing covered (so also at 1366 × 768 and 1920 × 1080, measured only). **The card hides its own buttons:** it is at most 46 % of the screen's height and scrolls inside, and the board picture, which grows with every stop, stands above Back and Next. The Next button is below the card's fold at 44 of the 64 steps on 1280 × 720 (at every task, and from stop 4 on at every step), at 37 on 1366 × 768, at 28 on 1180 × 820 and still at 10 on 1920 × 1080; a part added to the board picture is out of sight in the same way. The keys and a tap on the stage go on without the button. This is the card of every lesson and older than this topic; measuring found it on 7 December, and it is not changed |
| Card across the top, 768 × 1024 (a tablet standing) | Nothing moves, nothing covered. The Next button is out of sight at one step (the last task) |
| Projector view on 768 × 1024 | Crowded: at 36 of 64 steps only the bubble being read shows, the figures shift by up to 70 px between lines, and twice something lies under the open board picture |
| Phone, 390 × 780 | Works line by line. A picture's bubble and the last line with its task lie partly under the lesson's card (12 of 64 steps), because the card takes half the screen. **Found and fixed here:** the narrator's box was wider than the screen and its text cut off at both edges, at 8 of 64 steps (so it was since round one); it now ends inside the screen, and a browser check keeps it so. The Next button is below the card's fold at 44 of 64 steps, as on a small laptop |
| Dark colours | Wall, floor and light have dark values; looked at once in the projector view |

**Changed after looking:** sizes beside the card follow the free width (first try: the scene did not
fit beside the card and slid under it); the picture's bubble as a board; one figure alone stands left
of the middle, so that it and its bubble are in the middle together; on a tablet standing up the
figures stand higher than on a phone; the preview's first picture waits until the example's start hint
has gone; the narrator's box fits a phone; the board picture's panel shows its newest part. The last two
were found while this handoff was written, by playing the lesson once more at every size and measuring
every step.

**Texts reviewed** for words that point at a model that is no longer there: the list's line now says
"Sieben Stationen auf leerer Bühne, ohne 3D-Modell"; stop 6's expected answer lost "Die Station zeigt
diese Strecke, keinen Fundort"; kept as they are: "ich fliege voraus", "Bevor wir losfliegen", and "ihre
Orte liegen nur einen Spaziergang auseinander". A test now looks for such words in the lesson.

### 4.4 Tests

`npm test`: 282 pass. `npm run e2e`: 547 checks pass (about 12 minutes). For this topic:

- `tests/talk.test.ts`, `tests/examples.test.ts`: the script's rules, the cast and panels, the lesson's
  texts in both languages, its levels, years and sources, the link's length, a stop on the stage through
  the link and the file, and that the lesson plays on the stage without a word about the model.
- `e2e/stage-checks.mjs` plays the lesson as it is: no request to a map server through all seven stops;
  what is put away and what stays; the figures larger and beside the card; a tap goes on; the pictures
  come and go without the figures moving; the projector view; the builder and the tick; a lesson that
  mixes stage and model; the link; a phone; less motion.
- `e2e/comic-checks.mjs` plays the same lesson on the model (its link with the stage taken off), so that
  scenes on the model keep working: the pin's place, the flight with the owl, and the rest.

## 5. What is weak or missing

In the order in which it would matter in class:

1. **The facts are not read against the sources** (2.6).
2. **Nobody has seen it on a real projector, tablet or phone.** Everything above is from a session's
   browser at fixed sizes. A screen reader was not tried either (each new line is announced with its
   speaker; untested).
3. **The board picture is too small in the projector view.** On a 1280 × 720 projector its panel holds
   4 of this lesson's 7 parts; at the end of the lesson, when a class would copy it, the first three are
   out of sight until the teacher scrolls the panel. And when it opens, the figures step far aside (up
   to 390 px) and only one bubble stays; nothing overlaps, but it is a jump at the end of five of the
   seven stops. This is the projector layout of every lesson, not of this one alone. Ideas, none tried:
   on a stage stop give the board picture more room (there is no model to keep in view), smaller type
   for a long board picture, a screen of its own for it at the end, or let the scene's bubbles leave
   when the board comes.
4. **In the card the buttons are often out of sight.** The card beside the stage is at most 46 % of
   the screen's height and scrolls inside; the board picture stands above Back and Next and grows with
   every stop. On a 1280 × 720 screen, and on a phone, the Next button is below the card's fold at 44 of
   this lesson's 64 steps; on 1920 × 1080 still at 10 (table in 4.3). Whoever tries the lesson out
   before pressing "Projector view", and every pupil who opens the link on a device of their own, has to
   scroll the card, tap the stage or use the keys. It is the card of every lesson and older than this
   topic. Ideas, none tried: keep Back and Next at the card's lower edge whatever the card holds; keep
   the board picture folded in the card until a part is added, and bring that part into sight.
5. **On some projector sizes the figures do not keep their place within a stop** (table in 4.3): up to
   89 px higher at an opening and up to 59 px at a task, where the taller bar reaches into the room
   kept for the narrator's box. Not at 1280 × 720 with the German text. Ideas, none tried: reckon a
   stop's place with the bar at its tallest, or let the narrator's box stand above the figures.
6. **A phone is for trying a lesson out, not for reading it:** the card takes the upper half; pictures
   and long last lines lie partly under it. The example's start hint also lies over the figures for its
   first seconds.
7. **The projector view on a tablet standing up is crowded** (see the table).
8. **Building a lesson without the model still needs a place:** a stop is collected from a view, so a
   teacher has to open some place first, and "Change this lesson" on this lesson loads its square of
   Athens, the largest the app builds. A "stop without a place" would end that.
9. **The stage is plain.** Whether it should stay so is the owner's to say (question 1 below).
10. **No Spanish or Portuguese texts** for the lesson; no woman among the thinkers; North
    Rhine-Westphalia's curriculum unread.
11. **The recipe (the skill) was written by the session that made the lesson** and has not been tried by
    another: the next comic lesson is its test.

## 6. Where everything is

| What | Where |
| --- | --- |
| The lesson: stops, lines, tasks, sources, places | `src/examples.ts` (`PHILOSOPHERS`, `PHILOSOPHER_SITES`) |
| The script's rules, who stands where after each line | `src/comic/talk.ts` |
| The figures and the picture panels (drawings) | `src/comic/figures.ts`, `src/comic/art.ts` |
| The stage: placing, fitting, the empty stage | `src/ui/comic.ts` |
| What moves, the sizes, the stage's colours | `src/styles.css`, under "a stop's scene" and "A stop on an empty stage" |
| A stop's `talk` and `shows` in the link and the file | `src/lesson.ts` |
| The player and the builder's fields | `src/ui/lesson.ts` |
| The ethics operators | `src/operators.ts` |
| Tests | `tests/talk.test.ts`, `tests/examples.test.ts`, `e2e/stage-checks.mjs`, `e2e/comic-checks.mjs` |
| The recipe | `.claude/skills/comic-lesson/SKILL.md` |
| Tools to show a lesson as pictures | `tools/preview/play.mjs`, `page.mjs` (and `film.mjs`, `stage.mjs`) |
| The tool that measures every step at several screen sizes | `tools/preview/measure.mjs` (written for this handoff; the table in 4.3 is its output, read by hand) |
| The state of the whole project, the rules, how to work | `HANDOFF.md` |

**To see the lesson:** `npm run build`, then
`node tools/preview/play.mjs --out <folder> --open '#ex=philosophers' --lang de --size 1280x720 --scale 1.5 --jpg`
(58 pictures in under a minute; no map, no way out needed) and `node tools/preview/page.mjs --in <folder>`
for a page to click through with every text below the pictures.

**To measure it:** `node tools/preview/measure.mjs --open '#ex=philosophers' --lang de --sizes 1280x720,1920x1080,768x1024,390x780`
(add `--card` for the card beside the stage): per stop, where the figures stand at every press, and what
is off screen, under the card, cut in the board picture, or where the Next button is out of sight. The numbers in 4.3 are for the German text,
which is the longer one.

**What the owner has:** a private page named "Philosophers lesson preview" in the owner's account with
the assistant these sessions run in (its address is not written here: this repository is public). Its
version of 7 December (the fourth) shows the lesson on the empty stage: 58 pictures to click through,
with the last one taken again after the board picture's panel was fixed, all texts, and the
first film, kept and marked as the earlier version. A later session of the same owner should update
that page, not make a second.

## 7. Open questions for the owner

1. **The stage:** stay plain, or a simple drawn place behind each stop's figures (a market, a cave, a
   garden)? Asked on 7 December with the new pictures and not answered yet: the owner's next message
   asked for this handoff.
2. **What should be better first** in the lesson itself: the figures, the wording, more or fewer lines,
   another stop? ("That s a start" named nothing.)
3. **What else should a stop be able to show** instead of the model ("can show completely different")?
   Pictures with their credits are the next step in the project's plan.
4. **Who reads the facts against the sources,** and when?
5. **May the pictures of the lesson go into this repository,** which is public? The ones on the stage
   show no map and need no credit; the first film does and is not for publishing.

## 8. If you pick this up

1. Read `HANDOFF.md`'s rules, then this file, then the skill.
2. Play the lesson (part 6) and look at all 58 pictures before changing anything.
3. Ask the owner question 1 and question 2 before building on; do not guess.
4. Smallest useful steps that need no answer: Back and Next always in reach in the card (5.4), room
   for the board picture (5.3), a "stop without a place" in the builder (5.8), the second read of the
   facts if someone with the sources is at hand.
5. Nothing goes live without the owner's yes.
