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
import { MAX_STOPS, TASK_MAX, TITLE_MAX, type Lesson } from './lesson';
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
  /** the square the place is measured on, and the stops' size unless they say otherwise */
  size: number;
  requires: Requirement[];
  stops: StopTemplate[];
}

const HOME_TOWN: LessonTemplate = {
  id: 'hometown',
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
      camera: { azimuth: 0, tilt: 30, zoom: 1 },
    },
    {
      title: { de: 'Von oben, wie eine Karte', en: 'From above, like a map' },
      task: {
        de: 'Lege eine Karte deines Ortes daneben. Welche Straßen, Plätze und Gewässer findest du auf beiden? Was zeigt das Modell, was die Karte nicht zeigt?',
        en: 'Put a map of your town next to it. Which streets, squares and rivers can you find on both? What does the model show that the map does not?',
      },
      camera: { azimuth: 0, tilt: 0, zoom: 1 },
    },
    {
      title: { de: 'Höhen und Tiefen', en: 'Ups and downs' },
      task: {
        de: 'Die Höhen sind dreifach überhöht. Setze die Nadel auf den höchsten Punkt und prüfe. Dann: Wo liegen die Höhenlinien eng beieinander, und was bedeutet das?',
        en: 'The heights are shown three times taller. Put the pin on the highest point and check. Then: where are the contour lines close together, and what does that mean?',
      },
      check: 'h',
      exaggeration: 3,
      contours: true,
      camera: { azimuth: 20, tilt: 62, zoom: 0.9 },
    },
    {
      title: { de: 'Steile Wege', en: 'Steep streets' },
      task: {
        de: 'Rot heißt steil. Finde einen steilen und einen flachen Weg ins Zentrum. Für wen ist der Unterschied wichtig: zu Fuß, mit dem Rad, im Bus?',
        en: 'Red means steep. Find a steep and a flat way into the centre. Who notices the difference: on foot, by bike, on the bus?',
      },
      exaggeration: 2,
      data: 'steep',
      camera: { azimuth: 330, tilt: 45, zoom: 0.8 },
    },
    {
      title: { de: 'Wasser und Grün', en: 'Water and green' },
      task: {
        de: 'Nur Gewässer und Grünflächen sind eingeschaltet. Wo fließt Wasser, und warum gerade dort? Vergleiche mit Station 3.',
        en: 'Only water and green areas are switched on. Where does water flow, and why there? Compare with stop 3.',
      },
      exaggeration: 2,
      style: 'grey',
      layers: { roads: false, water: true, green: true },
      camera: { azimuth: 0, tilt: 35, zoom: 1 },
    },
    {
      title: { de: 'Aus dem All gesehen', en: 'Seen from space' },
      task: {
        de: 'Wofür wird das Land genutzt: Wohnen, Gewerbe, Felder, Wald? Zeichne eine Skizze mit drei Gebieten und beschrifte ihre Nutzung. (Kein Bild zu sehen? Schalte im Bereich unten „Satellitenbild“ ein.)',
        en: 'What is the land used for: homes, business, fields, forest? Sketch three areas and label their use. (No picture? Switch on “Satellite image” in the panel.)',
      },
      satellite: true,
      camera: { azimuth: 0, tilt: 10, zoom: 1 },
    },
    {
      title: { de: 'Unser Ort in der Region', en: 'Our town in its region' },
      task: {
        de: 'Ein größerer Ausschnitt. Beschreibe die Lage deines Ortes in drei Sätzen: im Tal oder in der Ebene, an einem Fluss oder an der Küste, und was ringsum liegt.',
        en: 'A larger square. Describe where your town lies in three sentences: in a valley or on a plain, by a river or the coast, and what is around it.',
      },
      size: 4000,
      exaggeration: 2,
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
 * that size (it depends on the screen); `image` is a satellite picture for the stops that want one.
 */
export function adaptTemplate(template: LessonTemplate, center: LngLat, lang: TemplateLang, opts: { distance: (size: number) => number; image?: string | null; place?: string }): Lesson {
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
    return { title: s.title[lang].slice(0, TITLE_MAX), task: s.task[lang].slice(0, TASK_MAX), view, ...(s.check ? { check: s.check } : {}) };
  });
  const title = opts.place ? `${template.title[lang]}: ${opts.place}` : template.title[lang];
  return { title: title.slice(0, TITLE_MAX), stops };
}
