// WebGL context, shaders, meshes
import { _ } from '../i18n.js';

export const CV = document.getElementById('gl');
export let gl = CV.getContext('webgl',{antialias:true,alpha:false,depth:true,premultipliedAlpha:false})
       || CV.getContext('experimental-webgl',{antialias:true,alpha:false,depth:true});
if(!gl){ document.body.innerHTML='<div style="padding:40px;font-family:sans-serif;color:#eee;background:#111;height:100vh">'+_('WebGL is not supported. Please use an up-to-date browser (Chrome / Edge / Firefox).')+'</div>'; throw new Error('no webgl'); }
export const EXT_UINT = gl.getExtension('OES_element_index_uint');
function compile(type,src){
  const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)+'\n'+src);
  return s;
}
function program(vs,fs,attrs,unis){
  const p=gl.createProgram();
  gl.attachShader(p,compile(gl.VERTEX_SHADER,vs));
  gl.attachShader(p,compile(gl.FRAGMENT_SHADER,fs));
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const o={prog:p,a:{},u:{}};
  attrs.forEach(n=>o.a[n]=gl.getAttribLocation(p,n));
  unis.forEach(n=>o.u[n]=gl.getUniformLocation(p,n));
  return o;
}
/* --- Main lit solid-body shader --- */
export const SOLID = program(`
attribute vec3 aPos; attribute vec3 aNorm;
uniform mat4 uProj,uView,uModel; uniform mat3 uNMat;
varying vec3 vN,vW;
void main(){
  vec4 w=uModel*vec4(aPos,1.0);
  vW=w.xyz; vN=uNMat*aNorm;
  gl_Position=uProj*uView*w;
}`,`
precision mediump float;
varying vec3 vN,vW;
uniform vec3 uColor,uEye,uFogC;
uniform float uAlpha,uEmis,uHi,uFogN;
void main(){
  vec3 N=normalize(vN);
  vec3 V=normalize(uEye-vW);
  if(dot(N,V)<0.0) N=-N;                      // for double-sided surfaces
  vec3 L1=normalize(vec3(0.55,0.86,0.42));    // main sun
  vec3 L2=normalize(vec3(-0.62,0.28,-0.66));  // fill light (sky)
  float d1=max(dot(N,L1),0.0);
  float d2=max(dot(N,L2),0.0)*0.42;
  vec3 H=normalize(L1+V);
  float spec=pow(max(dot(N,H),0.0),46.0)*0.42;
  float hemi=0.5+0.5*N.y;
  vec3 amb=mix(vec3(0.055,0.075,0.11),vec3(0.17,0.23,0.31),hemi);
  float rim=pow(1.0-max(dot(N,V),0.0),3.2)*0.30;
  vec3 c=uColor*(amb+d1*vec3(1.0,0.965,0.90)+d2*vec3(0.42,0.58,0.92));
  c+=spec*vec3(1.0,0.98,0.94);
  c+=rim*vec3(0.30,0.58,0.88);
  c=mix(c,uColor*1.25,uEmis);
  c+=uHi*vec3(0.12,0.40,0.55);
  float dist=length(uEye-vW);
  float fog=1.0-exp(-max(dist-uFogN,0.0)*0.0042);
  c=mix(c,uFogC,clamp(fog,0.0,0.80));
  gl_FragColor=vec4(c,uAlpha);
}`,['aPos','aNorm'],['uProj','uView','uModel','uNMat','uColor','uAlpha','uEmis','uHi','uEye','uFogC','uFogN']);
/* --- Particle (gas flow) shader --- */
export const PART = program(`
attribute vec3 aPos; attribute vec3 aCol; attribute float aSize; attribute float aAlpha;
uniform mat4 uProj,uView; uniform float uScale;
varying vec3 vC; varying float vA;
void main(){
  vec4 mv=uView*vec4(aPos,1.0);
  gl_Position=uProj*mv;
  gl_PointSize=max(1.5, aSize*uScale/max(-mv.z,0.001));
  vC=aCol; vA=aAlpha;
}`,`
precision mediump float;
varying vec3 vC; varying float vA;
void main(){
  vec2 d=gl_PointCoord-vec2(0.5);
  float r=dot(d,d);
  if(r>0.25) discard;
  float a=(1.0-r*4.0);
  a=a*a;
  gl_FragColor=vec4(vC*(0.65+0.55*a), a*vA);
}`,['aPos','aCol','aSize','aAlpha'],['uProj','uView','uScale']);
/* --- Line shader (path / wireframe / grid) --- */
export const LINE = program(`
attribute vec3 aPos; attribute vec3 aCol;
uniform mat4 uProj,uView,uModel;
varying vec3 vC;
void main(){ vC=aCol; gl_Position=uProj*uView*uModel*vec4(aPos,1.0); }`,`
precision mediump float; varying vec3 vC; uniform float uAlpha;
void main(){ gl_FragColor=vec4(vC,uAlpha); }`,['aPos','aCol'],['uProj','uView','uModel','uAlpha']);
/* --- Sky gradient (full-screen triangle) --- */
export const SKYP = program(`
attribute vec2 aPos; varying vec2 vUV;
void main(){ vUV=aPos; gl_Position=vec4(aPos,0.99995,1.0); }`,`
precision mediump float;
varying vec2 vUV;
uniform vec3 uTop,uMid,uBot;
void main(){
  float t=vUV.y*0.5+0.5;
  vec3 c = t>0.5 ? mix(uMid,uTop,(t-0.5)*2.0) : mix(uBot,uMid,t*2.0);
  c += exp(-abs(t-0.44)*6.5)*vec3(0.045,0.085,0.115);   // horizon glow
  float vx=abs(vUV.x);
  c *= 1.0-0.10*vx*vx;                                   // yatay vinyet
  gl_FragColor=vec4(c,1.0);
}`,['aPos'],['uTop','uMid','uBot']);
export const SKYBUF=gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER,SKYBUF);
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1, 3,-1, -1,3]),gl.STATIC_DRAW);
/* --- Sea surface shader (animated waves) --- */
export const SEA = program(`
attribute vec3 aPos;
uniform mat4 uProj,uView; uniform float uT;
varying vec3 vW; varying float vH;
void main(){
  vec3 p=aPos;
  float h = sin(p.x*0.055+uT*0.9)*0.34
          + sin(p.z*0.083-uT*1.15)*0.26
          + sin((p.x+p.z)*0.037+uT*0.55)*0.30;
  p.y+=h; vH=h; vW=p;
  gl_Position=uProj*uView*vec4(p,1.0);
}`,`
precision mediump float;
varying vec3 vW; varying float vH;
uniform vec3 uEye;
void main(){
  float d=length(uEye-vW);
  vec3 deep=vec3(0.017,0.055,0.105);
  vec3 shal=vec3(0.055,0.155,0.225);
  vec3 c=mix(deep,shal,clamp(vH*0.75+0.5,0.0,1.0));
  c+=vec3(0.10,0.17,0.22)*pow(clamp(vH*0.8+0.5,0.0,1.0),6.0);
  float fog=1.0-exp(-max(d-160.0,0.0)*0.0035);
  c=mix(c,vec3(0.045,0.075,0.125),clamp(fog,0.0,0.92));
  gl_FragColor=vec4(c,1.0);
}`,['aPos'],['uProj','uView','uT','uEye']);
/* ---------------------------------------------------------------------------
   Mesh: {pos:Float32Array, norm:Float32Array, idx:Uint16/32Array}
   ------------------------------------------------------------------------- */
