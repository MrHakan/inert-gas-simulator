// MONITORING tab: gauges, equipment, pumps, tanks, alarms, trend
import { PICK } from '../engine/labels.js';
import { clamp } from '../engine/math.js';
import { _ } from '../i18n.js';
import { STATIONS } from '../models/layout.js';
import { PLANT, SET } from '../plant/index.js';
import { SIM } from '../sim/sim.js';
import { VALVES } from '../sim/valves.js';
import { $, H } from './state.js';
import { gotoCam, showPartInfo } from './view.js';

/* ---------------------------------------------------------------------------
   RIGHT PANEL — instruments
   ------------------------------------------------------------------------- */
function gaugeSet(id,val,txt,lo,hi,warnLo,warnHi,alarmLo,alarmHi,inv){
  const g=$('g-'+id), v=$('v-'+id), b=$('b-'+id);
  if(!g)return;
  v.textContent=txt;
  const f=clamp((val-lo)/(hi-lo),0,1);
  b.style.width=(f*100)+'%';
  let st='';
  if((alarmHi!=null&&val>alarmHi)||(alarmLo!=null&&val<alarmLo)) st='alarm';
  else if((warnHi!=null&&val>warnHi)||(warnLo!=null&&val<warnLo)) st='warn';
  else st='ok';
  g.className='gauge '+st;
  b.style.background = st==='alarm'?'#ef4444':(st==='warn'?'#f59e0b':'#22c55e');
}
export function renderPanel(){
  const e=SIM.eq;
  gaugeSet('o2',SIM.o2Sup,SIM.o2Sup.toFixed(1),0,21,null,SET.o2Deliver,null,SET.o2AlarmHi);
  if(!SIM.o2Valid){ $('v-o2').textContent='---'; $('g-o2').className='gauge warn'; $('b-o2').style.width='0%'; }
  gaugeSet('press',SIM.press,Math.round(SIM.press),-900,2200,SET.pressLo,PLANT.gauge.pressWarn,PLANT.gauge.pressAlarm,SET.pressHi);
  gaugeSet('temp',SIM.igTemp,SIM.igTemp.toFixed(0),0,100,null,50,null,SET.tempHi);
  gaugeSet('flow',SIM.flow,Math.round(SIM.flow),0,PLANT.gauge.flow,null,null,null,null);
  gaugeSet('scr',e.scrubW,Math.round(e.scrubW),0,100,SET.scrubLo,null,SET.scrubLo*0.62,null);
  gaugeSet('seal',e.sealW,Math.round(e.sealW),0,100,SET.sealLo,null,SET.sealLo*0.55,null);
  $('g-flow').className='gauge'+(SIM.flow>100?' ok':'');

  // equipment status
  const eqs=[
    [_('Boiler load'), Math.round(SIM.boiler*100)+'%', SIM.boiler>0.6?'on':(SIM.boiler>0.35?'mid':'')],
    [_('Steam demand'), Math.round(SIM.steamDemand*100)+'%', SIM.steamDemand>0.95?'mid':'on'],
    [_('Steam dump valve'), Math.round(SIM.steamDump*100)+'%', SIM.steamDump>0.05?'on':''],
    [_('Flue gas valve'), vTxt('uptake'), vCls('uptake')],
    [_('Scrubber water pump'), e.scrubPump?_('RUNNING'):_('STOPPED'), e.scrubPump?'on':''],
    [_('IG Blower No.1'), e.fan1?_('RUNNING'):_('STOPPED'), e.fan1?'on':''],
    [_('IG Blower No.2'), e.fan2?_('RUNNING'):_('STOPPED'), e.fan2?'on':''],
    [_('Blower mode'), SIM.fanAir?_('FRESH AIR'):_('INERT GAS'), SIM.fanAir?'mid':'on'],
    [_('Gas regulating valve'), vTxt('reg'), vCls('reg')],
    [_('Pressure control'), SIM.regAuto?(_('AUTO {0}', Math.round(SIM.pressSP))):_('MANUAL'), SIM.regAuto?'on':'mid'],
    [_('Atmospheric vent'), vTxt('vent'), vCls('vent')],
    [_('Water seal supply'), e.sealPump?_('OPEN'):_('SHUT'), e.sealPump?'on':''],
    [_('Non-return valve'), vTxt('nonret'), vCls('nonret')],
    [_('Deck isolating'), vTxt('deckiso'), vCls('deckiso')],
    ['Mast riser', vTxt('mast'), vCls('mast')],
    [_('P/V breaker liquid'), Math.round(e.pvbW)+'%', e.pvbW>60?'on':(e.pvbW>45?'mid':'')],
    [_('IG generator (IGG)'), SIM.iggStateTxt()+(SIM.igg.state==='run'?' '+_('{0}%', Math.round(SIM.igg.load*100)):''),
      SIM.igg.state==='run'?'on':(SIM.igg.state==='off'?'nt':(SIM.igg.state==='trip'?'':'mid'))],
    [_('O₂ analyser'), SIM.o2Valid?_('VERIFIED'):(SIM.an.on&&e.power?(SIM.an.warm<0.999?_('WARMING UP {0}%', Math.round(SIM.an.warm*100)):_('CALIBRATE')):_('OFF')),
      SIM.o2Valid?'on':(SIM.an.on&&e.power?'mid':'')],
    [_('Air temperature'), SIM.tAir.toFixed(0)+'°C · '+SIM.clock(), 'nt'],
    [_('Cargo type'), SIM.cargoSour?_('SOUR (H₂S)'):_('SWEET'), SIM.cargoSour?'mid':'nt'],
    [_('Interlocks'), SIM.interlocks?_('ACTIVE'):_('BYPASS'), SIM.interlocks?'on':'']
  ];
  $('eqList').innerHTML=eqs.map(x=>
    '<div class="eq"><span class="en">'+x[0]+'</span><span class="es '+x[2]+'">'+x[1]+'</span></div>').join('');

  renderPumps();
  renderTanks();

  const hh=String(Math.floor(SIM.t/3600)%24).padStart(2,'0');
  const mm=String(Math.floor(SIM.t/60)%60).padStart(2,'0');
  $('clk').textContent=hh+':'+mm;
}
/* --- cargo pumps panel --- */
function renderPumps(){
  let h='';
  SIM.pumps.forEach(p=>{
    const cls=p.trip?'trip':(p.run?'on':'');
    const w=Math.round(clamp(p.rpm/4300,0,1)*100);
    h+='<div class="prow '+cls+'" data-p="'+p.id+'" title="'+(p.trip||(_('Capacity {0} m³/h', p.cap)))+'">'+
       '<span class="pn">'+p.name+'</span>'+
       '<span class="pb"><i style="width:'+w+'%;background:'+(p.trip?'#ef4444':(p.run?'#22c55e':'#334'))+'"></i></span>'+
       '<span class="prpm">'+Math.round(p.rpm)+'</span>'+
       '<span class="pst'+(p.run?' on':'')+'">'+(p.trip?'TRIP':(p.run?_('RUN'):_('STOP')))+'</span></div>';
  });
  const sr=SIM.strip.run;
  h+='<div class="prow'+(sr?' on':'')+'"><span class="pn">STRIP</span>'+
     '<span class="pb"><i style="width:'+(sr?100:0)+'%;background:'+(sr?'#22c55e':'#334')+'"></i></span>'+
     '<span class="prpm">'+(sr?SIM.strip.cap:0)+'</span>'+
     '<span class="pst'+(sr?' on':'')+'">'+(sr?_('RUN'):_('STOP'))+'</span></div>';
  $('pumpList').innerHTML=h;
  $('pumpList').querySelectorAll('.prow[data-p]').forEach(r=>{
    r.onclick=()=>{ gotoCam('pump'+r.dataset.p); showPartInfo('pumps',true); };
  });
  gaugeSet('cargo',SIM.cargoQ,Math.round(SIM.cargoQ),0,PLANT.gauge.cargo,null,null,null,null);
  const gc=$('g-cargo');
  if(gc) gc.className='gauge'+(SIM.cargoQ>200?(SIM.flow>=SIM.cargoQ?' ok':' alarm'):'');
  gaugeSet('steam',SIM.steamP*100,Math.round(SIM.steamP*100),0,100,80,null,60,null);
}
/* --- cargo tanks: port/starboard pair per station --- */
function renderTanks(){
  let h='<div class="tkhead"><span></span><span>'+_('Port (P)')+'</span><span>'+_('Starboard (S)')+'</span></div>';
  STATIONS.forEach(st=>{
    h+='<div class="trow2'+(st.slop?' slop':'')+'"><span class="tst">'+st.lbl+'</span>';
    [st.p,st.s].forEach(idx=>{
      const t=SIM.tanks[idx];
      const col = t.o2<=SET.o2TankMax?'#22c55e':(t.o2<12?'#f59e0b':'#ef4444');
      const P=SIM.permits[t.id], pm=!!(P&&!P.void);
      const pk=clamp((t.press+700)/2700,0,1)*100;
      const pc=t.press<SET.pvVac?'vac':(t.press<SET.pressLo?'lo':(t.press>SET.pvOpen?'hi':''));
      h+='<span class="thalf'+(PICK.sel==='tank'+t.id?' sel':'')+(pm?' pm':'')+'" data-t="'+t.id+'" '+
         'title="'+_('{0} · O₂ {1}% · HC {2}% · H₂S {3} ppm · P {4} mmWG{5} · full {6}% · {7}{8}', t.name, t.o2.toFixed(1), t.hc.toFixed(1), Math.round(t.h2s), Math.round(t.press), t.valve>0.05?'':' '+_('(isolated)'), Math.round(t.level*100), t.valve>0.05?_('valve open'):_('valve shut'), pm?' '+_('· ENTRY PERMIT ACTIVE'):'')+
         '">'+
         '<i class="tvd'+(t.valve>0.05?' open':'')+'"></i>'+
         '<span class="tb"><i style="width:'+clamp(t.o2/21*100,3,100)+'%;background:'+col+'"></i>'+
         '<u style="width:'+Math.round(t.level*100)+'%"></u><em class="tpk '+pc+'" style="left:'+pk.toFixed(0)+'%"></em></span>'+
         '<span class="to" style="color:'+col+'">'+t.o2.toFixed(1)+'</span></span>';
    });
    h+='</div>';
  });
  $('tankList').innerHTML=h;
  $('tankList').querySelectorAll('.thalf').forEach(r=>{
    r.onclick=()=>{ PICK.sel='tank'+r.dataset.t; gotoCam('tank'+r.dataset.t); };
  });
}
function vTxt(k){ const v=VALVES[k]; if(!v)return '—';
  return v.open>0.9?_('OPEN'):(v.open<0.08?_('SHUT'):_('{0}%', Math.round(v.open*100))); }
