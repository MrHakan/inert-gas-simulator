// Lesson list and step player
import { _ } from '../i18n.js';
import { COURSE, REFCARD } from '../lessons/index.js';
import { PARTS } from '../models/layout.js';
import { baseState } from '../sim/commands.js';
import { SIM } from '../sim/sim.js';
import { drawer } from './buttons.js';
import { closeModal, openDoc, openFlam, openModal } from './modal.js';
import { openQuiz } from './quiz.js';
import { $, H, UIST } from './state.js';
import { STORE, persistProgress } from './store.js';
import { gotoCam, setScene } from './view.js';

/* ---------------------------------------------------------------------------
   LEFT PANEL — module / lesson list
   ------------------------------------------------------------------------- */
export function buildModList(){
  const box=$('modList'); box.innerHTML='';
  COURSE.forEach((m,mi)=>{
    const d=document.createElement('div');
    d.className='mod'+(mi===0?' open':'');
    d.innerHTML='<div class="mod-t"><div class="ic">'+m.icon+'</div>'+
      '<div class="nm">'+H(m.name)+'<i>'+H(m.sub)+'</i></div><div class="ar">▸</div></div>'+
      '<div class="mod-c"></div>';
    const c=d.querySelector('.mod-c');
    m.lessons.forEach((l,li)=>{
      const e=document.createElement('div');
      e.className='lsn'; e.dataset.m=mi; e.dataset.l=li;
      e.innerHTML='<div class="n">'+(li+1)+'</div><div class="t">'+H(l.t)+'</div>';
      e.onclick=()=>loadLesson(mi,li);
      c.appendChild(e);
    });
    d.querySelector('.mod-t').onclick=()=>d.classList.toggle('open');
    box.appendChild(d);
  });
  refreshLessonMarks();
}
export function refreshLessonMarks(){
  let total=0,done=0;
  COURSE.forEach((m,mi)=>m.lessons.forEach((l,li)=>{
    total++;
    const el=document.querySelector('.lsn[data-m="'+mi+'"][data-l="'+li+'"]');
    if(!el)return;
    const isDone=!!UIST.done[l.id];
    if(isDone)done++;
    el.classList.toggle('done',isDone);
    el.classList.toggle('active',UIST.mod===mi&&UIST.les===li);
  }));
  $('doneCnt').textContent=done+' / '+total;
  $('doneFill').style.width=(total?done/total*100:0)+'%';
  $('progPct').textContent=_('{0}%', Math.round(total?done/total*100:0));
}
/* ---------------------------------------------------------------------------
   LESSON LOADING
   ------------------------------------------------------------------------- */
export function curLesson(){ return (UIST.mod!=null)?COURSE[UIST.mod].lessons[UIST.les]:null; }
export function loadLesson(mi,li){
  drawer(null);
  UIST.mod=mi; UIST.les=li; UIST.step=-1; UIST.stepT=0; UIST.playing=false; UIST.answered=null;
  STORE.put('last',{m:mi,l:li,id:COURSE[mi].lessons[li].id});
  const L=COURSE[mi].lessons[li];
  setScene(L.scene||'schem');
  baseState();
  $('hudIcon').textContent=L.hud?L.hud.i:'📘';
  $('hudTitle').textContent=L.hud?L.hud.t:L.t;
  $('hudText').textContent=L.hud?L.hud.x:'';
  $('progName').textContent=L.t;
  $('stageBadge').textContent=({doc:_('Lesson Notes'),tour:_('System Tour'),part:_('Equipment'),proc:_('Procedure'),
    sim:_('Simulation'),fault:_('Fault Scenario'),quiz:_('Test'),ref:_('Reference'),flam:_('Diagram')})[L.kind]||_('Lesson');
  if(L.cam&&PARTS[L.cam]) gotoCam(L.cam);
  setModeChip(L.t);
  refreshLessonMarks();
  renderHudActions();
  if(L.kind==='quiz'){ UIST.quizAns=[]; UIST.quizDone=false; openQuiz(); }
  else if(L.kind==='ref') openModal(_('Quick Reference Card'),REFCARD,[{t:_('Close'),c:'pri',f:closeModal}]);
  else if(L.kind==='flam'){ openFlam(); markDone(); }
  else if(L.kind==='doc'||L.kind==='part'){ openDoc(); }
  if(L.steps){ UIST.step=-1; nextStep(); UIST.playing=true; }
  updatePlayBtn();
  updateProg();
}
export function markDone(){ const L=curLesson(); if(L){ UIST.done[L.id]=true; refreshLessonMarks(); persistProgress(); } }
function setModeChip(t){ $('modeTxt').textContent=t.toUpperCase(); }
/* ---------------------------------------------------------------------------
   STEP PLAYER
   ------------------------------------------------------------------------- */
