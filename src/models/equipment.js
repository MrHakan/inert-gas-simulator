// Inert gas plant: boiler, scrubber, blowers, deck water seal, P/V breaker, vents and instruments.
// Models that take `cut` return a Section, the others plain geometry.
import { GB, gBox, gCyl, gDome, gLathe, gSph, gTorus } from '../engine/geometry.js';
import { Section, dish, outward } from './cutaway.js';

/* ---------------------------------------------------------------------------
   SCRUBBER TOWER — from the bottom up: water sump, gas inlet through a venturi, lower sprays,
   packed bed on its grid, upper sprays, demister, gas outlet
   ------------------------------------------------------------------------- */
const SCR={R:1.9, sprays:[3.35,6.35], bed:[4.05,5.75], demister:7.55, side:3.6};   // side: angle of the water supply column
export function scrubberShell(cut){
  const s=new Section(cut), R=SCR.R;
  s.ring(R*0.55,R*1.1,0,0.16).ring(R*0.86,R*0.98,0.16,0.95);                          // foundation ring and skirt
  s.shell([...dish(R,1.5,-0.75).reverse(),...dish(R,9.0,1.05)],0.11,36);
  [1.55,3.75,5.95,7.25,8.95].forEach(y=>s.hoop(R+0.02,0.06,y));
  // manholes on the side that stays
  [0.35,4.9].forEach(a=>s.add(gCyl(0.42,0.42,0.26,18),[Math.cos(a)*(R-0.06),6.95,Math.sin(a)*(R-0.06)],outward(a))
                         .add(gCyl(0.52,0.52,0.09,18),[Math.cos(a)*(R+0.16),6.95,Math.sin(a)*(R+0.16)],outward(a)));
  return s;
}
export function geoScrubberNoz(){
  const g=new GB(), R=SCR.R, a=SCR.side, cx=Math.cos(a), cz=Math.sin(a);
  // flue gas inlet at the bottom (-X): venturi throat with its own water ring
  g.at(gLathe([[0.60,0],[0.60,0.18],[0.36,0.52],[0.36,0.72],[0.60,1.10],[0.60,1.45]],24),[-R-1.42,2.35,0],[0,0,-Math.PI/2]);
  g.at(gCyl(0.80,0.80,0.12,24),[-R-1.42,2.35,0],[0,0,-Math.PI/2]);
  g.at(gTorus(0.46,0.07,24,8),[-R-0.80,2.35,0],[0,0,Math.PI/2]);
  // clean gas outlet at the top (+X)
  g.at(gCyl(0.55,0.55,1.55,24,false,false),[R-0.25,8.55,0],[0,0,-Math.PI/2]);
  g.at(gCyl(0.74,0.74,0.12,24),[R+1.22,8.55,0],[0,0,-Math.PI/2]);
  // sea water supply column with a branch to each spray level and to the venturi
  g.at(gCyl(0.17,0.17,6.9,14),[cx*2.75,0.25,cz*2.75]);
  SCR.sprays.forEach(y=>{ g.at(gCyl(0.12,0.12,1.7,12),[cx*2.75,y,cz*2.75],outward(a+Math.PI));
                          g.at(gCyl(0.24,0.24,0.10,14),[cx*2.15,y,cz*2.15],outward(a+Math.PI)); });
  // overboard discharge from the sump
  g.at(gCyl(0.30,0.30,2.0,16),[0.4,1.02,-R*0.62],[-Math.PI/2,0,0]);
  g.at(gCyl(0.44,0.44,0.10,16),[0.4,1.02,-R*0.62-1.9],[-Math.PI/2,0,0]);
  return g.build();
}
/** Spray headers with their nozzles, and the baffle that turns the inlet gas down onto the water */
export function geoScrubberSprays(){
  const g=new GB();
  SCR.sprays.forEach(y=>{
    [0.62,1.32].forEach(r=>{
      g.at(gTorus(r,0.055,28,8),[0,y,0]);
      const n=r<1?6:11;
      for(let k=0;k<n;k++){ const a=k/n*Math.PI*2; g.at(gCyl(0.095,0.03,0.17,10),[Math.cos(a)*r,y-0.20,Math.sin(a)*r]); }
    });
    for(let k=0;k<2;k++){ const a=SCR.side+k*Math.PI/2; g.at(gCyl(0.06,0.06,k?2.7:3.15,10),[Math.cos(a)*(k?1.35:1.8),y,Math.sin(a)*(k?1.35:1.8)],outward(a+Math.PI)); }
  });
  g.at(gLathe([[0.62,0],[0.66,0.05],[0.66,1.0],[0.62,1.05]],20,Math.PI*0.02,Math.PI*0.98),[-1.85,2.35,0],[Math.PI/2,0,-Math.PI/2]);
  return g.build();
}
/** Packing: short tubes thrown at random on a grid; the wet surface where gas and water meet */
export function geoScrubberBed(cut){
  const s=new Section(cut), g=s.body, [y0,y1]=SCR.bed; let seed=7;
  const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let k=0;k<1500;k++){
    const r=Math.sqrt(rnd())*1.66, a=rnd()*Math.PI*2, x=Math.cos(a)*r, z=Math.sin(a)*r, y=y0+0.1+rnd()*(y1-y0-0.2);
    // only what can be seen: the cut faces, the outside and the top of the bed
    const nearCut=cut&&!s.gone(x,z)&&s.gone(x,z,0.30/Math.max(r,0.3));
    if(s.gone(x,z)||!(nearCut||r<0.35||y>y1-0.35)) continue;
    g.at(gCyl(0.12,0.12,0.20,8,false,false),[x,y,z],[rnd()*3,rnd()*3,rnd()*3]);
  }
  return s;
}
export function geoScrubberGrid(cut){
  const s=new Section(cut);
  s.ring(0.05,1.78,SCR.bed[0]-0.12,SCR.bed[0]);
  [0.5,1.0,1.5].forEach(r=>s.hoop(r,0.045,SCR.bed[0]-0.14));
  return s;
}
/** Demister: rows of bent plates; the droplets cannot follow the gas around the bends */
export function geoDemister(cut){
  const s=new Section(cut), y=SCR.demister;
  for(let k=-9;k<=9;k++){
    const x=k*0.18, half=Math.sqrt(1.72*1.72-x*x);
    for(let q=0;q<12;q++){
      const w=half/6, z=-half+w*(q+0.5);
      if(s.gone(x,z)) continue;
      [0.5,-0.5].forEach((t,m)=>s.add(gBox(0.022,0.30,w),[x,y+0.14+m*0.26,z],[0,0,t]));
    }
  }
  s.ring(1.70,1.79,y-0.04,y+0.02).ring(1.70,1.79,y+0.52,y+0.58);
  return s;
}
/* ---------------------------------------------------------------------------
   INERT GAS BLOWER, centrifugal — gas enters along the shaft, the wheel throws it outwards, the scroll collects it
   ------------------------------------------------------------------------- */
