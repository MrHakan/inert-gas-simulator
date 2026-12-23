// Colours and geometry cache
import { toGeometry } from '../engine/geometry.js';
import { hex2rgb } from '../engine/math.js';

export const C = {
  steel : hex2rgb('#9da2a6'), steelD: hex2rgb('#5f666d'), steelL: hex2rgb('#c9cdd0'),
  pipe  : hex2rgb('#a9b1b6'), pipeD : hex2rgb('#8d979d'),
  green : hex2rgb('#3d7f5c'), greenD: hex2rgb('#2a5a42'),
  yellow: hex2rgb('#d6a31e'), yellowD:hex2rgb('#a87f18'),
  scrub : hex2rgb('#b3c3ca'), scrubD: hex2rgb('#a7b0b5'),
  red   : hex2rgb('#b0362d'), maroon: hex2rgb('#7d3b30'),
  dark  : hex2rgb('#3a3f45'), deck  : hex2rgb('#6a3a30'),
  hull  : hex2rgb('#2b323b'), boot  : hex2rgb('#8c3128'),
  white : hex2rgb('#e6e6e0'), blue  : hex2rgb('#3a6ea6'),
  valve : hex2rgb('#6d757c'), wheel : hex2rgb('#b0362d'),
  water : hex2rgb('#2a7393'), waterL: hex2rgb('#3f9cc0'),
  gasIG : hex2rgb('#2fd6bd'), gasHC : hex2rgb('#ff8a2b'), gasAir: hex2rgb('#d6ecff'),
  gasFlu: hex2rgb('#6b655f'), rust  : hex2rgb('#8a6a50'), ins   : hex2rgb('#d5d7d6'),
  copper: hex2rgb('#a9683c'), packing: hex2rgb('#cfc8b4'),
  brass : hex2rgb('#b8914a'), cut   : hex2rgb('#c4402e'), primer: hex2rgb('#8d9793'),
  igg   : hex2rgb('#5c7f95'), pump  : hex2rgb('#2f6f86'), turbine: hex2rgb('#6f7a84'), cargo : hex2rgb('#3d6f52'),
  slop  : hex2rgb('#7a5a3c'), tankIn: hex2rgb('#8b8f8c')
};

/* do not build the same geometry over and over */
const GEO = {};
export function mk(key,fn){ return GEO[key]??=toGeometry(fn()); }
