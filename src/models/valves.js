// Valves in section: butterfly (the disc turns a quarter), check (the flow lifts the flap), globe (the plug leaves its seat)
import { GB, gBox, gCyl, gHandwheel, gLathe, gSph } from '../engine/geometry.js';
import { SCENE } from '../engine/scene.js';
import { VALVES } from '../sim/valves.js';
import { Section } from './cutaway.js';
import { addCut } from './layout.js';
import { C, mk } from './palette.js';

const Q = Math.PI / 2;
/** The models have the pipe along y, "up" along x and the opening towards z. Rotations into a pipe along x, y or z. */
const AXIS = { x: [0, 0, Q], y: [0, 0, 0], z: [-Q, 0, Q] };
const UP = [0, 0, -Q];
const valveSection = cut => new Section(cut, 1.8, 1.45);

function flanges(s, r, half, body) {
  [-1, 1].forEach(k => { const y = k * half; s.ring(r * 1.02, r * 1.62, Math.min(y, y - k * r * 0.17), Math.max(y, y - k * r * 0.17), 20); });
  return s.bolts(r * 1.42, -half - r * 0.07, -half + r * 0.24, 10, r * 0.07).bolts(r * 1.42, half - r * 0.24, half + r * 0.07, 10, r * 0.07).shell(body, r * 0.14, 20);
}
/** Butterfly valve: the shaft runs from front to back, so that the disc is seen from its edge */
function butterflyBody(r, power) {
  return cut => {
    const s = flanges(valveSection(cut), r, r * 0.62, [[r * 1.18, -r * 0.6], [r * 1.18, r * 0.6]]);
    s.add(gCyl(r * 0.20, r * 0.20, r * 0.75, 12), [0, 0, -r * 1.1], [-Q, 0, 0]);
    s.add(gBox(r * 0.75, r * 0.75, r * 0.55), [0, 0, -r * 1.95]);                                   // gearbox
    s.add(gCyl(r * 0.11, r * 0.11, r * 2.5, 10), [r * 0.3, 0, -r * 1.95], UP);                      // spindle up to the wheel
    if (power) {                                                                                 // air actuator with its positioner
      s.add(gLathe([[0, 0], [r * 0.55, r * 0.05], [r * 0.95, r * 0.32], [r * 0.95, r * 0.46], [r * 0.55, r * 0.72], [0, r * 0.78]], 22), [r * 2.0, 0, -r * 1.95], UP);
      s.add(gCyl(r * 1.08, r * 1.08, r * 0.10, 22), [r * 2.34, 0, -r * 1.95], UP).add(gBox(r * 0.7, r * 0.5, r * 0.35), [r * 1.1, 0, -r * 1.55]);
    }
    return s;
  };
}
function geoDisc(r) { const g = new GB(); g.at(gLathe([[0, -r * 0.13], [r * 0.5, -r * 0.09], [r * 0.90, -r * 0.03], [r * 0.90, r * 0.03], [r * 0.5, r * 0.09], [0, r * 0.13]], 24)); g.at(gCyl(r * 0.10, r * 0.10, r * 2.0, 10), [0, 0, -r], [Q, 0, 0]); return g.build(); }
/** Pointer above the wheel: across the pipe = closed, along the pipe = open */
function geoPointer(r) { const g = new GB(); g.add(gBox(r * 0.14, r * 0.34, r * 1.7)); g.at(gCyl(r * 0.2, r * 0.2, r * 0.26, 12), [-r * 0.13, 0, 0], UP); return g.build(); }