export function makeMesh(g){
  const pos = (g.pos instanceof Float32Array)?g.pos:new Float32Array(g.pos);
  const nrm = (g.norm instanceof Float32Array)?g.norm:new Float32Array(g.norm);
  let idx=g.idx;
  if(!(idx instanceof Uint16Array)&&!(idx instanceof Uint32Array)){
    const big=(pos.length/3)>65000;
    idx = (big&&EXT_UINT)?new Uint32Array(idx):new Uint16Array(idx);
  }
  // bounding sphere (for ray tests) — computed when not supplied
  let c=g.c, r=g.r;
  if(!c||r===undefined){
    let cx=0,cy=0,cz=0; const N=pos.length/3||1;
    for(let k=0;k<pos.length;k+=3){cx+=pos[k];cy+=pos[k+1];cz+=pos[k+2];}
    cx/=N;cy/=N;cz/=N; let rr=0;
    for(let k=0;k<pos.length;k+=3){
      const d=Math.hypot(pos[k]-cx,pos[k+1]-cy,pos[k+2]-cz); if(d>rr)rr=d;
    }
    c=[cx,cy,cz]; r=rr;
  }
  const m={
    vb:gl.createBuffer(), nb:gl.createBuffer(), ib:gl.createBuffer(),
    n:idx.length, type:(idx instanceof Uint32Array)?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,
    r:r||1, c:c
  };
  gl.bindBuffer(gl.ARRAY_BUFFER,m.vb); gl.bufferData(gl.ARRAY_BUFFER,pos,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,m.nb); gl.bufferData(gl.ARRAY_BUFFER,nrm,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
  return m;
}
function drawMesh(m){
  gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);
  gl.enableVertexAttribArray(SOLID.a.aPos); gl.vertexAttribPointer(SOLID.a.aPos,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,m.nb);
  gl.enableVertexAttribArray(SOLID.a.aNorm); gl.vertexAttribPointer(SOLID.a.aNorm,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);
  gl.drawElements(gl.TRIANGLES,m.n,m.type,0);
}
