// Surface finishes. One material per finish; colour, glow and highlight are read from each object.
import {
  DoubleSide, MeshBasicNodeMaterial, MeshPhysicalNodeMaterial, MeshStandardNodeMaterial, abs, attribute, dot, float, frontFacing, mix, mx_noise_float,
  normalView, oneMinus, positionLocal, positionViewDirection, positionWorld, pow, time, uniform, vec3, Color
} from '../../vendor/three.js';

const own = (key, start) => uniform(start).onObjectUpdate(({ object }) => object[key]);
export const tint = own('tint', new Color(1, 1, 1));
const glow = own('glow', 0), hi = own('hi', 0), alpha = own('alpha', 1);

const CUT_RED = vec3(0.55, 0.05, 0.028);

const facing = abs(dot(normalView, positionViewDirection));
const edge = pow(oneMinus(facing), 2.4);
const emissive = tint.mul(glow).add(vec3(0.03, 0.40, 0.62).mul(hi).mul(edge.mul(3).add(0.06)));   // selected parts light up along their edges

/** Opaque surface. Faint blotches in colour and gloss keep large surfaces from looking like plastic.
    sectioned: the cut faces of a cutaway part are red */
function solid(rough, metal, wear = 0.10, sectioned = false) {
  const cap = sectioned ? attribute('cap', 'float') : float(0);
  const m = new MeshStandardNodeMaterial({ side: DoubleSide });
  const blotch = mx_noise_float(positionLocal.mul(1.3)).mul(0.65).add(mx_noise_float(positionLocal.mul(7.0)).mul(0.35));
  m.colorNode = mix(tint, CUT_RED, cap).mul(blotch.mul(wear).add(1));
  m.roughnessNode = float(rough).add(blotch.mul(0.12)).clamp(0.06, 1);
  m.metalnessNode = float(metal).mul(oneMinus(cap));
  m.emissiveNode = emissive;
  return m;
}

/** See-through wall of a pipe or vessel: clear towards the viewer, solid at its edges, so the shape stays readable */
function clear(centre, rim, rough) {
  const m = new MeshStandardNodeMaterial({ transparent: true, depthWrite: false });
  m.colorNode = tint;
  m.roughnessNode = float(rough);
  m.metalnessNode = float(0);
  m.opacityNode = mix(float(centre), float(rim), edge).add(hi.mul(0.25));
  m.emissiveNode = emissive;
  return m;
}

function water() {
  const m = new MeshPhysicalNodeMaterial({ transparent: true, depthWrite: false, ior: 1.33 });
  m.colorNode = tint;
  m.roughnessNode = float(0.06);
  m.opacityNode = mix(alpha, float(1), edge);
  return m;
}

/** Atmosphere of a tank: a thin cloud that drifts slowly */
function gas() {
  const m = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  const drift = mx_noise_float(positionWorld.mul(0.55).add(vec3(time.mul(0.10), time.mul(-0.04), time.mul(0.07))));
  m.colorNode = tint;
  m.opacityNode = alpha.mul(drift.mul(0.55).add(1));
  return m;
}

function flame() {
  const m = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  const lick = mx_noise_float(positionLocal.mul(5).sub(vec3(time.mul(9), 0, 0)));
  m.colorNode = mix(vec3(0.9, 0.12, 0.01), vec3(1.0, 0.40, 0.06), facing).mul(lick.mul(0.5).add(1)).mul(glow.mul(2.2));
  m.opacityNode = facing.mul(0.9);
  return m;
}

/** Ship's side: paint outside, light primer inside, so that the machinery stands out in the cutaway view */
function hull() {
  const m = solid(0.5, 0, 0.08);
  m.colorNode = mix(vec3(0.16, 0.17, 0.16), tint, frontFacing.toFloat()).mul(mx_noise_float(positionLocal.mul(0.35)).mul(0.10).add(1));
  return m;
}

export const MAT = {
  paint    : solid(0.46, 0.0),        // painted machinery and structure
  hull     : hull(),
  matt     : solid(0.82, 0.0, 0.16),  // deck paint, floor plates
  steel    : solid(0.42, 0.85),       // bare or galvanised steel
  stainless: solid(0.24, 1.0, 0.05),
  paintCut : solid(0.46, 0.0, 0.10, true),   // the same two on cutaway parts
  steelCut : solid(0.42, 0.85, 0.10, true),
  hot      : solid(0.72, 0.35, 0.30), // uptake: heat-stained steel
  oil      : solid(0.48, 0.0, 0.0),   // crude oil; smoother it would mirror the lamps and look white
  pipe     : clear(0.13, 0.92, 0.12), // pipe with its gas flow shown
  water    : water(),
  gas      : gas(),
  flame    : flame()
};
