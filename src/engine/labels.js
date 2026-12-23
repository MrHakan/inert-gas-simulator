// Labels and picking
import { Raycaster, Vector2, Vector3 } from '../../vendor/three.js';
import { CAM } from './camera.js';
import { SCENES } from './scene.js';
import { UIST } from '../ui/state.js';
import { showPartInfo } from '../ui/view.js';

/* ---------------------------------------------------------------------------
   LABEL SYSTEM — project a 3D point to the screen, position an HTML div
   ------------------------------------------------------------------------- */
const LABELS=[];
const LBOX=document.getElementById('labels');
export function addLabel(txt,anchor,opts){
  opts=opts||{};
  const d=document.createElement('button');
  d.className='lab off'+(opts.small?' sm':'');
  d.textContent=opts.full?txt:txt.replace(/ [(—].*$/,'');       // the plate carries the name; the card tells the rest
  LBOX.appendChild(d);
  const L={el:d,a:anchor,key:opts.key||null,scene:opts.scene||'both',off:opts.off||[0,0],small:!!opts.small,shown:false};
  LABELS.push(L);
  d.addEventListener('click',ev=>{ ev.stopPropagation(); if(L.key) showPartInfo(L.key); });
  d.addEventListener('mouseenter',()=>{ PICK.hover=L.key; });
  d.addEventListener('mouseleave',()=>{ if(PICK.hover===L.key) PICK.hover=null; });
  return L;
}
export const PICK={hover:null, sel:null};   // part under the pointer, selected part
const at=new Vector3();
document.fonts?.ready.then(()=>LABELS.forEach(L=>{ L.w=L.h=undefined; }));   // sizes change when the web fonts arrive
/** Places the labels. Where two would overlap the more important one stays: the selected part, then main equipment,
    then the nearer one. */
export function projectLabels(w,h){
  const seen=[], placed=[];
  for(const L of LABELS){
    at.set(...L.a).applyMatrix4(CAM.cam.matrixWorldInverse);
    L.depth=-at.z;                                     // distance in front of the camera
    at.applyMatrix4(CAM.cam.projectionMatrix);
    L.x=(at.x*0.5+0.5)*w+L.off[0]; L.y=(-at.y*0.5+0.5)*h+L.off[1];
    L.on=UIST.labels&&L.scene===UIST.scene&&L.depth>0.05&&L.x>0&&L.x<w&&L.y>58&&L.y<h-28&&!(L.small&&L.depth>70*CAM.fit);
    if(L.on) seen.push(L);
  }
  const rank=L=>L.key&&(L.key===PICK.hover||L.key===PICK.sel)?0:L.small?2:1;
  seen.sort((a,b)=>rank(a)-rank(b)||a.depth-b.depth);
  for(const L of seen){
    L.w??=L.el.offsetWidth; L.h??=L.el.offsetHeight;
    const x=Math.min(Math.max(L.x,L.w/2+4),w-L.w/2-58);  // a label at the edge moves in, clear of the buttons on the right
    if(placed.some(p=>Math.abs(p.x-x)<(p.w+L.w)/2+6&&Math.abs(p.y-L.y)<(p.h+L.h)/2+3)){ L.on=false; continue; }
    placed.push({x,y:L.y,w:L.w,h:L.h});
    L.el.style.left=x+'px'; L.el.style.top=L.y+'px';
    L.el.classList.toggle('hi',!rank(L));
  }
  for(const L of LABELS) if(L.on!==L.shown) L.el.classList.toggle('off',!(L.shown=L.on));
}
/** The part under the pointer; px, py in pixels of a w x h view */
const ray=new Raycaster();
export function pickAt(px,py,w,h){
  ray.setFromCamera(new Vector2(px/w*2-1,1-py/h*2),CAM.cam);
  return ray.intersectObjects(SCENES[UIST.scene].children).find(x=>x.object.pick&&x.object.visible)?.object;
}
