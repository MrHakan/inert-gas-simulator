// The ship herself: hull, decks, superstructure and forecastle. Everything lies at z <= 0 (port half) and is mirrored for the whole ship.
import { GB, gBox, gCyl, gLathe, gRail, gSph, toGeometry } from '../engine/geometry.js';
import { V3, hex2rgb } from '../engine/math.js';
import { SCENE } from '../engine/scene.js';
import { addCut } from './layout.js';
import { Section } from './cutaway.js';
import { C } from './palette.js';

export const SH={ LEN:95, HB:16.5, deckY:6.5, keel:-11.5, floor:-9.4 };       // floor: top of the double bottom
/** Half breadth at t */
export function shHB(t){
  if(t>0.40){ const u=(t-0.40)/0.60; return Math.max(0.35,SH.HB*(1-Math.pow(u,1.85))); }
  if(t<-0.60){ const u=(-t-0.60)/0.40; return Math.max(3.2,SH.HB*(1-0.70*Math.pow(u,1.7))); }
  return SH.HB;
}
/** Keel height at t = -1 (stern) … 1 (bow) */
export function shKeel(t){
  if(t>0.55){ const u=(t-0.55)/0.45; return SH.keel+6.0*u*u; }
  if(t<-0.58){ const u=(-t-0.58)/0.42; return SH.keel+4.4*Math.pow(u,1.8); }
  return SH.keel;
}
/** Height of the deck, which is slightly arched */
export const deckAt=(t,f)=>SH.deckY+0.42*(1-f*f)*(shHB(t)*0.975/SH.HB);

