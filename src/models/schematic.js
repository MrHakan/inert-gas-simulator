// Scene 1: the plant line
import { GB, gBox, gCyl, gRail, toGeometry } from '../engine/geometry.js';
import { addLabel } from '../engine/labels.js';
import { hex2rgb } from '../engine/math.js';
import { SCENE } from '../engine/scene.js';
import { _ } from '../i18n.js';
import { FAN, PVB, SEAL, geoAnalyser, geoFunnel, geoGasBottles, geoGauge, geoLadder, geoSupport } from './equipment.js';
import { L, STATIONS, addCut, flow, part, pipe, pipes } from './layout.js';
import { C, mk } from './palette.js';
import { PUMP, condenserShell, geoCondenserTubes, geoManifold, geoPumpDeck } from './pumps.js';
import { geoTankBox, geoTankInside, tankShell } from './tanks.js';
import { blower, cargoPump, gasGenerator, pvBreaker, pvValves, scrubber, steamBoiler, ventHeadOf, waterSeal } from './units.js';
import { addValve } from './valves.js';

export function buildSchematic(){
  const G='schem';

  /* ---- ground platform ---- */
  const fl=SCENE.add({name:'floor',geo:toGeometry(gBox(92,0.32,30,-3,-0.16,-3)),
                      color:hex2rgb('#4f5654'),finish:'matt',group:G});

  /* ================= BOILER + FUNNEL ================= */
  const bo=steamBoiler('',G,[L.boilerX,0,0]);
  const fu=SCENE.add({name:'funnel',geo:mk('funnel',geoFunnel),pos:[L.boilerX,8.8,0],color:C.dark,group:G,pick:true});
  SCENE.add({name:'funnelband',geo:mk('fband',()=>{const g=new GB();g.add(gCyl(1.80,1.80,1.1,24));return g.build();}),pos:[L.boilerX,11.6,0],color:C.red,group:G});
  part('boiler',{t:[L.boilerX,4.6,0],d:19,th:-0.40,ph:0.16},[bo,fu]);
  addLabel(_('Boiler / Flue Gas Source'),[L.boilerX,10.2,0],{key:'boiler',scene:'schem',off:[0,-16]});

  /* ---- Flue gas line: uptake → scrubber ---- */
  const fluePath=[[L.boilerX,7.6,0],[-34.9,7.6,0],[-34.9,2.35,0],[-32.3,2.35,0]];
  pipe('p.flue',fluePath,0.60,C.rust,G);
  addValve('uptake',_('Flue Gas Isolating Valve'),[-37.2,7.6,0],'x',0.62,G);
  part('uptake',{t:[-36.5,6.4,0],d:12,th:-0.5,ph:0.24},[]);
  addLabel(_('Flue Gas Isolating Valve'),[-37.2,9.9,0],{key:'uptake',scene:'schem',small:true,off:[0,-10]});
  flow('flue',fluePath,{type:'flue',r:0.30});

  /* ================= SCRUBBER TOWER ================= */
  const sc=scrubber('',G,[L.scrubX,0,0]);
  SCENE.add({name:'scrubladder',geo:mk('lad9',()=>geoLadder(8.6)),pos:[L.scrubX,0.7,-2.15],color:C.steelD,group:G});
  part('scrubber',{t:[L.scrubX,5.0,0],d:17,th:-0.42,ph:0.12},[sc]);
  addLabel(_('Scrubber Tower'),[L.scrubX,10.9,0],{key:'scrubber',scene:'schem',off:[0,-14]});
  addLabel(_('Sea water spray'),[L.scrubX-2.6,6.9,0],{key:'scrubber',scene:'schem',small:true,off:[-72,0]});

  /* ================= INERT GAS GENERATOR (IGG) — alternative source ================= */
  const IGX=-26.5, IGZ=7.4;
  const ig=gasGenerator('',G,[IGX,0,IGZ]);
  pipe('p.igg',[[IGX+1.45,3.5,IGZ],[IGX+1.45,6.0,IGZ],[-17.2,6.0,IGZ],[-17.2,6.0,0.35]],0.36,C.pipe,G,0.7);
  addValve('igg',_('IGG Outlet Valve'),[-17.2,6.0,4.2],'z',0.38,G);
  flow('igg',[[IGX+1.45,3.5,IGZ],[IGX+1.45,6.0,IGZ],[-17.2,6.0,IGZ],[-17.2,6.0,0.35]],{type:'ig',r:0.20});
  pipe('p.iggsw',[[IGX+1.9,0.6,IGZ+0.9],[IGX+1.9,-0.15,IGZ+0.9]],0.16,C.blue,G,0.2);
  flow('iggspray',[[IGX+0.65,2.3,IGZ],[IGX+0.65,0.8,IGZ]],{type:'water',layers:[[0.8,1.5,0.62]]});
  flow('iggin',[[IGX-1.0,1.55,IGZ],[IGX+0.3,1.55,IGZ],[IGX+1.35,1.6,IGZ],[IGX+1.45,2.4,IGZ],[IGX+1.45,3.5,IGZ]],{type:'ig',r:0.24});
  part('igg',{t:[IGX,1.7,IGZ],d:11.5,th:-0.22,ph:0.32},[ig]);
  addLabel(_('Inert Gas Generator (IGG) — alternative source'),[IGX,4.4,IGZ],{key:'igg',scene:'schem',off:[0,-12]});
  addLabel(_('IGG outlet valve'),[-17.2,8.0,4.2],{key:'igg',scene:'schem',small:true,off:[0,-8]});

  /* ---- Scrubber → blowers ---- */
  pipe('p.s2f',[[-25.9,8.55,0],[-23.3,8.55,0],[-23.3,2.4,0],[-21.9,2.4,0]],0.52,C.pipe,G);
  pipe('p.f1s',[[-21.9,2.4,0],[-21.9,2.4,-L.fanZ],[-20.26,2.4,-L.fanZ]],0.44,C.pipe,G,0.6);
  pipe('p.f2s',[[-21.9,2.4,0],[-21.9,2.4, L.fanZ],[-20.26,2.4, L.fanZ]],0.44,C.pipe,G,0.6);
  flow('s2f',[[-25.9,8.55,0],[-23.3,8.55,0],[-23.3,2.4,0],[-21.9,2.4,-L.fanZ],[-20.26,2.4,-L.fanZ]],{type:'ig',r:0.24});
  flow('s2f2',[[-23.3,3.4,0],[-21.9,2.4,L.fanZ],[-20.26,2.4,L.fanZ]],{type:'ig',r:0.24});

  /* ================= INERT GAS BLOWERS ================= */
  const fanOut=z=>[[L.fanX+FAN.x,2.4+FAN.top,z+FAN.out],[L.fanX+FAN.x,6.0,z+FAN.out],[L.fanX+FAN.x,6.0,0],[-14.6,6.0,0]];
  [-1,1].forEach((s,ix)=>{
    const z=s*L.fanZ, id=ix+1;
    const fan=blower('',id,G,[L.fanX,2.4,z]), out=fanOut(z);
    pipe('p.fd'+id,out.slice(0,3).concat([[-16.3,6.0,0]]),0.42,C.pipe,G,0.55);
    part('fan'+id,{t:[L.fanX+0.5,2.6,z],d:10.5,th:-0.62,ph:0.24},[fan]);
  });
  addLabel(_('Inert Gas Blower No.1'),[L.fanX,2.4,-L.fanZ*1.7],{key:'fan1',scene:'schem',off:[0,-46]});
  addLabel(_('Inert Gas Blower No.2'),[L.fanX,2.4, L.fanZ*1.7],{key:'fan2',scene:'schem',off:[0,-46]});
  flow('f2r',fanOut(-L.fanZ),{type:'ig',r:0.22});
  flow('f2r2',fanOut(L.fanZ),{type:'ig',r:0.22});

  /* ================= GAS REGULATING VALVE + VENT ================= */
  const toSeal=[[-16.3,6.0,0],[L.sealX,6.0,0],[L.sealX,4.7,0]];
  pipe('p.r2s',toSeal,0.38,C.pipe,G,0.7);
  addValve('reg',_('Gas Regulating Valve (automatic)'),[-15.0,6.0,0],'x',0.42,G,{type:'control'});
  part('reg',{t:[-14.8,6.4,0],d:6.5,th:0.30,ph:0.14},[]);
  addLabel(_('Gas Regulating Valve'),[-15.0,8.0,0],{key:'reg',scene:'schem',small:true,off:[0,-8]});
  pipe('p.vent',[[-13.0,6.0,0],[-13.0,9.6,0]],0.30,C.pipe,G,0.4);
  addValve('vent',_('Atmospheric Vent Valve'),[-13.0,8.0,0],'y',0.34,G);
  addLabel(_('Vent to Atmosphere'),[-13.0,10.2,0],{key:'vent',scene:'schem',small:true,off:[0,-10]});
  flow('vent',[[-13.0,6.0,0],[-13.0,10.4,0]],{type:'ig',r:0.20});
  flow('r2s',toSeal,{type:'ig',r:0.22});

  /* ================= DECK WATER SEAL ================= */
  const dsb=waterSeal('',G,[L.sealX,0,0]);
  part('seal',{t:[L.sealX,2.4,0],d:10.5,th:-0.45,ph:0.14},[dsb]);
  addLabel(_('Deck Water Seal'),[L.sealX,4.9,0],{key:'seal',scene:'schem',off:[0,-14]});

  /* ---- Water seal outlet → non-return → deck isolating valve ---- */
  pipe('p.s2m',[[L.sealX+SEAL.out,4.4,0],[L.sealX+SEAL.out,L.mainY,0],[L.mainX0+0.4,L.mainY,0]],0.38,C.pipe,G,0.7);
  addValve('nonret',_('Deck Non-Return Valve'),[-7.2,L.mainY,0],'x',0.42,G,{type:'check'});
  addValve('deckiso',_('Deck Isolating Valve'),[-4.9,L.mainY,0],'x',0.42,G);
  part('nonret',{t:[-6.8,7.1,0],d:6.5,th:-0.30,ph:0.12},[]);
  part('deckiso',{t:[-5.2,7.3,0],d:6.5,th:-0.30,ph:0.12},[]);
  addLabel(_('Non-Return Valve'),[-7.4,9.0,0],{key:'nonret',scene:'schem',small:true,off:[-30,-8]});
  addLabel(_('Deck Isolating Valve'),[-4.9,9.0,0],{key:'deckiso',scene:'schem',small:true,off:[42,-8]});
  flow('s2m',[[L.sealX+SEAL.out,4.4,0],[L.sealX+SEAL.out,L.mainY,0],[-4.0,L.mainY,0]],{type:'ig',r:0.22});

  /* ================= DECK MAIN LINE ================= */
  pipe('p.main',[[L.mainX0,L.mainY,0],[L.mainX1,L.mainY,0]],0.44,C.pipeD,G,0);
  flow('main',[[-4.0,L.mainY,0],[L.mainX1-0.6,L.mainY,0]],{type:'ig',r:0.24});
  addLabel(_('Deck Inert Gas Main'),[16,L.mainY,0],{key:'main',scene:'schem',off:[0,-20]});
  part('main',{t:[-3,3.0,-3],d:86,th:-0.52,ph:0.46},[]);
  part('deckmain',{t:[16,6.5,0],d:34,th:-0.5,ph:0.30},[]);
  [-3.0,6.1,15.3,24.5,33.9].forEach((x,k)=>{
    const sp=SCENE.add({name:'sup'+k,geo:mk('sup7',()=>geoSupport(L.mainY-0.5)),pos:[x,0,0],color:C.steelD,group:G});
  });

  /* ================= P/V BREAKER ================= */
  const by=1.35;                                            // foot of the breaker
  pipe('p.pvb',[[L.pvbX,L.mainY,0],[L.pvbX,L.mainY,L.pvbZ],[L.pvbX,by+PVB.top+0.75,L.pvbZ]],0.32,C.pipe,G,0.6);
  const pvb=pvBreaker('',G,[L.pvbX,by,L.pvbZ]);
  SCENE.add({name:'pvbsup',geo:mk('sup13',()=>geoSupport(by)),pos:[L.pvbX,0,L.pvbZ],color:C.steelD,group:G});
  part('pvbreaker',{t:[L.pvbX,by+1.6,L.pvbZ],d:7.8,th:-0.2,ph:0.12},[pvb]);
  addLabel(_('P/V Breaker (Pressure/Vacuum Breaker)'),[L.pvbX,5.0,L.pvbZ],{key:'pvbreaker',scene:'schem',off:[0,-14]});

  /* ================= INSTRUMENTS ================= */
  const an=SCENE.add({name:'analyser',geo:mk('anal',geoAnalyser),pos:[-3.2,0,3.4],color:C.white,group:G,pick:true});
  pipe('p.sample',[[-3.2,1.5,3.4],[-3.2,L.mainY-0.4,3.4],[-3.2,L.mainY-0.4,0.3]],0.09,C.steelL,G,0.4);
  SCENE.add({name:'bottles',geo:mk('bottles',geoGasBottles),pos:[-2.45,0,3.3],color:C.green,group:G});
  SCENE.add({name:'anscreen',geo:mk('anscreen',()=>gBox(0.42,0.24,0.02,0,1.18,0.21)),pos:[-3.2,0,3.4],color:C.gasIG,group:G}).glow=0.6;
  part('o2',{t:[-2.8,1.4,3.4],d:5.6,th:-0.55,ph:0.16},[an]);
  addLabel(_('O₂ Analyser (continuous measurement + recording)'),[-3.2,1.2,3.4],{key:'o2',scene:'schem',off:[0,-30]});
  const pg=SCENE.add({name:'presgauge',geo:mk('gau',geoGauge),pos:[0.6,L.mainY+0.75,0],color:C.white,group:G,pick:true});
  addLabel(_('Pressure Gauge / Transmitter'),[0.6,L.mainY+1.1,0],{key:'press',scene:'schem',small:true,off:[0,-12]});
  part('press',{t:[0.6,7.2,0],d:8,th:-0.3,ph:0.20},[pg]);

  /* ================= CARGO TANKS — 6 pairs + 1 slop pair ================= */
  const inCargo=[], inSlop=[], pvAt=[], tees=[], drops=[];
  STATIONS.forEach(st=>{
    const W=st.slop?L.slopW:L.tankW;
    // deck main → P/S branch tees
    tees.push([[st.x,L.mainY,-L.tankZ],[st.x,L.mainY,L.tankZ]]);
    [['P',-1,st.p],['S',1,st.s]].forEach(([side,sg,idx])=>{
      const z=sg*L.tankZ, tk=idx+1;
      const id=st.slop?'sl':'cg', H=L.tankH, D=L.tankD;
      const sh=addCut({name:'tk'+tk,pos:[st.x,0,z],color:st.slop?C.slop:C.maroon,group:G,pick:true},id+'Sh',tankShell(W,H,D));
      (st.slop?inSlop:inCargo).push([st.x,0,z]);
      SCENE.add({name:'tkg'+tk,geo:mk(id+'Gl',()=>geoTankBox(W-0.2,H-0.2,D-0.2)),pos:[st.x,0.1,z],color:C.gasAir,alpha:0.20,finish:'gas',group:G});
      SCENE.add({name:'tko'+tk,geo:mk(id+'Oi',()=>geoTankBox(W-0.26,1,D-0.26)),pos:[st.x,0.12,z],scl:[1,0.001,1],color:hex2rgb('#2a1d12'),finish:'oil',group:G});
      // branch drop pipe + valve
      drops.push([[st.x,L.mainY,z],[st.x,L.tankH+0.15,z]]);
      addValve('tk'+tk, _('{0}{1} Branch Valve', st.lbl, side),[st.x,L.mainY,sg*1.28],'z',0.28,G,{tank:idx});
      flow('br'+tk,[[st.x,L.mainY-0.2,z],[st.x,L.tankH+0.3,z]],{type:'ig',r:0.14});
      // in-tank mixing
      const hw=W*0.34, hd=L.tankD*0.32;
      flow('mix'+tk,[[st.x,L.tankH-0.5,z],[st.x-hw,L.tankH*0.55,z-hd],[st.x+hw,L.tankH*0.32,z+hd],
                     [st.x-hw*0.8,L.tankH*0.72,z+hd*0.8],[st.x+hw*0.9,L.tankH*0.48,z-hd*0.9],[st.x,L.tankH-0.6,z]],
           {type:'tank',r:0.14,speed:0.35});
      // P/V valve
      const pvz=sg*(L.tankZ+L.tankD*0.42);
      pvAt.push([st.x+W*0.28,L.tankH,pvz]);
      flow('pv'+tk,[[st.x+W*0.28,L.tankH+1.3,pvz],[st.x+W*0.28,L.tankH+2.9,pvz]],{type:'vent',r:0.16});
      addLabel(st.lbl+side,[st.x,L.tankH,z],{key:'tank'+(st.slop?'S':''),scene:'schem',small:true,off:[0,-13]});
      part('tank'+tk,{t:[st.x,2.8,z],d:16,th:-0.55,ph:0.26},[sh]);
    });
    part('st'+st.lbl,{t:[st.x,2.8,0],d:22,th:-0.55,ph:0.28},[]);
  });
  [['cg',L.tankW,inCargo],['sl',L.slopW,inSlop]].forEach(([id,W,each])=>SCENE.add({name:id+'inside',geo:mk(id+'In',()=>geoTankInside(W,L.tankH,L.tankD,0.8,false)),each,color:C.tankIn,group:G}));
  pvValves('pvv',G,pvAt,0.8);
  pipes('p.brT',tees,0.26,C.pipe,G,0);
  pipes('p.br',drops,0.22,C.pipe,G,0);
  addLabel(_('Cargo Tanks — 6 pairs (P/S)'),[19.9,L.tankH+2.6,0],{key:'tank',scene:'schem',off:[0,0]});
  addLabel(_('Slop Tanks'),[3.8,L.tankH+2.0,0],{key:'tankS',scene:'schem',small:true,off:[0,0]});
  part('tanks',{t:[17.6,3.2,0],d:52,th:-0.55,ph:0.30},[]);
  part('slop',{t:[3.8,2.8,0],d:18,th:-0.6,ph:0.26},[]);

  /* ================= MAST RISER ================= */
  pipe('p.mast',[[L.mastX,L.mainY,0],[L.mastX,L.mastTop,0]],0.36,C.pipe,G,0.5);
  addValve('mast',_('Mast Riser Isolating Valve'),[L.mastX,9.3,0],'y',0.38,G);
  const vh=ventHeadOf('venthead',G,[L.mastX,L.mastTop,0],1);
  part('mast',{t:[L.mastX,10.5,0],d:16,th:-0.35,ph:0.24},[vh]);
  addLabel(_('Mast Riser + High-Velocity Vent'),[L.mastX,L.mastTop+2.4,0],{key:'mast',scene:'schem',off:[0,-12]});
  flow('mast',[[L.mastX,L.mainY,0],[L.mastX,L.mastTop+2.6,0]],{type:'vent',r:0.24});

  /* ================= PUMP ROOM — steam-turbine-driven cargo pumps ======= */
  const PZ=L.pumpZ;
  const pd=SCENE.add({name:'pumpdeck',geo:mk('pdeck',()=>geoPumpDeck(13.5,5.8)),
                      pos:[2.0,L.pumpDeckY,PZ],color:C.steelD,group:G});
  const pdr=SCENE.add({name:'pumprail',geo:mk('prail',()=>gRail(13.5,1.05,10)),
                       pos:[2.0,L.pumpDeckY+0.08,PZ-2.9],color:C.steelD,group:G});
  const pld=SCENE.add({name:'pumpladder',geo:mk('lad3',()=>geoLadder(2.85)),
                       pos:[8.6,0,PZ-2.6],color:C.steelD,group:G});

  // main steam line (from the boiler) and exhaust line (to the condenser)
  pipe('p.steam',[[L.boilerX+0.6,10.4,0],[L.boilerX+0.6,10.4,PZ],[7.2,10.4,PZ]],0.34,C.ins,G,1.0);
  pipe('p.exh',[[7.2,3.85,PZ-1.5],[L.condX+2.2,3.85,PZ-1.5]],0.46,hex2rgb('#9aa4b0'),G,0.8);
  const cond=addCut({name:'condenser',pos:[L.condX,3.4,PZ-1.5],color:C.igg,group:G,pick:true},'cond',condenserShell);
  SCENE.add({name:'condtubes',geo:mk('condtubes',geoCondenserTubes),color:C.brass,finish:'steel',parent:cond,show:'cut'});
  [0.9,2.9].forEach((x,k)=>SCENE.add({name:'condsup'+k,geo:mk('sup19',()=>geoSupport(1.9)),pos:[L.condX+x,0,PZ-1.5],color:C.steelD,group:G}));
  pipe('p.cond',[[L.condX+1.9,2.25,PZ-1.5],[L.condX+1.9,0.6,PZ-1.5],[L.boilerX,0.6,PZ-1.5],[L.boilerX,0.6,-2.6]],0.20,C.blue,G,0.7);
  part('condenser',{t:[L.condX+1.5,3.4,PZ-1.5],d:17,th:2.75,ph:0.20},[cond]);
  addLabel(_('Condenser (turbine exhaust steam)'),[L.condX+1.9,5.2,PZ-1.5],{key:'condenser',scene:'schem',small:true,off:[0,-10]});
  addLabel(_('Main Steam Line'),[-16,10.4,PZ],{key:'steam',scene:'schem',small:true,off:[0,-10]});
  part('steam',{t:[-14,8.4,PZ],d:36,th:2.95,ph:0.24},[]);
  flow('steam',[[L.boilerX+0.6,10.4,0],[L.boilerX+0.6,10.4,PZ],[7.2,10.4,PZ]],
       {type:'steam',r:0.20,speed:1.6});
  flow('exh',[[7.2,3.85,PZ-1.5],[L.condX+2.4,3.85,PZ-1.5]],{type:'steam',r:0.26,speed:1.1});

  L.pumpX.forEach((px,ix)=>{
    const id=ix+1;
    const machines=cargoPump('',id,G,[px,0,PZ],L.pumpDeckY+0.08);
    // steam drop line → turbine steam chest
    pipe('p.stm'+id,[[px+0.86,10.4,PZ],[px+0.86,L.pumpDeckY+2.85,PZ]],0.19,C.ins,G,0.35);
    addValve('stm'+id,_('CP-{0} Steam Inlet Valve', id),[px+0.86,8.4,PZ],'y',0.24,G,{type:'globe'});
    // exhaust outlet → exhaust line
    pipe('p.ex'+id,[[px,L.pumpDeckY+1.11,PZ-1.4],[px,L.pumpDeckY+1.11,PZ-1.5]],0.30,hex2rgb('#9aa4b0'),G,0.5);
    // pump discharge → common discharge line
    pipe('p.pd'+id,[[px+PUMP.len,PUMP.y,PZ+PUMP.out],[px+2.1,PUMP.y,PZ+PUMP.out],[px+2.1,2.15,PZ+PUMP.out]],0.28,C.cargo,G,0.4);
    flow('stm'+id,[[px+0.86,10.2,PZ],[px+0.86,L.pumpDeckY+2.8,PZ]],{type:'steam',r:0.13,speed:1.6});
    flow('cargo'+id,[[px+1.3,0.45,PZ+3.6],[px+1.3,0.32,PZ+0.95],[px+0.2,0.32,PZ+0.1],[px+0.2,PUMP.y,PZ+PUMP.out],[px+2.1,PUMP.y,PZ+PUMP.out],[px+2.1,2.15,PZ+PUMP.out]],
         {type:'oil',r:0.18,speed:1.3});
    part('pump'+id,{t:[px+0.4,2.4,PZ],d:9.5,th:-1.05,ph:0.05},machines);
  });
  addLabel(_('Steam Turbine (CP-1)'),[L.pumpX[0],L.pumpDeckY+3.1,PZ],{key:'turbine',scene:'schem',small:true,off:[0,-12]});
  addLabel(_('Cargo Pumps — steam turbine driven'),[L.pumpX[1],1.2,PZ],{key:'pumps',scene:'schem',off:[0,44]});
  part('pumps',{t:[1.0,2.5,PZ],d:13,th:-1.18,ph:0.06},[]);
  part('turbine',{t:[L.pumpX[0]+0.2,4.3,PZ],d:6.2,th:-0.72,ph:0.12},[]);

  // common discharge line → manifold
  pipe('p.disc',[[L.pumpX[0]+2.1,2.15,PZ+PUMP.out],[9.8,2.15,PZ+PUMP.out],[9.8,2.15,L.manZ+1.4],[L.manX,2.15,L.manZ+1.4],[L.manX,1.7,L.manZ+1.0]],
       0.34,C.cargo,G,0.8);
  flow('disc',[[L.pumpX[0]+2.1,2.15,PZ+PUMP.out],[9.8,2.15,PZ+PUMP.out],[9.8,2.15,L.manZ+1.4],[L.manX,2.15,L.manZ+1.4],[L.manX,1.75,L.manZ+1.0]],
       {type:'oil',r:0.22,speed:1.3});
  const man=SCENE.add({name:'manifold',geo:mk('manif',()=>geoManifold(3)),pos:[L.manX,0,L.manZ],
                       color:C.cargo,group:G,pick:true});
  addLabel(_('Cargo Manifold (hose / loading-arm connection)'),[L.manX,2.6,L.manZ],{key:'manifold',scene:'schem',off:[0,-14]});
  part('manifold',{t:[L.manX,1.8,L.manZ],d:18,th:3.14,ph:0.24},[man]);
  flow('shore',[[L.manX,1.55,L.manZ-1.6],[L.manX,1.55,L.manZ-5.5]],{type:'oil',r:0.24,speed:1.4});

  // cargo suction main: from the tanks to the pumps
  const suckZ=PZ+3.6;
  pipe('p.suct',[[L.pumpX[0]+1.1,0.45,suckZ],[33.6,0.45,suckZ]],0.34,C.cargo,G,0.7);
  L.pumpX.forEach((px,k)=>pipe('p.sb'+(k+1),[[px+1.3,0.45,suckZ],[px+1.3,0.32,PZ+0.98],[px+0.95,0.32,PZ+0.68]],0.24,C.cargo,G,0.4));
  pipes('p.su',STATIONS.map(st=>[[st.x,0.45,suckZ],[st.x,0.45,-L.tankZ-L.tankD*0.35]]),0.20,C.cargo,G,0);
  STATIONS.forEach(st=>{
    flow('su'+st.lbl,[[st.x,0.45,-L.tankZ],[st.x,0.45,suckZ],[L.pumpX[0]+1.3,0.45,suckZ]],
         {type:'oil',r:0.16,speed:1.0});
  });
  addLabel(_('Cargo Suction Main'),[24,0.45,suckZ],{key:'cargoline',scene:'schem',small:true,off:[0,-10]});
  part('cargoline',{t:[16,1.2,suckZ],d:46,th:2.95,ph:0.26},[]);

  /* ---- on-deck auxiliaries ---- */
  const rl=SCENE.add({name:'rail1',geo:mk('railL',()=>gRail(88,1.05,24)),pos:[-1,0,10.4],color:C.steelD,group:G});
  const rl2=SCENE.add({name:'rail2',geo:mk('railL',()=>gRail(88,1.05,24)),pos:[-1,0,-16.4],color:C.steelD,group:G});
}
