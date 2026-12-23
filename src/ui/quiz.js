// Knowledge test: one question at a time
import { _ } from '../i18n.js';
import { QUIZ } from '../lessons/index.js';
import { icon } from './icons.js';
import { markDone, curLesson } from './lessons.js';
import { closeModal, openModal } from './modal.js';
import { $, H, UIST } from './state.js';
import { saveQuizScore } from './store.js';

const PASS=70, letter=j=>String.fromCharCode(65+j);
const missing=()=>QUIZ.map((q,i)=>i).filter(i=>UIST.quizAns[i]==null);

export function openQuiz(at){
  if(UIST.quizDone) return showResult();
  const left=missing(), i=at??(left[0]??0), q=QUIZ[i], last=i===QUIZ.length-1;
  openModal(_('Knowledge Test — Inert Gas System'),
    '<div class="quiz"><div class="qnav" role="group" aria-label="'+_('Questions')+'">'+QUIZ.map((x,k)=>'<button data-q="'+k+'" class="'+(UIST.quizAns[k]!=null?'done':'')+'"'+(k===i?' aria-current="true"':'')+
      ' aria-label="'+_('Question {0}', k+1)+(UIST.quizAns[k]!=null?', '+_('answered'):'')+'">'+(k+1)+'</button>').join('')+'</div>'+
    '<fieldset><legend><small>'+_('Question {0} / {1}', i+1, QUIZ.length)+'</small>'+H(q.q)+'</legend>'+
    q.o.map((o,j)=>'<label class="opt"><input type="radio" name="q" value="'+j+'"'+(UIST.quizAns[i]===j?' checked':'')+'><b>'+letter(j)+'</b><span>'+H(o)+'</span></label>').join('')+'</fieldset>'+
    '<p class="note1" id="qLeft"></p></div>',
    [{t:_('Previous'),id:'qPrev',f:()=>openQuiz(i-1)},{t:last?_('Finish the test'):_('Next question'),c:'pri',id:'qNext',f:()=>last?finish():openQuiz(i+1)}]);
  const state=()=>{ const n=missing().length; $('qLeft').textContent=n?_('{0} questions left · pass mark {1}%', n, PASS):_('Every question is answered. Finish the test to see the result.');
    if(!n&&!last&&!$('qEnd')){ const b=document.createElement('button'); b.id='qEnd'; b.className='btn pri'; b.textContent=_('Finish the test'); b.onclick=finish; $('mFoot').append(b); $('qNext').classList.remove('pri'); } };
  state();
  $('qPrev').disabled=i===0;
  $('mBody').querySelectorAll('input').forEach(el=>{ el.onchange=()=>{ UIST.quizAns[i]=+el.value; $('mBody').querySelector('[data-q="'+i+'"]').classList.add('done'); state(); }; });
  $('mBody').querySelectorAll('[data-q]').forEach(b=>{ b.onclick=()=>openQuiz(+b.dataset.q); });
  ($('mBody').querySelector('input:checked')||$('mBody').querySelector('input'))?.focus({preventScroll:true});
}
function finish(){
  const left=missing();
  if(left.length){ openQuiz(left[0]); $('qLeft').textContent=_('Not answered yet: {0}', left.map(i=>i+1).join(', ')); $('qLeft').classList.add('warn'); return; }
  UIST.quizDone=true;
  saveQuizScore(Math.round(QUIZ.filter((q,i)=>UIST.quizAns[i]===q.a).length/QUIZ.length*100));
  showResult();
}
function showResult(){
  const right=QUIZ.filter((q,i)=>UIST.quizAns[i]===q.a).length, pct=Math.round(right/QUIZ.length*100), pass=pct>=PASS;
  openModal(_('Test Result'),
    '<div class="score '+(pass?'right':'wrong')+'"><b>'+_('{0}%', pct)+'</b><p><strong>'+(pass?_('Passed'):_('Not passed yet'))+'</strong><br>'+_('{0} of {1} answers are correct. The pass mark is {2}%.', right, QUIZ.length, PASS)+'</p></div>'+
    '<p>'+(right<QUIZ.length?_('The wrong answers are open below, each with its explanation.'):_('Every answer is correct.'))+'</p>'+
    QUIZ.map((q,i)=>{ const my=UIST.quizAns[i], ok=my===q.a;
      return '<details class="qres '+(ok?'right':'wrong')+'"'+(ok?'':' open')+'><summary>'+icon(ok?'check':'close')+'<span>'+(i+1)+'. '+H(q.q)+'</span></summary>'+
        (ok?'':'<p class="wrong"><b>'+_('Your answer')+':</b> '+H(q.o[my])+'</p>')+'<p class="right"><b>'+_('Correct answer')+':</b> '+H(q.o[q.a])+'</p><p>'+H(q.e)+'</p></details>'; }).join(''),
    [{t:_('Take the test again'),f:()=>{ UIST.quizAns=[]; UIST.quizDone=false; openQuiz(0); }},{t:_('Close'),c:'pri',f:closeModal}]);
  if(pass&&curLesson()?.kind==='quiz') markDone();
}
