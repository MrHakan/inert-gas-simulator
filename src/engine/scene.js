// The two three.js scenes (plant line, ship) and their parts by name
import { Color, InstancedMesh, Matrix4, Mesh, SRGBColorSpace, Scene } from '../../vendor/three.js';
import { MAT } from './materials.js';

export const SCENES = { schem: new Scene(), ship: new Scene() };

const parts = new Map();
export const SCENE = {
  /** o: name, geo, group ('schem' | 'ship'), pos, rot, scl, color [r,g,b] sRGB, finish (see materials.js),
      detail: small part that casts no shadow and is left out when the camera is far away, alpha for gas and water, pick (can be clicked), show: 'cut' | 'whole' (only with or without the cutaway view), parent,
      each: the same part at several places [[x,y,z], …], drawn in one go */
  add(o) {
    const mat = MAT[o.finish || 'paint'], m = o.each ? new InstancedMesh(o.geo, mat, o.each.length) : new Mesh(o.geo, mat);
    o.each?.forEach((p, i) => m.setMatrixAt(i, new Matrix4().makeScale(...o.scl || [1, 1, 1]).setPosition(...p)));
    m.name = o.name;
    m.position.set(...o.pos || [0, 0, 0]);
    m.rotation.set(...o.rot || [0, 0, 0], 'ZYX');
    if (!o.each) m.scale.set(...o.scl || [1, 1, 1]);
    // read by the materials for every object, see materials.js
    m.tint = new Color(); m.glow = 0; m.hi = 0; m.alpha = o.alpha ?? 1;
    paint(m, o.color || [.6, .65, .7]);
    m.finish = o.finish || 'paint'; m.pick = !!o.pick; m.show = o.show;
    m.receiveShadow = !MAT[m.finish].transparent;
    m.castShadow = m.receiveShadow && !o.detail;
    m.detail = !!o.detail;
    parts.set(o.name, m);
    (o.parent || SCENES[o.group]).add(m);
    return m;
  },
  get: name => parts.get(name),
  all: () => parts.values()
};

/** Colour of a part, sRGB values 0..1 */
export function paint(m, [r, g, b]) { m.tint.setRGB(r, g, b, SRGBColorSpace); }