function vCls(k){ const v=VALVES[k]; if(!v)return '';
  return v.open>0.9?'on':(v.open<0.08?'':'mid'); }
export function renderAlarms(){
  const act=[]; for(const k in SIM.alarms) act.push(Object.assign({k},SIM.alarms[k]));
  let h='';
  if(act.length){
    h+=act.sort((a,b)=>(a.l==='a'?0:1)-(b.l==='a'?0:1)).map(a=>{
      const ak=!!SIM.ack[a.k];
      return '<div class="al '+a.l+(ak?'':' new')+'"><span class="bd">'+(a.l==='a'?'⛔':'⚠')+'</span><span class="ms">'+H(a.m)+'</span>'+
             (ak?'<span class="akd">ACK</span>':'<button class="akb" data-ack="'+a.k+'" title="'+_('Acknowledge the alarm (ACK)')+'">ACK</button>')+'</div>';
    }).join('');
  }
  h+=SIM.log.slice(0,14).map(l=>
    '<div class="al '+(l.lvl||'i')+'"><span class="tm">'+l.tm+'</span><span class="ms"><b class="bd">'+H(l.tag)+'</b> '+H(l.msg)+'</span></div>').join('');
  $('alarmList').innerHTML = h || '<div class="no-al">'+_('No active alarms')+'</div>';
  $('alarmList').querySelectorAll('[data-ack]').forEach(b=>{ b.onclick=()=>{ SIM.ackAlarm(b.dataset.ack); renderAlarms(); }; });
  const un=SIM.unacked(), ab=$('alAck'), sb=$('alSil');
  if(ab){ ab.classList.toggle('hot',un>0); ab.textContent=un?_('ACKNOWLEDGE ({0})', un):_('ACKNOWLEDGE'); }
  if(sb){ sb.classList.toggle('on',SIM.silenced&&act.length>0); sb.textContent=SIM.hornActive()?_('SILENCE 🔔'):_('SILENCE'); }
}
SIM.onEvent=renderAlarms;