export const FAN={x:0.62, out:-1.215, top:2.45};                                      // outlet flange, from the middle of the suction side
const ALONG=[0,0,Math.PI/2];                                                          // built around y; the shaft lies along x, suction at -x
export function fanCasing(cut){
  const s=new Section(cut,2.3,1.35);
  s.scroll({r0:0.88,r1:1.55,y0:-1.10,y1:-0.14,w:0.05,bottom:0.16,top:0.50,len:FAN.top,bore:0.44,flange:0.60});
  s.shell([[0.50,-0.16],[0.52,0.10],[0.62,0.55],[0.62,1.26]],0.05,24).ring(0.60,0.80,1.18,1.28,24).bolts(0.71,1.15,1.31,12);
  [-0.05,-1.02].forEach(y=>s.hoop(1.02,0.035,y-0.05));
  return new Section(cut).join(s,[0,0,0],ALONG);
}
export function geoFanImp(){
  const w=new GB();
  w.at(gLathe([[0,-1.02],[0.84,-1.02],[0.84,-0.98],[0.24,-0.94],[0.20,-0.60],[0,-0.56]],28));     // back plate and hub
  w.at(gLathe([[0.50,-0.20],[0.62,-0.28],[0.84,-0.42],[0.84,-0.45],[0.60,-0.32],[0.48,-0.24]],28)); // front ring
  for(let k=0;k<12;k++){ const a=k*Math.PI/6, r=0.62;
    w.at(gBox(0.46,0.56,0.035),[Math.cos(a)*r,-0.70,Math.sin(a)*r],[0,-a+0.62,0]); }          // blades, curved back
  w.at(gCyl(0.12,0.12,0.75,12),[0,-1.72,0]);
  const g=new GB(); g.at(w.build(),[0,0,0],ALONG); return g.build();
}
export function geoFanMotor(){
  const g=new GB();
  g.at(gCyl(0.52,0.52,1.55,20),[1.45,0,0],[0,0,-Math.PI/2]);   // motor body
  for(let k=0;k<14;k++){                                        // cooling fins
    const a=k*Math.PI*2/14;
    g.at(gBox(1.45,0.09,0.13),[2.22,Math.cos(a)*0.56,Math.sin(a)*0.56],[a,0,0]);
  }
  g.at(gCyl(0.40,0.40,0.16,16),[3.02,0,0],[0,0,-Math.PI/2]);
  g.at(gBox(0.42,0.32,0.50),[2.10,0.62,0]);                     // terminal box
  g.at(gCyl(0.16,0.16,0.62,12),[1.05,0,0],[0,0,-Math.PI/2]);    // coupling
  return g.build();
}
export function geoFanBase(){
  const g=new GB();
  g.add(gBox(4.6,0.28,1.9,1.0,-1.55,0));
  g.at(gBox(0.34,1.05,0.34),[-0.55,-1.0,0.62]);
  g.at(gBox(0.34,1.05,0.34),[-0.55,-1.0,-0.62]);
  g.at(gBox(0.34,1.05,0.34),[2.30,-1.0,0.62]);
  g.at(gBox(0.34,1.05,0.34),[2.30,-1.0,-0.62]);
  return g.build();
}
/* ---------------------------------------------------------------------------
   DECK WATER SEAL, wet type — the gas pipe dips into the water. Gas from the blowers pushes the water out of the
   pipe and bubbles up; pressure from the tanks pushes the water up into the pipe, where its weight blocks the way back.
   ------------------------------------------------------------------------- */
