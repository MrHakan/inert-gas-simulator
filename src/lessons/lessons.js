// Lesson structure and logic, shared by every language. Texts: src/text/<lang>/lessons.js
// Step: cam camera, dur seconds, until goal, act what happens, manual waits for the trainee, choices index of the correct option
import { _ } from '../i18n.js';
import { PLANT, SET } from '../plant/index.js';
import { V, Vt, baseState, online, rig } from '../sim/commands.js';
import { SIM } from '../sim/sim.js';
import { ctlPreset } from '../ui/controls.js';
import { openPermit } from '../ui/permit.js';
import { UIST } from '../ui/state.js';

export default [
{id:'m1', icon:'📘', lessons:[
  {id:'l1', kind:'doc', scene:'schem', cam:'main', icon:'🔥'},

  {id:'l2', kind:'flam', scene:'schem', cam:'main', icon:'📈'},

  {id:'l3', kind:'doc', scene:'schem', cam:'boiler', icon:'🏭'},

  {id:'l4', kind:'doc', scene:'ship', cam:'ship', icon:'⚖️'}]},

{id:'m2', icon:'🔧', lessons:[
  {id:'l5', kind:'tour', scene:'schem', cam:'main', icon:'🧭',
   steps:[
    {cam:'boiler', act:()=>{ SIM.eq.uptake=1; V('uptake',1); }, dur:7},
    {cam:'scrubber', act:()=>{ SIM.eq.scrubPump=true; SIM.steamDump=0.9; }, dur:8},
    {cam:'fan1', act:()=>{ SIM.eq.fan1=true; SIM.eq.reg=0.7; V('reg',0.7); SIM.eq.vent=1; V('vent',1); }, dur:8},
    {cam:'reg', dur:7},
    {cam:'seal', act:()=>{ SIM.eq.sealPump=true; }, dur:9},
    {cam:'deckiso', act:()=>{ SIM.eq.vent=0; V('vent',0); SIM.eq.nonret=1; V('nonret',1); SIM.eq.deckiso=1; V('deckiso',1); }, dur:8},
    {cam:'main', act:()=>{ SIM.eq.mast=1; V('mast',1); }, dur:8},
    {cam:'pvbreaker', dur:8},
    {cam:'tank1', act:()=>{ Vt('cargo',1); SIM.op='inert'; }, dur:9},
    {cam:'mast', dur:8}]},

  {id:'l6', kind:'part', part:'scrubber', scene:'schem', cam:'scrubber', icon:'💧'},

  {id:'l7', kind:'part', part:'fan1', scene:'schem', cam:'fan1', icon:'🌀'},

  {id:'l8', kind:'part', part:'seal', scene:'schem', cam:'seal', icon:'🛡️'},

  {id:'l9', kind:'part', part:'pvbreaker', scene:'schem', cam:'pvbreaker', icon:'⚙️'},

  {id:'l10', kind:'part', part:'o2', scene:'schem', cam:'o2', icon:'📟'}]},

{id:'m3', icon:'▶️', lessons:[
  {id:'l11', kind:'proc', scene:'schem', cam:'main', icon:'✅',
   steps:[
    {cam:'o2', manual:true, act:()=>{ SIM.event(_('CHECK'),_('Alarm and automatic shutdown tests completed'),'i'); }},
    {cam:'o2', manual:true, act:()=>{ SIM.an.on=true; SIM.an.warm=1; SIM.an.cal=true; SIM.faults.o2Sensor=false; SIM.event(_('CHECK'),_('O₂ analyser calibrated (zero + span 20.9%)'),'i'); }},
    {cam:'scrubber', manual:true, act:()=>{ SIM.eq.scrubPump=true; SIM.event(_('CHECK'),_('Scrubber sea water circuit in service'),'i'); }},
    {cam:'seal', manual:true, act:()=>{ SIM.eq.sealPump=true; SIM.eq.sealW=100; SIM.event(_('CHECK'),_('Deck water seal level normal'),'i'); }},
    {cam:'pvbreaker', manual:true, act:()=>{ SIM.eq.pvbW=95; SIM.faults.pvbLow=false; SIM.event(_('CHECK'),_('P/V breaker liquid level topped up'),'i'); }},
    {cam:'deckiso', manual:true, act:()=>{ V('deckiso',0); V('vent',1); Vt('all',0); SIM.event(_('CHECK'),_('Initial valve line-up set'),'i'); }},
    {cam:'boiler', manual:true, act:()=>{ SIM.steamDump=0.9; SIM.faults.boilerLow=false; SIM.event(_('CHECK'),_('Boiler load 85% — flue gas O₂ acceptable'),'i'); }},
    {cam:'main', dur:5, act:()=>{ SIM.event(_('STATUS'),_('IGS ready to be started'),'i'); }}]},

  {id:'l11b', kind:'proc', scene:'schem', cam:'main', icon:'🔒',
   steps:[
    {cam:'main', manual:true, act:()=>{ ctlPreset('reset'); SIM.event(_('LESSON'),_('Cold start — interlocks active, carry out the steps from the CONTROL tab'),'i'); }},
    {cam:'fan1', manual:true},
    {cam:'scrubber', until:s=>s.eq.scrubPump&&s.eq.scrubW>=SET.scrubLo},
    {cam:'seal', until:s=>s.eq.sealPump&&s.eq.sealW>=SET.sealLo},
    {cam:'o2', until:s=>s.o2Valid},
    {cam:'uptake', until:s=>s.eq.uptake>0.5&&s.eq.vent>0.5&&s.eq.deckiso<0.1},
    {cam:'fan1', until:s=>(s.eq.fan1||s.eq.fan2)&&s.flow>500},
    {cam:'o2', until:s=>s.o2Sup<=SET.o2Deliver&&s.o2Valid},
    {cam:'deckiso', until:s=>s.eq.mast>0.5&&s.eq.deckiso>0.5&&s.eq.vent<0.1},
    {cam:'tanks', act:()=>{ SIM.op='inert'; }, until:s=>s.openTanks().length>=6&&s.press>SET.pressLo},
    {cam:'main', dur:10}]},

  {id:'l12', kind:'proc', scene:'schem', cam:'boiler', icon:'🚀',
   steps:[
    {cam:'scrubber', manual:true, act:()=>{ SIM.eq.scrubPump=true; SIM.op='startup'; }},
    {cam:'seal', manual:true, act:()=>{ SIM.eq.sealPump=true; }},
    {cam:'uptake', manual:true, act:()=>{ V('uptake',1); SIM.steamDump=0.9; }},
    {cam:'reg', manual:true, act:()=>{ V('vent',1); V('deckiso',0); }},
    {cam:'fan1', manual:true, act:()=>{ SIM.eq.fan1=true; V('reg',0.6); }},
    {cam:'o2', until:s=>s.o2Sup<=SET.o2Deliver&&s.igTemp<SET.tempHi, dur:40, act:()=>{ SIM.event(_('STATUS'),_('Verifying gas quality — waiting for O₂ ≤ 5%'),'i'); }},
    {cam:'scrubber', dur:6},
    {cam:'mast', manual:true, act:()=>{ V('mast',1); }, warn:true},
    {cam:'deckiso', manual:true, act:()=>{ V('nonret',1); V('deckiso',1); V('vent',0); }},
    {cam:'tank1', manual:true, act:()=>{ Vt('cargo',1); SIM.op='inert'; }},
    {cam:'main', act:()=>{ V('reg',0.85); }, until:s=>s.press>SET.pressLo, dur:30},
    {cam:'main', dur:12, act:()=>{ SIM.event(_('STATUS'),_('IGS in normal operation — inerting in progress'),'i'); }}]},

  {id:'l13', kind:'proc', scene:'schem', cam:'deckiso', icon:'⏹️',
   steps:[
    {cam:'tank1', manual:true, act:()=>{ Vt('all',0); }},
    {cam:'deckiso', manual:true, act:()=>{ V('deckiso',0); V('mast',0); }},
    {cam:'reg', manual:true, act:()=>{ V('vent',1); }},
    {cam:'uptake', manual:true, act:()=>{ V('uptake',0); }},
    {cam:'fan1', dur:10, act:()=>{ SIM.fanAir=true; SIM.event(_('STATUS'),_('System being purged with fresh air'),'i'); }},
    {cam:'fan1', manual:true, act:()=>{ SIM.eq.fan1=false; SIM.eq.fan2=false; SIM.fanAir=false; V('reg',0); }},
    {cam:'seal', manual:true, act:()=>{ SIM.eq.scrubPump=false; SIM.eq.sealPump=true; SIM.op='idle'; SIM.event(_('STATUS'),_('IGS stopped — deck water seal supply left in service'),'i'); }, warn:true}]},

  {id:'l13b', kind:'sim', scene:'schem', cam:'igg', icon:'🔥',
   steps:[
    {cam:'igg', dur:9, act:()=>{ rig({fans:0,uptake:0,deck:0,tanks:'all',mast:0,press:90,dump:0,
                    tankState:{o2:5.5,hc:3,level:0.10,mode:'dilution'}}); SIM.boiler=0.05; SIM.op='top';
               SIM.event('ALARM',_('Deck pressure low — boiler shut down, a topping-up source is needed'),'w'); }},
    {cam:'igg', manual:true, act:()=>{ SIM.eq.scrubPump=true; SIM.eq.sealPump=true; SIM.igg.fuel=true; SIM.iggStart(); V('vent',1); V('reg',0.6); V('nonret',1); }},
    {cam:'igg', until:s=>s.igg.state==='run', dur:40},
    {cam:'o2', act:()=>{ V('igg',1); }, until:s=>s.o2Sup<=SET.o2Deliver&&s.igg.load>0.8, dur:40},
    {cam:'main', manual:true, act:()=>{ V('vent',0); V('deckiso',1); SIM.regAuto=true; SIM.regCmd=0.6; SIM.pressSP=600; }},
    {cam:'main', until:s=>s.press>400, dur:45},
    {choices:0, cam:'fan1'},
    {cam:'igg', warn:true, act:()=>{ SIM.faults.iggFlame=true; }, until:s=>s.igg.state==='trip', dur:20},
    {cam:'igg', manual:true, act:()=>{ SIM.faults.iggFlame=false; V('deckiso',0); V('vent',1); SIM.iggStart(); }},
    {cam:'main', until:s=>s.igg.state==='run'&&s.o2Sup<=SET.o2Deliver, dur:45},
    {cam:'main', dur:12, act:()=>{ V('vent',0); V('deckiso',1); }}]}]},

{id:'m4', icon:'🛢️', lessons:[
  {id:'l14', kind:'sim', scene:'schem', cam:'tank1', icon:'🧪',
   steps:[
    {cam:'tank1', dur:5, act:()=>{ baseState(); SIM.tanks.forEach(t=>{t.o2=20.9;t.hc=0;t.level=0;}); }},
    {cam:'fan1', dur:5, act:()=>{ SIM.eq.scrubPump=true; SIM.eq.sealPump=true; SIM.eq.fan1=true; SIM.eq.fan2=true;
               V('uptake',1); V('reg',0.9); V('nonret',1); V('deckiso',1); V('mast',1); SIM.steamDump=0.95; online(); }},
    {cam:'tank1', act:()=>{ SIM.tanks.forEach(t=>{t.mode='dilution';t.o2=20.9;t.inj=0;}); Vt('all',0); Vt('1P',1); SIM.op='inert'; }, until:s=>s.active().o2<8, dur:70},
    {cam:'tank1', dur:8},
    {cam:'tank1', act:()=>{ SIM.tanks.forEach(t=>{t.mode='displacement';t.o2=20.9;t.inj=0;}); }, until:s=>s.active().o2<8, dur:70},
    {cam:'main', dur:10}]},

  {id:'l15', kind:'sim', scene:'ship', cam:'manifold', icon:'⬇️',
   steps:[
    {cam:'manifold', dur:6, act:()=>{ baseState(); SIM.tanks.forEach(t=>{t.o2=4.2;t.hc=1.0;t.level=0.04;}); SIM.setPress(180); SIM.eq.sealPump=true; }},
    {cam:'main', dur:6, act:()=>{ V('deckiso',0); SIM.eq.fan1=false; SIM.eq.fan2=false; }},
    {cam:'mast', manual:true, act:()=>{ V('mast',1); Vt('cargo',1); }},
    {cam:'ship', act:()=>{ SIM.op='load'; }, dur:35},
    {cam:'mast', dur:12},
    {cam:'main', dur:8, act:()=>{ SIM.op='idle'; V('mast',0); Vt('all',0); }}]},

  {id:'l16', kind:'sim', scene:'ship', cam:'ship', icon:'⬆️',
   steps:[
    {cam:'fan1', dur:6, act:()=>{ baseState(); SIM.tanks.forEach(t=>{t.o2=3.8;t.hc=6;t.level=0.92;}); SIM.setPress(250);
               SIM.eq.scrubPump=true; SIM.eq.sealPump=true; SIM.eq.fan1=true; SIM.eq.fan2=true;
               SIM.steamDump=0.95; V('uptake',1); V('reg',0.85); V('nonret',1); }},
    {cam:'deckiso', manual:true, act:()=>{ V('deckiso',1); V('mast',0); Vt('cargo',1); }},
    {cam:'ship', act:()=>{ SIM.op='discharge'; }, dur:30},
    {cam:'main', dur:12},
    {cam:'main', warn:true, act:()=>{ SIM.faults.fanTrip=true; SIM.event('ALARM',_('Inert gas blower stopped — discharge still running!'),'a'); }, dur:22},
    {cam:'tank1', dur:14},
    {cam:'main', dur:12, act:()=>{ SIM.op='idle'; SIM.faults.fanTrip=false; SIM.event(_('ACTION'),_('Discharge stopped — the atmosphere will be re-inerted'),'i'); }}]},

  {id:'l17', kind:'sim', scene:'ship', cam:'main', icon:'📈',
   steps:[
    {cam:'main', dur:10, act:()=>{ baseState(); SIM.tanks.forEach(t=>{t.o2=4.5;t.hc=8;t.level=0.9;}); SIM.setPress(70); SIM.eq.sealPump=true;
               SIM.event('ALARM',_('Deck pressure low — topping-up required'),'w'); }},
    {cam:'fan1', manual:true, act:()=>{ SIM.eq.scrubPump=true; SIM.eq.fan1=true; V('uptake',1); V('reg',0.5); V('vent',1); SIM.steamDump=0.9; SIM.op='top'; }},
    {cam:'o2', until:s=>s.o2Sup<=SET.o2Deliver, dur:30},
    {cam:'main', manual:true, act:()=>{ V('vent',0); V('nonret',1); V('deckiso',1); Vt('cargo',1); }},
    {cam:'main', until:s=>s.press>800, dur:35},
    {cam:'deckiso', manual:true, act:()=>{ Vt('all',0); V('deckiso',0); SIM.eq.fan1=false; V('uptake',0); SIM.op='idle';
               SIM.event(_('STATUS'),_('Topping-up completed — tanks at positive pressure'),'i'); }}]},

  {id:'l17b', kind:'sim', scene:'schem', cam:'tanks', icon:'🌡️',
   steps:[
    {cam:'tanks', dur:9, act:()=>{ rig({fans:0,uptake:0,deck:0,tanks:'all',mast:0,press:350,
                    tankState:{o2:4.2,hc:8,level:0.93,mode:'dilution'}});
               SIM.t=9*3600; SIM.weather={base:29,amp:10,on:true};
               SIM.tanks.forEach(t=>{ t.tg=0.70*SIM.airTemp(SIM.t)+0.30*SIM.seaTemp; });
               Vt('6P',0); SIM.op='idle';
               SIM.event(_('STATUS'),_('Loaded passage — plant stopped, pressure being monitored (6P isolated)'),'i'); }},
    {cam:'main', until:s=>s.press>430, dur:40},
    {cam:'tank11', dur:12},
    {cam:'main', until:s=>s.press<SET.pressLo, dur:100},
    {choices:0, cam:'main'},
    {cam:'fan1', manual:true, act:()=>{ SIM.eq.scrubPump=true; SIM.eq.sealPump=true; V('uptake',1); SIM.steamDump=0.9; SIM.eq.fan1=true;
               V('reg',0.6); V('nonret',1); V('deckiso',1); SIM.regAuto=true; SIM.regCmd=0.6; SIM.pressSP=900; SIM.op='top'; online(); }},
    {cam:'main', until:s=>s.press>700, dur:45},
    {cam:'deckiso', dur:12, act:()=>{ V('deckiso',0); SIM.eq.fan1=false; V('uptake',0); SIM.regAuto=false; SIM.op='idle'; Vt('6P',1);
               SIM.event(_('STATUS'),_('Topping-up completed — 6P equalised with the main'),'i'); }}]},

  {id:'l18', kind:'doc', scene:'ship', cam:'ship', icon:'🚿'}]},

{id:'m5', icon:'🌬️', lessons:[
  {id:'l19', kind:'sim', scene:'schem', cam:'tank1', icon:'♻️',
   steps:[
    {cam:'tank1', dur:8, act:()=>{ baseState(); SIM.tanks.forEach(t=>{t.o2=4.0;t.hc=9.0;t.level=0.02;t.mode='dilution';t.inj=0;});
               SIM.setPress(180); SIM.eq.sealPump=true; }},
    {cam:'tank1', dur:9},
    {cam:'fan1', manual:true, act:()=>{ SIM.eq.scrubPump=true; SIM.eq.fan1=true; SIM.eq.fan2=true; SIM.steamDump=0.95;
               V('uptake',1); V('reg',0.9); V('nonret',1); V('deckiso',1); V('mast',1);
               Vt('all',0); Vt('1P',1); SIM.op='purge'; online(); }},
    {cam:'mast', until:s=>s.active().hc<SET.hcPurge, dur:70},
    {cam:'tank1', dur:10, act:()=>{ SIM.event(_('STATUS'),_('Purging complete — HC < 2%, ready for gas freeing'),'i'); }}]},

  {id:'l20', kind:'sim', scene:'schem', cam:'tank1', icon:'🫁',
   steps:[
    {cam:'tank1', dur:6, act:()=>{ baseState(); SIM.tanks.forEach(t=>{t.o2=4.5;t.hc=1.6;t.level=0;t.mode='dilution';t.inj=0;});
               SIM.setPress(150); SIM.eq.sealPump=true; }},
    {cam:'deckiso', manual:true, act:()=>{ V('uptake',0); V('deckiso',0); SIM.event(_('STATUS'),_('IGS isolated — changing over to fresh-air mode'),'i'); }},
    {cam:'fan1', manual:true, act:()=>{ SIM.fanAir=true; SIM.eq.fan1=true; SIM.eq.fan2=true; V('reg',1); V('nonret',1); V('deckiso',1); V('mast',1);
               Vt('all',0); Vt('1P',1); SIM.op='gasfree'; }},
    {cam:'tank1', until:s=>s.active().o2>18&&s.active().hc<0.5, dur:75},
    {cam:'tank1', dur:12},
    {cam:'tank1', dur:14, warn:true, act:()=>{ SIM.event(_('STATUS'),_('Tank gas-free — the entry permit procedure must be followed'),'i'); }}]},

  {id:'l20b', kind:'proc', scene:'schem', cam:'tank1', icon:'🚧',
   steps:[
    {cam:'tank1', dur:8, act:()=>{ baseState(); SIM.setPress(0); SIM.cargoSour=true;
               SIM.tanks.forEach(t=>{ t.o2=4.5; t.hc=8; t.level=0.9; t.h2s=200; });
               const t=SIM.tankBy('1P'); t.o2=20.9; t.hc=0.008; t.level=0; t.h2s=8; t.press=0;
               Vt('all',0); SIM.eq.sealPump=true; SIM.op='idle';
               SIM.event(_('STATUS'),_('1P gas free — preparing the entry permit'),'i'); }},
    {cam:'tank1', manual:true, act:()=>{ UIST.pmSel=1; openPermit(1); }},
    {cam:'tank1', until:s=>s.tankBy('1P').pvent&&s.tankBy('1P').h2s<SET.h2sEntry, dur:70},
    {cam:'tank1', until:s=>!!s.permits[1]&&!s.permits[1].void, dur:60},
    {cam:'tank1', dur:10},
    {cam:'tank1', manual:true},
    {cam:'tank1', dur:10, warn:true},
    {cam:'main', dur:8, act:()=>{ delete SIM.permits[1]; const t=SIM.tankBy('1P'); t.pvent=false;
               SIM.event(_('PERMIT'),_('1P entry permit closed — work completed'),'i'); }}]}]},

{id:'m6', icon:'🚨', lessons:[
  {id:'l21', kind:'doc', scene:'schem', cam:'o2', icon:'🔔'},

  {id:'l22', kind:'fault', scene:'schem', cam:'o2', icon:'⚠️',
   steps:[
    {cam:'o2', dur:9, act:()=>{ baseState(); SIM.eq.scrubPump=true; SIM.eq.sealPump=true; SIM.eq.fan1=true; SIM.eq.fan2=true;
               V('uptake',1); V('reg',0.8); V('nonret',1); V('deckiso',1); Vt('cargo',1);
               SIM.tanks.forEach(t=>{t.o2=5;t.hc=6;t.level=0.6;}); SIM.setPress(300); SIM.op='discharge';
               SIM.steamDump=0; SIM.faults.boilerLow=true;
               SIM.event('ALARM',_('Supply O₂ high — 9.4%'),'a'); }},
    {cam:'boiler', dur:9},
    {choices:0, cam:'boiler'},
    {choices:0, cam:'o2'},
    {cam:'boiler', act:()=>{ SIM.op='idle'; SIM.steamDump=0.95; SIM.faults.boilerLow=false; V('vent',1); V('deckiso',0);
               SIM.event(_('ACTION'),_('Discharge stopped, boiler load raised, gas vented to atmosphere'),'i'); }, until:s=>s.o2Sup<=SET.o2Deliver, dur:40},
    {cam:'main', dur:10, act:()=>{ V('vent',0); V('deckiso',1); SIM.op='discharge'; SIM.event(_('STATUS'),_('Gas quality back to normal — discharge continuing'),'i'); }}]},

  {id:'l23', kind:'fault', scene:'schem', cam:'scrubber', icon:'🔥',
   steps:[
    {cam:'scrubber', dur:8, act:()=>{ baseState(); SIM.eq.scrubPump=true; SIM.eq.sealPump=true; SIM.eq.fan1=true;
               V('uptake',1); V('reg',0.8); V('nonret',1); V('deckiso',1); Vt('cargo',1);
               SIM.tanks.forEach(t=>{t.o2=5;t.level=0.5;}); SIM.setPress(280); SIM.steamDump=0.9; SIM.op='inert';
               SIM.faults.scrubWater=true; SIM.event('ALARM',_('Scrubber water flow low'),'a'); }},
    {cam:'scrubber', dur:14},
    {choices:0, cam:'scrubber'},
    {choices:0, cam:'scrubber'},
    {cam:'scrubber', act:()=>{ SIM.faults.scrubWater=false; SIM.trip=null; SIM.op='idle';
               SIM.event(_('ACTION'),_('Standby sea water pump in service — system cooling'),'i'); }, until:s=>s.igTemp<45, dur:30},
    {cam:'fan1', dur:9, act:()=>{ SIM.eq.fan1=true; V('reg',0.7); V('vent',1); SIM.event(_('STATUS'),_('Restart procedure being carried out'),'i'); }}]},

  {id:'l24', kind:'fault', scene:'schem', cam:'seal', icon:'☠️',
   steps:[
    {cam:'seal', dur:9, act:()=>{ baseState(); SIM.eq.sealPump=true; SIM.eq.scrubPump=true; SIM.eq.fan1=true;
               V('uptake',1); V('reg',0.7); V('nonret',1); V('deckiso',1); Vt('cargo',1);
               SIM.tanks.forEach(t=>{t.o2=4;t.hc=8;t.level=0.7;}); SIM.setPress(850); SIM.steamDump=0.9;
               SIM.faults.sealWater=true; SIM.event('ALARM',_('Deck water seal low level'),'a'); }},
    {cam:'seal', dur:12},
    {choices:0, cam:'seal'},
    {choices:0, cam:'deckiso'},
    {cam:'seal', act:()=>{ V('deckiso',0); SIM.eq.fan1=false; V('uptake',0); SIM.faults.sealWater=false;
               SIM.eq.sealPump=true; SIM.trip=null;
               SIM.event(_('ACTION'),_('IGS isolated, water seal line cleared'),'i'); }, until:s=>s.eq.sealW>85, dur:25},
    {cam:'seal', dur:10}]},

  {id:'l29', kind:'doc', scene:'schem', cam:'scrubber', icon:'🧴'},

  {id:'l25', kind:'doc', scene:'ship', cam:'ship', icon:'📕'}]},

{id:'m7', icon:'⚙️', lessons:[
  {id:'l26', kind:'part', part:'pumps', scene:'schem', cam:'pumps', icon:'🌀'},

  {id:'l27', kind:'sim', scene:'schem', cam:'steam', icon:'🔗',
   steps:[
    {cam:'boiler', dur:8, act:()=>{ rig({dump:0.2,pumps:0,tanks:'cargo',mast:1,press:200,
                    tankState:{o2:6,hc:2,level:0.85,mode:'dilution'}}); SIM.op='inert'; }},
    {cam:'o2', until:s=>s.o2Sup>SET.o2Deliver, dur:20},
    {cam:'pumps', manual:true, act:()=>{ SIM.setPumps(3,0.85); SIM.op='discharge'; V('mast',0); }},
    {cam:'boiler', until:s=>s.o2Sup<=SET.o2Deliver, dur:25},
    {cam:'pumps', manual:true, act:()=>{ SIM.allPumpsOff(); SIM.op='top'; }},
    {cam:'o2', until:s=>s.o2Sup>SET.o2Deliver, dur:22},
    {cam:'condenser', manual:true, act:()=>{ SIM.steamDump=0.95; SIM.event(_('ACTION'),_('Steam dump valve opened — raising the boiler load'),'i'); }},
    {cam:'boiler', until:s=>s.o2Sup<=SET.o2Deliver, dur:22},
    {cam:'main', dur:12}]},

  {id:'l28', kind:'sim', scene:'schem', cam:'pumps', icon:'⬆️',
   steps:[
    {cam:'main', dur:7, act:()=>{ rig({dump:0.9,tanks:'cargo',press:400,
                    tankState:{o2:4.2,hc:7,level:0.94,mode:'dilution'}}); SIM.op='idle'; }},
    {cam:'manifold', manual:true, act:()=>{ V('mast',0); V('deckiso',1); SIM.shoreConn=true; }},
    {cam:'pumps', manual:true, act:()=>{ SIM.startPump(1,0.4); SIM.op='discharge'; }},
    {cam:'pumps', manual:true, act:()=>{ SIM.setPumps(3,0.85); }},
    {cam:'main', dur:16},
    {cam:'tanks', until:s=>s.tanks[0].level<0.55, dur:40},
    {cam:'pumps', manual:true, act:()=>{ SIM.setPumps(1,0.35); SIM.strip.run=true; }},
    {cam:'main', dur:12, act:()=>{ SIM.allPumpsOff(); SIM.op='idle'; SIM.steamDump=0.9;
               SIM.event(_('STATUS'),_('Discharge completed — tanks inert and at positive pressure'),'i'); }}]}]},

{id:'m8', icon:'🎬', lessons:[
  {id:'s0', kind:'doc', scene:'schem', cam:'main', icon:'🎛️'},

  {id:'s1', kind:'fault', scene:'schem', cam:'o2', icon:'🟠',
   steps:[
    {cam:'o2', dur:9, act:()=>{ rig({dump:0,pumps:1,pumpSpeed:0.25,tanks:'cargo',press:260,
                    tankState:{o2:4.5,hc:6,level:0.12,mode:'dilution'}}); SIM.op='discharge';
               SIM.event('ALARM',_('Supply O₂ rising — boiler load low'),'w'); }},
    {cam:'boiler', until:s=>s.o2Sup>SET.o2AlarmHi, dur:24},
    {cam:'deckiso', dur:10, warn:true},
    {choices:0, cam:'boiler'},
    {cam:'condenser', act:()=>{ SIM.op='idle'; SIM.allPumpsOff(); SIM.steamDump=0.95; V('vent',1); V('deckiso',0);
               SIM.event(_('ACTION'),_('Discharge stopped, steam dump opened, gas directed to the vent line'),'i'); }, until:s=>s.o2Sup<=SET.o2Deliver, dur:30},
    {cam:'main', dur:10, act:()=>{ V('vent',0); V('deckiso',1); SIM.setPumps(2,0.6); SIM.op='discharge'; }}]},

  {id:'s2', kind:'fault', scene:'schem', cam:'main', icon:'🔺',
   steps:[
    {cam:'main', dur:8, act:()=>{ rig({dump:0.9,tanks:'cargo',mast:0,press:300,reg:0.95,
                    tankState:{o2:18,hc:0.4,level:0.02,mode:'dilution'}}); SIM.op='inert'; }},
    {cam:'tanks', until:s=>s.press>SET.pvOpen, dur:20, warn:true},
    {cam:'pvbreaker', until:s=>s.press>SET.pvbOpen, dur:20, warn:true},
    {choices:0, cam:'pvbreaker'},
    {cam:'mast', manual:true, act:()=>{ V('reg',0.5); V('mast',1);
               SIM.event(_('ACTION'),_('Gas regulating valve throttled, mast riser opened'),'i'); }},
    {cam:'main', until:s=>s.press<SET.pvOpen*0.5, dur:25},
    {cam:'main', dur:12}]},

  {id:'s3', kind:'fault', scene:'schem', cam:'main', icon:'🔻',
   steps:[
    {cam:'pumps', dur:9, act:()=>{ rig({dump:0.9,fans:1,reg:PLANT.scn3Reg,tanks:'cargo',mast:0,press:350,pumps:3,pumpSpeed:1.0,
                    tankState:{o2:4,hc:6,level:0.8,mode:'dilution'}}); SIM.op='discharge';
               SIM.faults.copBypass=true;   // otherwise the LOW LOW trip, where fitted, ends the scenario
               SIM.event('ALARM',_('Cargo flow exceeding IG flow'),'w'); }},
    {cam:'main', until:s=>s.press<SET.pressLo, dur:22, warn:true},
    {cam:'tanks', until:s=>s.press<SET.pvVac, dur:25, warn:true},
    {choices:0, cam:'tanks'},
    {choices:0, cam:'pumps'},
    {cam:'fan1', act:()=>{ SIM.allPumpsOff(); SIM.op='idle'; SIM.eq.fan2=true; V('reg',1); SIM.pumps.forEach(p=>p.trip=null);
               SIM.event(_('ACTION'),_('Pumps stopped, 2nd blower in service, pressure recovering'),'i'); }, until:s=>s.press>SET.pressLo, dur:30},
    {cam:'tanks', until:s=>s.worstTankO2()<SET.o2TankMax, dur:45, act:()=>{ SIM.op='inert'; V('mast',1); }},
    {cam:'main', dur:12, act:()=>{ SIM.op='idle'; }}]},

  {id:'s4', kind:'fault', scene:'schem', cam:'pumps', icon:'💥',
   steps:[
    {cam:'pumps', dur:7, act:()=>{ rig({dump:0.9,tanks:'cargo',mast:0,press:420,pumps:3,pumpSpeed:0.8,
                    tankState:{o2:4,hc:6,level:0.7,mode:'dilution'}}); SIM.op='discharge'; }},
    {cam:'pumps', warn:true, act:()=>{ SIM.faults.pumpTrip=true; }, dur:14},
    {choices:0, cam:'main'},
    {cam:'boiler', dur:14},
    {cam:'pumps', manual:true, act:()=>{ SIM.faults.pumpTrip=false; SIM.pumps[0].trip=null; SIM.setPumps(2,0.85); SIM.steamDump=0.5;
               SIM.event(_('ACTION'),_('CP-1 isolated, continuing on 2 pumps + steam dump'),'i'); }},
    {cam:'main', dur:14}]},

  {id:'s5', kind:'fault', scene:'schem', cam:'o2', icon:'📉',
   steps:[
    {cam:'o2', dur:11, act:()=>{ rig({dump:0.3,tanks:'all',mast:1,press:300,
                    tankState:{o2:9.2,hc:3,level:0.05,mode:'dilution'}});
               SIM.faults.o2Sensor=true; SIM.op='inert';
               SIM.event('ALARM',_('Portable measurement does not agree with the fixed analyser'),'w'); }},
    {choices:0, cam:'o2'},
    {choices:0, cam:'o2'},
    {cam:'o2', manual:true, act:()=>{ SIM.faults.o2Sensor=false; V('deckiso',0); V('vent',1); SIM.steamDump=0.95;
               SIM.event(_('ACTION'),_('Analyser calibrated — the true O₂ value is now being read'),'i'); }},
    {cam:'boiler', until:s=>s.o2Sup<=SET.o2Deliver, dur:28},
    {cam:'tanks', act:()=>{ V('vent',0); V('deckiso',1); }, until:s=>s.worstTankO2()<SET.o2TankMax, dur:45}]},

  {id:'s6', kind:'fault', scene:'schem', cam:'main', icon:'⚡',
   steps:[
    {cam:'main', dur:9, act:()=>{ rig({dump:0.9,tanks:'cargo',mast:0,press:400,pumps:3,pumpSpeed:0.8,
                    tankState:{o2:4,hc:6,level:0.65,mode:'dilution'}}); SIM.op='discharge';
               SIM.eq.power=false; SIM.event('ALARM',_('BLACKOUT — control system and IG blowers lost power'),'a'); }},
    {cam:'pumps', until:s=>s.press<0, dur:18, warn:true},
    {choices:0, cam:'pumps'},
    {cam:'pumps', manual:true, act:()=>{ SIM.allPumpsOff(); SIM.op='idle';
               SIM.event(_('ACTION'),_('Cargo pumps stopped by hand, shore informed'),'i'); }},
    {cam:'fan1', manual:true, act:()=>{ SIM.eq.power=true; SIM.eq.fan1=true; SIM.eq.fan2=true; V('reg',0.9); V('vent',1); V('deckiso',0);
               SIM.event(_('STATUS'),_('Power restored — IGS being restarted'),'i'); }},
    {cam:'tanks', act:()=>{ V('vent',0); V('deckiso',1); V('mast',1); SIM.op='inert'; }, until:s=>s.worstTankO2()<SET.o2TankMax&&s.press>SET.pressLo, dur:45},
    {cam:'main', dur:12, act:()=>{ SIM.op='idle'; }}]},

  {id:'s7', kind:'fault', scene:'schem', cam:'mast', icon:'📈',
   steps:[
    {cam:'mast', dur:9, act:()=>{ rig({dump:0.6,fans:0,uptake:0,deck:0,tanks:'cargo',mast:0.3,press:280,loadRate:18000,
                    tankState:{o2:4.6,hc:2,level:0.4,mode:'dilution'}}); SIM.op='load';
               SIM.event('ALARM',_('Loading rate increased — deck pressure rising'),'w'); }},
    {cam:'main', until:s=>s.press>SET.pvOpen*0.85, dur:22, warn:true},
    {choices:0, cam:'manifold'},
    {cam:'mast', manual:true, act:()=>{ V('mast',1); SIM.loadRate=11000;
               SIM.event(_('ACTION'),_('Mast riser fully opened, shore loading rate reduced (11,000 m³/h)'),'i'); }},
    {cam:'main', until:s=>s.press<SET.pvOpen*0.55, dur:25},
    {cam:'main', dur:12, act:()=>{ SIM.op='idle'; V('mast',0); Vt('all',0); }}]},

  {id:'s8', kind:'fault', scene:'schem', cam:'seal', icon:'❄️',
   steps:[
    {cam:'seal', dur:11, act:()=>{ rig({dump:0.9,tanks:'cargo',mast:0,press:600,
                    tankState:{o2:4,hc:7,level:0.85,mode:'dilution'}});
               SIM.faults.sealWater=true; SIM.op='inert';
               SIM.event('ALARM',_('Deck water seal low level — freezing suspected'),'a'); }},
    {cam:'seal', dur:13, warn:true},
    {choices:0, cam:'seal'},
    {cam:'deckiso', manual:true, act:()=>{ V('deckiso',0); SIM.eq.fan1=false; SIM.eq.fan2=false; V('uptake',0);
               SIM.faults.sealWater=false; SIM.eq.sealPump=true; SIM.trip=null;
               SIM.event(_('ACTION'),_('IGS isolated, water seal heating repaired'),'i'); }, until:s=>s.eq.sealW>85, dur:25},
    {cam:'seal', dur:12},
    {cam:'main', dur:12}]},

  {id:'s9', kind:'sim', scene:'schem', cam:'main', icon:'🔄',
   steps:[
    {cam:'tanks', dur:8, act:()=>{ rig({dump:0.9,tanks:'cargo',mast:0,press:450,
                    tankState:{o2:4.0,hc:7,level:0.94,mode:'dilution'}}); SIM.op='idle'; }},
    {cam:'pumps', manual:true, act:()=>{ SIM.setPumps(3,0.8); SIM.op='discharge'; V('deckiso',1); }},
    {cam:'tanks', until:s=>s.tanks[0].level<0.08, dur:55},
    {cam:'pumps', manual:true, act:()=>{ SIM.allPumpsOff(); SIM.op='idle'; SIM.steamDump=0.95;
               SIM.tanks.forEach(t=>{ if(!t.slop) t.hc=8.5; }); }},
    {cam:'tank1', manual:true, act:()=>{ Vt('all',0); Vt('1P',1); V('mast',1); SIM.op='purge'; }},
    {cam:'mast', until:s=>s.active().hc<SET.hcPurge, dur:50},
    {cam:'fan1', manual:true, act:()=>{ V('uptake',0); SIM.fanAir=true; V('reg',1); SIM.op='gasfree'; }},
    {cam:'tank1', until:s=>s.active().o2>18, dur:55},
    {cam:'tank1', manual:true, act:()=>{ SIM.fanAir=false; V('uptake',1); SIM.steamDump=0.95; SIM.op='inert';
               SIM.tanks.forEach(t=>{t.inj=0;t.mode='dilution';}); online(); }},
    {cam:'tank1', until:s=>s.active().o2<SET.o2TankMax, dur:55},
    {cam:'manifold', manual:true, act:()=>{ Vt('cargo',1); V('mast',1); V('deckiso',0); SIM.eq.fan1=false; SIM.eq.fan2=false;
               SIM.loadRate=12000; SIM.op='load'; }},
    {cam:'mast', until:s=>s.tanks[0].level>0.55, dur:50},
    {cam:'main', dur:14, act:()=>{ SIM.op='idle'; V('mast',0); Vt('all',0);
               SIM.event(_('STATUS'),_('Voyage cycle complete — tanks loaded and inert'),'i'); }}]},

  {id:'s10', kind:'fault', scene:'schem', cam:'mast', icon:'☠️',
   steps:[
    {cam:'mast', dur:9, act:()=>{ rig({fans:0,uptake:0,deck:0,tanks:'cargo',mast:1,press:250,loadRate:14000,
                    tankState:{o2:4,hc:9,level:0.5,mode:'dilution'}});
               SIM.cargoSour=true; SIM.tanks.forEach(t=>{ if(!t.slop) t.h2s=420; }); SIM.op='load'; }},
    {cam:'mast', until:s=>!!s.alarms.h2s, dur:20, warn:true},
    {choices:0, cam:'main'},
    {cam:'main', manual:true, act:()=>{ SIM.loadRate=6000; SIM.event(_('ACTION'),_('Loading rate 6,000 m³/h — access to the deck restricted, HVAC shut'),'i'); }},
    {cam:'slop', dur:12},
    {cam:'main', dur:14, act:()=>{ SIM.op='idle'; }}]}]},

{id:'m9', icon:'🎓', lessons:[
  {id:'l40', kind:'ref', scene:'schem', cam:'main', icon:'📋'},

  {id:'l41', kind:'quiz', scene:'schem', cam:'main', icon:'🎓'}]}
];
