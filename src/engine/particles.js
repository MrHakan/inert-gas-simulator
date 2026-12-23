// Gas flow particles
import { CAM } from './camera.js';
import { PART, gl } from './gl.js';
import { clamp, hex2rgb } from './math.js';
import { FLOWS } from '../models/layout.js';
import { C } from '../models/palette.js';
import { UIST } from '../ui/state.js';

const PSYS={ max:2600, pos:null, col:null, siz:null, alp:null, buf:{}, n:0 };
export function initParticles(){
  PSYS.pos=new Float32Array(PSYS.max*3);
  PSYS.col=new Float32Array(PSYS.max*3);
  PSYS.siz=new Float32Array(PSYS.max);
  PSYS.alp=new Float32Array(PSYS.max);
  PSYS.buf.p=gl.createBuffer(); PSYS.buf.c=gl.createBuffer();
  PSYS.buf.s=gl.createBuffer(); PSYS.buf.a=gl.createBuffer();
}
function flowPoint(F,t){
  const d=t*F.len;
  let lo=0,hi=F.cum.length-1;
  while(lo<hi-1){ const m=(lo+hi)>>1; if(F.cum[m]<=d) lo=m; else hi=m; }
  const seg=F.cum[hi]-F.cum[lo];
  const f=seg>1e-6?(d-F.cum[lo])/seg:0;
  const a=F.pts[lo], b=F.pts[hi];
  return [a[0]+(b[0]-a[0])*f, a[1]+(b[1]-a[1])*f, a[2]+(b[2]-a[2])*f];
}
const GASCOL={ flue:C.gasFlu, ig:C.gasIG, hc:C.gasHC, air:C.gasAir, vent:C.gasIG, tank:C.gasIG,
               water:C.waterL, steam:hex2rgb('#e6eef7'), oil:hex2rgb('#c98a3c') };
export function updateParticles(dt,T){
  let n=0;
  for(const k in FLOWS){
    const F=FLOWS[k];
    if(!F.active||F.scene!==UIST.scene) continue;
    const col=F.col||GASCOL[F.type]||C.gasIG;
    const spd=(F.speed||1)*(F.rate===undefined?1:F.rate);
    for(let j=0;j<F.n&&n<PSYS.max;j++){
      F.ph[j]+=dt*spd*(F.dir||1)*0.18/Math.max(F.len*0.05,0.35);
      if(F.ph[j]>1) F.ph[j]-=1;
      if(F.ph[j]<0) F.ph[j]+=1;
      const t=F.ph[j];
      const p=flowPoint(F,t);
      // helical distribution across the pipe section
      const a=j*2.399+T*(F.type==='tank'?0.6:2.2);
      const rr=F.r*(0.35+0.55*((j*37)%10)/10);
      PSYS.pos[n*3]  = p[0]+Math.cos(a)*rr*0.6;
      PSYS.pos[n*3+1]= p[1]+Math.sin(a)*rr;
      PSYS.pos[n*3+2]= p[2]+Math.cos(a*1.3)*rr;
      const fade=Math.sin(Math.PI*Math.min(1,t*3))*0.35+0.65;
      PSYS.col[n*3]=col[0]; PSYS.col[n*3+1]=col[1]; PSYS.col[n*3+2]=col[2];
      PSYS.siz[n]=F.size*(0.75+0.45*Math.sin(a*2.1));
      PSYS.alp[n]=(F.alpha===undefined?0.85:F.alpha)*fade*(F.rate===undefined?1:clamp(F.rate,0.15,1));
      n++;
    }
  }
  PSYS.n=n;
  if(!n) return;
  gl.bindBuffer(gl.ARRAY_BUFFER,PSYS.buf.p); gl.bufferData(gl.ARRAY_BUFFER,PSYS.pos.subarray(0,n*3),gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,PSYS.buf.c); gl.bufferData(gl.ARRAY_BUFFER,PSYS.col.subarray(0,n*3),gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,PSYS.buf.s); gl.bufferData(gl.ARRAY_BUFFER,PSYS.siz.subarray(0,n),gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,PSYS.buf.a); gl.bufferData(gl.ARRAY_BUFFER,PSYS.alp.subarray(0,n),gl.DYNAMIC_DRAW);
}
export function drawParticles(h){
  if(!PSYS.n) return;
  gl.useProgram(PART.prog);
  gl.uniformMatrix4fv(PART.u.uProj,false,CAM.proj);
  gl.uniformMatrix4fv(PART.u.uView,false,CAM.view);
  gl.uniform1f(PART.u.uScale,h*0.055);
  const bind=(b,loc,size)=>{ gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0); };
  bind(PSYS.buf.p,PART.a.aPos,3); bind(PSYS.buf.c,PART.a.aCol,3);
  bind(PSYS.buf.s,PART.a.aSize,1); bind(PSYS.buf.a,PART.a.aAlpha,1);
  gl.depthMask(false);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
  gl.drawArrays(gl.POINTS,0,PSYS.n);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(true);
  gl.disableVertexAttribArray(PART.a.aCol); gl.disableVertexAttribArray(PART.a.aSize); gl.disableVertexAttribArray(PART.a.aAlpha);
}
