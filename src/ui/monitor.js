// MONITORING panel: instruments, alarms, tanks, equipment, pumps, trend, event log.
// Colour is kept for what is not normal; open and running equipment is shown filled, shut and stopped equipment as an outline.
import { PICK } from '../engine/labels.js';
import { clamp } from '../engine/math.js';
import { _ } from '../i18n.js';
import { STATIONS } from '../models/layout.js';
import { SET } from '../plant/index.js';
import { SIM } from '../sim/sim.js';
import { VALVES } from '../sim/valves.js';
import { icon } from './icons.js';
import { instrument } from './instruments.js';
import { patch } from './patch.js';
import { $, H } from './state.js';
import { gotoCam } from './view.js';

const pct=v=>_('{0}%', Math.round(v*100));
const running=on=>on?[_('RUNNING'),'on']:[_('STOPPED'),''];
const valve=k=>{ const o=VALVES[k].open; return o>0.9?[_('OPEN'),'on']:o<0.08?[_('SHUT'),'']:[pct(o),'part']; };

/** [heading, [name, [text, state], camera], …]. States: on, '' off, part, info, warn, bad */
function equipment(){
  const e=SIM.eq, G=SIM.igg, an=SIM.an;
  return [
    [_('Gas source'),
      [_('Flue gas valve'),valve('uptake'),'uptake'],
      [_('Scrubber water pump'),running(e.scrubPump),'scrubber'],
      [_('IG Blower No.1'),running(e.fan1),'fan1'],
      [_('IG Blower No.2'),running(e.fan2),'fan2'],
      [_('Blower mode'),SIM.fanAir?[_('FRESH AIR'),'warn']:[_('INERT GAS'),'info'],'fan1'],
      [_('IG generator (IGG)'),[SIM.iggStateTxt()+(G.state==='run'?' '+pct(G.load):''),{run:'on',off:'',trip:'bad'}[G.state]??'part'],'igg']],
    [_('To the deck'),
      [_('Gas regulating valve'),valve('reg'),'reg'],
      [_('Pressure control'),SIM.regAuto?[_('AUTO {0}', Math.round(SIM.pressSP)),'info']:[_('MANUAL'),'info'],'reg'],
      [_('Atmospheric vent'),valve('vent'),'reg'],
      [_('Water seal supply'),e.sealPump?[_('OPEN'),'on']:[_('SHUT'),''],'seal'],
      [_('Non-return valve'),valve('nonret'),'nonret'],
      [_('Deck isolating'),valve('deckiso'),'deckiso'],
      ['Mast riser',valve('mast'),'mast'],
      [_('P/V breaker liquid'),[Math.round(e.pvbW)+'%',e.pvbW<50?'warn':'info'],'pvbreaker']],
    [_('Boiler and steam'),
      [_('Boiler load'),[pct(SIM.boiler),'info'],'boiler'],
      [_('Steam demand'),[pct(SIM.steamDemand),'info'],'steam'],
      [_('Steam dump valve'),SIM.steamDump>0.05?[pct(SIM.steamDump),'part']:[_('SHUT'),''],'steam']],
    [_('Measurement and safety'),
      [_('O₂ analyser'),SIM.o2Valid?[_('VERIFIED'),'on']:an.on&&e.power?[an.warm<0.999?_('WARMING UP {0}%', Math.round(an.warm*100)):_('CALIBRATE'),'warn']:[_('OFF'),''],'o2'],
      [_('Interlocks'),SIM.interlocks?[_('ACTIVE'),'on']:[_('BYPASS'),'bad'],null],
      [_('Cargo type'),SIM.cargoSour?[_('SOUR (H₂S)'),'warn']:[_('SWEET'),'info'],null],
      [_('Air temperature'),[SIM.tAir.toFixed(0)+' °C','info'],null]]
  ];
}
export function renderPanel(){
  patch($('instr'),['o2','press','flow','temp','scr','seal'].map(k=>instrument(k)).join(''));
  patch($('eqList'),equipment().map(([head,...rows])=>'<h4>'+head+'</h4>'+rows.map(([n,[t,s],cam])=>
    (cam?'<button class="eq" data-cam="'+cam+'">':'<div class="eq">')+'<span>'+n+'</span><span class="st '+s+'">'+t+'</span>'+(cam?'</button>':'</div>')).join('')).join(''));
  renderPumps();
  patch($('tankList'),tankPlan('mon'));
  $('clk').textContent=SIM.clock();
}
function renderPumps(){
  const row=(cam,name,rpm,f,txt,s)=>'<button class="eq pump" data-cam="'+cam+'"><span>'+name+'</span><span class="bar"><i style="width:'+Math.round(f*100)+'%"></i></span><span class="num">'+rpm+'</span><span class="st '+s+'">'+txt+'</span></button>';
  patch($('pumpList'),SIM.pumps.map(p=>row('pump'+p.id,p.name,Math.round(p.rpm)+' rpm',clamp(p.rpm/4300,0,1),p.trip?'TRIP':p.run?_('RUN'):_('STOP'),p.trip?'bad':p.run?'on':'')).join('')+
    row('pumps',_('Stripping'),(SIM.strip.run?SIM.strip.cap:0)+' m³/h',+SIM.strip.run,SIM.strip.run?_('RUN'):_('STOP'),SIM.strip.run?'on':'')+
    instrument('cargo')+instrument('steam'));
}
/* ---------------------------------------------------------------------------
   TANK PLAN — the tanks as they lie in the ship, seen from above, bow to the right
   ------------------------------------------------------------------------- */
