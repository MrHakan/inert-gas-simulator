// Flammability diagram
import { clamp } from '../engine/math.js';
import { _ } from '../i18n.js';

export function drawFlam(cv,state){
  const ctx=cv.getContext('2d');
  const W=cv.width, H=cv.height, m={l:56,r:22,t:22,b:44};
  const gw=W-m.l-m.r, gh=H-m.t-m.b;
  const X=hc=>m.l+(hc/22)*gw;               // HC axis 0..22 %
  const Y=o2=>m.t+gh-(o2/22)*gh;            // O2 axis 0..22 %
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#080e1a'; ctx.fillRect(0,0,W,H);

  // grid
  ctx.strokeStyle='#16243a'; ctx.lineWidth=1; ctx.font='10px Segoe UI';
  ctx.fillStyle='#64789a';
  for(let v=0;v<=22;v+=2){
    ctx.beginPath(); ctx.moveTo(X(v),m.t); ctx.lineTo(X(v),m.t+gh); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(m.l,Y(v)); ctx.lineTo(m.l+gw,Y(v)); ctx.stroke();
    ctx.textAlign='center'; ctx.fillText(v,X(v),m.t+gh+15);
    ctx.textAlign='right'; ctx.fillText(v,m.l-7,Y(v)+3);
  }
  // axis titles
  ctx.fillStyle='#8ea3bf'; ctx.font='11px Segoe UI'; ctx.textAlign='center';
  ctx.fillText(_('Hydrocarbon — % by volume'),m.l+gw/2,H-9);
  ctx.save(); ctx.translate(14,m.t+gh/2); ctx.rotate(-Math.PI/2);
  ctx.fillText(_('Oxygen — % by volume'),0,0); ctx.restore();

  // flammable zone polygon: LEL ~1%, UEL ~10%, critical O2 ~11%
  const poly=[[1,20.9],[10,20.9],[6.5,11.0],[1,11.0]];
  ctx.beginPath();
  poly.forEach((p,i)=>{ const x=X(p[0]),y=Y(p[1]); i?ctx.lineTo(x,y):ctx.moveTo(x,y); });
  ctx.closePath();
  const gr=ctx.createLinearGradient(0,Y(21),0,Y(11));
  gr.addColorStop(0,'rgba(239,68,68,.45)'); gr.addColorStop(1,'rgba(245,158,11,.35)');
  ctx.fillStyle=gr; ctx.fill();
  ctx.strokeStyle='#ef4444'; ctx.lineWidth=1.6; ctx.stroke();
  ctx.fillStyle='#ffb4b4'; ctx.font='bold 11px Segoe UI'; ctx.textAlign='center';
  ctx.fillText(_('FLAMMABLE ZONE'),X(4.6),Y(16.4));

  // critical O2 line
  ctx.setLineDash([5,4]); ctx.strokeStyle='#f59e0b'; ctx.lineWidth=1.3;
  ctx.beginPath(); ctx.moveTo(m.l,Y(11)); ctx.lineTo(m.l+gw,Y(11)); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle='#f5c451'; ctx.font='10px Segoe UI'; ctx.textAlign='left';
  ctx.fillText(_('Critical O₂ 11%'),m.l+gw-96,Y(11)-6);

  // 8% safety line
  ctx.setLineDash([3,3]); ctx.strokeStyle='#22c55e';
  ctx.beginPath(); ctx.moveTo(m.l,Y(8)); ctx.lineTo(m.l+gw,Y(8)); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle='#6ee7a8'; ctx.fillText(_('IGS safety limit 8%'),m.l+6,Y(8)-6);

  // paths
  const path=(pts,col,dash,lbl)=>{
    ctx.strokeStyle=col; ctx.lineWidth=2.2; ctx.setLineDash(dash||[]);
    ctx.beginPath();
    pts.forEach((p,i)=>{ const x=X(p[0]),y=Y(p[1]); i?ctx.lineTo(x,y):ctx.moveTo(x,y); });
    ctx.stroke(); ctx.setLineDash([]);
    // arrow head
    const a=pts[pts.length-2], b=pts[pts.length-1];
    const ang=Math.atan2(Y(b[1])-Y(a[1]),X(b[0])-X(a[0]));
    ctx.beginPath(); ctx.moveTo(X(b[0]),Y(b[1]));
    ctx.lineTo(X(b[0])-9*Math.cos(ang-0.4),Y(b[1])-9*Math.sin(ang-0.4));
    ctx.lineTo(X(b[0])-9*Math.cos(ang+0.4),Y(b[1])-9*Math.sin(ang+0.4));
    ctx.closePath(); ctx.fillStyle=col; ctx.fill();
    if(lbl){ ctx.fillStyle=col; ctx.font='10px Segoe UI'; ctx.textAlign='left';
             ctx.fillText(lbl,X(b[0])+6,Y(b[1])-4); }
  };
  // A: the correct path — inerting (air → inert)
  path([[0,20.9],[0.3,12],[0.4,4.5]],'#38bdf8',null,_('① Inerting'));
  // B: loading (inert empty → inert loaded, HC rises)
  path([[0.4,4.5],[5,4.2],[9,4.0]],'#3ee0c8',null,_('② Loading / cargo'));
  // C: purging (HC falls, O2 stays low)
  path([[9,4.0],[4,4.1],[1.5,4.2]],'#a78bfa',null,_('③ Purging'));
  // D: gas freeing (with air, safe — below the flammable zone)
  path([[1.5,4.2],[1.0,12],[0.5,20.9]],'#22c55e',null,_('④ Gas freeing'));
  // E: DANGEROUS path — ventilating directly without purging
  path([[9,4.0],[6,12],[3,20.9]],'#ef4444',[6,4],_('✕ DANGEROUS'));

  // current tank state
  if(state){
    const x=X(clamp(state.hc,0,22)), y=Y(clamp(state.o2,0,22));
    ctx.beginPath(); ctx.arc(x,y,7,0,7); ctx.fillStyle='rgba(255,255,255,.16)'; ctx.fill();
    ctx.beginPath(); ctx.arc(x,y,4.5,0,7); ctx.fillStyle='#fff'; ctx.fill();
    ctx.strokeStyle='#38bdf8'; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle='#fff'; ctx.font='bold 10px Segoe UI'; ctx.textAlign='left';
    ctx.fillText('TANK 1',x+9,y+4);
  }
}
