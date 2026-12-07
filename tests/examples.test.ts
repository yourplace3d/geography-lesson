import { describe, expect, it } from 'vitest';
import { ATHENS_SITES, beyond, buildExample, EXAMPLES, exampleById, PHILOSOPHER_SITES, readExampleHash } from '../src/examples';
import { castOf, cleanTalk, parseTalk, TALK_LINES } from '../src/comic/talk';
import { BOARD_MAX, cleanLesson, EXPECT_MAX, FIGURE_MAX, HEADLINE_MAX, levelPath, LINK_COMFORT, MAX_STOPS, onStage, packLesson, parseCheck, parseFocus, TASK_MAX, TITLE_MAX } from '../src/lesson';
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

describe('the philosophers’ lesson', () => {
  const philosophers = exampleById('philosophers')!;
  const here = makeProjector(philosophers.center);
  const at = (site: { lat: number; lon: number }) => here.toLocal(site.lon, site.lat);
  const P = PHILOSOPHER_SITES;
  const build = (lang: 'de' | 'en') => buildExample(philosophers, lang, { distance });

  it('is found by its id and from a link: an ethics lesson of seven stops in one 4 km square of Athens', () => {
    expect(readExampleHash('#ex=philosophers')).toBe('philosophers');
    expect(EXAMPLES.map((x) => x.id)).toEqual(['athens', 'philosophers']);
    expect([philosophers.subject, philosophers.size, philosophers.stops.length]).toEqual(['eth', 4000, 7]);
    for (const lang of ['de', 'en'] as const) {
      const lesson = build(lang);
      expect(cleanLesson(lesson)).toEqual(lesson);
      expect([lesson.subject, lesson.lang]).toEqual(['eth', lang]);
      const views = lesson.stops.map((s) => decodeState(s.view));
      expect(views.every((v) => v.center?.lat === philosophers.center.lat && v.center?.lon === philosophers.center.lon && v.size === 4000)).toBe(true);
    }
    expect(build('en').title).toBe('What is a good life? Philosophers in Athens');
    expect(build('de').title).toBe('Was ist ein gutes Leben? Philosophen in Athen');
  });

  it('has every place well inside its square, the Garden on the way from the gate to the Academy', () => {
    for (const [name, site] of Object.entries(P)) {
      const [e, n] = at(site);
      expect(Math.max(Math.abs(e), Math.abs(n)), name).toBeLessThan(philosophers.size / 2 - 300);
    }
    // the Academy lies about 1.5 km outside the Dipylon gate, to the north-west
    const [ge, gn] = at(P.dipylon);
    const [ae, an] = at(P.academy);
    const road = Math.hypot(ae - ge, an - gn);
    expect(road).toBeGreaterThan(1400);
    expect(road).toBeLessThan(2000);
    expect(ae).toBeLessThan(ge);
    expect(an).toBeGreaterThan(gn);
    // the Garden's stop stands on that line (its find spot is not known), nearer the gate
    const [e, n] = at(P.garden);
    const along = ((e - ge) * (ae - ge) + (n - gn) * (an - gn)) / road ** 2;
    const off = Math.abs((e - ge) * (an - gn) - (n - gn) * (ae - ge)) / road;
    expect(along).toBeGreaterThan(0.15);
    expect(along).toBeLessThan(0.4);
    expect(off).toBeLessThan(5);
    // the Lyceum lies on the other side of the city, to the east
    expect(at(P.lyceum)[0] - at(P.agora)[0]).toBeGreaterThan(1500);
  });

  it('gives every stop a scene whose cast is drawn, with the same lines in German and English, short enough for bubbles', () => {
    const drawn = ['socrates', 'plato', 'aristotle', 'diogenes', 'epicurus', 'soldier', 'owl'];
    const de = build('de');
    const en = build('en');
    const casts = de.stops.map((s, i) => {
      const lines = parseTalk(s.talk);
      const other = parseTalk(en.stops[i].talk);
      // the script is kept as written, and reads the same in both languages
      expect(cleanTalk(s.talk)).toBe(s.talk);
      expect(s.talk).toBe(philosophers.stops[i].talk?.de);
      expect(lines.length, s.title).toBeGreaterThanOrEqual(4);
      expect(lines.length, s.title).toBeLessThanOrEqual(TALK_LINES);
      expect(other.map((l) => [l.figure, l.kind, l.art])).toEqual(lines.map((l) => [l.figure, l.kind, l.art]));
      for (const l of [...lines, ...other]) {
        expect(l.text.length, l.text).toBeLessThanOrEqual(150);
        if (l.figure) expect(drawn, l.name ?? '').toContain(l.figure);
      }
      // a picture's tall bubble never comes right after the narrator's box, which would still be showing
      lines.forEach((l, k) => {
        if (l.art) expect(lines[k - 1]?.kind, l.text).not.toBe('caption');
      });
      return castOf(lines);
    });
    expect(casts).toEqual([['owl'], ['socrates', 'soldier'], ['plato', 'owl'], ['owl', 'diogenes'], ['aristotle', 'owl'], ['owl', 'epicurus'], ['owl']]);
    // Plato's cave in three pictures, Aristotle's middle in one
    const arts = de.stops.map((s) => parseTalk(s.talk).flatMap((l) => (l.art ? [l.art] : [])));
    expect(arts).toEqual([[], [], ['cave-shadows', 'cave-turn', 'cave-sun'], [], ['balance'], [], []]);
    // thoughts and the narrator have their parts
    const kinds = new Set(de.stops.flatMap((s) => parseTalk(s.talk).map((l) => l.kind)));
    expect([...kinds].sort()).toEqual(['caption', 'say', 'think']);
  });

  it('climbs from stating to a judgement; every task names its operator, every stop has a board part and sources', () => {
    const de = build('de');
    expect(levelPath(de)).toEqual([1, 2, 2, 2, 2, 2, 3]);
    expect(philosophers.stops.map((s) => s.op)).toEqual(['benennen', 'erklären', 'erläutern', 'herausarbeiten', 'einordnen', 'vergleichen', 'beurteilen']);
    const named = [/\bBenennt\b/, /\bErklärt\b/, /\bErläutert\b/, /\bArbeitet\b.*\bheraus\b/, /\bOrdnet ein\b/, /\bVergleicht\b/, /\bBeurteilt\b/];
    de.stops.forEach((s, i) => expect(s.task, s.task).toMatch(named[i]));
    expect(de.stops.every((s) => s.board && /Quellen?: \S/.test(s.expect ?? ''))).toBe(true);
    expect(build('en').stops.every((s) => s.board && /Sources?: \S/.test(s.expect ?? ''))).toBe(true);
    // the curricula the lesson is built on are named where a teacher looks
    expect(philosophers.basis.de).toMatch(/Baden-Württemberg, 3\.0\.2\.1 „Glückliches und gutes Leben“/);
    expect(philosophers.basis.de).toMatch(/Bayern, Ethik 5, Lernbereich 1/);
    // what the bubbles say is retold, and says so
    expect(philosophers.basis.de).toMatch(/frei nach/);
    expect(philosophers.basis.en).toMatch(/retell freely/);
  });

  it('opens each thinker’s stop with a year, running forward in time, and each year heads the stop’s board part', () => {
    const de = build('de');
    expect(de.stops.map((s) => s.figure)).toEqual(['2400 Jahre', 'um 420 v. Chr.', 'um 387 v. Chr.', 'um 350 v. Chr.', '335 v. Chr.', '306 v. Chr.', '5 Antworten']);
    expect(build('en').stops.map((s) => s.figure)).toEqual(['2,400 years', 'c. 420 BC', 'c. 387 BC', 'c. 350 BC', '335 BC', '306 BC', '5 answers']);
    const years = de.stops.flatMap((s) => (/v\. Chr\./.test(s.figure ?? '') ? [Number(s.figure!.match(/\d+/)![0])] : []));
    expect(years).toEqual([420, 387, 350, 335, 306]);
    for (const s of de.stops.slice(1, 6)) expect(s.board!.startsWith(`${s.figure} · `), s.board).toBe(true);
  });

  it('plays on an empty stage: no stop shows the model or speaks of it, and each keeps its place for the builder', () => {
    expect(philosophers.shows).toBe('stage');
    for (const lang of ['de', 'en'] as const) {
      const lesson = build(lang);
      expect(lesson.stops.every(onStage)).toBe(true);
      expect(lesson.stops.every((s) => !!decodeState(s.view).center)).toBe(true);
      for (const s of lesson.stops) expect([s.title, s.task, s.board, s.expect, s.headline, s.talk].join(' '), s.title).not.toMatch(/Modell|model|3D|Karte|\bmap\b/i);
      // the list says what to expect
      expect(philosophers.summary[lang]).toMatch(lang === 'de' ? /leerer Bühne, ohne 3D-Modell/ : /empty stage, without the 3D model/);
    }
    // Athens is about its places: every stop shows the model
    expect(athens.shows).toBeUndefined();
    expect(buildExample(athens, 'de', { distance }).stops.some(onStage)).toBe(false);
  });

  it('keeps each stop’s place for the builder, and for showing it on the model: the pin where the figures would stand, a light on the places that are known, the camera aimed beyond them', () => {
    const lesson = build('en');
    const pins = lesson.stops.map((s) => decodeState(s.view).pin);
    expect(pins).toEqual([P.acropolis, P.agora, P.academy, P.metroon, P.lyceum, P.garden, P.agora]);
    // no stop is checked with the pin: the figures stand where it is
    expect(lesson.stops.some((s) => s.check)).toBe(false);
    const focus = lesson.stops.map((s) => parseFocus(s.focus));
    // nothing is lit at the Garden: where it lay is not known
    expect(focus.map((f) => f?.radius ?? 0)).toEqual([0, 250, 250, 100, 100, 0, 0]);
    focus.forEach((f, i) => {
      if (f) expect(Math.hypot(at(f)[0] - at(pins[i]!)[0], at(f)[1] - at(pins[i]!)[1])).toBeLessThan(2);
    });
    // stops 2 to 6: the camera looks past the figures, so they stand in the lower half of the view
    for (const i of [1, 2, 3, 4, 5]) {
      const cam = decodeState(lesson.stops[i].view).camera!;
      const [pe, pn] = at(pins[i]!);
      const a = (cam.azimuth * Math.PI) / 180;
      // the way the camera looks, on the ground: away from where it stands
      const ahead = (cam.targetE - pe) * -Math.sin(a) + (cam.targetN - pn) * Math.cos(a);
      const aside = (cam.targetE - pe) * Math.cos(a) + (cam.targetN - pn) * Math.sin(a);
      expect(ahead, lesson.stops[i].title).toBeGreaterThan(100);
      expect(ahead, lesson.stops[i].title).toBeLessThan(250);
      expect(Math.abs(aside), lesson.stops[i].title).toBeLessThan(3);
    }
    // seen from the south, beyond is north; seen from the east, it is west
    const [n0e, n0n] = at(beyond(P.agora, 0, 100));
    const [w0e, w0n] = at(beyond(P.agora, 90, 100));
    const [ae, an] = at(P.agora);
    expect([Math.round(n0e - ae), Math.round(n0n - an)]).toEqual([0, 100]);
    expect([Math.round(w0e - ae), Math.round(w0n - an)]).toEqual([-100, 0]);
  });

  it('makes a lesson link that is still comfortable, scenes and all', async () => {
    for (const lang of ['de', 'en'] as const) {
      const code = await packLesson(build(lang));
      expect(code.length, `${lang}: ${code.length} characters`).toBeLessThan(LINK_COMFORT);
    }
  });
});