/** use 'mon': choose a tank to look at it; 'ctl': open and shut its branch valve */
export function tankPlan(use){
  const sel=SIM.tanks[(/^tank(\d+)$/.exec(PICK.sel||'')?.[1]||SIM.active().id)-1];
  const cell=idx=>{
    const t=SIM.tanks[idx], open=t.valve>0.05, air=SIM.op==='gasfree'||t.hc<1&&t.o2>20, P=SIM.permits[t.id];
    const s=t.o2<=SET.o2TankMax||air?'':t.o2<11?'warn':'bad', press=!open&&(t.press<SET.pvVac||t.press>SET.pvOpen)?' bad':'';
    const vlv='<em class="vlv'+(open?' on':'')+'"></em>';
    return '<button class="tk '+s+press+(t===sel&&use==='mon'?' sel':'')+(P&&!P.void?' pm':'')+'" data-'+(use==='mon'?'t':'tk')+'="'+t.id+'"'+(use==='ctl'?' aria-pressed="'+open+'"':'')+
      ' title="'+tankLine(t)+'"><i style="height:'+Math.round(t.level*100)+'%"></i><span>'+t.name.replace('SLOP-','SL-')+''+(use==='mon'?vlv:'')+'</span><b>'+(use==='mon'?t.o2.toFixed(1):vlv)+'</b></button>';
  };
  return '<div class="plan"><div class="hull">'+STATIONS.map(st=>cell(st.p)).join('')+STATIONS.map(st=>cell(st.s)).join('')+'</div></div>'+
    (use==='mon'?'<p class="note1">'+_('Figure: O₂ %. Fill: cargo. Square: branch valve, filled when open.')+'</p><p class="tkline"><b>'+sel.name+'</b> '+tankLine(sel)+'</p>':'');
}
function tankLine(t){
  const P=SIM.permits[t.id];
  return _('O₂ {0}% · HC {1}% · H₂S {2} ppm · {3} mmWG · cargo {4}% · valve {5}', t.o2.toFixed(1), t.hc.toFixed(1), Math.round(t.h2s), Math.round(t.press), Math.round(t.level*100), t.valve>0.05?_('open'):_('shut (isolated)'))+
    (P&&!P.void?' · '+_('ENTRY PERMIT ACTIVE'):'');
}
$('tabMon').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b)return;
  if(b.dataset.t){ gotoCam('tank'+b.dataset.t); renderPanel(); }
  else if(b.dataset.ack){ SIM.ackAlarm(b.dataset.ack); renderAlarms(); }
  else if(b.dataset.cam) gotoCam(b.dataset.cam);
});
/* ---------------------------------------------------------------------------
   ALARMS AND EVENTS
   ------------------------------------------------------------------------- */
