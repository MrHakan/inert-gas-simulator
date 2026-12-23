// Cargo pumps and steam plant geometry
import { GB, gBox, gCyl, gLathe, gSph, gTorus } from '../engine/geometry.js';

/* ---------------------------------------------------------------------------
   STEAM TURBINE — vertical shaft, steam chest + governor + exhaust
   ------------------------------------------------------------------------- */
export function geoTurbine(){
  const g=new GB();
  // base / bearing housing
  g.add(gBox(1.55,0.22,1.55,0,0.11,0));
  g.at(gCyl(0.62,0.55,0.34,20),[0,0.22,0]);
  // main casing (stepped barrel)
  g.at(gLathe([[0,0],[0.52,0],[0.62,0.16],[0.62,0.72],[0.74,0.86],[0.74,1.52],
               [0.60,1.68],[0.60,1.86],[0,1.86]],24),[0,0.56,0]);
  // casing flange bands (casing split line)
  g.at(gTorus(0.76,0.075,24,8),[0,1.42,0]);
  g.at(gTorus(0.64,0.065,24,8),[0,1.28,0]);
  // steam chest + inlet flange
  g.add(gBox(0.55,0.72,0.62,0.86,1.72,0));
  g.at(gCyl(0.26,0.26,0.42,16),[0.86,2.30,0]);
  g.at(gCyl(0.36,0.36,0.09,16),[0.86,2.70,0]);
  // nozzle valve levers
  for(let k=0;k<3;k++) g.at(gCyl(0.055,0.055,0.30,8),[0.72,1.55+k*0.22,0.34],[Math.PI/2,0,0]);
  // exhaust nozzle (to the condenser) — large bore, side mounted
  g.at(gCyl(0.46,0.46,0.85,18),[0,0.95,-0.95],[Math.PI/2,0,0]);
  g.at(gCyl(0.58,0.58,0.10,18),[0,0.95,-1.42],[Math.PI/2,0,0]);
  // governor and speed indicator
  g.at(gCyl(0.24,0.24,0.36,14),[-0.80,1.70,0],[0,0,Math.PI/2]);
  g.at(gSph(0.15,12,8),[-1.10,1.70,0]);
  g.at(gCyl(0.20,0.20,0.10,14),[-0.62,2.32,0],[Math.PI/2,0,0]);
  // top bearing + emergency trip
  g.at(gCyl(0.30,0.30,0.26,16),[0,2.42,0]);
  g.at(gCyl(0.13,0.13,0.34,10),[0.34,2.52,0.34]);
  return g.build();
}
/* turbine rotor (rotating node) */
export function geoTurbRotor(){
  const g=new GB();
  g.at(gCyl(0.14,0.14,1.9,12),[0,0.6,0]);
  for(let k=0;k<3;k++){
    g.at(gCyl(0.50-k*0.05,0.50-k*0.05,0.055,20),[0,0.86+k*0.30,0]);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      g.at(gBox(0.10,0.055,0.16),[Math.cos(a)*0.44,0.86+k*0.30,Math.sin(a)*0.44],[0,-a,0]);
    }
  }
  return g.build();
}
/* vertical shaft and coupling between turbine and pump */
export function geoPumpShaft(h){
  const g=new GB();
  g.at(gCyl(0.11,0.11,h,10),[0,0,0]);
  g.at(gCyl(0.21,0.21,0.16,14),[0,h*0.92,0]);
  g.at(gCyl(0.21,0.21,0.16,14),[0,h*0.06,0]);
  // intermediate bearing brackets
  g.at(gBox(0.62,0.09,0.20),[0,h*0.5,0]);
  return g.build();
}
/* ---------------------------------------------------------------------------
   VERTICAL CENTRIFUGAL CARGO PUMP — volute casing, suction bell, discharge nozzle
   ------------------------------------------------------------------------- */
export function geoCargoPump(){
  const g=new GB();
  // volute casing
  g.at(gLathe([[0,0],[0.70,0],[0.86,0.22],[0.86,0.74],[0.66,0.96],[0.40,1.02],[0,1.02]],22),[0,0.16,0]);
  g.at(gTorus(0.88,0.10,22,8),[0,0.62,0]);
  // suction bell (from below)
  g.at(gLathe([[0.86,0],[0.92,-0.10],[0.72,-0.34],[0.56,-0.46]],20),[0,0.16,0]);
  g.at(gCyl(0.60,0.60,0.10,18),[0,-0.34,0]);
  // discharge nozzle (tangential, +X)
  g.at(gCyl(0.42,0.42,1.05,18),[0.70,0.62,0],[0,0,-Math.PI/2]);
  g.at(gCyl(0.54,0.54,0.10,18),[1.72,0.62,0],[0,0,-Math.PI/2]);
  // stuffing box and lantern ring
  g.at(gCyl(0.30,0.30,0.34,14),[0,1.18,0]);
  g.at(gCyl(0.38,0.38,0.08,14),[0,1.46,0]);
  // base plate
  g.add(gBox(1.9,0.16,1.5,0.15,0.08,0));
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
    g.at(gCyl(0.40,0.40,3.0,16),[x,1.55,0],[Math.PI/2,0,0]);
    g.at(gCyl(0.54,0.54,0.12,16),[x,1.55,-1.55],[Math.PI/2,0,0]);
    g.at(gCyl(0.54,0.54,0.12,16),[x,1.55, 1.42],[Math.PI/2,0,0]);
    // blank flange + clamps
    g.at(gCyl(0.50,0.50,0.10,16),[x,1.55,-1.68],[Math.PI/2,0,0]);
    // vertical connection (to the cargo line)
    g.at(gCyl(0.34,0.34,1.45,14),[x,0.10,0.95]);
    // manifold valve body
    g.at(gLathe([[0.30,-0.30],[0.44,-0.14],[0.44,0.14],[0.30,0.30]],16),[x,1.05,0.95]);
  }
  // drip tray + supports
  g.add(gBox(n*1.7+1.0,0.14,3.4,0,0.07,0));
  for(let k=0;k<n;k++){
    const x=(k-(n-1)/2)*1.7;
    g.at(gCyl(0.11,0.11,1.45,10),[x,0.14,-1.30]);
  }
  return g.build();
}
/* ---------------------------------------------------------------------------
   CONDENSER (turbine exhaust steam)
   ------------------------------------------------------------------------- */
export function geoCondenser(){
  const g=new GB();
  g.at(gLathe([[0,0],[1.05,0],[1.15,0.20],[1.15,3.6],[1.05,3.8],[0,3.8]],22),[0,0,0],[0,0,Math.PI/2]);
  g.at(gTorus(1.17,0.09,22,8),[1.2,0,0],[0,0,Math.PI/2]);
  g.at(gTorus(1.17,0.09,22,8),[2.6,0,0],[0,0,Math.PI/2]);
  g.at(gCyl(0.52,0.52,0.55,16),[1.9,1.15,0]);                 // steam inlet
  g.at(gCyl(0.28,0.28,0.55,14),[1.9,-1.15,0]);                // condensate outlet
  g.add(gBox(3.9,0.20,1.2,1.9,-1.35,0));
  return g.build();
}
