// Scene 2: the ship in half section
import { GB, gBox, gCyl, gLathe, gTorus } from '../engine/geometry.js';
import { makeMesh } from '../engine/gl.js';
import { addLabel } from '../engine/labels.js';
import { V3, hex2rgb } from '../engine/math.js';
import { SCENE, upd } from '../engine/scene.js';
import { _ } from '../i18n.js';
import { geoFanBase, geoFanCase, geoFanMotor, geoPVBreaker, geoPVValve, geoScrubberBody, geoScrubberNoz, geoSealBody, geoTankGlass, geoTankShell, geoVentHead } from './equipment.js';
import { geoIGG } from './igg.js';
import { addValve, flow, part, pipe } from './layout.js';
import { C, mk } from './palette.js';
import { geoCargoPump, geoPumpDeck, geoPumpShaft, geoTurbine } from './pumps.js';

/** build a lofted surface from row arrays; rows[i][j] = [x,y,z] */
function gGrid(rows,flip){
  const R=rows.length, Cn=rows[0].length, p=[],n=[],i=[];
  for(let a=0;a<R;a++)for(let b=0;b<Cn;b++){
    const P=rows[a][b];
    const Pu=rows[Math.min(a+1,R-1)][b], Pd=rows[Math.max(a-1,0)][b];
    const Pr=rows[a][Math.min(b+1,Cn-1)], Pl=rows[a][Math.max(b-1,0)];
    let nv=V3.crs(V3.sub(Pu,Pd),V3.sub(Pr,Pl));
    const l=Math.hypot(nv[0],nv[1],nv[2]);
    nv = l>1e-6 ? [nv[0]/l,nv[1]/l,nv[2]/l] : [0,1,0];
    if(flip) nv=[-nv[0],-nv[1],-nv[2]];
    p.push(P[0],P[1],P[2]); n.push(nv[0],nv[1],nv[2]);
  }
  for(let a=0;a<R-1;a++)for(let b=0;b<Cn-1;b++){
    const q=a*Cn+b, w=q+Cn;
    if(flip) i.push(q,q+1,w, w,q+1,w+1);
    else i.push(q,w,q+1, w,w+1,q+1);
  }
  return {pos:p,norm:n,idx:i};
}
const SH={ LEN:95, HB:16.5, deckY:6.5, keel:-11.5 };
function shHB(t){
  const a=Math.abs(t);
  if(t>0.40){ const u=(t-0.40)/0.60; return Math.max(0.35,SH.HB*(1-Math.pow(u,1.85))); }
  if(t<-0.60){ const u=(-t-0.60)/0.40; return Math.max(3.2,SH.HB*(1-0.70*Math.pow(u,1.7))); }
  return SH.HB;
}
function shKeel(t){
  if(t>0.55){ const u=(t-0.55)/0.45; return SH.keel+6.0*u*u; }
  if(t<-0.58){ const u=(-t-0.58)/0.42; return SH.keel+4.4*Math.pow(u,1.8); }
  return SH.keel;
}
function geoHull(mirror){
  const rows=[], N=54;
  for(let s=0;s<=N;s++){
    const t=-1+2*s/N, x=t*SH.LEN, hb=shHB(t), ky=shKeel(t), dy=SH.deckY;
    const sg=mirror?1:-1;
    rows.push([
      [x,ky,0],
      [x,ky,sg*hb*0.74],
      [x,ky+1.05,sg*hb*0.93],
      [x,ky+3.6,sg*hb],
      [x,dy-4.0,sg*hb],
      [x,dy-0.9,sg*hb*0.998],
      [x,dy,sg*hb*0.975]
    ]);
  }
  return gGrid(rows,!mirror);
}
function geoDeckPlate(mirror){
  const rows=[], N=54, sg=mirror?1:-1;
  for(let s=0;s<=N;s++){
    const t=-1+2*s/N, x=t*SH.LEN, hb=shHB(t)*0.975, dy=SH.deckY;
    const r=[];
    for(let k=0;k<=6;k++){
      const f=k/6;
      r.push([x, dy+0.42*(1-f*f)*(hb/SH.HB), sg*hb*f]);
    }
    rows.push(r);
  }
  return gGrid(rows,mirror);
}
function geoCutFace(){
  const rows=[], N=54;
  for(let s=0;s<=N;s++){
    const t=-1+2*s/N, x=t*SH.LEN, ky=shKeel(t), dy=SH.deckY+0.42;
    const r=[]; for(let k=0;k<=4;k++) r.push([x, ky+(dy-ky)*k/4, 0.02]);
    rows.push(r);
  }
  return gGrid(rows,true);
}
function geoAccom(){
  const g=new GB();
  const lv=[[16.5,15.5,3.4],[15.5,15.0,3.4],[14.5,14.5,3.4],[13.5,14.0,3.4],[13.0,17.5,3.2]];
  let y=0;
  lv.forEach((d,k)=>{
    g.add(gBox(d[0],d[2],d[1],0,y+d[2]/2,-d[1]/2+1.0));
    g.at(gBox(d[0]+0.5,0.22,d[1]+0.5),[0,y+d[2],-d[1]/2+1.0]);
    y+=d[2];
  });
  g.add(gBox(9.0,3.0,10.0,0,y+1.5,-4.0));           // deck house on top
  g.at(gCyl(0.18,0.18,7.0,8),[0,y+3.0,-4.0]);        // radar mast
  g.at(gBox(2.4,0.10,0.7),[0,y+7.6,-4.0]);
  return g.build();
}
function geoFunnelBig(){
  const g=new GB();
  g.at(gLathe([[3.3,0],[3.5,0.6],[3.5,9.5],[3.1,10.4]],26));
  g.at(gTorus(3.55,0.16,26,8),[0,8.6,0]);
  g.at(gCyl(1.15,1.15,1.8,16),[0,10.0,1.1]);
  g.at(gCyl(1.15,1.15,1.8,16),[0,10.0,-1.1]);
  return g.build();
}
export function buildShip(){
  const G='ship';
  const hullN=SCENE.add({name:'hull',mesh:makeMesh(geoHull(false)),color:hex2rgb('#3b4859'),emis:0.07,group:G,pick:true}); upd(hullN);
  const hullM=SCENE.add({name:'hullM',mesh:makeMesh(geoHull(true)),color:hex2rgb('#3b4859'),emis:0.07,group:G,vis:false}); upd(hullM);
  const dk=SCENE.add({name:'deckP',mesh:makeMesh(geoDeckPlate(false)),color:C.deck,emis:0.05,group:G}); upd(dk);
  const dkM=SCENE.add({name:'deckPM',mesh:makeMesh(geoDeckPlate(true)),color:C.deck,group:G,vis:false}); upd(dkM);
  // cut plane: semi-transparent so it does not hide the interior
  const cf=SCENE.add({name:'cutface',mesh:makeMesh(geoCutFace()),color:[0.30,0.36,0.44],
                      alpha:0.16,emis:0.25,group:G}); upd(cf);
  SCENE.byName.hullM.grp2='mirror'; SCENE.byName.deckPM.grp2='mirror';

  // waterline band (boot-top)
  const bt=SCENE.add({name:'boottop',mesh:makeMesh((function(){
      const rows=[],N=54;
      for(let s=0;s<=N;s++){ const t=-1+2*s/N,x=t*SH.LEN,hb=shHB(t);
        rows.push([[x,-1.3,-hb*1.002],[x,0.9,-hb*1.002]]); }
      return gGrid(rows,true);
  })()),color:C.boot,group:G}); upd(bt);

  // superstructure + funnel
  const ac=SCENE.add({name:'accom',mesh:mk('accom',geoAccom),pos:[-80,SH.deckY,0],color:C.white,group:G,pick:true}); upd(ac);
  const fn=SCENE.add({name:'shipfunnel',mesh:mk('funbig',geoFunnelBig),pos:[-84,SH.deckY+17.2,0],color:C.dark,group:G,pick:true}); upd(fn);
  const fnb=SCENE.add({name:'shipfunband',mesh:mk('funband',()=>{const g=new GB();g.add(gCyl(3.6,3.6,2.2,26));return g.build();}),
                       pos:[-84,SH.deckY+21.5,0],color:C.red,group:G}); upd(fnb);
  addLabel(_('Engine Room / Boiler Room'),[-78,-3,-7],{key:'shiper',scene:'ship',off:[0,0]});
  part('shiper',{t:[-66,-3,-6],d:46,th:-0.75,ph:0.16},[]);

  /* ---- IGS PLANT INSIDE THE ENGINE ROOM (visible in section) ---- */
  const igx=-70;
  const sc=SCENE.add({name:'shipscrub',mesh:mk('scrub',geoScrubberBody),pos:[igx,-8.6,-6.5],scl:[1.05,1.05,1.05],color:C.scrub,emis:0.16,group:G,pick:true,xray:true}); upd(sc);
  const scn=SCENE.add({name:'shipscrubn',mesh:mk('scrubnoz',geoScrubberNoz),pos:[igx,-8.6,-6.5],scl:[1.05,1.05,1.05],color:C.scrubD,emis:0.16,group:G}); upd(scn);
  addLabel(_('Scrubber Tower##ship'),[igx,-0.6,-6.5],{key:'scrubber',scene:'ship',small:true,off:[0,-12]});
  [-1,1].forEach((s,ix)=>{
    const z=-6.5+s*3.0;
    const cs=SCENE.add({name:'shipfan'+ix,mesh:mk('fancase',geoFanCase),pos:[igx+8,-6.4,z],color:C.green,emis:0.20,group:G,pick:true}); upd(cs);
    const mo=SCENE.add({name:'shipfanm'+ix,mesh:mk('fanmot',geoFanMotor),pos:[igx+8,-6.4,z],color:C.greenD,emis:0.18,group:G}); upd(mo);
    const ba=SCENE.add({name:'shipfanb'+ix,mesh:mk('fanbase',geoFanBase),pos:[igx+8,-6.4,z],color:C.dark,emis:0.12,group:G}); upd(ba);
  });
  addLabel(_('Inert Gas Blowers'),[igx+8,-4.9,-6.5],{key:'fan1',scene:'ship',small:true,off:[0,-34]});
  const sig=SCENE.add({name:'shipigg',mesh:mk('igg',geoIGG),pos:[igx+3,-9.4,-12.6],scl:[1.5,1.5,1.5],
                       color:hex2rgb('#6b7a8c'),emis:0.16,group:G,pick:true}); upd(sig);
  addLabel(_('IG Generator (IGG)'),[igx+3,-4.4,-12.6],{key:'igg',scene:'ship',small:true,off:[0,-10]});
  pipe('sp.igg',[[igx+5.2,-4.1,-12.6],[igx+5.2,-2.0,-12.6],[igx+8.6,-2.0,-6.5]],0.36,C.pipe,G,0.9);
  flow('sigg',[[igx+5.2,-4.1,-12.6],[igx+5.2,-2.0,-12.6],[igx+8.6,-2.0,-6.5]],{type:'ig',size:12,r:0.16,scene:'ship'});
  part('sh:igg',{t:[igx+3,-6,-12.6],d:24,th:-0.7,ph:0.18},[sig]);
  pipe('sp.flue',[[-84,SH.deckY+14,0],[-84,-3.2,0],[-78,-3.2,-6.5],[igx-3.2,-6.5,-6.5]],0.55,C.rust,G,1.2);
  pipe('sp.s2f',[[igx+2.0,0.0,-6.5],[igx+5.0,0.0,-6.5],[igx+5.0,-4.0,-6.5],[igx+6.8,-4.0,-6.5]],0.48,C.pipe,G,0.8);
  pipe('sp.f2d',[[igx+8.6,-3.95,-6.5],[igx+8.6,SH.deckY-1.5,-6.5],[igx+12,SH.deckY-1.5,-3.0]],0.44,C.pipe,G,1.0);

  /* ---- DECK WATER SEAL + valves (on deck) ---- */
  const sealX=-60;
  const ds=SCENE.add({name:'shipseal',mesh:mk('seal',geoSealBody),pos:[sealX,SH.deckY,-3.0],color:C.yellow,group:G,pick:true,xray:true}); upd(ds);
  addLabel(_('Deck Water Seal##ship'),[sealX,SH.deckY+4.6,-3.0],{key:'seal',scene:'ship',small:true,off:[0,-12]});
  pipe('sp.d2s',[[igx+12,SH.deckY-1.5,-3.0],[sealX,SH.deckY+4.4,-3.0]],0.42,C.pipe,G,1.0);
  const mainY=SH.deckY+2.6, mz=0;
  pipe('sp.s2m',[[sealX+0.75,SH.deckY+4.0,-3.0],[sealX+0.75,mainY,-3.0],[sealX+3,mainY,mz]],0.40,C.pipe,G,0.9);
  addValve('shipiso',_('Deck Isolating Valve (ship)'),[sealX+4.5,mainY,mz],[0,0,0],0.38,G);
  const pvb=SCENE.add({name:'shippvb',mesh:mk('pvb',geoPVBreaker),pos:[-54,SH.deckY+0.9,-6.5],color:C.steelL,group:G,pick:true}); upd(pvb);
  pipe('sp.pvb',[[-54,mainY,mz],[-54,mainY,-6.5],[-54,SH.deckY+0.95,-6.5]],0.28,C.pipe,G,0.7);
  addLabel('P/V Breaker',[-54,SH.deckY+4.4,-6.5],{key:'pvbreaker',scene:'ship',small:true,off:[0,-10]});

  /* ---- DECK MAIN LINE + TANKS ---- */
  // 7 stations x 2 sides = 12 cargo + 2 slop tanks (same numbering as the schematic scene)
  const SST=[{x:-50,lbl:'SLOP',p:12,s:13,slop:true},{x:-34,lbl:'6',p:10,s:11},
             {x:-19,lbl:'5',p:8,s:9},{x:-4,lbl:'4',p:6,s:7},
             {x:11,lbl:'3',p:4,s:5},{x:26,lbl:'2',p:2,s:3},{x:41,lbl:'1',p:0,s:1}];
  pipe('sp.main',[[sealX+3,mainY,mz],[58,mainY,mz]],0.40,C.pipeD,G,0);
  addLabel(_('Deck Inert Gas Main'),[6,mainY,mz],{key:'main',scene:'ship',off:[0,-18]});
  const shH=16.0, shD=13.0, shZ=7.6;
  SST.forEach(st=>{
    const w=(st.slop?11:14.2);
    pipe('sp.brT'+st.lbl,[[st.x,mainY,-shZ],[st.x,mainY,shZ]],0.22,C.pipe,G,0);
    // Half-section model: the port side is shown in section, starboard is symmetrical.
    [[-1,st.p]].forEach(function(pair){
      const sg=pair[0], idx=pair[1], tk=idx+1, zc=sg*shZ;
      const sh2=SCENE.add({name:'stk'+tk,mesh:mk(st.slop?'sSlSh':'sCgSh',()=>geoTankShell(w,shH,shD)),
                           pos:[st.x,-9.6,zc],color:st.slop?hex2rgb('#7a5a3c'):C.maroon,group:G,pick:true}); upd(sh2);
      const gs=SCENE.add({name:'stkg'+tk,mesh:mk(st.slop?'sSlGl':'sCgGl',()=>geoTankGlass(w-0.3,shH-0.3,shD-0.3)),
                          pos:[st.x,-9.45,zc],color:C.gasAir,alpha:0.17,emis:0.5,group:G,layer:2}); upd(gs);
      const oil=SCENE.add({name:'stko'+tk,mesh:mk(st.slop?'sSlOi':'sCgOi',()=>geoTankGlass(w-0.35,1,shD-0.35)),
                           pos:[st.x,-9.4,zc],scl:[1,0.001,1],color:hex2rgb('#241a12'),alpha:0.94,group:G,layer:1}); upd(oil);
      pipe('sp.br'+tk,[[st.x,mainY,zc],[st.x,SH.deckY+0.5,zc]],0.20,C.pipe,G,0.4);
      const pv=SCENE.add({name:'spv'+tk,mesh:mk('pvv',geoPVValve),pos:[st.x+w*0.28,SH.deckY+0.4,sg*13.6],
                          scl:[1.2,1.2,1.2],color:C.steelL,group:G,pick:true}); upd(pv);
      flow('sbr'+tk,[[st.x,mainY-0.2,zc],[st.x,SH.deckY+0.7,zc]],{type:'ig',size:12,r:0.15,n:5,scene:'ship'});
      flow('smix'+tk,[[st.x,SH.deckY-1.2,zc],[st.x-5,-2,zc-4],[st.x+4,-6,zc+4],[st.x-3,-1,zc+3],[st.x,SH.deckY-1.4,zc]],
           {type:'tank',size:11,r:0.14,n:10,speed:0.3,scene:'ship'});
      addLabel(st.lbl+(sg<0?'P':'S'),[st.x,SH.deckY,zc],{key:'tank',scene:'ship',small:true,off:[0,-14]});
    });
  });
  flow('smain',[[sealX+4,mainY,mz],[57,mainY,mz]],{type:'ig',size:14,r:0.20,scene:'ship'});
  addLabel(_('Half section — the starboard side is symmetrical (1S…6S, SLOP-S)'),[10,SH.deckY-6,-7.6],
           {key:'tank',scene:'ship',small:true,off:[0,0]});

  /* ---- PUMP ROOM (aft of the cargo block, below deck) ---- */
  const ppx=-61;
  const ppd=SCENE.add({name:'sppdeck',mesh:mk('pdeck',()=>geoPumpDeck(13.5,5.8)),
                       pos:[ppx+3,-2.4,-6],color:C.steelD,emis:0.14,group:G}); upd(ppd);
  [0,1,2].forEach(k=>{
    const px=ppx+k*3.6;
    const tu=SCENE.add({name:'sturb'+(k+1),mesh:mk('turb',geoTurbine),pos:[px,-2.32,-6],
                        color:hex2rgb('#5d6b7d'),emis:0.18,group:G,pick:true}); upd(tu);
    const pu=SCENE.add({name:'spump'+(k+1),mesh:mk('cpump',geoCargoPump),pos:[px,-9.4,-6],
                        color:hex2rgb('#2f6f86'),emis:0.18,group:G,pick:true}); upd(pu);
    const shf=SCENE.add({name:'spsh'+(k+1),mesh:mk('psh8',()=>geoPumpShaft(6.6)),pos:[px,-7.9,-6],
                         color:C.steelL,emis:0.12,group:G}); upd(shf);
  });
  addLabel(_('Pump Room — steam-turbine-driven cargo pumps'),[ppx+3,-1.2,-6],{key:'pumps',scene:'ship',small:true,off:[0,-30]});
  pipe('sp.steam',[[-84,SH.deckY+12,0],[-84,-1.0,0],[-72,-1.0,-6],[ppx+7.5,-1.0,-6]],0.30,C.ins,G,1.2);
  pipe('sp.cargo',[[ppx+5.4,-8.8,-6],[ppx+9,-8.8,-6],[ppx+9,-8.8,0],[-6,-8.8,0],[-6,SH.deckY+1.6,-4]],0.34,hex2rgb('#3d6f52'),G,1.4);
  part('sh:pumps',{t:[ppx+3,-4.5,-3],d:42,th:-0.55,ph:0.20},[]);
  part('sh:turbine',{t:[ppx+3,-2.0,-6],d:22,th:-0.6,ph:0.16},[]);

  /* ---- MAST RISER (forward) ---- */
  pipe('sp.mast',[[58,mainY,mz],[58,SH.deckY+16,mz]],0.34,C.pipe,G,0.6);
  const vh=SCENE.add({name:'shipvh',mesh:mk('vhead',geoVentHead),pos:[58,SH.deckY+16,mz],scl:[1.4,1.4,1.4],color:C.steelL,group:G,pick:true}); upd(vh);
  addLabel('Mast Riser',[58,SH.deckY+19.5,mz],{key:'mast',scene:'ship',small:true,off:[0,-10]});
  flow('smast',[[58,mainY,mz],[58,SH.deckY+19,mz]],{type:'vent',size:14,r:0.20,scene:'ship'});

  /* ---- forecastle, manifold, masts ---- */
  const fc=SCENE.add({name:'foc',mesh:makeMesh((function(){
      const g=new GB();
      g.add(gBox(20,2.6,26,80,SH.deckY+1.3,-13));
      g.at(gCyl(1.1,1.1,3.0,14),[86,SH.deckY+2.6,-5]);
      g.at(gCyl(1.1,1.1,3.0,14),[86,SH.deckY+2.6,-11]);
      return g.build();
  })()),color:C.deck,group:G}); upd(fc);
  const man=SCENE.add({name:'manifold',mesh:makeMesh((function(){
      const g=new GB();
      for(let k=0;k<4;k++){
        const z=-4-k*2.6;
        g.at(gCyl(0.55,0.55,7.0,14),[0,SH.deckY+2.2,z],[Math.PI/2,0,0]);
        g.at(gCyl(0.75,0.75,0.16,14),[0,SH.deckY+2.2,z-3.5],[Math.PI/2,0,0]);
      }
      g.add(gBox(11,0.3,13,0,SH.deckY+0.15,-8));
      return g.build();
  })()),pos:[-3,0,0],color:C.pipe,group:G,pick:true}); upd(man);
  addLabel(_('Cargo Manifold'),[-3,SH.deckY+3.4,-10],{key:'manifold',scene:'ship',small:true,off:[0,-10]});
  part('sh:manifold',{t:[-3,SH.deckY+2,-4],d:30,th:-0.6,ph:0.26},[man]);
  part('ship',{t:[-8,0,-2],d:190,th:-0.55,ph:0.28},[]);
  part('sh:main',{t:[6,mainY,0],d:120,th:-0.5,ph:0.26},[]);
  part('sh:mast',{t:[58,SH.deckY+12,mz],d:44,th:-0.4,ph:0.24},[]);
  part('sh:tanks',{t:[0,-2,0],d:130,th:-0.6,ph:0.24},[]);
  part('sh:seal',{t:[sealX,SH.deckY+2,-3],d:22,th:-0.6,ph:0.20},[]);
  part('sh:pvbreaker',{t:[-54,SH.deckY+2.4,-6.5],d:18,th:-0.5,ph:0.22},[]);
  part('sh:scrubber',{t:[igx,-4.5,-6.5],d:30,th:-0.6,ph:0.18},[]);
}
