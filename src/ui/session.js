// Assessment session
import { _ } from '../i18n.js';
import { SET } from '../plant/index.js';
import { SIM } from '../sim/sim.js';
import { openReport } from './report.js';
import { SND } from './sound.js';
import { STORE, updateBestQuiz } from './store.js';

/* ---------------------------------------------------------------------------
   ASSESSMENT SESSION — scoring of free operation
   ------------------------------------------------------------------------- */
export const RULES={
  o2ops :{pts:10,t:_('Cargo operation in a non-inert tank (O₂ > 8%)')},
  plo   :{pts:5, t:_('Deck pressure < {0} mmWG for 10 min during a cargo operation', SET.pressLo)},
  pv    :{pts:3, t:_('Tank P/V valve lifted (overpressure) — at most 5 times')},
  pvb   :{pts:8, t:_('P/V breaker operated')},
  vac   :{pts:10,t:_('Vacuum / air ingress through the vacuum relief')},
  trip  :{pts:10,t:_('Automatic shutdown (trip) triggered')},
  bypass:{pts:5, t:_('Operation carried out with an interlock bypassed')},
  ack   :{pts:2, t:_('Critical alarm not acknowledged for more than 10 minutes')},
  permit:{pts:20,t:_('Tank atmosphere / isolation broken while an entry permit was active')},
  o2sup :{pts:5, t:_('Gas with O₂ > 5% delivered to deck for 5 min')},
  seal  :{pts:5, t:_('Water seal supply off for 30 min while the tanks were inert')},
  flam  :{pts:15,t:_('Tank atmosphere entered the FLAMMABLE zone (O₂ > 11%, HC 1-10%)')},
  h2s   :{pts:5, t:_('Venting / ventilation continued for 15 min during an H₂S alarm')}
};
export const SESSION={on:false,ended:false,t0:0,pen:[],last:{},flags:{},once:{},acc:{},ops:{},startClock:'',realStart:0};
export function sessionStart(){
  Object.assign(SESSION,{on:true,ended:false,t0:SIM.t,pen:[],last:{},flags:{tc:SIM.tripCount||0},once:{},acc:{},ops:{},
                         startClock:SIM.clock(),realStart:Date.now()});
  SIM.igLog=[]; SIM.logEntry(_('session started'));
  SIM.event(_('SESSION'),_('Assessment session started — your operation is being scored (deductions from 100 points)'),'i');
}
export function sessionScore(){ return Math.max(0,100-SESSION.pen.reduce((a,p)=>a+p.pts,0)); }
export function sessionGrade(s){ return s>=90?_('EXCELLENT'):(s>=75?_('GOOD'):(s>=60?_('SATISFACTORY'):_('UNSATISFACTORY'))); }
export function sessionEnd(){
  if(!SESSION.on){ openReport(); return; }
  SESSION.on=false; SESSION.ended=true; SESSION.tEnd=SIM.t;
  SIM.logEntry(_('session ended'));
  const sc=sessionScore();
  const ss=STORE.get('sessions',[]);
  ss.unshift({when:new Date().toISOString(),score:sc,grade:sessionGrade(sc),dur:Math.round(SIM.t-SESSION.t0),
              pens:SESSION.pen.length,ops:Object.keys(SESSION.ops).filter(k=>SESSION.ops[k]>60)});
  STORE.put('sessions',ss.slice(0,12)); updateBestQuiz();
  SIM.event(_('SESSION'),_('Session completed — score {0} ({1})', sc, sessionGrade(sc)),'i');
  openReport();
}
export function ctlUser(){ if(!SESSION.on&&!SESSION.ended) sessionStart(); }
function pen(code,extra){
  if(!SESSION.on)return; const R=RULES[code]; if(!R)return;
  SESSION.pen.push({t:SIM.t,tm:SIM.clock(),code,pts:R.pts,msg:R.t+(extra?' — '+extra:'')});
  SIM.event(_('SCORE'),'−'+R.pts+' · '+R.t+(extra?' ('+extra+')':''),'w');
}
export function guard(act){
  const why=SIM.permit(act,false);
  if(why){ SIM.event(_('INTERLOCK'),why,'w'); SND.beep(330,0.25,0.06); return false; }
  const strict=SIM.permit(act,true);
  if(strict){ SIM.event(_('BYPASS'),_('Interlock bypassed: {0}', strict),'w'); pen('bypass',strict.slice(0,70)); }
  return true;
}
export function scoreStep(dt){
  if(!SESSION.on||dt<=0)return;
  const S=SESSION, s=SIM, e=s.eq, now=s.t;
  const cool=(code,sec)=>{ if(S.last[code]&&now-S.last[code]<sec) return false; S.last[code]=now; return true; };
  S.ops[s.op]=(S.ops[s.op]||0)+dt;
  const cargoOp = s.op==='discharge'||s.op==='load'||s.op==='cow';
  // R1 — cargo operation in a non-inert tank
  if(cargoOp) s.tanks.forEach(t=>{
    if(t.valve>0.05&&t.o2>SET.o2TankMax&&(t.level>0.02||s.op==='load')&&!S.once['o2ops'+t.id]){
      S.once['o2ops'+t.id]=true; pen('o2ops',_('{0} O₂ {1}%', t.name, t.o2.toFixed(1))); } });
  // R2 — low pressure during a cargo operation (timed)
  if(cargoOp&&s.press<SET.pressLo){ S.acc.plo=(S.acc.plo||0)+dt;
    if(S.acc.plo>600&&cool('plo',1800)) pen('plo',Math.round(s.press)+' mmWG'); } else S.acc.plo=0;
  // R3/R4 — P/V valve and breaker
  const pvNow=s.press>SET.pvOpen||s.tanks.some(t=>t.valve<=0.05&&t.press>SET.pvOpen);
  if(pvNow&&!S.flags.pv&&cool('pv',900)&&S.pen.filter(p=>p.code==='pv').length<5) pen('pv',Math.round(s.press)+' mmWG');
  S.flags.pv=pvNow;
  const pvbNow=s.press>SET.pvbOpen;
  if(pvbNow&&!S.flags.pvb&&cool('pvb',900)) pen('pvb',Math.round(s.press)+' mmWG');
  S.flags.pvb=pvbNow;
  // R5 — vacuum / air ingress
  const vacNow=s.press<SET.pvVac||s.airIn>500||s.tanks.some(t=>t.valve<=0.05&&t.press<SET.pvVac);
  if(vacNow&&!S.flags.vac&&cool('vac',1200)) pen('vac',Math.round(s.press)+' mmWG');
  S.flags.vac=vacNow;
  // R6 — automatic shutdown
  const tc=s.tripCount||0; if(tc>(S.flags.tc||0)) pen('trip',s.trip||''); S.flags.tc=tc;
  // R8 — unacknowledged critical alarm
  for(const k in s.alarms){
    if(s.alarms[k].l==='a'&&!s.ack[k]){ S.acc['ack'+k]=(S.acc['ack'+k]||0)+dt;
      if(S.acc['ack'+k]>600&&!S.once['ack'+k]){ S.once['ack'+k]=true; pen('ack',s.alarms[k].m.slice(0,48)); } }
  }
  for(const k in S.acc) if(k.indexOf('ack')===0&&!s.alarms[k.slice(3)]) delete S.acc[k];
  // R9 — entry permit violation
  for(const id in s.permits){ const P=s.permits[id];
    if(P.void&&P.why!==_('expired')&&!S.once['pm'+id]){ S.once['pm'+id]=true; pen('permit',s.tanks[id-1].name+' — '+P.why); } }
  // R10 — off-spec gas to deck
  const badGas=s.flow>100&&e.deckiso>0.05&&!s.fanAir&&s.o2Sup>SET.o2Deliver;
  if(badGas){ S.acc.o2sup=(S.acc.o2sup||0)+dt; if(S.acc.o2sup>300&&cool('o2sup',1800)) pen('o2sup',_('O₂ {0}%', s.o2Sup.toFixed(1))); }
  else S.acc.o2sup=0;
  // R11 — water seal supply
  const inert=s.tanks.some(t=>t.o2<SET.o2TankMax&&t.hc>0.5);
  if(inert&&!e.sealPump&&e.sealW<SET.sealLo){ S.acc.seal=(S.acc.seal||0)+dt;
    if(S.acc.seal>1800&&cool('seal',7200)) pen('seal',_('level {0}%', Math.round(e.sealW))); } else S.acc.seal=0;
  // R12 — flammable zone
  s.tanks.forEach(t=>{ const fl=t.o2>11&&t.hc>=1&&t.hc<=10;
    if(fl&&!S.once['flam'+t.id]){ S.once['flam'+t.id]=true; pen('flam',_('{0} O₂ {1}% / HC {2}%', t.name, t.o2.toFixed(1), t.hc.toFixed(1))); } });
  // R13 — carrying on during an H₂S alarm
  if(s.alarms.h2s){ S.acc.h2s=(S.acc.h2s||0)+dt; if(S.acc.h2s>900&&cool('h2s',3600)) pen('h2s'); } else S.acc.h2s=0;
}