export const SEAL={R:1.45, dip:1.05, pipe:0.36, wall:0.05, floor:0.52, normal:2.30, out:0.80};   // heights of the dip pipe end, floor and normal level; out: x of the outlet
export function sealShell(cut){
  const s=new Section(cut), R=SEAL.R;
  s.ring(R*0.5,R*1.12,0,0.14).ring(R*0.82,R*0.95,0.14,0.55);
  s.shell([...dish(R,0.92,-0.52).reverse(),...dish(R,3.72,0.70)],0.09,32);
  [1.0,2.75].forEach(y=>s.hoop(R+0.02,0.055,y));
  // level gauge glass, water supply, overflow at the normal level, drain
  s.add(gCyl(0.06,0.06,2.1,10),[1.18,0.75,-1.15]).add(gBox(0.10,2.3,0.05),[1.24,1.8,-1.20]);
  s.add(gCyl(0.13,0.13,0.9,12),[-R*0.7,3.2,-R*0.66],outward(3.9));
  s.add(gCyl(0.17,0.17,0.8,12),[R*0.80,SEAL.normal,-R*0.55],outward(-0.6));
  s.add(gCyl(0.12,0.12,0.9,12),[0.2,0.62,-R*0.9],[-Math.PI/2,0,0]);
  return s;
}
/** Dip pipe, opened towards the viewer so that the water column inside it can be seen */
export function sealDipPipe(cut){
  const s=new Section(cut,2.6), q=SEAL;
  s.shell([[q.pipe,q.dip],[q.pipe,4.42]],q.wall,20).add(gCyl(q.pipe+0.10,q.pipe+0.10,0.09,22),[0,4.40,0]).add(gCyl(q.pipe+0.02,q.pipe+0.02,0.35,22),[0,4.42,0]);
  s.ring(q.pipe-0.02,q.pipe+0.13,q.dip,q.dip+0.10,20);
  return s;
}
export function geoSealInternals(){
  const g=new GB(), q=SEAL;
  g.at(gCyl(0.36,0.36,1.15,20,false,false),[q.out,3.55,0]);                      // outlet to the deck
  for(let k=-4;k<=4;k++) g.at(gBox(0.03,0.26,0.95),[q.out+k*0.12,3.42,-0.15],[0,0,k%2?0.5:-0.5]);   // demister in front of it
  g.at(gBox(0.98,0.04,1.05),[q.out,3.25,-0.15]);
  [0.62,0.86,1.10].forEach(r=>g.at(gTorus(r,0.045,28,8),[0,0.72,0]));            // steam heating coil
  g.at(gCyl(0.05,0.05,0.7,8),[0.62,0.72,-0.9],[-Math.PI/2,0,0]);
  return g.build();
}
/** Water of unit height: around the dip pipe and inside it */
export function geoSealWater(){ return tubeOf(SEAL.pipe+0.01,SEAL.R-0.10); }
export function geoSealColumn(){ const g=new GB(); g.add(gCyl(SEAL.pipe-SEAL.wall-0.005,SEAL.pipe-SEAL.wall-0.005,1,20)); return g.build(); }
function tubeOf(r0,r1){ const g=new GB(); g.add(gLathe([[r0,0],[r1,0],[r1,1],[r0,1],[r0,0]],28)); return g.build(); }

