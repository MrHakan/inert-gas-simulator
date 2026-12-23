// Geometry generators
import { BufferAttribute, BufferGeometry } from '../../vendor/three.js';
import { M4, V3 } from './math.js';

/** three.js geometry from {pos, norm, idx}. Triangles are turned to face along their normals, so that
    front and back are right for lighting and for cutaways. */
export function toGeometry({pos,norm,idx,cap}){
  const P=(i,k)=>pos[idx[i]*3+k], N=(i,k)=>norm[idx[i]*3+k], out=new Uint32Array(idx);
  for(let i=0;i<idx.length;i+=3){
    const a=[0,1,2].map(k=>P(i+1,k)-P(i,k)), b=[0,1,2].map(k=>P(i+2,k)-P(i,k)), c=V3.crs(a,b);
    if([0,1,2].reduce((s,k)=>s+c[k]*(N(i,k)+N(i+1,k)+N(i+2,k)),0)<0){ out[i+1]=idx[i+2]; out[i+2]=idx[i+1]; }
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new BufferAttribute(new Float32Array(pos),3));
  g.setAttribute('normal',new BufferAttribute(new Float32Array(norm),3));
  if(cap) g.setAttribute('cap',new BufferAttribute(new Float32Array(cap),1));   // 1 on cut faces, see models/cutaway.js
  g.setIndex(new BufferAttribute(out,1));
  return g;
}