export function nextStep(){
  const L=curLesson(); if(!L||!L.steps)return;
  if(UIST.step>=L.steps.length-1){ UIST.playing=false; markDone(); updatePlayBtn(); return; }
  UIST.step++; UIST.stepT=0; UIST.answered=null;
  const s=L.steps[UIST.step];
  if(s.act) try{ s.act(); }catch(err){ console.warn(err); }
  if(s.cam) gotoCam(s.cam);
  renderHudActions();
  updateProg();
}
export function prevStep(){
  const L=curLesson(); if(!L||!L.steps)return;
  if(UIST.step<=0)return;
  // to step back, rebuild the lesson from the start and replay quickly up to that step
  const target=UIST.step-1;
  baseState(); UIST.step=-1;
  for(let k=0;k<=target;k++){
    UIST.step=k;
    const s=L.steps[k];
    if(s.act) try{ s.act(); }catch(err){}
  }
  UIST.stepT=0; UIST.answered=null;
  const s=L.steps[target]; if(s&&s.cam) gotoCam(s.cam);
  renderHudActions(); updateProg();
}
function updateProg(){
  const L=curLesson();
  if(!L||!L.steps){ $('progFill').style.width=(L&&UIST.done[L.id])?'100%':'0%'; $('progStep').textContent='–'; return; }
  const n=L.steps.length, i=Math.max(UIST.step,0)+1;
  $('progFill').style.width=(i/n*100)+'%';
  $('progStep').textContent=_('Step {0} / {1}', i, n);
}
export function updatePlayBtn(){ $('pPlay').textContent=UIST.playing?'❚❚':'▶'; }
/* Step card and interaction buttons inside the HUD */
function renderHudActions(){
  const L=curLesson(); const card=$('hudCard');
  const old=card.querySelector('.sa'); if(old)old.remove();
  const oldq=card.querySelector('.hq'); if(oldq)oldq.remove();
  if(!L||!L.steps||UIST.step<0)return;
  const s=L.steps[UIST.step];
  if(s.choices){
    $('hudIcon').textContent='❓';
    $('hudTitle').textContent=_('Assessment');
    $('hudText').textContent=s.choices.q;
    const box=document.createElement('div'); box.className='hq';
    box.style.cssText='margin-top:9px;display:flex;flex-direction:column;gap:5px';
    s.choices.opts.forEach((o,i)=>{
      const b=document.createElement('button');
      b.className='sabtn'; b.style.cssText='text-align:left;white-space:normal;line-height:1.4';
      b.textContent=String.fromCharCode(65+i)+') '+o.t;
      b.onclick=()=>answerChoice(i);
      box.appendChild(b);
    });
    card.appendChild(box);
  }else{
    $('hudIcon').textContent=s.warn?'⚠️':(L.hud?L.hud.i:'📘');
    $('hudTitle').textContent=s.t;
    $('hudText').textContent=s.d;
    if(s.manual){
      const box=document.createElement('div'); box.className='sa';
      box.style.cssText='margin-top:9px;display:flex;gap:6px;flex-wrap:wrap';
      const b=document.createElement('button');
      b.className='sabtn pri'; b.textContent=_('Apply and continue ▸');
      b.onclick=()=>{ nextStep(); };
      box.appendChild(b);
      card.appendChild(box);
    }
  }
}
function answerChoice(i){
  const L=curLesson(); const s=L.steps[UIST.step];
  const o=s.choices.opts[i];
  UIST.answered=i;
  const card=$('hudCard');
  const box=card.querySelector('.hq');
  if(box){
    [...box.children].forEach((b,k)=>{
      b.disabled=true;
      if(s.choices.opts[k].ok){ b.style.background='#0f3320'; b.style.borderColor='#2c7a4b'; b.style.color='#a7f0c4'; }
      else if(k===i){ b.style.background='#3a1414'; b.style.borderColor='#8f2b2b'; b.style.color='#ffb6b6'; }
    });
    const fb=document.createElement('div');
    fb.style.cssText='margin-top:8px;font-size:11.5px;padding:8px 10px;border-radius:7px;line-height:1.5;'+
      (o.ok?'background:#0b2015;border-left:3px solid #22c55e;color:#a7f0c4':'background:#200d0d;border-left:3px solid #ef4444;color:#ffb6b6');
    fb.textContent=(o.ok?'✔ ':'✘ ')+o.fb;
    box.appendChild(fb);
    const nb=document.createElement('button');
    nb.className='sabtn pri'; nb.textContent=_('Continue ▸'); nb.style.marginTop='8px';
    nb.onclick=()=>nextStep();
    box.appendChild(nb);
  }
  SIM.event(o.ok?_('CORRECT'):_('WRONG'),o.fb,o.ok?'i':'w');
}
