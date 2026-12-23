// Plant layout and builders shared by both scenes
import { gHandwheel, gTube, roundPath } from '../engine/geometry.js';
import { makeMesh } from '../engine/gl.js';
import { M4, V3 } from '../engine/math.js';
import { SCENE, upd } from '../engine/scene.js';
import { geoDisc, geoValveBody } from './equipment.js';
import { C, mk } from './palette.js';
import { VALVES } from '../sim/valves.js';

export const FLOWS  = {};   // key → {pts, len, active, type, speed}
export const PARTS  = {};   // key → {cam:{t,d,th,ph}, nodes:[]}
export const L = {
  boilerX:-40, scrubX:-29, fanX:-19, fanZ:2.3, sealX:-10,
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
export function pipe(name,pts,r,col,group,rnd){
  const g=gTube(roundPath(pts,rnd===undefined?0.85:rnd,6),r,14);
  const n=SCENE.add({name,mesh:makeMesh(g),color:col||C.pipe,group:group||'schem',pick:true,isPipe:true});
  upd(n); return n;
}
export function addValve(key,label,pos,rot,r,group,tankIdx){
  const body=SCENE.add({name:'v.'+key,mesh:mk('vb'+r,()=>geoValveBody(r)),pos,rot:rot||[0,0,0],
                        color:C.valve,group,pick:true});
  const wh=SCENE.add({name:'vw.'+key,mesh:mk('hw'+r,()=>gHandwheel(r*1.25,18)),
                      pos:[0,0,0],rot:[0,0,0],color:C.wheel,group});
  // position indicator — disc above the handwheel (red=closed, green=open)
  const dsc=SCENE.add({name:'vd.'+key,mesh:mk('vd'+r,()=>geoDisc(r)),pos:[0,0,0],rot:[0,0,0],
                       scl:[1.25,0.5,0.42],color:C.red,emis:0.35,group});
  const m=M4.create(); M4.trs(m,pos,rot||[0,0,0],[1,1,1]);
  const wp=[0,0,0]; M4.xfp(wp,m,[0,r*3.35,0]);
  const dp=[0,0,0]; M4.xfp(dp,m,[0,r*4.35,0]);
  wh.pos=wp; wh.rot=(rot||[0,0,0]).slice();
  dsc.pos=dp; dsc.rot=(rot||[0,0,0]).slice();
  upd(body); upd(wh); upd(dsc);
  VALVES[key]={open:0,tgt:0,wheel:wh,disc:dsc,body,name:label,spin:0,
               tank:(tankIdx===undefined?undefined:tankIdx)};
  return body;
}
export function flow(key,pts,opt){
  opt=opt||{};
  const P=roundPath(pts,0.85,6);
  let len=0; const cum=[0];
  for(let k=1;k<P.length;k++){ len+=V3.dist(P[k-1],P[k]); cum.push(len); }
  FLOWS[key]={pts:P,cum,len,active:false,type:opt.type||'ig',speed:opt.speed||1,
              n:opt.n||Math.max(6,Math.round(len*1.5)),size:opt.size||14,r:opt.r||0.22,
              scene:opt.scene||'schem',ph:[]};
  for(let k=0;k<FLOWS[key].n;k++) FLOWS[key].ph.push(k/FLOWS[key].n);
  return FLOWS[key];
}
export function part(key,cam,nodes){ PARTS[key]={cam,nodes:nodes||[]}; }
