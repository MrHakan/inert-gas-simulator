// Camera and mouse / touch control
import { PerspectiveCamera } from '../../vendor/three.js';
import { V3, clamp, easeInOut, lerp } from './math.js';

export const CV = document.getElementById('gl');

/* ---------------------------------------------------------------------------
   CAMERA — orbit + smooth transition to target
   ------------------------------------------------------------------------- */
export const CAM = {
  cam:new PerspectiveCamera(44,1,0.3,1600),
  tgt:[-2,5.0,-4], dist:120, th:-0.52, ph:0.46,
  gTgt:[-2,5.0,-4], gDist:120, gTh:-0.52, gPh:0.46,
  eye:[0,0,0], twT:0, twDur:0, twFrom:null,
  goto(t,d,th,ph,dur){
    this.twFrom={tgt:this.tgt.slice(),dist:this.dist,th:this.th,ph:this.ph};
    this.gTgt=t.slice(); this.gDist=d*this.fit; this.gTh=th; this.gPh=ph;
    this.twDur=dur===undefined?1.15:dur; this.twT=0;
  },
  step(dt){
    if(this.twDur>0){
      this.twT+=dt/this.twDur;
      const t=easeInOut(clamp(this.twT,0,1));
      const f=this.twFrom;
      this.tgt=V3.lerp(f.tgt,this.gTgt,t);
      this.dist=lerp(f.dist,this.gDist,t);
      let dth=this.gTh-f.th;
      while(dth>Math.PI)dth-=Math.PI*2; while(dth<-Math.PI)dth+=Math.PI*2;
      this.th=f.th+dth*t;
      this.ph=lerp(f.ph,this.gPh,t);
      if(this.twT>=1){this.twDur=0;}
    }
    this.ph=clamp(this.ph,-0.28,1.42);
    this.dist=clamp(this.dist,3.5,420);
    const cp=Math.cos(this.ph);
    this.eye=[ this.tgt[0]+Math.sin(this.th)*cp*this.dist,
               this.tgt[1]+Math.sin(this.ph)*this.dist,
               this.tgt[2]+Math.cos(this.th)*cp*this.dist ];
    this.cam.position.set(...this.eye);
    this.cam.lookAt(...this.tgt);
    this.cam.updateMatrixWorld();
  },
  /** On a narrow screen the camera stands further back, so that the subject still fits */
  fit:1,
  resize(w,h){
    const a=w/Math.max(h,1), fit=Math.max(1,1.3/a);
    if(fit!==this.fit){ this.dist*=fit/this.fit; this.gDist*=fit/this.fit; this.fit=fit; }
    if(a!==this.cam.aspect){ this.cam.aspect=a; this.cam.updateProjectionMatrix(); }
  }
};

/* ---------------------------------------------------------------------------
   MOUSE / TOUCH CONTROL
   ------------------------------------------------------------------------- */
(function(){
  let down=false, mode=0, lx=0, ly=0, moved=0;
  const el=CV;
  el.addEventListener('mousedown',e=>{ down=true; mode=(e.button===2||e.shiftKey)?1:0; lx=e.clientX; ly=e.clientY; moved=0; CAM.twDur=0; });
  window.addEventListener('mouseup',()=>{ down=false; });
  window.addEventListener('mousemove',e=>{
    if(!down)return;
    const dx=e.clientX-lx, dy=e.clientY-ly; lx=e.clientX; ly=e.clientY; moved+=Math.abs(dx)+Math.abs(dy);
    if(mode===0){ CAM.th-=dx*0.006; CAM.ph+=dy*0.005; }
    else{
      const r=CAM.dist*0.0016;
      const rx=[Math.cos(CAM.th),0,-Math.sin(CAM.th)];
      const uy=[Math.sin(CAM.th)*Math.sin(CAM.ph),Math.cos(CAM.ph),Math.cos(CAM.th)*Math.sin(CAM.ph)];
      CAM.tgt=V3.add(CAM.tgt,V3.add(V3.scl(rx,-dx*r),V3.scl(uy,dy*r)));
    }
  });
  el.addEventListener('contextmenu',e=>e.preventDefault());
  el.addEventListener('wheel',e=>{ e.preventDefault(); CAM.twDur=0; CAM.dist*=Math.pow(1.0016,e.deltaY); },{passive:false});
  // touch
  let tps=[];
  el.addEventListener('touchstart',e=>{ tps=[...e.touches]; CAM.twDur=0; },{passive:true});
  el.addEventListener('touchmove',e=>{
    e.preventDefault();
    const t=[...e.touches];
    if(t.length===1&&tps.length>=1){
      CAM.th-=(t[0].clientX-tps[0].clientX)*0.007;
      CAM.ph+=(t[0].clientY-tps[0].clientY)*0.006;
    }else if(t.length===2&&tps.length===2){
      const d0=Math.hypot(tps[0].clientX-tps[1].clientX,tps[0].clientY-tps[1].clientY);
      const d1=Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
      CAM.dist*=d0/Math.max(d1,1);
    }
    tps=t;
  },{passive:false});
})();
