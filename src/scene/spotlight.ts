/**
 * The spotlight of a lesson's stop: everything outside a circle on the ground fades back (greyer, and
 * towards a colour a shade darker than the page), so the class looks at the part the stop is about. The circle is on the ground, so a building is lit
 * by where it stands, not by where it shows on screen.
 *
 * Every mesh in the scene gets the same few lines of shader (added before it is first drawn, so
 * turning the spotlight on later compiles nothing); one set of uniforms drives them all.
 */

import { Color, LinearSRGBColorSpace, Material, Vector4, type IUniform, type Object3D } from 'three';

export interface SpotUniforms {
  /** the circle's centre in the scene (x, z), its radius (m), and how strongly the rest fades (0 = off) */
  uSpot: IUniform<Vector4>;
  /** the colour the rest fades to, as the screen shows it (sRGB) */
  uSpotColor: IUniform<Color>;
}

/** One spotlight for the whole scene. */
export const SPOT: SpotUniforms = {
  uSpot: { value: new Vector4(0, 0, 0, 0) },
  uSpotColor: { value: new Color(0.95, 0.94, 0.92) },
};

/** How far the rest fades at full strength, and how soft the circle's edge is (a share of the radius). */
export const SPOT_FADE = 0.88;
const EDGE = 0.22;

const patched = new WeakSet<Material>();

type Patchable = Material & { isMeshStandardMaterial?: boolean; isMeshBasicMaterial?: boolean; isMeshLambertMaterial?: boolean; isMeshPhongMaterial?: boolean };

const VERTEX = `
{
  vec4 spotP = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
  spotP = instanceMatrix * spotP;
  #endif
  vSpotXZ = (modelMatrix * spotP).xz;
}`;

const FRAGMENT = `
if (uSpot.w > 0.0) {
  float spotK = smoothstep(uSpot.z, uSpot.z * ${(1 + EDGE).toFixed(2)} + 2.0, distance(vSpotXZ, uSpot.xy)) * uSpot.w;
  float spotL = dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(spotL), uSpotColor, 0.66), spotK);
}`;

/** Add the spotlight to a material, after whatever shader changes it already has. */
export function addSpotlight(material: Material): void {
  const m = material as Patchable;
  if (patched.has(m) || !(m.isMeshStandardMaterial || m.isMeshBasicMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial)) return;
  patched.add(m);
  const before = m.onBeforeCompile;
  const key = m.customProgramCacheKey;
  m.onBeforeCompile = (shader, renderer) => {
    before.call(m, shader, renderer);
    Object.assign(shader.uniforms, SPOT);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vSpotXZ;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>${VERTEX}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec4 uSpot;\nuniform vec3 uSpotColor;\nvarying vec2 vSpotXZ;')
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>${FRAGMENT}`);
  };
  // three's own key is the text of onBeforeCompile, which is now ours: keep the one it had
  const own = key !== Material.prototype.customProgramCacheKey;
  m.customProgramCacheKey = () => `${own ? key.call(m) : before.toString()}|spot`;
  m.needsUpdate = true;
}

/** Give every mesh under `root` the spotlight (cheap when they have it: call it before each frame). */
export function spotlightTree(root: Object3D): void {
  root.traverse((o) => {
    const mesh = o as Object3D & { isMesh?: boolean; material?: Material | Material[] };
    if (!mesh.isMesh || o.userData.noSpotlight || !mesh.material) return;
    for (const mat of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) addSpotlight(mat);
  });
}

/** Light a circle: its centre in metres east and north of the model's centre, its radius, and the strength (0 to 1). */
export function setSpot(e: number, n: number, radius: number, strength: number): void {
  SPOT.uSpot.value.set(e, -n, radius, Math.max(0, Math.min(1, strength)) * SPOT_FADE);
}

/** The colour the rest fades to (the theme's `--spot`, a shade darker than the page), as #rrggbb. */
export function setSpotColor(css: string): void {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(css.trim());
  if (!m) return;
  // the shader mixes on the screen's colours: store the sRGB numbers as they are
  SPOT.uSpotColor.value.setRGB(parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255, LinearSRGBColorSpace);
}
