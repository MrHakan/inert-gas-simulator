// Scene graph
import { M4 } from './math.js';

export const SCENE = {
  nodes:[], byName:{}, groups:{},
  add(o){
    const n=Object.assign({
      name:'n'+this.nodes.length, mesh:null, pos:[0,0,0], rot:[0,0,0], scl:[1,1,1],
      color:[.6,.65,.7], alpha:1, emis:0, hi:0, vis:true, group:'misc',
      layer:0, pick:false, mm:M4.create(), nm:new Float32Array(9), dirty:true
    },o);
    this.nodes.push(n);
    this.byName[n.name]=n;
    (this.groups[n.group]=this.groups[n.group]||[]).push(n);
    return n;
  },
  get(n){ return this.byName[n]; },
  showGroup(g,v){ (this.groups[g]||[]).forEach(n=>n.vis=v); },
  setColor(n,c){ const o=this.byName[n]; if(o)o.color=c; },
  clear(){ this.nodes.length=0; this.byName={}; this.groups={}; }
};
export function upd(n){
  M4.trs(n.mm,n.pos,n.rot,n.scl);
  M4.nrm3(n.nm,n.mm);
  n.dirty=false;
}
