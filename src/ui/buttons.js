// Buttons, keyboard, drawers
import { CV } from '../engine/camera.js';
import { pickAt } from '../engine/labels.js';
import { _ } from '../i18n.js';
import { HELPDOC, REFCARD } from '../lessons/index.js';
import { syncFlows } from '../sim/flows.js';
import { SIM } from '../sim/sim.js';
import { renderCtl } from './controls.js';
import { curLesson, nextStep, prevStep, updatePlayBtn } from './lessons.js';
import { closeModal, openDoc, openFlam, openModal } from './modal.js';
import { renderAlarms } from './monitor.js';
import { openQuiz } from './quiz.js';
import { openAlarmHist, openReport } from './report.js';
import { SND } from './sound.js';
import { $, UIST } from './state.js';
import { persistUI, resetProgress } from './store.js';
import { applyVis, gotoCam, setScene, showPartInfo } from './view.js';

/* ---------------------------------------------------------------------------
   BUTTONS
   ------------------------------------------------------------------------- */
function tog(id,key,after){
  $(id).onclick=()=>{ UIST[key]=!UIST[key]; $(id).classList.toggle('on',UIST[key]); if(after)after(); persistUI(); };
}
tog('vLabels','labels');
tog('vCut','cut',applyVis);
tog('vFlow','flow',syncFlows);
tog('vWire','wire');
tog('vSea','sea');
$('vReset').onclick=()=>gotoCam(UIST.scene==='ship'?'ship':'main');
$('vScene').onclick=()=>{
  const s=UIST.scene==='ship'?'schem':'ship';
  setScene(s);
  $('vScene').classList.toggle('on',s==='ship');
  $('vScene').textContent=s==='ship'?'🚢':'🏭';
};
$('vScene').textContent='🏭';
$('pPlay').onclick=()=>{ UIST.playing=!UIST.playing; updatePlayBtn(); };
$('pNext').onclick=()=>{ const L=curLesson(); if(L&&L.steps)nextStep(); };
$('pPrev').onclick=()=>{ const L=curLesson(); if(L&&L.steps)prevStep(); };
$('pInfo').onclick=()=>{ const L=curLesson(); if(!L)return;
  if(L.kind==='quiz')openQuiz(); else if(L.kind==='ref')openModal(_('Quick Reference Card'),REFCARD,null);
  else if(L.kind==='flam')openFlam(); else openDoc(); };
document.querySelectorAll('.spd button').forEach(b=>{
  b.onclick=()=>{ document.querySelectorAll('.spd button').forEach(x=>x.classList.remove('on'));
                  b.classList.add('on'); UIST.speed=parseFloat(b.dataset.s); };
});
$('tabBmon').onclick=()=>{ UIST.tab='mon'; $('tabMon').style.display=''; $('tabCtl').style.display='none';
  $('tabBmon').classList.add('on'); $('tabBctl').classList.remove('on'); };
$('tabBctl').onclick=()=>{ UIST.tab='ctl'; $('tabMon').style.display='none'; $('tabCtl').style.display='';
  $('tabBctl').classList.add('on'); $('tabBmon').classList.remove('on'); renderCtl(); };
$('btnFlam').onclick=openFlam;
$('btnRef').onclick=()=>openModal(_('Quick Reference Card'),REFCARD,null);
$('btnQuiz').onclick=()=>{ UIST.quizDone=false; openQuiz(); };
$('btnHelp').onclick=()=>openModal(_('Help and Usage'),HELPDOC,null);
/* Side panels on small screens: one at a time, closed by touching the scene or picking a lesson */
export function drawer(id){ ['left','right'].forEach(d=>$(d).classList.toggle('mshow',d===id&&!$(d).classList.contains('mshow'))); }
$('mobL').onclick=()=>drawer('left');
$('mobR').onclick=()=>drawer('right');
$('center').addEventListener('pointerdown',()=>drawer(null));
CV.addEventListener('click',e=>{
  const r=CV.getBoundingClientRect();
  const n=pickAt(e.clientX-r.left,e.clientY-r.top,r.width,r.height);
  if(!n)return;
  const map={scrub:'scrubber',scrubnoz:'scrubber',sscrub:'scrubber',sscrubnoz:'scrubber',seal:'seal',sseal:'seal',
    fan1:'fan1',fan2:'fan2',sfan1:'fan1',sfan2:'fan2',fanm1:'fan1',fanm2:'fan2',condenser:'condenser',sboiler:'boiler',pvbreaker:'pvbreaker',spvbreaker:'pvbreaker',
    boiler:'boiler',funnel:'boiler',analyser:'o2',presgauge:'press',venthead:'mast',shipvh:'mast',
    tk1:'tank1',tk2:'tank2',tk3:'tank3',pv1:'pvvalve',pv2:'pvvalve',pv3:'pvvalve',manifold:'manifold',shipmanifold:'manifold',
    hull:'shiper',accom:'shiper',igg:'igg',sigg:'igg'};
  const k=map[n.name]||(n.name.indexOf('p.')===0||n.name.indexOf('sp.')===0?'main':null);
  if(k)showPartInfo(k,true);
});
window.addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT')return;
  const k=e.key.toLowerCase();
  if(k==='l')$('vLabels').click();
  else if(k==='c')$('vCut').click();
  else if(k==='f')$('vFlow').click();
  else if(k==='w')$('vWire').click();
  else if(k==='s')$('vSea').click();
  else if(k==='g')$('vScene').click();
  else if(k==='r')$('vReset').click();
  else if(k===' '){ e.preventDefault(); $('pPlay').click(); }
  else if(k==='arrowright')$('pNext').click();
  else if(k==='arrowleft')$('pPrev').click();
  else if(k==='escape'){ closeModal(); drawer(null); }
});
/* ---------------------------------------------------------------------------
   BUTTON BINDINGS (v3)
   ------------------------------------------------------------------------- */
if($('btnSnd')) $('btnSnd').onclick=()=>SND.toggle();
if($('btnReport')) $('btnReport').onclick=openReport;
if($('alAck')) $('alAck').onclick=()=>{ SIM.ackAll(); renderAlarms(); };
if($('alSil')) $('alSil').onclick=()=>{ SIM.silence(); renderAlarms(); };
if($('alHist')) $('alHist').onclick=openAlarmHist;
if($('btnResetProg')) $('btnResetProg').onclick=resetProgress;
