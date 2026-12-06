/**
 * A camera flight from one view of a place to another, for a lesson's stops: instead of a quick
 * glide, the camera rises when the two views are far apart, so the class sees where it goes, and
 * comes down on the new stop. From an overview to a detail it is one smooth zoom.
 *
 * The path is the one from van Wijk and Nuij, "Smooth and efficient zooming and panning" (2003):
 * the point looked at and the width of ground in view move together, so the picture seems to move
 * at an even pace. Turning and tilting follow along the way.
 */

import type { CameraState } from '../state';

/** How much the camera rises on a far move (the paper's ρ; √2 is its recommended value). */
const RHO = Math.SQRT2;
/** A calm pace for a class: this much slower than the paper's "natural" speed. */
const PACE = 1.3;
const MIN_MS = 700;
const MAX_MS = 3200;
/** half a turn of the model takes this long, a tilt from straight down to the side about 1 s */
const TURN_MS_PER_DEG = 1500 / 180;
const TILT_MS_PER_DEG = 1000 / 60;

export interface Flight {
  /** how long the flight takes (ms) */
  ms: number;
  /** the camera at a share of the time (0 to 1), eased at both ends */
  at(k: number): CameraState;
}

const cosh = (x: number) => (Math.exp(x) + Math.exp(-x)) / 2;
const sinh = (x: number) => (Math.exp(x) - Math.exp(-x)) / 2;
const tanh = (x: number) => {
  const e = Math.exp(2 * x);
  return Number.isFinite(e) ? (e - 1) / (e + 1) : 1;
};

/** Slow at the start and at the end. */
export const easeInOut = (k: number): number => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);

/**
 * The path of the point looked at (E, N) and the width in view (w), as a function of s from 0 to S,
 * and S, the path's length in the paper's units (one unit is about a second at its natural speed).
 */
export function zoomPath(e0: number, n0: number, w0: number, e1: number, n1: number, w1: number): { length: number; at(s: number): [number, number, number] } {
  const de = e1 - e0;
  const dn = n1 - n0;
  const d2 = de * de + dn * dn;
  const rho2 = RHO * RHO;
  const rho4 = rho2 * rho2;
  // (nearly) the same point: only a zoom
  if (d2 < 1e-6) {
    const S = Math.log(w1 / w0) / RHO;
    return {
      length: Math.abs(S),
      at: (s) => {
        const k = S ? s / Math.abs(S) : 1;
        return [e0 + k * de, n0 + k * dn, w0 * Math.exp(RHO * k * S)];
      },
    };
  }
  const d = Math.sqrt(d2);
  const b0 = (w1 * w1 - w0 * w0 + rho4 * d2) / (2 * w0 * rho2 * d);
  const b1 = (w1 * w1 - w0 * w0 - rho4 * d2) / (2 * w1 * rho2 * d);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
  const r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
  const S = (r1 - r0) / RHO;
  return {
    length: S,
    at: (s) => {
      const u = (w0 / (rho2 * d)) * (cosh(r0) * tanh(RHO * s + r0) - sinh(r0));
      return [e0 + u * de, n0 + u * dn, (w0 * cosh(r0)) / cosh(RHO * s + r0)];
    },
  };
}

/**
 * The flight between two camera states. `widthPerDistance` is the width of ground in view for each
 * metre between the camera and the point it looks at (it depends on the field of view and the screen).
 */
export function flight(from: CameraState, to: CameraState, widthPerDistance: number): Flight {
  // the short way round
  let az = to.azimuth;
  while (az - from.azimuth > 180) az -= 360;
  while (az - from.azimuth < -180) az += 360;
  const k = Math.max(1e-6, widthPerDistance);
  const w0 = Math.max(1, from.distance) * k;
  const w1 = Math.max(1, to.distance) * k;
  const path = zoomPath(from.targetE, from.targetN, w0, to.targetE, to.targetN, w1);
  const turn = Math.abs(az - from.azimuth) * TURN_MS_PER_DEG;
  const tilt = Math.abs(to.tilt - from.tilt) * TILT_MS_PER_DEG;
  const ms = Math.round(Math.min(MAX_MS, Math.max(MIN_MS, path.length * 1000 * PACE, turn, tilt)));
  return {
    ms,
    at: (t) => {
      const e = easeInOut(Math.min(1, Math.max(0, t)));
      if (e <= 0) return { ...from };
      if (e >= 1) return { ...to, azimuth: az };
      const [targetE, targetN, w] = path.at(e * path.length);
      return {
        azimuth: from.azimuth + (az - from.azimuth) * e,
        tilt: from.tilt + (to.tilt - from.tilt) * e,
        distance: w / k,
        targetE,
        targetN,
      };
    },
  };
}
