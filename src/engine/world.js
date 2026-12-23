// What surrounds the models: light, floor and backdrop of the plant scene; sky and sea of the ship scene
import {
  BufferAttribute, BufferGeometry, Color, DirectionalLight, DoubleSide, HemisphereLight, Mesh, MeshBasicNodeMaterial,
  MeshPhysicalNodeMaterial, MeshStandardNodeMaterial, PMREMGenerator, PlaneGeometry, Scene, SphereGeometry, Vector3, abs, attribute,
  cameraPosition, color, float, fog, fract, fwidth, length, max, min, mix, mx_noise_float, normalize, oneMinus, positionLocal,
  positionWorld, positionWorldDirection, sin, sky, smoothstep, time, transformNormalToView, vec2, vec3
} from '../../vendor/three.js';
import { SH, shHB, shKeel } from '../models/hull.js';
import { UIST } from '../ui/state.js';
import { CAM } from './camera.js';
import { SCENES } from './scene.js';

const hex = h => color(new Color(h));
const suns = {};

/** Sun with a shadow map that follows the camera target, so that shadows are sharp close up and complete from afar */
function sun(scene, dir, tone, strength) {
  const l = new DirectionalLight(tone, strength);
  l.castShadow = true;
  l.shadow.mapSize.set(2048, 2048);
  l.shadow.bias = -0.0004; l.shadow.normalBias = 0.05; l.shadow.radius = 3;
  l.userData.dir = new Vector3(...dir).normalize();
  scene.add(l, l.target);
  return l;
}
/** Keeps the sharp part of the shadow map around the subject. Drawing the map costs as much as the picture itself, so it is
    redrawn when the view moves and otherwise only now and then, for valves and wheels that turn. */
let frames = 0;
export function followSun() {
  const l = suns[UIST.scene], was = l.target.position.clone(), half = Math.min(UIST.scene === 'ship' ? 125 : 62, Math.max(9, CAM.dist * 0.75)), c = l.shadow.camera;
  const texel = half * 2 / l.shadow.mapSize.x, snap = v => Math.round(v / texel) * texel;    // whole texels: edges do not crawl
  l.target.position.set(snap(CAM.tgt[0]), snap(CAM.tgt[1]), snap(CAM.tgt[2]));
  l.position.copy(l.target.position).addScaledVector(l.userData.dir, 180);
  l.shadow.autoUpdate = false;
  if (++frames % 12 === 0 || !was.equals(l.target.position) || c.right !== half) l.shadow.needsUpdate = true;
  if (c.right !== half) { c.left = c.bottom = -half; c.right = c.top = half; c.near = 20; c.far = 380; c.updateProjectionMatrix(); }
}
export const setShadowSize = n => Object.values(suns).forEach(l => {
  if (l.shadow.mapSize.x !== n) { l.shadow.mapSize.set(n, n); l.shadow.map?.dispose(); l.shadow.map = null; l.shadow.needsUpdate = true; }
});

/* ---------- plant scene: a quiet hall with a seamless floor ---------- */
const HALL = { horizon: '#3f474e', zenith: '#14181c' };

/** Backdrop colour in a direction; floor and fog end in the same horizon colour, so no edge is visible */
const hall = dir => mix(hex(HALL.horizon), hex(HALL.zenith), smoothstep(0, 0.55, dir.y));

function buildHall(renderer) {
  const s = SCENES.schem;
  s.backgroundNode = hall(positionWorldDirection);
  s.fogNode = fog(hex(HALL.horizon), smoothstep(90, 330, length(positionWorld.sub(cameraPosition))));
  suns.schem = sun(s, [0.42, 0.80, 0.52], 0xfff0dd, 3.7);
  s.add(new HemisphereLight(0xdfe9f2, 0x4a4640, 0.35));

  const m = new MeshStandardNodeMaterial();
  const p = positionWorld.xz, line = (step, w) => {      // thin lines, faded out before they alias
    const q = p.div(step), d = abs(fract(q.sub(0.5)).sub(0.5)).div(fwidth(q));
    return oneMinus(min(min(d.x, d.y).div(w), 1)).mul(oneMinus(smoothstep(0.15, 0.5, max(fwidth(q).x, fwidth(q).y))));
  };
  const spots = mx_noise_float(vec3(p.mul(0.12), 0)).mul(0.6).add(mx_noise_float(vec3(p.mul(0.9), 3)).mul(0.4));
  m.colorNode = hex('#33393e').mul(spots.mul(0.07).add(1)).mul(oneMinus(max(line(4, 1.1).mul(0.13), line(20, 1.5).mul(0.22))));
  m.roughnessNode = float(0.72).add(spots.mul(0.10));
  const floor = new Mesh(new PlaneGeometry(900, 900), m);
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.33; floor.receiveShadow = true;
  s.add(floor);

  // reflections: a dim room with long light panels, which draw clean highlights along pipes and vessels
  const room = new Scene();
  const walls = new MeshBasicNodeMaterial({ side: DoubleSide });
  const d = positionWorldDirection, panel = (x, w) => smoothstep(w, w * 0.6, abs(d.x.sub(x))).mul(smoothstep(0.30, 0.42, d.y)).mul(smoothstep(0.98, 0.86, d.y));
  walls.colorNode = mix(hex('#4c4a47'), hall(d).mul(1.5), smoothstep(-0.12, 0.10, d.y))
    .add(vec3(1.0, 0.97, 0.92).mul(panel(0.45, 0.16).add(panel(-0.38, 0.11)).mul(9.0))).add(vec3(0.75, 0.86, 1.0).mul(panel(-0.02, 0.05).mul(4.0)));
  room.add(new Mesh(new SphereGeometry(50, 48, 32), walls));
  s.environment = new PMREMGenerator(renderer).fromScene(room, 0.02).texture;
  s.environmentIntensity = 0.85;
}

