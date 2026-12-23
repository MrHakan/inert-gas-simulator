// Inert gas generator: burns gas oil with little excess air, then cools and washes the gas with sea water in the same casing
import { GB, gBox, gCyl, gLathe, gTorus } from '../engine/geometry.js';
import { Section, dish } from './cutaway.js';

const LYING=[0,0,-Math.PI/2], Y=1.55, R=1.12;                               // built around y, lies along x at height Y

export function iggCasing(cut){
  const s=new Section(cut,2.3,1.75);
  s.ring(0.34,R,-2.45,-2.36,24).shell([[R,-2.40],...dish(R,1.95,0.42)],0.06,26);
  s.shell([[0.72,-2.38],[0.72,0.10]],0.07,24).ring(0.66,1.06,0.06,0.13,24);    // combustion chamber, cooling water around it
  [-1.6,-0.4].forEach(y=>s.hoop(R+0.02,0.05,y)); s.ring(R-0.02,R+0.16,0.10,0.24,26).bolts(R+0.09,0.06,0.28,18);
  const all=new Section(cut).join(s,[0,Y,0],LYING);
  all.add(gBox(6.4,0.18,2.8),[0.1,0.09,0]);                                                   // skid
  [-1.8,1.5].forEach(x=>all.add(gBox(0.45,0.62,1.9),[x,0.45,0]));
  all.add(gLathe([[0.34,0],[0.52,0.06],[0.60,0.34],[0.42,0.62],[0,0.66]],20),[-2.45,Y,0],[0,0,Math.PI/2]);   // burner head
  all.add(gCyl(0.09,0.09,0.9,10),[-3.0,Y,0],[0,0,Math.PI/2]).add(gBox(0.75,0.62,0.55),[-2.9,0.50,-0.75]);     // fuel line and pump
  all.add(gCyl(0.58,0.58,0.42,20),[-1.4,0.95,-1.95],[Math.PI/2,0,0]).add(gCyl(0.26,0.26,0.6,14),[-1.4,0.95,-2.5],[Math.PI/2,0,0]);   // air blower and motor
  all.add(gBox(0.36,0.40,0.36),[-1.9,1.25,-1.75]).add(gCyl(0.20,0.20,0.62,12),[-2.66,Y,-1.75],[Math.PI/2,0,0]).add(gCyl(0.20,0.20,0.75,12),[-2.66,Y,-1.75],LYING);
  all.add(gCyl(0.42,0.42,1.0,20),[1.45,2.50,0]).add(gCyl(0.56,0.56,0.10,20),[1.45,3.45,0]);   // gas outlet
  all.add(gBox(0.55,1.45,0.95),[2.95,0.9,0.55]).add(gBox(0.40,0.34,0.05),[2.95,1.25,1.05]);   // control cabinet
  return all;
}
/** Quench sprays, and the demister in front of the outlet */
export function geoIGGSprays(){
  const g=new GB();
  [0.45,0.85].forEach(x=>{
    g.at(gTorus(0.82,0.05,28,8),[x,Y,0],LYING);
    for(let k=0;k<10;k++){ const a=k/10*Math.PI*2, c=Math.cos(a), z=Math.sin(a); g.at(gCyl(0.05,0.03,0.14,8),[x,Y+c*0.80,z*0.80],[Math.atan2(-z,-c),0,0]); }
  });
  for(let k=-5;k<=5;k++) [0.5,-0.5].forEach((t,m)=>g.at(gBox(0.20,0.02,1.5),[1.12+m*0.17,Y+0.35+k*0.12,0],[0,0,t]));
  g.at(gCyl(0.10,0.10,0.9,10),[0.65,Y+0.75,-0.3]);
  return g.build();
}
/** Sea water in the bottom of the washing section */
export function geoIGGWater(){
  const r=R-0.08, half=0.85, x0=0.16, x1=2.0, N=16, pos=[], norm=[], idx=[], top=-r*Math.cos(half);
  const push=(p,n)=>{ pos.push(...p); norm.push(...n); return pos.length/3-1; };
  for(let k=0;k<N;k++){
    const [a,b]=[k,k+1].map(q=>-half+2*half*q/N), at=(x,t)=>[x,-r*Math.cos(t),r*Math.sin(t)], n=[0,-Math.cos((a+b)/2),Math.sin((a+b)/2)];
    const i=[push(at(x0,a),n),push(at(x1,a),n),push(at(x0,b),n),push(at(x1,b),n)]; idx.push(i[0],i[1],i[2],i[1],i[3],i[2]);
    [[x0,-1],[x1,1]].forEach(([x,s])=>idx.push(push([x,top,0],[s,0,0]),push(at(x,a),[s,0,0]),push(at(x,b),[s,0,0])));
  }
  const w=r*Math.sin(half), q=[[x0,-w],[x1,-w],[x0,w],[x1,w]].map(([x,z])=>push([x,top,z],[0,1,0])); idx.push(q[0],q[1],q[2],q[1],q[3],q[2]);
  const g=new GB(); g.at({pos,norm,idx},[0,Y,0]); return g.build();
}
/** Burner flame, from the burner towards +x */
export function geoIGGFlame(){
  const g=new GB();
  g.at(gLathe([[0,0],[0.22,0.05],[0.40,0.55],[0.32,1.25],[0.12,1.95],[0,2.15]],18),[0,0,0],LYING);
  return g.build();
}
