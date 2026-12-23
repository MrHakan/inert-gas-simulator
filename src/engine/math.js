// Vectors, matrices and colours of the geometry generators

export const M4 = {
  create(){ return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); },
  trs(o,p,r,s){ // p=[x,y,z] r=[rx,ry,rz] (radians, ZYX order) s=[sx,sy,sz]
    const cx=Math.cos(r[0]),sx=Math.sin(r[0]),cy=Math.cos(r[1]),sy=Math.sin(r[1]),cz=Math.cos(r[2]),sz=Math.sin(r[2]);
    const m00=cy*cz, m01=cy*sz, m02=-sy;
    const m10=sx*sy*cz-cx*sz, m11=sx*sy*sz+cx*cz, m12=sx*cy;
    const m20=cx*sy*cz+sx*sz, m21=cx*sy*sz-sx*cz, m22=cx*cy;
    o[0]=m00*s[0];o[1]=m01*s[0];o[2]=m02*s[0];o[3]=0;
    o[4]=m10*s[1];o[5]=m11*s[1];o[6]=m12*s[1];o[7]=0;
    o[8]=m20*s[2];o[9]=m21*s[2];o[10]=m22*s[2];o[11]=0;
    o[12]=p[0];o[13]=p[1];o[14]=p[2];o[15]=1;
    return o;
  },
  nrm3(o,m){ // 3x3 normal matrix from the model matrix (approx.: no uniform-scale assumption)
    const a00=m[0],a01=m[1],a02=m[2],a10=m[4],a11=m[5],a12=m[6],a20=m[8],a21=m[9],a22=m[10];
    const b01=a22*a11-a12*a21, b11=-a22*a10+a12*a20, b21=a21*a10-a11*a20;
    let det=a00*b01+a01*b11+a02*b21;
    if(!det){ o[0]=1;o[1]=0;o[2]=0;o[3]=0;o[4]=1;o[5]=0;o[6]=0;o[7]=0;o[8]=1; return o; }
    det=1/det;
    o[0]=b01*det; o[1]=(-a22*a01+a02*a21)*det; o[2]=(a12*a01-a02*a11)*det;
    o[3]=b11*det; o[4]=(a22*a00-a02*a20)*det;  o[5]=(-a12*a00+a02*a10)*det;
    o[6]=b21*det; o[7]=(-a21*a00+a01*a20)*det; o[8]=(a11*a00-a01*a10)*det;
    return o;
  }
};
export const V3={
  c(x,y,z){return [x||0,y||0,z||0];},
  add(a,b){return [a[0]+b[0],a[1]+b[1],a[2]+b[2]];},
  sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];},
  scl(a,s){return [a[0]*s,a[1]*s,a[2]*s];},
  len(a){return Math.hypot(a[0],a[1],a[2]);},
  nrm(a){const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},
  crs(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];},
  dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];},
  lerp(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];},
  dist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);}
};
export const clamp=(v,a,b)=>v<a?a:(v>b?b:v);
export const lerp=(a,b,t)=>a+(b-a)*t;
const smoothstep=t=>t*t*(3-2*t);
export const easeInOut=t=>t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
export const DEG=Math.PI/180;
export function hex2rgb(h){
  h=h.replace('#','');
  if(h.length===3) h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
  const n=parseInt(h,16);
  return [((n>>16)&255)/255, ((n>>8)&255)/255, (n&255)/255];
}
export function mixC(a,b,t){ return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t]; }
