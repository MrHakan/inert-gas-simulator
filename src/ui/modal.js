// Dialog window
import { _ } from '../i18n.js';
import { PARTINFO } from '../lessons/index.js';
import { SIM } from '../sim/sim.js';
import { drawFlam } from './flammability.js';
import { curLesson, markDone } from './lessons.js';
import { $ } from './state.js';

/* ---------------------------------------------------------------------------
   MODAL
   ------------------------------------------------------------------------- */
export function openModal(title,html,btns){
  $('mTitle').textContent=title;
  $('mBody').innerHTML=html;
  const f=$('mFoot'); f.innerHTML='';
  (btns||[{t:_('Close'),c:'pri',f:closeModal}]).forEach(b=>{
    const e=document.createElement('button');
    e.className='btn '+(b.c||''); e.textContent=b.t; e.onclick=b.f;
    if(b.id)e.id=b.id;
    f.appendChild(e);
  });
  $('modal').classList.add('show');
}
export function closeModal(){ $('modal').classList.remove('show'); }
$('mClose').onclick=closeModal;
$('modal').onclick=e=>{ if(e.target===$('modal'))closeModal(); };
export function openDoc(){
  const L=curLesson(); if(!L)return;
  const body=(L.doc||'<p>'+_('There are no notes for this lesson.')+'</p>')+
    (L.part&&PARTINFO[L.part]?'':'');
  openModal(L.t,body,[{t:_('Understood, continue'),c:'pri',f:()=>{ markDone(); closeModal(); }}]);
}
/* ---------------------------------------------------------------------------
   FLAMMABILITY DIAGRAM WINDOW
   ------------------------------------------------------------------------- */
export function openFlam(){
  const L=curLesson();
  openModal(_('Flammability Diagram — HC / O₂'),
   '<div id="flamWrap"><div><canvas id="flamCv" width="640" height="440"></canvas></div>'+
   '<div>'+(L&&L.doc?L.doc:'')+'</div></div>',
   [{t:_('Close'),c:'pri',f:closeModal}]);
  const cv=$('flamCv');
  const redraw=()=>{ if(!document.body.contains(cv))return; drawFlam(cv,SIM.tanks[0]); requestAnimationFrame(redraw); };
  redraw();
}
