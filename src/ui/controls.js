// CONTROL panel: the trainee operates the valves, blowers, pumps and the boiler in person
import { _ } from '../i18n.js';
import { PLANT } from '../plant/index.js';
import { V, Vt, VtG, baseState, rig } from '../sim/commands.js';
import { SIM } from '../sim/sim.js';
import { VALVES } from '../sim/valves.js';
import { fmtDur } from './format.js';
import { icon } from './icons.js';
import { tankPlan } from './monitor.js';
import { patch } from './patch.js';
import { openPermit } from './permit.js';
import { openReport } from './report.js';
import { SESSION, ctlUser, guard, sessionEnd, sessionGrade, sessionScore, sessionStart } from './session.js';
import { $, UIST } from './state.js';

export const OPMODES=[['idle',_('Idle')],['inert',_('Inerting')],['top',_('Topping-up')],['purge',_('Purging')],
               ['gasfree',_('Gas-Free')],['load',_('Loading')],['discharge',_('Discharge')],['cow','COW']];
const FAULTS=[['scrubWater',_('Loss of scrubber water')],['sealWater',_('Loss of water seal level')],
              ['boilerLow',_('Boiler load low')],['fanTrip',_('IG blower trip')],
              ['pumpTrip',_('CP-1 turbine trip')],['o2Sensor',_('O₂ analyser faulty')],
              ['steamLoss',_('Loss of main steam pressure')],['hiTemp',_('High gas temperature')],
              ['pvbLow',_('P/V breaker liquid loss')],['iggFlame',_('IGG flame failure')],['iggComb',_('IGG poor combustion (O₂↑)')]]
  .concat(PLANT.controlAir?[['ctrlAir',_('Control air pressure low')]]:[]);
/** Switch with its state in words. as: how the two states are called */
const STATE={run:[_('RUNNING'),_('STOPPED')],valve:[_('OPEN'),_('SHUT')],on:[_('ON'),_('OFF')]};
function sw(name,on,fn,as='on'){
  return '<button class="sw" role="switch" aria-checked="'+!!on+'" data-fn="'+fn+'"><span>'+name+'</span><small>'+STATE[as][on?0:1]+'</small><i></i></button>';
}
function sld(name,val,unit,fn,min,max,stp){
  return '<label class="sld"><span>'+name+'</span><input type="range" min="'+min+'" max="'+max+'" step="'+(stp||1)+'" value="'+val+'" data-fn="'+fn+'"><output>'+val+unit+'</output></label>';
}
const choice=(attr,list,cur)=>'<div class="btnrow">'+list.map(([k,n])=>'<button class="btn small" data-'+attr+'="'+k+'"'+(cur===undefined?'':' aria-pressed="'+(k===cur)+'"')+'>'+n+'</button>').join('')+'</div>';
const line=(name,state,cls)=>'<div class="eq"><span>'+name+'</span><span class="st '+(cls||'')+'">'+state+'</span></div>';
const note=t=>'<p class="note1">'+t+'</p>';

/** Groups the trainee has opened; the others are closed to keep the panel short */
const open=new Set(['mode','plant','an','press']);
const group=(id,title,state,body)=>'<details class="grpc" data-key="'+id+'" data-g="'+id+'"'+(open.has(id)?' open':'')+'><summary><span class="cap">'+title+'</span><small>'+state+'</small>'+icon('down')+'</summary><div>'+body+'</div></details>';

