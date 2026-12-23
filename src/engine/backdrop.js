// Sea surface and grid
import { EXT_UINT, gl } from './gl.js';

/* ---------------------------------------------------------------------------
   SEA SURFACE + GRID
   ------------------------------------------------------------------------- */
export let seaBuf=null, seaN=0, gridBuf=null, gridN=0;
export function buildSea(){
  const S=560, N=64, p=[],i=[];
  for(let z=0;z<=N;z++)for(let x=0;x<=N;x++)
    p.push(-S/2+S*x/N, 0, -S/2+S*z/N);
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){
    const a=z*(N+1)+x, b=a+N+1;
    i.push(a,b,a+1, b,b+1,a+1);
  }
  seaBuf={v:gl.createBuffer(),i:gl.createBuffer()};
  gl.bindBuffer(gl.ARRAY_BUFFER,seaBuf.v); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(p),gl.STATIC_DRAW);
  const idx=(i.length>65000&&EXT_UINT)?new Uint32Array(i):new Uint16Array(i);
  seaBuf.t=(idx instanceof Uint32Array)?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT;
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,seaBuf.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
  seaN=i.length;
}
export function buildGrid(){
  const p=[],c=[],S=120,st=4;
  for(let k=-S;k<=S;k+=st){
    const m=(k%20===0)?1:0;
    const col=m?[0.13,0.22,0.32]:[0.075,0.12,0.18];
    p.push(k,0,-S, k,0,S, -S,0,k, S,0,k);
    for(let q=0;q<4;q++)c.push(col[0],col[1],col[2]);
  }
  gridBuf={v:gl.createBuffer(),c:gl.createBuffer()};
  gl.bindBuffer(gl.ARRAY_BUFFER,gridBuf.v); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(p),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,gridBuf.c); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(c),gl.STATIC_DRAW);
  gridN=p.length/3;
}
