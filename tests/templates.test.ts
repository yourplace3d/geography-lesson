import { describe, expect, it } from 'vitest';
import { BOARD_MAX, cleanLesson, EXPECT_MAX, LINK_COMFORT, levelPath, MAX_STOPS, packLesson, TASK_MAX, TITLE_MAX } from '../src/lesson';
import { levelOf, operatorById } from '../src/operators';
import { decodeState } from '../src/state';
import { adaptTemplate, checkPlace, measure, templateById, templateLang, TEMPLATES } from '../src/templates';

const town = { buildings: 900, minElev: 240, maxElev: 410, seaShare: 0 };
const field = { buildings: 3, minElev: 400, maxElev: 410, seaShare: 0 };
const center = { lat: 48.7765, lon: 9.1772 };

describe('ready-made lessons', () => {
  it('each has texts in German and English that fit a lesson, and stops a lesson can hold', () => {
    for (const tpl of TEMPLATES) {
      expect(tpl.id).toMatch(/^[a-z]{1,20}$/);
      expect(tpl.stops.length).toBeGreaterThan(0);
      expect(tpl.stops.length).toBeLessThanOrEqual(MAX_STOPS);
      for (const s of tpl.stops) {
        for (const l of ['de', 'en'] as const) {
          expect(s.title[l].length).toBeGreaterThan(0);
          expect(s.title[l].length).toBeLessThanOrEqual(TITLE_MAX);
          expect(s.task[l].length).toBeGreaterThan(0);
          expect(s.task[l].length).toBeLessThanOrEqual(TASK_MAX);
          if (s.board) expect(s.board[l].length).toBeLessThanOrEqual(BOARD_MAX);
          if (s.expect) expect(s.expect[l].length).toBeLessThanOrEqual(EXPECT_MAX);
        }
        // an operator from the subject's own list, so it has a level there
        if (s.op) expect(levelOf(operatorById(s.op)!, tpl.subject)).not.toBeNull();
      }
    }
    expect(new Set(TEMPLATES.map((t) => t.id)).size).toBe(TEMPLATES.length);
  });

  it('finds a lesson by its id, and German for German, English for everyone else', () => {
    expect(templateById('hometown')?.stops.length).toBe(7);
    expect(templateById('nope')).toBeNull();
    expect(templateLang('de')).toBe('de');
    expect(templateLang('pt')).toBe('en');
  });

  it('measures a place, and refuses one that doesn’t fit with the requirement it misses', () => {
    const tpl = templateById('hometown')!;
    expect(measure(town, 'relief')).toBe(170);
    expect(checkPlace(tpl, town)).toEqual([]);
    expect(checkPlace(tpl, field)).toEqual([{ measure: 'buildings', min: 40 }]);
    const coast = { ...tpl, requires: [{ measure: 'sea' as const, min: 0.1 }, { measure: 'relief' as const, max: 50 }] };
    expect(checkPlace(coast, { ...town, seaShare: 0.3, maxElev: 260 })).toEqual([]);
    expect(checkPlace(coast, town).map((r) => r.measure)).toEqual(['sea', 'relief']);
  });

  it('makes a lesson for a place: valid stops, each a view of that place as the template sets it up', () => {
    const tpl = templateById('hometown')!;
    const lesson = adaptTemplate(tpl, center, 'de', { distance: (size) => size * 1.5, image: 'S2B_32UNU_20261119_0', place: 'Stuttgart' });
    expect(cleanLesson(lesson)).toEqual(lesson);
    expect(lesson.title).toBe('Unser Ort in 3D: Stuttgart');
    expect(lesson.stops[0].title).toBe('Wo wir sind');
    const views = lesson.stops.map((s) => decodeState(s.view));
    expect(views.every((v) => v.center?.lat === center.lat && v.center?.lon === center.lon)).toBe(true);
    expect(views[0].camera).toEqual({ azimuth: 0, tilt: 30, distance: 3000, targetE: 0, targetN: 0 });
    expect(views[2].contours && views[2].exaggeration === 3).toBe(true);
    expect(views[3].data).toBe('steep');
    expect(views[4].layers).toEqual({ roads: false, water: true, green: true });
    expect(views[5].image).toBe('S2B_32UNU_20261119_0');
    expect(views.filter((v) => v.image)).toHaveLength(1);
    expect(views[6].size).toBe(4000);
    expect(views[6].camera?.distance).toBe(6000);
    expect(lesson.stops.map((s) => s.check ?? '')).toEqual(['', '', 'h', '', '', '', '']);
    expect(views[2].pin).toBeNull();
    // the tasks climb from naming to a written judgement, and the board grows at every stop
    expect(levelPath(lesson)).toEqual([1, 2, 2, 2, 2, 2, 3]);
    // each task names its operator, as German tasks do
    expect(lesson.stops.map((s) => s.task.match(/\b(Nenne|Vergleiche|vergleiche|Erkläre|Erläutere|Erstelle|Beurteile)\b/)?.[1] ?? '')).toEqual(['Nenne', 'vergleiche', 'Erkläre', 'Erläutere', 'Erkläre', 'Erstelle', 'Beurteile']);
    expect(lesson.stops.every((s) => s.board && s.expect)).toBe(true);
    expect(cleanLesson(lesson)).toEqual(lesson);
    expect([lesson.subject, lesson.lang]).toEqual(['geo', 'de']);
  });

  it('makes a lesson link that stays comfortable with tasks, board parts and expected answers at every stop', async () => {
    for (const lang of ['de', 'en'] as const) {
      const lesson = adaptTemplate(templateById('hometown')!, center, lang, { distance: (size) => size * 1.5, image: 'S2B_32UNU_20261119_0', place: 'Stuttgart' });
      const code = await packLesson(lesson);
      expect(code.length, `${lang}: ${code.length} characters`).toBeLessThan(LINK_COMFORT / 2);
    }
  });

  it('opens the relief stop with the height difference measured on the place, in the lesson’s language', () => {
    const de = adaptTemplate(templateById('hometown')!, center, 'de', { distance: () => 2000, stats: { ...town, maxElev: 1450.4 } });
    expect([de.stops[2].figure, de.stops[2].headline]).toEqual(['1.210 m', 'Höhenunterschied im Ausschnitt, vom tiefsten bis zum höchsten Punkt.']);
    const en = adaptTemplate(templateById('hometown')!, center, 'en', { distance: () => 2000, stats: town });
    expect(en.stops[2].figure).toBe('170 m');
    expect(en.stops.filter((s) => s.figure)).toHaveLength(1);
    // without measurements, no opening
    expect(adaptTemplate(templateById('hometown')!, center, 'en', { distance: () => 2000 }).stops.some((s) => s.figure || s.headline)).toBe(false);
  });

  it('makes the satellite stop without a picture when none was found', () => {
    const lesson = adaptTemplate(templateById('hometown')!, center, 'en', { distance: () => 2000, image: null });
    expect(lesson.title).toBe('Our town in 3D');
    expect(lesson.stops.every((s) => !decodeState(s.view).image)).toBe(true);
  });
});
