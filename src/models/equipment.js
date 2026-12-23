// Equipment geometry
import { GB, gBox, gCyl, gDome, gLathe, gSph, gTorus } from '../engine/geometry.js';
import { M4 } from '../engine/math.js';

/* ---------------------------------------------------------------------------
   VALVE — body + flanges + bonnet neck (handwheel is a separate node)
   ------------------------------------------------------------------------- */
export function geoValveBody(r){
  const g=new GB();
  g.add(gLathe([[r*1.05,-r*1.05],[r*1.45,-r*0.55],[r*1.5,r*0.55],[r*1.05,r*1.05]],20));
  g.at(gCyl(r*1.7,r*1.7,0.12,20),[0,-r*1.15,0]);
  g.at(gCyl(r*1.7,r*1.7,0.12,20),[0, r*1.03,0]);
  g.at(gCyl(r*0.30,r*0.26,r*1.9,12),[0,r*1.05,0]);      // bonnet neck
  g.at(gCyl(r*0.50,r*0.50,r*0.28,12),[0,r*2.9,0]);      // stuffing box
  return g.build();
}
export function geoDisc(r){ const g=new GB(); g.add(gCyl(r*0.94,r*0.94,0.10,20)); return g.build(); }
/* ---------------------------------------------------------------------------
   SCRUBBER TOWER — venturi + packed bed, water spray
   ------------------------------------------------------------------------- */
export function geoScrubberBody(){
  const g=new GB(), R=1.9, H=8.2;
  g.add(gCyl(R*1.12,R*1.12,0.55,28));                       // skirt / base
  g.at(gCyl(R*1.18,R*1.18,0.14,28),[0,0.55,0]);
  g.at(gLathe([[0,0.0],[R*0.9,0.0],[R,0.35],[R,H],[R*0.86,H+0.35]],28),[0,0.7,0]);
  g.at(gDome(R,28,10),[0,H+0.7,0],[0,0,0],[1,0.62,1]);      // top dished head
  g.at(gDome(R,28,10,true),[0,0.72,0],[0,0,0],[1,0.35,1]);  // bottom conical dish
  // stiffener rings
  [1.9,4.0,6.1].forEach(y=>g.at(gTorus(R+0.02,0.085,28,8),[0,y,0]));
  // demister (droplet catcher) band
  g.at(gCyl(R+0.05,R+0.05,0.42,28),[0,H-0.9,0]);
  // manhole
  g.at(gCyl(0.42,0.42,0.22,16),[R*0.86,2.6,0],[0,0,Math.PI/2]);
  g.at(gCyl(0.5,0.5,0.07,16),[R*0.98,2.6,0],[0,0,Math.PI/2]);
  // sight glass
  g.at(gCyl(0.06,0.06,1.5,8),[R*0.75,0.85,R*0.62]);
  return g.build();
}
export function geoScrubberNoz(){
  const g=new GB(), R=1.9;
  // flue gas inlet (bottom, -X) — with venturi throat
  g.at(gCyl(0.62,0.62,1.35,20),[-R-0.1,2.1,0],[0,0,Math.PI/2]);
  g.at(gCyl(0.78,0.78,0.14,20),[-R-1.3,2.1,0],[0,0,Math.PI/2]);
  // clean gas outlet (top, +X)
  g.at(gCyl(0.55,0.55,1.5,20),[R-0.15,8.55,0],[0,0,-Math.PI/2]);
  g.at(gCyl(0.72,0.72,0.14,20),[R+1.28,8.55,0],[0,0,-Math.PI/2]);
  // sea water supply column + spray nozzles
  g.at(gCyl(0.20,0.20,6.2,14),[-R-0.62,1.4,0.0]);
  [3.2,5.0,6.8].forEach(y=>{
    g.at(gCyl(0.15,0.15,1.05,12),[-R-0.62,y,0],[0,0,-Math.PI/2]);
  });
  // drain / overboard discharge
  g.at(gCyl(0.34,0.34,2.4,14),[0.0,0.30,R*0.55],[Math.PI/2,0,0]);
  return g.build();
}
/* ---------------------------------------------------------------------------
   INERT GAS BLOWER — scroll casing + suction cone + electric motor
   ------------------------------------------------------------------------- */
