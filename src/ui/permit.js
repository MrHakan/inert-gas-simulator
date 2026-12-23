// Enclosed space entry permit
import { _ } from '../i18n.js';
import { SET } from '../plant/index.js';
import { SIM } from '../sim/sim.js';
import { clockAt } from './format.js';
import { icon } from './icons.js';
import { closeModal, openModal } from './modal.js';
import { patch } from './patch.js';
import { $, H, UIST } from './state.js';

/* ---------------------------------------------------------------------------
   ENCLOSED SPACE ENTRY PERMIT — gas-free certificate and checklist
   ------------------------------------------------------------------------- */
const PERMIT_MAN=[
  ['iso',    _('Branch valve shut, locked / tagged and blanked off')],
  ['meas',   _('Portable gas detector calibrated; readings taken at top / middle / bottom levels')],
  ['comm',   _('Communication (radio) tested with the attendant at the entrance')],
  ['standby',_('Attendant (standby) assigned; entry / exit record being kept')],
  ['rescue', _('Rescue equipment, SCBA / EEBD, safety harness and lifeline ready at the entrance')],
  ['light',  _('Explosion-proof lighting and non-sparking tools in use')],
  ['auth',   _('Approved by the responsible officer and the master; validity period set')]
];
function permitAuto(t){
  const lel=SIM.lel(t);
  return [
    [_('IG branch valve SHUT — tank isolated'), t.valve<=0.05, t.valve<=0.05?_('shut'):_('OPEN')],
    [_('Oxygen 20.9% (at least 20.8%)'), t.o2>=20.8, _('{0}%', t.o2.toFixed(1))],
    [_('Hydrocarbon < 1% LEL'), lel<1, _('{0}% LEL', lel.toFixed(2))],
    ['H₂S < '+SET.h2sEntry+' ppm', t.h2s<SET.h2sEntry, Math.round(t.h2s)+' ppm'],
    [_('Tank pressure atmospheric (|P| < 50 mmWG)'), Math.abs(t.press)<50, Math.round(t.press)+' mmWG'],
    [_('Continuous ventilation (portable fan) running'), !!t.pvent, t.pvent?_('running'):_('OFF')]
  ];
}
export function openPermit(id){
  const t=SIM.tanks[id-1]; if(!t)return;
  UIST.permitChk=UIST.permitChk||{}; UIST.permitChk[id]=UIST.permitChk[id]||{};
  UIST.permitId=id;
  renderPermit(false);
  clearInterval(UIST.permitTimer);
  UIST.permitTimer=setInterval(()=>{
    if(!$('modal').open||UIST.permitId!==id||!$('pmLive')){ clearInterval(UIST.permitTimer); return; }
    renderPermit(true);
  },1000);
}
function renderPermit(live){
  const id=UIST.permitId, t=SIM.tanks[id-1], chk=UIST.permitChk[id], P=SIM.permits[id];
  const auto=permitAuto(t);
  const allAuto=auto.every(a=>a[1]), allMan=PERMIT_MAN.every(m=>chk[m[0]]);
  let h='<div class="permit" id="pmLive">';
  h+='<div class="phdr"><div><b>'+H(t.name)+'</b> '+_('— enclosed space entry permit · sim time {0}', SIM.clock())+'</div>'+
     '<div class="pst '+(P?(P.void?'bad':'ok'):'')+'">'+(P?(P.void?_('VOID — {0}', H(P.why)):_('PERMIT ISSUED · {0} → {1}', H(P.tm), H(P.untilTm))):_('NO PERMIT'))+'</div></div>';
  h+='<h4>'+_('Measurement and isolation (live)')+'</h4><div class="chk">'+auto.map(a=>
     '<div class="ck '+(a[1]?'ok':'bad')+'"><span class="ci">'+icon(a[1]?'check':'close')+'</span><span class="ct">'+H(a[0])+'</span><span class="cv">'+H(a[2])+'</span></div>').join('')+'</div>';
  h+='<div class="btnrow"><button class="btn small" aria-pressed="'+!!t.pvent+'" id="pmVent">'+
     (t.pvent?_('STOP the portable fan'):_('START the portable fan'))+'</button></div>'+
     '<p class="note1">'+_('Portable fan ≈ 2,500 m³/h — in a large tank it takes hours for the H₂S / HC to fall (4× speed recommended).')+'</p>';
  h+='<h4>'+_('Checklist (responsible officer)')+'</h4><div class="chk">'+PERMIT_MAN.map(m=>
     '<label class="ck man '+(chk[m[0]]?'ok':'')+'"><input type="checkbox" data-pm="'+m[0]+'"'+(chk[m[0]]?' checked':'')+'><span class="ct">'+H(m[1])+'</span></label>').join('')+'</div>';
  if(P&&!P.void){
    h+='<div class="cert"><div class="ct1">'+_('GAS-FREE CERTIFICATE · ENCLOSED SPACE ENTRY PERMIT')+'</div>'+
       '<table><tr><th>Tank</th><th>'+_('Issued')+'</th><th>'+_('Valid until')+'</th><th>O₂</th><th>HC</th><th>H₂S</th><th>'+_('Pressure')+'</th><th>'+_('Cargo')+'</th></tr>'+
       '<tr><td>'+H(t.name)+'</td><td>'+H(P.tm)+'</td><td>'+_('{0} ({1} h)', H(P.untilTm), SET.permitHours)+'</td><td>'+_('{0}%', P.o2.toFixed(1))+'</td><td>'+_('{0}% LEL', P.lel.toFixed(2))+'</td><td>'+Math.round(P.h2s)+' ppm</td><td>'+Math.round(P.p)+' mmWG</td><td>'+(P.sour?_('sour (H₂S)'):_('sweet'))+'</td></tr></table>'+
       '<div class="note">'+_('Ventilation and periodic measurements continue throughout the entry. If the atmosphere degrades or the branch valve is opened, the permit is voided AUTOMATICALLY and an alarm sounds.')+'</div>'+
       '<div class="sig"><span>'+_('Responsible officer: ____________')+'</span><span>'+_('Master: ____________')+'</span><span>'+_('Attendant: ____________')+'</span></div></div>';
  } else if(P&&P.void){
    h+='<div class="note dgr"><b>'+_('Permit void:')+'</b> '+_('{0}. Everyone leaves the tank immediately; new measurements and a new permit are required.', H(P.why))+'</div>';
  } else {
    h+='<div class="note '+(allAuto&&allMan?'ok':'warn')+'">'+(allAuto&&allMan?
       _('All conditions met — the permit can be issued. It is valid for {0} hours.', SET.permitHours):
       _('Every measurement and checklist item must be satisfied before a permit is issued. Clear the red items.'))+'</div>';
  }
  h+='</div>';
  const btns=[];
  if(P&&!P.void) btns.push({t:_('Close the permit (work finished)'),f:()=>{ delete SIM.permits[id];
    SIM.event(_('PERMIT'),_('{0} entry permit closed — personnel counted, work completed', t.name),'i'); renderPermit(false); }});
  else if(P&&P.void) btns.push({t:_('Delete the void record'),f:()=>{ delete SIM.permits[id]; renderPermit(false); }});
  else btns.push({t:_('ISSUE PERMIT'),c:'pri',id:'pmIssue',f:()=>issuePermit(id)});
  btns.push({t:_('Close'),c:'pri',f:closeModal});
  if(live) patch($('mBody'),h); else openModal(_('Enclosed Space Entry Permit — {0}', t.name),h,btns);
  const ib=$('pmIssue'); if(ib) ib.disabled=!(allAuto&&allMan);
  $('mBody').querySelectorAll('[data-pm]').forEach(el=>{ el.onchange=()=>{ chk[el.dataset.pm]=el.checked; renderPermit(true); }; });
  const vb=$('pmVent'); if(vb) vb.onclick=()=>{ t.pvent=!t.pvent;
    SIM.event(_('STATUS'),_('{0} portable ventilation {1}', t.name, t.pvent?_('started'):_('stopped')),'i'); renderPermit(true); };
}
function issuePermit(id){
  const t=SIM.tanks[id-1]; if(!t)return;
  const auto=permitAuto(t); if(!auto.every(a=>a[1])) return;
  const until=SIM.t+SET.permitHours*3600;
  SIM.permits[id]={t0:SIM.t,tm:SIM.clock(),until,untilTm:clockAt(until),o2:t.o2,lel:SIM.lel(t),h2s:t.h2s,p:t.press,
                   void:false,why:'',sour:SIM.cargoSour};
  SIM.event(_('PERMIT'),_('Enclosed space entry permit issued for {0} ({1} h) — O₂ {2}%, HC {3}% LEL, H₂S {4} ppm', t.name, SET.permitHours, t.o2.toFixed(1), SIM.lel(t).toFixed(2), Math.round(t.h2s)),'i');
  renderPermit(false);
}
