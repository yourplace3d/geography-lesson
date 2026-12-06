/**
 * Ready-made lessons: a lesson whose stops are set up for "your place". A teacher picks one, searches
 * their own place, and the stops are made from it, as a lesson they can change like any other.
 *
 * Each template says what a place needs for it to make sense (enough buildings for a town, enough
 * height difference for a mountain lesson, some sea for a coast lesson). These are measured from the
 * model of the place, and a place that doesn't fit is refused with the reason.
 *
 * Texts are in German and English; the other languages get the English ones.
 */

import type { LngLat } from './geo/projection';
import { BOARD_MAX, EXPECT_MAX, FIGURE_MAX, HEADLINE_MAX, MAX_STOPS, TASK_MAX, TITLE_MAX, type Lesson, type Stop } from './lesson';
import type { Subject } from './operators';
import { DEFAULT_STATE, encodeState, type BuildingStyle, type DataLayerId, type Layers } from './state';

export type TemplateLang = 'de' | 'en';
export type Text = Record<TemplateLang, string>;

export interface StopTemplate {
  title: Text;
  task: Text;
  /** side of the square (m); the template's size if not given */
  size?: number;
  exaggeration?: number;
  contours?: boolean;
  data?: DataLayerId;
  style?: BuildingStyle;
  layers?: Layers;
  /** the latest clear satellite picture under the model, when one can be found */
  satellite?: boolean;
  /** a task the app checks with the pin: the highest or the lowest point of the square */
  check?: 'h' | 'l';
  /** the task's operator (operators.ts), one the subject's list has */
  op?: string;
  /** this stop's part of the board picture */
  board?: Text;
  /** what a good answer contains, for the teacher */
  expect?: Text;
  /** an opening measured on the place: its number becomes the big figure, with this sentence */
  opening?: { measure: 'relief'; headline: Text };
  /** the camera: compass direction it looks from (0 = from the south, north at the top), tilt from straight down, and how far out (1 = the whole square) */
  camera: { azimuth: number; tilt: number; zoom: number };
}

/** What is measured on the model of a place. */
export interface PlaceStats {
  buildings: number;
  minElev: number;
  maxElev: number;
  /** share of the square that is sea, 0 to 1 */
  seaShare: number;
}

export type Measure = 'buildings' | 'relief' | 'sea';

export interface Requirement {
  measure: Measure;
  min?: number;
  max?: number;
}

export interface LessonTemplate {
  id: string;
  title: Text;
  /** one line for the list */
  summary: Text;
  /** where the topic comes from in the curriculum */
  basis: Text;
  /** the subject, which sets the operators' levels */
  subject: Subject;
  /** the square the place is measured on, and the stops' size unless they say otherwise */
  size: number;
  requires: Requirement[];
  stops: StopTemplate[];
}