export function drawTrend(){
  const cv=$('trend'), ctx=cv.getContext('2d');
  const W=cv.width, H=cv.height;
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#080e1a'; ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='#16243a'; ctx.lineWidth=1;
  for(let k=1;k<4;k++){ const y=H*k/4; ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
  const h=SIM.hist;
  if(h.length<2){
    ctx.fillStyle='#5a6f8e'; ctx.font='12px Segoe UI'; ctx.textAlign='center';
    ctx.fillText(_('Collecting data…'),W/2,H/2); return;
  }
  const n=h.length;
  const line=(get,col,mn,mx,w)=>{
    ctx.strokeStyle=col; ctx.lineWidth=w||2; ctx.beginPath();
    h.forEach((p,i)=>{
      const x=i/(n-1)*W, y=H-clamp((get(p)-mn)/(mx-mn),0,1)*(H-6)-3;
      i?ctx.lineTo(x,y):ctx.moveTo(x,y);
    });
    ctx.stroke();
  };
  // 8% reference line
  ctx.setLineDash([4,3]); ctx.strokeStyle='rgba(34,197,94,.5)'; ctx.lineWidth=1;
  const y8=H-(8/21)*(H-6)-3;
  ctx.beginPath(); ctx.moveTo(0,y8); ctx.lineTo(W,y8); ctx.stroke(); ctx.setLineDash([]);
  // gradient fill under the O2 curve
  const gA=ctx.createLinearGradient(0,0,0,H);
  gA.addColorStop(0,'rgba(56,189,248,.22)'); gA.addColorStop(1,'rgba(56,189,248,0)');
  ctx.beginPath();
  h.forEach((p,i)=>{ const x=i/(n-1)*W, y=H-clamp(p.o2/21,0,1)*(H-6)-3; i?ctx.lineTo(x,y):ctx.moveTo(x,y); });
  ctx.lineTo(W,H); ctx.lineTo(0,H); ctx.closePath();
  ctx.fillStyle=gA; ctx.fill();
  line(p=>p.p,'#f59e0b',-500,2000,1.6);
  line(p=>p.hc,'#fb923c',0,16,1.6);
  line(p=>p.o2,'#38bdf8',0,21,2.2);
}
