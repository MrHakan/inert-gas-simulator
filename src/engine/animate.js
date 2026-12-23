// Moves the scene to match the simulation
import { PVB, SEAL } from '../models/equipment.js';
import { FLOWS, L, PARTS } from '../models/layout.js';
import { C } from '../models/palette.js';
import { SET } from '../plant/index.js';
import { SIM } from '../sim/sim.js';
import { VALVES } from '../sim/valves.js';
import { $, UIST } from '../ui/state.js';
import { PICK } from './labels.js';
import { MAT } from './materials.js';
import { clamp, lerp, mixC } from './math.js';
import { SCENE, paint } from './scene.js';

const GREEN_ON=[0.13,0.78,0.42], TRIPPED=[0.72,0.22,0.20];
/** The part and its twin in the ship scene, where there is one */
const both=n=>[SCENE.get(n),SCENE.get('s'+n)].filter(Boolean);
/** Shows a flow and its twin in the ship; high: height of rising bubbles */
const show=(key,on,high)=>[FLOWS[key],FLOWS['s'+key]].forEach(F=>{ if(F){ F.active=on&&UIST.flow; if(high) F.fx.forEach(m=>{ m.high=high; }); } });
/** Height of a level that stands in a unit-high geometry */
const level=(name,h)=>{ const n=SCENE.get(name); if(n) n.scale.y=Math.max(h,0.001); return n; };
/** The gas fills the tank above the cargo; bottom and height of the tank */
const ullage=(name,full,y,h)=>{ const n=SCENE.get(name); if(n){ n.scale.y=Math.max(1-full,0.001); n.position.y=y+h*full; } };
const dress=(n,finish)=>{ if(n.material!==MAT[finish]) n.material=MAT[finish]; };

/** Levels in the scrubber, the water seal and the P/V breaker. The two columns show the pressure: 1000 mmWG is one metre
    of water. In the seal the pressure of the tanks holds the column up in the dip pipe, or the gas from the blowers
    pushes it out and bubbles through. Display only, the simulation does not read it. */
const col={seal:SEAL.normal,breaker:PVB.rest};
function liquids(dt){
  const e=SIM.eq, glide=(k,to)=>col[k]=lerp(col[k],to,clamp(dt*3,0,1));
  const fill=(name,from,to,red)=>both(name).forEach(n=>{ n.scale.y=Math.max(to-from,0.001); paint(n,red?[0.75,0.30,0.25]:C.waterL); });
  both('scrubwater').forEach(n=>{ n.scale.y=0.08+0.5*e.scrubW/100; });

  const low=e.sealW<SET.sealLo, water=SEAL.floor+(SEAL.normal-SEAL.floor)*e.sealW/100, sealed=water>SEAL.dip;
  const through=FLOWS.sealpath.active||(!UIST.flow&&SIM.flow>100&&e.reg>0.05&&e.vent<0.5);
  const back=e.nonret>0.05?Math.max(SIM.press,0)/1000:0;
  fill('sealcolumn',SEAL.floor,glide('seal',!sealed?water:through?SEAL.dip:Math.min(water+back*0.93,4.7)),low);
  fill('sealwater',SEAL.floor,water-(sealed&&!through?back*0.07:0),low);
  show('sealbubbles',through&&sealed,water-SEAL.dip); show('sealout',FLOWS.sealpath.active);

  const rest=PVB.floor+(PVB.rest-PVB.floor)*Math.min(e.pvbW/85,1.1), P=SIM.press;
  const inner=P>=0?rest-(PVB.rest-PVB.dip)*P/SET.pvbOpen:rest+0.75*P/SET.pvbVac;
  fill('pvbcolumn',PVB.floor,glide('breaker',clamp(inner,PVB.dip,PVB.top-0.1)));
  fill('pvbwater',PVB.floor,rest+(rest-col.breaker)*0.14);
  show('pvbbubbles',P>SET.pvbOpen||P<SET.pvbVac,rest-PVB.dip);
}