const HOME_TOWN: LessonTemplate = {
  id: 'hometown',
  subject: 'geo',
  title: { de: 'Unser Ort in 3D', en: 'Our town in 3D' },
  summary: {
    de: 'Lage, Relief, Gewässer und Nutzung des eigenen Ortes: sieben Stationen, von der Karte bis zum Satellitenbild.',
    en: 'Where your town lies, its relief, water and land use: seven stops, from the map view to the satellite image.',
  },
  basis: {
    de: 'Bildungsstandards Geographie (DGfG): Orientierung im Nahraum, Karte und Luftbild, Relief, Gewässer und Raumnutzung.',
    en: 'Geography standards: orientation in the local area, map and aerial view, relief, water and land use.',
  },
  size: 2000,
  requires: [{ measure: 'buildings', min: 40 }],
  stops: [
    {
      title: { de: 'Wo wir sind', en: 'Where we are' },
      task: {
        de: 'Norden ist oben. Was liegt in der Mitte des Ausschnitts? Nenne drei Dinge, die du erkennst, und in welcher Himmelsrichtung sie liegen.',
        en: 'North is at the top. What is in the middle of the square? Name three things you recognise and in which direction from the middle they are.',
      },
      op: 'nennen',
      board: { de: '1. Lage: Norden ist oben. In der Mitte: …', en: '1. Where: north is at the top. In the middle: …' },
      expect: { de: 'Drei Dinge richtig benannt, jeweils mit Himmelsrichtung von der Mitte aus.', en: 'Three things named correctly, each with its direction from the middle.' },
      camera: { azimuth: 0, tilt: 30, zoom: 1 },
    },
    {
      title: { de: 'Von oben, wie eine Karte', en: 'From above, like a map' },
      task: {
        de: 'Lege eine Karte deines Ortes daneben und vergleiche: Welche Straßen, Plätze und Gewässer findest du auf beiden? Was zeigt das Modell, was die Karte nicht zeigt?',
        en: 'Put a map of your town next to it and compare: which streets, squares and rivers can you find on both? What does the model show that the map does not?',
      },
      op: 'vergleichen',
      board: { de: '2. Karte und Modell: beide zeigen Straßen, Plätze, Gewässer. Nur das Modell zeigt Höhen und Gebäude.', en: '2. Map and model: both show streets, squares, water. Only the model shows heights and buildings.' },
      expect: { de: 'Mindestens zwei Dinge auf beiden gefunden. Unterschied: Das Modell zeigt Höhen und Gebäudeformen, die Karte Namen und Zeichen.', en: 'At least two things found on both. Difference: the model shows heights and building shapes, the map names and symbols.' },
      camera: { azimuth: 0, tilt: 0, zoom: 1 },
    },
    {
      title: { de: 'Höhen und Tiefen', en: 'Ups and downs' },
      task: {
        de: 'Die Höhen sind dreifach überhöht. Setze die Nadel auf den höchsten Punkt und prüfe. Erkläre dann: Wo liegen die Höhenlinien eng beieinander, und was bedeutet das?',
        en: 'The heights are shown three times taller. Put the pin on the highest point and check. Then explain: where are the contour lines close together, and what does that mean?',
      },
      check: 'h',
      exaggeration: 3,
      contours: true,
      opening: { measure: 'relief', headline: { de: 'Höhenunterschied im Ausschnitt, vom tiefsten bis zum höchsten Punkt.', en: 'Height difference in the square, from the lowest to the highest point.' } },
      op: 'erklären',
      board: { de: '3. Relief: Höhenlinien eng = steil, weit = flach.', en: '3. Relief: contour lines close together = steep, far apart = flat.' },
      expect: { de: 'Nadel auf dem höchsten Punkt. Eng beieinanderliegende Höhenlinien bedeuten, dass das Gelände dort auf kurzer Strecke stark ansteigt.', en: 'Pin on the highest point. Contour lines close together mean the ground rises a lot over a short distance.' },
      camera: { azimuth: 20, tilt: 62, zoom: 0.9 },
    },
    {
      title: { de: 'Steile Wege', en: 'Steep streets' },
      task: {
        de: 'Rot heißt steil. Finde einen steilen und einen flachen Weg ins Zentrum. Erläutere an Beispielen, für wen der Unterschied wichtig ist: zu Fuß, mit dem Rad, im Bus.',
        en: 'Red means steep. Find a steep and a flat way into the centre. Explain with examples who notices the difference: on foot, by bike, on the bus.',
      },
      exaggeration: 2,
      data: 'steep',
      op: 'erläutern',
      board: { de: '4. Steigung: Steile Wege sind wichtig für Rad, Rollstuhl, Kinderwagen, Bus.', en: '4. Gradient: steep ways matter for bikes, wheelchairs, prams, buses.' },
      expect: { de: 'Ein steiler und ein flacher Weg gezeigt. Folgen für mindestens zwei Gruppen erläutert, mit einem Beispiel.', en: 'One steep and one flat way shown. What it means for at least two groups, with an example.' },
      camera: { azimuth: 330, tilt: 45, zoom: 0.8 },
    },
    {
      title: { de: 'Wasser und Grün', en: 'Water and green' },
      task: {
        de: 'Nur Gewässer und Grünflächen sind eingeschaltet. Erkläre, wo Wasser fließt und warum gerade dort. Nutze die Höhen aus Station 3.',
        en: 'Only water and green areas are switched on. Explain where water flows, and why there. Use the heights from stop 3.',
      },
      exaggeration: 2,
      style: 'grey',
      layers: { roads: false, water: true, green: true },
      op: 'erklären',
      board: { de: '5. Gewässer: Wasser fließt bergab und sammelt sich am tiefsten Ort.', en: '5. Water: it flows downhill and gathers in the lowest places.' },
      expect: { de: 'Gewässer liegen in den tiefsten Teilen; Bezug zu den Höhen aus Station 3.', en: 'Water lies in the lowest parts; linked to the heights from stop 3.' },
      camera: { azimuth: 0, tilt: 35, zoom: 1 },
    },
    {
      title: { de: 'Aus dem All gesehen', en: 'Seen from space' },
      task: {
        de: 'Wofür wird das Land genutzt: Wohnen, Gewerbe, Felder, Wald? Erstelle eine Skizze mit drei Gebieten und beschrifte ihre Nutzung. (Kein Bild zu sehen? Schalte im Bereich unten „Satellitenbild“ ein.)',
        en: 'What is the land used for: homes, business, fields, forest? Draw up a sketch of three areas and label their use. (No picture? Switch on “Satellite image” in the panel.)',
      },
      satellite: true,
      op: 'erstellen',
      board: { de: '6. Nutzung: Wohnen – Gewerbe – Felder – Wald.', en: '6. Land use: homes – business – fields – forest.' },
      expect: { de: 'Skizze mit drei Gebieten, deren Nutzung am Satellitenbild erkennbar und richtig beschriftet ist.', en: 'A sketch of three areas whose use can be seen in the satellite image, correctly labelled.' },
      camera: { azimuth: 0, tilt: 10, zoom: 1 },
    },
    {
      title: { de: 'Unser Ort in der Region', en: 'Our town in its region' },
      task: {
        de: 'Ein größerer Ausschnitt. Beschreibe die Lage deines Ortes: im Tal oder in der Ebene, an einem Fluss oder an der Küste, und was ringsum liegt. Beurteile dann im Heft: Ist das ein günstiger Ort für eine Siedlung? Begründe mit zwei Beobachtungen aus den Stationen.',
        en: 'A larger square. Describe where your town lies: in a valley or on a plain, by a river or the coast, and what is around it. Then judge in your exercise book: is this a good site for a town? Give two observations from the stops as reasons.',
      },
      size: 4000,
      exaggeration: 2,
      op: 'beurteilen',
      board: { de: '7. Lage in der Region: Tal oder Ebene, Fluss oder Küste. Günstig, weil …', en: '7. In its region: valley or plain, river or coast. A good site, because …' },
      expect: { de: 'Lage beschrieben (Relief, Gewässer, Umgebung). Ein Urteil, ob die Lage günstig ist, begründet mit mindestens zwei Beobachtungen aus den Stationen (z. B. Fluss, flaches Land, Schutz durch Höhen).', en: 'Where the town lies, described (relief, water, surroundings). A judgement whether it is a good site, backed by at least two observations from the stops (e.g. a river, flat land, shelter of hills).' },
      camera: { azimuth: 0, tilt: 25, zoom: 1 },
    },
  ],
};

