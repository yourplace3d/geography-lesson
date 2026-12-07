/**
 * Example lessons: a finished lesson about one real place, to show what a lesson can be and how one
 * is built. Unlike a ready-made lesson it doesn't adapt to the teacher's place: Athens is Athens.
 * Only the camera adapts to the screen, as for a ready-made lesson. It opens in the player, as the
 * class would see it; "Change this lesson" puts it in the builder, where every part can be changed.
 *
 * All stops share one square, so the camera flies from site to site instead of loading a new model.
 * An example whose scenes need no place plays on an empty stage instead (`shows`): then nothing of
 * the place is loaded, and its stops' views are only where the builder opens it.
 * Every fact a stop states comes from a source, named at the end of its expected answer (which only
 * the teacher sees), so it can be checked before class.
 *
 * Texts are in German and English; the other languages get the English ones.
 */

import { cleanTalk } from './comic/talk';
import { makeProjector } from './geo/projection';
import { BOARD_MAX, EXPECT_MAX, FIGURE_MAX, formatCheck, formatFocus, HEADLINE_MAX, MAX_STOPS, TASK_MAX, TITLE_MAX, type Lesson, type Stop } from './lesson';
import type { Subject } from './operators';
import { DEFAULT_STATE, encodeState, type BuildingStyle, type Layers } from './state';
import type { TemplateLang, Text } from './templates';

/** A point of the place, as latitude and longitude. */
export interface Site {
  lat: number;
  lon: number;
}

export interface ExampleStop {
  title: Text;
  task: Text;
  /** the task's operator (operators.ts), one the subject's list has */
  op: string;
  board: Text;
  /** what a good answer contains, ending with the sources of the stop's facts */
  expect: Text;
  /** the opening: a year or a number, and one sentence */
  figure?: Text;
  headline?: Text;
  /**
   * The stop's scene, as a script (comic/talk.ts): its figures stand where the pin is and say one
   * line per press. What they say retells the sources freely; the expected answer names them.
   */
  talk?: Text;
  /**
   * The camera: the point it looks at, the compass direction it looks from (0 = from the south,
   * 90 = from the east), its tilt from straight down, and how far out (1 = the whole square).
   */
  camera: { at: Site; azimuth: number; tilt: number; zoom: number };
  /** where the pin stands when the stop opens (none: in the middle of the square) */
  pin?: Site;
  /** the spotlight: the model fades outside this circle (radius in m) */
  focus?: { at: Site; radius: number };
  /** a task checked with the pin: right within `radius` m of the site */
  check?: { at: Site; radius: number };
  exaggeration?: number;
  contours?: boolean;
  style?: BuildingStyle;
  layers?: Layers;
  /** a satellite picture under the model, by its name in the open Sentinel-2 archive */
  image?: string;
}

export interface ExampleLesson {
  /** short lowercase letters: it is also what the counter records */
  id: string;
  title: Text;
  /** one line for the list */
  summary: Text;
  /** where the topic comes from in the curriculum */
  basis: Text;
  subject: Subject;
  /** the middle of the square all stops share */
  center: Site;
  /** the side of the square (m) */
  size: number;
  /** what the stops show in the model's place (none: the model). `stage`: an empty stage for their scenes */
  shows?: 'stage';
  stops: ExampleStop[];
}

// ------------------------------------------------------------------ Athens

/**
 * The sites, from Wikipedia's articles and the Pleiades gazetteer of ancient places (to about 20 m).
 * Ground heights in the model (terrain tiles, zoom 14): the Acropolis about 148 m (the rock itself is
 * about 156 m; the tiles smooth its top), the Pnyx about 104 m, the Agora about 62 m, the Kerameikos
 * about 49 m. The rock is gentlest to the west, as it is in reality.
 */
export const ATHENS_SITES = {
  /** the Parthenon, on the Acropolis */
  acropolis: { lat: 37.97153, lon: 23.72656 },
  /** the Ancient Agora */
  agora: { lat: 37.975, lon: 23.7225 },
  /** the Areopagus, the rock between the Acropolis and the Agora */
  areopagus: { lat: 37.9725, lon: 23.7233 },
  /** the Pnyx, where the assembly met */
  pnyx: { lat: 37.97167, lon: 23.71944 },
  /** the Kerameikos, the potters' quarter by the city gate */
  kerameikos: { lat: 37.97833, lon: 23.71861 },
  /** the Theatre of Dionysus, on the south slope of the Acropolis */
  theatre: { lat: 37.97034, lon: 23.72778 },
  /** the Hellenic Parliament, at Syntagma Square */
  parliament: { lat: 37.97528, lon: 23.73694 },
  /** between the theatre and the Pnyx, for the view that compares them */
  slopes: { lat: 37.971, lon: 23.72361 },
  /** east of the Kerameikos, for a view from the west: the city runs east behind it */
  kerameikosEast: { lat: 37.97833, lon: 23.72061 },
  /** between the Acropolis and the parliament, for the last view */
  between: { lat: 37.97296, lon: 23.73175 },
} as const satisfies Record<string, Site>;

const S = ATHENS_SITES;

