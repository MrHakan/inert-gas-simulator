// Page skeleton. The splash screen is in the HTML page itself.
import { _ } from '../i18n.js';

export function mount(){
  document.body.insertAdjacentHTML('beforeend', `
<div id="app">
  <!-- ============ TOP BAR ============ -->
  <div id="topbar">
    <div class="brand">
      <div class="logo"></div>
      <div>IGS SIMULATOR<small>${_('Inert Gas System · Training Module')}</small></div>
    </div>
    <div class="sep"></div>
    <div id="modeChip"><span class="dot"></span><span id="modeTxt">${_('SYSTEM READY')}</span></div>
    <div id="mobBtns">
      <button class="tbtn" id="mobL" title="${_('Lessons')}" aria-label="${_('Lessons')}">☰</button>
      <button class="tbtn" id="mobR" title="${_('Instruments and controls')}" aria-label="${_('Instruments and controls')}">⚙</button>
    </div>
    <div class="spacer"></div>
    <button class="tbtn" id="btnFlam" title="${_('Flammability diagram')}">🔥 <span class="hl">${_('Flammability Diagram')}</span></button>
    <button class="tbtn" id="btnRef" title="${_('Quick reference')}">📋 <span class="hl">${_('Reference')}</span></button>
    <button class="tbtn" id="btnQuiz" title="${_('Quiz')}">🎓 <span class="hl">${_('Quiz')}</span></button>
    <button class="tbtn" id="btnReport" title="${_('Session report / IG log book')}">📒 <span class="hl">${_('Report')}</span></button>
    <button class="tbtn on" id="btnSnd" title="${_('Audible alarm ON (click to turn off)')}">🔊</button>
    <div class="sep"></div>
    <button class="tbtn" id="btnHelp" title="${_('Help')}">?</button>
  </div>
  <!-- ============ MAIN BODY ============ -->
  <div id="main">
    <!-- ---------- LEFT: TRAINING MODULES ---------- -->
    <div class="pane" id="left">
      <div class="pane-h">
        <span>${_('Training Program')}</span>
        <span class="spacer"></span>
        <span id="progPct" style="color:var(--cyan);font-size:10px">${_('{0}%', 0)}</span>
      </div>
      <div class="pane-b" id="modList"></div>
      <div style="padding:9px 12px;border-top:1px solid var(--line);background:#0a1220;flex:0 0 auto">
        <div style="font-size:10px;color:var(--muted);margin-bottom:5px;display:flex;justify-content:space-between">
          <span>${_('COMPLETION')}</span><span id="doneCnt">0 / 0</span>
        </div>
        <div style="height:5px;background:#132238;border-radius:3px;overflow:hidden">
          <i id="doneFill" style="display:block;height:100%;width:0;background:linear-gradient(90deg,#0891b2,#5eead4);transition:width .35s"></i>
        </div>
        <div class="leftfoot"><span id="bestQuiz">${_('Test: —')}</span><button class="cbtn2" id="btnResetProg" title="${_('Delete the saved progress, test score and session history')}">${_('Reset progress')}</button></div>
      </div>
    </div>
    <!-- ---------- CENTER: 3D SCENE ---------- -->
    <div id="center">
      <canvas id="gl"></canvas>
      <div id="labels"></div>
      <div id="tip"></div>
      <div id="hud">
        <span id="stageBadge">${_('Ready')}</span>
        <div class="hud-card" id="hudCard">
          <h4><span id="hudIcon">⚓</span><span id="hudTitle">${_('IGS 3D Training Simulator')}</span></h4>
          <p id="hudText">${_('Select a lesson from the menu on the left. Drag with the mouse to rotate the 3D scene, use the wheel to zoom, and click a label to see equipment information.')}</p>
        </div>
      </div>
      <div id="viewbar">
        <button class="vbtn on" id="vLabels" title="${_('Labels (L)')}">🏷</button>
        <button class="vbtn on" id="vCut" title="${_('Cutaway view (C)')}">◧</button>
        <button class="vbtn on" id="vFlow" title="${_('Gas flow (F)')}">💨</button>
        <button class="vbtn" id="vWire" title="${_('Wireframe (W)')}">◇</button>
        <button class="vbtn" id="vSea" title="${_('Sea / waves (S)')}">🌊</button>
        <button class="vbtn" id="vScene" title="${_('Schematic / Ship view (G)')}">🚢</button>
        <button class="vbtn" id="vReset" title="${_('Reset camera (R)')}">⟳</button>
      </div>
      <div id="legend">
        <b>${_('Gas Color Code')}</b>
        <div><i style="background:#7c8697"></i>${_('Flue gas (raw, hot)')}</div>
        <div><i style="background:#3ee0c8"></i>${_('Inert gas (scrubbed, &lt;5% O₂)')}</div>
        <div><i style="background:#fb923c"></i>${_('Hydrocarbon vapor')}</div>
        <div><i style="background:#e2f2ff"></i>${_('Fresh air (21% O₂)')}</div>
        <div><i style="background:#5b8fd6"></i>${_('Sea water / sealing water')}</div>
      </div>
      <div id="camstrip"></div>
      <div id="playbar">
        <button class="pbtn" id="pPrev" title="${_('Previous step')}">⏮</button>
        <button class="pbtn primary" id="pPlay" title="${_('Play / Pause')}">▶</button>
        <button class="pbtn" id="pNext" title="${_('Next step')}">⏭</button>
        <div id="progWrap">
          <div id="progLbl"><span id="progName">${_('No lesson selected')}</span><span id="progStep">–</span></div>
          <div id="progBar"><i id="progFill"></i></div>
        </div>
        <div class="spd">
          <button data-s="0.5">0.5×</button>
          <button data-s="1" class="on">1×</button>
          <button data-s="2">2×</button>
          <button data-s="4">4×</button>
        </div>
        <button class="pbtn" id="pInfo" title="${_('Lesson notes')}">📖</button>
      </div>
    </div>
    <!-- ---------- RIGHT: INSTRUMENT PANEL ---------- -->
    <div class="pane" id="right">
      <div class="pane-h" style="padding:7px 10px">
        <div class="tabs"><button class="tab on" id="tabBmon">${_('Monitoring')}</button><button class="tab" id="tabBctl">${_('Control')}</button></div>
        <span class="spacer"></span>
        <span id="clk" style="font-size:10px;color:var(--muted);font-variant-numeric:tabular-nums">00:00</span>
      </div>
      <div class="pane-b" id="tabCtl" style="display:none"></div>
      <div class="pane-b" id="tabMon">
        <div class="sect">
          <h5>${_('Plant Parameters')}</h5>
          <div class="gauges">
            <div class="gauge" id="g-o2"><div class="gl">${_('Supply O₂')}</div><div class="gv"><span id="v-o2">20.9</span><span class="gu">%</span></div><div class="gbar"><i id="b-o2"></i></div></div>
            <div class="gauge" id="g-press"><div class="gl">${_('Deck Pressure')}</div><div class="gv"><span id="v-press">0</span><span class="gu">mmWG</span></div><div class="gbar"><i id="b-press"></i></div></div>
            <div class="gauge" id="g-temp"><div class="gl">${_('IG Temperature')}</div><div class="gv"><span id="v-temp">28</span><span class="gu">°C</span></div><div class="gbar"><i id="b-temp"></i></div></div>
            <div class="gauge" id="g-flow"><div class="gl">${_('Gas Flow')}</div><div class="gv"><span id="v-flow">0</span><span class="gu">m³/h</span></div><div class="gbar"><i id="b-flow"></i></div></div>
            <div class="gauge" id="g-scr"><div class="gl">${_('Scrubber Water')}</div><div class="gv"><span id="v-scr">0</span><span class="gu">%</span></div><div class="gbar"><i id="b-scr"></i></div></div>
            <div class="gauge" id="g-seal"><div class="gl">${_('Water Seal Lvl.')}</div><div class="gv"><span id="v-seal">100</span><span class="gu">%</span></div><div class="gbar"><i id="b-seal"></i></div></div>
          </div>
        </div>
        <div class="sect">
          <h5>${_('Equipment Status')}</h5>
          <div class="eqlist" id="eqList"></div>
        </div>
        <div class="sect">
          <h5>${_('Cargo Pumps — Steam Turbine')}</h5>
          <div class="phead"><span>${_('Pump')}</span><span>${_('Speed')}</span><span>rpm</span><span></span></div>
          <div class="pumpgrid" id="pumpList"></div>
          <div class="gauges" style="margin-top:9px">
            <div class="gauge" id="g-cargo"><div class="gl">${_('Cargo Flow')}</div><div class="gv"><span id="v-cargo">0</span><span class="gu">m³/h</span></div><div class="gbar"><i id="b-cargo"></i></div></div>
            <div class="gauge" id="g-steam"><div class="gl">${_('Steam Pressure')}</div><div class="gv"><span id="v-steam">100</span><span class="gu">%</span></div><div class="gbar"><i id="b-steam"></i></div></div>
          </div>
        </div>
        <div class="sect">
          <h5>${_('Cargo Tanks — Atmosphere (P / S)')}</h5>
          <div class="tankgrid" id="tankList"></div>
          <div style="display:flex;gap:10px;margin-top:7px;font-size:9.5px;color:var(--muted);flex-wrap:wrap">
            <span>${_('▮ bar = O₂ %')}</span><span>${_('▬ underline = cargo level')}</span><span>${_('■ = branch valve')}</span>
          </div>
        </div>
        <div class="sect">
          <h5>${_('Trend — O₂ / Pressure')}</h5>
          <canvas id="trend" width="600" height="200"></canvas>
          <div style="display:flex;gap:12px;margin-top:6px;font-size:10px;color:var(--muted)">
            <span style="display:flex;align-items:center;gap:5px"><i style="width:10px;height:2px;background:#38bdf8;display:inline-block"></i>O₂ %</span>
            <span style="display:flex;align-items:center;gap:5px"><i style="width:10px;height:2px;background:#f59e0b;display:inline-block"></i>${_('Pressure mmWG')}</span>
            <span style="display:flex;align-items:center;gap:5px"><i style="width:10px;height:2px;background:#fb923c;display:inline-block"></i>HC %</span>
          </div>
        </div>
        <div class="sect">
          <h5>${_('Alarm &amp; Event Log')}</h5>
          <div class="alhdr"><button id="alAck" title="${_('Acknowledge all active alarms (ACK)')}">${_('ACKNOWLEDGE')}</button><button id="alSil" title="${_('Silence the horn until the next alarm')}">${_('SILENCE')}</button><button id="alHist" title="${_('Alarm history')}">${_('HISTORY')}</button></div>
          <div class="alarms" id="alarmList"><div class="no-al">${_('No active alarms')}</div></div>
        </div>
      </div>
    </div>
  </div>
</div>
<div id="printArea"></div>
<!-- ============ MODAL ============ -->
<div id="modal">
  <div class="mbox">
    <div class="mhead"><h3 id="mTitle">${_('Title')}</h3><button class="x" id="mClose">×</button></div>
    <div class="mbody doc" id="mBody"></div>
    <div class="mfoot" id="mFoot"></div>
  </div>
</div>
`);
}