export function renderCtl(){
  const e=SIM.eq, v=k=>VALVES[k].tgt>0.5, G=SIM.igg, gs=G.state, an=SIM.an, Wx=SIM.weather, psel=UIST.pmSel||1;
  const fans=+!!e.fan1+ +!!e.fan2, pumps=SIM.pumps.filter(p=>p.run).length, valves=SIM.tanks.filter(t=>t.valve>0.05).length, faults=Object.values(SIM.faults).filter(Boolean).length;
  patch($('tabCtl'),
    group('mode',_('Operating mode'),OPMODES.find(m=>m[0]===SIM.op)?.[1]||'',
      choice('op',OPMODES,SIM.op)+note(_('The mode sets the cargo movement: Discharge = the pumps draw out, Loading = it comes from shore.'))+
      '<h4>'+_('Set the plant to')+'</h4>'+choice('pre',[['reset',_('Cold plant')],['ready',_('In service')],['loaded',_('Loaded passage')],['disch',_('Ready to discharge')],['empty',_('Empty / HC filled')],['sour',_('Sour cargo loaded')]]))+

    group('plant',_('IGS plant'),SIM.trip?'TRIP':_('{0} blowers running', fans),
      sw(_('Scrubber water pump'),e.scrubPump,'scrubPump','run')+
      sw(_('Water seal supply'),e.sealPump,'sealPump','valve')+
      sw(_('Flue gas isolating valve'),v('uptake'),'v:uptake','valve')+
      sw(_('IG Blower No.1'),e.fan1,'fan1','run')+
      sw(_('IG Blower No.2'),e.fan2,'fan2','run')+
      sw(_('Fresh-air mode'),SIM.fanAir,'fanAir')+
      sw(_('Atmospheric vent valve'),v('vent'),'v:vent','valve')+
      sw(_('Non-return valve'),v('nonret'),'v:nonret','valve')+
      sw(_('Deck isolating valve'),v('deckiso'),'v:deckiso','valve')+
      sw(_('Mast riser valve'),v('mast'),'v:mast','valve'))+

    group('an',_('O₂ analyser'),SIM.o2Valid?_('VERIFIED'):an.on?(an.warm<0.999?_('WARMING UP {0}%', Math.round(an.warm*100)):_('CALIBRATE')):_('OFF'),
      sw(_('Analyser power'),an.on,'anOn')+line(_('Warm-up'),Math.round(an.warm*100)+'%','info')+
      '<div class="btnrow"><button class="btn small" data-cal="1">'+_('Calibrate (zero / span)')+'</button></div>'+
      note(_('Warm-up takes ~15 min. The deck isolating valve cannot be opened with an unverified analyser; the O₂ gauge shows "– –".')))+

    group('press',_('Pressure control'),SIM.regAuto?_('AUTO {0}', Math.round(SIM.pressSP)):_('MANUAL'),
      sw(_('Gas regulating valve AUTO'),SIM.regAuto,'regAuto')+
      sld(_('Regulating valve'),Math.round(VALVES.reg.tgt*100),'%','reg',0,100)+
      sld(_('Pressure set point'),Math.round(SIM.pressSP),'','pressSP',100,1300,50)+
      note(_('In automatic mode the regulating valve holds the deck pressure at the set point. Moving it by hand drops to manual.')))+

    group('tanks',_('Tank branch valves'),_('{0} open', valves),
      choice('tv',[['all1',_('Open all')],['all0',_('Close all')],['cargo1',_('Open cargo')],['slop1',_('Open slop')]])+tankPlan('ctl'))+

    group('igg',_('Inert gas generator (IGG)'),SIM.iggStateTxt(),
      (G.trip?line(_('Status'),'TRIP — '+G.trip,'bad'):gs==='run'?line(_('Status'),_('load {0}% · O₂ {1}%', Math.round(G.load*100), G.o2.toFixed(1)),'info'):'')+
      sw(_('Run the IGG (purge → ignition → load)'),G.run||gs==='run','igg','run')+
      sw(_('Fuel supply'),G.fuel,'iggFuel','valve')+
      sw(_('IGG outlet valve'),v('igg'),'v:igg','valve')+
      sld(_('Load set'),Math.round(G.loadSet*100),'%','iggLoad',40,100,5)+
      note(_('Alternative source when the boiler is shut down (6,000 m³/h, O₂ 1.5-3.5%). It needs the sea water pump and fuel. If the blowers run with the flue gas valve shut, AIR mixes into the gas.')))+

    group('steam',_('Boiler and steam'),_('load {0}%', Math.round(SIM.boiler*100)),
      sld(_('Steam dump'),Math.round(SIM.steamDump*100),'%','steamDump',0,100)+
      note(_('Boiler load = ship service + turbine steam demand + dump. Low load → high flue gas O₂.')))+

    group('pumps',_('Cargo pumps'),_('{0} running', pumps),
      SIM.pumps.map(p=>sw(p.name+(p.trip?' — TRIP':''),p.run,'pump:'+p.id,'run')+sld(_('Speed'),Math.round(p.speed*100),'%','pspd:'+p.id,0,100)).join('')+
      sw(_('Stripping pump'),SIM.strip.run,'strip','run')+
      sld(_('Loading rate'),Math.round(SIM.loadRate/100)*100,'','loadRate',2000,24000,500)+
      note(_('If the cargo flow exceeds the IG flow the pressure falls and, under vacuum, air enters the tank.')))+

    group('env',_('Cargo and weather'),SIM.cargoSour?_('SOUR (H₂S)'):_('SWEET'),
      choice('cargo',[['sweet',_('Sweet crude')],['sour',_('Sour crude (H₂S)')]],SIM.cargoSour?'sour':'sweet')+
      sw(_('Day / night temperature cycle (thermal breathing)'),Wx.on,'wx')+
      sld(_('Mean air temp.'),Math.round(Wx.base),'°C','wxBase',0,40,1)+
      sld(_('Day/night ±'),Math.round(Wx.amp),'°C','wxAmp',0,15,1)+
      note(_('Air now {0}°C · sim time {1}. At constant volume each 1°C ≈ 34 mmWG. An isolated tank (branch valve shut) carries its own pressure.', SIM.tAir.toFixed(1), SIM.clock())))+

    group('entry',_('Enclosed space entry'),_('{0} permits', Object.values(SIM.permits).filter(P=>!P.void).length),
      '<div class="btnrow"><select id="pmSel" aria-label="'+_('Tank')+'">'+
      SIM.tanks.map(t=>'<option value="'+t.id+'"'+(t.id===psel?' selected':'')+'>'+_('{0} — O₂ {1}% · H₂S {2} ppm{3}', t.name, t.o2.toFixed(1), Math.round(t.h2s), SIM.permits[t.id]?(SIM.permits[t.id].void?' '+_('· PERMIT VOID'):' '+_('· PERMIT ACTIVE')):'')+'</option>').join('')+
      '</select><button class="btn small" data-pmopen="1">'+_('Permit form')+'</button></div>'+
      (Object.keys(SIM.permits).length?note(_('Permits: {0}', Object.keys(SIM.permits).map(id=>SIM.tanks[id-1].name+(SIM.permits[id].void?' '+_('(void)'):' → '+SIM.permits[id].untilTm)).join(', '))):'')+
      note(_('Gas-free certificate and permit checklist. The branch valve of a tank with a permit is locked.')))+

    group('sess',_('Assessment session'),SESSION.on||SESSION.ended?_('{0} points', sessionScore()):_('not started'),
      line(_('Status'),SESSION.on?_('running · {0} · {1} violation(s)', fmtDur(SIM.t-SESSION.t0), SESSION.pen.length):SESSION.ended?_('completed · {0}', sessionGrade(sessionScore())):_('starts with your first command'),'info')+
      '<div class="btnrow">'+(SESSION.on?'<button class="btn small" data-sess="end">'+_('End session + report')+'</button>':'<button class="btn small" data-sess="start">'+_('Start session')+'</button>')+
      '<button class="btn small" data-sess="rep">'+_('Report / IG log')+'</button></div>'+
      note(_('Starts at 100 points; rule violations are deducted (P/V lift, vacuum, cargo in a non-inert tank, interlock bypass, unacknowledged alarm…). An entry is made in the IG log book every simulated hour.')))+

    group('fault',_('Faults (instructor)'),_('{0} active', faults),
      FAULTS.map(f=>sw(f[1],!!SIM.faults[f[0]],'fault:'+f[0])).join('')+
      sw(_('Interlocks'),SIM.interlocks,'interlocks')+sw(_('Power supply'),e.power,'power')+
      choice('pre',[['clearf',_('Clear all faults')],['cleartrip',_('Reset trip')]])));
}
/* One listener for the whole panel: it is redrawn all the time, its frame stays */
const box=$('tabCtl');
box.addEventListener('toggle',ev=>{ const id=ev.target.dataset?.g; if(id) ev.target.open?open.add(id):open.delete(id); },true);
box.addEventListener('input',ev=>{ const el=ev.target; if(el.type!=='range')return;
  ctlUser(); ctlSlide(el.dataset.fn,+el.value); el.nextElementSibling.textContent=el.value+sldUnit(el.dataset.fn); });
