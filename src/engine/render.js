// Drawing
import { gridBuf, gridN, seaBuf, seaN } from './backdrop.js';
import { CAM } from './camera.js';
import { CV, LINE, SEA, SKYBUF, SKYP, SOLID, gl } from './gl.js';
import { projectLabels } from './labels.js';
import { M4 } from './math.js';
import { drawParticles } from './particles.js';
import { SCENE } from './scene.js';
import { $, UIST } from '../ui/state.js';

const FOGC=[0.035,0.055,0.09];
let RW=1,RH=1;
export function resize(){
  const r=CV.getBoundingClientRect();
  const dpr=Math.min(window.devicePixelRatio||1,2);
  const w=Math.max(1,Math.round(r.width*dpr)), h=Math.max(1,Math.round(r.height*dpr));
  if(CV.width!==w||CV.height!==h){ CV.width=w; CV.height=h; }
  RW=r.width; RH=r.height;
  CAM.resize(w,h);
  gl.viewport(0,0,w,h);
  const tr=$('trend');
  if(tr){ const b=tr.getBoundingClientRect(); if(b.width>10&&tr.width!==Math.round(b.width*2)){ tr.width=Math.round(b.width*2); tr.height=200; } }
}
window.addEventListener('resize',resize);
export function render(T){
  gl.clearColor(FOGC[0],FOGC[1],FOGC[2],1);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.CULL_FACE);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);

  /* --- sky gradient --- */
  gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
  gl.useProgram(SKYP.prog);
  const shipBg=UIST.scene==='ship';
  gl.uniform3fv(SKYP.u.uTop, shipBg?[0.008,0.016,0.040]:[0.013,0.023,0.052]);
  gl.uniform3fv(SKYP.u.uMid, shipBg?[0.030,0.056,0.106]:[0.034,0.058,0.104]);
  gl.uniform3fv(SKYP.u.uBot, shipBg?[0.045,0.075,0.125]:[0.040,0.060,0.096]);
  gl.bindBuffer(gl.ARRAY_BUFFER,SKYBUF);
  gl.enableVertexAttribArray(SKYP.a.aPos);
  gl.vertexAttribPointer(SKYP.a.aPos,2,gl.FLOAT,false,0,0);
  gl.drawArrays(gl.TRIANGLES,0,3);
  gl.disableVertexAttribArray(SKYP.a.aPos);
  gl.depthMask(true); gl.enable(gl.DEPTH_TEST);

  /* --- sea (ship scene) --- */
  if(UIST.sea&&UIST.scene==='ship'&&seaBuf){
    gl.useProgram(SEA.prog);
    gl.uniformMatrix4fv(SEA.u.uProj,false,CAM.proj);
    gl.uniformMatrix4fv(SEA.u.uView,false,CAM.view);
    gl.uniform1f(SEA.u.uT,T);
    gl.uniform3fv(SEA.u.uEye,CAM.eye);
    gl.bindBuffer(gl.ARRAY_BUFFER,seaBuf.v);
    gl.enableVertexAttribArray(SEA.a.aPos);
    gl.vertexAttribPointer(SEA.a.aPos,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,seaBuf.i);
    gl.disable(gl.CULL_FACE);
    gl.drawElements(gl.TRIANGLES,seaN,seaBuf.t,0);
    gl.disable(gl.CULL_FACE);
    gl.disableVertexAttribArray(SEA.a.aPos);
  }
  /* --- grid (schematic scene) --- */
  if(UIST.scene==='schem'&&gridBuf){
    gl.useProgram(LINE.prog);
    gl.uniformMatrix4fv(LINE.u.uProj,false,CAM.proj);
    gl.uniformMatrix4fv(LINE.u.uView,false,CAM.view);
    gl.uniformMatrix4fv(LINE.u.uModel,false,M4.ident(M4.create()));
    gl.uniform1f(LINE.u.uAlpha,0.85);
    gl.bindBuffer(gl.ARRAY_BUFFER,gridBuf.v);
    gl.enableVertexAttribArray(LINE.a.aPos); gl.vertexAttribPointer(LINE.a.aPos,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,gridBuf.c);
    gl.enableVertexAttribArray(LINE.a.aCol); gl.vertexAttribPointer(LINE.a.aCol,3,gl.FLOAT,false,0,0);
    gl.drawArrays(gl.LINES,0,gridN);
    gl.disableVertexAttribArray(LINE.a.aCol);
  }

  /* --- solid bodies --- */
  gl.useProgram(SOLID.prog);
  gl.uniformMatrix4fv(SOLID.u.uProj,false,CAM.proj);
  gl.uniformMatrix4fv(SOLID.u.uView,false,CAM.view);
  gl.uniform3fv(SOLID.u.uEye,CAM.eye);
  gl.uniform3fv(SOLID.u.uFogC,FOGC);
  gl.uniform1f(SOLID.u.uFogN,UIST.scene==='ship'?165:34);

  const opaque=[],trans=[];
  for(const n of SCENE.nodes){
    if(!n.vis||!n.mesh)continue;
    if(n.alpha>=0.999) opaque.push(n); else trans.push(n);
  }
  trans.forEach(n=>{ n._d=(n.mm[12]-CAM.eye[0])**2+(n.mm[13]-CAM.eye[1])**2+(n.mm[14]-CAM.eye[2])**2; });
  trans.sort((a,b)=>b._d-a._d);

  const mode=UIST.wire?gl.LINE_STRIP:gl.TRIANGLES;
  const drawN=n=>{
    gl.uniformMatrix4fv(SOLID.u.uModel,false,n.mm);
    gl.uniformMatrix3fv(SOLID.u.uNMat,false,n.nm);
    gl.uniform3fv(SOLID.u.uColor,n.color);
    gl.uniform1f(SOLID.u.uAlpha,UIST.wire?0.85:n.alpha);
    gl.uniform1f(SOLID.u.uEmis,UIST.wire?0.9:n.emis);
    gl.uniform1f(SOLID.u.uHi,n.hi||0);
    const m=n.mesh;
    gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);
    gl.enableVertexAttribArray(SOLID.a.aPos); gl.vertexAttribPointer(SOLID.a.aPos,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,m.nb);
    gl.enableVertexAttribArray(SOLID.a.aNorm); gl.vertexAttribPointer(SOLID.a.aNorm,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);
    gl.drawElements(mode,m.n,m.type,0);
  };
  opaque.forEach(drawN);
  gl.depthMask(false);
  trans.forEach(drawN);
  gl.depthMask(true);

  /* --- gas particles --- */
  drawParticles(CV.height);

  /* --- labels --- */
  projectLabels(RW,RH);
}
