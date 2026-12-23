// Valve commands and plant set-ups used by lessons and controls
import { clamp } from '../engine/math.js';
import { STATIONS } from '../models/layout.js';
import { syncFlows } from './flows.js';
import { SIM } from './sim.js';
import { VALVES } from './valves.js';
import { guard } from '../ui/session.js';

export function baseState(){                    // clean start between lessons
  SIM.init(); SIM.op='idle';
  for(const k in VALVES){ VALVES[k].tgt=0; VALVES[k].open=0; }
  syncFlows();
}
/* --- valve commands --- */
export function V(k,v){
  if(VALVES[k]) VALVES[k].tgt=clamp(v,0,1);
  // a manual command on the gas regulating valve disables the automatic control (real panel behaviour)
  if(k==='reg') SIM.regAuto=false;
}
/** Tank selector: 'all' | 'cargo' | 'slop' | '1P' | 3 | ['1P','1S'] */
function tankSel(sel){
  if(sel==='all')   return SIM.tanks;
  if(sel==='cargo') return SIM.tanks.filter(t=>!t.slop);
  if(sel==='slop')  return SIM.tanks.filter(t=>t.slop);
  if(Array.isArray(sel)) return sel.map(x=>typeof x==='number'?SIM.tanks[x-1]:SIM.tankBy(x)).filter(Boolean);
  if(typeof sel==='number') return SIM.tanks[sel-1]?[SIM.tanks[sel-1]]:[];
  const t=SIM.tankBy(sel); return t?[t]:[];
}
/** Branch valve command */
export function Vt(sel,v){ tankSel(sel).forEach(t=>{ const k='tk'+t.id; if(VALVES[k]) VALVES[k].tgt=clamp(v,0,1); }); }
/** Open several valves with the interlock check (a tank with an entry permit is skipped) */
export function VtG(sel){ tankSel(sel).forEach(t=>{ if(guard('tank:'+t.id)) Vt(t.name,1); }); }
/** Station (P+S together): Vs('3',1) */
function Vs(lbl,v){ const st=STATIONS.filter(x=>x.lbl===lbl)[0]; if(!st)return;
  [st.p,st.s].forEach(i=>{ const k='tk'+(i+1); if(VALVES[k]) VALVES[k].tgt=clamp(v,0,1); }); }
/** Scenario set-up — puts the plant into the wanted state in a single call */
/** The plant is already on line: valves at their targets, boiler at its load, analyser settled on the gas.
    Without this the slow valve animation starts the blowers on air and the O2 cut-off acts at once. */
export function online(){
  for(const k in VALVES){ const v=VALVES[k]; v.open=v.tgt; v.spin=v.open*6.5;
    if(k in SIM.eq) SIM.eq[k]=v.open;
    if(v.tank!==undefined && SIM.tanks[v.tank]) SIM.tanks[v.tank].valve=v.open; }
  const ps=SIM.pumps.reduce((a,p)=>a+(p.run?0.27*p.speed:0),0);
  SIM.boiler=clamp(0.12+ps+Math.min(SIM.steamDump*0.8,Math.max(0,0.88-ps)),0,1);
  if(SIM.eq.scrubPump) SIM.eq.scrubW=100;
  if((SIM.eq.fan1||SIM.eq.fan2)&&SIM.eq.uptake>0.5&&!SIM.fanAir){
    SIM.o2Raw=SIM.flueO2(); SIM.o2Gas=SIM.o2Sup=SIM.o2Raw+0.25; SIM.igTemp=SIM.seaTemp+4;
  }
}
export function rig(o){
  o=o||{};
  baseState();
  SIM.eq.scrubPump = (o.scrub!==false);
  SIM.eq.sealPump  = (o.seal!==false);
  const nf=(o.fans===undefined?2:o.fans);
  SIM.eq.fan1=nf>=1; SIM.eq.fan2=nf>=2;
  // steam dump: set so that the boiler load is ~90%, allowing for the pump demand
  const ps=(o.pumps||0)*0.27*(o.pumpSpeed===undefined?0.85:o.pumpSpeed);
  SIM.steamDump = (o.dump===undefined? clamp((0.90-0.12-ps)/0.80,0,1) : o.dump);
  V('uptake', o.uptake===undefined?1:o.uptake);
  if(o.reg!==undefined){ V('reg',o.reg); SIM.regAuto=false; }
  else { SIM.regAuto=(o.regAuto!==false); SIM.regCmd=0.6; SIM.pressSP=(o.pressSP===undefined?700:o.pressSP);
         if(VALVES.reg) VALVES.reg.tgt=0.6; }
  V('nonret', 1);
  V('deckiso',o.deck===undefined?1:o.deck);
  V('mast',   o.mast===undefined?0:o.mast);
  V('vent',   o.vent===undefined?0:o.vent);
  V('igg',0);
  if(o.tankState) SIM.tanks.forEach(t=>{ for(const k in o.tankState) t[k]=o.tankState[k]; });
  if(o.tanks!==undefined) Vt(o.tanks,1);
  if(o.pumps) SIM.setPumps(o.pumps, o.pumpSpeed===undefined?0.85:o.pumpSpeed);
  if(o.press!==undefined) SIM.press=o.press;
  if(o.op) SIM.op=o.op;
  if(o.loadRate!==undefined) SIM.loadRate=o.loadRate;
  online();
  SIM.tanks.forEach(t=>{ t.press=SIM.press; t.conn=t.valve>0.05; });
  syncFlows();
}
/** scenario helper: pressure of the main and of every tank */
function setP(p){ SIM.setPress(p); }
