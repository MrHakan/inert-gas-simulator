// Main loop and boot
import { animateNodes } from './engine/animate.js';
import { CAM } from './engine/camera.js';
import { buildFlows, updateFlows } from './engine/flowfx.js';
import { initRenderer, prepare, render, resize, showNoPicture } from './engine/render.js';
import { _ } from './i18n.js';
import { buildSchematic } from './models/schematic.js';
import { buildShip } from './models/ship.js';
import { syncFlows } from './sim/flows.js';
import { SIM } from './sim/sim.js';
import './ui/buttons.js';
import { renderCtl } from './ui/controls.js';
import { buildModList, curLesson, loadLesson, nextStep, renderWatch } from './ui/lessons.js';
import { drawTrend, renderAlarms, renderPanel } from './ui/monitor.js';
import { scoreStep } from './ui/session.js';
import { SND } from './ui/sound.js';
import { $, UIST } from './ui/state.js';
import { lastLesson, restoreProgress } from './ui/store.js';
import { applyVis, setPanel, showTab } from './ui/view.js';

let lastT=0, uiAcc=0, panelAcc=0;
function loop(ts){
  requestAnimationFrame(loop);
  const now=ts*0.001;
  if(now-lastT<0.0105) return;                     // a 120 Hz display gets every second picture, that saves battery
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
    const blocked = s.manual || s.choices;           // a decision waits for "Continue", so that the explanation can be read
    if(!blocked){
      let go=false;
      if(s.until){ if(s.until(SIM)&&UIST.stepT>3) go=true;      // long enough to be read, even when the goal is already met
         else if(s.dur&&UIST.stepT>s.dur*3.4) go=true; }
      else if(UIST.stepT>(s.dur||6)) go=true;
      if(go) nextStep();
    }
  }

  CAM.step(dt);
  animateNodes(dt,T);
  updateFlows(dt*UIST.speed);
  resize();
  render(dt);

  panelAcc+=dt;
  if(panelAcc>0.22){ panelAcc=0; renderWatch();
    if(UIST.tab==='ctl') renderCtl(); else { renderPanel(); drawTrend(); } }
  uiAcc+=dt;
  if(uiAcc>0.9){ uiAcc=0; renderAlarms(); }
}

/** draw: false runs the simulator without a picture (tests) */
export async function boot(draw=true){
  const steps=[
    [_('Modelling the plant line…'),buildSchematic],
    [_('Building the ship section model…'),buildShip],
    [_('Connecting the scrubber water circuit…'),buildFlows],
    [_('Preparing the graphics…'),()=>draw&&initRenderer().catch(err=>{
        console.error(err);
        showNoPicture(_('This device supports neither WebGPU nor WebGL 2, so the 3D view cannot be shown. Lessons and controls work.'));
     })],
    [_('Starting the process simulation…'),()=>{ SIM.init(); restoreProgress(); }],
    [_('Loading the training modules…'),buildModList],
    [_('Ready.'),async()=>{
        applyVis(); resize();
        const ll=lastLesson(); loadLesson(ll.m,ll.l,false); setPanel('mon'); showTab('lesson'); renderPanel(); renderAlarms();
        SIM.event(_('SYSTEM'),_('IGS training simulator started'),'i');
        syncFlows(); CAM.step(0); animateNodes(0,0); updateFlows(0);
        await prepare(UIST.scene);
        setTimeout(()=>prepare(UIST.scene==='ship'?'schem':'ship'),4000);
     }]
  ];
  for(const [i,[text,run]] of steps.entries()){
    $('bootSt').textContent=text;
    $('bootBar').style.width=((i+1)/steps.length*100)+'%';
    await new Promise(done=>setTimeout(done,20));      // lets the browser draw the progress
    await run();
  }
  $('boot').style.opacity='0';
  setTimeout(()=>{ $('boot').style.display='none'; },650);
  requestAnimationFrame(loop);
}
