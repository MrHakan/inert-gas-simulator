// Scene 1: the plant line
import { GB, gBox, gCyl, gRail, toGeometry } from '../engine/geometry.js';
import { addLabel } from '../engine/labels.js';
import { hex2rgb } from '../engine/math.js';
import { SCENE } from '../engine/scene.js';
import { _ } from '../i18n.js';
import { geoAnalyser, geoBoiler, geoFanBase, geoFanCase, geoFanImp, geoFanMotor, geoFunnel, geoGauge, geoLadder, geoPVBreaker, geoPVValve, geoScrubberBody, geoScrubberNoz, geoSealBody, geoSealInternals, geoSealWater, geoSupport, geoTankGlass, geoTankShell, geoTankStruct, geoVentHead } from './equipment.js';
import { geoIGG, geoIGGFlame } from './igg.js';
import { L, STATIONS, addValve, flow, part, pipe } from './layout.js';
import { C, mk } from './palette.js';
import { geoCargoPump, geoCondenser, geoManifold, geoPumpDeck, geoPumpShaft, geoTurbRotor, geoTurbine } from './pumps.js';

export function buildSchematic(){
  const G='schem';

  /* ---- ground platform ---- */
  const fl=SCENE.add({name:'floor',geo:toGeometry(gBox(92,0.32,30,-3,-0.16,-3)),
                      color:hex2rgb('#4f5654'),finish:'matt',group:G});

  /* ================= BOILER + FUNNEL ================= */
  const bo=SCENE.add({name:'boiler',geo:mk('boiler',geoBoiler),pos:[L.boilerX,0,0],color:C.steelD,group:G,pick:true});
  const fu=SCENE.add({name:'funnel',geo:mk('funnel',geoFunnel),pos:[L.boilerX,8.8,0],color:C.dark,group:G,pick:true});
  const fb=SCENE.add({name:'funnelband',geo:mk('fband',()=>{const g=new GB();g.add(gCyl(1.80,1.80,1.1,24));return g.build();}),
                      pos:[L.boilerX,11.6,0],color:C.red,group:G});
  part('boiler',{t:[L.boilerX,6,0],d:22,th:-0.75,ph:0.28},[bo,fu]);
  addLabel(_('Boiler / Flue Gas Source'),[L.boilerX,10.2,0],{key:'boiler',scene:'schem',off:[0,-16]});

  /* ---- Flue gas line: uptake → scrubber ---- */
  pipe('p.flue',[[L.boilerX,7.6,0],[-34.5,7.6,0],[-34.5,2.1,0],[-31.6,2.1,0]],0.60,C.rust,G);
  addValve('uptake',_('Flue Gas Isolating Valve'),[-37.2,7.6,0],[0,0,0],0.62,G);
  part('uptake',{t:[-36.5,6.4,0],d:12,th:-0.5,ph:0.24},[]);
  addLabel(_('Flue Gas Isolating Valve'),[-37.2,9.9,0],{key:'uptake',scene:'schem',small:true,off:[0,-10]});
  flow('flue',[[L.boilerX,7.6,0],[-34.5,7.6,0],[-34.5,2.1,0],[-31.6,2.1,0]],{type:'flue',r:0.30});

  /* ================= SCRUBBER TOWER ================= */
  const sc=SCENE.add({name:'scrub',geo:mk('scrub',geoScrubberBody),pos:[L.scrubX,0,0],color:C.scrub,group:G,pick:true,finish:'vessel'});
  const sn=SCENE.add({name:'scrubnoz',geo:mk('scrubnoz',geoScrubberNoz),pos:[L.scrubX,0,0],color:C.scrubD,finish:'stainless',group:G});
  const sl=SCENE.add({name:'scrubladder',geo:mk('lad9',()=>geoLadder(8.6)),pos:[L.scrubX,0.7,-2.05],color:C.steelD,group:G});
  const sw=SCENE.add({name:'scrubwater',geo:mk('scrubw',()=>{const g=new GB();g.add(gCyl(1.72,1.72,1,22));return g.build();}),
                      pos:[L.scrubX,0.85,0],scl:[1,1.15,1],color:C.water,alpha:0.55,finish:'water',group:G});
  part('scrubber',{t:[L.scrubX,5.2,0],d:20,th:-0.55,ph:0.20},[sc,sn]);
  addLabel(_('Scrubber Tower'),[L.scrubX,10.6,0],{key:'scrubber',scene:'schem',off:[0,-14]});
  addLabel(_('Sea water spray'),[L.scrubX-2.6,6.9,0],{key:'scrubber',scene:'schem',small:true,off:[-72,0]});

  /* ================= INERT GAS GENERATOR (IGG) — alternative source ================= */
  const IGX=-26.5, IGZ=7.4;
  const ig=SCENE.add({name:'igg',geo:mk('igg',geoIGG),pos:[IGX,0,IGZ],color:hex2rgb('#6b7a8c'),group:G,pick:true,finish:'shell'});
  const igf=SCENE.add({name:'iggflame',geo:mk('iggfl',geoIGGFlame),pos:[IGX-2.35,1.55,IGZ],color:hex2rgb('#ff9a3c'),finish:'flame',group:G});
  pipe('p.igg',[[IGX+1.45,3.55,IGZ],[IGX+1.45,6.0,IGZ],[-17.2,6.0,IGZ],[-17.2,6.0,0.35]],0.36,C.pipe,G,0.7);
  addValve('igg',_('IGG Outlet Valve'),[-17.2,6.0,4.2],[0,0,0],0.36,G);
  flow('igg',[[IGX+1.45,3.55,IGZ],[IGX+1.45,6.0,IGZ],[-17.2,6.0,IGZ],[-17.2,6.0,0.35]],{type:'ig',r:0.20});
  pipe('p.iggsw',[[IGX+1.9,0.6,IGZ+0.9],[IGX+1.9,-0.15,IGZ+0.9]],0.16,C.blue,G,0.2);
  part('igg',{t:[IGX,2.2,IGZ],d:15,th:-0.25,ph:0.22},[ig]);
  addLabel(_('Inert Gas Generator (IGG) — alternative source'),[IGX,4.4,IGZ],{key:'igg',scene:'schem',off:[0,-12]});
  addLabel(_('IGG outlet valve'),[-17.2,8.0,4.2],{key:'igg',scene:'schem',small:true,off:[0,-8]});

  /* ---- Scrubber → blowers ---- */
  pipe('p.s2f',[[-25.9,8.55,0],[-23.3,8.55,0],[-23.3,2.4,0],[-21.9,2.4,0]],0.52,C.pipe,G);
  pipe('p.f1s',[[-21.9,2.4,0],[-21.9,2.4,-L.fanZ],[-20.3,2.4,-L.fanZ]],0.44,C.pipe,G,0.6);
  pipe('p.f2s',[[-21.9,2.4,0],[-21.9,2.4, L.fanZ],[-20.3,2.4, L.fanZ]],0.44,C.pipe,G,0.6);
  flow('s2f',[[-25.9,8.55,0],[-23.3,8.55,0],[-23.3,2.4,0],[-21.9,2.4,-L.fanZ],[-20.3,2.4,-L.fanZ]],{type:'ig',r:0.24});
  flow('s2f2',[[-23.3,3.4,0],[-21.9,2.4,L.fanZ],[-20.3,2.4,L.fanZ]],{type:'ig',r:0.24});

  /* ================= INERT GAS BLOWERS ================= */
  [-1,1].forEach((s,ix)=>{
    const z=s*L.fanZ, id=ix+1;
    const cs=SCENE.add({name:'fan'+id,geo:mk('fancase',geoFanCase),pos:[L.fanX,2.4,z],color:C.green,group:G,pick:true});
    const mo=SCENE.add({name:'fanm'+id,geo:mk('fanmot',geoFanMotor),pos:[L.fanX,2.4,z],color:C.greenD,group:G});
    const ba=SCENE.add({name:'fanb'+id,geo:mk('fanbase',geoFanBase),pos:[L.fanX,2.4,z],color:C.dark,group:G});
    const im=SCENE.add({name:'fani'+id,geo:mk('fanimp',geoFanImp),pos:[L.fanX,2.4,z],color:C.steelL,finish:'steel',group:G});
    pipe('p.fd'+id,[[L.fanX+0.62,4.85,z],[L.fanX+0.62,6.0,z],[L.fanX+0.62,6.0,0],[-16.3,6.0,0]],0.42,C.pipe,G,0.55);
    part('fan'+id,{t:[L.fanX+0.4,2.6,z],d:11,th:-0.9,ph:0.24},[cs,mo]);
  });
  addLabel(_('Inert Gas Blower No.1'),[L.fanX,2.4,-L.fanZ-1.6],{key:'fan1',scene:'schem',off:[0,-46]});
  addLabel(_('Inert Gas Blower No.2'),[L.fanX,2.4, L.fanZ+1.6],{key:'fan2',scene:'schem',off:[0,-46]});
  flow('f2r',[[L.fanX+0.62,4.85,-L.fanZ],[L.fanX+0.62,6.0,-L.fanZ],[L.fanX+0.62,6.0,0],[-14.6,6.0,0]],{type:'ig',r:0.22});
  flow('f2r2',[[L.fanX+0.62,4.85, L.fanZ],[L.fanX+0.62,6.0, L.fanZ],[L.fanX+0.62,6.0,0],[-14.6,6.0,0]],{type:'ig',r:0.22});

  /* ================= GAS REGULATING VALVE + VENT ================= */
  pipe('p.r2s',[[-16.3,6.0,0],[-11.2,6.0,0],[-11.2,4.9,0],[L.sealX,4.9,0]],0.42,C.pipe,G,0.6);
  addValve('reg',_('Gas Regulating Valve (automatic)'),[-15.0,6.0,0],[0,0,0],0.46,G);
  part('reg',{t:[-15,5.4,0],d:9,th:-0.5,ph:0.22},[]);
  addLabel(_('Gas Regulating Valve'),[-15.0,8.0,0],{key:'reg',scene:'schem',small:true,off:[0,-8]});
  pipe('p.vent',[[-13.0,6.0,0],[-13.0,9.6,0]],0.30,C.pipe,G,0.4);
  addValve('vent',_('Atmospheric Vent Valve'),[-13.0,8.2,0],[Math.PI/2,0,0],0.34,G);
  addLabel(_('Vent to Atmosphere'),[-13.0,10.2,0],{key:'vent',scene:'schem',small:true,off:[0,-10]});
  flow('vent',[[-13.0,6.0,0],[-13.0,10.4,0]],{type:'ig',r:0.20});
  flow('r2s',[[-16.3,6.0,0],[-11.2,6.0,0],[-11.2,4.9,0],[L.sealX,4.9,0]],{type:'ig',r:0.22});

  /* ================= DECK WATER SEAL ================= */
  const dsb=SCENE.add({name:'seal',geo:mk('seal',geoSealBody),pos:[L.sealX,0,0],color:C.yellow,group:G,pick:true,finish:'vessel'});
  const dsi=SCENE.add({name:'sealin',geo:mk('sealint',geoSealInternals),pos:[L.sealX,0,0],color:C.yellowD,group:G});
  const dsw=SCENE.add({name:'sealwater',geo:mk('sealw',geoSealWater),pos:[L.sealX,0.5,0],scl:[1,1.5,1],
                       color:C.waterL,alpha:0.62,finish:'water',group:G});
  flow('sealpath',[[L.sealX,4.9,0],[L.sealX,1.15,0],[L.sealX+0.62,0.95,0],[L.sealX+0.72,2.9,0],[L.sealX+0.72,4.4,0]],
       {type:'ig',r:0.16,speed:0.75});
  part('seal',{t:[L.sealX,2.4,0],d:12,th:-0.6,ph:0.20},[dsb]);
  addLabel(_('Deck Water Seal'),[L.sealX,4.9,0],{key:'seal',scene:'schem',off:[0,-14]});

  /* ---- Water seal outlet → non-return → deck isolating valve ---- */
  pipe('p.s2m',[[L.sealX+0.72,4.3,0],[L.sealX+0.72,L.mainY,0],[L.mainX0+0.4,L.mainY,0]],0.42,C.pipe,G,0.7);
  addValve('nonret',_('Deck Non-Return Valve'),[-7.4,L.mainY,0],[0,0,0],0.46,G);
  addValve('deckiso',_('Deck Isolating Valve'),[-4.9,L.mainY,0],[0,0,0],0.46,G);
  part('nonret',{t:[-7.4,6.6,0],d:9,th:-0.5,ph:0.22},[]);
  part('deckiso',{t:[-4.9,6.6,0],d:9,th:-0.5,ph:0.22},[]);
  addLabel(_('Non-Return Valve'),[-7.4,9.0,0],{key:'nonret',scene:'schem',small:true,off:[-30,-8]});
  addLabel(_('Deck Isolating Valve'),[-4.9,9.0,0],{key:'deckiso',scene:'schem',small:true,off:[42,-8]});
  flow('s2m',[[L.sealX+0.72,4.3,0],[L.sealX+0.72,L.mainY,0],[-4.0,L.mainY,0]],{type:'ig',r:0.22});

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
  pipe('p.pvb',[[L.pvbX,L.mainY,0],[L.pvbX,L.mainY,L.pvbZ],[L.pvbX,1.75,L.pvbZ]],0.32,C.pipe,G,0.6);
  const pvb=SCENE.add({name:'pvbreaker',geo:mk('pvb',geoPVBreaker),pos:[L.pvbX,1.7,L.pvbZ],color:C.steelL,group:G,pick:true,finish:'vessel'});
  const pvs=SCENE.add({name:'pvbsup',geo:mk('sup17',()=>geoSupport(1.7)),pos:[L.pvbX,0,L.pvbZ],color:C.steelD,group:G});
  const pvw=SCENE.add({name:'pvbwater',geo:mk('pvbw',()=>{const g=new GB();g.add(gCyl(0.70,0.70,1,18));return g.build();}),
                       pos:[L.pvbX,1.95,L.pvbZ],scl:[1,0.85,1],color:C.waterL,alpha:0.6,finish:'water',group:G});
  part('pvbreaker',{t:[L.pvbX,2.4,L.pvbZ],d:11,th:-0.2,ph:0.20},[pvb]);
  addLabel(_('P/V Breaker (Pressure/Vacuum Breaker)'),[L.pvbX,4.9,L.pvbZ],{key:'pvbreaker',scene:'schem',off:[0,-14]});

  /* ================= INSTRUMENTS ================= */
  const an=SCENE.add({name:'analyser',geo:mk('anal',geoAnalyser),pos:[-3.2,0,3.4],color:C.white,group:G,pick:true});
  pipe('p.sample',[[-3.2,0.9,3.4],[-3.2,L.mainY-0.4,3.4],[-3.2,L.mainY-0.4,0.3]],0.09,C.steelL,G,0.4);
  part('o2',{t:[-3.2,1.5,3.4],d:6.5,th:-0.55,ph:0.16},[an]);
  addLabel(_('O₂ Analyser (continuous measurement + recording)'),[-3.2,1.2,3.4],{key:'o2',scene:'schem',off:[0,-30]});
  const pg=SCENE.add({name:'presgauge',geo:mk('gau',geoGauge),pos:[0.6,L.mainY+0.75,0],color:C.white,group:G,pick:true});
  addLabel(_('Pressure Gauge / Transmitter'),[0.6,L.mainY+1.1,0],{key:'press',scene:'schem',small:true,off:[0,-12]});
  part('press',{t:[0.6,7.2,0],d:8,th:-0.3,ph:0.20},[pg]);

  /* ================= CARGO TANKS — 6 pairs + 1 slop pair ================= */
  const cargoShell=()=>geoTankShell(L.tankW,L.tankH,L.tankD);
  const cargoStruct=()=>geoTankStruct(L.tankW,L.tankH,L.tankD);
  const cargoGlass=()=>geoTankGlass(L.tankW-0.2,L.tankH-0.2,L.tankD-0.2);
  const cargoOil=()=>geoTankGlass(L.tankW-0.26,1,L.tankD-0.26);
  const slopShell=()=>geoTankShell(L.slopW,L.tankH,L.tankD);
  const slopStruct=()=>geoTankStruct(L.slopW,L.tankH,L.tankD);
  const slopGlass=()=>geoTankGlass(L.slopW-0.2,L.tankH-0.2,L.tankD-0.2);
  const slopOil=()=>geoTankGlass(L.slopW-0.26,1,L.tankD-0.26);

  STATIONS.forEach(st=>{
    const W=st.slop?L.slopW:L.tankW;
    // deck main → P/S branch tees
    pipe('p.brT'+st.lbl,[[st.x,L.mainY,-L.tankZ],[st.x,L.mainY,L.tankZ]],0.26,C.pipe,G,0);
    [['P',-1,st.p],['S',1,st.s]].forEach(([side,sg,idx])=>{
      const z=sg*L.tankZ, tk=idx+1;
      const shellCol = st.slop?hex2rgb('#7a5a3c'):C.maroon;
      const sh=SCENE.add({name:'tk'+tk,geo:mk(st.slop?'slSh':'cgSh',st.slop?slopShell:cargoShell),
                          pos:[st.x,0,z],color:shellCol,group:G,pick:true});
      const stn=SCENE.add({name:'tks'+tk,geo:mk(st.slop?'slSt':'cgSt',st.slop?slopStruct:cargoStruct),
                           pos:[st.x,0,z],color:C.steelD,group:G});
      const gs=SCENE.add({name:'tkg'+tk,geo:mk(st.slop?'slGl':'cgGl',st.slop?slopGlass:cargoGlass),
                          pos:[st.x,0.1,z],color:C.gasAir,alpha:0.20,finish:'gas',group:G});
      const oil=SCENE.add({name:'tko'+tk,geo:mk(st.slop?'slOi':'cgOi',st.slop?slopOil:cargoOil),
                           pos:[st.x,0.12,z],scl:[1,0.001,1],color:hex2rgb('#2a1d12'),finish:'oil',group:G});
      // branch drop pipe + valve
      pipe('p.br'+tk,[[st.x,L.mainY,z],[st.x,L.tankH+0.15,z]],0.22,C.pipe,G,0.35);
      addValve('tk'+tk, _('{0}{1} Branch Valve', st.lbl, side),[st.x,L.mainY,sg*1.28],[0,0,0],0.26,G,idx);
      flow('br'+tk,[[st.x,L.mainY-0.2,z],[st.x,L.tankH+0.3,z]],{type:'ig',r:0.14});
      // in-tank mixing
      const hw=W*0.34, hd=L.tankD*0.32;
      flow('mix'+tk,[[st.x,L.tankH-0.5,z],[st.x-hw,L.tankH*0.55,z-hd],[st.x+hw,L.tankH*0.32,z+hd],
                     [st.x-hw*0.8,L.tankH*0.72,z+hd*0.8],[st.x+hw*0.9,L.tankH*0.48,z-hd*0.9],[st.x,L.tankH-0.6,z]],
           {type:'tank',r:0.14,speed:0.35});
      // P/V valve
      const pvz=sg*(L.tankZ+L.tankD*0.42);
      const pv=SCENE.add({name:'pv'+tk,geo:mk('pvv',geoPVValve),pos:[st.x+W*0.28,L.tankH,pvz],
                          scl:[0.8,0.8,0.8],color:C.steelL,finish:'steel',group:G,pick:true});
      flow('pv'+tk,[[st.x+W*0.28,L.tankH+1.3,pvz],[st.x+W*0.28,L.tankH+2.9,pvz]],{type:'vent',r:0.16});
      addLabel(st.lbl+side,[st.x,L.tankH,z],{key:'tank'+(st.slop?'S':''),scene:'schem',small:true,off:[0,-13]});
      part('tank'+tk,{t:[st.x,2.8,z],d:16,th:-0.55,ph:0.26},[sh]);
    });
    part('st'+st.lbl,{t:[st.x,2.8,0],d:22,th:-0.55,ph:0.28},[]);
  });
  addLabel(_('CARGO TANKS — 6 pairs (P/S)'),[19.9,L.tankH+2.6,0],{key:'tank',scene:'schem',off:[0,0]});
  addLabel(_('SLOP TANKS'),[3.8,L.tankH+2.0,0],{key:'tankS',scene:'schem',small:true,off:[0,0]});
  part('tanks',{t:[17.6,3.2,0],d:52,th:-0.55,ph:0.30},[]);
  part('slop',{t:[3.8,2.8,0],d:18,th:-0.6,ph:0.26},[]);

  /* ================= MAST RISER ================= */
  pipe('p.mast',[[L.mastX,L.mainY,0],[L.mastX,L.mastTop,0]],0.36,C.pipe,G,0.5);
  addValve('mast',_('Mast Riser Isolating Valve'),[L.mastX,9.3,0],[Math.PI/2,0,0],0.40,G);
  const vh=SCENE.add({name:'venthead',geo:mk('vhead',geoVentHead),pos:[L.mastX,L.mastTop,0],color:C.steelL,finish:'steel',group:G,pick:true});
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
  const cond=SCENE.add({name:'condenser',geo:mk('cond',geoCondenser),pos:[L.condX,3.4,PZ-1.5],
                        color:C.steelL,finish:'steel',group:G,pick:true});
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
    const tu=SCENE.add({name:'turb'+id,geo:mk('turb',geoTurbine),pos:[px,L.pumpDeckY+0.08,PZ],
                        color:hex2rgb('#5d6b7d'),group:G,pick:true});
    const ro=SCENE.add({name:'turbr'+id,geo:mk('turbr',geoTurbRotor),pos:[px,L.pumpDeckY+0.08,PZ],
                        color:C.steelL,finish:'stainless',group:G});
    const pu=SCENE.add({name:'pump'+id,geo:mk('cpump',geoCargoPump),pos:[px,0,PZ],
                        color:hex2rgb('#2f6f86'),group:G,pick:true});
    const shf=SCENE.add({name:'pshaft'+id,geo:mk('psh',()=>geoPumpShaft(1.42)),pos:[px,1.50,PZ],
                         color:C.steelL,finish:'stainless',group:G});
    // steam drop line → turbine steam chest
    pipe('p.stm'+id,[[px+0.86,10.4,PZ],[px+0.86,L.pumpDeckY+2.85,PZ]],0.19,C.ins,G,0.35);
    addValve('stm'+id,_('CP-{0} Steam Inlet Valve', id),[px+0.86,8.4,PZ],[Math.PI/2,0,0],0.24,G);
    // exhaust outlet → exhaust line
    pipe('p.ex'+id,[[px,L.pumpDeckY+1.03,PZ-1.42],[px,L.pumpDeckY+1.03,PZ-1.5],[px,3.85,PZ-1.5]],0.30,hex2rgb('#9aa4b0'),G,0.5);
    // pump discharge → common discharge line
    pipe('p.pd'+id,[[px+1.72,0.62,PZ],[px+2.1,0.62,PZ],[px+2.1,2.15,PZ]],0.28,hex2rgb('#3d6f52'),G,0.4);
    flow('stm'+id,[[px+0.86,10.2,PZ],[px+0.86,L.pumpDeckY+2.8,PZ]],{type:'steam',r:0.13,speed:1.6});
    flow('cargo'+id,[[px,0.1,PZ],[px,0.62,PZ],[px+2.1,0.62,PZ],[px+2.1,2.15,PZ]],
         {type:'oil',r:0.18,speed:1.3});
    part('pump'+id,{t:[px+0.4,2.0,PZ],d:12,th:3.10,ph:0.20},[tu,pu]);
  });
  addLabel(_('Steam Turbine (CP-1)'),[L.pumpX[0],L.pumpDeckY+3.1,PZ],{key:'turbine',scene:'schem',small:true,off:[0,-12]});
  addLabel(_('Cargo Pumps — steam turbine driven'),[L.pumpX[1],1.2,PZ],{key:'pumps',scene:'schem',off:[0,44]});
  part('pumps',{t:[2.0,2.4,PZ],d:27,th:3.14,ph:0.20},[]);
  part('turbine',{t:[L.pumpX[0]+0.6,4.4,PZ],d:8.5,th:-0.42,ph:0.10},[]);

  // common discharge line → manifold
  pipe('p.disc',[[L.pumpX[0]+2.1,2.15,PZ],[9.8,2.15,PZ],[9.8,2.15,L.manZ+1.4],[L.manX,2.15,L.manZ+1.4],[L.manX,1.7,L.manZ+1.0]],
       0.34,hex2rgb('#3d6f52'),G,0.8);
  flow('disc',[[L.pumpX[0]+2.1,2.15,PZ],[9.8,2.15,PZ],[9.8,2.15,L.manZ+1.4],[L.manX,2.15,L.manZ+1.4],[L.manX,1.75,L.manZ+1.0]],
       {type:'oil',r:0.22,speed:1.3});
  const man=SCENE.add({name:'manifold',geo:mk('manif',()=>geoManifold(3)),pos:[L.manX,0,L.manZ],
                       color:hex2rgb('#3d6f52'),group:G,pick:true});
  addLabel(_('Cargo Manifold (hose / loading-arm connection)'),[L.manX,2.6,L.manZ],{key:'manifold',scene:'schem',off:[0,-14]});
  part('manifold',{t:[L.manX,1.8,L.manZ],d:18,th:3.14,ph:0.24},[man]);
  flow('shore',[[L.manX,1.55,L.manZ-1.6],[L.manX,1.55,L.manZ-5.5]],{type:'oil',r:0.24,speed:1.4});

  // cargo suction main: from the tanks to the pumps
  const suckZ=PZ+3.6;
  pipe('p.suct',[[L.pumpX[0]-0.9,0.45,PZ],[L.pumpX[0]-0.9,0.45,suckZ],[33.6,0.45,suckZ]],0.34,hex2rgb('#3d6f52'),G,0.7);
  STATIONS.forEach(st=>{
    pipe('p.su'+st.lbl,[[st.x,0.45,suckZ],[st.x,0.45,-L.tankZ-L.tankD*0.35]],0.20,hex2rgb('#3d6f52'),G,0.3);
    flow('su'+st.lbl,[[st.x,0.45,-L.tankZ],[st.x,0.45,suckZ],[L.pumpX[0]-0.9,0.45,suckZ],[L.pumpX[0]-0.9,0.45,PZ]],
         {type:'oil',r:0.16,speed:1.0});
  });
  addLabel(_('Cargo Suction Main'),[24,0.45,suckZ],{key:'cargoline',scene:'schem',small:true,off:[0,-10]});
  part('cargoline',{t:[16,1.2,suckZ],d:46,th:2.95,ph:0.26},[]);

  /* ---- on-deck auxiliaries ---- */
  const rl=SCENE.add({name:'rail1',geo:mk('railL',()=>gRail(88,1.05,24)),pos:[-1,0,10.4],color:C.steelD,group:G});
  const rl2=SCENE.add({name:'rail2',geo:mk('railL',()=>gRail(88,1.05,24)),pos:[-1,0,-16.4],color:C.steelD,group:G});
}
