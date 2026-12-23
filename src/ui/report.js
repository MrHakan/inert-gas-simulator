// Alarm history, session report, IG log book
import { _, locale } from '../i18n.js';
import { SIM } from '../sim/sim.js';
import { OPMODES } from './controls.js';
import { clockAt, fmtDur } from './format.js';
import { closeModal, openModal } from './modal.js';
import { RULES, SESSION, sessionEnd, sessionGrade, sessionScore } from './session.js';
import { $, H } from './state.js';
import { STORE } from './store.js';

/* ---------------------------------------------------------------------------
   ALARM HISTORY
   ------------------------------------------------------------------------- */
export function openAlarmHist(){
  const rows=SIM.alarmHist.map(a=>'<tr><td>'+H(a.tm)+'</td><td>'+(a.l==='a'?'<span class="pill r">ALARM</span>':'<span class="pill a">'+_('WARNING')+'</span>')+
    '</td><td>'+H(a.m)+'</td><td>'+(a.tAck!=null?clockAt(a.tAck):'—')+'</td><td>'+(a.tClr!=null?clockAt(a.tClr):'<b style="color:#ff8f8f">'+_('active')+'</b>')+'</td></tr>').join('');
  openModal(_('Alarm History'),
    '<p style="font-size:12px;color:var(--txt2)">'+_('Last {0} alarms — times raised, acknowledged (ACK) and cleared (simulation time). Acknowledging silences the horn; the indication stays until the alarm condition is removed.', SIM.alarmHist.length)+'</p>'+
    '<div style="overflow:auto"><table><tr><th>'+_('Time')+'</th><th>'+_('Level')+'</th><th>'+_('Message')+'</th><th>'+_('ACK')+'</th><th>'+_('Cleared')+'</th></tr>'+
    (rows||'<tr><td colspan="5">'+_('No entries')+'</td></tr>')+'</table></div>',
    [{t:_('Clear history'),f:()=>{ SIM.alarmHist=SIM.alarmHist.filter(a=>a.tClr===null); openAlarmHist(); }},
     {t:_('Close'),c:'pri',f:closeModal}]);
}
/* ---------------------------------------------------------------------------
   SESSION REPORT — score, violations, IG log book, alarm summary
   ------------------------------------------------------------------------- */
