import { describe, expect, it } from 'vitest';
import { judges, levelOf, OPERATORS, operatorById, operatorsFor, SUBJECTS } from '../src/operators';
import { BOARD_MAX, boardAt, cleanLesson, EXPECT_MAX, FIGURE_MAX, formatCheck, formatFocus, hasOpening, HEADLINE_MAX, lessonSubject, levelPath, heightTolerance, judge, lessonFile, lessonHash, LINK_COMFORT, MAX_STOPS, moveStop, packLesson, parseCheck, parseFocus, parseLessonFile, readLessonHash, TASK_MAX, unpackLesson, withoutExpected, withoutPin, type Lesson } from '../src/lesson';

const b64url = (text: string) => btoa(String.fromCharCode(...new TextEncoder().encode(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const view = (i: number) => `lat=${(47.4 + i / 100).toFixed(5)}&lon=10.98000&km=4&ex=2&ct=1&cam=30.5,55,5200,0,${i * 10}&dl=steep&im=S2B_32TPT_2026091${i % 10}_0`;
const lesson = (n: number, taskLength = 60): Lesson => ({
  title: 'Täler und Höhen',
  stops: Array.from({ length: n }, (_, i) => ({ title: `Halt ${i + 1}: Übersicht`, task: 'Beschreibe, wo es steil ist – und begründe. '.repeat(10).slice(0, taskLength), view: view(i) })),
});

describe('a lesson', () => {
  it('goes into a link and comes out the same, umlauts and all', async () => {
    const l = lesson(6);
    const code = await packLesson(l);
    expect(code).toMatch(/^[zj][A-Za-z0-9_-]+$/);
    expect(await unpackLesson(code)).toEqual(l);
  });

  it('stays a comfortable link for ten stops with long tasks', async () => {
    const code = await packLesson(lesson(10, 200));
    expect(code.length).toBeLessThan(LINK_COMFORT);
  });

  it('reads the plain form too, for browsers that cannot deflate', async () => {
    const l = lesson(2);
    const json = JSON.stringify({ t: l.title, s: l.stops.map((s) => [s.title, s.task, s.view]) });
    const code = `j${b64url(json)}`;
    expect(await unpackLesson(code)).toEqual(l);
  });

  it('refuses what is not a lesson', async () => {
    expect(await unpackLesson('')).toBeNull();
    expect(await unpackLesson('zAAAA')).toBeNull();
    expect(await unpackLesson('x123')).toBeNull();
    expect(await unpackLesson(`j${b64url('{"t":"x","s":[]}')}`)).toBeNull();
    expect(cleanLesson(null)).toBeNull();
    expect(cleanLesson({ s: 'no' })).toBeNull();
  });

  it('keeps only stops with a real view, cuts long texts and drops control characters', () => {
    const l = cleanLesson({
      t: 'T',
      s: [
        ['ok', 'a\u0000b\nc', view(1)],
        ['no place', 'x', 'km=2'],
        ['bad', 'x', 42],
        ['long', 'y'.repeat(TASK_MAX + 50), view(2)],
      ],
    });
    expect(l?.stops.map((s) => s.title)).toEqual(['ok', 'long']);
    expect(l?.stops[0].task).toBe('ab\nc');
    expect(l?.stops[1].task.length).toBe(TASK_MAX);
    expect(cleanLesson({ s: Array.from({ length: MAX_STOPS + 5 }, (_, i) => ['', '', view(i)]) })?.stops.length).toBe(MAX_STOPS);
  });

  it('is a readable file, and only its own kind of file is read back', () => {
    const l = lesson(3);
    const file = lessonFile(l);
    expect(file).toContain('"format": "geography-lesson"');
    expect(parseLessonFile(file)).toEqual(l);
    expect(parseLessonFile('{"stops":[]}')).toBeNull();
    expect(parseLessonFile(JSON.stringify({ title: 'x', stops: l.stops }))).toBeNull();
    expect(parseLessonFile('not json')).toBeNull();
  });

  it('names the lesson and the stop in the link', () => {
    expect(lessonHash('zabc', 2)).toBe('ls=zabc&s=3');
    expect(readLessonHash('#ls=zabc&s=3')).toEqual({ code: 'zabc', index: 2 });
    expect(readLessonHash('#ls=zabc')).toEqual({ code: 'zabc', index: 0 });
    expect(readLessonHash('#ls=zabc&s=x')).toEqual({ code: 'zabc', index: 0 });
    expect(readLessonHash('#lat=1&lon=2')).toBeNull();
  });

  it('moves a stop up or down, and not past the ends', () => {
    const l = lesson(3);
    expect(moveStop(l, 0, 1).stops.map((s) => s.title[5])).toEqual(['2', '1', '3']);
    expect(moveStop(l, 2, -1).stops.map((s) => s.title[5])).toEqual(['1', '3', '2']);
    expect(moveStop(l, 0, -1)).toBe(l);
    expect(moveStop(l, 2, 1)).toBe(l);
  });
});

describe('checked tasks', () => {
  const view = 'lat=48.77650&lon=9.17720&km=2&ex=1.5&pin=48.77700,9.17800';

  it('reads and writes a check as a short string, and drops anything else', () => {
    expect(parseCheck('h')).toEqual({ kind: 'high' });
    expect(parseCheck('l')).toEqual({ kind: 'low' });
    expect(parseCheck('p:48.77700,9.17800,100')).toEqual({ kind: 'spot', lat: 48.777, lon: 9.178, radius: 100 });
    for (const bad of ['x', 'p:91,0,100', 'p:48,9,5', 'p:48,9', 7, null]) expect(parseCheck(bad)).toBeNull();
    expect(formatCheck({ kind: 'spot', lat: 48.777, lon: 9.178, radius: 100 })).toBe('p:48.77700,9.17800,100');
  });

  it('judges the pin: near enough to the highest or lowest point, or within the spot’s radius', () => {
    const range = { min: 200, max: 400 };
    expect(heightTolerance(200, 400)).toBe(20);
    expect(heightTolerance(10, 12)).toBe(3);
    expect(judge({ kind: 'high' }, { ...range, elevation: 385 })).toEqual({ ok: true });
    expect(judge({ kind: 'high' }, { ...range, elevation: 300 })).toEqual({ ok: false, reason: 'higher' });
    expect(judge({ kind: 'low' }, { ...range, elevation: 215 })).toEqual({ ok: true });
    expect(judge({ kind: 'low' }, { ...range, elevation: 260 })).toEqual({ ok: false, reason: 'lower' });
    const spot = { kind: 'spot' as const, lat: 48, lon: 9, radius: 100 };
    expect(judge(spot, { ...range, elevation: 0, distance: 80 })).toEqual({ ok: true });
    expect(judge(spot, { ...range, elevation: 0, distance: 340 })).toEqual({ ok: false, reason: 'far', distance: 340 });
  });

  it('keeps a check through the link and the file; a stop with a check gives away no pin', async () => {
    const lesson = { title: 'Relief', stops: [{ title: 'Höchster Punkt', task: 'Setze die Nadel.', view: withoutPin(view), check: 'h' }, { title: 'Ohne', task: '', view }] };
    expect(lesson.stops[0].view).not.toContain('pin=');
    expect(lesson.stops[0].view).toContain('lat=48.77650');
    expect(await unpackLesson(await packLesson(lesson))).toEqual(lesson);
    expect(parseLessonFile(lessonFile(lesson))).toEqual(lesson);
    expect(cleanLesson({ s: [['a', 'b', view, 'nonsense']] })?.stops[0]).toEqual({ title: 'a', task: 'b', view });
  });
});

describe('class mode: operators, board picture, expected answer', () => {
  const v = 'lat=48.77650&lon=9.17720&km=2&ex=1.5';
  const full: Lesson = {
    title: 'Burgen',
    stops: [
      { title: 'Lage', task: 'Beschreibe die Lage.', view: v, op: 'beschreiben', board: '1. Lage: auf dem Berg', expect: 'Berg, Fluss, Straße' },
      { title: 'Ohne', task: '', view: v },
      { title: 'Warum hier?', task: 'Erkläre.', view: v, check: 'h', op: 'erklären', board: '3. Schutz und Sicht' },
      { title: 'Urteil', task: 'Beurteile im Heft.', view: v, op: 'beurteilen', expect: 'Zwei Belege' },
    ],
  };

  it('keeps operator, board part and expected answer through the link and the file', async () => {
    expect(await unpackLesson(await packLesson(full))).toEqual(full);
    expect(parseLessonFile(lessonFile(full))).toEqual(full);
    expect(lessonFile(full)).toContain('"version": 2');
  });

  it('opens links and files made before these parts existed', async () => {
    const old = `j${b64url(JSON.stringify({ t: 'Alt', s: [['a', 'b', v], ['c', 'd', v, 'l']] }))}`;
    expect(await unpackLesson(old)).toEqual({ title: 'Alt', stops: [{ title: 'a', task: 'b', view: v }, { title: 'c', task: 'd', view: v, check: 'l' }] });
    expect(parseLessonFile(JSON.stringify({ format: 'geography-lesson', version: 1, title: 'Alt', stops: [{ title: 'a', task: 'b', view: v }] }))?.stops).toEqual([{ title: 'a', task: 'b', view: v }]);
  });

  it('drops an unknown operator, empty parts, and cuts long ones', () => {
    const l = cleanLesson({ s: [['a', 'b', v, '', 'zaubern', '  ', ''], ['c', 'd', v, '', 'nennen', 'x'.repeat(BOARD_MAX + 9), 'y'.repeat(EXPECT_MAX + 9)]] });
    expect(l?.stops[0]).toEqual({ title: 'a', task: 'b', view: v });
    expect(l?.stops[1].op).toBe('nennen');
    expect(l?.stops[1].board?.length).toBe(BOARD_MAX);
    expect(l?.stops[1].expect?.length).toBe(EXPECT_MAX);
  });

  it('lists the levels in order, and builds the board picture: earlier stops’ parts, this stop’s only once added', () => {
    expect(levelPath(full)).toEqual([1, 2, 3]);
    expect(boardAt(full, 0, false)).toEqual([]);
    expect(boardAt(full, 0, true)).toEqual([{ index: 0, text: '1. Lage: auf dem Berg' }]);
    expect(boardAt(full, 1, false)).toEqual([{ index: 0, text: '1. Lage: auf dem Berg' }]);
    expect(boardAt(full, 2, false).map((p) => p.index)).toEqual([0]);
    expect(boardAt(full, 2, true).map((p) => p.index)).toEqual([0, 2]);
    expect(boardAt(full, 3, false).map((p) => p.index)).toEqual([0, 2]);
  });

  it('hands out a lesson without its expected answers, and leaves the rest as it is', () => {
    const out = withoutExpected(full);
    expect(out.stops.some((s) => 'expect' in s)).toBe(false);
    expect(out.stops.map((s) => s.board)).toEqual(full.stops.map((s) => s.board));
    expect({ ...out, stops: out.stops.map((s) => s.title) }).toEqual({ ...full, stops: full.stops.map((s) => s.title) });
    expect(full.stops[0].expect).toBe('Berg, Fluss, Straße');
  });

  it('knows each operator once, in all four languages, each in at least one subject’s list', () => {
    expect(new Set(OPERATORS.map((o) => o.id)).size).toBe(OPERATORS.length);
    for (const o of OPERATORS) {
      expect(Object.keys(o.levels).length).toBeGreaterThan(0);
      for (const l of ['de', 'en', 'es', 'pt'] as const) {
        expect(o.name[l] && o.hint[l]).toBeTruthy();
        for (const h of Object.values(o.hintIn ?? {})) expect(h[l]).toBeTruthy();
      }
    }
    for (const l of ['de', 'en', 'es', 'pt'] as const) expect(new Set(OPERATORS.map((o) => o.name[l])).size, `names in ${l}`).toBe(OPERATORS.length);
    expect(operatorById('nope')).toBeNull();
  });

  it('has the KMK’s list for ethics: 25 operators, some at another level than in history, three that can ask for all levels', () => {
    const eth = operatorsFor('eth');
    expect(eth).toHaveLength(25);
    const at = (span: 1 | 2 | 3 | 'all') => eth.filter((o) => levelOf(o, 'eth') === span).map((o) => o.id);
    expect(at(1)).toEqual(['beschreiben', 'wiedergeben', 'benennen', 'zusammenfassen', 'skizzieren', 'darstellen']);
    expect(at(2).sort()).toEqual(['analysieren', 'einordnen', 'erklären', 'erläutern', 'gegenüberstellen', 'herausarbeiten', 'untersuchen', 'vergleichen']);
    expect(at(3).sort()).toEqual(['auseinandersetzen', 'begründen', 'beurteilen', 'bewerten', 'entwickeln', 'erörtern', 'prüfen', 'stellungnehmen']);
    expect(at('all')).toEqual(['gestalten', 'entwerfen', 'debattieren']);
    // giving reasons is level III in ethics and II in history; comparing is II in ethics and III in history
    expect([levelOf(operatorById('begründen')!, 'eth'), levelOf(operatorById('begründen')!, 'hist')]).toEqual([3, 2]);
    expect([levelOf(operatorById('vergleichen')!, 'eth'), levelOf(operatorById('vergleichen')!, 'hist')]).toEqual([2, 3]);
    // neither geography nor history has ethics' own verbs, and ethics has none of theirs it doesn't name
    for (const id of ['benennen', 'untersuchen', 'prüfen', 'debattieren']) expect([levelOf(operatorById(id)!, 'geo'), levelOf(operatorById(id)!, 'hist')]).toEqual([null, null]);
    expect(levelOf(operatorById('nennen')!, 'eth')).toBeNull();
    // every operator has a name and a hint in each language, also the hint ethics gives it
    for (const o of eth) for (const l of ['de', 'en', 'es', 'pt'] as const) expect((o.hintIn?.eth ?? o.hint)[l].length, `${o.id} ${l}`).toBeGreaterThan(10);
  });

  it('has the KMK’s lists: 27 operators each for geography and history, with the level the subject gives them', () => {
    expect(operatorsFor('geo')).toHaveLength(27);
    expect(operatorsFor('hist')).toHaveLength(27);
    const level = (id: string, subject: 'geo' | 'hist') => levelOf(operatorById(id)!, subject);
    for (const subject of SUBJECTS) for (const span of [1, 2, 3] as const) expect(operatorsFor(subject).some((o) => levelOf(o, subject) === span)).toBe(true);
    // the same verb, another level: comparing is level II in geography and III in history
    expect([level('vergleichen', 'geo'), level('vergleichen', 'hist')]).toEqual([2, 3]);
    expect([level('erörtern', 'geo'), level('erörtern', 'hist')]).toEqual([3, 'all']);
    expect([level('darstellen', 'geo'), level('darstellen', 'hist')]).toEqual([1, 'all']);
    expect([level('interpretieren', 'geo'), level('interpretieren', 'hist')]).toEqual([null, 'all']);
    expect([level('lokalisieren', 'geo'), level('lokalisieren', 'hist')]).toEqual([1, null]);
    expect([level('zusammenfassen', 'geo'), level('zusammenfassen', 'hist')]).toEqual([null, 1]);
    for (const id of ['beschreiben', 'nennen']) expect([level(id, 'geo'), level(id, 'hist')]).toEqual([1, 1]);
    for (const id of ['erklären', 'erläutern', 'analysieren', 'einordnen']) expect([level(id, 'geo'), level(id, 'hist')]).toEqual([2, 2]);
    for (const id of ['beurteilen', 'bewerten', 'stellungnehmen', 'überprüfen']) expect([level(id, 'geo'), level(id, 'hist')]).toEqual([3, 3]);
    expect(judges(3) && judges('all') && !judges(2)).toBe(true);
  });

  it('reads the levels in the lesson’s subject (geography if it names none), and keeps subject and language', async () => {
    const compare: Lesson = { title: 'Zwei Burgen', subject: 'hist', lang: 'de', stops: [{ title: 'Vergleich', task: 'Vergleiche.', view: v, op: 'vergleichen' }, { title: 'Quelle', task: 'Interpretiere.', view: v, op: 'interpretieren' }] };
    expect(levelPath(compare)).toEqual([3, 'all']);
    expect(levelPath({ ...compare, subject: 'geo' })).toEqual([2]);
    const { subject: _s, ...noSubject } = compare;
    void _s;
    expect(lessonSubject(noSubject)).toBe('geo');
    expect(await unpackLesson(await packLesson(compare))).toEqual(compare);
    expect(parseLessonFile(lessonFile(compare))).toEqual(compare);
    expect(cleanLesson({ ...compare, subject: 'alchemy', lang: 'xx' })).toEqual({ title: compare.title, stops: compare.stops });
  });
});

describe('presenting: an opening before the task, and a spotlight', () => {
  const v = 'lat=48.77650&lon=9.17720&km=2&ex=1.5';
  const shown: Lesson = {
    title: 'Die Burg',
    subject: 'hist',
    lang: 'de',
    stops: [
      { title: 'Überblick', task: 'Beschreibe.', view: v },
      { title: 'Die Burg', task: 'Erkläre.', view: v, op: 'erklären', board: 'Schutz', figure: '1250', headline: 'Die Burg wird zum ersten Mal genannt.', focus: '48.77875,9.16834,250' },
      { title: 'Nur Licht', task: 'Zeige.', view: v, focus: '48.77650,9.17720,100' },
      { title: 'Nur Zahl', task: 'Rechne.', view: v, figure: '312 m' },
    ],
  };

  it('keeps the opening and the spotlight through the link and the file', async () => {
    expect(await unpackLesson(await packLesson(shown))).toEqual(shown);
    expect(parseLessonFile(lessonFile(shown))).toEqual(shown);
    expect(lessonFile(shown)).toContain('"figure": "1250"');
  });

  it('adds them at the end of a stop in the link, so links made before still open, and older apps just skip them', async () => {
    const old = `j${b64url(JSON.stringify({ v: 2, t: 'Alt', s: [['a', 'b', v, '', 'nennen', 'Tafel', 'Erwartung']] }))}`;
    expect((await unpackLesson(old))?.stops[0]).toEqual({ title: 'a', task: 'b', view: v, op: 'nennen', board: 'Tafel', expect: 'Erwartung' });
    const l = cleanLesson({ s: [['a', 'b', v, '', '', '', '', '1250', 'Ein Satz.', '48.77650,9.17720,250']] });
    expect(l?.stops[0]).toEqual({ title: 'a', task: 'b', view: v, figure: '1250', headline: 'Ein Satz.', focus: '48.77650,9.17720,250' });
  });

  it('keeps a figure and a headline on one line, cuts long ones, and drops empty ones', () => {
    const l = cleanLesson({ s: [['a', 'b', v, '', '', '', '', ' 12\n50 ', 'Zwei\nZeilen  hier'], ['c', 'd', v, '', '', '', '', 'x'.repeat(FIGURE_MAX + 5), 'y'.repeat(HEADLINE_MAX + 5)], ['e', 'f', v, '', '', '', '', '  ', '']] });
    expect([l?.stops[0].figure, l?.stops[0].headline]).toEqual(['12 50', 'Zwei Zeilen hier']);
    expect([l?.stops[1].figure?.length, l?.stops[1].headline?.length]).toEqual([FIGURE_MAX, HEADLINE_MAX]);
    expect(l?.stops[2]).toEqual({ title: 'e', task: 'f', view: v });
    expect(shown.stops.map(hasOpening)).toEqual([false, true, false, true]);
  });

  it('reads and writes a spotlight as a short string, and drops anything else', () => {
    expect(parseFocus('48.77875,9.16834,250')).toEqual({ lat: 48.77875, lon: 9.16834, radius: 250 });
    expect(formatFocus({ lat: 48.778751234, lon: 9.168344, radius: 249.6 })).toBe('48.77875,9.16834,250');
    for (const bad of ['', 'h', '48.7,9.1', '48.7,9.1,5', '48.7,9.1,99999', '91,9,100', '48,181,100', 'p:48.7,9.1,100', 42, null]) expect(parseFocus(bad)).toBeNull();
    expect(cleanLesson({ s: [['a', 'b', v, '', '', '', '', '', '', 'nowhere']] })?.stops[0]).toEqual({ title: 'a', task: 'b', view: v });
  });
});
