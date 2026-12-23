// Cargo pumps, their steam turbines and the condenser
import { GB, gBox, gCyl, gLathe, gSph } from '../engine/geometry.js';
import { Section, dish, outward } from './cutaway.js';

const pumpSection=cut=>new Section(cut,2.1,2.25);                 // open towards the front left, where the cameras stand

/* ---------------------------------------------------------------------------
   STEAM TURBINE, vertical shaft — steam expands in the nozzle ring and drives two rows of blades on one wheel
   ------------------------------------------------------------------------- */
export function turbineCasing(cut){
  const s=pumpSection(cut);
  s.add(gBox(1.55,0.20,1.55),[0,0.10,0]).add(gCyl(0.46,0.40,0.34,20),[0,0.20,0]);
  s.shell([[0.24,0.52],[0.62,0.56],[0.80,0.74],[0.80,1.38],[0.74,1.50],[0.74,2.02],[0.60,2.20],[0.22,2.28]],0.07,26);
  s.ring(0.72,0.90,1.42,1.54,26).bolts(0.84,1.38,1.58,16);                                 // casing joint
  s.ring(0.42,0.70,1.88,1.96,26);                                                          // nozzle ring
  for(let k=0;k<26;k++){ const a=k/26*Math.PI*2, x=Math.cos(a)*0.62, z=Math.sin(a)*0.62; if(!s.gone(x,z,0.05)) s.add(gBox(0.13,0.10,0.02),[x,1.69,z],[0,-a+0.6,0]); }  // fixed blades
  // steam chest with its nozzle valves, on the side of the supply pipe
  s.add(gBox(0.52,0.62,0.62),[0.90,1.84,-0.05]).add(gCyl(0.24,0.24,0.55,16),[0.86,2.12,0]).add(gCyl(0.36,0.36,0.09,16),[0.86,2.67,0]);
  for(let k=0;k<3;k++) s.add(gCyl(0.05,0.05,0.26,8),[1.16,1.66+k*0.20,-0.05],[0,0,-Math.PI/2]);
  // exhaust to the condenser
  s.add(gCyl(0.42,0.42,0.72,20),[0,1.03,-0.70],[-Math.PI/2,0,0]).add(gCyl(0.56,0.56,0.10,20),[0,1.03,-1.38],[-Math.PI/2,0,0]);
  // top bearing, governor and overspeed trip
  s.add(gCyl(0.24,0.20,0.34,18),[0,2.26,0]).add(gCyl(0.15,0.15,0.22,14),[0,2.60,0]).add(gSph(0.10,12,8),[0.26,2.68,-0.2]);
  s.add(gCyl(0.09,0.09,0.40,10),[-0.62,2.02,-0.45],[0,0,0.3]);
  return s;
}
export function geoTurbRotor(){
  const g=new GB();
  g.at(gCyl(0.12,0.12,2.35,14),[0,0.10,0]);
  g.at(gLathe([[0.12,1.52],[0.26,1.56],[0.50,1.60],[0.50,1.82],[0.26,1.86],[0.12,1.90]],26));
  [1.80,1.60].forEach((y,q)=>{ for(let k=0;k<34;k++){ const a=k/34*Math.PI*2; g.at(gBox(0.15,0.10,0.022),[Math.cos(a)*0.56,y,Math.sin(a)*0.56],[0,-a,0.35*(q?1:-1)]); } });
  return g.build();
}
/** Vertical shaft and couplings between turbine and pump */
export function geoPumpShaft(h){
  const g=new GB();
  g.at(gCyl(0.10,0.10,h,12),[0,0,0]);
  [h*0.90,h*0.04].forEach(y=>{ g.at(gCyl(0.22,0.22,0.08,16),[0,y,0]); g.at(gCyl(0.22,0.22,0.08,16),[0,y+0.10,0]); });
  if(h>3) g.at(gCyl(0.20,0.20,0.30,14),[0,h*0.48,0]).at(gBox(1.3,0.10,0.22),[0,h*0.5,-0.1]);   // intermediate bearing
  return g.build();
}
/* ---------------------------------------------------------------------------
   CARGO PUMP, vertical centrifugal — oil enters the eye from below, the impeller throws it into the volute
   ------------------------------------------------------------------------- */