/** Check valve. The gas comes from +y and pushes the flap open; a flow the other way presses it onto its seat. */
function checkBody(r) {
  return cut => {
    const s = flanges(valveSection(cut), r, r * 1.35, [[r * 1.14, -r * 1.3], [r * 1.22, -r * 1.0], [r * 1.62, -r * 0.6], [r * 1.62, r * 0.45], [r * 1.22, r * 0.8], [r * 1.14, r * 1.3]]);
    s.ring(r * 0.92, r * 1.4, r * 0.42, r * 0.62, 20);                                             // seat
    s.add(gBox(r * 0.5, r * 0.9, r * 0.9), [r * 1.65, -r * 0.05, -r * 0.45]);                       // bonnet over the hinge
    return s;
  };
}
/** Flap around its hinge pin, with the lever and weight outside the body */
function geoFlap(r) {
  const g = new GB();
  g.at(gCyl(r * 1.02, r * 1.02, r * 0.10, 22), [-r * 1.05, 0, 0]);
  g.at(gBox(r * 1.0, r * 0.12, r * 0.24), [-r * 0.5, r * -0.10, 0]);
  g.at(gCyl(r * 0.09, r * 0.09, r * 2.6, 10), [0, -r * 0.05, -r * 2.0], [Q, 0, 0]);
  g.at(gBox(r * 0.14, r * 1.1, r * 0.12), [0, r * 0.45, -r * 1.95]);
  g.at(gSph(r * 0.28, 14, 10), [0, r * 1.0, -r * 1.95]);
  return g.build();
}
/** Globe valve: the plug sits on a seat in the wall between inlet and outlet */
function globeBody(r) {
  return cut => {
    const s = flanges(valveSection(cut), r, r * 1.5, [[r * 1.14, -r * 1.45], [r * 1.25, -r * 1.05], [r * 1.65, -r * 0.55], [r * 1.65, r * 0.55], [r * 1.25, r * 1.05], [r * 1.14, r * 1.45]]);
    s.add(gBox(r * 0.12, r * 1.05, r * 2.1), [-r * 0.30, r * 0.70, 0]).add(gBox(r * 0.12, r * 1.05, r * 2.1), [-r * 0.30, -r * 0.70, 0]);
    s.add(gBox(r * 0.95, r * 0.12, r * 1.6), [r * 0.75, r * 0.95, 0]).add(gBox(r * 0.95, r * 0.12, r * 1.6), [-r * 0.85, -r * 0.95, 0]);
    s.add(gCyl(r * 0.55, r * 0.42, r * 1.0, 16), [r * 1.45, 0, 0], UP).add(gCyl(r * 0.75, r * 0.75, r * 0.16, 16), [r * 1.75, 0, 0], UP);
    return s;
  };
}
function geoPlug(r) { const g = new GB(); g.at(gCyl(r * 0.34, r * 0.52, r * 0.34, 16), [-r * 0.26, 0, 0], UP); g.at(gCyl(r * 0.13, r * 0.13, r * 2.9, 10), [0, 0, 0], UP); return g.build(); }

/** axis: direction of the pipe. type: 'butterfly', 'control' (butterfly with an air actuator), 'check' or 'globe'.
    The disc and the pointer are red while closed and green while open. twin: moves with that valve of the plant scene. */
export function addValve(key, label, pos, axis, r, group, { type = 'butterfly', tank, twin } = {}) {
  const model = { butterfly: butterflyBody(r, false), control: butterflyBody(r, true), check: checkBody(r), globe: globeBody(r) }[type];
  const body = addCut({ name: 'v.' + key, pos, rot: AXIS[axis], color: type === 'control' ? C.blue : C.valve, group, pick: true }, type + r, model);
  const add = (name, geo, at, rot, color, finish) => SCENE.add({ name: name + '.' + key, geo: mk(name + type + r, () => geo(r)), pos: at, rot, color, finish, parent: body, shadow: name === 'vw' });
  const v = { open: 0, tgt: 0, spin: 0, tank, name: label, body, lamps: [], twins: [], pose() {} };
  if (twin) VALVES[twin].twins.push(v); else VALVES[key] = v;
  if (type === 'check') {
    const flap = add('vd', geoFlap, [r * 1.08, r * 0.36, 0], [0, 0, 0], C.red);
    v.lamps = [flap]; v.pose = () => { flap.rotation.z = v.open * 1.25; };
    return body;
  }
  if (type === 'globe') {
    const plug = add('vd', geoPlug, [0, 0, 0], [0, 0, 0], C.red), wheel = add('vw', q => gHandwheel(q * 1.25, 28), [r * 2.9, 0, 0], UP, C.wheel);
    v.lamps = [plug]; v.pose = () => { plug.position.x = v.open * r * 0.55; wheel.position.x = r * 2.9 + plug.position.x; wheel.rotation.y = v.spin; };
    return body;
  }
  const disc = add('vd', geoDisc, [0, 0, 0], [0, 0, 0], C.red);
  const wheel = type === 'control' ? null : add('vw', q => gHandwheel(q * 1.25, 28), [r * 2.75, 0, -r * 1.95], UP, C.wheel);
  const pointer = add('vp', geoPointer, [r * 3.1, 0, -r * 1.95], [0, 0, 0], C.red);
  v.lamps = [disc, pointer];
  v.pose = () => { disc.rotation.z = v.open * Q; pointer.rotation.x = v.open * Q; if (wheel) wheel.rotation.y = v.spin; };
  return body;
}
