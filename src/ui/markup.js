// Page skeleton. The splash screen is in the HTML page itself.
import { _ } from '../i18n.js';
import { icon } from './icons.js';

/** The mark: the fire triangle with its oxygen side taken away */
export const MARK = '<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><path d="M4.5 26.5 16 5.5l11.5 21"/><path class="gone" d="M8 26.5h16"/></svg>';

const tool = (id, ico, text, title) => `<button class="tool" id="${id}" title="${title || text}" aria-label="${text}">${icon(ico)}<span>${text}</span></button>`;
const view = (id, ico, text, key) => `<button class="vbtn" id="${id}" title="${text} (${key})" aria-label="${text}" aria-keyshortcuts="${key}">${icon(ico)}</button>`;
const tab = (key, ico, text) => `<button data-tab="${key}">${icon(ico)}<span>${text}</span></button>`;

export function mount(){
  document.body.insertAdjacentHTML('beforeend', `
<div id="app">
  <header id="topbar">
    <div class="brand">${MARK}<div>IGS Simulator<small>${_('Inert Gas System')}</small></div></div>
    <div id="where"><span id="whereMod"></span><b id="whereLes"></b></div>
    <div id="alarmTop" role="status"></div>
    <button class="tool" id="btnMore" title="${_('More')}" aria-label="${_('More')}" aria-expanded="false" aria-controls="tools">${icon('more')}</button>
    <nav id="tools" aria-label="${_('Tools')}">
      ${tool('btnFlam', 'diagram', _('Flammability Diagram'))}
      ${tool('btnRef', 'reference', _('Reference'), _('Quick Reference Card'))}
      ${tool('btnQuiz', 'quiz', _('Quiz'))}
      ${tool('btnReport', 'report', _('Report'), _('Session report / IG log book'))}
      ${tool('btnSnd', 'sound', _('Alarm sound'))}
      ${tool('btnHelp', 'help', _('Help'))}
    </nav>
  </header>

  <nav id="left" aria-label="${_('Training Program')}">
    <div class="phead"><h2 class="cap">${_('Training Program')}</h2><span id="doneCnt"></span></div>
    <div class="meter"><i id="doneFill"></i></div>
    <div class="scroll" id="modList"></div>
    <div class="leftfoot"><span id="bestQuiz"></span><button class="btn small" id="btnResetProg" title="${_('Delete the saved progress, test score and session history')}">${_('Reset progress')}</button></div>
  </nav>

  <main id="center">
    <canvas id="gl"></canvas>
    <div id="labels"></div>
    <div id="strip">
      <div class="seg" id="vScene" role="group" aria-label="${_('View')}"><button data-scene="schem">${_('Plant line')}</button><button data-scene="ship">${_('Ship')}</button></div>
      <div id="camstrip" role="group" aria-label="${_('Go to equipment')}"></div>
    </div>
    <div id="viewbar" role="toolbar" aria-orientation="vertical" aria-label="${_('View options')}">
      ${view('vLabels', 'labels', _('Labels'), 'L')}
      ${view('vCut', 'cut', _('Cutaway view'), 'C')}
      ${view('vFlow', 'flow', _('Gas flow'), 'F')}
      ${view('vWire', 'wire', _('Wireframe'), 'W')}
      ${view('vSea', 'sea', _('Sea / waves'), 'S')}
      ${view('vReset', 'reset', _('Reset camera'), 'R')}
    </div>
    <div id="tip" role="region" aria-label="${_('Equipment information')}" hidden></div>
    <div id="legend">
      <span><i style="background:#7c756e"></i>${_('Flue gas')}</span>
      <span><i style="background:#2fd6bd"></i>${_('Inert gas')}</span>
      <span><i style="background:#ff8a2b"></i>${_('Hydrocarbon')}</span>
      <span><i style="background:#d6ecff"></i>${_('Air')}</span>
      <span><i style="background:#3f9cc0"></i>${_('Water')}</span>
    </div>
  </main>

  <section id="dock" aria-label="${_('Lesson')}">
    <div id="card">
      <div class="meta"><span id="stageBadge"></span><span id="progStep"></span></div>
      <h1 id="hudTitle"></h1>
      <p id="hudText" aria-live="polite"></p>
      <div id="hudAct"></div>
    </div>
    <div id="watch"></div>
    <div id="playbar">
      <button class="pbtn" id="pPrev" title="${_('Previous step')}" aria-label="${_('Previous step')}" aria-keyshortcuts="ArrowLeft">${icon('prev')}</button>
      <button class="pbtn" id="pPlay"></button>
      <button class="pbtn" id="pNext" title="${_('Next step')}" aria-label="${_('Next step')}" aria-keyshortcuts="ArrowRight">${icon('next')}</button>
      <div id="progBar"></div>
      <div class="seg" id="speed" role="group" aria-label="${_('Speed')}">${[0.5, 1, 2, 4].map(s => `<button data-s="${s}">${s}×</button>`).join('')}</div>
      <button class="btn small" id="pInfo">${icon('doc')}<span>${_('Lesson notes')}</span></button>
    </div>
  </section>

  <aside id="right" aria-label="${_('Instruments and controls')}">
    <div class="phead">
      <div class="seg" role="group" aria-label="${_('Panel')}"><button id="tabBmon" aria-controls="tabMon">${_('Monitoring')}</button><button id="tabBctl" aria-controls="tabCtl">${_('Control')}</button></div>
      <span id="clk" title="${_('Simulated time')}">00:00</span>
    </div>
    <div class="scroll" id="tabCtl"></div>
    <div class="scroll" id="tabMon">
      <section><h3 class="cap">${_('Instruments')}</h3><div id="instr"></div></section>
      <section id="alarmBox"><h3 class="cap">${_('Alarms')}</h3><div id="alarmList"></div>
        <div class="row"><button class="btn small" id="alAck">${_('Acknowledge all')}</button><button class="btn small" id="alSil">${_('Silence')}</button><button class="btn small" id="alHist">${_('History')}</button></div></section>
      <section><h3 class="cap">${_('Cargo tanks')}</h3><div id="tankList"></div></section>
      <section><h3 class="cap">${_('Equipment')}</h3><div id="eqList"></div></section>
      <section><h3 class="cap">${_('Cargo pumps')}</h3><div id="pumpList"></div></section>
      <section><h3 class="cap">${_('Trend — active tank')}</h3><canvas id="trend"></canvas><div id="trendKey"></div></section>
      <section><h3 class="cap">${_('Event log')}</h3><div id="logList"></div></section>
    </div>
  </aside>

  <nav id="tabs" aria-label="${_('Panels')}">
    ${tab('lesson', 'proc', _('Lesson'))}${tab('mon', 'gauge', _('Monitoring'))}${tab('ctl', 'controls', _('Control'))}${tab('prog', 'list', _('Program'))}
  </nav>
</div>
<div id="printArea"></div>
<dialog id="modal" aria-labelledby="mTitle">
  <div class="mhead"><h2 id="mTitle"></h2><button class="pbtn" id="mClose" title="${_('Close')}" aria-label="${_('Close')}">${icon('close')}</button></div>
  <div class="mbody doc" id="mBody" tabindex="-1" autofocus></div>
  <div class="mfoot" id="mFoot"></div>
</dialog>
`);
}
