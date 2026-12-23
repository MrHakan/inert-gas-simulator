// Main loop and boot
import { animateNodes } from './engine/animate.js';
import { buildGrid, buildSea } from './engine/backdrop.js';
import { CAM } from './engine/camera.js';
import { initParticles, updateParticles } from './engine/particles.js';
import { render, resize } from './engine/render.js';
import { _ } from './i18n.js';
import { FLOWS, L, flow } from './models/layout.js';
import { C } from './models/palette.js';
import { buildSchematic } from './models/schematic.js';
import { buildShip } from './models/ship.js';
import { syncFlows } from './sim/flows.js';
import { SIM } from './sim/sim.js';
import { renderCtl } from './ui/controls.js';
import { buildModList, curLesson, loadLesson, nextStep } from './ui/lessons.js';
import { drawTrend, renderAlarms, renderPanel } from './ui/monitor.js';
import { scoreStep } from './ui/session.js';
import { SND } from './ui/sound.js';
import { $, UIST } from './ui/state.js';
import { lastLesson, restoreProgress } from './ui/store.js';
import { applyVis, buildCamStrip } from './ui/view.js';

let lastT=0, uiAcc=0, panelAcc=0;
function loop(ts){
  requestAnimationFrame(loop);
  const now=ts*0.001;
  let dt=Math.min(now-lastT||0.016,0.1);
  lastT=now;
  const T=now;

  /* simulation time (time compression) */
  const simDt=dt*SIM.timeScale*UIST.speed*(UIST.playing?1:0.12);
  SIM.step(simDt);
  syncFlows();
  scoreStep(simDt);
  SND.update();

  /* lesson step player */
  const L=curLesson();
  if(L&&L.steps&&UIST.step>=0&&UIST.playing){
    const s=L.steps[UIST.step];
    UIST.stepT+=dt*UIST.speed;
    const blocked = s.manual || (s.choices&&UIST.answered===null);
    if(!blocked){
      let go=false;
      if(s.until){ if(s.until(SIM)) go=true; else if(s.dur&&UIST.stepT>s.dur*3.4) go=true; }
      else if(UIST.stepT>(s.dur||6)) go=true;
      if(go) nextStep();
    }
  }

  CAM.step(dt);
  animateNodes(dt,T);
  updateParticles(dt*UIST.speed,T);
  resize();
  render(T);

  /* panels are rebuilt from scratch: not while the trainee holds a button in them, or the click would be lost */
  const held=$('right').matches(':active');
  panelAcc+=dt;
  if(panelAcc>0.22&&!held){ panelAcc=0;
    if(UIST.tab==='ctl'){ const ae=document.activeElement;
      if(!(ae&&$('tabCtl').contains(ae)&&(ae.tagName==='INPUT'||ae.tagName==='SELECT'))) renderCtl(); }
    else { renderPanel(); drawTrend(); } }
  uiAcc+=dt;
  if(uiAcc>0.9&&!held){ uiAcc=0; renderAlarms(); }
}

function boot(){
  const steps=[
    [_('Preparing the geometry engine…'),()=>{ initParticles(); buildGrid(); buildSea(); }],
    [_('Modelling the plant line…'),()=>{ buildSchematic(); }],
    [_('Building the ship section model…'),()=>{ buildShip(); }],
    [_('Connecting the scrubber water circuit…'),()=>{
        flow('scrubspray',[[L.scrubX-1.6,7.2,0],[L.scrubX-0.4,4.4,0.5],[L.scrubX+0.5,1.6,-0.4],[L.scrubX,1.1,0]],
             {type:'water',size:11,r:0.5,n:22,speed:0.9});
        FLOWS['scrubspray'].col=C.waterL;
     }],
    [_('Starting the process simulation…'),()=>{ SIM.init(); restoreProgress(); }],
    [_('Loading the training modules…'),()=>{ buildModList(); buildCamStrip(); }],
    [_('Ready.'),()=>{
        applyVis(); resize();
        const ll=lastLesson(); loadLesson(ll.m,ll.l);
        SIM.event(_('SYSTEM'),_('IGS training simulator started'),'i');
     }]
  ];
  let i=0;
  const run=()=>{
    if(i>=steps.length){
      $('boot').style.opacity='0';
      setTimeout(()=>{ $('boot').style.display='none'; },650);
      requestAnimationFrame(loop);
      return;
    }
    $('bootSt').textContent=steps[i][0];
    $('bootBar').style.width=((i+1)/steps.length*100)+'%';
    try{ steps[i][1](); }catch(err){ console.error('boot',i,err); $('bootSt').textContent=_('Error: {0}', err.message); }
    i++;
    setTimeout(run,110);
  };
  run();
}
boot();
