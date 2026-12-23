// Scene 2: the ship in half section, with the plant where it stands on board
import { GB, gBox, gCyl, toGeometry } from '../engine/geometry.js';
import { addLabel } from '../engine/labels.js';
import { hex2rgb } from '../engine/math.js';
import { SCENE } from '../engine/scene.js';
import { _ } from '../i18n.js';
import { FAN, PVB, SEAL } from './equipment.js';
import { SH, buildHull } from './hull.js';
import { addCut, flow, part, pipe, pipes } from './layout.js';
import { C, mk } from './palette.js';
import { PUMP, geoPumpDeck } from './pumps.js';
import { geoTankBox, geoTankInside, tankShell } from './tanks.js';
import { blower, cargoPump, gasGenerator, pvBreaker, pvValves, scrubber, steamBoiler, ventHeadOf, waterSeal } from './units.js';
import { addValve } from './valves.js';

export function buildShip(){
  const G='ship', FL=SH.floor, dy=SH.deckY;
  buildHull();
  addLabel(_('Engine Room / Boiler Room'),[-84,-5.4,-5],{key:'shiper',scene:'ship',off:[0,0]});
  part('shiper',{t:[-72,-3,-6],d:46,th:-0.45,ph:0.14},[]);

  /* ---- ENGINE ROOM: boiler → scrubber → blowers, generator behind them ---- */
  const boX=-87, scX=-75, fanX=-66, z0=-6, fanY=FL+1.70, hdr=-2.2;                  // hdr: height of the common discharge
  steamBoiler('s',G,[boX,-3.4,-4.5]);
  scrubber('s',G,[scX,FL,z0]);
  addLabel(_('Scrubber Tower##ship'),[scX,1.2,z0],{key:'scrubber',scene:'ship',small:true,off:[0,-12]});
  const flue=[[boX,3.6,-4.5],[-80,3.6,-4.5],[-80,FL+2.35,z0],[scX-3.3,FL+2.35,z0]];
  pipe('sp.flue',flue,0.55,C.rust,G,1.2);
  flow('sflue',flue,{type:'flue',r:0.26,scene:'ship'});
  addValve('suptake','',[-83,3.6,-4.5],'x',0.57,G,{twin:'uptake'});
  const fans=[z0+2.6,z0-1.2];                                          // No.1 in front
  pipe('sp.s2f',[[scX+3.2,FL+8.55,z0],[scX+5.6,FL+8.55,z0],[scX+5.6,fanY,z0],[scX+5.9,fanY,z0]],0.50,C.pipe,G,0.8);
  fans.forEach((z,k)=>{
    blower('s',k+1,G,[fanX,fanY,z]);
    pipe('sp.fs'+k,[[scX+5.6,fanY,z0],[scX+5.6,fanY,z],[fanX-1.26,fanY,z]],0.44,C.pipe,G,0.5);
    pipe('sp.fd'+k,[[fanX+FAN.x,fanY+FAN.top,z+FAN.out],[fanX+FAN.x,hdr,z+FAN.out],[fanX+FAN.x,hdr,-3.6]],0.42,C.pipe,G,0.6);
  });
  addLabel(_('Inert Gas Blowers'),[fanX,fanY,z0+1],{key:'fan1',scene:'ship',small:true,off:[0,-34]});
  const gx=-69, gz=-11.4, gk=1.3, goX=gx+1.45*gk;
  const igg=gasGenerator('s',G,[gx,FL,gz],[gk,gk,gk]);
  addLabel(_('IG Generator (IGG)'),[gx,-4.8,gz],{key:'igg',scene:'ship',small:true,off:[0,-10]});
  const iggOut=[[goX,FL+3.5*gk,gz],[goX,hdr,gz],[fanX+FAN.x,hdr,gz],[fanX+FAN.x,hdr,fans[1]+FAN.out]];
  pipe('sp.igg',iggOut,0.36,C.pipe,G,0.7);
  flow('sigg',iggOut,{type:'ig',r:0.18,scene:'ship'});

  /* ---- up through the deck: regulating valve, water seal, non-return and isolating valve ---- */
  const sealX=-60, sy=dy+0.3, over=dy+6.4, mainY=dy+2.6, mz=0, sz=-3.0;
  const riser=[[fanX+FAN.x,hdr,-3.6],[fanX+FAN.x,over,sz],[sealX,over,sz],[sealX,sy+4.7,sz]];
  pipe('sp.f2d',riser,0.38,C.pipe,G,0.7);
  flow('sr2s',[[fanX+FAN.x,fanY+FAN.top,fans[0]+FAN.out],...riser],{type:'ig',r:0.22,scene:'ship'});
  addValve('sreg','',[(fanX+FAN.x+sealX)/2,over,sz],'x',0.42,G,{twin:'reg',type:'control'});
  waterSeal('s',G,[sealX,sy,sz]);
  addLabel(_('Deck Water Seal##ship'),[sealX,dy+5.4,sz],{key:'seal',scene:'ship',small:true,off:[-34,-6]});
  const ox=sealX+SEAL.out;
  const toMain=[[ox,sy+4.4,sz],[ox,over-0.9,sz],[sealX+2.6,over-0.9,sz],[sealX+2.6,mainY,sz],[sealX+2.6,mainY,mz],[sealX+3.6,mainY,mz]];
  pipe('sp.s2m',toMain,0.38,C.pipe,G,0.6);
  flow('ss2m',toMain,{type:'ig',r:0.20,scene:'ship'});
  pipe('sp.main',[[sealX+3.6,mainY,mz],[58,mainY,mz]],0.40,C.pipeD,G,0);
  addValve('snonret','',[sealX+4.6,mainY,mz],'x',0.42,G,{twin:'nonret',type:'check'});
  addValve('sdeckiso',_('Deck Isolating Valve (ship)'),[sealX+6.6,mainY,mz],'x',0.42,G,{twin:'deckiso'});
  const bx=-50.5, bz=-3.4;
  pvBreaker('s',G,[bx,sy,bz]);
  pipe('sp.pvb',[[bx,mainY,mz],[bx,dy+4.6,mz],[bx,dy+4.6,bz],[bx,sy+PVB.top+0.75,bz]],0.32,C.pipe,G,0.7);
  addLabel('P/V Breaker',[bx,dy+4.9,bz],{key:'pvbreaker',scene:'ship',small:true,off:[0,-10]});

  /* ---- DECK MAIN LINE + TANKS ---- */
  // 7 stations x 2 sides = 12 cargo + 2 slop tanks (same numbering as the schematic scene)
  const SST=[{x:-49.5,lbl:'SLOP',p:12,s:13,slop:true},{x:-34,lbl:'6',p:10,s:11},
             {x:-19,lbl:'5',p:8,s:9},{x:-4,lbl:'4',p:6,s:7},
             {x:11,lbl:'3',p:4,s:5},{x:26,lbl:'2',p:2,s:3},{x:41,lbl:'1',p:0,s:1}];
  addLabel(_('Deck Inert Gas Main'),[6,mainY,mz],{key:'main',scene:'ship',off:[0,-18]});
  const shH=16.0, shD=13.0, zc=-7.6;
  // Half-section model: the port side is shown in section, starboard is symmetrical.
  SST.forEach(st=>{
    const w=st.slop?10:14.2, tk=st.p+1, id=st.slop?'sSl':'sCg';
    addValve('stk'+tk,'',[st.x,mainY,-2.6],'z',0.28,G,{twin:'tk'+tk});
    addCut({name:'stank'+tk,pos:[st.x,-9.6,zc],color:st.slop?C.slop:C.maroon,group:G,pick:true},id+'Sh',tankShell(w,shH,shD));
    SCENE.add({name:'stkg'+tk,geo:mk(id+'Gl',()=>geoTankBox(w-0.3,shH-0.3,shD-0.3)),pos:[st.x,-9.45,zc],color:C.gasAir,alpha:0.17,finish:'gas',group:G});
    SCENE.add({name:'stko'+tk,geo:mk(id+'Oi',()=>geoTankBox(w-0.35,1,shD-0.35)),pos:[st.x,-9.4,zc],scl:[1,0.001,1],color:hex2rgb('#2a1d12'),finish:'oil',group:G});
    flow('sbr'+tk,[[st.x,mainY,-0.4],[st.x,mainY,zc],[st.x,dy+0.4,zc]],{type:'ig',r:0.15,scene:'ship'});
    flow('smix'+tk,[[st.x,dy-1.2,zc],[st.x-5,-2,zc-4],[st.x+4,-6,zc+4],[st.x-3,-1,zc+3],[st.x,dy-1.4,zc]],{type:'tank',r:0.14,speed:0.3,scene:'ship'});
    addLabel(st.lbl+'P',[st.x,dy,zc],{key:'tank',scene:'ship',small:true,off:[0,-14]});
  });
  [['sSl',10,SST.filter(s=>s.slop)],['sCg',14.2,SST.filter(s=>!s.slop)]].forEach(([id,w,at])=>
    SCENE.add({name:id+'inside',geo:mk(id+'In',()=>geoTankInside(w,shH,shD,2.2,true)),each:at.map(s=>[s.x,-9.6,zc]),color:C.tankIn,group:G}));
  pipes('sp.brT',SST.map(s=>[[s.x,mainY,mz],[s.x,mainY,zc],[s.x,dy+0.3,zc]]),0.24,C.pipe,G,0.6);
  pvValves('spvv',G,SST.map(s=>[s.x+(s.slop?10:14.2)*0.28,dy+0.1,-13.2]),1.5);
  flow('smain',[[sealX+4,mainY,mz],[57,mainY,mz]],{type:'ig',r:0.20,scene:'ship'});
  addLabel(_('Half section — the starboard side is symmetrical (1S…6S, SLOP-S)'),[10,dy-6,-7.6],{key:'tank',scene:'ship',small:true,full:true,off:[0,0]});

  /* ---- PUMP ROOM between engine room and slop tank ---- */
  const spots=[[-60.7,-3.4],[-59.2,-7.0],[-57.7,-10.6]], TY=-2.32, manX=-3;
  SCENE.add({name:'sppdeck',geo:mk('spdeck',()=>geoPumpDeck(7.2,11.6)),pos:[-58.6,TY-0.08,-6.6],color:C.steelD,group:G});
  pipe('sp.steam',[[-85.8,0.9,-7.0],[-85.8,4.6,-7.0],[-85.8,4.6,-8.2],[-56.4,4.6,-8.2]],0.28,C.ins,G,0.8);
  flow('ssteam',[[-85.8,4.6,-8.2],[-56.8,4.6,-8.2]],{type:'steam',r:0.18,speed:1.6,scene:'ship'});
  spots.forEach(([x,z],k)=>{
    cargoPump('s',k+1,G,[x,FL,z],TY-FL);
    pipe('sp.stm'+k,[[x+0.86,4.6,-8.2],[x+0.86,3.4,z],[x+0.86,TY+2.7,z]],0.19,C.ins,G,0.5);
    // discharge: up through the deck and forward to the manifold
    const lane=-6.6-k*1.2, dx=x+PUMP.len+0.55+k*0.05, dz=z+PUMP.out, my=dy+1.9;
    pipe('sp.dis'+k,[[x+PUMP.len,FL+PUMP.y,dz],[dx,FL+PUMP.y,dz],[dx,dy+1.3,dz],[dx,dy+1.3,lane],[manX-3.9+k*2.6,dy+1.3,lane],[manX-3.9+k*2.6,my,-10.4]],0.30,C.cargo,G,0.7);
  });
  pipe('sp.cargo',[[-60.2,-8.95,-2.2],[47,-8.95,-2.2]],0.30,C.cargo,G,0.4);
  addLabel(_('Pump Room — steam-turbine-driven cargo pumps'),[-58.6,-0.2,-6],{key:'pumps',scene:'ship',small:true,off:[0,-30]});

  /* ---- MAST RISER (forward) ---- */
  pipe('sp.mast',[[57.4,mainY,mz],[58,mainY,mz],[58,dy+16,mz]],0.34,C.pipe,G,0.6);
  addValve('smastv','',[58,dy+7,mz],'y',0.38,G,{twin:'mast'});
  ventHeadOf('shipvh',G,[58,dy+16,mz],1.4);
  addLabel('Mast Riser',[58,dy+19.5,mz],{key:'mast',scene:'ship',small:true,off:[0,-10]});
  flow('smast',[[58,mainY,mz],[58,dy+19,mz]],{type:'vent',r:0.20,scene:'ship'});

  /* ---- cargo manifold at the ship's side, with the hose crane ---- */
  const man=SCENE.add({name:'shipmanifold',geo:toGeometry((()=>{
      const g=new GB(), y=dy+1.9;
      for(let k=0;k<4;k++){
        const x=(k-1.5)*2.6;
        g.at(gCyl(0.42,0.42,4.6,18),[x,y,-15.0],[Math.PI/2,0,0]);
        [-15.1,-12.6].forEach(z=>g.at(gCyl(0.62,0.62,0.16,18),[x,y,z],[Math.PI/2,0,0]));
        g.at(gCyl(0.10,0.10,1.0,10),[x,y+0.3,-12.0]); g.at(gCyl(0.45,0.45,0.06,18),[x,y+1.25,-12.0]);
        g.add(gBox(0.4,1.5,0.3,x,y-0.9,-14)); g.add(gBox(0.4,1.5,0.3,x,y-0.9,-11));
      }
      g.add(gBox(11.4,0.16,3.4,0,dy+0.5,-14.0)); [-15.7,-12.3].forEach(z=>g.add(gBox(11.4,0.5,0.1,0,dy+0.7,z)));
      return g.build();
  })()),pos:[manX,0,0],color:C.cargo,group:G,pick:true});
  SCENE.add({name:'shipcrane',geo:toGeometry((()=>{
      const g=new GB();
      g.at(gCyl(0.75,0.62,7.2,18),[7,dy,-5.0]); g.add(gBox(1.7,1.5,1.7,7,dy+7.8,-5.0));
      g.at(gBox(13.5,0.62,0.62),[0.6,dy+9.6,-5.0],[0,0,-0.18]); g.at(gCyl(0.07,0.07,5.2,8),[-6.0,dy+5.6,-5.0]);
      return g.build();
  })()),color:C.yellow,group:G});
  addLabel(_('Cargo Manifold'),[manX,dy+3.4,-13],{key:'manifold',scene:'ship',small:true,off:[0,-10]});

  part('ship',{t:[-8,0,-2],d:190,th:-0.55,ph:0.28},[]);
  part('sh:main',{t:[6,mainY,0],d:120,th:-0.5,ph:0.26},[]);
  part('sh:mast',{t:[58,dy+12,mz],d:44,th:-0.4,ph:0.24},[]);
  part('sh:tanks',{t:[0,-2,0],d:130,th:-0.6,ph:0.24},[]);
  part('sh:manifold',{t:[manX,dy+2,-10],d:34,th:-0.6,ph:0.36},[man]);
  part('sh:seal',{t:[sealX+1.2,dy+3.2,sz],d:19,th:-0.42,ph:0.12},[]);
  part('sh:pvbreaker',{t:[bx,dy+2.6,bz],d:14,th:-0.35,ph:0.14},[]);
  part('sh:scrubber',{t:[scX+1.0,-4.6,z0],d:27,th:-0.35,ph:0.10},[]);
  part('sh:fan1',{t:[fanX,-6.4,z0+1],d:19,th:-0.62,ph:0.16},[]);
  part('sh:igg',{t:[gx,-7.2,gz],d:16,th:-0.36,ph:0.22},[igg]);
  part('sh:pumps',{t:[-58.8,-4.4,-6.5],d:25,th:-0.10,ph:0.12},[]);
  part('sh:turbine',{t:[-59.4,-1.2,-5],d:14,th:-0.35,ph:0.14},[]);
}
