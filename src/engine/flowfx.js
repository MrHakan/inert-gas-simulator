// Moving gas, steam, cargo and water: streaks in the pipes, clouds in the tanks, plumes at the vents, spray in the scrubber
import {
  BufferAttribute, Color, Mesh, MeshBasicNodeMaterial, PlaneGeometry, SRGBColorSpace, SpriteNodeMaterial, Vector3, abs, attribute, dot,
  float, fract, hash, instanceIndex, length, max, mix, mx_noise_float, normalView, oneMinus, positionViewDirection, positionWorld, pow, sin, smoothstep, time, uniform,
  uv, vec2, vec3
} from '../../vendor/three.js';
import { FLOWS } from '../models/layout.js';
import { C } from '../models/palette.js';
import { gTube, toGeometry } from './geometry.js';
import { hex2rgb } from './math.js';
import { SCENES } from './scene.js';

const GASCOL = { bubbles: hex2rgb('#eafcff'), flue: C.gasFlu, ig: C.gasIG, hc: C.gasHC, air: C.gasAir, vent: C.gasIG, tank: C.gasIG,
                 water: C.waterL, steam: hex2rgb('#f2f7fc'), oil: hex2rgb('#c98a3c') };
const own = (key, start) => uniform(start).onObjectUpdate(({ object }) => object[key]);
const tint = own('tint', new Color()), run = own('run', 0), dir = own('dir', 1), rate = own('rate', 1), dense = own('dense', 1);

/* ---------- streaks: bullet-shaped heads with a fading tail, so that a still picture shows the direction too ---------- */
const GAP = 2.4;                                                  // distance between two heads (m)
const facing = abs(dot(normalView, positionViewDirection));
const streak = (() => {
  const m = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  const swirl = mx_noise_float(positionWorld.mul(2.2)).mul(0.25);
  const d = attribute('along', 'float').sub(run).div(GAP).sub(facing.mul(dir).mul(0.20)).add(swirl.mul(0.25));
  const x = mix(oneMinus(fract(d)), fract(d), dir.mul(0.5).add(0.5));
  const body = pow(x, 2.2).mul(smoothstep(1.0, 0.94, x));
  m.colorNode = tint.mul(body.mul(0.9).add(0.55));
  m.opacityNode = body.mul(0.95).add(0.16).mul(smoothstep(0.0, 0.55, facing)).mul(rate.mul(0.5).add(0.5)).mul(dense);
  return m;
})();

function tube(F) {
  const raw = gTube(F.pts, Math.max(F.r * 1.25, 0.07), 16, false), ring = 17;
  const g = toGeometry(raw);
  g.setAttribute('along', new BufferAttribute(new Float32Array(raw.pos.length / 3).map((_, k) => F.cum[Math.floor(k / ring)]), 1));
  return new Mesh(g, streak);
}

/* ---------- soft sprites ---------- */
const rnd = n => hash(instanceIndex.mul(7).add(n));
const quad = new PlaneGeometry(1, 1);
const puff = oneMinus(length(uv().sub(0.5)).mul(2)).clamp(0, 1);

function sprites(position, size, opacity) {
  const m = new SpriteNodeMaterial({ transparent: true, depthWrite: false });
  m.positionNode = position; m.scaleNode = size; m.colorNode = tint; m.opacityNode = opacity;
  return m;
}
const half = own('half', new Vector3()), high = own('high', 1), wide = own('wide', 1);

/** Gas drifting about in a tank: a box of half size `half` around the object */
const drift = k => sin(time.mul(rnd(k).mul(0.35).add(0.12)).add(rnd(k + 1).mul(6.283)));
const CLOUD = sprites(vec3(drift(1), drift(3), drift(5)).mul(half), rnd(9).mul(0.45).add(0.35).mul(max(half.x.div(1.8), 1)), puff.mul(puff).mul(0.34));

/** Jet of gas from a vent, `high` metres: narrow and fast at the mouth, wide and thin above */
const PLUME = (() => {
  const life = fract(time.mul(rate.mul(0.35).add(0.15)).add(rnd(0)));
  const side = vec2(rnd(1).sub(0.5), rnd(2).sub(0.5)).mul(life.mul(high).mul(0.42).add(0.12));
  return sprites(vec3(side.x.add(life.mul(life).mul(high).mul(0.35)), life.mul(high), side.y), life.mul(0.42).add(0.07).mul(high),
    puff.mul(pow(oneMinus(life), 1.6)).mul(smoothstep(0, 0.06, life)).mul(0.55));
})();

