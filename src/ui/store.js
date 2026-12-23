// Saved progress
import { _ } from '../i18n.js';
import { COURSE } from '../lessons/index.js';
import { SIM } from '../sim/sim.js';
import { refreshLessonMarks } from './lessons.js';
import { SND } from './sound.js';
import { $, UIST } from './state.js';

/* ---------------------------------------------------------------------------
   SAVED DATA — progress, test score, preferences, session history (localStorage)
   ------------------------------------------------------------------------- */
export const STORE={
  key:'igs.sim.v3', d:null,
  load(){ if(this.d)return this.d;
    try{ const s=localStorage.getItem(this.key); this.d=s?JSON.parse(s):null; }catch(e){ this.d=null; }
    if(!this.d||typeof this.d!=='object') this.d={}; return this.d; },
  save(){ try{ localStorage.setItem(this.key,JSON.stringify(this.load())); }catch(e){} },
  get(k,def){ const d=this.load(); return (k in d)?d[k]:def; },
  put(k,v){ this.load()[k]=v; this.save(); },
  reset(){ this.d={}; try{ localStorage.removeItem(this.key); }catch(e){} }
};
export function persistProgress(){ STORE.put('done',UIST.done); }
export function persistUI(){ STORE.put('ui',{labels:UIST.labels,cut:UIST.cut,flow:UIST.flow,wire:UIST.wire,sea:UIST.sea}); }
export function restoreProgress(){
  const d=STORE.load();
  if(d.done&&typeof d.done==='object') UIST.done=Object.assign({},d.done);
  if(d.ui&&typeof d.ui==='object'){
    ['labels','cut','flow','wire','sea'].forEach(k=>{
      if(typeof d.ui[k]==='boolean'&&UIST[k]!==d.ui[k]){ UIST[k]=d.ui[k];
        const b=$('v'+k.charAt(0).toUpperCase()+k.slice(1)); if(b) b.classList.toggle('on',UIST[k]); }
    });
  }
  if(d.sound===false&&SND.on){ SND.on=false; const b=$('btnSnd'); if(b){ b.textContent='🔇'; b.classList.remove('on'); } }
  updateBestQuiz();
}
export function lastLesson(){ const l=STORE.get('last',null);
  if(l&&l.id) for(let m=0;m<COURSE.length;m++){ const i=COURSE[m].lessons.findIndex(x=>x.id===l.id); if(i>=0) return {m,l:i}; }
  if(l&&COURSE[l.m]&&COURSE[l.m].lessons[l.l]) return l; return {m:0,l:0}; }
export function saveQuizScore(pct){
  const q=STORE.get('quiz',{best:0,n:0});
  q.best=Math.max(q.best||0,pct); q.last=pct; q.n=(q.n||0)+1; q.when=new Date().toISOString();
  STORE.put('quiz',q); updateBestQuiz();
}
export function updateBestQuiz(){
  const el=$('bestQuiz'); if(!el)return;
  const q=STORE.get('quiz',null), ss=STORE.get('sessions',[]);
  let t=q&&q.n? _('Test: best {0}% ({1} attempts)', q.best, q.n) : _('Test: —');
  if(ss&&ss.length) t+=' '+_('· Session: {0}', ss[0].score);
  el.textContent=t;
}
export function resetProgress(){
  const b=$('btnResetProg'); if(!b)return;
  if(b.dataset.arm==='1'){
    STORE.reset(); UIST.done={}; refreshLessonMarks(); updateBestQuiz();
    b.dataset.arm='0'; b.textContent=_('Reset progress'); b.classList.remove('dgr');
    SIM.event(_('STATUS'),_('Saved progress, test score and session history deleted'),'i');
  } else {
    b.dataset.arm='1'; b.textContent=_('Are you sure? Click again'); b.classList.add('dgr');
    setTimeout(()=>{ if(b.dataset.arm==='1'){ b.dataset.arm='0'; b.textContent=_('Reset progress'); b.classList.remove('dgr'); } },4000);
  }
}
