// Cargo tanks: deck, bottom and frames solid, bulkheads left out so that atmosphere and cargo can be seen
import { GB, gBox, gCyl, gLathe } from '../engine/geometry.js';
import { Section } from './cutaway.js';

/** Deck, bottom and corner edges of a tank w × h × d; the faces towards the viewer (+z) are cut faces */
export function tankShell(w,h,d){
  const t=h*0.022, e=h*0.028;
  return cut=>{
    const s=new Section(cut), front=cut?s.caps:s.body;
    s.add(gBox(w,t,d),[0,h,0]).add(gBox(w,t,d),[0,0,0]);
    [-1,1].forEach(k=>{
      s.add(gBox(e,h,e),[k*(w-e)/2,h/2,-(d-e)/2]).add(gBox(e,e,d),[k*(w-e)/2,h-e/2,0]).add(gBox(e,e,d),[k*(w-e)/2,e/2,0]);
      front.at(gBox(e,h,e),[k*(w-e)/2,h/2,(d-e)/2+0.01]);
    });
    [t*0.4,h].forEach(y=>front.at(gBox(w,t*1.2,e*0.6),[0,y,d/2]));
    return s;
  };
}
/** Everything inside and on top. k: size of the fittings; back: with a plated bulkhead at the back */
export function geoTankInside(w,h,d,k,back){
  const g=new GB(), L=(n,f)=>{ for(let q=0;q<n;q++) f((q+0.5)/n-0.5); };
  if(back) g.add(gBox(w,h,0.06*k,0,h/2,-d/2+0.05*k));
  // longitudinals on the bottom and under the deck, three web frames around the tank
  L(7,f=>{ g.add(gBox(w*0.98,0.20*k,0.035*k,0,0.12*k,f*d)); g.add(gBox(w*0.98,0.20*k,0.035*k,0,h-0.12*k,f*d)); });
  L(6,f=>g.add(gBox(w*0.98,0.035*k,0.14*k,0,(f+0.5)*h,-d/2+0.10*k)));
  L(3,f=>{ const x=f*w; g.add(gBox(0.04*k,0.36*k,d*0.90,x,0.20*k,0)); g.add(gBox(0.04*k,0.36*k,d*0.97,x,h-0.20*k,0)); g.add(gBox(0.04*k,h*0.97,0.30*k,x,h/2,-d/2+0.18*k)); });
  // suction bell mouth close to the bottom, its riser along the back bulkhead
  g.at(gCyl(0.30*k,0.15*k,0.26*k,16),[w*0.30,0.14*k,-d*0.18]);
  g.at(gCyl(0.13*k,0.13*k,d*0.30,14),[w*0.30,0.46*k,-d*0.18],[-Math.PI/2,0,0]);
  // inert gas inlet: a plate under it spreads the gas below the deck
  g.at(gCyl(0.20*k,0.20*k,0.34*k,16,false,false),[0,h-0.34*k,0]);
  g.at(gCyl(0.46*k,0.46*k,0.04*k,20),[0,h-0.62*k,0]);
  [0,2.1,4.2].forEach(a=>g.at(gCyl(0.02*k,0.02*k,0.34*k,6),[Math.cos(a)*0.3*k,h-0.6*k,Math.sin(a)*0.3*k]));
  // purge pipe: from near the bottom to its cover on deck
  g.at(gCyl(0.12*k,0.12*k,h*0.94,12),[-w*0.38,h*0.09,-d*0.30]);
  g.at(gCyl(0.20*k,0.20*k,0.10*k,14),[-w*0.38,h+0.05*k,-d*0.30]); g.at(gCyl(0.17*k,0.17*k,0.30*k,14),[-w*0.38,h,-d*0.30]);
  // tank washing machine: drive on deck, nozzle head below
  g.at(gCyl(0.05*k,0.05*k,1.25*k,10),[-w*0.16,h-1.05*k,d*0.16]); g.at(gCyl(0.15*k,0.15*k,0.26*k,14),[-w*0.16,h,d*0.16]);
  g.at(gCyl(0.10*k,0.10*k,0.20*k,12),[-w*0.16,h-1.15*k,d*0.16]); g.at(gCyl(0.035*k,0.05*k,0.62*k,10),[-w*0.16-0.31*k,h-1.05*k,d*0.16],[0,0,-Math.PI/2]);
  // hatch, gauging port
  g.at(gLathe([[0.36*k,0],[0.36*k,0.24*k],[0.42*k,0.24*k],[0.42*k,0.31*k],[0,0.35*k]],20),[-w*0.30,h,d*0.30]);
  g.at(gCyl(0.10*k,0.10*k,0.34*k,12),[w*0.10,h,d*0.33]); g.at(gCyl(0.15*k,0.15*k,0.08*k,12),[w*0.10,h+0.34*k,d*0.33]);
  // ladder at the back
  [-0.13,0.13].forEach(x=>g.add(gBox(0.03*k,h*0.96,0.03*k,w*0.42+x*k,h/2,-d/2+0.42*k)));
  L(14,f=>g.add(gBox(0.26*k,0.02*k,0.02*k,w*0.42,(f+0.5)*h*0.96,-d/2+0.42*k)));
  return g.build();
}
export function geoTankBox(w,h,d){ const g=new GB(); g.add(gBox(w,h,d,0,h/2,0)); return g.build(); }
