// Knowledge test
import { _ } from '../i18n.js';
import { QUIZ } from '../lessons/index.js';
import { markDone } from './lessons.js';
import { closeModal, openModal } from './modal.js';
import { $, H, UIST } from './state.js';
import { saveQuizScore } from './store.js';

/* ---------------------------------------------------------------------------
   KNOWLEDGE TEST
   ------------------------------------------------------------------------- */
export function openQuiz(){
  let h='<p style="color:var(--txt2);font-size:13px;margin-bottom:16px">'+
        _('{0} questions · pass mark', QUIZ.length)+' <b>'+_('70%')+'</b>'+_('. Answer every question, then start the assessment.')+'</p>';
  QUIZ.forEach((q,i)=>{
    h+='<div class="q" data-q="'+i+'"><div class="qt"><span class="qn">'+(i+1)+'.</span><span>'+H(q.q)+'</span></div><div class="opts">';
    q.o.forEach((o,j)=>{
      h+='<div class="opt" data-i="'+i+'" data-j="'+j+'"><div class="ol">'+String.fromCharCode(65+j)+'</div><div>'+H(o)+'</div></div>';
    });
    h+='</div><div class="expl"></div></div>';
  });
  openModal(_('Knowledge Test — Inert Gas System'),h,[
    {t:_('Reset'),f:()=>{ UIST.quizAns=[]; UIST.quizDone=false; openQuiz(); }},
    {t:_('Submit'),c:'pri',id:'qSubmit',f:gradeQuiz}
  ]);
  $('mBody').querySelectorAll('.opt').forEach(el=>{
    el.onclick=()=>{
      if(UIST.quizDone)return;
      const i=+el.dataset.i, j=+el.dataset.j;
      UIST.quizAns[i]=j;
      $('mBody').querySelectorAll('.opt[data-i="'+i+'"]').forEach(o=>o.classList.remove('sel'));
      el.classList.add('sel');
    };
  });
  UIST.quizAns.forEach((j,i)=>{
    if(j==null)return;
    const el=$('mBody').querySelector('.opt[data-i="'+i+'"][data-j="'+j+'"]');
    if(el)el.classList.add('sel');
  });
}
function gradeQuiz(){
  const miss=QUIZ.map((q,i)=>i).filter(i=>UIST.quizAns[i]==null);
  if(miss.length){
    openModal(_('Missing answer'),
      '<p>'+_('You have to answer every question before the assessment. Unanswered question numbers:')+' <b>'+
      miss.map(i=>i+1).join(', ')+'</b></p>',
      [{t:_('Back to the test'),c:'pri',f:openQuiz}]);
    return;
  }
  let ok=0;
  QUIZ.forEach((q,i)=>{ if(UIST.quizAns[i]===q.a)ok++; });
  UIST.quizDone=true;
  const pct=Math.round(ok/QUIZ.length*100);
  const pass=pct>=70;
  saveQuizScore(pct);
  let h='<div id="scoreCard">'+
    '<div style="font-size:46px;margin-bottom:4px">'+(pass?'🏅':'📚')+'</div>'+
    '<div id="scoreTxt" style="color:'+(pass?'#5ee08a':'#f59e0b')+'">'+_('{0}%', pct)+'</div>'+
    '<div style="color:var(--txt2);font-size:13px;margin-top:4px">'+_('{0} / {1} correct — {2}', ok, QUIZ.length, pass?'<b style="color:#5ee08a">'+_('PASSED')+'</b>':'<b style="color:#f59e0b">'+_('FURTHER STUDY RECOMMENDED')+'</b>')+
    '</div>'+
    '<div style="height:8px;background:#132238;border-radius:4px;margin:16px auto 0;max-width:340px;overflow:hidden">'+
    '<i style="display:block;height:100%;width:'+pct+'%;background:linear-gradient(90deg,'+(pass?'#0891b2,#5eead4':'#b45309,#f59e0b')+')"></i></div></div>'+
    '<h4>'+_('Results question by question')+'</h4>';
  QUIZ.forEach((q,i)=>{
    const my=UIST.quizAns[i], good=my===q.a;
    h+='<div class="q"><div class="qt"><span class="qn" style="color:'+(good?'#5ee08a':'#ff8f8f')+'">'+
       (good?'✔':'✘')+' '+(i+1)+'.</span><span>'+H(q.q)+'</span></div><div class="opts">';
    q.o.forEach((o,j)=>{
      const cls=(j===q.a)?'opt right':((j===my)?'opt wrong':'opt');
      h+='<div class="'+cls+'"><div class="ol">'+String.fromCharCode(65+j)+'</div><div>'+H(o)+'</div></div>';
    });
    h+='</div><div class="expl show">'+H(q.e)+'</div></div>';
  });
  openModal(_('Test Result'),h,[
    {t:_('Try again'),f:()=>{ UIST.quizAns=[]; UIST.quizDone=false; openQuiz(); }},
    {t:_('Close'),c:'pri',f:()=>{ closeModal(); if(pass)markDone(); }}
  ]);
  if(pass)markDone();
}
