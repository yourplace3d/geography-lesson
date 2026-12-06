/**
 * The spotlight of the stop shown (see scene/spotlight.ts): it fades in once the camera has arrived at
 * the stop, and out before the next one. It waits for the stop's own place: while another place's
 * model is still on screen, nothing is lit.
 */

import { makeProjector, type LngLat } from '../geo/projection';
import type { Focus } from '../lesson';
import type { Viewer } from '../scene/viewer';
import { setSpot, setSpotColor } from '../scene/spotlight';

const IN_MS = 700;
const OUT_MS = 300;

export interface SpotlightHost {
  viewer: Viewer;
  /** the centre of the model on screen, or null while there is none */
  modelCentre(): LngLat | null;
}

const sameFocus = (a: Focus, b: Focus): boolean => a.lat === b.lat && a.lon === b.lon && a.radius === b.radius;
/** The same place, to the five decimals a stop's view keeps (a place found by search has more). */
const samePlace = (a: LngLat | null, b: LngLat | null): boolean => !!a && !!b && Math.abs(a.lat - b.lat) < 1e-5 && Math.abs(a.lon - b.lon) < 1e-5;

export class SpotlightController {
  /** the spotlight asked for, and the place of its stop */
  private want: { focus: Focus; place: LngLat } | null = null;
  /** the spotlight on the model now: where (m from the model's centre), and of which place */
  private lit: { focus: Focus; place: LngLat; e: number; n: number } | null = null;
  /** how far it has faded in, 0 to 1 */
  private strength = 0;
  /** the strength last handed to the shader */
  private applied = -1;
  private readonly lessMotion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

  constructor(private readonly host: SpotlightHost) {
    host.viewer.onFrame((dt) => this.frame(dt));
  }

  /** Light a stop's spotlight (null: none). `place` is the centre of the stop's square. */
  set(focus: Focus | null, place: LngLat | null): void {
    this.want = focus && place ? { focus, place } : null;
  }

  /** For tests: what is lit (m from the model's centre), and how far it has faded in. */
  debugInfo(): { radius: number; e: number; n: number; strength: number } | null {
    return this.lit ? { radius: this.lit.focus.radius, e: Math.round(this.lit.e), n: Math.round(this.lit.n), strength: this.strength } : null;
  }

  private frame(dt: number): void {
    const want = this.want;
    const centre = this.host.modelCentre();
    const instant = !!this.lessMotion?.matches;
    // another model came: what was lit belonged to the one before
    if (this.lit && !samePlace(centre, this.lit.place)) {
      this.lit = null;
      this.strength = 0;
    }
    const keep = !!this.lit && !!want && sameFocus(this.lit.focus, want.focus) && samePlace(this.lit.place, want.place);
    if (this.lit && !keep) {
      // the stop changed: fade out first
      this.strength = instant ? 0 : Math.max(0, this.strength - dt / OUT_MS);
      if (this.strength === 0) this.lit = null;
    } else if (this.lit) {
      this.strength = instant ? 1 : Math.min(1, this.strength + dt / IN_MS);
    } else if (want && centre && samePlace(centre, want.place) && !this.host.viewer.moving) {
      // the stop's model is on screen and the camera has arrived: light it, the rest fading to the theme's colour for it
      const [e, n] = makeProjector(centre).toLocal(want.focus.lon, want.focus.lat);
      this.lit = { ...want, e, n };
      setSpotColor(getComputedStyle(document.documentElement).getPropertyValue('--spot'));
    }
    // eased: the fade starts and ends gently
    const k = this.lit ? this.strength * this.strength * (3 - 2 * this.strength) : 0;
    if (k === this.applied) return;
    this.applied = k;
    if (this.lit) setSpot(this.lit.e, this.lit.n, this.lit.focus.radius, k);
    else setSpot(0, 0, 0, 0);
    this.host.viewer.requestRender();
  }
}
