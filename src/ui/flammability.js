// Flammability diagram
import { clamp } from '../engine/math.js';
import { _ } from '../i18n.js';

/** Paths through the diagram: points (HC %, O₂ %), colour, name, dangerous, pixels aside so that two paths do not cover each other */
const PATHS=[
  [[[0,20.9],[0.3,12],[0.4,4.5]],'#8cc4e8',_('Inerting')],
  [[[0.4,4.5],[5,4.2],[9,4.0]],'#2fd6bd',_('Loading: cargo vapour fills the ullage')],
  [[[9,4.0],[4,4.1],[1.5,4.2]],'#e9e3d2',_('Purging with inert gas'),false,13],
  [[[1.5,4.2],[1.0,12],[0.5,20.9]],'#7bcf95',_('Gas freeing with air')],
  [[[9,4.0],[6,12],[3,20.9]],'#ff5f52',_('DANGEROUS: ventilating without purging first'),true]
];
/** The paths by number, below the diagram, where they cannot run into each other */
export const flamKey=()=>'<ol class="fkey">'+PATHS.map(([,c,n])=>'<li><i style="background:'+c+'"></i>'+n+'</li>').join('')+'</ol>';

export function drawFlam(cv,tank){
  const k=window.devicePixelRatio||1, W=cv.clientWidth, H=Math.round(W*0.66), g=cv.getContext('2d');
  if(!W) return;
  if(cv.width!==Math.round(W*k)){ cv.width=Math.round(W*k); cv.height=Math.round(H*k); }
  g.setTransform(k,0,0,k,0,0); g.clearRect(0,0,W,H);
  const m={l:46,r:12,t:12,b:42}, X=hc=>m.l+hc/16*(W-m.l-m.r), Y=o2=>H-m.b-o2/22*(H-m.t-m.b);
  const text=(s,x,y,col='#b9bec1',align='left',bold='')=>{ g.fillStyle=col; g.textAlign=align; g.font=bold+'13px "Plex Condensed",sans-serif'; g.fillText(s,x,y); };
  const line=(pts,col,w=1,dash=[])=>{ g.strokeStyle=col; g.lineWidth=w; g.setLineDash(dash); g.beginPath(); pts.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](X(x),Y(y))); g.stroke(); g.setLineDash([]); };

  for(let v=0;v<=16;v+=2){ line([[v,0],[v,22]],'#2c3238'); text(v,X(v),H-m.b+17,'#a7adb1','center'); }
  for(let v=0;v<=20;v+=5){ line([[0,v],[16,v]],'#2c3238'); text(v,m.l-7,Y(v)+4,'#a7adb1','right'); }
  text(_('Hydrocarbon — % by volume'),(m.l+W-m.r)/2,H-6,undefined,'center');
  g.save(); g.translate(13,(m.t+H-m.b)/2); g.rotate(-Math.PI/2); text(_('Oxygen — % by volume'),0,0,undefined,'center'); g.restore();

  // flammable zone: LEL ~1%, UEL ~10%, critical O2 ~11%
  g.beginPath(); [[1,20.9],[10,20.9],[6.5,11],[1,11]].forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](X(x),Y(y))); g.closePath();
  g.fillStyle='rgba(255,95,82,.20)'; g.fill(); g.strokeStyle='#ff5f52'; g.lineWidth=1.5; g.stroke();
  text(_('FLAMMABLE ZONE'),X(7.35),Y(18.6),'#ffb3ac','center','600 ');
  line([[0,11],[16,11]],'#f3b63f',1.3,[6,4]); text(_('Critical O₂ 11%'),X(15.9),Y(11)-6,'#f3b63f','right');
  line([[0,8],[16,8]],'#b9bec1',1.3,[3,3]); text(_('IGS safety limit 8%'),X(15.9),Y(8)-6,undefined,'right');

  PATHS.forEach(([pts,col,,bad,aside=0],i)=>{
    g.save(); g.translate(0,aside);
    line(pts,col,2.5,bad?[7,5]:[]);
    const [a,b]=pts.slice(-2), ang=Math.atan2(Y(b[1])-Y(a[1]),X(b[0])-X(a[0]));
    g.fillStyle=col; g.beginPath(); g.moveTo(X(b[0]),Y(b[1]));
    [-0.4,0.4].forEach(d=>g.lineTo(X(b[0])-11*Math.cos(ang+d),Y(b[1])-11*Math.sin(ang+d))); g.closePath(); g.fill();
    const p=pts[1]; g.beginPath(); g.arc(X(p[0]),Y(p[1]),9,0,7); g.fill(); text(i+1,X(p[0]),Y(p[1])+4.5,'#16191c','center','600 '); g.restore();
  });
  // present state of the tank
  g.font='600 13px "Plex Condensed",sans-serif';
  const x=X(clamp(tank.hc,0,16)), y=Y(clamp(tank.o2,0,22)), right=x<W-110;
  g.beginPath(); g.arc(x,y,6,0,7); g.fillStyle='#fff'; g.fill(); g.strokeStyle='#16191c'; g.lineWidth=2; g.stroke();
  const s=_('Tank {0} now', tank.name), w=g.measureText(s).width+16, bx=right?x+14:x-14-w, by=Math.min(y+6,H-m.b-24);
  g.fillStyle='#ebe4d2'; g.fillRect(bx,by,w,22); text(s,bx+8,by+15.5,'#1a1c1e','left','600 ');
}
