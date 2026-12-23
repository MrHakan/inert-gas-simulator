// Camera strip, scene switch, equipment card, panels
import { CAM } from '../engine/camera.js';
import { PICK } from '../engine/labels.js';
import { SCENE } from '../engine/scene.js';
import { _ } from '../i18n.js';
import { PARTINFO } from '../lessons/index.js';
import { PARTS } from '../models/layout.js';
import { renderCtl } from './controls.js';
import { icon } from './icons.js';
import { patch } from './patch.js';
import { $, H, UIST } from './state.js';

/* ---------------------------------------------------------------------------
   CAMERA STRIP — the equipment in the order the gas passes it, then the steam and cargo side
   ------------------------------------------------------------------------- */
const STRIP={
  schem:[[['main',_('Overview')]],
    [['boiler',_('Boiler')],['scrubber',_('Scrubber')],['fan1',_('IG Blowers')],['reg',_('Regulating Valve')],['seal',_('Water Seal')],['deckiso',_('Deck Isolating')],
     ['pvbreaker','P/V Breaker'],['deckmain',_('Deck Main')],['tanks',_('Cargo Tanks')],['slop',_('Slop Tanks')],['mast','Mast Riser']],
    [['igg',_('IG Generator')],['o2',_('O₂ Analyser')]],
    [['steam',_('Steam Line')],['turbine',_('Steam Turbine')],['pumps',_('Cargo Pumps')],['condenser',_('Condenser')],['manifold','Manifold']]],
  ship:[[['ship',_('Overview')]],
    [['shiper',_('Engine Room')],['scrubber',_('Scrubber')],['fan1',_('IG Blowers')],['seal',_('Water Seal')],['pvbreaker','P/V Breaker'],['main',_('Deck Line')],['tanks',_('Cargo Tanks')],['mast','Mast Riser']],
    [['igg',_('IG Generator')],['pumps',_('Pump Room')],['manifold','Manifold']]]
};
let at=null;
export function buildCamStrip(){
  patch($('camstrip'),STRIP[UIST.scene].map(g=>'<span class="grp">'+g.map(([k,n])=>
    '<button data-k="'+k+'"'+(k===at?' aria-current="true"':'')+'>'+n+'</button>').join('')+'</span>').join(''));
  $('vScene').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.scene===UIST.scene));
}
$('camstrip').addEventListener('click',e=>{ const k=e.target.closest('button')?.dataset.k; if(!k)return; gotoCam(k); PARTINFO[k]&&k!=='main'?showPartInfo(k,true):hideTip(); });
$('camstrip').addEventListener('wheel',e=>{ if(!e.deltaX){ e.preventDefault(); $('camstrip').scrollLeft+=e.deltaY; } },{passive:false});
$('vScene').addEventListener('click',e=>{ const s=e.target.closest('button')?.dataset.scene; if(s) setScene(s); });

export function gotoCam(k){
  const sk='sh:'+k;
  const p=(UIST.scene==='ship'&&PARTS[sk])?PARTS[sk]:PARTS[k];
  if(!p||!p.cam)return;
  const c=p.cam; CAM.goto(c.t,c.d,c.th,c.ph,1.15);
  PICK.sel=k==='main'&&UIST.scene==='schem'?null:k;      // there it is the overview, nothing is singled out
  at=k; buildCamStrip();
  const b=$('camstrip').querySelector('[aria-current]'), s=$('camstrip');
  if(b) s.scrollTo({left:b.offsetLeft-(s.clientWidth-b.offsetWidth)/2,behavior:'smooth'});
}
/* ---------------------------------------------------------------------------
   SCENE
   ------------------------------------------------------------------------- */
export function setScene(s){
  if(UIST.scene===s){ applyVis(); return; }
  UIST.scene=s;
  applyVis();
  gotoCam(s==='ship'?'ship':'main');
}
/** In the cutaway view machines are opened and the starboard half of the ship is left out */
export function applyVis(){
  for(const n of SCENE.all()){
    if(n.show) n.visible=(n.show==='cut')===UIST.cut;
    if(n.cutaway) n.geometry=UIST.cut?n.cutaway:n.whole;
  }
}
/** Shows which view options are on */
export function markView(){ ['labels','cut','flow','wire','sea'].forEach(k=>$('v'+k[0].toUpperCase()+k.slice(1)).setAttribute('aria-pressed',UIST[k])); }

/* ---------------------------------------------------------------------------
   EQUIPMENT CARD — stays until it is closed
   ------------------------------------------------------------------------- */
export function showPartInfo(key,silent){
  const p=PARTINFO[key];
  if(!p){ if(PARTS[key])gotoCam(key); return; }
  if(PARTS[key]&&!silent) gotoCam(key);
  PICK.sel=key;
  patch($('tip'),'<div class="tiph"><h2 class="plate">'+H(p.n)+'</h2><button class="pbtn" title="'+_('Close')+'" aria-label="'+_('Close')+'">'+icon('close')+'</button></div><p>'+H(p.d)+'</p>'+
    (p.tags?'<ul>'+p.tags.map(t=>'<li>'+H(t)+'</li>').join('')+'</ul>':''));
  $('tip').hidden=false; $('tip').scrollTop=0;
}
export function hideTip(){ $('tip').hidden=true; }
$('tip').addEventListener('click',e=>{ if(e.target.closest('button')) hideTip(); });

/* ---------------------------------------------------------------------------
   PANELS
   ------------------------------------------------------------------------- */
/** Right panel: 'mon' or 'ctl' */
export function setPanel(t){
  UIST.tab=t;
  $('tabMon').hidden=t!=='mon'; $('tabCtl').hidden=t!=='ctl';
  $('tabBmon').setAttribute('aria-pressed',t==='mon'); $('tabBctl').setAttribute('aria-pressed',t==='ctl');
  if(t==='ctl') renderCtl();
}
/** Phone: which panel stands under the scene */
export function showTab(t){
  document.body.dataset.tab=t;
  $('tabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===t));
  if(t==='mon'||t==='ctl') setPanel(t);
}