/** build a lofted surface from row arrays; rows[i][j] = [x,y,z] */
function gGrid(rows,flip){
  const R=rows.length, Cn=rows[0].length, p=[],n=[],i=[];
  for(let a=0;a<R;a++)for(let b=0;b<Cn;b++){
    const P=rows[a][b];
    const Pu=rows[Math.min(a+1,R-1)][b], Pd=rows[Math.max(a-1,0)][b];
    const Pr=rows[a][Math.min(b+1,Cn-1)], Pl=rows[a][Math.max(b-1,0)];
    let nv=V3.crs(V3.sub(Pu,Pd),V3.sub(Pr,Pl));
    const l=Math.hypot(nv[0],nv[1],nv[2]);
    nv = l>1e-6 ? [nv[0]/l,nv[1]/l,nv[2]/l] : [0,1,0];
    if(flip) nv=[-nv[0],-nv[1],-nv[2]];
    p.push(P[0],P[1],P[2]); n.push(nv[0],nv[1],nv[2]);
  }
  for(let a=0;a<R-1;a++)for(let b=0;b<Cn-1;b++){ const q=a*Cn+b, w=q+Cn; i.push(q,q+1,w, w,q+1,w+1); }
  return {pos:p,norm:n,idx:i};
}
const N=54, along=f=>Array.from({length:N+1},(_,s)=>f(-1+2*s/N));
/** Frame of the hull at t, from the keel up to the deck edge */
function frame(t){
  const x=t*SH.LEN, hb=shHB(t), ky=shKeel(t), dy=SH.deckY;
  return [[x,ky,0],[x,ky,-hb*0.70],[x,ky+0.35,-hb*0.86],[x,ky+1.25,-hb*0.96],[x,ky+3.0,-hb],[x,dy-4.0,-hb],[x,dy-0.9,-hb*0.998],[x,dy,-hb*0.975]];
}
/** Plate across the ship at x from height y0 to y1, following the frame */
function plate(g,x,y0,y1,th){
  const f=frame(x/SH.LEN).map(([,y,z])=>[y,z]), at=y=>{ for(let k=1;k<f.length;k++) if(y<=f[k][0]){ const [a,b]=[f[k-1],f[k]], q=(y-a[0])/((b[0]-a[0])||1); return a[1]+(b[1]-a[1])*q; } return f.at(-1)[1]; };
  const ys=Array.from({length:9},(_,k)=>y0+(y1-y0)*k/8);
  [-1,1].forEach(s=>{ const pos=[],norm=[],idx=[]; ys.forEach(y=>{ pos.push(x+s*th/2,y,0,x+s*th/2,y,at(Math.max(y,f[0][0]+0.01))); norm.push(s,0,0,s,0,0); });
    for(let k=0;k<8;k++) idx.push(k*2,k*2+1,k*2+2,k*2+1,k*2+3,k*2+2); g.add({pos,norm,idx}); });
}
function geoHull(){
  const g=new GB(); g.add(gGrid(along(frame),true));
  const f=frame(-1), pos=[],norm=[],idx=[];                                           // transom
  f.forEach(([x,y,z])=>{ pos.push(x,y,0,x,y,z); norm.push(-1,0,0,-1,0,0); });
  for(let k=0;k<f.length-1;k++) idx.push(k*2,k*2+1,k*2+2,k*2+1,k*2+3,k*2+2);
  return g.add({pos,norm,idx}).build();
}
const geoDeckPlate=()=>gGrid(along(t=>Array.from({length:7},(_,k)=>[t*SH.LEN,deckAt(t,k/6),-shHB(t)*0.975*k/6])),true);
/** Bulkheads, floors of the double bottom, inner bottom and the flats in the engine room */
function geoInner(){
  const g=new GB(), top=SH.deckY-0.05;
  [-62.4,-54.8,49.4,70].forEach(x=>plate(g,x,x>60?shKeel(x/SH.LEN):SH.floor-0.2,top,0.14));
  for(let x=-76;x<=48;x+=6.2) plate(g,x,shKeel(x/SH.LEN),SH.floor-0.2,0.12);
  g.add(gGrid(Array.from({length:23},(_,k)=>{ const x=-80+k*6, hb=shHB(x/SH.LEN)*0.95; return [[x,SH.floor-0.1,0],[x,SH.floor-0.1,-hb]]; }).filter(r=>r[0][0]<=50),true));
  g.add(gBox(9.5,0.18,8.0,-86.2,-3.5,-4.0));                                           // boiler flat
  return g.build();
}
/** Red faces where the ship is cut along her centre line */
function geoCut(){
  const g=new GB(), strip=(x0,x1,lo,hi)=>{ const M=60,pos=[],norm=[],idx=[]; for(let k=0;k<=M;k++){ const x=x0+(x1-x0)*k/M, t=x/SH.LEN; pos.push(x,lo(t),0.03,x,hi(t),0.03); norm.push(0,0,1,0,0,1); }
    for(let k=0;k<M;k++) idx.push(k*2,k*2+1,k*2+2,k*2+1,k*2+3,k*2+2); g.add({pos,norm,idx}); };
  strip(-95,95,t=>deckAt(t,0)-0.32,t=>deckAt(t,0)+0.02);
  strip(-95,95,t=>shKeel(t),t=>shKeel(t)+0.34);
  strip(-79,50,()=>SH.floor-0.36,()=>SH.floor-0.08);
  strip(-91,-81.5,()=>-3.62,()=>-3.40);
  [[-94.9,shKeel(-1),6.7],[-62.4,SH.floor,6.6],[-54.8,SH.floor,6.6],[49.4,SH.floor,6.6],[70,shKeel(70/95),6.6],[94.8,shKeel(1),6.6]].forEach(([x,a,b])=>g.at(gBox(0.30,b-a,0.05),[x,(a+b)/2,0.02]));
  return g.build();
}

