// Buttons, scene clicks, keyboard
import { CV } from '../engine/camera.js';
import { pickAt } from '../engine/labels.js';
import { _ } from '../i18n.js';
import { HELPDOC, REFCARD } from '../lessons/index.js';
import { syncFlows } from '../sim/flows.js';
import { SIM } from '../sim/sim.js';
import { nextStep, openLesson, prevStep, togglePlay } from './lessons.js';
import { closeModal, openFlam, openModal } from './modal.js';
import { renderAlarms } from './monitor.js';
import { openQuiz } from './quiz.js';
import { openAlarmHist, openReport } from './report.js';
import { SND } from './sound.js';
import { $, UIST } from './state.js';
import { persistUI, resetProgress } from './store.js';
import { applyVis, gotoCam, hideTip, markView, setPanel, setScene, showPartInfo, showTab } from './view.js';

const on=(id,f)=>{ $(id).onclick=f; };
/* ---- scene ---- */
const toggle=(id,key,after)=>on(id,()=>{ UIST[key]=!UIST[key]; markView(); after?.(); persistUI(); });
toggle('vLabels','labels');
toggle('vCut','cut',applyVis);
toggle('vFlow','flow',syncFlows);
toggle('vWire','wire');
toggle('vSea','sea');
on('vReset',()=>gotoCam(UIST.scene==='ship'?'ship':'main'));

/* ---- lesson ---- */
on('pPlay',togglePlay);
on('pNext',nextStep);
on('pPrev',prevStep);
on('pInfo',openLesson);
$('speed').addEventListener('click',e=>{ const s=e.target.closest('button')?.dataset.s; if(s){ UIST.speed=+s; markSpeed(); } });
function markSpeed(){ $('speed').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===UIST.speed)); }
markSpeed();
on('btnResetProg',resetProgress);

/* ---- tools ---- */
on('btnFlam',openFlam);
on('btnRef',()=>openModal(_('Quick Reference Card'),REFCARD));
on('btnQuiz',()=>openQuiz());
on('btnReport',openReport);
on('btnSnd',()=>SND.toggle());
on('btnHelp',()=>openModal(_('Help and Usage'),HELPDOC));
function more(show){ $('tools').classList.toggle('open',show); $('btnMore').setAttribute('aria-expanded',show); }
on('btnMore',e=>{ e.stopPropagation(); more(!$('tools').classList.contains('open')); });
document.addEventListener('click',()=>more(false));

/* ---- panels ---- */
on('tabBmon',()=>setPanel('mon'));
on('tabBctl',()=>setPanel('ctl'));
$('tabs').addEventListener('click',e=>{ const t=e.target.closest('button')?.dataset.tab; if(t){ closeModal(); showTab(t); } });
on('alAck',()=>{ SIM.ackAll(); renderAlarms(); });
on('alSil',()=>{ SIM.silence(); renderAlarms(); });
on('alHist',openAlarmHist);
$('alarmTop').addEventListener('click',e=>{ const d=e.target.closest('button')?.dataset.do;
  if(d==='ack'){ SIM.ackAll(); renderAlarms(); }
  else if(d){ setPanel('mon'); showTab('mon'); $('alarmBox').scrollIntoView({block:'start',behavior:'smooth'}); } });

/* ---- a click on the model opens the card of that equipment ---- */
const PART={scrubnoz:'scrubber',scrub:'scrubber',seal:'seal',fan1:'fan1',fan2:'fan2',fanm1:'fan1',fanm2:'fan2',condenser:'condenser',boiler:'boiler',funnel:'boiler',pvbreaker:'pvbreaker',igg:'igg',
  analyser:'o2',presgauge:'press',venthead:'mast',shipvh:'mast',manifold:'manifold',shipmanifold:'manifold',hull:'shiper',accom:'shiper'};
CV.addEventListener('click',e=>{
  const r=CV.getBoundingClientRect(), n=pickAt(e.clientX-r.left,e.clientY-r.top,r.width,r.height)?.name;
  if(!n)return;
  const [,valve]=/^v\.s?(\w+)$/.exec(n)||[], own=PART[n]||PART[n.slice(1)];               // on board the names begin with s
  const k=own||(valve&&!/^(tk|stm)/.test(valve)?valve:/^(p|sp)\./.test(n)?'main':/^s?turb/.test(n)?'turbine':/^s?pump/.test(n)?'pumps':/^s?pv\d/.test(n)?'pvvalve':/^(s?tank|tk)\d/.test(n)?'tank':null);
  if(k) showPartInfo(k,true);
});

/* ---- keyboard ---- */
const KEYS={l:'vLabels',c:'vCut',f:'vFlow',w:'vWire',s:'vSea',r:'vReset',' ':'pPlay',arrowright:'pNext',arrowleft:'pPrev'};
window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase(), modal=$('modal');
  if(k==='escape'){ if(modal.classList.contains('side')) closeModal(); hideTip(); more(false); return; }
  if(e.ctrlKey||e.metaKey||e.altKey||(modal.open&&!modal.classList.contains('side'))||e.target.matches?.('input,select,textarea')) return;
  if(k===' '&&e.target.closest?.('button,summary')) return;                                // there the space bar presses the button
  if(k==='g') setScene(UIST.scene==='ship'?'schem':'ship');
  else if(KEYS[k]){ e.preventDefault(); $(KEYS[k]).click(); }
});
