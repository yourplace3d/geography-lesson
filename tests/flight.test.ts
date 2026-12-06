import { describe, expect, it } from 'vitest';
import { flight, zoomPath } from '../src/scene/flight';
import type { CameraState } from '../src/state';

const cam = (targetE: number, targetN: number, distance: number, azimuth = 0, tilt = 30): CameraState => ({ azimuth, tilt, distance, targetE, targetN });
const W = 0.9; // ground width in view per metre of distance, about what a laptop screen gives

describe('the zoom-and-pan path', () => {
  it('starts and ends at the two views', () => {
    const p = zoomPath(-600, 200, 700, 800, -300, 500);
    const [e0, n0, w0] = p.at(0);
    const [e1, n1, w1] = p.at(p.length);
    expect([e0, n0, w0].map((x) => Math.round(x))).toEqual([-600, 200, 700]);
    expect([e1, n1, w1].map((x) => Math.round(x))).toEqual([800, -300, 500]);
  });

  it('rises between two close-ups far apart, so the class sees where it goes', () => {
    const p = zoomPath(-1000, 0, 600, 1000, 0, 600);
    const widths = Array.from({ length: 21 }, (_, i) => p.at((p.length * i) / 20)[2]);
    const top = Math.max(...widths);
    expect(top).toBeGreaterThan(1500);
    // highest half-way, and symmetric
    expect(widths[10]).toBeCloseTo(top, 0);
    expect(widths[5]).toBeCloseTo(widths[15], 3);
  });

  it('from an overview to a detail it only zooms in, never out first', () => {
    const p = zoomPath(0, 0, 2400, 400, 300, 600);
    const widths = Array.from({ length: 21 }, (_, i) => p.at((p.length * i) / 20)[2]);
    for (let i = 1; i < widths.length; i++) expect(widths[i]).toBeLessThanOrEqual(widths[i - 1] + 1e-6);
  });

  it('zooms on the spot when the point stays', () => {
    const p = zoomPath(100, 100, 2000, 100, 100, 500);
    expect(p.length).toBeGreaterThan(0);
    const [e, n, w] = p.at(p.length / 2);
    expect([e, n]).toEqual([100, 100]);
    expect(w).toBeCloseTo(1000, 0); // half-way in the logarithm: the geometric mean
  });
});

describe('a flight between two stops', () => {
  it('starts where the camera is and ends on the stop', () => {
    const from = cam(-500, 300, 900, 20, 40);
    const to = cam(700, -200, 1200, 300, 15);
    const f = flight(from, to, W);
    expect(f.at(0)).toEqual(expect.objectContaining({ targetE: -500, targetN: 300, tilt: 40, azimuth: 20 }));
    expect(f.at(0).distance).toBeCloseTo(900, 6);
    const end = f.at(1);
    expect(end.targetE).toBe(700);
    expect(end.distance).toBe(1200);
    // 300° is 60° the other way round: the short way
    expect(end.azimuth).toBe(-60);
    expect(Math.min(...Array.from({ length: 11 }, (_, i) => f.at(i / 10).azimuth))).toBeGreaterThanOrEqual(-60);
  });

  it('takes longer the further it goes, within calm bounds', () => {
    const near = flight(cam(0, 0, 800), cam(150, 0, 800), W).ms;
    const far = flight(cam(-1500, -1500, 600), cam(1500, 1500, 600), W).ms;
    expect(near).toBeGreaterThanOrEqual(700);
    expect(far).toBeGreaterThan(near);
    expect(far).toBeLessThanOrEqual(3200);
  });

  it('gives a turn of the model its time even when the view stays put', () => {
    const f = flight(cam(0, 0, 1000, 0), cam(0, 0, 1000, 180), W);
    expect(f.ms).toBe(1500);
    expect(f.at(0.5).azimuth).toBeCloseTo(90, 6);
  });

  it('goes slowly at the start and at the end', () => {
    const f = flight(cam(0, 0, 1000, 0), cam(0, 0, 1000, 180), W);
    expect(f.at(0.1).azimuth).toBeLessThan(18);
    expect(f.at(0.9).azimuth).toBeGreaterThan(162);
  });
});
