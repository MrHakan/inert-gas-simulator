// Lesson list and step player
import { _ } from '../i18n.js';
import { COURSE, PARTINFO, REFCARD } from '../lessons/index.js';
import { PARTS } from '../models/layout.js';
import { baseState } from '../sim/commands.js';
import { SIM } from '../sim/sim.js';
import { icon } from './icons.js';
import { instrument, valuesAt } from './instruments.js';
import { closeModal, openDoc, openFlam, openModal } from './modal.js';
import { patch } from './patch.js';
import { openQuiz } from './quiz.js';
import { $, H, UIST } from './state.js';
import { STORE, persistProgress } from './store.js';
import { gotoCam, hideTip, setPanel, setScene, showTab } from './view.js';

/** Icon and name of each kind of lesson, and what opens it */
const KIND={doc:['doc',_('Lesson Notes'),_('Read the notes')],part:['part',_('Equipment'),_('Read the notes')],tour:['tour',_('System Tour')],
  proc:['proc',_('Procedure')],sim:['sim',_('Simulation')],fault:['fault',_('Fault Scenario')],quiz:['quiz',_('Test'),_('Start the test')],
  ref:['reference',_('Reference'),_('Open the reference card')],flam:['diagram',_('Diagram'),_('Open the diagram')]};

/* ---------------------------------------------------------------------------
   LESSON LIST
   ------------------------------------------------------------------------- */
const open=new Set();
export function buildModList(){
  $('modList').addEventListener('click',e=>{
    const b=e.target.closest('button'); if(!b)return;
    if(b.dataset.mod){ const m=+b.dataset.mod; open.has(m)?open.delete(m):open.add(m); refreshLessonMarks(); }
    else loadLesson(+b.dataset.m,+b.dataset.l);
  });
  refreshLessonMarks();
}
export function refreshLessonMarks(){
  const all=COURSE.flatMap(m=>m.lessons), done=all.filter(l=>UIST.done[l.id]).length;
  patch($('modList'),COURSE.map((m,mi)=>{
    const n=m.lessons.filter(l=>UIST.done[l.id]).length, on=open.has(mi);
    return '<div class="mod" data-key="m'+mi+'"><button class="mod-t" data-mod="'+mi+'" aria-expanded="'+on+'"><span class="no">'+(mi+1)+'</span>'+
      '<span class="nm">'+H(m.name)+'<small>'+H(m.sub)+'</small></span><span class="cnt">'+n+'/'+m.lessons.length+'</span>'+icon('next')+'</button>'+
      (on?'<ul>'+m.lessons.map((l,li)=>'<li><button class="lsn'+(UIST.done[l.id]?' done':'')+'" data-m="'+mi+'" data-l="'+li+'"'+
        (UIST.mod===mi&&UIST.les===li?' aria-current="true"':'')+'>'+icon(UIST.done[l.id]?'check':KIND[l.kind][0])+'<span>'+H(l.t)+
        (UIST.done[l.id]?'<span class="sr"> — '+_('completed')+'</span>':'')+'</span></button></li>').join('')+'</ul>':'')+'</div>';
  }).join(''));
  $('doneCnt').textContent=done+' / '+all.length;
  $('doneFill').style.width=(done/all.length*100)+'%';
}
/* ---------------------------------------------------------------------------
   LESSON LOADING
   ------------------------------------------------------------------------- */