/* ---- superstructure ---- */
const HX=-78, TIERS=[[13.5,11.4],[12.8,11.0],[12.2,10.6],[11.6,10.2],[10.4,12.6]], TH=3.05;          // length and half breadth of each deck
function house(cut){
  const s=new Section(cut), y0=SH.deckY+0.3;
  TIERS.forEach(([w,d],k)=>{
    const y=y0+k*TH;
    s.add(gBox(w,TH,d),[HX,y+TH/2,-d/2]).add(gBox(w+0.9,0.16,d+(k<4?0.9:0)),[HX,y+TH,-(d+(k<4?0.9:0))/2]);
    if(cut) [[w,0.18,0,0.09],[w,0.18,0,TH-0.09],[0.18,TH,-w/2+0.09,TH/2],[0.18,TH,w/2-0.09,TH/2]].forEach(([a,b,x,h])=>s.caps.at(gBox(a,b,0.04),[HX+x,y+h,0.02]));
  });
  const top=y0+5*TH;
  s.add(gCyl(0.20,0.12,6.5,10),[HX+1,top,-0.6]).add(gBox(0.5,0.16,3.2),[HX+1.4,top+3.4,-1.2]).add(gBox(0.4,0.12,2.0),[HX+1.4,top+4.8,-1.0]);   // mast and radars
  s.add(gSph(0.75,14,10),[HX-3.2,top+0.9,-3.4]).add(gBox(4,1.4,3.4),[HX-1.5,top+0.7,-1.7]);
  return s;
}
function geoWindows(){
  const g=new GB(), y0=SH.deckY+0.3;
  TIERS.forEach(([w,d],k)=>{
    const y=y0+k*TH+TH*0.60;
    if(k===4){ g.add(gBox(0.06,1.15,d-0.5,HX+w/2,y,-d/2)); g.add(gBox(w-0.8,1.15,0.06,HX,y,-d)); return; }
    for(let z=0.9;z<d-0.4;z+=1.55) [-1,1].forEach(s=>g.add(gBox(0.06,0.72,0.62,HX+s*w/2,y,-z)));
    for(let x=-w/2+1;x<w/2-0.5;x+=1.7) g.add(gBox(0.62,0.72,0.06,HX+x,y,-d));
  });
  return g.build();
}
/** Funnel casing with the uptakes inside, cut along the centre line */
function funnel(cut){
  const s=new Section(cut), y0=SH.deckY+0.3, X=-87.5, half=new Section(cut,Math.PI,Math.PI/2);
  s.add(gBox(7.6,12.6,cut?4.2:8.4),[X,y0+6.3,cut?-2.1:0]);
  if(cut) [[7.6,0.2,0,0.1],[7.6,0.2,0,12.5],[0.2,12.6,-3.7,6.3],[0.2,12.6,3.7,6.3]].forEach(([a,b,x,h])=>s.caps.at(gBox(a,b,0.04),[X+x,y0+h,0.02]));
  half.shell([[2.9,0],[3.0,0.5],[2.9,7.4],[2.6,8.0]],0.14,28);
  s.join(half,[X,y0+12.6,0],[0,0,0],[1.05,1,1]);
  [[0,0.62],[1.35,0.34],[-1.35,0.34]].forEach(([x,r])=>s.add(gCyl(r,r,9.3,16),[X+x,y0+12.6,-0.9]));
  return s;
}
const band=cut=>new Section(cut,Math.PI,Math.PI/2).shell([[3.03,0],[3.0,2.0]],0.05,28);

