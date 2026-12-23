// Which gas flows are visible
import { clamp } from '../engine/math.js';
import { FLOWS, STATIONS } from '../models/layout.js';
import { PLANT, SET } from '../plant/index.js';
import { SIM } from './sim.js';
import { UIST } from '../ui/state.js';

/* ---------------------------------------------------------------------------
   Drive the flow visualisation from the system state
   ------------------------------------------------------------------------- */
export function syncFlows(){
  const e=SIM.eq, fanOn=(e.fan1||e.fan2)&&!SIM.trip&&e.power;
  const iggOn=SIM.igg.state==='run'&&e.igg>0.05&&!SIM.trip&&e.power&&SIM.igg.load>0.05;
  const srcOn=fanOn||iggOn;
  const rate=clamp(SIM.flow/PLANT.gauge.igFull,0,1.2);
  const air=SIM.fanAir;
  // the flow of the same name in the ship scene has an s in front
  const setF=(k,on,type,r,dir)=>[FLOWS[k],FLOWS['s'+k]].forEach(F=>{ if(!F)return;
    F.active=!!on&&UIST.flow; F.type=type||F.type;
    F.rate=(r===undefined?rate:r); F.dir=(dir===undefined?1:dir); });

  setF('flue', e.uptake>0.05&&fanOn&&!air, 'flue');
  setF('scrubin', e.uptake>0.05&&fanOn&&!air, 'flue');
  setF('iggin', iggOn, 'ig', clamp(SIM.flowIGG/8000,0.25,1));
  setF('scrubup', e.uptake>0.05&&fanOn&&!air, 'ig');
  setF('s2f',  e.uptake>0.05&&fanOn&&!air, air?'air':'ig');
  setF('s2f2', e.uptake>0.05&&e.fan2&&!air,air?'air':'ig');
  setF('f2r',  fanOn&&e.fan1, air?'air':'ig');
  setF('f2r2', fanOn&&e.fan2, air?'air':'ig');
  setF('igg',  iggOn, 'ig', clamp(SIM.flowIGG/8000,0.25,1));
  setF('vent', srcOn&&e.vent>0.05, air?'air':'ig');
  setF('r2s',  srcOn&&e.reg>0.05&&e.vent<0.5, air?'air':'ig');
  setF('sealpath', srcOn&&e.reg>0.05&&e.vent<0.5&&e.sealW>10, air?'air':'ig');
  setF('s2m',  srcOn&&e.reg>0.05&&e.nonret>0.05&&e.deckiso>0.05&&e.vent<0.5, air?'air':'ig');
  const mainOn=srcOn&&e.nonret>0.05&&e.deckiso>0.05&&e.vent<0.5;
  setF('main', mainOn, air?'air':'ig');
  SIM.tanks.forEach(t=>{
    const id=t.id, on=mainOn&&t.valve>0.05;
    setF('br'+id,on,air?'air':'ig');
    const gasT = t.hc>2? 'hc' : (t.o2>10? 'air':'ig');
    const mixOn = t.valve>0.05||t.hc>1.2||t.pvent;
    setF('mix'+id, mixOn, gasT, 0.55);
    setF('pv'+id, t.press>SET.pvOpen*0.96, gasT, 0.8);
  });
  const aT=SIM.active();
  const venting = e.mast>0.05 && (SIM.press>60||SIM.op==='load'||SIM.op==='gasfree');
  setF('mast', venting, air?'air':(aT.hc>2?'hc':'ig'), 1);

  /* ---- steam system and cargo pumps ---- */
  const anyPump=SIM.pumps.some(p=>p.run);
  setF('steam', SIM.boiler>0.18, 'steam', clamp(SIM.steamDemand,0.15,1));
  setF('exh',   anyPump,         'steam', 1);
  SIM.pumps.forEach(p=>{
    setF('stm'+p.id,   p.run,                 'steam', clamp(p.speed,0.15,1));
    setF('cargo'+p.id, p.run&&SIM.cargoQ>100, 'oil',   clamp(p.speed,0.15,1));
  });
  const disch = SIM.op==='discharge' && SIM.cargoQ>100;
  const loadg = SIM.op==='load';
  setF('disc',  disch||loadg, 'oil', 1, loadg?-1:1);
  setF('shore', disch||loadg, 'oil', 1, loadg?1:-1);
  if(typeof STATIONS!=='undefined') STATIONS.forEach(st=>{
    const tp=SIM.tanks[st.p], ts=SIM.tanks[st.s];
    const act=(t)=>t&&t.valve>0.05&&(disch? t.level>0.004 : loadg);
    setF('su'+st.lbl, act(tp)||act(ts), 'oil', 1, loadg?-1:1);
  });
}