/* ---------------------------------------------------------------------------
   P/V BREAKER, liquid filled — the pipe from the deck main dips into the liquid, the vessel is open to the air.
   Pressure pushes the liquid down in the pipe until gas escapes under its edge; vacuum draws it up until air enters.
   ------------------------------------------------------------------------- */
export const PVB={R:0.86, dip:0.55, pipe:0.32, floor:0.26, rest:1.25, top:2.05};
export function pvBreakerShell(cut){
  const s=new Section(cut,2.4,1.75), q=PVB;
  s.ring(0.05,q.R*1.18,0,0.12);
  s.shell([...dish(q.R,0.62,-0.46).reverse(),[q.R,q.top]],0.06,26);
  s.ring(q.R-0.06,q.R+0.10,q.top-0.08,q.top);
  // weather hood, open all round underneath: the way to the atmosphere
  s.shell([[q.R+0.26,q.top+0.16],[q.R+0.26,q.top+0.34],[0.62,q.top+0.66],[q.pipe+0.02,q.top+0.74]],0.04,26);
  for(let k=0;k<6;k++){ const a=k*Math.PI/3+0.35; if(!s.gone(Math.cos(a),Math.sin(a))) s.add(gBox(0.06,0.36,0.06),[Math.cos(a)*(q.R+0.05),q.top+0.14,Math.sin(a)*(q.R+0.05)]); }
  s.add(gCyl(0.05,0.05,1.3,8),[0.70,0.5,-0.62]).add(gCyl(0.09,0.09,0.30,10),[-0.55,q.top-0.25,-0.78],[-Math.PI/2,0,0]);
  return s;
}
export function pvBreakerPipe(cut){
  const s=new Section(cut,2.6,1.75), q=PVB;
  s.shell([[q.pipe,q.dip],[q.pipe,q.top+0.78]],0.04,18);
  return s;
}
export function geoPVBWater(){ return tubeOf(PVB.pipe+0.01,PVB.R-0.07); }
export function geoPVBColumn(){ const g=new GB(); g.add(gCyl(PVB.pipe-0.045,PVB.pipe-0.045,1,18)); return g.build(); }