/* ---------- ship scene: sky, sea ---------- */
const SUN = [0.38, 0.62, 0.68];                    // from the open side, so that it lights the section
const HAZE = '#8fa6b8', DEEP = '#031a24';

const WAVES = [[0.055, 0.021, 0.9, 0.30], [0.031, -0.052, 1.15, 0.22], [-0.018, 0.090, 1.5, 0.13], [0.120, 0.060, 1.9, 0.07]];
const swell = p => WAVES.reduce((h, [kx, kz, w, a]) => h.add(sin(p.x.mul(kx).add(p.y.mul(kz)).add(time.mul(w * 0.7))).mul(a)), float(0));
const slope = p => WAVES.reduce((g, [kx, kz, w, a]) => {
  const c = sin(p.x.mul(kx).add(p.y.mul(kz)).add(time.mul(w * 0.7)).add(Math.PI / 2)).mul(a);
  return g.add(vec2(c.mul(kx), c.mul(kz)));
}, vec2(0));

function buildSky(renderer) {
  const s = SCENES.ship, dir = new Vector3(...SUN).normalize();
  const heaven = d => {
    const k = sky(d);
    k.sunPosition.value.copy(dir); k.showSunDisc.value = 0; k.mieCoefficient.value = 0.004; k.rayleigh.value = 1.4;
    k.cloudCoverage.value = 0.32; k.cloudDensity.value = 0.35;
    return k.rgb.mul(0.42);
  };
  const above = d => normalize(vec3(d.x, max(d.y, 0.012), d.z));
  s.backgroundNode = mix(hex(HAZE), heaven(above(positionWorldDirection)), smoothstep(0.0, 0.16, positionWorldDirection.y));
  s.fogNode = fog(hex(HAZE), smoothstep(260, 900, length(positionWorld.sub(cameraPosition))));
  suns.ship = sun(s, SUN, 0xffefda, 3.1);
  s.add(new HemisphereLight(0xdde6ea, 0x6a6660, 0.55));

  const dome = new Scene(), m = new MeshBasicNodeMaterial({ side: DoubleSide });
  const d = positionWorldDirection;
  m.colorNode = mix(hex('#46626c'), mix(hex(HAZE), heaven(above(d)), smoothstep(0, 0.2, d.y)), smoothstep(-0.05, 0.02, d.y));
  dome.add(new Mesh(new SphereGeometry(50, 48, 32), m));
  s.environment = new PMREMGenerator(renderer).fromScene(dome, 0.01).texture;
  s.environmentIntensity = 0.9;
}

const sea = { surface: null, near: null, face: null };

