import { describe, expect, it } from 'vitest';
import { cleanLesson, formatCheck, heightTolerance, judge, lessonFile, lessonHash, LINK_COMFORT, MAX_STOPS, moveStop, packLesson, parseCheck, parseLessonFile, readLessonHash, TASK_MAX, unpackLesson, withoutPin, type Lesson } from '../src/lesson';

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