const ATHENS: ExampleLesson = {
  id: 'athens',
  subject: 'hist',
  title: { de: 'Athen in 3D: Wer bestimmte mit?', en: 'Athens in 3D: who had a say?' },
  summary: {
    de: 'Die Demokratie in Athen an den Orten, wo sie stattfand: Agora, Pnyx, Kerameikos, Akropolis, Theater. Sieben Stationen mit Jahreszahlen und Quellen, vom Überblick bis zum Urteil im Heft.',
    en: 'Democracy in Athens at the places where it happened: Agora, Pnyx, Kerameikos, Acropolis, theatre. Seven stops with dates and sources, from the overview to a judgement in the exercise book.',
  },
  basis: {
    de: 'Geschichte, Gymnasium 5/6: Bayern 6, Lernbereich 3 „Die griechische Antike“; Baden-Württemberg 5/6, 3.1.3 „Zusammenleben in der Polis“; NRW 5/6, Inhaltsfeld 2 „Antike Lebenswelten“. Jede Angabe mit Quelle.',
    en: 'History, ages 10–12, as three German states’ curricula set it: ancient Greece, life in the polis, and Athenian democracy judged against today’s. Every fact with its source.',
  },
  center: { lat: 37.973, lon: 23.7275 },
  size: 2000,
  stops: [
    {
      title: { de: 'Athen von oben', en: 'Athens from above' },
      figure: { de: '508/507 v. Chr.', en: '508/507 BC' },
      headline: {
        de: 'Kleisthenes ordnet die Polis Athen neu: der Anfang der Demokratie, der Herrschaft des Volkes.',
        en: 'Cleisthenes reorganises the polis of Athens: the beginning of democracy, rule by the people.',
      },
      op: 'nennen',
      task: {
        de: 'Norden ist oben. Der steile Felsen in der Mitte ist die Akropolis. Nenne, was rings um ihn liegt – Hügel, flaches Land, die heutige Stadt – und in welcher Himmelsrichtung.',
        en: 'North is at the top. The steep rock in the middle is the Acropolis. Name what lies around it – hills, flat land, today’s city – and in which direction.',
      },
      board: { de: '1. Athen: eine Polis (Stadtstaat). In der Mitte der Burgberg, die Akropolis.', en: '1. Athens: a polis (city-state). In the middle, the citadel rock: the Acropolis.' },
      expect: {
        de: 'Hügel im Westen und Südwesten (Areopag, Pnyx, Philopappos-Hügel), flaches Land im Nordwesten (Agora, Kerameikos), ringsum dicht bebaut: die heutige Großstadt. Quelle: Aristoteles, Der Staat der Athener 20–21 (Kleisthenes, 508/507 v. Chr.).',
        en: 'Hills to the west and south-west (Areopagus, Pnyx, Philopappos Hill), flat land to the north-west (Agora, Kerameikos), and all around, densely built: today’s city. Source: Aristotle, The Constitution of the Athenians 20–21 (Cleisthenes, 508/507 BC).',
      },
      camera: { at: S.acropolis, azimuth: 0, tilt: 35, zoom: 1 },
      pin: S.acropolis,
    },
    {
      title: { de: 'Die Agora', en: 'The Agora' },
      figure: { de: '500', en: '500' },
      headline: {
        de: 'So viele Bürger saßen im Rat, jedes Jahr neu ausgelost. Er tagte an der Agora und bereitete die Volksversammlung vor.',
        en: 'That many citizens sat on the Council, drawn by lot each year. It met at the Agora and prepared the business of the assembly.',
      },
      op: 'beschreiben',
      task: {
        de: 'Die Agora war Marktplatz, Rathaus und Gericht zugleich. Beschreibe ihre Lage: Wie ist das Gelände, und was liegt rings um sie?',
        en: 'The Agora was market place, town hall and law court in one. Describe where it lies: what is the ground like, and what is around it?',
      },
      board: { de: '2. Agora: Markt, Rat und Gericht. Der Rat der 500 bereitet die Beschlüsse vor.', en: '2. Agora: market, Council and courts. The Council of 500 prepares the decisions.' },
      expect: {
        de: 'Flaches Gelände am Fuß von Akropolis und Areopag (im Süden), im Westen ein kleiner Hügel mit einem Tempel, ringsum die Stadt. Der Festweg vom Stadttor zur Akropolis führt quer über die Agora. Quelle: Aristoteles, Der Staat der Athener 21 und 43 (Rat der 500, durch das Los bestimmt).',
        en: 'Flat ground at the foot of the Acropolis and the Areopagus (to the south), a small hill with a temple to the west, the city all around. The festival road from the city gate to the Acropolis runs across the Agora. Source: Aristotle, The Constitution of the Athenians 21 and 43 (Council of 500, chosen by lot).',
      },
      camera: { at: S.agora, azimuth: 200, tilt: 50, zoom: 0.3 },
      pin: S.agora,
      focus: { at: S.agora, radius: 250 },
      // 11 September 2026: a clear day over the whole tile (cloud 0.006 %)
      image: 'S2B_34SGH_20260911_0',
    },
    {
      title: { de: 'Die Pnyx', en: 'The Pnyx' },
      figure: { de: '6000', en: '6,000' },
      headline: {
        de: 'So viele Bürger mussten bei manchen Abstimmungen mindestens dabei sein. Auf der Pnyx war Platz für sie.',
        en: 'At least that many citizens had to vote for some decisions to count. The Pnyx had room for them.',
      },
      op: 'begründen',
      task: {
        de: 'Die Volksversammlung tagte auf der Pnyx, einem Hügel westlich der Akropolis. Setze die Nadel darauf und prüfe. Begründe dann, warum ein Hang gut für Tausende Zuhörer ist.',
        en: 'The people’s assembly met on the Pnyx, a hill west of the Acropolis. Put the pin on it and check. Then give reasons why a hillside suits thousands of listeners.',
      },
      board: { de: '3. Pnyx: Hier stimmten die Bürger selbst ab – jeder durfte reden.', en: '3. Pnyx: here the citizens voted themselves – any of them could speak.' },
      expect: {
        de: 'Nadel auf der Pnyx. Am Hang stehen die Zuhörer gestaffelt hintereinander: Alle sehen und hören den Redner über die Köpfe der Vorderen hinweg, wie im Theater, und Tausende haben Platz. Quelle: M. H. Hansen, How Many Athenians Attended the Ecclesia?, GRBS 17 (1976) (6000 für manche Beschlüsse, Platz auf der Pnyx).',
        en: 'Pin on the Pnyx. On a slope the listeners stand in rows one behind the other: everyone sees and hears the speaker over the heads in front, as in a theatre, and there is room for thousands. Source: M. H. Hansen, How Many Athenians Attended the Ecclesia?, GRBS 17 (1976) (6,000 for some decisions, room on the Pnyx).',
      },
      // the hills between the Acropolis and the Pnyx, from the north: the class finds the Pnyx itself,
      // the satellite picture showing the green hills against the grey city
      camera: { at: S.areopagus, azimuth: 180, tilt: 50, zoom: 0.45 },
      check: { at: S.pnyx, radius: 200 },
      image: 'S2B_34SGH_20260911_0',
    },
    {
      title: { de: 'Der Kerameikos', en: 'The Kerameikos' },
      figure: { de: '487 v. Chr.', en: '487 BC' },
      headline: {
        de: 'Zum ersten Mal schicken die Athener einen Mann durch ein Scherbengericht für zehn Jahre fort.',
        en: 'For the first time, the Athenians send a man away for ten years by ostracism.',
      },
      op: 'erläutern',
      task: {
        de: 'Im Töpferviertel Kerameikos fanden Archäologen rund 9000 Tonscherben mit Namen darauf. Erläutere, wie ein Scherbengericht ablief und wovor es Athen schützen sollte.',
        en: 'In the potters’ quarter, the Kerameikos, archaeologists found about 9,000 potsherds with names on them. Explain, with examples, how an ostracism worked and what it was meant to protect Athens from.',
      },
      board: { de: '4. Scherbengericht: Wer zu mächtig wird, muss für zehn Jahre fort.', en: '4. Ostracism: anyone who grows too powerful must leave for ten years.' },
      expect: {
        de: 'Jeder Bürger ritzte einen Namen in eine Scherbe (Ostrakon). Waren es mindestens 6000 Stimmen, musste der Mann mit den meisten zehn Jahre fort, behielt aber sein Vermögen. Schutz vor einem neuen Tyrannen. Viele Scherben nennen Themistokles (um 471 v. Chr. verbannt). Quellen: Aristoteles, Der Staat der Athener 22; Plutarch, Aristeides 7; Ausgrabung des Deutschen Archäologischen Instituts im Kerameikos.',
        en: 'Every citizen scratched a name on a potsherd (ostrakon). If at least 6,000 votes were cast, the man named most had to leave for ten years, but kept his property. Protection against a new tyrant. Many sherds name Themistocles (ostracised about 471 BC). Sources: Aristotle, The Constitution of the Athenians 22; Plutarch, Aristides 7; the German Archaeological Institute’s Kerameikos excavation.',
      },
      // from the west: the Kerameikos in front, the city running east behind it to the Acropolis
      // (from the north or the east the view would end at the square's edge, 220 m west of it)
      camera: { at: S.kerameikosEast, azimuth: 270, tilt: 45, zoom: 0.4 },
      pin: S.kerameikos,
      focus: { at: S.kerameikos, radius: 250 },
    },
    {
      title: { de: 'Die Akropolis', en: 'The Acropolis' },
      figure: { de: '480 v. Chr.', en: '480 BC' },
      headline: { de: 'Die Perser erobern Athen und zerstören die Tempel auf der Akropolis.', en: 'The Persians take Athens and destroy the temples on the Acropolis.' },
      op: 'erklären',
      task: {
        de: 'Die Höhen sind doppelt so hoch gezeigt. Die Perser kletterten an einer steilen Stelle hinauf, wo niemand Wache hielt. Erkläre mit dem Modell, warum die Athener nur eine Seite bewachten.',
        en: 'Heights are shown twice as tall. The Persians climbed up at a steep spot where no one stood guard. Use the model to explain why the Athenians guarded only one side.',
      },
      board: {
        de: '5. Akropolis: steiler Burgberg, Heiligtum der Göttin Athena. 480 v. Chr. zerstört, ab 447 v. Chr. der Parthenon.',
        en: '5. Acropolis: a steep citadel rock, sanctuary of the goddess Athena. Destroyed in 480 BC; the Parthenon from 447 BC.',
      },
      expect: {
        de: 'Der Felsen fällt im Norden, Osten und Süden steil ab (enge Höhenlinien); nur von Westen führt ein bequemer Weg hinauf, dort steht das Tor. Über die steilen Seiten erwartete niemand einen Angriff – genau dort kamen die Perser hinauf. Quellen: Herodot, Historien 8,52–53; Bauabrechnungen des Parthenon (ab 447 v. Chr.).',
        en: 'The rock drops steeply to the north, east and south (contour lines close together); only from the west does an easy path lead up, where the gateway stands. No one expected an attack up the steep sides – which is just where the Persians climbed. Sources: Herodotus, Histories 8.52–53; the Parthenon’s building accounts (from 447 BC).',
      },
      camera: { at: S.acropolis, azimuth: 210, tilt: 55, zoom: 0.25 },
      pin: S.acropolis,
      focus: { at: S.acropolis, radius: 250 },
      exaggeration: 2,
      contours: true,
    },
    {
      title: { de: 'Das Theater', en: 'The theatre' },
      op: 'vergleichen',
      task: {
        de: 'Im Theater des Dionysos sahen die Bürger Tragödien und Komödien – manche verspotteten Politiker. Vergleiche das Theater mit der Pnyx: Was ist gleich, was ist anders?',
        en: 'In the Theatre of Dionysus the citizens watched tragedies and comedies – some of which mocked politicians. Compare the theatre with the Pnyx: what is the same, and what is different?',
      },
      board: { de: '6. Theater: Tausende Bürger am Hang, wie auf der Pnyx – hier für Feste und Theaterstücke.', en: '6. Theatre: thousands of citizens on a hillside, as on the Pnyx – here for festivals and plays.' },
      expect: {
        de: 'Gleich: Beide liegen an einem Hang, die Plätze steigen an, Tausende sehen und hören. Anders: Auf der Pnyx berieten und entschieden die Bürger, im Theater sahen sie Stücke zu Ehren des Gottes Dionysos. Ein begründetes Urteil, z. B.: Auch das Theater gehörte zur Demokratie, denn dort wurde öffentlich über Politiker gelacht. Quelle: Aristophanes, Die Ritter (424 v. Chr., gegen den Politiker Kleon).',
        en: 'The same: both lie on a hillside, the seats rise, thousands see and hear. Different: on the Pnyx the citizens debated and decided, in the theatre they watched plays in honour of the god Dionysus. A reasoned judgement, e.g.: the theatre was part of democracy too, as people laughed at politicians there in public. Source: Aristophanes, The Knights (424 BC, against the politician Cleon).',
      },
      // from the south: the theatre on the Acropolis's slope, and the Pnyx on its hill to the west
      camera: { at: S.slopes, azimuth: 0, tilt: 50, zoom: 0.5 },
      pin: S.theatre,
      focus: { at: S.theatre, radius: 150 },
    },
    {
      title: { de: 'Damals und heute', en: 'Then and now' },
      figure: { de: '300', en: '300' },
      headline: {
        de: 'So viele Sitze hat das griechische Parlament heute. Gewählt wird es von den Bürgerinnen und Bürgern.',
        en: 'That is how many seats Greece’s parliament has today. It is elected by the citizens, women and men alike.',
      },
      op: 'beurteilen',
      task: {
        de: 'Mitbestimmen durften in Athen nur erwachsene Männer mit athenischen Eltern. Beurteile im Heft: War Athen eine Demokratie, wie wir sie heute verstehen? Begründe mit zwei Beispielen aus den Stationen.',
        en: 'In Athens only adult men with Athenian parents had a say. Judge in your exercise book: was Athens a democracy as we understand it today? Give two examples from the stops as reasons.',
      },
      board: {
        de: '7. Damals: Die Bürger entschieden selbst – aber nur Männer. Heute: Bürgerinnen und Bürger wählen Abgeordnete.',
        en: '7. Then: the citizens decided themselves – but only men. Today: women and men elect representatives.',
      },
      expect: {
        de: 'Wie heute: Das Volk bestimmt, Ämter auf Zeit, jeder darf reden, Schutz vor Alleinherrschaft. Anders: Frauen, Fremde und Sklaven durften nicht mitbestimmen; die Bürger stimmten selbst ab, statt Abgeordnete zu wählen. Ein begründetes Urteil, z. B.: eine Demokratie, aber nur für einen kleinen Teil der Menschen. Quellen: Aristoteles, Der Staat der Athener 26,4 (Bürgerrecht, 451/450 v. Chr.); hellenicparliament.gr (300 Sitze).',
        en: 'As today: the people decide, offices for a set time, anyone may speak, protection against one-man rule. Different: women, foreigners and slaves had no say; the citizens voted themselves instead of electing representatives. A reasoned judgement, e.g.: a democracy, but only for a small part of the people. Sources: Aristotle, The Constitution of the Athenians 26.4 (citizenship, 451/450 BC); hellenicparliament.gr (300 seats).',
      },
      // from the south: the Acropolis on the left, today's parliament on the right
      camera: { at: S.between, azimuth: 0, tilt: 50, zoom: 0.5 },
      pin: S.parliament,
      focus: { at: S.parliament, radius: 250 },
    },
  ],
};