function buildSea() {
  // grid lines are close together around the ship and far apart at the horizon
  const spread = (n, a, b) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n * 2 - 1; return Math.sign(t) * (Math.abs(t) * a + Math.abs(t) ** 4 * b); });
  const xs = [...spread(180, 170, 1100), -SH.LEN, SH.LEN].sort((a, b) => a - b), zs = spread(120, 90, 1100).filter(z => z >= 0);
  const surface = side => {
    const p = [], i = [], n = xs.length, gap = [];           // gap: distance from the ship's side, negative inside the hull
    zs.forEach(z => xs.forEach(x => { p.push(x, 0, z * side); gap.push(Math.abs(x) > SH.LEN ? 1 : z - shHB(x / SH.LEN)); }));
    for (let r = 0; r < zs.length - 1; r++) for (let c = 0; c < n - 1; c++) { const a = r * n + c; side > 0 ? i.push(a, a + n, a + 1, a + 1, a + n, a + n + 1) : i.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(p.length).map((_, k) => k % 3 === 1 ? 1 : 0), 3));
    g.setAttribute('gap', new BufferAttribute(new Float32Array(gap), 1));
    g.setIndex(i);
    const w = new Mesh(g, water);
    w.receiveShadow = true; w.frustumCulled = false; w.finish = 'sea';
    SCENES.ship.add(w);
    return w;
  };
  const water = new MeshPhysicalNodeMaterial({ ior: 1.33 });
  water.positionNode = positionLocal.add(vec3(0, swell(positionLocal.xz), 0));
  const p = positionWorld.xz, far = smoothstep(60, 420, length(positionWorld.sub(cameraPosition))), blur = max(fwidth(p).x, fwidth(p).y);
  const e = 0.35, rip = q => mx_noise_float(vec3(q.mul(0.33), time.mul(0.22))).mul(0.55).add(mx_noise_float(vec3(q.mul(1.1).add(7), time.mul(0.45))).mul(0.22));
  const h0 = rip(p), ripple = vec2(rip(p.add(vec2(e, 0))).sub(h0), rip(p.add(vec2(0, e))).sub(h0)).div(e).mul(oneMinus(smoothstep(0.15, 1.3, blur)));
  const g = slope(p).add(ripple.mul(0.55));
  water.normalNode = transformNormalToView(normalize(vec3(g.x.negate(), 1, g.y.negate())));
  const crest = smoothstep(-0.5, 0.7, swell(p).add(h0.mul(0.4)));
  water.colorNode = mix(hex(DEEP), hex('#0b4252'), crest);
  water.maskNode = attribute('gap', 'float').greaterThan(0.25);
  water.roughnessNode = mix(float(0.09), float(0.30), far);
  sea.surface = surface(-1); sea.near = surface(1);

  // the water cut by the section plane: everything below the surface except the ship itself
  const v = [], idx = [], depth = 700, quad = (x0, x1, top0, top1, b) => {
    const k = v.length / 3; x0 -= 0.03; x1 += 0.03;                 // a slight overlap: no gaps between the strips
    v.push(x0, top0, 0, x1, top1, 0, x1, b, 0, x0, b, 0); idx.push(k, k + 2, k + 1, k, k + 3, k + 2);
  };
  xs.slice(0, -1).forEach((x, k) => {
    const x1 = xs[k + 1], inside = Math.abs((x + x1) / 2) < SH.LEN;
    if (inside) quad(x, x1, shKeel(Math.max(-1, x / SH.LEN)), shKeel(Math.min(1, x1 / SH.LEN)), -depth);
    else quad(x, x1, 0, 0, -depth);
  });
  const fg = new BufferGeometry();
  fg.setAttribute('position', new BufferAttribute(new Float32Array(v), 3));
  fg.setAttribute('normal', new BufferAttribute(new Float32Array(v.length).map((_, k) => k % 3 === 2 ? 1 : 0), 3));
  fg.setIndex(idx);
  const body = new MeshBasicNodeMaterial({ side: DoubleSide });
  const top = smoothstep(-0.01, 0, positionLocal.y);            // only the upper edge moves with the waves
  body.positionNode = positionLocal.add(vec3(0, swell(vec2(positionLocal.x, 0)).mul(top), 0));
  const y = positionWorld.y, rays = mx_noise_float(vec3(positionWorld.x.sub(y.mul(0.5)).mul(0.10), time.mul(0.08), 0)).mul(smoothstep(-40, 0, y)).mul(0.10);
  body.colorNode = mix(hex('#0a2f3c'), hex('#1a5b6e'), smoothstep(-70, 1, y).pow(1.5)).mul(rays.add(1)).add(hex('#9fd6dd').mul(smoothstep(0.35, 0, abs(y.sub(swell(vec2(positionWorld.x, 0))))).mul(0.5)));
  sea.face = new Mesh(fg, body); sea.face.frustumCulled = false; sea.face.finish = 'sea';
  SCENES.ship.add(sea.face);
}

/** In the cutaway view the sea is cut by the same plane as the ship, so that it does not hide the engine room */
export function showSea() {
  sea.surface.visible = UIST.sea;
  sea.near.visible = UIST.sea && !UIST.cut;
  sea.face.visible = UIST.sea && UIST.cut;
}

export function buildWorld(renderer) { buildHall(renderer); buildSky(renderer); buildSea(); }
