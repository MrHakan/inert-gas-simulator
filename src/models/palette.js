// Colours and mesh cache
import { makeMesh } from '../engine/gl.js';
import { hex2rgb } from '../engine/math.js';

export const C = {
  steel : hex2rgb('#8d9aac'), steelD: hex2rgb('#5b6777'), steelL: hex2rgb('#aab6c6'),
  pipe  : hex2rgb('#78859a'), pipeD : hex2rgb('#59657a'),
  green : hex2rgb('#2f8054'), greenD: hex2rgb('#1d5c3b'),
  yellow: hex2rgb('#d8a622'), yellowD:hex2rgb('#a17c16'),
  scrub : hex2rgb('#a6c8d9'), scrubD: hex2rgb('#77a2b7'),
  red   : hex2rgb('#b8443f'), maroon: hex2rgb('#8f4a47'),
  dark  : hex2rgb('#39424f'), deck  : hex2rgb('#4b5665'),
  hull  : hex2rgb('#2c3744'), boot  : hex2rgb('#6d2a28'),
  white : hex2rgb('#d6dde6'), blue  : hex2rgb('#3f6fa8'),
  valve : hex2rgb('#5a6676'), wheel : hex2rgb('#b8403c'),
  water : hex2rgb('#2f6d94'), waterL: hex2rgb('#4d97c2'),
  gasIG : hex2rgb('#3ee0c8'), gasHC : hex2rgb('#fb923c'), gasAir: hex2rgb('#cfe6f7'),
  gasFlu: hex2rgb('#7c8697'), orange: hex2rgb('#e07b2c'), amber : hex2rgb('#f0a92c'),
  glass : hex2rgb('#6fa8c4'), rust  : hex2rgb('#7a5136'), ins   : hex2rgb('#c9cdd2')
};
/* mesh cache — do not rebuild the same geometry over and over */
const MESH = {};
export function mk(key,fn){ if(!MESH[key]) MESH[key]=makeMesh(fn()); return MESH[key]; }
