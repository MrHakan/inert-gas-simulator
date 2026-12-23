// Cutaway parts, like the sectioned machines in a training centre: a sector is taken out of the shell and the cut edges are red
import { GB, gBox, gCyl, gLathe, gTorus } from '../engine/geometry.js';

const TURN = Math.PI * 2;

/** Rotation that points the y axis of a part horizontally outwards at angle a (x = cos, z = sin) */
export const outward = a => [Math.PI / 2, Math.PI / 2 - a, 0];
/** Quarter ellipse from the wall (r, y) up or down to the axis at height y + h: the dished end of a vessel */
export const dish = (r, y, h, n = 9) => Array.from({ length: n + 1 }, (_, k) => {
  const t = k / n * Math.PI / 2; return [r * Math.cos(t), y + h * Math.sin(t)];
});

/** Collects the body in its own colour and the red cut faces. Without a cut the part is closed and solid. */
export class Section {
  /** open: width of the sector taken out, at: its middle (rad) */
  constructor(cut, open = 2.3, at = 2.0) {
    this.cut = cut; this.body = new GB(); this.caps = new GB();
    this.from = cut ? at + open / 2 : 0; this.to = cut ? at - open / 2 + TURN : TURN;
    this.at = at; this.open = open;
  }
  /** Is the direction (x, z) inside the sector that is taken out? */
  gone(x, z, margin = 0) {
    if (!this.cut) return false;
    const d = Math.atan2(z, x) - this.at;
    return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < this.open / 2 + margin;
  }
  /** Shell of revolution: outer profile [[r, y], …] from the bottom up and its wall thickness */
  shell(prof, wall, seg = 28) {
    const n = prof.map((_, j) => {
      const a = prof[Math.max(j - 1, 0)], b = prof[Math.min(j + 1, prof.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    });
    this.body.add(gLathe(prof, seg, this.from, this.to));
    if (!this.cut) return this;
    const inner = prof.map(([r, y], j) => [Math.max(r - n[j][0] * wall, 0), y - n[j][1] * wall]);
    const back = gLathe(inner, seg, this.from, this.to);
    this.body.add({ ...back, norm: back.norm.map(v => -v) });
    this.face(prof.map((o, j) => [o, inner[j]]));
    [0, prof.length - 1].forEach(j => { if (prof[j][0] > 0.01) this.body.add(gLathe([inner[j], prof[j]], seg, this.from, this.to)); });
    return this;
  }
  /** Red faces at both ends of the sector; strip: pairs of [r, y] points */
  face(strip) { this.faceAt(this.from, -1, strip); this.faceAt(this.to, 1, strip); }
  faceAt(a, s, strip) {
    const c = Math.cos(a), z = Math.sin(a), pos = [], norm = [], idx = [];
    strip.forEach(pair => pair.forEach(([r, y]) => { pos.push(r * c, y, r * z); norm.push(-z * s, 0, c * s); }));
    for (let k = 0; k < strip.length - 1; k++) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
    this.caps.add({ pos, norm, idx });
  }
  /** Solid ring of rectangular section r0…r1, y0…y1 (flange, plate, stiffener) */
  ring(r0, r1, y0, y1, seg = 28) {
    this.body.add(gLathe([[r0, y0], [r1, y0], [r1, y1], [r0, y1], [r0, y0]], seg, this.from, this.to));
    if (this.cut) this.face([[[r1, y0], [r0, y0]], [[r1, y1], [r0, y1]]]);
    return this;
  }
  /** Bolts on a flange */
  bolts(R, y0, y1, n, r = 0.03) {
    for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * TURN, x = Math.cos(a) * R, z = Math.sin(a) * R; if (!this.gone(x, z, 0.06)) this.add(gCyl(r, r, y1 - y0, 6), [x, y0, z]); }
    return this;
  }
  /** Round ring around the shell */
  hoop(R, r, y) { this.body.at(gTorus(R, r, 28, 8, this.from, this.to), [0, y, 0]); return this; }
  /** Any other geometry */
  add(geo, pos, rot, scl) { this.body.at(geo, pos, rot, scl); return this; }
  /** Another section, moved into place */
  join(s, pos, rot, scl) { this.body.at(s.body.build(), pos, rot, scl); this.caps.at(s.caps.build(), pos, rot, scl); return this; }
  /** Scroll casing around the y axis: grows from radius r0 to r1 and leaves towards +x at z = -(r0 + r1) / 2.
      bottom, top: radius of the openings in the side plates; len: where the outlet flange stands */
  scroll({ r0, r1, y0, y1, w, bottom, top, len, bore, flange }) {
    const N = 72, a0 = -Math.PI / 2, rad = k => r0 + (r1 - r0) * k / N, ang = k => a0 + k / N * TURN;
    const prof = r => [[bottom, y0], [r, y0], [r, y1], [top, y1], [top, y1 - w], [r - w, y1 - w], [r - w, y0 + w], [bottom, y0 + w], [bottom, y0]];
    const strip = r => [[[bottom, y0], [bottom, y0 + w]], [[r, y0], [r - w, y0 + w]], [[r, y1], [r - w, y1 - w]], [[top, y1], [top, y1 - w]]];
    const pos = [], norm = [], idx = [], gone = k => this.gone(Math.cos(ang(k + 0.5)), Math.sin(ang(k + 0.5)));
    for (let k = 0; k < N; k++) {
      if (gone(k)) continue;
      if (k > 0 && gone(k - 1)) this.faceAt(ang(k), -1, strip(rad(k)));
      if (k < N - 1 && gone(k + 1)) this.faceAt(ang(k + 1), 1, strip(rad(k + 1)));
      const A = prof(rad(k)), B = prof(rad(k + 1));
      for (let j = 0; j < A.length - 1; j++) {
        const dr = A[j + 1][0] - A[j][0], dy = A[j + 1][1] - A[j][1], l = Math.hypot(dr, dy) || 1, i = pos.length / 3;
        [[A[j], k], [A[j + 1], k], [B[j], k + 1], [B[j + 1], k + 1]].forEach(([[r, y], q]) => {
          const c = Math.cos(ang(q)), s = Math.sin(ang(q)); pos.push(r * c, y, r * s); norm.push(dy / l * c, -dr / l, dy / l * s);
        });
        idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
      }
    }
    this.body.add({ pos, norm, idx });
    const z = -(r0 + r1) / 2, y = (y0 + y1) / 2, half = len * 0.55;
    this.add(gBox(half, y1 - y0, r1 - r0), [half / 2, y, z]);
    this.add(gCyl(Math.max(r1 - r0, y1 - y0) * 0.56, bore, len - half, 20), [half, y, z], [0, 0, -Math.PI / 2]);
    this.add(gCyl(flange, flange, 0.10, 20), [len - 0.10, y, z], [0, 0, -Math.PI / 2]);
    return this;
  }
  build() {
    const g = new GB(); g.add(this.body.build());
    const solid = g.p.length / 3; g.add(this.caps.build());
    return { ...g.build(), cap: Array.from({ length: g.p.length / 3 }, (_, k) => +(k >= solid)) };
  }
}