function opName(k){ return (OPMODES.filter(o=>o[0]===k)[0]||[k,k])[1]; }
function igLogTable(n){
  const L=SIM.igLog.slice(0,n||48);
  if(!L.length) return '<div class="note">'+_('No entries — a record is made automatically when a session starts and every simulated hour (ISGOTT: O₂ and pressure are recorded regularly).')+'</div>';
  const iggN={off:'—',purge:_('purging'),ignite:_('ignition'),run:_('running'),trip:'TRIP'};
  return '<div style="overflow:auto"><table class="iglog"><tr><th>'+_('Day / time')+'</th><th>'+_('Mode')+'</th><th>'+_('Supply O₂')+'</th><th>'+_('Pressure')+'</th><th>'+_('Flow')+'</th><th>'+_('Blower')+'</th><th>'+_('Boiler')+'</th><th>IGG</th><th>'+_('Highest tank O₂')+'</th><th>'+_('Air')+'</th><th>'+_('Remark')+'</th></tr>'+
    L.map(r=>'<tr><td>'+_('D{0} {1}', r.day, r.tm)+'</td><td>'+H(opName(r.op))+'</td><td>'+(r.valid?_('{0}%', r.o2.toFixed(1)):'<span class="pill a">'+_('not verified')+'</span>')+
      '</td><td>'+r.p+' mmWG</td><td>'+r.q+' m³/h</td><td>'+H(r.fans)+'</td><td>'+_('{0}%', r.boiler)+'</td><td>'+H(iggN[r.igg]||'—')+
      '</td><td>'+_('{0}%', r.worst.toFixed(1))+'</td><td>'+r.tAir.toFixed(0)+'°C</td><td>'+H(r.reason)+'</td></tr>').join('')+'</table></div>';
}
export function openReport(){
  const sc=sessionScore(), gr=sessionGrade(sc);
  const started=SESSION.on||SESSION.ended;
  const dur=started? ((SESSION.ended?SESSION.tEnd:SIM.t)-SESSION.t0) : 0;
  let h='<div class="rep">';
  h+='<div class="repHead"><div><div class="rl">'+_('OPERATION ASSESSMENT REPORT')+'</div><div class="rs">'+
     _('{0} · simulated time {1} · {2}', SESSION.on?_('Session running'):(SESSION.ended?_('Session completed'):_('Session not started — use "Start session" on the CONTROL tab')), fmtDur(dur), new Date().toLocaleString(locale))+
     '</div></div>'+
     '<div class="repScore '+(sc>=75?'ok':(sc>=60?'mid':'bad'))+'"><b>'+(started?sc:'—')+'</b><span>'+(started?gr:_('SCORE'))+'</span></div></div>';
  const opsT=Object.keys(SESSION.ops||{}).filter(k=>SESSION.ops[k]>60).map(k=>opName(k)+' '+fmtDur(SESSION.ops[k])).join(' · ')||'—';
  const pvN=(SIM.pvLifts||0)+SIM.tanks.reduce((a,t)=>a+t.pvLift,0);
  h+='<h4>'+_('Summary')+'</h4><dl class="kv"><dt>'+_('Operating modes')+'</dt><dd>'+H(opsT)+'</dd>'+
     '<dt>'+_('Number of alarms')+'</dt><dd>'+_('{0} (critical {1})', SIM.alarmHist.length, SIM.alarmHist.filter(a=>a.l==='a').length)+'</dd>'+
     '<dt>'+_('Automatic shutdowns')+'</dt><dd>'+(SIM.tripCount||0)+'</dd><dt>'+_('P/V valve lifts')+'</dt><dd>'+pvN+'</dd>'+
     '<dt>'+_('Interlock status')+'</dt><dd>'+(SIM.interlocks?_('active'):_('BYPASS'))+'</dd>'+
     '<dt>'+_('Points deducted')+'</dt><dd>'+SESSION.pen.reduce((a,p)=>a+p.pts,0)+'</dd></dl>';
  h+='<h4>'+_('Score breakdown')+'</h4>';
  if(!SESSION.pen.length) h+='<div class="note ok">'+_('No rule violations recorded.')+'</div>';
  else h+='<table><tr><th>'+_('Time')+'</th><th>'+_('Violation')+'</th><th>'+_('Points')+'</th></tr>'+SESSION.pen.map(p=>'<tr><td>'+H(p.tm)+'</td><td>'+H(p.msg)+'</td><td>−'+p.pts+'</td></tr>').join('')+'</table>';
  h+='<h4>'+_('IG log book (hourly)')+'</h4>'+igLogTable(48);
  h+='<h4>'+_('Alarm history (last 12)')+'</h4>'+(SIM.alarmHist.length?
     '<table><tr><th>'+_('Time')+'</th><th>'+_('Level')+'</th><th>'+_('Message')+'</th><th>'+_('ACK')+'</th></tr>'+SIM.alarmHist.slice(0,12).map(a=>'<tr><td>'+H(a.tm)+'</td><td>'+(a.l==='a'?'ALARM':_('warning'))+'</td><td>'+H(a.m)+'</td><td>'+(a.tAck!=null?clockAt(a.tAck):'—')+'</td></tr>').join('')+'</table>':'<div class="note">'+_('No alarms.')+'</div>');
  h+='<h4>'+_('Scoring rules')+'</h4><table><tr><th>'+_('Rule')+'</th><th>'+_('Points')+'</th></tr>'+Object.keys(RULES).map(k=>'<tr><td>'+H(RULES[k].t)+'</td><td>−'+RULES[k].pts+'</td></tr>').join('')+'</table>';
  const hist=STORE.get('sessions',[]);
  if(hist.length) h+='<h4>'+_('Previous sessions')+'</h4><table><tr><th>'+_('Date')+'</th><th>'+_('Points')+'</th><th>'+_('Result')+'</th><th>'+_('Duration')+'</th><th>'+_('Violation')+'</th></tr>'+
     hist.map(s=>'<tr><td>'+H(new Date(s.when).toLocaleString(locale))+'</td><td>'+s.score+'</td><td>'+H(s.grade)+'</td><td>'+fmtDur(s.dur)+'</td><td>'+s.pens+'</td></tr>').join('')+'</table>';
  h+='<div class="note">'+_('The score starts at 100; every rule violation deducts the points listed. Result: ≥90 Excellent · ≥75 Good · ≥60 Satisfactory · &lt;60 Unsatisfactory.')+'</div></div>';
  openModal(_('Session Report and IG Log Book'),h,[
    {t:_('Print'),f:printReport},{t:_('Copy as text'),f:copyReport},
    {t:SESSION.on?_('End session'):_('Close'),c:'pri',f:()=>{ if(SESSION.on){ sessionEnd(); } else closeModal(); }}]);
}
function printReport(){
  const pa=$('printArea'); if(!pa)return;
  pa.innerHTML='<h2>'+_('IGS Training Simulator — Session Report')+'</h2>'+$('mBody').innerHTML;
  document.body.classList.add('printing');
  try{ window.print(); }catch(e){}
  setTimeout(()=>{ document.body.classList.remove('printing'); },1500);
}
function reportText(){
  const sc=sessionScore();
  let s=_('IGS TRAINING SIMULATOR — SESSION REPORT\n{0}', new Date().toLocaleString(locale))+'\n';
  s+=_('Score: {0} ({1})\n\nVIOLATIONS', sc, sessionGrade(sc))+'\n';
  s+=SESSION.pen.length? SESSION.pen.map(p=>p.tm+'  −'+p.pts+'  '+p.msg).join('\n') : _('(none)');
  s+='\n\n'+_('IG LOG BOOK\nDay/Time | Mode | O2 | Pressure | Flow | Blower | Boiler | IGG | Highest tank O2 | Air | Remark')+'\n';
  s+=SIM.igLog.slice(0,48).map(r=>_('D{0} {1} | {2} | {3} | {4} | {5} | {6} | {7}% | {8} | {9}% | {10}°C | {11}', r.day, r.tm, opName(r.op), r.valid?r.o2.toFixed(1)+'%':'?', r.p, r.q, r.fans, r.boiler, r.igg, r.worst.toFixed(1), r.tAir.toFixed(0), r.reason)).join('\n');
  s+='\n\n'+_('ALARMS\n{0}', SIM.alarmHist.slice(0,30).map(a=>a.tm+' '+(a.l==='a'?'ALARM':_('warning'))+' '+a.m).join('\n'));
  return s;
}
function copyReport(){
  const txt=reportText();
  const done=()=>SIM.event(_('STATUS'),_('Report text copied to the clipboard'),'i');
  try{ if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(txt).then(done,()=>fallbackCopy(txt,done)); return; } }catch(e){}
  fallbackCopy(txt,done);
}
function fallbackCopy(txt,done){
  try{ const ta=document.createElement('textarea'); ta.value=txt; ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done(); }
  catch(e){ SIM.event(_('STATUS'),_('Copying was blocked by the browser — use Print instead'),'w'); }
}
