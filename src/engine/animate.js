// Moves the scene to match the simulation
import { PICK } from './labels.js';
import { clamp, hex2rgb, mixC } from './math.js';
import { SCENE, upd } from './scene.js';
import { FLOWS, L, PARTS } from '../models/layout.js';
import { C } from '../models/palette.js';
import { SET } from '../plant/index.js';
import { SIM } from '../sim/sim.js';
import { VALVES } from '../sim/valves.js';
import { UIST } from '../ui/state.js';

const GREEN_ON=[0.13,0.78,0.42];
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
    v.wheel.rot[1]=v.spin; upd(v.wheel);
    v.disc.rot[1]=v.open*Math.PI/2; upd(v.disc);
    v.disc.color=mixC(C.red,GREEN_ON,v.open);
    v.body.color=mixC(C.valve,[0.30,0.44,0.50],v.open*0.5);
    if(k in SIM.eq) SIM.eq[k]=v.open;
    else if(v.tank!==undefined && SIM.tanks[v.tank]) SIM.tanks[v.tank].valve=v.open;
  }
  /* --- blower impellers --- */
  for(let i=1;i<=2;i++){
    const n=SCENE.get('fani'+i);
    if(n&&SIM.eq['fan'+i]&&!SIM.trip){ n.rot[0]+=dt*26; upd(n); }
  }
  /* --- water levels --- */
  const sw=SCENE.get('sealwater');
  if(sw){ sw.scl[1]=0.25+(SIM.eq.sealW/100)*1.75; sw.pos[1]=0.5;
          sw.color=SIM.eq.sealW<SET.sealLo?[0.75,0.30,0.25]:C.waterL; upd(sw); }
  const cw=SCENE.get('scrubwater');
  if(cw){ cw.scl[1]=0.18+(SIM.eq.scrubW/100)*1.15;
          cw.alpha=0.25+0.35*(SIM.eq.scrubW/100); upd(cw); }
  const pw=SCENE.get('pvbwater');
  if(pw){ pw.scl[1]=0.22+(SIM.eq.pvbW/100)*0.72; upd(pw); }

  /* --- flow visibility: pipes and vessels turn transparent --- */
  const pipeA = UIST.flow?0.48:1, xrayA = UIST.cut?0.38:1;
  for(const n of SCENE.nodes){
    if(n.isPipe){ if(n.alpha!==pipeA) n.alpha=pipeA; }
    else if(n.xray){ if(n.alpha!==xrayA) n.alpha=xrayA; }
  }

  /* --- scrubber spray flow --- */
  const spray=FLOWS['scrubspray'];
  if(spray) spray.active=SIM.eq.scrubW>10&&UIST.flow;

  /* --- steam turbines and cargo pumps --- */
  SIM.pumps.forEach(p=>{
    const ro=SCENE.get('turbr'+p.id);
    if(ro){ ro.rot[1]+=dt*p.rpm*0.0034; upd(ro); }
    const glow=p.run?0.16:0, bad=p.trip?1:0;
    [SCENE.get('turb'+p.id),SCENE.get('sturb'+p.id)].forEach(n=>{
      if(n){ n.emis=(UIST.scene==='ship'?0.18:0)+glow;
             n.color=mixC(hex2rgb('#5d6b7d'),[0.72,0.22,0.20],bad*0.55); }
    });
    [SCENE.get('pump'+p.id),SCENE.get('spump'+p.id)].forEach(n=>{
      if(n){ n.emis=(UIST.scene==='ship'?0.18:0)+glow*1.3;
             n.color=mixC(hex2rgb('#2f6f86'),[0.72,0.22,0.20],bad*0.55); }
    });
  });

  /* --- tank atmospheres: colour and cargo level --- */
  SIM.tanks.forEach((t,i)=>{
    const id=t.id;
    const inertF=clamp((t.o2-4)/16,0,1);
    let col=mixC(C.gasIG,C.gasAir,inertF);
    col=mixC(col,C.gasHC,clamp(t.hc/11,0,0.72));
    const danger=(t.o2>SET.o2TankMax&&t.hc>1);
    const pulse=danger?(0.5+0.5*Math.sin(T*4.5)):0;
    [SCENE.get('tkg'+id),SCENE.get('stkg'+id)].forEach(g=>{
      if(!g)return;
      g.color=mixC(col,[1,0.32,0.28],pulse*0.55);
      g.alpha=0.15+0.10*inertF+pulse*0.06;
      g.emis=0.45+pulse*0.25;
    });
    const o1=SCENE.get('tko'+id);
    if(o1){ o1.scl[1]=Math.max(t.level*(L.tankH-0.35),0.001); upd(o1); }
    const o2s=SCENE.get('stko'+id);
    if(o2s){ o2s.scl[1]=Math.max(t.level*15.6,0.001); upd(o2s); }
  });

  /* --- IGG: flame and body glow --- */
  const igN=SCENE.get('igg'), igF=SCENE.get('iggflame');
  if(igF&&igN){ const G=SIM.igg; const on=G.state==='run'||G.state==='ignite';
    igF.vis=on&&igN.vis; igF.emis=on?0.7+0.3*Math.sin(T*9):0.1;
    igF.scl=[on?(0.5+0.5*clamp(G.load,0.2,1)):0.3,1,1]; upd(igF); }
  [igN,SCENE.get('shipigg')].forEach(n=>{ if(!n)return; const G=SIM.igg;
    n.emis=(UIST.scene==='ship'?0.16:0)+(G.state==='run'?0.14:0);
    n.color=mixC(hex2rgb('#6b7a8c'),[0.72,0.22,0.20],G.state==='trip'?0.55:0); });

  /* --- highlight the selected part --- */
  SCENE.nodes.forEach(n=>{ if(n.hi>0) n.hi=Math.max(0,n.hi-dt*2.2); });
  const hk=PICK.hover||PICK.sel;
  if(hk&&PARTS[hk]) PARTS[hk].nodes.forEach(n=>{ n.hi=0.22+0.10*Math.sin(T*3.4); });

  /* --- red warning while tripped --- */
  const trip=!!SIM.trip;
  document.getElementById('modeChip').style.borderColor=trip?'#8f2b2b':'#23496e';
  document.querySelector('#modeChip .dot').style.background=trip?'#ef4444':(SIM.flow>100?'#22c55e':'#38bdf8');
}