export function geoFanCase(){
  const g=new GB();
  // scroll casing (about the X axis)
  g.at(gLathe([[0,-0.55],[1.05,-0.55],[1.30,-0.30],[1.30,0.30],[1.05,0.55],[0,0.55]],26),
       [0,0,0],[0,0,Math.PI/2]);
  // suction cone (-X)
  g.at(gCyl(0.72,0.52,0.65,20),[-0.55,0,0],[0,0,Math.PI/2]);
  g.at(gCyl(0.88,0.88,0.12,20),[-1.20,0,0],[0,0,Math.PI/2]);
  // tangential discharge nozzle (+Y, then turns to +X)
  g.at(gBox(0.75,1.35,0.80),[0.62,0.98,0]);
  g.at(gCyl(0.46,0.46,0.85,18),[0.62,1.62,0]);
  g.at(gCyl(0.60,0.60,0.11,18),[0.62,2.45,0]);
  return g.build();
}
export function geoFanImp(){
  const g=new GB();
  g.at(gCyl(0.20,0.20,0.72,12),[-0.36,0,0],[0,0,Math.PI/2]);
  for(let k=0;k<9;k++){
    const a=k*Math.PI*2/9;
    const m=M4.create();
    M4.trs(m,[0,Math.cos(a)*0.62,Math.sin(a)*0.62],[a,0,0],[1,1,1]);
    g.add(gBox(0.42,0.60,0.09),m);
  }
  g.at(gCyl(0.86,0.86,0.05,20),[0.22,0,0],[0,0,Math.PI/2]);
  return g.build();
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
   DECK WATER SEAL — wet type
   ------------------------------------------------------------------------- */
export function geoSealBody(){
  const g=new GB(), R=1.45, H=3.3;
  g.add(gCyl(R*1.1,R*1.1,0.35,26));
  g.at(gLathe([[0,0],[R*0.92,0],[R,0.3],[R,H],[R*0.9,H+0.3]],26),[0,0.35,0]);
  g.at(gDome(R,26,10),[0,H+0.35,0],[0,0,0],[1,0.55,1]);
  g.at(gTorus(R+0.02,0.08,26,8),[0,1.4,0]);
  g.at(gTorus(R+0.02,0.08,26,8),[0,2.6,0]);
  // sight glass + guard
  g.at(gCyl(0.075,0.075,2.2,8),[R*0.82,0.5,R*0.5]);
  g.at(gBox(0.22,2.3,0.10),[R*0.82,1.6,R*0.5+0.11]);
  // water supply, overflow and drain lines
  g.at(gCyl(0.17,0.17,1.2,12),[-R-0.6,2.9,0],[0,0,Math.PI/2]);
  g.at(gCyl(0.22,0.22,1.4,12),[R+0.7,1.75,0],[0,0,-Math.PI/2]);   // overflow
  g.at(gCyl(0.16,0.16,0.9,12),[0,0.05,R*0.6],[Math.PI/2,0,0]);
  // manhole
  g.at(gCyl(0.32,0.32,0.18,14),[R*0.9,2.1,0],[0,0,Math.PI/2]);
  return g.build();
}
export function geoSealInternals(){
  const g=new GB(), R=1.45;
  // down-comer — gas enters below the water
  g.at(gCyl(0.42,0.42,3.05,16),[0,0.55,0]);
  g.at(gCyl(0.55,0.55,0.10,16),[0,0.55,0]);
  // outlet pipe (dry side, from above)
  g.at(gCyl(0.40,0.40,0.9,16),[0.72,3.5,0]);
  return g.build();
}
export function geoSealWater(){ const g=new GB(); g.add(gCyl(1.36,1.36,1,24,true,true)); return g.build(); }
/* ---------------------------------------------------------------------------
   P/V BREAKER (PRESSURE / VACUUM BREAKER) — liquid filled
   ------------------------------------------------------------------------- */
export function geoPVBreaker(){
  const g=new GB(), R=0.78, H=1.55;
  g.add(gCyl(R*1.25,R*1.25,0.22,22));
  g.at(gLathe([[0,0],[R*0.9,0],[R,0.22],[R,H],[R*0.88,H+0.22]],22),[0,0.22,0]);
  g.at(gDome(R,22,9),[0,H+0.22,0],[0,0,0],[1,0.75,1]);
  // air head (top cap)
  g.at(gCyl(R*0.42,R*0.42,0.45,16),[0,H+1.0,0]);
  g.at(gLathe([[R*0.95,0],[R*0.95,0.10],[R*0.30,0.42]],18),[0,H+1.42,0]);
  // bottom connection — to the deck main line
  g.at(gCyl(0.30,0.30,0.9,14),[0,0.20,0]);
  // sight glass + filling point
  g.at(gCyl(0.055,0.055,1.05,8),[R*0.78,0.45,0]);
  g.at(gCyl(0.11,0.11,0.30,10),[-R*0.6,H+0.30,0]);
  return g.build();
}
/* ---------------------------------------------------------------------------
   P/V VALVE (per-tank pressure/vacuum valve)
   ------------------------------------------------------------------------- */
export function geoPVValve(){
  const g=new GB();
  g.add(gCyl(0.30,0.30,0.85,16));
  g.at(gCyl(0.44,0.44,0.11,16),[0,0.0,0]);
  g.at(gLathe([[0.30,0],[0.52,0.16],[0.52,0.46],[0.30,0.62],[0.30,0.70]],18),[0,0.85,0]);
  g.at(gDome(0.36,16,8),[0,1.55,0],[0,0,0],[1,0.7,1]);
  // side air inlets (vacuum side)
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2;
    g.at(gCyl(0.11,0.11,0.30,10),[Math.cos(a)*0.5,1.15,Math.sin(a)*0.5],[Math.PI/2,-a,0]);
  }
  return g.build();
}
/* ---------------------------------------------------------------------------
   HIGH-VELOCITY VENT HEAD (top of the mast riser)
   ------------------------------------------------------------------------- */
