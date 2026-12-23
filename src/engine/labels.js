// Labels and picking
import { CAM } from './camera.js';
import { M4, V3, clamp } from './math.js';
import { SCENE } from './scene.js';
import { UIST } from '../ui/state.js';
import { showPartInfo } from '../ui/view.js';

/* ---------------------------------------------------------------------------
   LABEL SYSTEM — project a 3D point to the screen, position an HTML div
   ------------------------------------------------------------------------- */
const LABELS=[];
const LBOX=document.getElementById('labels');
export function addLabel(txt,anchor,opts){
  opts=opts||{};
  const d=document.createElement('div');
  d.className='lab'+(opts.small?' sm':'');
  d.textContent=txt;
  d.dataset.key=opts.key||'';
  if(opts.stem){
    d.style.setProperty('--stem',opts.stem);
  }
  LBOX.appendChild(d);
  const L={el:d,a:anchor,txt,key:opts.key||null,scene:opts.scene||'both',
           stem:opts.stem||0, off:opts.off||[0,0], vis:true, sx:0, sy:0, depth:0};
  LABELS.push(L);
  d.addEventListener('click',ev=>{ ev.stopPropagation(); if(L.key) showPartInfo(L.key); });
  d.addEventListener('mouseenter',()=>{ PICK.hover=L.key; });
  d.addEventListener('mouseleave',()=>{ if(PICK.hover===L.key) PICK.hover=null; });
  return L;
}
function clearLabels(){ LABELS.length=0; LBOX.innerHTML=''; }
export const PICK={hover:null, sel:null};   // part under the pointer, selected part
export function projectLabels(w,h){
  const vp=M4.create(); M4.mul(vp,CAM.proj,CAM.view);
  const on=UIST.labels;
  for(const L of LABELS){
    const shown = on && (L.scene==='both'||L.scene===UIST.scene) && L.vis;
    if(!shown){ if(L.el.style.display!=='none') L.el.style.display='none'; continue; }
    const a=(typeof L.a==='function')?L.a():L.a;
    const x=a[0],y=a[1],z=a[2];
    const cx=vp[0]*x+vp[4]*y+vp[8]*z+vp[12];
    const cy=vp[1]*x+vp[5]*y+vp[9]*z+vp[13];
    const cw=vp[3]*x+vp[7]*y+vp[11]*z+vp[15];
    if(cw<=0.05){ L.el.style.display='none'; continue; }
    const sx=(cx/cw*0.5+0.5)*w + L.off[0];
    const sy=(-cy/cw*0.5+0.5)*h + L.off[1];
    if(sx<-160||sx>w+160||sy<-70||sy>h+70){ L.el.style.display='none'; continue; }
    L.sx=sx; L.sy=sy; L.depth=cw;
    L.el.style.display='';
    L.el.style.left=sx+'px';
    L.el.style.top=sy+'px';
    const far=clamp(1-(cw-30)/170,0.28,1);
    L.el.style.opacity=far;
    const isHi=(L.key&&(L.key===PICK.hover||L.key===PICK.sel));
    if(isHi!==L._hi){ L.el.classList.toggle('hi',isHi); L._hi=isHi; }
  }
}
/* ---------------------------------------------------------------------------
   3D PICKING (bounding-sphere ray test)
   ------------------------------------------------------------------------- */
export function pickAt(px,py,w,h){
  const ndcx=(px/w)*2-1, ndcy=1-(py/h)*2;
  const tanF=Math.tan(CAM.fov/2), asp=w/Math.max(h,1);
  const fwd=V3.nrm(V3.sub(CAM.tgt,CAM.eye));
  const right=V3.nrm(V3.crs(fwd,[0,1,0]));
  const up=V3.crs(right,fwd);
  const dir=V3.nrm(V3.add(fwd,V3.add(V3.scl(right,ndcx*tanF*asp),V3.scl(up,ndcy*tanF))));
  let best=null,bt=1e9;
  for(const n of SCENE.nodes){
    if(!n.vis||!n.pick||!n.mesh)continue;
    const c=[n.mm[12]+n.mesh.c[0]*n.scl[0], n.mm[13]+n.mesh.c[1]*n.scl[1], n.mm[14]+n.mesh.c[2]*n.scl[2]];
    const r=n.mesh.r*Math.max(n.scl[0],n.scl[1],n.scl[2])*0.92;
    const oc=V3.sub(c,CAM.eye);
    const tca=V3.dot(oc,dir);
    if(tca<0)continue;
    const d2=V3.dot(oc,oc)-tca*tca;
    if(d2>r*r)continue;
    const t=tca-Math.sqrt(r*r-d2);
    if(t<bt){bt=t;best=n;}
  }
  return best;
}