export const PUMP={out:-0.835, y:0.72, len:1.72, suck:0.62};       // discharge: z, height, reach; direction of the suction nozzle
export function cargoPumpCasing(cut){
  const s=pumpSection(cut);
  s.add(gBox(1.9,0.10,1.7),[0,0.05,0]);
  s.shell([[0.50,0.10],[0.64,0.14],[0.64,0.50]],0.05,24).ring(0.30,0.66,0.46,0.51,24);       // suction chamber and the eye
  s.add(gCyl(0.24,0.24,0.62,16),[Math.cos(PUMP.suck)*0.55,0.32,Math.sin(PUMP.suck)*0.55],outward(PUMP.suck));
  s.add(gCyl(0.36,0.36,0.08,16),[Math.cos(PUMP.suck)*1.12,0.32,Math.sin(PUMP.suck)*1.12],outward(PUMP.suck));
  s.scroll({r0:0.62,r1:1.05,y0:0.50,y1:0.94,w:0.05,bottom:0.32,top:0.16,len:PUMP.len,bore:0.28,flange:0.42});
  s.shell([[0.44,0.93],[0.34,1.08],[0.32,1.36]],0.10,18).ring(0.12,0.42,1.34,1.42,18).bolts(0.36,1.32,1.47,6,0.025);   // stuffing box
  return s;
}
export function geoPumpImpeller(){
  const g=new GB();
  g.at(gLathe([[0.12,0.86],[0.52,0.84],[0.56,0.82],[0.56,0.79],[0.20,0.76],[0.12,0.60]],26));   // back plate and hub
  g.at(gLathe([[0.30,0.52],[0.33,0.52],[0.56,0.62],[0.56,0.65],[0.31,0.55]],26));              // front plate with the eye
  for(let k=0;k<7;k++){ const a=k/7*Math.PI*2; g.at(gBox(0.36,0.17,0.03),[Math.cos(a)*0.39,0.715,Math.sin(a)*0.39],[0,-a+0.7,0]); }
  g.at(gCyl(0.10,0.10,0.75,12),[0,0.80,0]);
  return g.build();
}
/* ---------------------------------------------------------------------------
   PUMP ROOM PLATFORM / STAGING
   ------------------------------------------------------------------------- */
export function geoPumpDeck(w,d){
  const g=new GB();
  g.add(gBox(w,0.16,d,0,0,0));
  // grating ribs
  for(let k=0;k<=Math.round(w/1.2);k++) g.add(gBox(0.09,0.20,d,-w/2+k*1.2,-0.10,0));
  // edge profile
  g.add(gBox(w,0.28,0.14,0,-0.06,-d/2));
  g.add(gBox(w,0.28,0.14,0,-0.06, d/2));
  return g.build();
}
/* ---------------------------------------------------------------------------
   CARGO MANIFOLD — hose / loading-arm connection station
   ------------------------------------------------------------------------- */
export function geoManifold(n){
  const g=new GB();
  n=n||3;
  for(let k=0;k<n;k++){
    const x=(k-(n-1)/2)*1.7;
    g.at(gCyl(0.40,0.40,3.0,16),[x,1.55,-1.5],[Math.PI/2,0,0]);
    [-1.62,-1.44,1.44].forEach(z=>g.at(gCyl(0.56,0.56,0.12,16),[x,1.55,z],[Math.PI/2,0,0]));
    for(let q=0;q<8;q++){ const a=q*Math.PI/4; g.at(gCyl(0.035,0.035,0.42,6),[x+Math.cos(a)*0.49,1.55+Math.sin(a)*0.49,-1.68],[Math.PI/2,0,0]); }
    // valve body
    g.at(gLathe([[0.42,-0.42],[0.56,-0.30],[0.56,0.30],[0.42,0.42]],16),[x,1.55,0.2],[Math.PI/2,0,0]);
    g.at(gCyl(0.09,0.09,0.95,10),[x,2.0,0.2]); g.at(gCyl(0.42,0.42,0.05,20),[x,2.9,0.2]);
    [-1.0,1.0].forEach(z=>g.add(gBox(0.5,1.1,0.16,x,0.6,z)));
  }
  g.at(gCyl(0.44,0.44,n*1.7,18),[-n*0.85,1.55,1.0],[0,0,-Math.PI/2]);          // header behind the connections
  // drip tray
  const w=n*1.7+1.0;
  g.add(gBox(w,0.08,3.8,0,0.05,0));
  [-1.9,1.9].forEach(z=>g.add(gBox(w,0.34,0.06,0,0.20,z)));
  [-1,1].forEach(k=>g.add(gBox(0.06,0.34,3.8,k*w/2,0.20,0)));
  return g.build();
}
/* ---------------------------------------------------------------------------
   CONDENSER — exhaust steam condenses on tubes with sea water inside
   ------------------------------------------------------------------------- */
const LYING=[0,0,-Math.PI/2];                                                 // built around y, lies along x
export function condenserShell(cut){
  const s=new Section(cut,2.2,-1.75);                                          // seen from the other side of the plant
  s.shell([...dish(1.15,0.45,-0.42).reverse(),...dish(1.15,3.35,0.42)],0.07,26).ring(1.12,1.30,0.42,0.54,26).ring(1.12,1.30,3.26,3.38,26);
  s.ring(0.0,1.10,0.56,0.62,26).ring(0.0,1.10,3.18,3.24,26);                    // tube plates
  const all=new Section(cut).join(s,[0,0,0],LYING);
  all.add(gCyl(0.52,0.52,0.55,20),[1.9,1.05,0]).add(gCyl(0.28,0.28,0.55,14),[1.9,-1.55,0]);   // steam in, condensate out
  [0.9,2.9].forEach(x=>all.add(gBox(0.30,0.55,1.5),[x,-1.25,0]));
  return all.add(gCyl(0.24,0.24,0.6,14),[0.2,0.75,0.2]).add(gCyl(0.24,0.24,0.6,14),[3.6,0.75,0.2]);
}
export function geoCondenserTubes(){
  const g=new GB();
  for(let q=-4;q<=2;q++) for(let k=-5;k<=5;k++){ const y=q*0.21+0.05, z=k*0.18+(q&1)*0.09; if(Math.hypot(y,z)<0.98) g.at(gCyl(0.055,0.055,2.6,8),[0.6,y,z],LYING); }
  return g.build();
}
