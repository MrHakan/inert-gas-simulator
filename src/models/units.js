// Complete machines, built the same way in both scenes. p: name prefix ('' in the plant scene, 's' in the ship scene)
import { GB, gCyl } from '../engine/geometry.js';
import { SCENE } from '../engine/scene.js';
import {
  PVB, SEAL, boiler, fanCasing, geoBoilerTubes, geoDemister, geoFanBase, geoFanImp, geoFanMotor, geoPVBColumn, geoPVBWater, geoScrubberBed,
  geoScrubberGrid, geoScrubberNoz, geoScrubberSprays, geoSealColumn, geoSealInternals, geoSealWater, pvBreakerPipe, pvBreakerShell, pvValve,
  scrubberShell, sealDipPipe, sealShell, ventHead
} from './equipment.js';
import { geoIGGFlame, geoIGGSprays, geoIGGWater, iggCasing } from './igg.js';
import { addCut, flow } from './layout.js';
import { C, mk } from './palette.js';
import { cargoPumpCasing, geoPumpImpeller, geoPumpShaft, geoTurbRotor, turbineCasing } from './pumps.js';

/** Flow inside a machine; points are measured from its foot */
const inner = (p, group, [x, y, z]) => (key, pts, opt) => flow(p + key, pts.map(q => [q[0] + x, q[1] + y, q[2] + z]), { ...opt, scene: group });

export function scrubber(p, group, pos) {
  const parent = addCut({ name: p + 'scrub', pos, color: C.scrub, group, pick: true }, 'scrub', scrubberShell);
  SCENE.add({ name: p + 'scrubnoz', geo: mk('scrubnoz', geoScrubberNoz), color: C.steelL, finish: 'steel', pick: true, parent });
  SCENE.add({ name: p + 'scrubsprays', geo: mk('scrubsprays', geoScrubberSprays), color: C.blue, parent, shadow: false });
  addCut({ name: p + 'scrubgrid', color: C.steelD, parent, shadow: false }, 'scrubgrid', geoScrubberGrid);
  addCut({ name: p + 'scrubbed', color: C.packing, parent, shadow: false }, 'scrubbed', geoScrubberBed);
  addCut({ name: p + 'demister', color: C.steelL, finish: 'steel', parent, shadow: false }, 'demister', geoDemister);
  SCENE.add({ name: p + 'scrubwater', geo: mk('scrubw', () => { const g = new GB(); g.add(gCyl(1.6, 1.6, 1, 30)); return g.build(); }),
    pos: [0, 1.05, 0], color: C.water, alpha: 0.62, finish: 'water', parent });
  // gas rises, water falls: grey flue gas up to the packed bed, washed inert gas above it
  const f = inner(p, group, pos);
  f('scrubin', [[-3.3, 2.35, 0], [-1.9, 2.35, 0], [-1.0, 2.0, 0.45], [-0.5, 2.9, 0.75], [-0.4, 3.9, 0.75]], { type: 'flue', r: 0.20 });
  f('scrubup', [[-0.2, 5.8, 0.75], [0, 7.3, 0.65], [0.4, 8.4, 0.25], [1.6, 8.55, 0], [3.1, 8.55, 0]], { type: 'ig', r: 0.20 });
  f('scrubspray', [[0, 6.2, 0], [0, 1.4, 0]], { type: 'water', layers: [[5.7, 0.55], [1.4, 1.8]].map(([y, h]) => [y + pos[1], h]) });
  return parent;
}

export function waterSeal(p, group, pos) {
  const parent = addCut({ name: p + 'seal', pos, color: C.yellow, group, pick: true }, 'seal', sealShell);
  addCut({ name: p + 'sealdip', color: C.steelL, parent, shadow: false }, 'sealdip', sealDipPipe);
  SCENE.add({ name: p + 'sealin', geo: mk('sealint', geoSealInternals), color: C.copper, finish: 'steel', parent, shadow: false });
  SCENE.add({ name: p + 'sealwater', geo: mk('sealw', geoSealWater), pos: [0, SEAL.floor, 0], color: C.waterL, alpha: 0.55, finish: 'water', parent });
  SCENE.add({ name: p + 'sealcolumn', geo: mk('sealc', geoSealColumn), pos: [0, SEAL.floor, 0], color: C.waterL, alpha: 0.85, finish: 'water', parent });
  const f = inner(p, group, pos);
  f('sealpath', [[0, 4.7, 0], [0, SEAL.dip, 0]], { type: 'ig', r: 0.20, speed: 0.75 });
  f('sealout', [[0.5, 2.5, 0.45], [SEAL.out, 3.2, 0.1], [SEAL.out, 4.5, 0]], { type: 'ig', r: 0.17, speed: 0.75 });
  f('sealbubbles', [[0, SEAL.dip, 0], [0, SEAL.normal, 0]], { type: 'bubbles', r: 0.95 });
  return parent;
}