// ------------------------------------------------------------------ the philosophers of Athens

/**
 * The philosophers' places. The Academy and the Lyceum are the archaeological sites (a park, and a
 * dig next to the Byzantine Museum), the Metroon stood on the west side of the Agora. Where Epicurus'
 * Garden lay is not known: Cicero (De finibus V 1,3) passes it on the road from the Dipylon gate to
 * the Academy, so its stop stands on that line, a quarter of the way out, and says so.
 */
export const PHILOSOPHER_SITES = {
  acropolis: ATHENS_SITES.acropolis,
  agora: ATHENS_SITES.agora,
  /** the Metroon, the city's archive on the west side of the Agora: where Diogenes had his jar */
  metroon: { lat: 37.97521, lon: 23.72208 },
  /** Plato's Academy, about 1.5 km outside the Dipylon gate */
  academy: { lat: 37.9925, lon: 23.7081 },
  /** Aristotle's Lyceum, outside the city to the east */
  lyceum: { lat: 37.97402, lon: 23.74334 },
  /** the Dipylon, the city's main gate, in the Kerameikos */
  dipylon: ATHENS_SITES.kerameikos,
  /** on the road from the Dipylon to the Academy: somewhere along it lay Epicurus' Garden */
  garden: { lat: 37.98187, lon: 23.71598 },
  /** the middle of the square all the places share */
  middle: { lat: 37.982, lon: 23.726 },
} as const satisfies Record<string, Site>;