/* ---------------------------------------------------------------------------
   P/V VALVE of a tank — the upper disc lifts at overpressure, the side disc lets air in at underpressure
   ------------------------------------------------------------------------- */
export function pvValve(cut){
  const s=new Section(cut,2.2,1.9);
  s.ring(0.22,0.46,0,0.10,16).shell([[0.28,0.05],[0.28,0.70],[0.40,0.92],[0.50,1.10],[0.50,1.42],[0.34,1.66]],0.05,18);
  s.ring(0.17,0.46,1.02,1.08,18);                                                                          // seat of the pressure disc
  s.add(gCyl(0.30,0.22,0.07,18),[0,1.09,0]).add(gCyl(0.035,0.035,0.55,8),[0,1.12,0]).add(gDome(0.30,16,6),[0,1.76,0],[0,0,0],[1,0.5,1]);
  s.add(gCyl(0.20,0.20,0.34,14),[0.22,0.45,-0.20],outward(-0.75)).add(gCyl(0.30,0.30,0.34,16,true,false),[0.52,0.24,-0.48]); // vacuum side
  s.add(gCyl(0.21,0.21,0.04,16),[0.52,0.33,-0.48]);
  return s;
}
/* ---------------------------------------------------------------------------
   HIGH-VELOCITY VENT HEAD (top of the mast riser) — a plug keeps the gap small, so the gas leaves fast and rises clear of the deck
   ------------------------------------------------------------------------- */
export function ventHead(cut){
  const s=new Section(cut,2.2,1.9);
  s.ring(0.34,0.62,0,0.10,18).shell([[0.42,0.05],[0.42,0.45],[0.66,0.78],[0.66,1.20],[0.36,1.62]],0.06,20).ring(0.34,0.46,1.56,1.64,18);
  s.add(gLathe([[0,0.70],[0.10,0.74],[0.30,1.30],[0.33,1.58],[0.10,1.74],[0,1.76]],18)).add(gCyl(0.05,0.05,0.6,8),[0,0.15,0]).add(gSph(0.15,14,10),[0,0.22,0]);
  for(let k=0;k<4;k++){ const a=k*Math.PI/2+0.4; if(!s.gone(Math.cos(a),Math.sin(a))) s.add(gBox(0.05,0.62,0.05),[Math.cos(a)*0.62,1.72,Math.sin(a)*0.62]); }
  return s.add(gCyl(0.72,0.60,0.05,18),[0,2.02,0]);
}
/* ---------------------------------------------------------------------------
   BOILER (flue gas source) — burner flame in the furnace, water tubes between the lower and the steam drum
   ------------------------------------------------------------------------- */
