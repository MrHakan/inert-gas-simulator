// Process simulation
import { clamp, lerp } from '../engine/math.js';
import { _ } from '../i18n.js';
import { PLANT, SET, TANKDEF } from '../plant/index.js';
import { VALVES } from './valves.js';

export const SIM = {
  t:0, running:false, speed:1, timeScale:400, ambient:28, seaTemp:22,
  op:'idle',                        // idle|startup|inert|top|purge|gasfree|load|discharge|cow
  boiler:0.85,                      // boiler load 0..1
  fanAir:false,                     // blowers in fresh-air mode (gas freeing)
  eq:{
    uptake:0, vent:0, reg:0, deckiso:0, mast:0, nonret:0, igg:0,
    fan1:false, fan2:false, scrubPump:false, sealPump:false,
    scrubW:0, sealW:100, pvbW:85, power:true, analyser:true
  },
  o2Raw:20.9, o2Gas:20.9, o2Sup:20.9, igTemp:28, press:0, flow:0, flowIGG:0,
  pumps:[], strip:{run:false,cap:260},
  steamDump:0, steamP:1, steamDemand:0.12, cargoQ:0, loadRate:12500, shoreConn:false,
  regAuto:false, regCmd:0.6, pressSP:700,   // main control valve automatic pressure control
  tanks:[], trip:null, tripT:0,
  hist:[], histT:0, log:[], alarms:{}, lowlowT:0,
  faults:{},                        // active fault injections
  /* ---- v3 state ---- */
  igg:{run:false,state:'off',load:0,loadSet:1,o2:2.6,temp:28,fuel:true,st:0,trip:null},
  an:{on:true,warm:1,cal:true}, o2Valid:true,   // O₂ analyser: power / warm-up / calibration
  interlocks:true,                               // start interlocks (the instructor can bypass them)
  weather:{base:27,amp:8,on:true}, tAir:27,      // day/night temperature cycle
  cargoSour:false, h2sEq:350,                    // sour crude: equilibrium H₂S in the ullage space (ppm)
  ack:{}, silenced:false, alarmHist:[],          // alarm acknowledgement, horn silence, alarm history
  permits:{}, igLog:[], logAcc:0, airIn:0, airEvent:false,
  onEvent:null, onAlarm:null,                    // hooks for the interface: new log entry, new alarm (level)

  airTemp(t){ const W=this.weather; const hod=(t/3600)%24;
              return W.base + (W.on? W.amp*Math.cos((hod-14)/24*2*Math.PI) : 0); },

  init(){
    this.t=0;
    this.weather={base:27,amp:8,on:true};
    this.tAir=this.airTemp(0);
    this.tanks=TANKDEF.map((d,k)=>({
      id:k+1, name:d.n, slop:!!d.slop, o2:20.9, hc:0, h2s:0, level:0, press:0, valve:0,
      vol:d.v, inj:0, mode:'dilution', washed:false,
      tg:this.tAir, dTg:0, conn:false, pvent:false, pvLift:0, pvUp:false, airIn:0
    }));
    this.press=0; this.o2Sup=20.9; this.o2Gas=20.9; this.o2HiT=0; this.o2Raw=20.9; this.ambient=this.tAir; this.igTemp=this.ambient;
    this.flow=0; this.flowIGG=0; this.trip=null; this.hist=[]; this.log=[]; this.alarms={}; this.lowlowT=0;
    this.ack={}; this.silenced=false;
    this.fanAir=false; this.boiler=0.20; this.airIn=0; this.airEvent=false;
    this.pumps=[1,2,3].map(k=>({id:k,name:_('CP-{0}', k),run:false,speed:0,cap:SET.pumpCap,rpm:0,trip:null}));
    this.strip={run:false,cap:SET.stripCap};
    this.steamDump=0; this.steamP=1; this.steamDemand=0.12;
    this.cargoQ=0; this.loadRate=12500; this.shoreConn=false;
    this.regAuto=false; this.regCmd=0.6; this.pressSP=700;
    this.eq={uptake:0,vent:0,reg:0,deckiso:0,mast:0,nonret:0,igg:0,fan1:false,fan2:false,
             scrubPump:false,sealPump:false,scrubW:0,sealW:100,pvbW:85,power:true,analyser:true};
    this.faults={}; this.op='idle';
    this.igg={run:false,state:'off',load:0,loadSet:1,o2:2.6,temp:this.tAir,fuel:true,st:0,trip:null};
    this.an={on:true,warm:1,cal:true}; this.o2Valid=true;
    this.interlocks=true; this.cargoSour=false; this.permits={}; this.logAcc=0;
  },

  /* -------------------------------------------------------------------- */
  /* Short sub-steps: a slow device or 4x speed must give the same plant behaviour as a fast one */
  step(dt){
    const n=Math.max(1,Math.ceil(dt/4));
    for(let k=0;k<n;k++) this.advance(dt/n);
  },

  /** O2 in the flue gas: a low boiler load means excess air, so high O2 */
  flueO2(){
    let o2=1.8 + 9.5*Math.pow(1-clamp(this.boiler,0,1),1.55);
    if(this.faults.boilerLow) o2=Math.max(o2,9.6);
    if(this.faults.combustion) o2+=3.4;
    return o2;
  },

  advance(dt){
    const e=this.eq;
    this.t+=dt;

    /* --- 0. Environment: day/night temperature cycle (peak ~14:00) --- */
    const W=this.weather;
    this.tAir=this.airTemp(this.t);
    this.ambient=this.tAir;

    /* --- 1. Scrubber and water seal water circuits --- */
    const scrubTgt = e.scrubPump ? (this.faults.scrubWater?18:100) : 0;
    e.scrubW += clamp(scrubTgt-e.scrubW, -dt*22, dt*22);
    const sealTgt = this.faults.sealWater ? 22 : (e.sealPump?100:Math.max(0,e.sealW-dt*(this.flow>100?0.004:0.0005)));
    // Without supply the seal keeps its water: gas flow carries it over slowly, a stopped plant hardly loses any.
    e.sealW += clamp(sealTgt-e.sealW, -dt*9, dt*9);
    e.sealW = clamp(e.sealW,0,100);

    /* --- 1b. STEAM SYSTEM and CARGO PUMPS ---
       The steam demand of the turbines sets the boiler load, and the boiler load in
       turn sets the O2 content of the flue gas. The whole system is coupled here. */
    let pumpSteam=0, qc=0;
    this.pumps.forEach(pp=>{
      if(pp.trip){ pp.run=false; pp.speed=0; }
      const sp=clamp(pp.speed,0,1);
      pp.rpm = lerp(pp.rpm, pp.run? sp*this.steamP*4300 : 0, clamp(dt*0.10,0,1));
      if(pp.run){ pumpSteam += 0.27*sp; qc += pp.cap*sp*this.steamP; }
    });
    if(this.strip.run){ pumpSteam+=0.05; qc+=this.strip.cap; }
    this.cargoQ = lerp(this.cargoQ, (this.op==='discharge')?qc:0, clamp(dt*0.4,0,1));
    // The steam dump valve may only use the capacity LEFT OVER by the turbines:
    // the combustion control of the boiler always gives priority to the cargo turbines.
    const baseLoad = 0.12 + pumpSteam;
    const spare    = Math.max(0, 1.0 - baseLoad);
    const dumpAct  = Math.min(clamp(this.steamDump,0,1)*0.80, spare);
    const dem = clamp(baseLoad + dumpAct, 0, 1.3);
    this.steamDemand = dem;
    this.dumpActual = dumpAct;
    const bTgt = this.faults.boilerLow ? 0.20 : clamp(dem,0,1);
    this.boiler = clamp(this.boiler + clamp(bTgt-this.boiler, -dt*0.018, dt*0.018), 0, 1);
    // If demand exceeds capacity the steam pressure drops -> turbines cannot reach full speed
    this.steamP = clamp(1.0 - Math.max(0,dem-1.0)*2.6 - (this.faults.steamLoss?0.55:0), 0.25, 1);

    /* --- 2. Flue gas composition (depends on boiler load) --- */
    // Low boiler load = excess air = high O2. High load = low O2.
    this.o2Raw = e.uptake>0.05 ? this.flueO2() : 20.9;

    /* --- 2b. Automatic pressure control of the gas regulating valve --- */
    if(this.regAuto && !this.trip){
      // feed-forward (cargo flow) + feedback (pressure error) — cascade control
      const nF=(e.fan1?1:0)+(e.fan2?1:0);
      const cap=Math.max(nF*SET.fanCap + (this.igg.state==='run'?SET.iggCap*this.igg.load:0),1);
      const need=this.cargoQ + Math.max(this.press,0)*0.012 + 60;
      const ff=clamp((need/cap-0.18)/0.82, 0.05, 1);
      const err=(this.pressSP - this.press)/700;
      this.regCmd = clamp(this.regCmd + (ff-this.regCmd)*clamp(dt*0.03,0,0.4)
                                      + err*clamp(dt,0,20)*0.05, 0.05, 1);
      if(VALVES.reg) VALVES.reg.tgt=this.regCmd;
      e.reg = lerp(e.reg, this.regCmd, clamp(dt*0.30,0,1));
    }

    /* --- 2c. INERT GAS GENERATOR (IGG) — independent combustion unit ---
       Alternative source while the boiler is shut down (in port, on a ballast passage).
       States: off → purge (90 s) → ignite (30 s) → run. Flame failure = trip. */
    const G=this.igg;
    if(G.run && e.power && !G.trip){
      G.st+=dt;
      if(G.state==='off'||G.state==='trip'){ G.state='purge'; G.st=0;
        this.event('IGG',_('Generator starting — combustion chamber being purged with air'),'i'); }
      else if(G.state==='purge'&&G.st>90){ G.state='ignite'; G.st=0;
        this.event('IGG',_('Ignition — pilot flame'),'i'); }
      else if(G.state==='ignite'){
        if(this.faults.iggFlame||!G.fuel){ this.iggTrip(_('Flame failure')); }
        else if(G.st>30){ G.state='run'; G.st=0; this.event('IGG',_('Generator in service — load increasing'),'i'); }
      }
      else if(G.state==='run'){
        if(this.faults.iggFlame||!G.fuel) this.iggTrip(_('Flame failure'));
        else if(e.scrubW<20) this.iggTrip(_('Loss of cooling / washing water'));
      }
    } else if(!G.run||!e.power){ if(G.state!=='trip') G.state='off'; G.st=0; if(!e.power&&G.run){ G.run=false; } }
    const gTgt=(G.state==='run')? clamp(G.loadSet,0.4,1) : 0;
    G.load += clamp(gTgt-G.load, -dt/240, dt/240);
    G.o2 = 1.6 + 2.6*Math.pow(1-clamp(G.load,0,1),1.3) + (this.faults.iggComb?3.2:0);
    G.temp += clamp((G.state==='run'? this.seaTemp+8 : this.ambient)-G.temp, -dt*0.05, dt*0.05);
    const iggOK = G.state==='run' && G.load>0.05 && e.igg>0.05 && !this.trip && e.power;

    /* --- 3. Blowers and flow (the IGG has its own blower and uses the same regulating valve) --- */
    const nFan=(e.fan1?1:0)+(e.fan2?1:0);
    const fanOK = nFan>0 && !this.trip && e.power;
    let qF = fanOK ? nFan*SET.fanCap*(0.18+0.82*clamp(e.reg,0,1)) : 0;
    if(this.faults.fanTrip){ e.fan1=false; e.fan2=false; qF=0; }
    const qG = iggOK ? SET.iggCap*G.load*(0.18+0.82*clamp(e.reg,0,1)) : 0;
    this.flowIGG = lerp(this.flowIGG, qG, clamp(dt*0.6,0,1));
    this.flow = lerp(this.flow, qF+qG, clamp(dt*0.6,0,1));
    const srcOK = fanOK || iggOK;
    const fanShare = (qF+qG)>1 ? qF/(qF+qG) : (fanOK?1:0);

    /* --- 4. Gas temperature (scrubber cooling efficiency) --- */
    let tTgt;
    if(!srcOK) tTgt=this.ambient;
    else if(this.fanAir) tTgt=this.ambient+3;
    else {
      const eff=clamp(e.scrubW/100,0,1);
      let tF = this.seaTemp+4 + (1-eff)*(this.faults.scrubWater?190:150);
      if(this.faults.hiTemp) tF=Math.max(tF,84);
      tTgt = fanShare*tF + (1-fanShare)*G.temp;
    }
    this.igTemp += clamp(tTgt-this.igTemp, -dt*9, dt*9);

    /* --- 5. Supply O2: the gas itself (o2Gas) and what the analyser shows (o2Sup) --- */
    let o2s;
    if(this.fanAir) o2s=20.9;
    else if(!srcOK) o2s=lerp(this.o2Gas,20.9,clamp(dt*0.02,0,1));  // no flow: the sample line fills with air
    else o2s = fanShare*(this.o2Raw + 0.25) + (1-fanShare)*G.o2;    // allowance for a slight air leak at the scrubber
    this.o2Gas += clamp(o2s-this.o2Gas, -dt*2.2, dt*2.2);
    if(this.faults.o2Sensor) o2s=1.2;      // faulty analyser: unrealistically low reading, the gas stays as bad as it is
    this.o2Sup += clamp(o2s-this.o2Sup, -dt*2.2, dt*2.2);

    /* --- 5b. O₂ analyser: power, warm-up and calibration --- */
    const an=this.an;
    if(an.on && e.power) an.warm=clamp(an.warm+dt/SET.anWarm,0,1);
    else an.warm=clamp(an.warm-dt/600,0,1);
    if(an.warm<0.999) an.cal=false;        // an analyser that has cooled down must be calibrated again
    this.o2Valid = an.on && e.power && an.warm>=0.999 && an.cal && !this.faults.o2Sensor;

    /* --- 6. Deck main pressure balance (ideal gas, based on the connected volume) --- */
    const P_ATM=10330;                                   // 1 atm ≈ 10330 mmWG
    // Input: flow from the source (if water seal + non-return + deck isolating valve are open)
    const toDeck = srcOK && e.deckiso>0.05 && e.nonret>0.05 && e.sealW>SET.sealLo*0.5
                 ? this.flow*clamp(e.deckiso,0,1)*(1-clamp(e.vent,0,1)) : 0;   // an open vent valve sends the gas to atmosphere
    // Connected gas volume under pressure: deck main + the gas spaces of the open tanks
    // The tank gas temperature follows the air temperature with a lag; the change is the thermal breathing
    let vConn=60, vAll=60, toTanks=0, thermV=0;
    this.tanks.forEach(t=>{
      const v=t.vol*(1-t.level); vAll+=v;
      const full=t.level>0.5;
      const tgT = full ? 0.70*this.tAir+0.30*this.seaTemp : 0.85*this.tAir+0.15*this.seaTemp;
      const prev=t.tg;
      t.tg += (tgT-t.tg)*clamp(dt/(full?7200:4500),0,1);
      t.dTg = W.on ? (t.tg-prev) : 0;
      if(t.valve>0.05){ toTanks++; vConn+=v; thermV += v*t.dTg/(273+t.tg); }
    });
    // Outflows (m³/h) — leakage is always outwards and stops at zero pressure
    const leak = Math.max(this.press,0)*0.012 + (this.press>5? vConn*0.0004 : 0);
    let out = leak, airIn=0, gP=0.012;      // gP: m³/h / mmWG
    // Mast riser: BIDIRECTIONAL. Gas leaves at positive pressure, AIR enters at negative pressure.
    if(e.mast>0.05){
      const kM=(26000*clamp(e.mast,0,1))/700;        // m³/h per mmWG (vent capacity)
      const qM=kM*this.press;
      if(qM>0) out+=qM; else airIn+=-qM;
      gP+=kM;
    }
    if(this.press>SET.pvOpen)  out += (this.press-SET.pvOpen)*18;    // tank P/V valves lift
    if(this.press>SET.pvbOpen) out += (this.press-SET.pvbOpen)*90;   // P/V breaker comes into action
    // Vacuum relief: AIR is drawn in from outside (dangerous!)
    if(this.press<SET.pvVac)  airIn += (SET.pvVac-this.press)*18;
    if(this.press<SET.pvbVac) airIn += (SET.pvbVac-this.press)*90;
    // Cargo movements
    const draw = (this.op==='discharge')? this.cargoQ  : 0;  // pumps draw out → the gas volume grows
    const push = (this.op==='load')?      this.loadRate : 0;  // comes from shore → the gas volume shrinks
    if(this.press>SET.pvOpen||this.press<SET.pvVac)   gP+=18;
    if(this.press>SET.pvbOpen||this.press<SET.pvbVac) gP+=90;
    const netQ = toDeck + push + airIn - out - draw;     // m³/h
    // Effective volume under pressure: deck main + open tanks (shut tanks carry their own pressure)
    const vEff = vConn;
    let dP = P_ATM*(netQ*(dt/3600) + thermV)/Math.max(vEff,25);
    dP /= 1+P_ATM*gP*(dt/3600)/Math.max(vEff,25);   // implicit step: a small volume with an open vent settles instead of oscillating
    dP = clamp(dP,-600,600);            // prevents oscillation at large time steps
    this.press += dP;
    this.press = clamp(this.press,-900,2600);
    this.airIn = airIn;
    // counter: P/V lift on the main (connected tanks)
    if(this.press>SET.pvOpen && !this.pvUp){ this.pvUp=true; this.pvLifts=(this.pvLifts||0)+1; }
    if(this.press<SET.pvOpen*0.9) this.pvUp=false;

    /* --- 7. Tank atmospheres --- */
    const gasIn = this.fanAir?20.9:this.o2Gas;
    const nDrain = this.tanks.filter(t=>t.valve>0.05&&t.level>0.002).length;
    this.tanks.forEach(t=>{
      const vg = t.vol*(1-t.level);                       // gas volume
      // air ingress through the vacuum relief → O2 rises (critical hazard)
      if(airIn>1&&t.valve>0.05){
        const xa=(airIn/Math.max(toTanks,1))*(dt/3600)/Math.max(vg,1);
        t.o2 += (20.9-t.o2)*clamp(xa,0,1);
        this.airEvent=true;
      }
      if(t.valve>0.05 && toDeck>0 && this.press>-50){
        const share = toDeck*clamp(t.valve,0,1)/Math.max(toTanks,1);
        const dV = share*(dt/3600);                       // m³ admitted in this step
        t.inj += dV;
        const x = dV/Math.max(vg,1);
        if(t.mode==='displacement'){
          // Displacement: stratified flow — the front advances, complete at ~1.25 volumes
          const frac=clamp(t.inj/(vg*1.25),0,1);
          const k=Math.pow(frac,2.6);
          t.o2 = lerp(t.o2, gasIn, clamp(k*x*9,0,1));
          t.hc = lerp(t.hc, this.fanAir?0:t.hc*0.55, clamp(k*x*9,0,1));
        }else{
          // Dilution: because of dead zones and short-circuiting the real
          // efficiency is ~1/3 of the theoretical value → 3-5 tank volumes of gas are needed
          t.o2 += (gasIn - t.o2)*clamp(x*0.33,0,1);
          t.hc += (0 - t.hc)*clamp(x*0.33,0,1);
        }
        // Purging: the HC in the tank is pushed out by inert gas
        if(this.op==='purge') t.hc += (0-t.hc)*clamp(x*0.35,0,1);
        // the gas change dilutes H₂S as well
        t.h2s *= (1-clamp(x*0.45,0,1));
      }
      // Portable ventilation (preparing for entry): air change goes on while the tank is isolated
      if(t.pvent){
        const xv=(2500*(dt/3600))/Math.max(vg,1);
        t.o2 += (20.9-t.o2)*clamp(xv*0.5,0,1);
        t.hc *= (1-clamp(xv*0.5,0,1));
        t.h2s *= (1-clamp(xv*0.5,0,1));
      }
      // Cargo movement — volumetric (pump flow shared among the open tanks)
      if(this.op==='discharge'&&t.valve>0.05&&t.level>0.002&&nDrain>0){
        t.level=clamp(t.level-((this.cargoQ/nDrain)*(dt/3600))/t.vol,0,1);
      }
      if(this.op==='load'&&t.valve>0.05&&toTanks>0){
        t.level=clamp(t.level+((this.loadRate/toTanks)*(dt/3600))/t.vol,0,0.98);
        t.hc=clamp(t.hc+dt*0.00022,0,14);   // HC release from the crude oil
      }
      // HC release from washing during COW
      if(this.op==='cow'&&t.valve>0.05) t.hc=clamp(t.hc+dt*0.00016,0,12);
      // HC evaporation from the residue after the crude oil has been discharged
      if(this.op!=='gasfree'&&t.level<0.05&&t.washed===false&&t.hc<9&&this.op!=='idle')
        t.hc=clamp(t.hc+dt*0.00004,0,9);
      // H₂S (sour crude): released from the cargo into the ullage space, weakly from residues
      if(this.cargoSour && t.level>0.02) t.h2s += (this.h2sEq-t.h2s)*clamp(dt/10800,0,1);
      else if(this.cargoSour && t.hc>1 && t.h2s<40) t.h2s += (40-t.h2s)*clamp(dt/36000,0,1);
      else t.h2s += (0-t.h2s)*clamp(dt/36000,0,1);
      t.o2=clamp(t.o2,0,21.0);
      t.hc=clamp(t.hc,0,16);
      t.h2s=clamp(t.h2s,0,2000);

      /* --- 7a. Tank pressure: a connected tank follows the main, an isolated tank carries its own --- */
      if(t.valve>0.05){
        if(!t.conn){ // just connected: pressures equalise, weighted by volume
          const vRest=Math.max(vConn-vg,25);
          this.press=(this.press*vRest + t.press*vg)/(vRest+vg);
          t.conn=true;
        }
        t.press=this.press; t.airIn=0;
      } else {
        t.conn=false;
        let dPt = P_ATM*t.dTg/(273+t.tg);                                   // thermal breathing
        const leakT = Math.max(t.press,0)*0.0025 + (t.press>5? vg*0.00012 : 0); // small leaks
        let outT=leakT, airT=0;
        if(t.press>SET.pvOpen) outT += (t.press-SET.pvOpen)*6;             // its own P/V valve
        if(t.press<SET.pvVac)  airT += (SET.pvVac-t.press)*6;              // vacuum side: air enters
        dPt += P_ATM*((airT-outT)*(dt/3600))/Math.max(vg,25);
        dPt = clamp(dPt,-400,400);
        t.press = clamp(t.press+dPt,-800,2400);
        if(airT>1){ const xa=airT*(dt/3600)/Math.max(vg,1); t.o2+=(20.9-t.o2)*clamp(xa,0,1); this.airEvent=true; }
        t.airIn=airT;
        if(t.press>SET.pvOpen && !t.pvUp){ t.pvUp=true; t.pvLift++;
          this.event('P/V',_('{0} P/V valve lifted — {1} mmWG (isolated tank)', t.name, Math.round(t.press)),'w'); }
        if(t.press<SET.pvOpen*0.9) t.pvUp=false;
      }
    });

    /* --- 7b. Cargo pump protections --- */
    if(this.op==='discharge'&&this.cargoQ>200&&nDrain===0){
      this.pumps.forEach(pp=>{ if(pp.run){ pp.trip=_('Loss of suction — tank empty'); pp.run=false; pp.speed=0; } });
      this.event('TRIP',_('Cargo pumps lost suction — turbines stopped'),'t');
    }
    /* Deck main pressure LOW LOW: where the plant has this trip, the cargo oil pumps stop
       after a delay, so a short dip does not stop the discharge. */
    if(SET.copTripDly){
      if(this.press<SET.pressLoTrip && this.pumps.some(p=>p.run)) this.lowlowT+=dt;
      else this.lowlowT=0;
      // no trip without electric power (blackout) or with the trip bypassed (SCN-3)
      if(this.lowlowT>SET.copTripDly&&e.power&&!this.faults.copBypass){
        this.lowlowT=0;
        this.pumps.forEach(pp=>{ if(pp.run){ pp.trip=_('Deck main pressure LOW LOW'); pp.run=false; pp.speed=0; } });
        this.event('TRIP',_('DECK MAIN PRESSURE LOW LOW (<{0} mmWG) — cargo oil pumps tripped after 2 min', SET.pressLoTrip),'t');
      }
    }
    if(this.press < SET.pvbVac-120 && this.cargoQ>200){
      this.pumps.forEach(pp=>{ if(pp.run){ pp.trip=_('Excess vacuum protection'); pp.run=false; pp.speed=0; } });
      this.event('TRIP',_('EXCESSIVE VACUUM — cargo pumps stopped automatically'),'t');
    }
    if(this.faults.pumpTrip){
      const pp=this.pumps[0];
      if(pp&&pp.run){ pp.trip=_('Turbine trip — low lube oil pressure'); pp.run=false; pp.speed=0;
                      this.event('TRIP',_('CP-1 turbine tripped — low lube oil pressure'),'t'); }
    }

    /* --- 8. P/V breaker liquid level --- */
    if(this.press>SET.pvbOpen*0.92||this.press<SET.pvbVac*0.9) this.eq.pvbW=clamp(this.eq.pvbW-dt*0.6,45,100);
    if(this.faults.pvbLow) this.eq.pvbW=clamp(this.eq.pvbW-dt*3,15,100);

    /* --- 8b. Entry permits: validity and atmosphere watch --- */
    for(const id in this.permits){
      const P=this.permits[id], t=this.tanks[id-1]; if(!t)continue;
      if(!P.void && this.t>P.until){ P.void=true; P.why=_('expired');
        this.event(_('PERMIT'),_('{0} entry permit has expired — new measurements and a new permit are required', t.name),'w'); }
    }

    /* --- 9. Alarm & trip evaluation --- */
    this.evalAlarms(dt);

    /* --- 10. Trend history --- */
    this.histT+=dt;
    if(this.histT>25){
      this.histT=0;
      const a=this.active();
      this.hist.push({t:this.t,o2:a.o2,p:this.press,hc:a.hc,s:this.o2Sup});
      if(this.hist.length>260) this.hist.shift();
    }
    /* --- 11. IG log book (hourly) --- */
    this.logAcc+=dt;
    if(this.logAcc>=3600){ this.logAcc=0; this.logEntry(_('hourly')); }
  },

  /* -------------------------------------------------------------------- */
  evalAlarms(dt){
    const A={}, e=this.eq;
    const fanOn=(e.fan1||e.fan2)&&!this.trip;
    const iggOn=this.igg.state==='run'&&e.igg>0.05&&!this.trip;
    const srcOn=fanOn||iggOn;
    const delivering=srcOn&&e.deckiso>0.05;

    if(srcOn&&!this.fanAir&&this.o2Sup>SET.o2Deliver+0.05)
      A.o2sup={l:this.o2Sup>SET.o2AlarmHi?'a':'w',
        m:_('IG oxygen content HIGH — {0}% (alarm limit {1}%)', this.o2Sup.toFixed(1), SET.o2Deliver)};
    // The analyser needs a moment to follow the gas after a start, so the cut-off acts on a lasting reading
    this.o2HiT = (srcOn&&!this.fanAir&&this.o2Sup>SET.o2AlarmHi) ? (this.o2HiT||0)+dt : 0;
    if(this.o2HiT>SET.o2TripDly){
      A.o2trip={l:'a',m:_('IG oxygen content HIGH/HIGH (>8%) — gas supply to deck automatically shut off')};
      if(VALVES.deckiso.tgt>0){ this.vset('deckiso',0); this.event('TRIP',_('O₂ HIGH/HIGH (>8%) — deck isolating valve closed automatically'),'t'); }
    }
    if(this.op!=='gasfree'&&this.op!=='idle'){
      const bad=this.tanks.filter(t=>t.o2>SET.o2TankMax&&t.inj>200);
      if(bad.length){
        const w=bad.reduce((a,t)=>t.o2>a.o2?t:a,bad[0]);
        A.tkO2={l:'w',m:_('{0} tank(s) not inerted — highest {1} {2}% O₂', bad.length, w.name, w.o2.toFixed(1))};
      }
    }
    if(SET.copTripDly&&this.press<SET.pressLoTrip&&(delivering||this.cargoQ>200))
      A.pll={l:'a',m:_('Deck main pressure LOW LOW — {0} mmWG (< {1}). Cargo oil pumps trip after 2 min.', Math.round(this.press), SET.pressLoTrip)};
    else if(delivering&&this.press<SET.pressLo)
      A.plo={l:'a',m:_('Deck main LOW pressure — {0} mmWG (< {1})', Math.round(this.press), SET.pressLo)};
    else if(this.op!=='idle'&&this.op!=='gasfree'&&this.press<SET.pressLo&&this.press>-999)
      A.plo2={l:'w',m:_('Tank pressure low — {0} mmWG. Positive pressure must be maintained.', Math.round(this.press))};
    if(this.press>SET.pressHi)
      A.phi={l:'a',m:_('Deck main HIGH pressure — {0} mmWG (> {1})', Math.round(this.press), SET.pressHi)};
    if(this.press<SET.pvVac)
      A.pvac={l:'a',m:_('VACUUM! {0} mmWG — risk of tank collapse', Math.round(this.press))};
    if(this.airIn>500)
      A.airin={l:'a',m:_('AIR INGRESS through the vacuum relief — tank atmosphere degrading, O₂ rising!')};
    if(srcOn&&this.igTemp>SET.tempHi)
      A.temp={l:'a',m:_('IG temperature HIGH — {0}°C (alarm {1}°C, normal 5-60°C)', this.igTemp.toFixed(0), SET.tempHi)};
    if(fanOn&&!this.fanAir&&e.scrubW<SET.scrubLo)
      A.scrub={l:'a',m:_('Scrubber cooling water pressure LOW — {0}% of design flow (alarm at 0.08 MPa, normal 0.12 MPa)', Math.round(e.scrubW))};
    if(e.sealW<SET.sealLo)
      A.seal={l:'a',m:_('Deck water seal water level LOW — {0}% (50 mm below N.W.L. — backflow risk!)', Math.round(e.sealW))};
    if(e.pvbW<50)
      A.pvb={l:'w',m:_('P/V breaker liquid level low — {0}%', Math.round(e.pvbW))};
    if(!e.power)
      A.pwr={l:'a',m:_('Electric source FAILURE — automatic control and analyser without supply')};
    if(this.faults.ctrlAir)
      A.air={l:'a',m:_('Control air pressure LOW (0.39 MPa, normal 0.69 MPa) — pneumatic valves go to their fail-safe position')};
    if(this.faults.o2Sensor)
      A.sens={l:'w',m:_('O₂ analyser not verified — calibration / flow check required')};
    else if(!this.o2Valid&&(srcOn||e.fan1||e.fan2))
      A.anv={l:'w',m:_('O₂ analyser NOT VERIFIED — {0}', !this.an.on?_('analyser off'):(!e.power?_('no power'):
             (this.an.warm<1?_('warming up ({0}%)', Math.round(this.an.warm*100)):_('calibration required'))))};
    if(this.faults.fanTrip)
      A.fan={l:'a',m:_('Inert gas fan motor TRIP (overload) — loss of supply')};
    // --- IGG ---
    if(this.igg.trip) A.igg={l:'a',m:_('IGG STOPPED — {0}', this.igg.trip)};
    if(this.igg.state==='run'&&this.igg.o2>SET.o2Deliver&&this.igg.load>0.9)
      A.iggo2={l:'w',m:_('IGG outlet O₂ high — {0}% (check the combustion / air-fuel ratio)', this.igg.o2.toFixed(1))};
    if(this.igg.state==='run'&&(e.fan1||e.fan2)&&e.uptake<0.05&&!this.fanAir)
      A.iggmix={l:'w',m:_('IG blowers running with the flue gas valve shut — air is mixing into the IGG gas')};
    // --- H₂S ---
    const hs=this.tanks.filter(t=>t.h2s>SET.h2sAlarm);
    if(hs.length&&((e.mast>0.05&&this.press>60)||this.op==='gasfree'||this.op==='purge')){
      const w=hs.reduce((a,t)=>t.h2s>a.h2s?t:a,hs[0]);
      A.h2s={l:'a',m:_('H₂S HAZARD — H₂S > {0} ppm in the vented gas ({1} ≈ {2} ppm). Wind direction, breathing apparatus, restrict access to the deck!', SET.h2sAlarm, w.name, Math.round(w.h2s))};
    }
    // --- entry permits ---
    for(const id in this.permits){
      const P=this.permits[id], t=this.tanks[id-1]; if(!t)continue;
      const lel=t.hc/SET.lelHC*100;
      const bad=t.o2<20.5||lel>=1||t.h2s>SET.h2sEntry||t.valve>0.05;
      if(bad&&!P.void){ P.void=true; P.why=t.valve>0.05?_('branch valve opened'):_('atmosphere degraded'); }
      if(P.void) A['pm'+id]={l:'a',m:_('ENTRY PERMIT VOID — {0} ({1}): GET EVERYONE OUT OF THE TANK IMMEDIATELY', t.name, P.why)};
    }
    // --- pressures of isolated tanks ---
    this.tanks.forEach(t=>{
      if(t.valve>0.05)return;
      if(t.press<SET.pvVac) A['tv'+t.id]={l:'a',m:_('{0} VACUUM — {1} mmWG (isolated tank, vacuum side of the P/V valve open: AIR is entering)', t.name, Math.round(t.press))};
      else if(t.press>SET.pvOpen) A['tp'+t.id]={l:'w',m:_('{0} P/V valve open — {1} mmWG (isolated tank)', t.name, Math.round(t.press))};
    });
    // --- cargo pumps / steam system ---
    this.pumps.forEach(pp=>{ if(pp.trip) A['kp'+pp.id]={l:'a',m:_('{0} STOPPED — {1}', pp.name, pp.trip)}; });
    if(this.op==='discharge'&&this.cargoQ>200&&this.flow<this.cargoQ*0.97)
      A.igCap={l:(this.flow<this.cargoQ*0.85?'a':'w'),
        m:_('IG flow below cargo flow — {0} m³/h < {1} m³/h', Math.round(this.flow), Math.round(this.cargoQ))};
    if(this.steamP<0.9)
      A.steamP={l:'a',m:_('MAIN STEAM PRESSURE LOW ({0}%) — turbines cannot reach full speed', Math.round(this.steamP*100))};
    if(this.boiler<0.34&&e.uptake>0.05&&(e.fan1||e.fan2)&&!this.fanAir)
      A.blow={l:'w',m:_('Boiler load low ({0}%) — flue gas O₂ rising, open the steam dump', Math.round(this.boiler*100))};

    /* Automatic shutdowns (FSS Code Ch.15). With PLANT.tripToVent the uptake shuts and the vent opens as well,
       as in the ship's alarm & safety device table. */
    let trip=null;
    if(fanOn&&!this.fanAir&&e.scrubW<SET.scrubLo*0.62) trip=_('Loss of scrubber cooling water');
    else if(srcOn&&this.igTemp>SET.tempHi+12) trip=_('Excessive IG temperature');
    else if(srcOn&&e.sealW<SET.sealLo*0.55) trip=_('Loss of deck water seal level');
    else if(this.faults.ctrlAir&&fanOn) trip=_('Control air pressure low');
    if(trip&&!this.trip){
      this.trip=trip; this.tripT=this.t; this.tripCount=(this.tripCount||0)+1;
      e.fan1=false; e.fan2=false; this.vset('deckiso',0); this.vset('reg',0);
      if(PLANT.tripToVent){
        this.vset('uptake',0); this.vset('vent',1);
        this.event('TRIP',_('AUTOMATIC SHUTDOWN: {0} — fans stopped, uptake and main control valve shut, purge valve open', trip),'t');
      }
      else this.event('TRIP',_('AUTOMATIC SHUTDOWN: {0} — fans stopped, deck isolating valve shut', trip),'t');
    }
    if(this.trip) A.trip={l:'a',m:_('SYSTEM SHUT DOWN: {0}', this.trip)};

    // log new alarms (unacknowledged) and close the cleared ones in the history
    for(const k in A) if(!this.alarms[k]){
      this.event('ALARM',A[k].m,A[k].l);
      if(this.onAlarm) this.onAlarm(A[k].l);
      this.ack[k]=false; this.silenced=false;
      this.alarmHist.unshift({k,m:A[k].m,l:A[k].l,t0:this.t,tm:this.clock(),tAck:null,tClr:null});
      if(this.alarmHist.length>150) this.alarmHist.pop();
    }
    for(const k in this.alarms) if(!A[k]){
      delete this.ack[k];
      const h=this.alarmHist.filter(x=>x.k===k&&x.tClr===null)[0]; if(h) h.tClr=this.t;
    }
    this.alarms=A;
  },

  /** set a valve target and the equipment state together (the 3D model follows the valve) */
  vset(k,v){ if(VALVES[k]) VALVES[k].tgt=clamp(v,0,1); this.eq[k]=v; },

  event(tag,msg,lvl){
    this.log.unshift({tm:this.clock(),tag,msg,lvl:lvl||'i'});
    if(this.log.length>60) this.log.pop();
    if(this.onEvent) this.onEvent();
  },
  clock(){
    const hh=String(Math.floor(this.t/3600)%24).padStart(2,'0');
    const mm=String(Math.floor(this.t/60)%60).padStart(2,'0');
    return hh+':'+mm;
  },

  /* ---- Alarm acknowledgement / horn ---- */
  ackAlarm(k){ if(this.alarms[k]){ this.ack[k]=true;
    const h=this.alarmHist.filter(x=>x.k===k&&x.tAck===null)[0]; if(h) h.tAck=this.t; } },
  ackAll(){ for(const k in this.alarms) this.ackAlarm(k); this.silenced=true; },
  silence(){ this.silenced=true; },
  unacked(){ let n=0; for(const k in this.alarms) if(!this.ack[k]) n++; return n; },
  hornActive(){ if(this.silenced) return false;
    for(const k in this.alarms) if(this.alarms[k].l==='a'&&!this.ack[k]) return true; return false; },

  /* ---- IG log book ---- */
  logEntry(reason){
    const fans=(this.eq.fan1?'1':'')+(this.eq.fan2?(this.eq.fan1?'+2':'2'):'');
    this.igLog.unshift({tm:this.clock(), day:Math.floor(this.t/86400)+1, op:this.op, reason:reason||'',
      o2:this.o2Sup, valid:this.o2Valid, p:Math.round(this.press), q:Math.round(this.flow),
      fans:fans||'—', boiler:Math.round(this.boiler*100), igg:this.igg.state,
      worst:this.worstTankO2(), tAir:this.tAir, temp:this.igTemp, seal:Math.round(this.eq.sealW),
      sour:this.cargoSour});
    if(this.igLog.length>240) this.igLog.pop();
  },

  /* ---- Start interlocks ----
     Returns null when allowed, otherwise the reason. strict=true ignores the interlock bypass. */
  permit(act,strict){
    if(!this.interlocks&&!strict) return null;
    const e=this.eq;
    if(act==='fan1'||act==='fan2'){
      if(!e.power) return _('No electric supply — the blower cannot be started');
      if(this.trip) return _('Plant is tripped ({0}) — reset the trip first', this.trip);
      if(!this.fanAir){
        if(!e.scrubPump||e.scrubW<SET.scrubLo) return _('No / low scrubber water flow ({0}%) — blower start interlock', Math.round(e.scrubW));
        if(!(e.uptake>0.5||this.igg.state==='run')) return _('No gas source (flue gas valve shut) — blower start interlock');
      }
      if(!e.sealPump||e.sealW<SET.sealLo) return _('Deck water seal supply / level insufficient — blower start interlock');
      return null;
    }
    if(act==='deckiso'){
      if(this.flow>100&&!this.fanAir){
        if(!this.o2Valid) return _('O₂ analyser not verified — gas quality unknown, deck isolating valve LOCKED');
        if(this.o2Sup>SET.o2Deliver) return _('Supply O₂ {0}% > 5% — deck isolating valve LOCKED (vent the gas to atmosphere)', this.o2Sup.toFixed(1));
      }
      return null;
    }
    if(act==='igg'){
      if(!e.power) return _('No electric supply — the IGG cannot be started');
      if(!this.igg.fuel) return _('IGG fuel supply is shut');
      if(!e.scrubPump) return _('No sea water for IGG cooling / washing (sea water pump stopped)');
      return null;
    }
    if(act.indexOf('tank:')===0){
      const id=+act.slice(5), P=this.permits[id];
      if(P&&!P.void) return _('{0} — ENCLOSED SPACE ENTRY PERMIT ACTIVE: tank isolated, branch valve locked', this.tanks[id-1].name);
      return null;
    }
    return null;
  },

  /* ---- IGG helpers ---- */
  iggTrip(why){ const G=this.igg; G.trip=why; G.state='trip'; G.run=false; G.st=0;
    this.event('TRIP',_('IGG {0} — generator stopped', why),'t'); },
  iggStart(){ const G=this.igg; G.trip=null; G.run=true; G.st=0; if(G.state==='trip') G.state='off'; },
  iggStop(){ const G=this.igg; G.run=false; G.state='off'; G.st=0; this.event('IGG',_('Generator stopped'),'i'); },
  iggStateTxt(){ return ({off:_('OFF'),purge:_('PURGING'),ignite:_('IGNITION'),run:_('RUNNING'),trip:'TRIP'})[this.igg.state]||'—'; },

  /* ---- Analyser ---- */
  calibrate(){ const an=this.an;
    if(!an.on||!this.eq.power){ this.event(_('ANALYSER'),_('Calibration not possible — analyser off / no power'),'w'); return false; }
    if(an.warm<0.999){ this.event(_('ANALYSER'),_('Calibration not possible — analyser not warmed up yet ({0}%)', Math.round(an.warm*100)),'w'); return false; }
    an.cal=true; this.faults.o2Sensor=false;
    this.event(_('ANALYSER'),_('Zero + span (20.9%) calibration completed — reading verified'),'i'); return true; },

  /* ---- Cargo pump helpers ---- */
  startPump(i,sp){ const p=this.pumps[i-1]; if(!p)return;
                   p.trip=null; p.run=true; p.speed=(sp===undefined?0.85:sp); },
  stopPump(i){ const p=this.pumps[i-1]; if(p){ p.run=false; p.speed=0; } },
  setPumps(n,sp){ this.pumps.forEach((p,k)=>{ if(k<n){ p.trip=null; p.run=true; p.speed=(sp===undefined?0.85:sp); }
                                              else { p.run=false; p.speed=0; } }); },
  allPumpsOff(){ this.pumps.forEach(p=>{ p.run=false; p.speed=0; }); this.strip.run=false; },
  runningPumps(){ return this.pumps.filter(p=>p.run).length; },
  igMarginOK(){ return this.cargoQ<200 || this.flow >= this.cargoQ; },

  /* ---- Tank helpers ---- */
  tankBy(n){ return this.tanks.filter(t=>t.name===n)[0]; },
  openTanks(){ return this.tanks.filter(t=>t.valve>0.05); },
  /** the tank being worked on (first open branch), otherwise 1P */
  active(){ return this.openTanks()[0] || this.tanks[0]; },
  cargoTanks(){ return this.tanks.filter(t=>!t.slop); },
  slopTanks(){ return this.tanks.filter(t=>t.slop); },
  anyTankValveOpen(){ return this.tanks.some(t=>t.valve>0.05); },
  avgTankO2(){ const o=this.openTanks(); return o.length? o.reduce((a,t)=>a+t.o2,0)/o.length : this.tanks[0].o2; },
  worstTankO2(){ return Math.max.apply(null,this.tanks.map(t=>t.o2)); },
  totalCargo(){ return this.tanks.reduce((a,t)=>a+t.vol*t.level,0); },
  lel(t){ return t.hc/SET.lelHC*100; },
  /** set the pressure of the main and of every tank — scenario set-up */
  setPress(p){ this.press=p; this.tanks.forEach(t=>{ t.press=p; t.conn=t.valve>0.05; }); }
};