export function geoVentHead(){
  const g=new GB();
  g.at(gCyl(0.42,0.42,0.55,18),[0,0,0]);
  g.at(gLathe([[0.42,0],[0.62,0.22],[0.62,0.60],[0.30,0.92]],20),[0,0.55,0]);
  g.at(gCyl(0.62,0.62,0.09,18),[0,0.55,0]);
  g.at(gCyl(0.10,0.10,0.55,8),[0,1.47,0]);
  g.at(gSph(0.14,12,8),[0,2.02,0]);
  return g.build();
}
/* ---------------------------------------------------------------------------
   BOILER + FUNNEL (flue gas source)
   ------------------------------------------------------------------------- */
export function geoBoiler(){
  const g=new GB();
  g.add(gBox(5.2,4.6,4.4,0,2.3,0));
  g.at(gCyl(1.35,1.35,4.2,22),[0,4.6,0]);              // uptake
  g.at(gCyl(1.55,1.55,0.16,22),[0,6.2,0]);
  // burner front
  g.at(gCyl(0.55,0.55,0.55,16),[-2.6,2.3,-1.0],[0,0,Math.PI/2]);
  g.at(gCyl(0.55,0.55,0.55,16),[-2.6,2.3, 1.0],[0,0,Math.PI/2]);
  g.at(gBox(0.35,2.4,3.4),[-2.75,2.3,0]);
  // insulation bands
  [1.1,2.3,3.5].forEach(y=>g.at(gBox(5.35,0.14,4.55),[0,y,0]));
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
   CARGO TANK — transparent shell + internal gas volume + structural members
   ------------------------------------------------------------------------- */
export function geoTankShell(w,h,d){
  const g=new GB();
  const t=0.10;
  // top deck plate
  g.add(gBox(w,t,d,0,h,0));
  // bottom
  g.add(gBox(w,t,d,0,0,0));
  // side bulkheads (edge frames only — the interior stays visible)
  const fr=0.16;
  [[-w/2,0],[w/2,0]].forEach(([x])=>{
    g.add(gBox(fr,h,fr,x,h/2,-d/2));
    g.add(gBox(fr,h,fr,x,h/2, d/2));
  });
  g.add(gBox(w,fr,fr,0,h*0.5,-d/2));
  g.add(gBox(w,fr,fr,0,h*0.5, d/2));
  return g.build();
}
export function geoTankGlass(w,h,d){ const g=new GB(); g.add(gBox(w,h,d,0,h/2,0)); return g.build(); }
export function geoTankStruct(w,h,d){
  const g=new GB();
  // longitudinal and transverse stiffeners (horizontal stringers)
  for(let k=1;k<=2;k++){
    const y=h*k/3;
    g.add(gBox(w*0.995,0.07,0.22,0,y,-d/2+0.12));
    g.add(gBox(w*0.995,0.07,0.22,0,y, d/2-0.12));
  }
  // vertical web frames
  for(let k=1;k<4;k++){
    const x=-w/2+w*k/4;
    g.add(gBox(0.10,h*0.98,0.20,x,h/2,-d/2+0.12));
    g.add(gBox(0.10,h*0.98,0.20,x,h/2, d/2-0.12));
  }
  // on deck: manhole + ullage port + tank washing opening
  g.at(gCyl(0.44,0.44,0.20,16),[-w*0.30,h,d*0.28]);
  g.at(gCyl(0.50,0.50,0.07,16),[-w*0.30,h+0.20,d*0.28]);
  g.at(gCyl(0.15,0.15,0.42,12),[w*0.18,h,d*0.30]);
  g.at(gCyl(0.22,0.22,0.30,12),[w*0.34,h,-d*0.30]);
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
export function geoAnalyser(){
  const g=new GB();
  g.add(gBox(0.62,0.85,0.34,0,0.42,0));
  g.at(gBox(0.44,0.26,0.05),[0,0.58,0.19]);
  g.at(gCyl(0.06,0.06,0.55,8),[0.18,0,0.0]);
  g.at(gCyl(0.09,0.09,0.16,10),[-0.20,0.90,0]);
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