export function renderAlarms(){
  const act=Object.entries(SIM.alarms).map(([k,a])=>({k,...a})).sort((a,b)=>(b.l==='a')-(a.l==='a')||!!SIM.ack[a.k]-!!SIM.ack[b.k]);
  const mark=a=>icon(a.l==='a'?'alarm':'warn'), cls=a=>(a.l==='a'?'bad':'warn')+(SIM.ack[a.k]?'':' new');
  patch($('alarmList'),act.map(a=>'<div class="al '+cls(a)+'" data-key="'+a.k+'">'+mark(a)+'<span>'+H(a.m)+'</span>'+
    (SIM.ack[a.k]?'<small>'+_('acknowledged')+'</small>':'<button class="btn small" data-ack="'+a.k+'" title="'+_('Acknowledge the alarm (ACK)')+'">ACK</button>')+'</div>').join('')||
    '<p class="note1">'+_('No active alarms')+'</p>');
  const a=act[0], un=SIM.unacked();
  patch($('alarmTop'),a?'<button class="al '+cls(a)+'" data-do="alarms">'+mark(a)+'<span>'+H(a.m)+'</span>'+(act.length>1?'<small>+'+(act.length-1)+'</small>':'')+'</button>'+
    (un?'<button class="btn small" data-do="ack">'+_('Acknowledge')+'</button>':''):'<span class="quiet">'+_('No alarms')+'</span>');
  $('alAck').disabled=!un; $('alSil').disabled=!SIM.hornActive();
  const tone={a:'bad',t:'bad',w:'warn'};
  patch($('logList'),SIM.log.slice(0,14).map(l=>'<div class="ev '+(tone[l.lvl]||'')+'"><time>'+l.tm+'</time><span><b>'+H(l.tag)+'</b> '+H(l.msg)+'</span></div>').join(''));
}
SIM.onEvent=renderAlarms;

/* ---------------------------------------------------------------------------
   TREND
   ------------------------------------------------------------------------- */
const LINES=[['o2','O₂','%','#8cc4e8',0,21,v=>v.toFixed(1)],['p',_('Pressure'),'mmWG','#e9e3d2',-500,2000,Math.round],['hc','HC','%','#ff9a4a',0,21,v=>v.toFixed(1)]];
export function drawTrend(){
  const cv=$('trend'), g=cv.getContext('2d'), W=cv.width, H=cv.height, h=SIM.hist;
  g.clearRect(0,0,W,H);
  const Y=(v,lo,hi)=>H-clamp((v-lo)/(hi-lo),0,1)*(H-12)-6;
  g.lineWidth=2; g.strokeStyle='#31373d'; g.beginPath();
  for(let k=0;k<=3;k++){ const y=Math.round(Y(k*7,0,21)); g.moveTo(0,y); g.lineTo(W,y); } g.stroke();
  g.setLineDash([8,8]); g.strokeStyle='#8a9095'; g.beginPath(); const y8=Y(SET.o2TankMax,0,21); g.moveTo(0,y8); g.lineTo(W,y8); g.stroke(); g.setLineDash([]);
  g.fillStyle='#a7adb1'; g.font='24px "Plex Condensed",sans-serif'; g.fillText('O₂ '+_('{0}%', SET.o2TankMax),6,y8-8);
  if(h.length>1) for(const [k,,,col,lo,hi] of LINES){
    g.strokeStyle=col; g.lineWidth=k==='o2'?4:3; g.beginPath();
    h.forEach((p,i)=>g[i?'lineTo':'moveTo'](i/(h.length-1)*W,Y(p[k],lo,hi))); g.stroke();
  }
  const now=h.at(-1);
  patch($('trendKey'),LINES.map(([k,n,u,col,,,t])=>'<span><i style="background:'+col+'"></i>'+n+' <b>'+(now?t(now[k]):'–')+'</b> '+u+'</span>').join(''));
}