export function animateNodes(dt,T){
  /* --- valves: stroke, handwheel rotation, position indicator --- */
  for(const k in VALVES){
    const v=VALVES[k];
    const d=v.tgt-v.open;
    if(Math.abs(d)>1e-4){
      const mv=clamp(d,-0.55*dt,0.55*dt);
      v.open=clamp(v.open+mv,0,1);
      v.spin+=mv*13;
    }
    [v,...v.twins].forEach(w=>{ w.open=v.open; w.spin=v.spin; w.pose(); w.lamps.forEach(n=>paint(n,mixC(C.red,GREEN_ON,v.open))); });
    if(k in SIM.eq) SIM.eq[k]=v.open;
    else if(v.tank!==undefined && SIM.tanks[v.tank]) SIM.tanks[v.tank].valve=v.open;
  }
  /* --- blower impellers --- */
  for(let i=1;i<=2;i++) if(SIM.eq['fan'+i]&&!SIM.trip) both('fani'+i).forEach(n=>{ n.rotation.x-=dt*26; });

  liquids(dt);

  /* --- pipes are see-through while the flow is shown and in the cutaway view --- */
  for(const n of SCENE.all()){
    if(n.finish==='pipe') dress(n,UIST.flow||UIST.cut?'pipe':'paint');
    else if(n.cutaway) dress(n,UIST.cut?n.finish+'Cut':n.finish);
  }
  show('scrubspray',SIM.eq.scrubW>10);

  /* --- steam turbines and cargo pumps --- */
  SIM.pumps.forEach(p=>{
    ['turbr','pumpi'].forEach(k=>both(k+p.id).forEach(n=>{ n.rotation.y-=dt*p.rpm*0.0034; }));
    const bad=p.trip?0.6:0;
    both('turb'+p.id).forEach(n=>{ n.glow=p.run?0.08:0; paint(n,mixC(C.turbine,TRIPPED,bad)); });
    both('pump'+p.id).forEach(n=>{ n.glow=p.run?0.10:0; paint(n,mixC(C.pump,TRIPPED,bad)); });
  });

  /* --- tank atmospheres: colour and cargo level --- */
  SIM.tanks.forEach(t=>{
    const inertF=clamp((t.o2-4)/16,0,1);
    let col=mixC(C.gasIG,C.gasAir,inertF);
    col=mixC(col,C.gasHC,clamp(t.hc/11,0,0.72));
    const danger=(t.o2>SET.o2TankMax&&t.hc>1);
    const pulse=danger?(0.5+0.5*Math.sin(T*4.5)):0;
    both('tkg'+t.id).forEach(g=>{ paint(g,mixC(col,[1,0.32,0.28],pulse*0.55)); g.alpha=0.20+0.06*inertF+pulse*0.10; });
    level('tko'+t.id,t.level*(L.tankH-0.35));
    level('stko'+t.id,t.level*15.6);
    ullage('tkg'+t.id,t.level,0.1,L.tankH-0.2);
    ullage('stkg'+t.id,t.level,-9.45,15.7);
  });

  /* --- IGG: flame, red after a trip --- */
  const G=SIM.igg, on=G.state==='run'||G.state==='ignite';
  both('iggflame').forEach(n=>{ n.visible=on; n.glow=0.7+0.3*Math.sin(T*9); n.scale.x=0.5+0.5*clamp(G.load,0.2,1); });
  both('igg').forEach(n=>paint(n,mixC(C.igg,TRIPPED,G.state==='trip'?0.6:0)));
  show('iggspray',on);
  /* --- boiler flame, analyser display --- */
  both('boilerflame').forEach(n=>{ n.visible=UIST.cut&&SIM.boiler>0.05; n.glow=0.7+0.3*Math.sin(T*7); n.scale.x=0.6+0.8*SIM.boiler; });
  paint(SCENE.get('anscreen'),SIM.o2Sup>SET.o2AlarmHi?[0.95,0.25,0.2]:SIM.o2Sup>SET.o2Deliver?[0.95,0.65,0.15]:GREEN_ON);

  /* --- highlight the selected part --- */
  const hk=PICK.hover||PICK.sel, lit=PARTS[hk]?.nodes||[];
  for(const n of SCENE.all()) n.hi=lit.includes(n)?0.16+0.07*Math.sin(T*3.4):Math.max(0,n.hi-dt*2.2);

  /* --- red warning while tripped --- */
  const trip=!!SIM.trip;
  $('modeChip').style.borderColor=trip?'#8f2b2b':'#23496e';
  document.querySelector('#modeChip .dot').style.background=trip?'#ef4444':(SIM.flow>100?'#22c55e':'#38bdf8');
}
