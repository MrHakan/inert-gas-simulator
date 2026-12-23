// CONTROL tab: free operation station
import { _ } from '../i18n.js';
import { STATIONS } from '../models/layout.js';
import { PLANT } from '../plant/index.js';
import { V, Vt, VtG, baseState, rig } from '../sim/commands.js';
import { SIM } from '../sim/sim.js';
import { VALVES } from '../sim/valves.js';
import { fmtDur } from './format.js';
import { openPermit } from './permit.js';
import { openReport } from './report.js';
import { SESSION, ctlUser, guard, sessionEnd, sessionGrade, sessionScore, sessionStart } from './session.js';
import { $, UIST } from './state.js';

/* ---------------------------------------------------------------------------
   RIGHT PANEL — TAB 2: FREE OPERATION CONTROL STATION
   The trainee operates all the valves, blowers, pumps and the boiler in person.
   ------------------------------------------------------------------------- */
export const OPMODES=[['idle',_('Idle')],['inert',_('Inerting')],['top',_('Topping-up')],['purge',_('Purging')],
               ['gasfree',_('Gas-Free')],['load',_('Loading')],['discharge',_('Discharge')],['cow','COW']];
const FAULTS=[['scrubWater',_('Loss of scrubber water')],['sealWater',_('Loss of water seal level')],
              ['boilerLow',_('Boiler load low')],['fanTrip',_('IG blower trip')],
              ['pumpTrip',_('CP-1 turbine trip')],['o2Sensor',_('O₂ analyser faulty')],
              ['steamLoss',_('Loss of main steam pressure')],['hiTemp',_('High gas temperature')],
              ['pvbLow',_('P/V breaker liquid loss')],['iggFlame',_('IGG flame failure')],['iggComb',_('IGG poor combustion (O₂↑)')]]
  .concat(PLANT.controlAir?[['ctrlAir',_('Control air pressure low')]]:[]);
