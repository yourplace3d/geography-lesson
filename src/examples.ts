/**
 * Example lessons: a finished lesson about one real place, to show what a lesson can be and how one
 * is built. Unlike a ready-made lesson it doesn't adapt to the teacher's place: Athens is Athens.
 * Only the camera adapts to the screen, as for a ready-made lesson. It opens in the player, as the
 * class would see it; "Change this lesson" puts it in the builder, where every part can be changed.
 *
 * All stops share one square, so the camera flies from site to site instead of loading a new model.
 * Every fact a stop states comes from a source, named at the end of its expected answer (which only
 * the teacher sees), so it can be checked before class.
 *
 * Texts are in German and English; the other languages get the English ones.
 */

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

export const EXAMPLES: readonly ExampleLesson[] = [ATHENS];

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
    return stop;
  });
  return { title: example.title[lang].slice(0, TITLE_MAX), stops, subject: example.subject, lang };
}
