// Windows: a dialog in the middle, or a reader at the side that leaves the scene in view
import { _ } from '../i18n.js';
import { SIM } from '../sim/sim.js';
import { drawFlam, flamKey } from './flammability.js';
import { curLesson, markDone } from './lessons.js';
import { replace } from './patch.js';
import { $ } from './state.js';

const M=$('modal');
export function openModal(title,html,btns,side=false){
  $('mTitle').textContent=title;
  replace($('mBody'),html); $('mBody').scrollTop=0;
  $('mFoot').replaceChildren(...(btns||[{t:_('Close'),c:'pri',f:closeModal}]).map(b=>{
    const e=document.createElement('button');
    e.className='btn '+(b.c||''); e.textContent=b.t; e.onclick=b.f;
    if(b.id)e.id=b.id;
    return e;
  }));
  if(M.open&&M.classList.contains('side')!==side) M.close();
  M.classList.toggle('side',side);
  if(!M.open) side?M.show():M.showModal();
}
export function closeModal(){ if(M.open) M.close(); }
$('mClose').onclick=closeModal;
M.addEventListener('click',e=>{ if(e.target===M&&!M.classList.contains('side')) closeModal(); });      // beside the window

export function openDoc(){
  const L=curLesson(); if(!L)return;
  openModal(L.t,L.doc||'<p>'+_('There are no notes for this lesson.')+'</p>',[{t:_('Mark as read'),c:'pri',f:()=>{ markDone(); closeModal(); }}],true);
}
/* ---------------------------------------------------------------------------
   FLAMMABILITY DIAGRAM
   ------------------------------------------------------------------------- */
export function openFlam(){
  const L=curLesson();
  openModal(_('Flammability Diagram — HC / O₂'),
   '<div id="flamWrap"><div><canvas id="flamCv" role="img" aria-label="'+_('Flammability diagram')+'"></canvas>'+flamKey()+'</div>'+
   (L&&L.kind==='flam'&&L.doc?'<div>'+L.doc+'</div>':'')+'</div>');
  const cv=$('flamCv');
  const redraw=()=>{ if(!document.body.contains(cv)||!M.open)return; drawFlam(cv,SIM.active()); requestAnimationFrame(redraw); };
  redraw();
}