function forecastle(cut){
  const s=new Section(cut), t0=0.74, rows=q=>Array.from({length:14},(_,k)=>{ const t=t0+(0.995-t0)*k/13; return q(t,shHB(t)*0.975); }), up=2.5;
  s.add(gGrid(rows((t,hb)=>[[t*95,SH.deckY-0.1,-hb],[t*95,SH.deckY+up,-hb*1.03]]),true));
  s.add(gGrid(rows((t,hb)=>[[t*95,deckAt(t,0)+up,0],[t*95,SH.deckY+up,-hb*1.03]]),true));
  const hb=shHB(t0)*0.99; s.add(gBox(0.14,up+0.2,hb),[t0*95,SH.deckY+up/2,-hb/2]);
  if(cut) s.caps.at(gBox(24,0.22,0.04),[82.3,SH.deckY+up+0.28,0.02]).at(gBox(0.22,up,0.04),[t0*95,SH.deckY+up/2+0.2,0.02]);
  [76,81].forEach(x=>s.add(gCyl(0.55,0.55,2.0,16),[x,SH.deckY+up+0.9,-1.2],[-Math.PI/2,0,0]).add(gBox(1.6,0.8,1.6),[x,SH.deckY+up+0.6,-4.2]));   // windlass
  return s.add(gCyl(0.22,0.12,7,10),[73,SH.deckY+up,0]);                       // foremast
}
function geoPropeller(){
  const g=new GB();
  g.at(gLathe([[0,0],[0.45,0.15],[0.55,0.9],[0.30,1.6],[0,1.8]],18),[-95.2,-8.6,0],[0,0,Math.PI/2]);
  for(let k=0;k<4;k++){ const a=k*Math.PI/2+0.5; g.at(gSph(1,14,8),[-96.0,-8.6+Math.cos(a)*1.55,Math.sin(a)*1.55],[a,0.5,0],[0.09,1.35,0.62]); }
  return g.build();
}
function geoRudder(){ const g=new GB(); g.add(gBox(2.4,5.6,0.42,-98.4,-8.2,0)); g.at(gCyl(0.25,0.25,3.4,12),[-98.0,-5.6,0]); g.add(gBox(5.0,1.2,0.9,-96.6,-4.6,0)); return g.build(); }

export function buildHull(){
  const group='ship', twice=(o,geo)=>{ const n=SCENE.add({...o,group,geo:geo||o.geo}); SCENE.add({...o,group,geo:geo||o.geo,name:o.name+'M',scl:[1,1,-1],show:'whole'}); return n; };
  const twiceCut=(o,key,model)=>{ const n=addCut({...o,group},key,model); SCENE.add({...o,group,geo:n.whole,name:o.name+'M',scl:[1,1,-1],show:'whole'}); return n; };
  twice({name:'hull',geo:toGeometry(geoHull()),color:C.hull,finish:'hull',pick:true});
  twice({name:'deckP',geo:toGeometry(geoDeckPlate()),color:C.deck,finish:'matt'});
  twice({name:'boottop',geo:toGeometry(gGrid(along(t=>{ const x=t*SH.LEN,hb=shHB(t); return [[x,-1.3,-hb*1.002],[x,0.9,-hb*1.002]]; }),true)),color:C.boot});
  SCENE.add({name:'hullinner',geo:toGeometry(geoInner()),color:C.primer,group,show:'cut'});
  SCENE.add({name:'hullcut',geo:toGeometry(geoCut()),color:C.cut,group,show:'cut',shadow:false});
  twiceCut({name:'accom',color:C.white,pick:true},'house',house);
  twice({name:'windows',geo:toGeometry(geoWindows()),color:hex2rgb('#22313c'),finish:'oil',shadow:false});
  addCut({name:'shipfunnel',color:C.dark,group,pick:true},'shipfunnel',funnel);
  addCut({name:'shipfunband',pos:[-87.5,SH.deckY+16.6,0],scl:[1.05,1,1],color:C.red,group},'shipband',band);
  twiceCut({name:'foc',color:C.deck,finish:'paint'},'foc',forecastle);
  const boat=new GB(); boat.at(gSph(1,20,12),[HX-1,SH.deckY+7.6,-12.6],[0,0,0],[3.4,1.25,1.15]); boat.add(gBox(2.6,1.0,1.5,HX-1.6,SH.deckY+8.6,-12.6));
  twice({name:'boat',geo:toGeometry(boat.build()),color:hex2rgb('#d8652a')});
  const rail=new GB(); rail.at(gRail(124,1.1,46),[-6,SH.deckY,-SH.HB*0.965]);
  twice({name:'shiprail',geo:toGeometry(rail.build()),color:C.white});
  SCENE.add({name:'propeller',geo:toGeometry(geoPropeller()),color:C.brass,finish:'steel',group});
  SCENE.add({name:'rudder',geo:toGeometry(geoRudder()),color:C.boot,group});
}
