// Camera strip, scene switch, equipment cards
import { CAM } from '../engine/camera.js';
import { PICK } from '../engine/labels.js';
import { SCENE } from '../engine/scene.js';
import { _ } from '../i18n.js';
import { PARTINFO } from '../lessons/index.js';
import { PARTS } from '../models/layout.js';
import { $, H, UIST } from './state.js';

/* ---------------------------------------------------------------------------
   CAMERA TARGETS
   ------------------------------------------------------------------------- */
const CAMSTRIP_SCHEM=[['main',_('Overview')],['boiler',_('Boiler')],['scrubber',_('Scrubber')],['igg',_('IG Generator')],['fan1',_('IG Blowers')],
  ['reg',_('Regulating Valve')],['seal',_('Water Seal')],['deckiso',_('Deck Isolating')],['pvbreaker','P/V Breaker'],
  ['deckmain',_('Deck Main')],['tanks',_('Cargo Tanks')],['slop',_('Slop Tanks')],['pumps',_('Cargo Pumps')],
  ['turbine',_('Steam Turbine')],['manifold','Manifold'],['steam',_('Steam Line')],['condenser',_('Condenser')],
  ['mast','Mast Riser'],['o2',_('O₂ Analyser')]];
const CAMSTRIP_SHIP=[['ship',_('Overview')],['shiper',_('Engine Room')],['scrubber',_('Scrubber')],['igg',_('IG Generator')],
  ['seal',_('Water Seal')],['pvbreaker','P/V Breaker'],['pumps',_('Pump Room')],['manifold','Manifold'],
  ['tanks',_('Cargo Tanks')],['main',_('Deck Line')],['mast','Mast Riser']];
export function buildCamStrip(){
  const box=$('camstrip'); box.innerHTML='';
  const list=UIST.scene==='ship'?CAMSTRIP_SHIP:CAMSTRIP_SCHEM;
  list.forEach(([k,n])=>{
    const b=document.createElement('button'); b.className='cbtn'; b.textContent=n; b.dataset.k=k;
    b.onclick=()=>{ gotoCam(k); if(PARTINFO[k]) showPartInfo(k,true); };
    box.appendChild(b);
  });
}
export function gotoCam(k){
  const sk='sh:'+k;
  const p=(UIST.scene==='ship'&&PARTS[sk])?PARTS[sk]:PARTS[k];
  if(!p||!p.cam)return;
  const c=p.cam; CAM.goto(c.t,c.d,c.th,c.ph,1.15);
  PICK.sel=k==='main'&&UIST.scene==='schem'?null:k;      // there it is the overview, nothing is singled out
  [...$('camstrip').children].forEach(b=>b.classList.toggle('on',b.dataset.k===k));
}
/* ---------------------------------------------------------------------------
   SCENE SWITCHING
   ------------------------------------------------------------------------- */
export function setScene(s){
  if(UIST.scene===s){ applyVis(); return; }
  UIST.scene=s;
  applyVis();
  buildCamStrip();
  gotoCam(s==='ship'?'ship':'main');
}
/** In the cutaway view machines are opened and the starboard half of the ship is left out */
export function applyVis(){
  for(const n of SCENE.all()){
    if(n.show) n.visible=(n.show==='cut')===UIST.cut;
    if(n.cutaway) n.geometry=UIST.cut?n.cutaway:n.whole;
  }
}
export function showPartInfo(key,silent){
  const p=PARTINFO[key];
  if(!p){ if(PARTS[key])gotoCam(key); return; }
  if(PARTS[key]&&!silent) gotoCam(key);
  PICK.sel=key;
  const tip=$('tip');
  tip.innerHTML='<h5>'+H(p.n)+'</h5>'+H(p.d)+
    (p.tags?'<div class="tg">'+p.tags.map(t=>'<span>'+H(t)+'</span>').join('')+'</div>':'');
  tip.style.display='block';
  const r=$('center').getBoundingClientRect();
  tip.style.left=Math.min(r.width-320,Math.max(12,r.width*0.5-150))+'px';
  tip.style.top='72px';
  clearTimeout(showPartInfo._t);
  showPartInfo._t=setTimeout(()=>{ tip.style.display='none'; },9000);
}