export function pvBreaker(p, group, pos) {
  const parent = addCut({ name: p + 'pvbreaker', pos, color: C.white, group, pick: true }, 'pvb', pvBreakerShell);
  addCut({ name: p + 'pvbdip', color: C.steelL, parent, shadow: false }, 'pvbdip', pvBreakerPipe);
  SCENE.add({ name: p + 'pvbwater', geo: mk('pvbw', geoPVBWater), pos: [0, PVB.floor, 0], color: C.waterL, alpha: 0.6, finish: 'water', parent });
  SCENE.add({ name: p + 'pvbcolumn', geo: mk('pvbc', geoPVBColumn), pos: [0, PVB.floor, 0], color: C.waterL, alpha: 0.85, finish: 'water', parent });
  inner(p, group, pos)('pvbbubbles', [[0, PVB.dip, 0], [0, PVB.rest, 0]], { type: 'bubbles', r: 0.55 });
  return parent;
}

export function steamBoiler(p, group, pos) {
  const parent = addCut({ name: p + 'boiler', pos, color: C.steelD, group, pick: true }, 'boiler', boiler);
  SCENE.add({ name: p + 'boilertubes', geo: mk('boilertubes', geoBoilerTubes), color: C.steelL, finish: 'steel', parent, show: 'cut' });
  SCENE.add({ name: p + 'boilerflame', geo: mk('iggfl', geoIGGFlame), pos: [-2.4, 1.6, 0.2], scl: [1.2, 1.5, 1.5], color: C.gasHC, finish: 'flame', parent });
  return parent;
}

export function blower(p, id, group, pos) {
  const parent = addCut({ name: p + 'fan' + id, pos, color: C.green, group, pick: true }, 'fancase', fanCasing);
  SCENE.add({ name: p + 'fanm' + id, geo: mk('fanmot', geoFanMotor), color: C.greenD, pick: true, parent });
  SCENE.add({ name: p + 'fanb' + id, geo: mk('fanbase', geoFanBase), color: C.dark, parent });
  SCENE.add({ name: p + 'fani' + id, geo: mk('fanimp', geoFanImp), color: C.steelL, finish: 'steel', parent, shadow: false });
  return parent;
}

export function gasGenerator(p, group, pos, scl) {
  const parent = addCut({ name: p + 'igg', pos, scl, color: C.igg, group, pick: true }, 'igg', iggCasing);
  SCENE.add({ name: p + 'iggsprays', geo: mk('iggsprays', geoIGGSprays), color: C.steelL, finish: 'steel', parent, shadow: false });
  SCENE.add({ name: p + 'iggwater', geo: mk('iggwater', geoIGGWater), color: C.waterL, alpha: 0.6, finish: 'water', parent });
  SCENE.add({ name: p + 'iggflame', geo: mk('iggfl', geoIGGFlame), pos: [-2.35, 1.55, 0], color: C.gasHC, finish: 'flame', parent });
  return parent;
}

/** Cargo pump at pos with its turbine `high` metres above it */
export function cargoPump(p, id, group, pos, high) {
  const pump = addCut({ name: p + 'pump' + id, pos, color: C.pump, group, pick: true }, 'cpump', cargoPumpCasing);
  SCENE.add({ name: p + 'pumpi' + id, geo: mk('cpumpi', geoPumpImpeller), color: C.brass, finish: 'steel', parent: pump, shadow: false });
  SCENE.add({ name: p + 'pshaft' + id, geo: mk('pshaft' + high, () => geoPumpShaft(high - 1.35)), pos: [0, 1.45, 0], color: C.steelL, finish: 'stainless', parent: pump });
  const turbine = addCut({ name: p + 'turb' + id, pos: [0, high, 0], color: C.turbine, pick: true, parent: pump }, 'turb', turbineCasing);
  SCENE.add({ name: p + 'turbr' + id, geo: mk('turbr', geoTurbRotor), color: C.steelL, finish: 'stainless', parent: turbine, shadow: false });
  return [turbine, pump];
}

export const pvValveOf = (name, group, pos, k) => addCut({ name, pos, scl: [k, k, k], color: C.steelL, finish: 'steel', group, pick: true }, 'pvv', pvValve);
export const ventHeadOf = (name, group, pos, k) => addCut({ name, pos, scl: [k, k, k], color: C.steelL, finish: 'steel', group, pick: true }, 'vhead', ventHead);