function sw(name,on,fn,extra){
  return '<div class="swrow'+(on?' on':'')+'" data-fn="'+fn+'"'+(extra||'')+'>'+
         '<span class="sn">'+name+'</span><span class="sw"></span></div>';
}
function sld(name,val,unit,fn,min,max,stp){
  return '<div class="sldrow"><span class="sn">'+name+'</span>'+
         '<input type="range" min="'+min+'" max="'+max+'" step="'+(stp||1)+'" value="'+val+'" data-fn="'+fn+'">'+
         '<span class="sv">'+val+unit+'</span></div>';
}
export function renderCtl(){
  const e=SIM.eq;
  let h='';
  /* --- assessment session --- */
  h+='<div class="ctlg sess"><h6>'+_('Assessment Session')+'</h6>'+
     '<div class="sessrow"><span class="sc">'+(SESSION.on||SESSION.ended?sessionScore():'—')+'</span>'+
     '<span>'+(SESSION.on?_('running · {0} · {1} violation(s)', fmtDur(SIM.t-SESSION.t0), SESSION.pen.length):
               (SESSION.ended?_('completed · {0}', sessionGrade(sessionScore())):_('not started — starts by itself with your first command')))+'</span></div>'+
     '<div class="btnrow">'+(SESSION.on?'<button class="cbtn2 warn" data-sess="end">'+_('End session + report')+'</button>':
                                        '<button class="cbtn2" data-sess="start">'+_('Start session')+'</button>')+
     '<button class="cbtn2" data-sess="rep">'+_('Report / IG log')+'</button></div>'+
     '<div class="ctlnote">'+_('Starts at 100 points; rule violations are deducted (P/V lift, vacuum, cargo in a non-inert tank, interlock bypass, unacknowledged alarm…). An entry is made in the IG log book every simulated hour.')+'</div></div>';

  /* --- operating mode --- */
  h+='<div class="ctlg"><h6>'+_('Operating Mode')+'</h6><div class="btnrow">';
  OPMODES.forEach(m=>h+='<button class="cbtn2'+(SIM.op===m[0]?' on':'')+'" data-op="'+m[0]+'">'+m[1]+'</button>');
  h+='</div><div class="ctlnote">'+_('The mode sets the cargo movement: Discharge = the pumps draw out, Loading = it comes from shore.')+'</div></div>';

  /* --- preset states --- */
  h+='<div class="ctlg"><h6>'+_('Preset States')+'</h6><div class="btnrow">'+
     '<button class="cbtn2" data-pre="reset">'+_('Reset (cold plant)')+'</button>'+
     '<button class="cbtn2" data-pre="ready">'+_('In service')+'</button>'+
     '<button class="cbtn2" data-pre="loaded">'+_('Loaded passage')+'</button>'+
     '<button class="cbtn2" data-pre="disch">'+_('Ready to discharge')+'</button>'+
     '<button class="cbtn2" data-pre="empty">'+_('Empty / HC filled')+'</button>'+
     '<button class="cbtn2" data-pre="sour">'+_('Sour cargo loaded')+'</button>'+
     '</div></div>';

  /* --- IGS plant --- */
  h+='<div class="ctlg"><h6>'+_('IGS Plant')+'</h6>'+
     sw(_('Scrubber water pump'),e.scrubPump,'scrubPump')+
     sw(_('Water seal supply'),e.sealPump,'sealPump')+
     sw(_('IG Blower No.1'),e.fan1,'fan1')+
     sw(_('IG Blower No.2'),e.fan2,'fan2')+
     sw(_('Fresh-air mode'),SIM.fanAir,'fanAir')+
     sw(_('Flue gas isolating valve'),VALVES.uptake.tgt>0.5,'v:uptake')+
     sw(_('Atmospheric vent valve'),VALVES.vent.tgt>0.5,'v:vent')+
     sw(_('Non-return valve'),VALVES.nonret.tgt>0.5,'v:nonret')+
     sw(_('Deck isolating valve'),VALVES.deckiso.tgt>0.5,'v:deckiso')+
     sw(_('Mast riser valve'),VALVES.mast.tgt>0.5,'v:mast')+
     '</div>';

  /* --- inert gas generator --- */
  const G=SIM.igg, gs=G.state;
  h+='<div class="ctlg"><h6>'+_('Inert Gas Generator (IGG)')+'</h6>'+
     '<div class="sldrow"><span class="sn">'+_('Status')+'</span><span class="ipill '+(gs==='run'?'run':(gs==='trip'?'trip':(gs==='off'?'':'mid')))+'">'+
     SIM.iggStateTxt()+(gs==='run'?' '+_('· load {0}% · O₂ {1}%', Math.round(G.load*100), G.o2.toFixed(1)):'')+(G.trip?' — '+G.trip:'')+'</span></div>'+
     sw(_('Run the IGG (purge → ignition → load)'),G.run||gs==='run','igg')+
     sw(_('Fuel supply'),G.fuel,'iggFuel')+
     sw(_('IGG outlet valve'),!!(VALVES.igg&&VALVES.igg.tgt>0.5),'v:igg')+
     sld(_('Load set'),Math.round(G.loadSet*100),'%','iggLoad',40,100,5)+
     '<div class="ctlnote">'+_('Alternative source when the boiler is shut down (6,000 m³/h, O₂ 1.5-3.5%). It needs the sea water pump and fuel. If the blowers run with the flue gas valve shut, AIR mixes into the gas.')+'</div></div>';

  /* --- O₂ analyser --- */
  const an=SIM.an;
  h+='<div class="ctlg"><h6>'+_('O₂ Analyser')+'</h6>'+
     sw(_('Analyser power'),an.on,'anOn')+
     '<div class="sldrow"><span class="sn">'+_('Warm-up')+'</span><span class="wbar"><i style="width:'+Math.round(an.warm*100)+'%"></i></span><span class="sv">'+Math.round(an.warm*100)+'%</span></div>'+
     '<div class="sldrow"><span class="sn">'+_('Status')+'</span><span class="ipill '+(SIM.o2Valid?'run':(an.on?'mid':''))+'">'+
     (SIM.o2Valid?_('VERIFIED'):(an.on?(an.warm<0.999?_('WARMING UP'):_('CALIBRATION REQUIRED')):_('OFF')))+'</span>'+
     '<button class="cbtn2" data-cal="1" style="margin-left:auto">'+_('Calibrate (zero / span)')+'</button></div>'+
     '<div class="ctlnote">'+_('Warm-up takes ~15 min. The deck isolating valve cannot be opened with an unverified analyser; the O₂ gauge shows "---".')+'</div></div>';

  /* --- pressure control --- */
  h+='<div class="ctlg"><h6>'+_('Pressure Control')+'</h6>'+
     sw(_('Gas regulating valve AUTO'),SIM.regAuto,'regAuto')+
     sld(_('Regulating valve'),Math.round((VALVES.reg?VALVES.reg.tgt:0)*100),'%','reg',0,100)+
     sld(_('Pressure set point'),Math.round(SIM.pressSP),'','pressSP',100,1300,50)+
     '<div class="ctlnote">'+_('In automatic mode the regulating valve holds the deck pressure at the set point. Moving it by hand drops to manual.')+'</div></div>';

  /* --- steam / boiler --- */
  h+='<div class="ctlg"><h6>'+_('Steam System / Boiler')+'</h6>'+
     sld(_('Steam dump'),Math.round(SIM.steamDump*100),'%','steamDump',0,100)+
     '<div class="sldrow"><span class="sn">'+_('Boiler load')+'</span>'+
     '<span class="tb" style="flex:1;height:8px;background:#111d31;border-radius:3px;overflow:hidden;border:1px solid #16243a">'+
     '<i style="display:block;height:100%;width:'+Math.round(SIM.boiler*100)+'%;background:'+
     (SIM.boiler>0.5?'#22c55e':'#f59e0b')+'"></i></span>'+
     '<span class="sv">'+Math.round(SIM.boiler*100)+'%</span></div>'+
     '<div class="ctlnote">'+_('Boiler load = ship service + turbine steam demand + dump. Low load → high flue gas O₂.')+'</div></div>';

  /* --- cargo pumps --- */
  h+='<div class="ctlg"><h6>'+_('Cargo Pumps')+'</h6>';
  SIM.pumps.forEach(p=>{
    h+=sw(p.name+(p.trip?' — TRIP':''),p.run,'pump:'+p.id)+
       sld('  '+_('speed'),Math.round(p.speed*100),'%','pspd:'+p.id,0,100);
  });
  h+=''+sw(_('Stripping pump'),SIM.strip.run,'strip')+
     sld(_('Loading rate'),Math.round(SIM.loadRate/100)*100,'','loadRate',2000,24000,500)+
     '<div class="ctlnote">'+_('If the cargo flow exceeds the IG flow the pressure falls and, under vacuum, air enters the tank.')+'</div></div>';

  /* --- tank branch valves --- */
  h+='<div class="ctlg"><h6>'+_('Tank Branch Valves')+'</h6><div class="btnrow">'+
     '<button class="cbtn2" data-tv="all1">'+_('Open all')+'</button>'+
     '<button class="cbtn2" data-tv="all0">'+_('Close all')+'</button>'+
     '<button class="cbtn2" data-tv="cargo1">'+_('Open cargo')+'</button>'+
     '<button class="cbtn2" data-tv="slop1">'+_('Open slop')+'</button></div>';
  STATIONS.forEach(st=>{
    const tp=SIM.tanks[st.p], ts=SIM.tanks[st.s];
    h+='<div class="tkgrid"><span class="tl">'+st.lbl+'</span>'+
       '<button class="tkbtn'+(tp.valve>0.05?' on':'')+'" data-tk="'+tp.id+'">'+tp.name+'</button>'+
       '<button class="tkbtn'+(ts.valve>0.05?' on':'')+'" data-tk="'+ts.id+'">'+ts.name+'</button></div>';
  });
  h+='</div>';

  /* --- cargo and environment --- */
  const Wx=SIM.weather;
  h+='<div class="ctlg"><h6>'+_('Cargo and Environment')+'</h6>'+
     '<div class="btnrow"><button class="cbtn2'+(!SIM.cargoSour?' on':'')+'" data-cargo="sweet">'+_('Sweet crude')+'</button>'+
     '<button class="cbtn2'+(SIM.cargoSour?' on':'')+'" data-cargo="sour">'+_('Sour crude (H₂S)')+'</button></div>'+
     sw(_('Day / night temperature cycle (thermal breathing)'),Wx.on,'wx')+
     sld(_('Mean air temp.'),Math.round(Wx.base),'°C','wxBase',0,40,1)+
     sld(_('Day/night ±'),Math.round(Wx.amp),'°C','wxAmp',0,15,1)+
     '<div class="ctlnote">'+_('Air now {0}°C · sim time {1}. At constant volume each 1°C ≈ 34 mmWG. An isolated tank (branch valve shut) carries its own pressure.', SIM.tAir.toFixed(1), SIM.clock())+'</div></div>';

  /* --- enclosed space entry --- */
  const psel=UIST.pmSel||1;
  h+='<div class="ctlg"><h6>'+_('Enclosed Space Entry')+'</h6>'+
     '<div class="sldrow"><span class="sn">Tank</span><select class="csel" id="pmSel">'+
     SIM.tanks.map(t=>'<option value="'+t.id+'"'+(t.id===psel?' selected':'')+'>'+_('{0} — O₂ {1}% · H₂S {2} ppm{3}', t.name, t.o2.toFixed(1), Math.round(t.h2s), SIM.permits[t.id]?(SIM.permits[t.id].void?' '+_('· PERMIT VOID'):' '+_('· PERMIT ACTIVE')):'')+
       '</option>').join('')+'</select>'+
     '<button class="cbtn2" data-pmopen="1">'+_('Permit form')+'</button></div>'+
     (Object.keys(SIM.permits).length?'<div class="ctlnote">'+_('Permits: {0}', Object.keys(SIM.permits).map(id=>SIM.tanks[id-1].name+
       (SIM.permits[id].void?' '+_('(void)'):' → '+SIM.permits[id].untilTm)).join(', '))+'</div>':'')+
     '<div class="ctlnote">'+_('Gas-free certificate and permit checklist. The branch valve of a tank with a permit is locked.')+'</div></div>';

  /* --- fault injection --- */
  h+='<div class="ctlg"><h6>'+_('Fault Injection (instructor)')+'</h6>';
  FAULTS.forEach(f=>h+=sw(f[1],!!SIM.faults[f[0]],'fault:'+f[0]));
  h+='<div class="swrow dgr'+(!SIM.interlocks?' on':'')+'" data-fn="interlocks"><span class="sn">'+_('BYPASS the interlocks (instructor)')+'</span><span class="sw"></span></div>';
  h+=sw(_('Power supply'),e.power,'power')+
     '<div class="btnrow" style="margin-top:6px"><button class="cbtn2 dgr" data-pre="clearf">'+_('Clear all faults')+'</button>'+
     '<button class="cbtn2 warn" data-pre="cleartrip">'+_('Reset trip')+'</button></div></div>';

  $('tabCtl').innerHTML=h;
  bindCtl();
}
function bindCtl(){
  const box=$('tabCtl');
  box.querySelectorAll('.swrow').forEach(el=>{
    el.onclick=()=>{ ctlUser(); ctlToggle(el.dataset.fn); renderCtl(); };
  });
  box.querySelectorAll('input[type=range]').forEach(el=>{
    el.oninput=()=>{ ctlUser(); ctlSlide(el.dataset.fn,+el.value);
      el.parentNode.querySelector('.sv').textContent=el.value+sldUnit(el.dataset.fn); };
    el.onchange=()=>renderCtl();
  });
  box.querySelectorAll('[data-op]').forEach(el=>{ el.onclick=()=>{ ctlUser(); SIM.op=el.dataset.op; renderCtl(); }; });
  box.querySelectorAll('[data-tk]').forEach(el=>{
    el.onclick=()=>{ const id=+el.dataset.tk, t=SIM.tanks[id-1]; ctlUser();
      if(t.valve<=0.05 && !guard('tank:'+id)) return;
      Vt(t.name, t.valve>0.05?0:1); renderCtl(); };
  });
  box.querySelectorAll('[data-tv]').forEach(el=>{
    el.onclick=()=>{ const c=el.dataset.tv;
      ctlUser();
      if(c==='all1')VtG('all'); else if(c==='all0')Vt('all',0);
      else if(c==='cargo1'){Vt('all',0);VtG('cargo');} else if(c==='slop1'){Vt('all',0);VtG('slop');}
      renderCtl(); };
  });
  box.querySelectorAll('[data-pre]').forEach(el=>{ el.onclick=()=>{ ctlUser(); ctlPreset(el.dataset.pre); renderCtl(); }; });
  box.querySelectorAll('[data-sess]').forEach(el=>{ el.onclick=()=>{ const c=el.dataset.sess;
    if(c==='start'){ if(!SESSION.on) sessionStart(); } else if(c==='end'){ sessionEnd(); } else if(c==='rep'){ openReport(); }
    renderCtl(); }; });
  box.querySelectorAll('[data-pmopen]').forEach(el=>{ el.onclick=()=>{ const ps=$('pmSel'); if(ps) UIST.pmSel=+ps.value; openPermit(UIST.pmSel||1); }; });
  const psEl=$('pmSel'); if(psEl) psEl.onchange=()=>{ UIST.pmSel=+psEl.value; };
  box.querySelectorAll('[data-cal]').forEach(el=>{ el.onclick=()=>{ ctlUser(); SIM.calibrate(); renderCtl(); }; });
  box.querySelectorAll('[data-cargo]').forEach(el=>{ el.onclick=()=>{ ctlUser(); const want=el.dataset.cargo==='sour';
    if(want!==SIM.cargoSour) ctlToggle('sour'); renderCtl(); }; });
}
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