export function curLesson(){ return (UIST.mod!=null)?COURSE[UIST.mod].lessons[UIST.les]:null; }
/** read: open the notes, test or diagram of the lesson at once. Not at the start of the program: there the scene comes first. */
export function loadLesson(mi,li,read=true){
  const L=COURSE[mi].lessons[li];
  UIST.mod=mi; UIST.les=li; UIST.step=-1; UIST.stepT=0; UIST.playing=false; UIST.answered=null; UIST.finished=false;
  STORE.put('last',{m:mi,l:li,id:L.id});
  open.add(mi);
  closeModal(); hideTip(); showTab('lesson');
  setScene(L.scene||'schem');
  baseState();
  $('whereMod').textContent=COURSE[mi].name;
  $('whereLes').textContent=L.t;
  if(L.cam&&PARTS[L.cam]) gotoCam(L.cam);
  refreshLessonMarks();
  if(L.steps){ nextStep(); UIST.playing=true; }
  else if(read) openLesson();
  renderDock();
}
/** Notes, test, card or diagram of the present lesson */
export function openLesson(){
  const L=curLesson(); if(!L)return;
  if(L.kind==='quiz') openQuiz();
  else if(L.kind==='ref') openModal(_('Quick Reference Card'),REFCARD,[{t:_('Close'),c:'pri',f:()=>{ markDone(); closeModal(); }}]);
  else if(L.kind==='flam'){ openFlam(); markDone(); }
  else openDoc();
}
export function markDone(){ const L=curLesson(); if(L&&!UIST.done[L.id]){ UIST.done[L.id]=true; refreshLessonMarks(); persistProgress(); } renderDock(); }
/* ---------------------------------------------------------------------------
   STEP PLAYER
   ------------------------------------------------------------------------- */
export function nextStep(){
  const L=curLesson(); if(!L||!L.steps)return;
  if(UIST.step>=L.steps.length-1){ UIST.playing=false; UIST.finished=true; markDone(); return; }
  UIST.step++; UIST.stepT=0; UIST.answered=null;
  const s=L.steps[UIST.step];
  if(s.act) try{ s.act(); }catch(err){ console.warn(err); }
  if(s.cam) gotoCam(s.cam);
  renderDock();
}
export function prevStep(){
  const L=curLesson(); if(!L||!L.steps)return;
  if(UIST.finished){ UIST.finished=false; renderDock(); return; }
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
  renderDock();
}
export function togglePlay(){ if(!UIST.finished) UIST.playing=!UIST.playing; renderDock(); }
/** The lesson after the present one: [module, lesson] */
function following(){
  const {mod:m,les:l}=UIST;
  return l+1<COURSE[m].lessons.length?[m,l+1]:m+1<COURSE.length?[m+1,0]:null;
}
/* ---------------------------------------------------------------------------
   LESSON PANEL — what to do now, where in the plant, which value changes
   ------------------------------------------------------------------------- */