/** Water falling through the scrubber, from height `high` down to the object */
const SPRAY = (() => {
  const fall = fract(time.mul(rnd(0).mul(0.5).add(0.9)).add(rnd(1)));
  const r = rnd(2).sqrt().mul(wide), a = rnd(3).mul(6.283);
  return sprites(vec3(sin(a).mul(r), high.mul(oneMinus(fall.mul(fall).add(fall).mul(0.5))), sin(a.add(1.571)).mul(r)), vec2(0.045, 0.42), puff.mul(0.75));
})();

/** Gas bubbling up through water, spreading out to a ring of radius `wide` */
const BUBBLES = (() => {
  const rise = fract(time.mul(rnd(0).mul(0.5).add(0.9)).add(rnd(1))), a = rnd(2).mul(6.283).add(sin(time.mul(3).add(rnd(4).mul(6.283))).mul(0.12));
  const r = mix(float(0.36), wide.mul(rnd(3).mul(0.6).add(0.4)), rise.sqrt()), q = length(uv().sub(0.5)).mul(2);
  return sprites(vec3(sin(a).mul(r), high.mul(rise), sin(a.add(1.571)).mul(r)), rnd(5).mul(0.10).add(0.06).mul(rise.mul(0.7).add(0.6)),
    smoothstep(1.0, 0.86, q).mul(smoothstep(0.35, 0.9, q).mul(0.75).add(0.18)));
})();

function cluster(material, count, at, o) {
  const m = new Mesh(quad, material);
  m.count = count; m.frustumCulled = false; m.position.set(...at);
  return Object.assign(m, o);
}
const plume = ([x, y, z], high) => cluster(PLUME, 46, [x, y, z], { high });

/** Creates the meshes of every flow registered with flow() */
export function buildFlows() {
  for (const k in FLOWS) {
    const F = FLOWS[k], a = F.pts[0], b = F.pts.at(-1), s = SCENES[F.scene];
    const lo = [0, 1, 2].map(i => Math.min(...F.pts.map(p => p[i]))), up = [0, 1, 2].map(i => Math.max(...F.pts.map(p => p[i])));
    if (F.type === 'tank') F.fx = [cluster(CLOUD, 26, lo.map((v, i) => (v + up[i]) / 2), { half: new Vector3(...lo.map((v, i) => (up[i] - v) / 2)) })];
    else if (F.type === 'water') F.fx = F.layers.map(([y, high, wide = 1.45]) => cluster(SPRAY, Math.round((60 + 60 * high) * wide / 1.45), [a[0], y, a[2]], { high, wide }));
    else if (F.type === 'bubbles') F.fx = [cluster(BUBBLES, 70, a, { high: b[1] - a[1], wide: F.r })];
    else if (F.type === 'vent') F.fx = F.len > 4 ? [tube(inside(F)), plume([b[0], b[1] - 1.6, b[2]], 6)] : [plume(a, 3.2)];
    else F.fx = k === 'vent' ? [tube(F), plume([b[0], b[1] - 0.7, b[2]], 3.6)] : [tube(F)];
    F.fx.forEach(m => { m.visible = false; m.tint = new Color(); m.run = 0; m.dir = 1; m.rate = 1; m.dense = F.type === 'steam' ? 0.45 : 1; s.add(m); });
  }
}
/** The part of a vent flow that runs inside the riser */
function inside(F) {
  const top = F.pts.at(-1), y = top[1] - 2.6;
  return { r: F.r, pts: [F.pts[0], [top[0], y, top[2]]], cum: [0, y - F.pts[0][1]] };
}

export function updateFlows(dt) {
  for (const k in FLOWS) {
    const F = FLOWS[k], q = F.rate ?? 1, c = F.col || GASCOL[F.type] || C.gasIG;
    for (const m of F.fx) {
      m.visible = F.active;
      if (!F.active) continue;
      m.tint.setRGB(...c, SRGBColorSpace);
      m.rate = Math.min(q, 1); m.dir = F.dir || 1;
      m.run = (m.run + dt * 3.6 * F.speed * q * m.dir) % (GAP * 1000);
    }
  }
}
