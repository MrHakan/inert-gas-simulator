// Plant layout and builders shared by both scenes
import { GB, gTube, roundPath, toGeometry } from '../engine/geometry.js';
import { V3 } from '../engine/math.js';
import { SCENE } from '../engine/scene.js';
import { C, mk } from './palette.js';

export const FLOWS  = {};   // key → {pts, len, active, type, speed}
export const PARTS  = {};   // key → {cam:{t,d,th,ph}, nodes:[]}
export const L = {
  boilerX:-40, scrubX:-29, fanX:-19, fanZ:-2.3, sealX:-10,
  mainY:7.0, mainX0:-4.6, mainX1:35.6, pvbZ:3.6, pvbX:-1.8,
  tankW:4.1, slopW:3.6, tankH:5.2, tankD:4.3, tankZ:2.45,
  mastX:35.6, mastTop:13.2,
  pumpZ:-8, pumpX:[-1.6,2.0,5.6], pumpDeckY:2.85,
  manX:16, manZ:-13, condX:-35.5
};
/* Stations: aft to forward — SLOP, 6, 5, 4, 3, 2, 1
   p/s = index into the SIM.tanks array (0-based) */
export const STATIONS = [
  {x: 3.8, lbl:'SLOP', p:12, s:13, slop:true},
  {x: 8.4, lbl:'6',    p:10, s:11},
  {x:13.0, lbl:'5',    p: 8, s: 9},
  {x:17.6, lbl:'4',    p: 6, s: 7},
  {x:22.2, lbl:'3',    p: 4, s: 5},
  {x:26.8, lbl:'2',    p: 2, s: 3},
  {x:31.4, lbl:'1',    p: 0, s: 1}
];
/** rnd: radius of the bends. The pipe is see-through while the gas flow is shown. */
export const pipe=(name,pts,r,color,group,rnd)=>pipes(name,[pts],r,color,group,rnd);
/** Several pipes of one size and colour as one part */
export function pipes(name,paths,r,color,group,rnd=0.85){
  const g=new GB(); paths.forEach(pts=>g.add(gTube(roundPath(pts,rnd,10),r,28)));
  return SCENE.add({name,geo:toGeometry(g.build()),color:color||C.pipe,group,pick:true,finish:'pipe'});
}
/** A part with a cutaway version; model(cut) returns a Section */
export function addCut(o,key,model){
  const n=SCENE.add({...o,geo:mk(key+':whole',()=>model(false).build())});
  n.whole=n.geometry; n.cutaway=mk(key+':cut',()=>model(true).build());
  return n;
}
export function flow(key,pts,opt){
  opt=opt||{};
  const P=roundPath(pts,0.85,10);
  let len=0; const cum=[0];
  for(let k=1;k<P.length;k++){ len+=V3.dist(P[k-1],P[k]); cum.push(len); }
  return FLOWS[key]={pts:P,cum,len,active:false,type:opt.type||'ig',speed:opt.speed||1,r:opt.r||0.22,scene:opt.scene||'schem',layers:opt.layers};
}
export function part(key,cam,nodes){ PARTS[key]={cam,nodes:nodes||[]}; }
