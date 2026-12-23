// Moves the scene to match the simulation
import { FLOWS, L, PARTS } from '../models/layout.js';
import { C } from '../models/palette.js';
import { SET } from '../plant/index.js';
import { SIM } from '../sim/sim.js';
import { VALVES } from '../sim/valves.js';
import { $, UIST } from '../ui/state.js';
import { PICK } from './labels.js';
import { MAT } from './materials.js';
import { clamp, hex2rgb, mixC } from './math.js';
import { SCENE, paint } from './scene.js';

const GREEN_ON=[0.13,0.78,0.42], TRIPPED=[0.72,0.22,0.20];
const TURBINE=hex2rgb('#6f7a84'), PUMP=hex2rgb('#2f6f86'), IGG=hex2rgb('#4f6b7d');
/** The part and its twin in the ship scene, where there is one */
const both=n=>[SCENE.get(n),SCENE.get('s'+n)].filter(Boolean);
/** Height of a level that stands in a unit-high geometry */
const level=(name,h)=>{ const n=SCENE.get(name); if(n) n.scale.y=Math.max(h,0.001); return n; };
/** The gas fills the tank above the cargo; bottom and height of the tank */
const ullage=(name,full,y,h)=>{ const n=SCENE.get(name); if(n){ n.scale.y=Math.max(1-full,0.001); n.position.y=y+h*full; } };
const dress=(n,finish)=>{ if(n.material!==MAT[finish]) n.material=MAT[finish]; };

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
    v.wheel.rotation.y=v.spin;
    v.disc.rotation.y=v.open*Math.PI/2;
    paint(v.disc,mixC(C.red,GREEN_ON,v.open));
    if(k in SIM.eq) SIM.eq[k]=v.open;
    else if(v.tank!==undefined && SIM.tanks[v.tank]) SIM.tanks[v.tank].valve=v.open;
  }
  /* --- blower impellers --- */
  for(let i=1;i<=2;i++) if(SIM.eq['fan'+i]&&!SIM.trip) SCENE.get('fani'+i).rotation.x+=dt*26;

  /* --- water levels --- */
  paint(level('sealwater',0.25+(SIM.eq.sealW/100)*1.75),SIM.eq.sealW<SET.sealLo?[0.75,0.30,0.25]:C.waterL);
  level('scrubwater',0.18+(SIM.eq.scrubW/100)*1.15).alpha=0.25+0.35*(SIM.eq.scrubW/100);
  level('pvbwater',0.22+(SIM.eq.pvbW/100)*0.72);

  /* --- pipes are see-through while the flow is shown, vessels in the cutaway view --- */
  for(const n of SCENE.all()){
    if(n.finish==='pipe') dress(n,UIST.flow?'pipe':'paint');
    else if(n.finish==='vessel'||n.finish==='shell') dress(n,UIST.cut?n.finish:'paint');
  }
  FLOWS.scrubspray.active=SIM.eq.scrubW>10&&UIST.flow;

  /* --- steam turbines and cargo pumps --- */
  SIM.pumps.forEach(p=>{
    SCENE.get('turbr'+p.id).rotation.y+=dt*p.rpm*0.0034;
    const bad=p.trip?0.6:0;
    both('turb'+p.id).forEach(n=>{ n.glow=p.run?0.08:0; paint(n,mixC(TURBINE,TRIPPED,bad)); });
    both('pump'+p.id).forEach(n=>{ n.glow=p.run?0.10:0; paint(n,mixC(PUMP,TRIPPED,bad)); });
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

  /* --- IGG: flame, warm body, red after a trip --- */
  const G=SIM.igg, on=G.state==='run'||G.state==='ignite', flame=SCENE.get('iggflame');
  flame.visible=on; flame.glow=0.7+0.3*Math.sin(T*9);
  flame.scale.x=0.5+0.5*clamp(G.load,0.2,1);
  [SCENE.get('igg'),SCENE.get('shipigg')].forEach(n=>paint(n,mixC(IGG,TRIPPED,G.state==='trip'?0.6:0)));

  /* --- highlight the selected part --- */
  const hk=PICK.hover||PICK.sel, lit=PARTS[hk]?.nodes||[];
  for(const n of SCENE.all()) n.hi=lit.includes(n)?0.16+0.07*Math.sin(T*3.4):Math.max(0,n.hi-dt*2.2);

  /* --- red warning while tripped --- */
  const trip=!!SIM.trip;
  $('modeChip').style.borderColor=trip?'#8f2b2b':'#23496e';
  document.querySelector('#modeChip .dot').style.background=trip?'#ef4444':(SIM.flow>100?'#22c55e':'#38bdf8');
}
