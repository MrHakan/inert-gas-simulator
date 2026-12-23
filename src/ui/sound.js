// Alarm sounds
import { _ } from '../i18n.js';
import { SIM } from '../sim/sim.js';
import { icon } from './icons.js';
import { $ } from './state.js';
import { STORE } from './store.js';

/* ---------------------------------------------------------------------------
   SOUND — alarm horn and warning chime (WebAudio; after the first user gesture)
   ------------------------------------------------------------------------- */
export const SND={
  on:true, ctx:null, osc:null, gain:null, tick:null, phase:0,
  ensure(){
    if(!this.ctx){ try{ const AC=window.AudioContext||window.webkitAudioContext; if(AC) this.ctx=new AC(); }catch(e){ this.ctx=null; } }
    if(this.ctx&&this.ctx.state==='suspended'){ try{ this.ctx.resume(); }catch(e){} }
  },
  ready(){ return this.on&&!!this.ctx&&this.ctx.state==='running'; },
  hornSet(on){
    on=!!on&&this.ready();
    if(on&&!this.osc){
      try{
        const c=this.ctx; this.osc=c.createOscillator(); this.gain=c.createGain();
        this.osc.type='triangle'; this.osc.frequency.value=660; this.gain.gain.value=0.0001;
        this.osc.connect(this.gain); this.gain.connect(c.destination); this.osc.start();
        this.gain.gain.linearRampToValueAtTime(0.07,c.currentTime+0.06);
        this.tick=setInterval(()=>{ if(!this.osc)return; this.phase^=1;
          this.osc.frequency.setValueAtTime(this.phase?880:660,this.ctx.currentTime); },260);
      }catch(e){ this.osc=null; }
    } else if(!on&&this.osc){
      try{ const c=this.ctx, o=this.osc, g=this.gain;
        g.gain.linearRampToValueAtTime(0.0001,c.currentTime+0.06);
        setTimeout(()=>{ try{ o.stop(); o.disconnect(); g.disconnect(); }catch(e){} },90);
      }catch(e){}
      clearInterval(this.tick); this.osc=null; this.gain=null; this.tick=null;
    }
  },
  beep(f,dur,vol){
    if(!this.ready())return;
    try{ const c=this.ctx,o=c.createOscillator(),g=c.createGain();
      o.type='sine'; o.frequency.value=f||880; g.gain.value=vol||0.05;
      o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime+(dur||0.12)); }catch(e){}
  },
  chime(){ this.beep(988,0.09,0.045); setTimeout(()=>this.beep(1319,0.12,0.045),110); },
  update(){ this.hornSet(SIM.hornActive()); },
  toggle(){
    this.on=!this.on; if(!this.on) this.hornSet(false); else this.ensure();
    this.show(); STORE.put('sound',this.on);
  },
  show(){ const b=$('btnSnd'); b.querySelector('.ico').outerHTML=icon(this.on?'sound':'mute'); b.setAttribute('aria-pressed',this.on);
    b.title=this.on?_('Audible alarm ON (click to turn off)'):_('Audible alarm OFF (click to turn on)'); }
};
['pointerdown','keydown'].forEach(ev=>window.addEventListener(ev,()=>SND.ensure(),{passive:true}));
SIM.onAlarm=l=>{ if(l==='w') SND.chime(); };