box.addEventListener('change',ev=>{ if(ev.target.id==='pmSel') UIST.pmSel=+ev.target.value; renderCtl(); });
box.addEventListener('click',ev=>{
  const b=ev.target.closest('button'), d=b?.dataset; if(!b)return;
  if(d.pmopen){ openPermit(UIST.pmSel||1); return; }
  if(d.sess){ if(d.sess==='start') SESSION.on||sessionStart(); else if(d.sess==='end') sessionEnd(); else openReport(); renderCtl(); return; }
  ctlUser();
  if(d.fn) ctlToggle(d.fn);
  else if(d.op) SIM.op=d.op;
  else if(d.pre) ctlPreset(d.pre);
  else if(d.cal) SIM.calibrate();
  else if(d.cargo){ if((d.cargo==='sour')!==SIM.cargoSour) ctlToggle('sour'); }
  else if(d.tk){ const t=SIM.tanks[d.tk-1]; if(t.valve>0.05||guard('tank:'+d.tk)) Vt(t.name,t.valve>0.05?0:1); }
  else if(d.tv==='all1') VtG('all');
  else if(d.tv==='all0') Vt('all',0);
  else if(d.tv){ Vt('all',0); VtG(d.tv==='cargo1'?'cargo':'slop'); }
  renderCtl();
});
function ctlToggle(fn){
  if(fn==='fan1'||fn==='fan2'){ if(!SIM.eq[fn] && !guard(fn)) return; SIM.eq[fn]=!SIM.eq[fn]; return; }
  if(fn==='igg'){ if(SIM.igg.run||SIM.igg.state==='run'){ SIM.iggStop(); } else { if(!guard('igg')) return; SIM.iggStart(); } return; }
  if(fn==='iggFuel'){ SIM.igg.fuel=!SIM.igg.fuel; return; }
  if(fn==='anOn'){ SIM.an.on=!SIM.an.on;
    SIM.event(_('ANALYSER'),_('O₂ analyser {0}', SIM.an.on?_('switched on — warm-up started (~15 min)'):_('switched off')),'i'); return; }
  if(fn==='sour'){ SIM.cargoSour=!SIM.cargoSour;
    SIM.event(_('CARGO'),SIM.cargoSour?_('Cargo type: SOUR crude — H₂S accumulates in the ullage space'):_('Cargo type: sweet crude'),'i'); return; }
  if(fn==='wx'){ SIM.weather.on=!SIM.weather.on; return; }
  if(fn==='interlocks'){ SIM.interlocks=!SIM.interlocks;
    SIM.event(SIM.interlocks?_('STATUS'):_('BYPASS'),SIM.interlocks?_('Interlocks active again'):_('INTERLOCKS BYPASSED — instructor mode; every bypass costs points'),'w'); return; }
  if(fn.indexOf('pvent:')===0){ const t=SIM.tanks[+fn.slice(6)-1]; if(t) t.pvent=!t.pvent; return; }
  if(fn.indexOf('v:')===0){ const k=fn.slice(2); const opening=VALVES[k].tgt<=0.5;
    if(k==='deckiso'&&opening&&!guard('deckiso')) return;
    V(k, opening?1:0); return; }
  if(fn.indexOf('pump:')===0){ const i=+fn.slice(5); const p=SIM.pumps[i-1];
    if(p.run) SIM.stopPump(i); else SIM.startPump(i, p.speed>0.05?p.speed:0.85); return; }
  if(fn.indexOf('fault:')===0){ const k=fn.slice(6); SIM.faults[k]=!SIM.faults[k];
    if(!SIM.faults[k]&&k==='fanTrip'){ SIM.eq.fan1=true; }
    SIM.event(SIM.faults[k]?_('FAULT'):_('STATUS'),(FAULTS.filter(f=>f[0]===k)[0]||['',k])[1]+
      (SIM.faults[k]?' '+_('— injected'):' '+_('— cleared')),SIM.faults[k]?'w':'i'); return; }
  if(fn==='strip'){ SIM.strip.run=!SIM.strip.run; return; }
  if(fn==='regAuto'){ SIM.regAuto=!SIM.regAuto; if(SIM.regAuto)SIM.regCmd=VALVES.reg.tgt; return; }
  if(fn==='fanAir'){ SIM.fanAir=!SIM.fanAir; return; }
  if(fn==='power'){ SIM.eq.power=!SIM.eq.power; return; }
  SIM.eq[fn]=!SIM.eq[fn];
}
function sldUnit(fn){ return (fn==='pressSP'||fn==='loadRate')?'':((fn==='wxBase'||fn==='wxAmp')?'°C':'%'); }
function ctlSlide(fn,v){
  if(fn==='iggLoad'){ SIM.igg.loadSet=v/100; return; }
  if(fn==='wxBase'){ SIM.weather.base=v; return; }
  if(fn==='wxAmp'){ SIM.weather.amp=v; return; }
  if(fn==='reg'){ V('reg',v/100); return; }
  if(fn==='pressSP'){ SIM.pressSP=v; return; }
  if(fn==='steamDump'){ SIM.steamDump=v/100; return; }
  if(fn==='loadRate'){ SIM.loadRate=v; return; }
  if(fn.indexOf('pspd:')===0){ const p=SIM.pumps[+fn.slice(5)-1]; if(p){ p.speed=v/100; if(v>0&&!p.trip)p.run=true; if(v===0)p.run=false; } return; }
}
export function ctlPreset(p){
  if(p==='reset'){ baseState(); SIM.an.on=false; SIM.an.warm=0; SIM.an.cal=false;
                   SIM.event(_('STATUS'),_('System reset — COLD PLANT: water circuits stopped, analyser off, interlocks active'),'i'); }
  else if(p==='ready'){ rig({tanks:'cargo',mast:1,press:300,tankState:{o2:4.5,hc:1,level:0.05,mode:'dilution'}}); SIM.op='inert'; }
  else if(p==='loaded'){ rig({tanks:'all',mast:0,press:750,fans:0,uptake:0,deck:0,
                              tankState:{o2:4.2,hc:8,level:0.93,mode:'dilution'}}); SIM.op='idle'; }
  else if(p==='disch'){ rig({tanks:'cargo',mast:0,press:450,pumps:0,
                             tankState:{o2:4.0,hc:7,level:0.94,mode:'dilution'}}); SIM.op='discharge'; }
  else if(p==='empty'){ rig({tanks:'cargo',mast:1,press:200,
                             tankState:{o2:4.5,hc:9,level:0.02,mode:'dilution'}}); SIM.op='idle'; }
  else if(p==='sour'){ rig({tanks:'all',mast:0,press:600,fans:0,uptake:0,deck:0,
                            tankState:{o2:4.0,hc:9,level:0.92,mode:'dilution'}});
                       SIM.cargoSour=true; SIM.tanks.forEach(t=>{ t.h2s=t.slop?120:320; }); SIM.op='idle';
                       SIM.event(_('CARGO'),_('Sour crude on board — H₂S ≈ 300 ppm in the tank ullage spaces'),'w'); }
  else if(p==='clearf'){ SIM.faults={}; SIM.trip=null; SIM.pumps.forEach(x=>x.trip=null); SIM.igg.trip=null; if(SIM.igg.state==='trip') SIM.igg.state='off';
                         SIM.event(_('STATUS'),_('All faults cleared'),'i'); }
  else if(p==='cleartrip'){ SIM.trip=null; SIM.pumps.forEach(x=>x.trip=null); SIM.igg.trip=null; if(SIM.igg.state==='trip') SIM.igg.state='off';
                            SIM.event(_('STATUS'),_('Trip reset'),'i'); }
}