const P = PHILOSOPHER_SITES;

/**
 * A point `m` metres beyond a site as the camera sees it when it looks from `azimuth`: aimed there,
 * the camera shows the site below the middle of the view, with room above it for the bubbles of the
 * figures that stand on it.
 */
export function beyond(site: Site, azimuth: number, m: number): Site {
  const a = (azimuth * Math.PI) / 180;
  const p = makeProjector(site).toLngLat(-Math.sin(a) * m, Math.cos(a) * m);
  return { lat: Math.round(p.lat * 1e5) / 1e5, lon: Math.round(p.lon * 1e5) / 1e5 };
}

const PHILOSOPHERS: ExampleLesson = {
  id: 'philosophers',
  subject: 'eth',
  title: { de: 'Was ist ein gutes Leben? Philosophen in Athen', en: 'What is a good life? Philosophers in Athens' },
  summary: {
    de: 'Fünf Denker aus Athen, als Comic: Sokrates fragt nach, Platon erzählt von der Höhle, Diogenes braucht fast nichts, Aristoteles sucht die Mitte, Epikur lädt in seinen Garten. Sieben Stationen auf leerer Bühne, ohne 3D-Modell; am Ende ein eigenes Urteil im Heft.',
    en: 'Five thinkers of Athens, as a comic: Socrates keeps asking, Plato tells of the cave, Diogenes needs next to nothing, Aristotle looks for the middle, Epicurus invites into his garden. Seven stops on an empty stage, without the 3D model, ending with a judgement of one’s own in the exercise book.',
  },
  basis: {
    de: 'Ethik, Gymnasium 5/6: Baden-Württemberg, 3.0.2.1 „Glückliches und gutes Leben“; Bayern, Ethik 5, Lernbereich 1 „Wahrnehmung und Bedürfnisse“. Operatoren nach den Prüfungsanforderungen der KMK für Ethik. Die Sprechblasen erzählen frei nach; jede Station nennt ihre Quellen.',
    en: 'Ethics, ages 10–12, as two German states’ curricula set it: a happy and good life; perception and needs. The speech bubbles retell freely; every stop names its sources.',
  },
  center: P.middle,
  size: 4000,
  // the scenes are the lesson: the model of today's city adds nothing to them. Each stop keeps its place (below) for the builder
  shows: 'stage',
  stops: [
    {
      title: { de: 'Die Stadt der Eule', en: 'The city of the owl' },
      figure: { de: '2400 Jahre', en: '2,400 years' },
      headline: {
        de: 'So alt sind die Fragen, um die es heute geht. Gestellt wurden sie hier: in Athen.',
        en: 'That is how old today’s questions are. They were asked here: in Athens.',
      },
      talk: {
        de: [
          'Eule: Schuhu! Ich bin die Eule der Göttin Athene. Mich findet ihr sogar auf den Münzen dieser Stadt.',
          'Eule: Hier lebten vor rund 2400 Jahren Menschen, die Fragen mehr liebten als fertige Antworten.',
          'Eule: Man nannte sie Philosophen. Das heißt: Freunde der Weisheit.',
          'Eule: Eine ihrer größten Fragen war: Was ist ein gutes Leben?',
          'Eule: Fünf von ihnen besuchen wir. Kommt mit – ich fliege voraus!',
        ].join('\n'),
        en: [
          'Owl: Hoo-hoo! I am the owl of the goddess Athena. You can even find me on this city’s coins.',
          'Owl: Some 2,400 years ago, people lived here who loved questions more than ready-made answers.',
          'Owl: They were called philosophers. That means: friends of wisdom.',
          'Owl: One of their biggest questions was: what is a good life?',
          'Owl: We will visit five of them. Come along – I’ll fly ahead!',
        ].join('\n'),
      },
      op: 'benennen',
      task: {
        de: 'Bevor wir losfliegen: Benennt, was für euch zu einem guten Leben gehört. Sammelt alles an der Tafel – am Ende brauchen wir die Liste wieder.',
        en: 'Before we fly off: state what belongs to a good life for you. Collect everything on the board – we will need the list again at the end.',
      },
      board: { de: 'Philosophie = Liebe zur Weisheit. Die Frage: Was ist ein gutes Leben?', en: 'Philosophy = love of wisdom. The question: what is a good life?' },
      expect: {
        de: 'Offene Sammlung, noch ohne Wertung: z. B. Familie, Freunde, Gesundheit, Spaß, Geld, ein Haustier, Frieden. Die Liste stehen lassen: Station 7 greift sie auf. Philosophie: griechisch philosophía, „Liebe zur Weisheit“. Die Eule, ein Steinkauz, war das Tier der Göttin Athene. Quelle: Athens Silbermünzen zeigen sie seit etwa 510 v. Chr.; man nannte die Münzen „Eulen“. Lehrplan: BW Ethik 5/6, 3.0.2.1 (1).',
        en: 'An open collection, not yet judged: e.g. family, friends, health, fun, money, a pet, peace. Leave the list up: stop 7 comes back to it. Philosophy: Greek philosophía, “love of wisdom”. The owl, a little owl, was the bird of the goddess Athena. Source: Athens’ silver coins show it from about 510 BC; the coins were called “owls”.',
      },
      // from the south, the whole city: the owl sits on Athena's rock
      camera: { at: P.middle, azimuth: 0, tilt: 40, zoom: 1 },
      pin: P.acropolis,
    },
    {
      title: { de: 'Sokrates fragt nach', en: 'Socrates keeps asking' },
      figure: { de: 'um 420 v. Chr.', en: 'c. 420 BC' },
      headline: {
        de: 'Auf dem Marktplatz, der Agora, verwickelt ein Mann jeden ins Gespräch. Er heißt Sokrates.',
        en: 'In the market place, the Agora, one man draws everyone into conversation. His name is Socrates.',
      },
      talk: {
        de: [
          'Sokrates: Laches, du bist Feldherr. Sag mir: Was ist Mut?',
          'Laches: Das ist leicht! Mutig ist, wer in der Schlacht auf seinem Platz bleibt und nicht wegläuft.',
          'Sokrates: Und die Skythen? Von ihnen heißt es, sie kämpfen sogar im Zurückweichen.',
          'Laches: (Hm. Daran habe ich nicht gedacht …)',
          'Sokrates: Und wer im Sturm auf dem Meer tapfer bleibt? Oder in einer Krankheit?',
          'Laches: Ich dachte, ich wüsste, was Mut ist. Jetzt kann ich es nicht mehr sagen.',
          'Sokrates: Ich weiß es auch nicht. Aber jetzt wissen wir beide, dass wir es nicht wissen!',
          'Sokrates: Ein Leben, in dem man nichts prüft und nichts fragt, wäre für mich kein gutes Leben.',
        ].join('\n'),
        en: [
          'Socrates: Laches, you are a general. Tell me: what is courage?',
          'Laches: That is easy! A man is brave if he stays at his post in battle and does not run away.',
          'Socrates: And the Scythians? They are said to fight even as they fall back.',
          'Laches: (Hm. I had not thought of that …)',
          'Socrates: And someone who stays brave in a storm at sea? Or in an illness?',
          'Laches: I thought I knew what courage is. Now I cannot say it any more.',
          'Socrates: I do not know either. But now we both know that we do not know!',
          'Socrates: A life in which you examine nothing and ask nothing would be no good life for me.',
        ].join('\n'),
      },
      op: 'erklären',
      task: {
        de: 'Laches ist Feldherr – und kann doch nicht sagen, was Mut ist. Erklärt, warum Sokrates mit seiner ersten Antwort nicht zufrieden ist.',
        en: 'Laches is a general – and still cannot say what courage is. Explain why Socrates is not satisfied with his first answer.',
      },
      board: { de: 'um 420 v. Chr. · Sokrates: nachfragen, bis man merkt, was man noch nicht weiß', en: 'c. 420 BC · Socrates: keep asking until you notice what you do not know yet' },
      expect: {
        de: 'Laches nennt nur ein Beispiel (standhalten in der Schlacht). Sokrates sucht, was für jeden Fall von Mut gilt: Ein Gegenbeispiel genügt (Skythen, Seefahrt, Krankheit), und die Antwort passt nicht mehr. Das Gespräch endet ohne Ergebnis. Quellen: Platon, Laches 190e–191e, 194a–b; Apologie 21d, 38a (das ungeprüfte Leben), 17c (Sokrates redet auf der Agora). Der Laches selbst nennt keinen Ort; Laches fiel 418 v. Chr.',
        en: 'Laches gives only one example (standing firm in battle). Socrates looks for what holds in every case of courage: one counter-example is enough (the Scythians, the sea, illness), and the answer no longer fits. The conversation ends without a result. Sources: Plato, Laches 190e–191e, 194a–b; Apology 21d, 38a (the unexamined life), 17c (Socrates talks in the Agora). The Laches itself names no place; Laches fell in 418 BC.',
      },
      // from the north-west: the Agora in front, the Acropolis behind it
      camera: { at: beyond(P.agora, 315, 170), azimuth: 315, tilt: 60, zoom: 0.24 },
      pin: P.agora,
      focus: { at: P.agora, radius: 250 },
    },
    {
      title: { de: 'Platons Höhle', en: 'Plato’s cave' },
      figure: { de: 'um 387 v. Chr.', en: 'c. 387 BC' },
      headline: {
        de: 'Platon, ein Schüler des Sokrates, gründet vor den Mauern der Stadt eine Schule: die Akademie.',
        en: 'Plato, a pupil of Socrates, founds a school outside the city walls: the Academy.',
      },
      talk: {
        de: [
          'Platon: [[cave-shadows]] Stellt euch Menschen vor, die seit ihrer Kindheit gefesselt in einer Höhle sitzen. Sie sehen nur Schatten an der Wand.',
          'Eule: Und sie halten die Schatten für die ganze Welt?',
          'Platon: Ja. Sie kennen ja nichts anderes.',
          'Platon: [[cave-turn]] Einer wird losgebunden und dreht sich um. Das Feuer blendet ihn. Jetzt sieht er, woher die Schatten kommen.',
          'Platon: [[cave-sun]] Dann steigt er hinaus. Erst schmerzen die Augen, dann sieht er die Dinge selbst – und die Sonne.',
          'Eule: Und wenn er zurückgeht und es den anderen erzählt?',
          'Platon: Sie lachen ihn aus. Ihre Schatten wollen sie behalten.',
          'Eule: (Schuhu … Was sind wohl unsere Schatten?)',
        ].join('\n'),
        en: [
          'Plato: [[cave-shadows]] Imagine people who have sat chained in a cave since childhood. All they see are shadows on the wall.',
          'Owl: And they take the shadows for the whole world?',
          'Plato: Yes. They know nothing else.',
          'Plato: [[cave-turn]] One of them is untied and turns round. The fire dazzles him. Now he sees where the shadows come from.',
          'Plato: [[cave-sun]] Then he climbs out. At first his eyes hurt, then he sees the things themselves – and the sun.',
          'Owl: And if he goes back and tells the others?',
          'Plato: They laugh at him. They want to keep their shadows.',
          'Owl: (Hoo … I wonder what our shadows are?)',
        ].join('\n'),
      },
      op: 'erläutern',
      task: {
        de: 'Platon meint mit der Höhle auch uns. Erläutert an einem Beispiel von heute, was „Schatten an der Wand“ sein können – und was es hieße, sich umzudrehen.',
        en: 'With his cave Plato also means us. Using an example from today, explain what “shadows on the wall” can be – and what it would mean to turn round.',
      },
      board: { de: 'um 387 v. Chr. · Platon: Was wir sehen, ist nicht immer die ganze Wahrheit – umdrehen und prüfen', en: 'c. 387 BC · Plato: what we see is not always the whole truth – turn round and check' },
      expect: {
        de: 'Schatten: Bilder, die wir für die Wirklichkeit halten, z. B. bearbeitete Fotos, Werbung, Gerüchte, Vorurteile. Umdrehen: nachfragen, selbst nachsehen, andere Sichtweisen prüfen – unbequem, und nicht alle danken es einem. Quelle: Platon, Der Staat 514a–517a (dort erzählt es Sokrates dem Glaukon). Die Akademie entstand um 387 v. Chr. im Hain des Akademos; das Gelände ist heute ein Park. Lehrplan: Bayern Ethik 5, Lernbereich 1 (Täuschung, Vorurteil).',
        en: 'Shadows: pictures we take for reality, e.g. edited photos, advertising, rumours, prejudices. Turning round: asking, looking for oneself, testing other views – uncomfortable, and not everyone thanks you for it. Source: Plato, Republic 514a–517a (there Socrates tells it to Glaucon). The Academy began about 387 BC in the grove of Akademos; the grounds are a park today.',
      },
      // from the north-west, from outside: the Academy in front, the city and its rock far behind
      camera: { at: beyond(P.academy, 315, 220), azimuth: 315, tilt: 60, zoom: 0.3 },
      pin: P.academy,
      focus: { at: P.academy, radius: 250 },
    },
    {
      title: { de: 'Diogenes im Fass', en: 'Diogenes in his jar' },
      figure: { de: 'um 350 v. Chr.', en: 'c. 350 BC' },
      headline: {
        de: 'Am Rand der Agora wohnt ein Mann in einem großen Vorratsgefäß aus Ton. Die Leute nennen ihn „den Hund“.',
        en: 'At the edge of the Agora a man lives in a big clay storage jar. People call him “the Dog”.',
      },
      talk: {
        de: [
          'Am Rand des Marktes, beim Metroon, wohnt Diogenes in einem großen Tonfass.',
          'Eule: Diogenes, du wohnst ja in einem Fass!',
          'Diogenes: Na und? Es hält den Regen ab. Mehr muss ein Haus nicht können.',
          'Ein Kind kommt vorbei und trinkt Wasser aus der hohlen Hand.',
          'Diogenes: (Sieh an! Wozu trage ich dann einen Becher mit mir herum?)',
          'Diogenes: Dieses Kind lebt einfacher als ich! Weg mit dem Becher!',
          'Eule: Fehlt dir denn gar nichts?',
          'Diogenes: Wer wenig braucht, dem kann man wenig wegnehmen. Das nenne ich frei!',
        ].join('\n'),
        en: [
          'At the edge of the market, by the Metroon, Diogenes lives in a big clay jar.',
          'Owl: Diogenes, you live in a jar!',
          'Diogenes: So what? It keeps the rain off. A house need do no more.',
          'A child comes by and drinks water from its cupped hand.',
          'Diogenes: (Look at that! Why do I carry a cup around, then?)',
          'Diogenes: This child lives more simply than I do! Away with the cup!',
          'Owl: Is there nothing you miss?',
          'Diogenes: Whoever needs little can have little taken away. That is what I call free!',
        ].join('\n'),
      },
      op: 'herausarbeiten',
      task: {
        de: 'Arbeitet aus der Szene heraus: Was gehört für Diogenes zu einem guten Leben – und was ausdrücklich nicht? Würdet ihr mit ihm tauschen?',
        en: 'Work out from the scene: what belongs to a good life for Diogenes – and what expressly does not? Would you swap with him?',
      },
      board: { de: 'um 350 v. Chr. · Diogenes: Wer wenig braucht, ist frei', en: 'c. 350 BC · Diogenes: whoever needs little is free' },
      expect: {
        de: 'Dazu gehört: unabhängig sein, mit dem auskommen, was man wirklich braucht. Nicht dazu: Besitz, Bequemlichkeit, die Meinung der Leute. Tauschen: offen – Freiheit ja, aber ohne Zuhause und Besitz? Quellen: Diogenes Laertios VI 23 (das Fass, ein Pithos, im Metroon), VI 37 (das Kind und der Becher), VI 60 („Hund“). Wann genau er in Athen lebte, ist nicht überliefert (gest. 323 v. Chr.); was er hier sagt, ist frei nacherzählt. Lehrplan: Bayern Ethik 5, Lernbereich 1 (Bedürfnisse).',
        en: 'It includes: being independent, making do with what one really needs. It does not: possessions, comfort, what people think. Swapping: open – freedom, yes, but with no home and no belongings? Sources: Diogenes Laertius VI 23 (the jar, a pithos, in the Metroon), VI 37 (the child and the cup), VI 60 (“the Dog”). When exactly he lived in Athens is not recorded (he died in 323 BC); what he says here is retold freely.',
      },
      // from the east, across the square of the Agora to its west side
      camera: { at: beyond(P.metroon, 90, 110), azimuth: 90, tilt: 62, zoom: 0.15 },
      pin: P.metroon,
      focus: { at: P.metroon, radius: 100 },
    },
    {
      title: { de: 'Aristoteles sucht die Mitte', en: 'Aristotle looks for the middle' },
      figure: { de: '335 v. Chr.', en: '335 BC' },
      headline: {
        de: 'Aristoteles, zwanzig Jahre lang Platons Schüler, gründet seine eigene Schule: das Lykeion, im Osten vor der Stadt.',
        en: 'Aristotle, Plato’s pupil for twenty years, founds a school of his own: the Lyceum, east of the city.',
      },
      talk: {
        de: [
          'Im Lykeion. Aristoteles, so erzählt man, unterrichtet im Gehen.',
          'Aristoteles: Erinnert ihr euch an die Frage nach dem Mut? Ich habe einen Vorschlag.',
          'Aristoteles: [[balance]] Wer vor allem wegläuft, ist feige. Wer sich in jede Gefahr stürzt, ist tollkühn. Mut liegt dazwischen.',
          'Eule: Gilt das nur für den Mut?',
          'Aristoteles: Nein. Wer nie teilt, ist geizig. Wer alles weggibt, ist verschwenderisch. Großzügig ist, wer die Mitte trifft.',
          'Eule: Und wo genau ist die Mitte?',
          'Aristoteles: Nicht für jeden an derselben Stelle. Man muss sie üben, wie ein Instrument.',
          'Aristoteles: Ein gutes Leben heißt für mich: durch Üben ein guter Mensch werden – und Freunde haben.',
        ].join('\n'),
        en: [
          'At the Lyceum. Aristotle, so the story goes, teaches while walking.',
          'Aristotle: Do you remember the question about courage? I have a suggestion.',
          'Aristotle: [[balance]] Whoever runs from everything is a coward. Whoever rushes into every danger is reckless. Courage lies in between.',
          'Owl: Does that hold only for courage?',
          'Aristotle: No. Whoever never shares is stingy. Whoever gives everything away is wasteful. Generous is the one who hits the middle.',
          'Owl: And where exactly is the middle?',
          'Aristotle: Not in the same place for everyone. You have to practise it, like an instrument.',
          'Aristotle: A good life, for me, means: becoming a good person by practice – and having friends.',
        ].join('\n'),
      },
      op: 'einordnen',
      task: {
        de: 'Ordnet ein wie Aristoteles: Was wäre zu wenig, was zu viel und was die Mitte – beim Lernen, beim Streiten, beim Reden über sich selbst?',
        en: 'Sort as Aristotle does: what would be too little, what too much and what the middle – in studying, in arguing, in talking about oneself?',
      },
      board: { de: '335 v. Chr. · Aristoteles: das rechte Maß – die Mitte zwischen zu wenig und zu viel, durch Üben', en: '335 BC · Aristotle: the right measure – the middle between too little and too much, by practice' },
      expect: {
        de: 'Z. B. Lernen: faul – fleißig – verbissen. Streiten: alles schlucken – ruhig widersprechen – wütend losgehen. Über sich reden: sich kleinmachen – ehrlich sein – angeben. Die Mitte ist kein Durchschnitt, sondern das Richtige in der Lage, und nicht für alle gleich. Quellen: Aristoteles, Nikomachische Ethik II 1 (Üben), II 6 (die Mitte „für uns“), II 7 (Mut, Großzügigkeit, Zorn, Wahrhaftigkeit), VIII 1 (Freunde); Diogenes Laertios V 2 (im Gehen).',
        en: 'E.g. studying: lazy – hard-working – grimly overdoing it. Arguing: swallowing everything – calmly disagreeing – flying into a rage. Talking about oneself: running oneself down – being honest – boasting. The middle is no average but what is right in the situation, and not the same for everyone. Sources: Aristotle, Nicomachean Ethics II 1 (practice), II 6 (the mean “relative to us”), II 7 (courage, generosity, anger, truthfulness), VIII 1 (friends); Diogenes Laertius V 2 (walking).',
      },
      // from the east, from outside: the Lyceum in front, the city and its rock behind
      camera: { at: beyond(P.lyceum, 90, 220), azimuth: 90, tilt: 60, zoom: 0.3 },
      pin: P.lyceum,
      focus: { at: P.lyceum, radius: 100 },
    },
    {
      title: { de: 'Epikurs Garten', en: 'Epicurus’ Garden' },
      figure: { de: '306 v. Chr.', en: '306 BC' },
      headline: {
        de: 'Epikur kauft einen Garten vor dem Stadttor. Seine Schule heißt einfach so: der Garten.',
        en: 'Epicurus buys a garden outside the city gate. His school is simply called that: the Garden.',
      },
      talk: {
        de: [
          'Ein Garten an der Straße zur Akademie. Zu Epikurs Schule gehören auch Frauen – und ein Sklave namens Mys.',
          'Eule: Epikur, man sagt, bei dir drehe sich alles ums Vergnügen!',
          'Epikur: Stimmt: Freude ist das Ziel. Aber nicht die Freude am Immer-mehr.',
          'Epikur: Wer Hunger hat, dem schmecken Brot und Wasser wie ein Festessen.',
          'Epikur: Schickt mir ein Töpfchen Käse – dann kann ich schlemmen, wann ich will!',
          'Eule: Und was ist das Wichtigste?',
          'Epikur: Freunde! Von allem, was ein Leben glücklich macht, ist Freundschaft das Größte.',
          'Epikur: Keine Schmerzen im Körper, keine Angst im Herzen: Mehr brauche ich nicht.',
        ].join('\n'),
        en: [
          'A garden on the road to the Academy. Women belong to Epicurus’ school too – and a slave named Mys.',
          'Owl: Epicurus, they say with you it is all about pleasure!',
          'Epicurus: True: joy is the goal. But not the joy of always wanting more.',
          'Epicurus: To someone who is hungry, bread and water taste like a feast.',
          'Epicurus: Send me a little pot of cheese – then I can feast whenever I like!',
          'Owl: And what matters most?',
          'Epicurus: Friends! Of all that makes a life happy, friendship is the greatest.',
          'Epicurus: No pain in the body, no fear in the heart: I need no more.',
        ].join('\n'),
      },
      op: 'vergleichen',
      task: {
        de: 'Vergleicht Epikur mit Diogenes: Worin sind sich die beiden einig, und worin unterscheiden sie sich?',
        en: 'Compare Epicurus with Diogenes: on what do the two agree, and where do they differ?',
      },
      board: { de: '306 v. Chr. · Epikur: einfache Freuden, keine Angst – und vor allem Freunde', en: '306 BC · Epicurus: simple joys, no fear – and above all friends' },
      expect: {
        de: 'Einig: Wenig genügt; Luxus und Reichtum machen nicht glücklich. Verschieden: Diogenes will von niemandem abhängen und lebt mitten auf dem Markt; Epikur zieht sich mit Freunden zurück und genießt das Einfache. Quellen: Epikur, Brief an Menoikeus 130–132; Hauptlehrsatz 27; Diogenes Laertios X 11 (Käse). Wo der Garten lag, weiß man nicht genau: an der Straße vom Dipylon-Tor zur Akademie (Cicero, De finibus V 1,3).',
        en: 'Agreed: little is enough; luxury and wealth do not make one happy. Different: Diogenes wants to depend on no one and lives in the middle of the market; Epicurus withdraws with friends and enjoys simple things. Sources: Epicurus, Letter to Menoeceus 130–132; Principal Doctrine 27; Diogenes Laertius X 11 (cheese). Where the Garden lay is not known exactly: on the road from the Dipylon gate to the Academy (Cicero, De finibus V 1,3).',
      },
      // from the south-east, along the road out of the gate towards the Academy
      camera: { at: beyond(P.garden, 135, 200), azimuth: 135, tilt: 58, zoom: 0.28 },
      pin: P.garden,
    },
    {
      title: { de: 'Und ihr?', en: 'And you?' },
      figure: { de: '5 Antworten', en: '5 answers' },
      headline: {
        de: 'Fünf Denker, eine Frage – und bis heute keine Antwort, die alle überzeugt. Jetzt seid ihr dran.',
        en: 'Five thinkers, one question – and to this day no answer that convinces everyone. Now it is your turn.',
      },
      talk: {
        de: [
          'Eule: Fünf Denker, fünf Antworten – und ihre Orte liegen nur einen Spaziergang auseinander.',
          'Eule: Sokrates: nachfragen. Platon: die Wahrheit suchen. Diogenes: wenig brauchen.',
          'Eule: Aristoteles: das rechte Maß. Epikur: Freunde und einfache Freuden.',
          'Eule: Wer hat recht? Darüber wird bis heute gestritten.',
          'Eule: Jetzt seid ihr dran. Schuhu!',
        ].join('\n'),
        en: [
          'Owl: Five thinkers, five answers – and their places lie only a walk apart.',
          'Owl: Socrates: keep asking. Plato: look for the truth. Diogenes: need little.',
          'Owl: Aristotle: the right measure. Epicurus: friends and simple joys.',
          'Owl: Who is right? People still argue about it today.',
          'Owl: Now it is your turn. Hoo-hoo!',
        ].join('\n'),
      },
      op: 'beurteilen',
      task: {
        de: 'Beurteilt die fünf Antworten: Welche überzeugt euch am meisten, welche am wenigsten? Entwerft dann euer eigenes Rezept für ein gutes Leben und begründet es im Heft.',
        en: 'Judge the five answers: which convinces you most, which least? Then draft your own recipe for a good life and give your reasons in your exercise book.',
      },
      board: { de: 'Und wir? Unser Rezept für ein gutes Leben – mit Begründung, im Heft', en: 'And we? Our recipe for a good life – with reasons, in the exercise book' },
      expect: {
        de: 'Ein eigenes, begründetes Urteil: Richtig ist, was begründet ist. Gute Antworten greifen mindestens einen der fünf auf, nennen einen Grund und eine Grenze (Diogenes: frei, aber ohne Zuhause; Epikur: Freunde, aber Rückzug; Aristoteles: Wer sagt, wo die Mitte liegt?) und vergleichen mit der Liste von Station 1. Quellen: wie an den Stationen 2 bis 6. Lehrplan: BW Ethik 5/6, 3.0.2.1 (2) und (4): Vorstellungen vergleichen; ein gutes Leben entwerfen und beurteilen.',
        en: 'A judgement of one’s own, with reasons: what is right is what is well argued. Good answers take up at least one of the five, give a reason and a limit (Diogenes: free, but with no home; Epicurus: friends, but withdrawn; Aristotle: who says where the middle lies?) and compare with the list from stop 1. Sources: as at stops 2 to 6.',
      },
      // from the north-west, the way the Academy looks at the city: all five places in one view
      camera: { at: P.middle, azimuth: 315, tilt: 48, zoom: 0.9 },
      pin: P.agora,
    },
  ],
};