export function boiler(cut){
  const s=new Section(cut), W=2.6, H=4.6, D=2.2, t=0.16;
  if(cut){                                                                        // the front wall is taken off
    s.add(gBox(2*W,t,2*D),[0,t/2,0]).add(gBox(2*W,t,2*D),[0,H-t/2,0]).add(gBox(t,H,2*D),[-W+t/2,H/2,0]).add(gBox(t,H,2*D),[W-t/2,H/2,0]).add(gBox(2*W,H,t),[0,H/2,-D+t/2]);
    [[2*W,t,0,t/2],[2*W,t,0,H-t/2],[t,H,-W+t/2,H/2],[t,H,W-t/2,H/2]].forEach(([w,h,x,y])=>s.caps.at(gBox(w,h,0.03),[x,y,D+0.01]));
  }else s.add(gBox(2*W,H,2*D),[0,H/2,0]);
  [1.1,2.3,3.5].forEach(y=>s.add(gBox(2*W+0.12,0.12,cut?0.06:2*D+0.12),[0,y,cut?-D-0.02:0]));
  s.add(gCyl(1.35,1.35,4.2,26),[0,H,0]).add(gCyl(1.55,1.55,0.16,26),[0,6.2,0]);      // uptake
  s.add(gBox(0.35,2.0,3.0),[-W-0.15,1.75,0]).add(gCyl(0.55,0.45,0.6,18),[-W-0.2,1.6,0.2],[0,0,Math.PI/2]);   // burner front
  s.add(gCyl(0.10,0.10,1.2,10),[-W-0.7,1.6,0.2],[0,0,Math.PI/2]);
  return s;
}
export function geoBoilerTubes(){
  const g=new GB();
  g.at(gCyl(0.52,0.52,3.9,22),[1.15,3.72,-1.95],[Math.PI/2,0,0]);                  // steam drum
  g.at(gCyl(0.34,0.34,3.9,20),[1.15,0.72,-1.95],[Math.PI/2,0,0]);                  // water drum
  for(let q=0;q<9;q++) for(let k=0;k<5;k++) g.at(gCyl(0.055,0.055,2.65,8),[1.15+(k-2)*0.19,0.85,-1.75+q*0.42],[0,0,-(k-2)*0.045]);
  for(let k=0;k<9;k++) g.at(gCyl(0.06,0.06,4.1,8),[-2.2+k*0.27,0.25,-1.95]);       // cooled back wall
  return g.build();
}
export function geoFunnel(){
  const g=new GB();
  g.at(gLathe([[1.6,0],[1.75,0.3],[1.75,5.4],[1.55,5.9]],24),[0,0,0]);
  g.at(gTorus(1.78,0.09,24,8),[0,4.9,0]);
  g.at(gCyl(0.72,0.72,1.0,16),[0,5.6,0]);
  return g.build();
}
/* ---------------------------------------------------------------------------
   SMALL HELPERS
   ------------------------------------------------------------------------- */
export function geoGauge(){
  const g=new GB();
  g.at(gCyl(0.26,0.26,0.10,16),[0,0,0],[Math.PI/2,0,0]);
  g.at(gCyl(0.28,0.28,0.04,16),[0,0,-0.06],[Math.PI/2,0,0]);
  g.at(gCyl(0.07,0.07,0.32,8),[0,-0.30,0]);
  return g.build();
}
/** O2 analyser: cabinet with a sample inlet, and the bottles of zero and span gas used to calibrate it */
export function geoAnalyser(){
  const g=new GB();
  g.add(gBox(0.80,1.10,0.36,0,0.95,0)).add(gBox(0.72,1.02,0.03,0,0.95,0.19));
  [-0.3,0.3].forEach(x=>g.add(gBox(0.07,0.42,0.30,x,0.21,0)));
  g.at(gCyl(0.05,0.05,0.18,10),[0,1.48,0]);
  [0.10,-0.12].forEach(x=>g.at(gCyl(0.05,0.05,0.05,12),[x,0.72,0.20],[Math.PI/2,0,0]));
  g.add(gBox(0.03,0.16,0.04,0.33,0.95,0.21));
  return g.build();
}
export function geoGasBottles(){
  const g=new GB();
  [0,0.34].forEach(x=>{ g.at(gLathe([[0,0],[0.13,0.02],[0.13,0.98],[0.05,1.14],[0.05,1.24],[0,1.24]],16),[x,0,0]); g.at(gCyl(0.02,0.02,0.18,8),[x-0.09,1.2,0],[0,0,-Math.PI/2]); });
  g.add(gBox(0.72,0.05,0.05,0.17,0.70,-0.13));
  return g.build();
}
export function geoLadder(h){
  const g=new GB();
  g.at(gCyl(0.05,0.05,h,8),[-0.24,0,0]);
  g.at(gCyl(0.05,0.05,h,8),[ 0.24,0,0]);
  const n=Math.max(2,Math.round(h/0.42));
  for(let k=1;k<n;k++) g.at(gCyl(0.035,0.035,0.48,6),[-0.24,h*k/n,0],[0,0,-Math.PI/2]);
  return g.build();
}
export function geoSupport(h){
  const g=new GB();
  g.at(gCyl(0.13,0.13,h,10),[0,0,0]);
  g.add(gBox(0.62,0.10,0.62,0,h,0));
  g.add(gBox(0.72,0.12,0.72,0,0.06,0));
  return g.build();
}