const present=()=>{ const L=curLesson(); return L?.steps&&UIST.step>=0?L.steps[UIST.step]:null; };
export function renderDock(){
  const L=curLesson(); if(!L)return;
  const s=present(), n=L.steps?.length, next=following();
  const go=next?'<button class="btn pri" data-do="following">'+_('Next lesson')+icon('next')+'</button><span class="hint">'+H(COURSE[next[0]].lessons[next[1]].t)+'</span>':'';
  let title=L.hud.t, text=L.hud.x, act='';
  if(UIST.finished){
    title=_('Lesson completed'); text=H(L.t);
    act=go+'<button class="btn" data-do="again">'+_('Repeat')+'</button>';
  }else if(!s) act='<button class="btn'+(UIST.done[L.id]?'':' pri')+'" data-do="open">'+KIND[L.kind][2]+'</button>'+(L.hands?'<button class="btn" data-do="ctl">'+icon('controls')+_('Open the Control tab')+'</button>':'')+(UIST.done[L.id]?go:'');
  else if(s.choices){
    const a=UIST.answered;
    title=s.choices.q; text='';
    act='<div class="opts">'+s.choices.opts.map((o,i)=>'<button class="opt'+(a===null?'':o.ok?' right':i===a?' wrong':'')+'" data-opt="'+i+'"'+(a===null?'':' disabled')+'>'+
      '<b>'+String.fromCharCode(65+i)+'</b><span>'+H(o.t)+'</span></button>').join('')+'</div>';
    if(a!==null){ const o=s.choices.opts[a];
      act+='<div class="fb '+(o.ok?'right':'wrong')+'">'+icon(o.ok?'check':'close')+'<span>'+H(o.fb)+'</span></div><button class="btn pri" data-do="next">'+_('Continue')+icon('next')+'</button>'; }
  }else{
    title=s.t; text=s.d;
    if(s.manual) act='<button class="btn pri" data-do="next">'+_('Apply and continue')+icon('next')+'</button>';
    else if(s.until) act=(L.hands?'<button class="btn" data-do="ctl">'+icon('controls')+_('Open the Control tab')+'</button>':'')+
      '<span class="hint">'+(L.hands?_('Do this on the Control tab. The step goes on when the plant gets there.'):_('Goes on when the plant gets there.'))+'</span>';
  }
  $('stageBadge').innerHTML=icon(KIND[L.kind][0])+(s?.choices&&!UIST.finished?_('Your decision'):KIND[L.kind][1]);
  $('progStep').textContent=s&&!UIST.finished?_('Step {0} / {1}', UIST.step+1, n):'';
  $('dock').classList.toggle('ask',!!s?.choices&&!UIST.finished);
  $('dock').classList.toggle('steps',!!n);
  patch($('hudTitle'),H(title)); patch($('hudText'),H(text)); patch($('hudAct'),act);
  $('pPrev').disabled=!n||(UIST.step<=0&&!UIST.finished); $('pNext').disabled=!n||UIST.finished; $('pPlay').disabled=!n||UIST.finished;
  $('pInfo').hidden=!L.steps||!L.doc;
  const p=$('pPlay'), t=UIST.playing?_('Pause'):_('Play'); patch(p,icon(UIST.playing?'pause':'play')); p.title=t+' ('+_('Space')+')'; p.setAttribute('aria-label',t);
  renderWatch();
}
/** Name of a piece of equipment as it stands on its plate */
const plateOf=key=>key==='main'?_('Whole plant'):key==='ship'?_('The ship'):/^tank\d+$/.test(key)?_('Tank {0}', SIM.tanks[+key.slice(4)-1].name):(PARTINFO[key]?.n||'').replace(/\s*[(—].*$/,'');
/** Values beside the step and the time that has passed in it; called several times a second */
export function renderWatch(){
  const L=curLesson(); if(!L)return;
  const s=present(), key=s?.cam||L.part||L.cam||'main', tank=/^tank\d+$/.test(key)?SIM.tanks[+key.slice(4)-1]:SIM.active();
  patch($('watch'),'<button class="plate" data-cam="'+key+'" title="'+_('Show in the scene')+'">'+H(plateOf(key))+'</button>'+valuesAt(key,tank).map(k=>instrument(k,tank)).join(''));
  const n=L.steps?.length||0;
  patch($('progBar'),Array.from({length:n},(_x,k)=>{
    const part=k<UIST.step||UIST.finished?1:k>UIST.step?0:s.manual||s.choices||s.until?0.5:Math.min(UIST.stepT/(s.dur||6),1);
    return '<i'+(k===UIST.step&&!UIST.finished?' class="cur"':'')+'><b style="width:'+Math.round(part*100)+'%"></b></i>'; }).join(''));
}
function answer(i){
  const o=present().choices.opts[i];
  UIST.answered=i;
  renderDock();
  SIM.event(o.ok?_('CORRECT'):_('WRONG'),o.fb,o.ok?'i':'w');
}
$('dock').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b||b.disabled)return;
  if(b.dataset.opt) answer(+b.dataset.opt);
  else if(b.dataset.cam) gotoCam(b.dataset.cam);
  else ({next:nextStep,open:openLesson,again:()=>loadLesson(UIST.mod,UIST.les),ctl:()=>{ setPanel('ctl'); showTab('ctl'); },
         following:()=>loadLesson(...following())})[b.dataset.do]?.();
});