export class GB{
  constructor(){ this.p=[]; this.n=[]; this.i=[]; }
  /** add geo, optionally transformed by a 4x4 matrix */
  add(geo,mat){
    const base=this.p.length/3;
    if(mat){
      const nm=new Float32Array(9); M4.nrm3(nm,mat);
      for(let k=0;k<geo.pos.length;k+=3){
        const x=geo.pos[k],y=geo.pos[k+1],z=geo.pos[k+2];
        this.p.push(mat[0]*x+mat[4]*y+mat[8]*z+mat[12],
                    mat[1]*x+mat[5]*y+mat[9]*z+mat[13],
                    mat[2]*x+mat[6]*y+mat[10]*z+mat[14]);
        const a=geo.norm[k],b=geo.norm[k+1],c=geo.norm[k+2];
        let nx=nm[0]*a+nm[3]*b+nm[6]*c, ny=nm[1]*a+nm[4]*b+nm[7]*c, nz=nm[2]*a+nm[5]*b+nm[8]*c;
        const l=Math.hypot(nx,ny,nz)||1;
        this.n.push(nx/l,ny/l,nz/l);
      }
    }else{
      for(let k=0;k<geo.pos.length;k++) this.p.push(geo.pos[k]);
      for(let k=0;k<geo.norm.length;k++) this.n.push(geo.norm[k]);
    }
    for(let k=0;k<geo.idx.length;k++) this.i.push(geo.idx[k]+base);
    return this;
  }
  /** position + rotation + scale shortcut */
  at(geo,pos,rot,scl){
    const m=M4.create();
    M4.trs(m,pos||[0,0,0],rot||[0,0,0],scl||[1,1,1]);
    return this.add(geo,m);
  }
  build(){ return {pos:this.p, norm:this.n, idx:this.i}; }
}
function mat(pos,rot,scl){ const m=M4.create(); return M4.trs(m,pos||[0,0,0],rot||[0,0,0],scl||[1,1,1]); }
/* ---------- Box ---------- */
export function gBox(w,h,d,ox,oy,oz){
  ox=ox||0;oy=oy||0;oz=oz||0;
  const x=w/2,y=h/2,z=d/2, p=[],n=[],i=[];
  const faces=[
    [[-x,-y, z],[ x,-y, z],[ x, y, z],[-x, y, z],[0,0,1]],
    [[ x,-y,-z],[-x,-y,-z],[-x, y,-z],[ x, y,-z],[0,0,-1]],
    [[-x, y, z],[ x, y, z],[ x, y,-z],[-x, y,-z],[0,1,0]],
    [[-x,-y,-z],[ x,-y,-z],[ x,-y, z],[-x,-y, z],[0,-1,0]],
    [[ x,-y, z],[ x,-y,-z],[ x, y,-z],[ x, y, z],[1,0,0]],
    [[-x,-y,-z],[-x,-y, z],[-x, y, z],[-x, y,-z],[-1,0,0]]
  ];
  faces.forEach(f=>{
    const b=p.length/3;
    for(let k=0;k<4;k++){ p.push(f[k][0]+ox,f[k][1]+oy,f[k][2]+oz); n.push(f[4][0],f[4][1],f[4][2]); }
    i.push(b,b+1,b+2, b,b+2,b+3);
  });
  return {pos:p,norm:n,idx:i};
}
/** Twice the sides for everything large that should look round; r: its radius */
const fine=(seg,r)=>seg>=14&&r>0.55?seg*2:seg;
/* ---------- Cylinder / cone (along the Y axis, base at y=0) ---------- */
export function gCyl(r1,r2,h,seg,capT,capB){
  seg=fine(seg||24,Math.max(r1,r2)); capT=capT!==false; capB=capB!==false;
  const p=[],n=[],i=[];
  const slope=Math.atan2(r1-r2,h);
  const cs=Math.cos(slope), sn=Math.sin(slope);
  for(let s=0;s<=seg;s++){
    const a=s/seg*Math.PI*2, ca=Math.cos(a), sa=Math.sin(a);
    p.push(ca*r1,0,sa*r1); n.push(ca*cs,sn,sa*cs);
    p.push(ca*r2,h,sa*r2); n.push(ca*cs,sn,sa*cs);
  }
  for(let s=0;s<seg;s++){
    const b=s*2;
    i.push(b,b+2,b+3, b,b+3,b+1);
  }
  if(capT&&r2>1e-6){
    const c=p.length/3; p.push(0,h,0); n.push(0,1,0);
    for(let s=0;s<=seg;s++){ const a=s/seg*Math.PI*2; p.push(Math.cos(a)*r2,h,Math.sin(a)*r2); n.push(0,1,0); }
    for(let s=0;s<seg;s++) i.push(c,c+1+s,c+2+s);
  }
  if(capB&&r1>1e-6){
    const c=p.length/3; p.push(0,0,0); n.push(0,-1,0);
    for(let s=0;s<=seg;s++){ const a=s/seg*Math.PI*2; p.push(Math.cos(a)*r1,0,Math.sin(a)*r1); n.push(0,-1,0); }
    for(let s=0;s<seg;s++) i.push(c,c+2+s,c+1+s);
  }
  return {pos:p,norm:n,idx:i};
}
/* ---------- Sphere ---------- */
export function gSph(r,seg,rings){
  seg=fine(seg||20,r); rings=rings||14;
  const p=[],n=[],i=[];
  for(let y=0;y<=rings;y++){
    const v=y/rings, th=v*Math.PI, st=Math.sin(th), ct=Math.cos(th);
    for(let x=0;x<=seg;x++){
      const u=x/seg, ph=u*Math.PI*2, sp=Math.sin(ph), cp=Math.cos(ph);
      const nx=cp*st, ny=ct, nz=sp*st;
      p.push(nx*r,ny*r,nz*r); n.push(nx,ny,nz);
    }
  }
  for(let y=0;y<rings;y++)for(let x=0;x<seg;x++){
    const a=y*(seg+1)+x, b=a+seg+1;
    i.push(a,b,a+1, b,b+1,a+1);
  }
  return {pos:p,norm:n,idx:i};
}
/* ---------- Hemispherical dome (tank/vessel top) ---------- */
export function gDome(r,seg,rings,flip){
  seg=fine(seg||20,r); rings=rings||8;
  const p=[],n=[],i=[];
  for(let y=0;y<=rings;y++){
    const v=y/rings, th=v*Math.PI/2, st=Math.sin(th), ct=Math.cos(th);
    for(let x=0;x<=seg;x++){
      const ph=x/seg*Math.PI*2, sp=Math.sin(ph), cp=Math.cos(ph);
      const nx=cp*st, ny=flip?-ct:ct, nz=sp*st;
      p.push(nx*r,ny*r,nz*r); n.push(nx,ny,nz);
    }
  }
  for(let y=0;y<rings;y++)for(let x=0;x<seg;x++){
    const a=y*(seg+1)+x, b=a+seg+1;
    if(flip) i.push(a,a+1,b, b,a+1,b+1);
    else i.push(a,b,a+1, b,b+1,a+1);
  }
  return {pos:p,norm:n,idx:i};
}
/* ---------- Torus (flange ring, gasket) ---------- */
/** a0…a1: part of the turn, for cutaway parts */
export function gTorus(R,r,seg,ring,a0=0,a1=Math.PI*2){
  seg=fine(seg||24,R); ring=ring||10;
  const p=[],n=[],i=[];
  for(let j=0;j<=ring;j++){
    const v=j/ring*Math.PI*2, cv=Math.cos(v), sv=Math.sin(v);
    for(let k=0;k<=seg;k++){
      const u=a0+k/seg*(a1-a0), cu=Math.cos(u), su=Math.sin(u);
      p.push((R+r*cv)*cu, r*sv, (R+r*cv)*su);
      n.push(cv*cu, sv, cv*su);
    }
  }
  for(let j=0;j<ring;j++)for(let k=0;k<seg;k++){
    const a=j*(seg+1)+k, b=a+seg+1;
    i.push(a,b,a+1, b,b+1,a+1);
  }
  return {pos:p,norm:n,idx:i};
}
/* ---------- Lathe (profile revolve): vessel, valve body, PV valve ---------- */
export function gLathe(prof,seg,a0=0,a1=Math.PI*2){
  seg=fine(seg||24,Math.max(...prof.map(q=>q[0])));
  const p=[],n=[],i=[];
  const cut=prof.slice(1).map((b,j)=>{ const a=prof[j], dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy)||1; return [dy/l,-dx/l]; });
  // shallow corners of the profile are rounded by shading, sharp ones (over 40 degrees) stay sharp
  const at=(own,next)=>{ if(!next||own[0]*next[0]+own[1]*next[1]<0.77) return own;
                         const x=own[0]+next[0], y=own[1]+next[1], l=Math.hypot(x,y); return [x/l,y/l]; };
  cut.forEach((nr,j)=>{
    const base=p.length/3;
    [[prof[j],at(nr,cut[j-1])],[prof[j+1],at(nr,cut[j+1])]].forEach(([q,m])=>{
      for(let k=0;k<=seg;k++){
        const a=a0+k/seg*(a1-a0), ca=Math.cos(a), sa=Math.sin(a);
        p.push(q[0]*ca,q[1],q[0]*sa); n.push(m[0]*ca,m[1],m[0]*sa);
      }
    });
    for(let k=0;k<seg;k++){ const a=base+k, b=a+seg+1; i.push(a,b,a+1, b,b+1,a+1); }
  });
  return {pos:p,norm:n,idx:i};
}
/* ---------- Pipe (along a polyline, mitred elbows) ---------- */
export function gTube(pts,r,seg,capEnds){
  seg=seg||14;
  const p=[],n=[],i=[];
  const N=pts.length;
  // direction and normal per node (parallel transport)
  const dirs=[];
  for(let j=0;j<N;j++){
    let d;
    if(j===0) d=V3.sub(pts[1],pts[0]);
    else if(j===N-1) d=V3.sub(pts[N-1],pts[N-2]);
    else d=V3.add(V3.nrm(V3.sub(pts[j],pts[j-1])),V3.nrm(V3.sub(pts[j+1],pts[j])));
    dirs.push(V3.nrm(d));
  }
  let up=Math.abs(dirs[0][1])>0.94?[1,0,0]:[0,1,0];
  let U=V3.nrm(V3.crs(up,dirs[0])), W=V3.nrm(V3.crs(dirs[0],U));
  for(let j=0;j<N;j++){
    if(j>0){ // parallel transport
      const d=dirs[j];
      U=V3.nrm(V3.sub(U,V3.scl(d,V3.dot(U,d))));
      W=V3.nrm(V3.crs(d,U));
    }
    // elbow mitre compensation
    let sc=1;
    if(j>0&&j<N-1){
      const a=V3.nrm(V3.sub(pts[j],pts[j-1])), b=V3.nrm(V3.sub(pts[j+1],pts[j]));
      const cosH=Math.sqrt(Math.max(0.06,(1+V3.dot(a,b))/2));
      sc=1/cosH;
    }
    for(let k=0;k<=seg;k++){
      const a=k/seg*Math.PI*2, ca=Math.cos(a), sa=Math.sin(a);
      const nx=U[0]*ca+W[0]*sa, ny=U[1]*ca+W[1]*sa, nz=U[2]*ca+W[2]*sa;
      p.push(pts[j][0]+nx*r*sc, pts[j][1]+ny*r*sc, pts[j][2]+nz*r*sc);
      n.push(nx,ny,nz);
    }
  }
  for(let j=0;j<N-1;j++)for(let k=0;k<seg;k++){
    const a=j*(seg+1)+k, b=a+seg+1;
    i.push(a,b,a+1, b,b+1,a+1);
  }
  if(capEnds!==false){
    [[0,dirs[0],-1],[N-1,dirs[N-1],1]].forEach(([j,d,s])=>{
      const c=p.length/3;
      p.push(pts[j][0],pts[j][1],pts[j][2]); n.push(d[0]*s,d[1]*s,d[2]*s);
      const base=j*(seg+1);
      for(let k=0;k<=seg;k++){
        p.push(p[base*3+k*3],p[base*3+k*3+1],p[base*3+k*3+2]);
        n.push(d[0]*s,d[1]*s,d[2]*s);
      }
      for(let k=0;k<seg;k++){
        if(s>0) i.push(c,c+1+k,c+2+k); else i.push(c,c+2+k,c+1+k);
      }
    });
  }
  return {pos:p,norm:n,idx:i};
}
/* ---------- Points along an arc (elbow rounding) ---------- */
export function roundPath(pts,rad,steps){
  rad=rad||0.6; steps=steps||5;
  if(pts.length<3) return pts.slice();
  const out=[pts[0]];
  for(let j=1;j<pts.length-1;j++){
    const a=pts[j-1],b=pts[j],c=pts[j+1];
    const d1=V3.nrm(V3.sub(a,b)), d2=V3.nrm(V3.sub(c,b));
    const l1=V3.dist(a,b), l2=V3.dist(b,c);
    const rr=Math.min(rad,l1*0.45,l2*0.45);
    const p1=V3.add(b,V3.scl(d1,rr)), p2=V3.add(b,V3.scl(d2,rr));
    for(let s=0;s<=steps;s++){
      const t=s/steps;
      const m1=V3.lerp(p1,b,t), m2=V3.lerp(b,p2,t);
      out.push(V3.lerp(m1,m2,t));
    }
  }
  out.push(pts[pts.length-1]);
  return out;
}
/* ---------- Flanged pipe connection ---------- */
function gFlange(r,seg){
  const g=new GB();
  g.add(gCyl(r*1.55,r*1.55,0.10,seg||18));
  return g.build();
}
/* ---------- Ladder / handrail ---------- */
export function gRail(len,h,posts){
  const g=new GB();
  const pr=0.035;
  for(let k=0;k<=posts;k++){
    const x=-len/2+len*k/posts;
    g.at(gCyl(pr,pr,h,7),[x,0,0]);
  }
  g.at(gCyl(pr,pr,len,7),[-len/2,h,0],[0,0,-Math.PI/2]);
  g.at(gCyl(pr*0.8,pr*0.8,len,7),[-len/2,h*0.55,0],[0,0,-Math.PI/2]);
  return g.build();
}
/* ---------- Grating platform ---------- */
function gGrate(w,d,th){
  const g=new GB();
  g.add(gBox(w,th||0.08,d));
  return g.build();
}
/* ---------- Handwheel (valve wheel) ---------- */
export function gHandwheel(R,seg){
  const g=new GB();
  g.add(gTorus(R,R*0.13,seg||18,8));
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2;
    g.at(gCyl(R*0.06,R*0.06,R,8),[0,0,0],[Math.PI/2,-a,0]);
  }
  g.at(gCyl(R*0.17,R*0.17,R*0.34,10),[0,-R*0.17,0]);
  return g.build();
}