export const TEMPLATES: readonly LessonTemplate[] = [HOME_TOWN];

export function templateById(id: string | null | undefined): LessonTemplate | null {
  return TEMPLATES.find((x) => x.id === id) ?? null;
}

export const templateLang = (lang: string): TemplateLang => (lang === 'de' ? 'de' : 'en');

export function measure(stats: PlaceStats, m: Measure): number {
  if (m === 'buildings') return stats.buildings;
  if (m === 'relief') return Math.max(0, stats.maxElev - stats.minElev);
  return stats.seaShare;
}

/** The requirements a place does not meet (none: it fits). */
export function checkPlace(template: LessonTemplate, stats: PlaceStats): Requirement[] {
  return template.requires.filter((r) => {
    const v = measure(stats, r.measure);
    return (r.min != null && v < r.min) || (r.max != null && v > r.max);
  });
}

/**
 * The lesson for a place. `distance(size)` is how far the camera stands to show a whole square of
 * that size (it depends on the screen); `image` is a satellite picture for the stops that want one;
 * `stats`, measured on the place's model, give the openings their numbers (none without them).
 */
export function adaptTemplate(template: LessonTemplate, center: LngLat, lang: TemplateLang, opts: { distance: (size: number) => number; image?: string | null; place?: string; stats?: PlaceStats }): Lesson {
  const metres = new Intl.NumberFormat(lang === 'de' ? 'de-DE' : 'en-GB', { maximumFractionDigits: 0 });
  const stops = template.stops.slice(0, MAX_STOPS).map((s) => {
    const size = s.size ?? template.size;
    const view = encodeState({
      ...DEFAULT_STATE,
      center,
      size,
      exaggeration: s.exaggeration ?? DEFAULT_STATE.exaggeration,
      contours: !!s.contours,
      style: s.style ?? 'white',
      layers: s.layers ?? DEFAULT_STATE.layers,
      data: s.data ?? 'steep',
      image: s.satellite ? (opts.image ?? null) : null,
      camera: { azimuth: s.camera.azimuth, tilt: s.camera.tilt, distance: Math.round(opts.distance(size) * s.camera.zoom), targetE: 0, targetN: 0 },
    });
    const stop: Stop = { title: s.title[lang].slice(0, TITLE_MAX), task: s.task[lang].slice(0, TASK_MAX), view };
    if (s.check) stop.check = s.check;
    if (s.op) stop.op = s.op;
    if (s.board) stop.board = s.board[lang].slice(0, BOARD_MAX);
    if (s.expect) stop.expect = s.expect[lang].slice(0, EXPECT_MAX);
    if (s.opening && opts.stats) {
      stop.figure = `${metres.format(measure(opts.stats, s.opening.measure))} m`.slice(0, FIGURE_MAX);
      stop.headline = s.opening.headline[lang].slice(0, HEADLINE_MAX);
    }
    return stop;
  });
  const title = opts.place ? `${template.title[lang]}: ${opts.place}` : template.title[lang];
  return { title: title.slice(0, TITLE_MAX), stops, subject: template.subject, lang };
}
