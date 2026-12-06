import { describe, expect, it } from 'vitest';
import { ATHENS_SITES, buildExample, EXAMPLES, exampleById, readExampleHash } from '../src/examples';
import { BOARD_MAX, cleanLesson, EXPECT_MAX, FIGURE_MAX, HEADLINE_MAX, levelPath, LINK_COMFORT, MAX_STOPS, packLesson, parseCheck, parseFocus, TASK_MAX, TITLE_MAX } from '../src/lesson';
import { levelOf, operatorById } from '../src/operators';
import { makeProjector } from '../src/geo/projection';
import { parseScene, tileForSquare, tileName } from '../src/data/sources/sentinel';
import { decodeState } from '../src/state';

const athens = exampleById('athens')!;
/** a screen on which a whole 2 km square is seen from 3000 m */
const distance = (size: number) => size * 1.5;
const local = makeProjector(athens.center);
const metresFrom = (a: { lat: number; lon: number }, e: number, n: number) => {
  const [ae, an] = local.toLocal(a.lon, a.lat);
  return Math.hypot(ae - e, an - n);
};

describe('the example lesson', () => {
  it('has texts in German and English that fit a lesson, and at every stop an operator from its subject’s list', () => {
    for (const ex of EXAMPLES) {
      // the counter keeps short lowercase ids only (its "ready" kind)
      expect(ex.id).toMatch(/^[a-z]{1,20}$/);
      expect(ex.stops.length).toBeGreaterThan(0);
      expect(ex.stops.length).toBeLessThanOrEqual(MAX_STOPS);
      for (const l of ['de', 'en'] as const) {
        expect(ex.title[l].length).toBeLessThanOrEqual(TITLE_MAX);
        expect(ex.summary[l].length).toBeGreaterThan(40);
        expect(ex.basis[l].length).toBeGreaterThan(40);
        for (const s of ex.stops) {
          expect(s.title[l].length).toBeGreaterThan(0);
          expect(s.title[l].length).toBeLessThanOrEqual(TITLE_MAX);
          expect(s.task[l].length).toBeGreaterThan(0);
          // short enough for the projector's bar: 500 characters would fill half a 768 px screen
          expect(s.task[l].length, s.task[l]).toBeLessThanOrEqual(Math.min(TASK_MAX, 230));
          expect(s.board[l].length).toBeLessThanOrEqual(BOARD_MAX);
          expect(s.expect[l].length).toBeLessThanOrEqual(EXPECT_MAX);
          if (s.figure) expect(s.figure[l].length).toBeLessThanOrEqual(FIGURE_MAX);
          if (s.headline) expect(s.headline[l].length).toBeLessThanOrEqual(HEADLINE_MAX);
          // an opening is a figure with its sentence, never one without the other
          expect(!!s.figure).toBe(!!s.headline);
        }
      }
      for (const s of ex.stops) expect(levelOf(operatorById(s.op)!, ex.subject), s.op).not.toBeNull();
    }
    expect(new Set(EXAMPLES.map((x) => x.id)).size).toBe(EXAMPLES.length);
  });

  it('is found by its id, also from a link (#ex=athens), and nothing else is', () => {
    expect(athens.stops).toHaveLength(7);
    expect(exampleById('nope')).toBeNull();
    expect(readExampleHash('#ex=athens')).toBe('athens');
    expect(readExampleHash('ex=athens&s=2')).toBe('athens');
    expect(readExampleHash('#ex=rome')).toBeNull();
    expect(readExampleHash('#tpl=hometown')).toBeNull();
  });

  it('has every site well inside its square, and the pinned satellite picture covers that square', () => {
    const h = athens.size / 2;
    for (const [name, site] of Object.entries(ATHENS_SITES)) {
      const [e, n] = local.toLocal(site.lon, site.lat);
      expect(Math.max(Math.abs(e), Math.abs(n)), name).toBeLessThan(h - 150);
    }
    // one picture, so it loads once for the stops that show it
    const images = [...new Set(athens.stops.flatMap((s) => (s.image ? [s.image] : [])))];
    expect(images).toHaveLength(1);
    const scene = parseScene(images[0])!;
    expect(tileName(scene.tile)).toBe(tileName(tileForSquare(athens.center, athens.size)!));
  });

  it('makes a valid lesson whose stops all share one square, so the camera flies from site to site', () => {
    for (const lang of ['de', 'en'] as const) {
      const lesson = buildExample(athens, lang, { distance });
      expect(cleanLesson(lesson)).toEqual(lesson);
      expect([lesson.subject, lesson.lang]).toEqual(['hist', lang]);
      const views = lesson.stops.map((s) => decodeState(s.view));
      expect(views.every((v) => v.center?.lat === athens.center.lat && v.center?.lon === athens.center.lon && v.size === athens.size)).toBe(true);
      // each camera looks at its site, from its side and as far out as set
      views.forEach((v, i) => {
        const cam = athens.stops[i].camera;
        expect(v.camera?.azimuth).toBe(cam.azimuth);
        expect(v.camera?.tilt).toBe(cam.tilt);
        expect(v.camera?.distance).toBe(Math.round(3000 * cam.zoom));
        expect(metresFrom(cam.at, v.camera!.targetE, v.camera!.targetN)).toBeLessThan(1);
      });
    }
    const en = buildExample(athens, 'en', { distance });
    expect(en.title).toBe('Athens in 3D: who had a say?');
    expect(buildExample(athens, 'de', { distance }).title).toBe('Athen in 3D: Wer bestimmte mit?');
  });

  it('climbs from naming to a written judgement; every stop has a board part and an expected answer that names its sources', () => {
    const de = buildExample(athens, 'de', { distance });
    expect(levelPath(de)).toEqual([1, 1, 2, 2, 2, 3, 3]);
    // each task names its operator, as German tasks do
    expect(de.stops.map((s) => s.task.match(/\b(Nenne|Beschreibe|Begründe|Erläutere|Erkläre|Vergleiche|Beurteile)\b/)?.[1] ?? '')).toEqual([
      'Nenne',
      'Beschreibe',
      'Begründe',
      'Erläutere',
      'Erkläre',
      'Vergleiche',
      'Beurteile',
    ]);
    expect(de.stops.every((s) => s.board && /Quellen?: \S/.test(s.expect ?? ''))).toBe(true);
    const en = buildExample(athens, 'en', { distance });
    expect(en.stops.every((s) => s.board && /Sources?: \S/.test(s.expect ?? ''))).toBe(true);
    // the board grows by one numbered part per stop
    expect(de.stops.map((s) => Number(s.board?.match(/^(\d)\./)?.[1]))).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('opens six of its stops with a date or a number, the dates running forward in time', () => {
    const de = buildExample(athens, 'de', { distance });
    expect(de.stops.map((s) => s.figure ?? '')).toEqual(['508/507 v. Chr.', '500', '6000', '487 v. Chr.', '480 v. Chr.', '', '300']);
    expect(buildExample(athens, 'en', { distance }).stops.map((s) => s.figure ?? '')).toEqual(['508/507 BC', '500', '6,000', '487 BC', '480 BC', '', '300']);
    // years before Christ count down as time goes on
    const years = de.stops.flatMap((s) => (/v\. Chr\./.test(s.figure ?? '') ? [Number(s.figure!.match(/\d+/)![0])] : []));
    expect(years).toEqual([...years].sort((a, b) => b - a));
    expect(de.stops.every((s) => !s.figure || s.headline)).toBe(true);
  });

  it('lights each site it talks about, puts the pin on it, and checks the Pnyx with the pin, which starts in the middle', () => {
    const lesson = buildExample(athens, 'en', { distance });
    const focus = lesson.stops.map((s) => parseFocus(s.focus));
    expect(focus.map((f) => f?.radius ?? 0)).toEqual([0, 250, 0, 250, 250, 150, 250]);
    // each spotlight is on its site (to the metre the five decimals of a link keep)
    const lit = [ATHENS_SITES.agora, ATHENS_SITES.kerameikos, ATHENS_SITES.acropolis, ATHENS_SITES.theatre, ATHENS_SITES.parliament];
    const off = focus.filter(Boolean).map((f, i) => {
      const [e, n] = local.toLocal(lit[i].lon, lit[i].lat);
      return metresFrom(f!, e, n);
    });
    expect(off).toHaveLength(lit.length);
    expect(off.every((d) => d < 2)).toBe(true);
    const check = parseCheck(lesson.stops[2].check);
    expect(check).toEqual({ kind: 'spot', lat: ATHENS_SITES.pnyx.lat, lon: ATHENS_SITES.pnyx.lon, radius: 200 });
    expect(lesson.stops.filter((s) => s.check)).toHaveLength(1);
    const pins = lesson.stops.map((s) => decodeState(s.view).pin);
    expect(pins[2]).toBeNull();
    expect(pins.filter(Boolean)).toHaveLength(6);
    expect(pins[0]).toEqual(ATHENS_SITES.acropolis);
    // the Areopagus, Pnyx and Acropolis are far enough apart for the check to tell them apart
    const [pe, pn] = local.toLocal(ATHENS_SITES.pnyx.lon, ATHENS_SITES.pnyx.lat);
    expect(metresFrom(ATHENS_SITES.areopagus, pe, pn)).toBeGreaterThan(250);
    expect(metresFrom(ATHENS_SITES.acropolis, pe, pn)).toBeGreaterThan(500);
  });

  it('shows the Acropolis with contour lines and taller heights, and the Agora and the hills on the satellite picture', () => {
    const views = buildExample(athens, 'de', { distance }).stops.map((s) => decodeState(s.view));
    expect(views.map((v) => (v.contours ? 'c' : '-') + v.exaggeration)).toEqual(['-1.5', '-1.5', '-1.5', '-1.5', 'c2', '-1.5', '-1.5']);
    const sat = 'S2B_34SGH_20260911_0';
    expect(views.map((v) => v.image)).toEqual([null, sat, sat, null, null, null, null]);
  });

  it('makes a lesson link that stays comfortable, with tasks, openings, board parts and expected answers at every stop', async () => {
    for (const lang of ['de', 'en'] as const) {
      const code = await packLesson(buildExample(athens, lang, { distance }));
      expect(code.length, `${lang}: ${code.length} characters`).toBeLessThan(LINK_COMFORT / 2);
    }
  });
});