export const EXAMPLES: readonly ExampleLesson[] = [ATHENS, PHILOSOPHERS];

export function exampleById(id: string | null | undefined): ExampleLesson | null {
  return EXAMPLES.find((x) => x.id === id) ?? null;
}

/** The URL part that opens an example: `#ex=athens` */
export function readExampleHash(hash: string): string | null {
  const id = new URLSearchParams(hash.replace(/^[#?]/, '')).get('ex');
  return id && exampleById(id) ? id : null;
}

/**
 * The example as a lesson, in German or English. `distance(size)` is how far the camera stands to
 * show a whole square of that size (it depends on the screen).
 */
export function buildExample(example: ExampleLesson, lang: TemplateLang, opts: { distance: (size: number) => number }): Lesson {
  const center = { lat: example.center.lat, lon: example.center.lon };
  const local = makeProjector(center);
  const stops = example.stops.slice(0, MAX_STOPS).map((s) => {
    const [targetE, targetN] = local.toLocal(s.camera.at.lon, s.camera.at.lat);
    const view = encodeState({
      ...DEFAULT_STATE,
      center,
      size: example.size,
      exaggeration: s.exaggeration ?? DEFAULT_STATE.exaggeration,
      contours: !!s.contours,
      style: s.style ?? 'white',
      layers: s.layers ?? DEFAULT_STATE.layers,
      data: 'steep',
      image: s.image ?? null,
      pin: s.pin && !s.check ? { lat: s.pin.lat, lon: s.pin.lon } : null,
      camera: { azimuth: s.camera.azimuth, tilt: s.camera.tilt, distance: Math.round(opts.distance(example.size) * s.camera.zoom), targetE, targetN },
    });
    const stop: Stop = { title: s.title[lang].slice(0, TITLE_MAX), task: s.task[lang].slice(0, TASK_MAX), view, op: s.op };
    if (s.check) stop.check = formatCheck({ kind: 'spot', lat: s.check.at.lat, lon: s.check.at.lon, radius: s.check.radius });
    stop.board = s.board[lang].slice(0, BOARD_MAX);
    stop.expect = s.expect[lang].slice(0, EXPECT_MAX);
    if (s.figure) stop.figure = s.figure[lang].slice(0, FIGURE_MAX);
    if (s.headline) stop.headline = s.headline[lang].slice(0, HEADLINE_MAX);
    if (s.focus) stop.focus = formatFocus({ lat: s.focus.at.lat, lon: s.focus.at.lon, radius: s.focus.radius });
    const talk = s.talk ? cleanTalk(s.talk[lang]) : '';
    if (talk) stop.talk = talk;
    if (example.shows) stop.shows = example.shows;
    return stop;
  });
  return { title: example.title[lang].slice(0, TITLE_MAX), stops, subject: example.subject, lang };
}
