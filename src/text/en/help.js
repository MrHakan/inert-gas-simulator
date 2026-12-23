// Help window.
export default `
<h4>The screen</h4>
<p>The lesson stands under the 3D view: what to do now, the equipment it is about and the values that change there. The panel on the right has two tabs: <b>Monitoring</b> shows the plant, <b>Control</b> operates it. On a phone the same panels are behind the four buttons at the bottom.</p>
<p>Ivory plates carry the names of the equipment. Blue marks what is selected or can be operated. Amber and red appear only when something is not normal; open and running equipment is shown filled, shut and stopped equipment as an outline. On the scale of an instrument the lighter part is the normal range.</p>
<h4>3D view controls</h4>
<table><tr><th>Action</th><th>Control</th></tr>
<tr><td>Rotate</td><td>Drag with the left button or one finger</td></tr>
<tr><td>Pan</td><td>Right button / Shift + drag</td></tr>
<tr><td>Zoom</td><td>Mouse wheel or two fingers</td></tr>
<tr><td>Equipment information</td><td>Click a label or the model</td></tr></table>
<h4>Keyboard shortcuts</h4>
<table><tr><th>Key</th><th>Function</th></tr>
<tr><td><code>Space</code></td><td>Play / Pause</td></tr>
<tr><td><code>← →</code></td><td>Previous / next step</td></tr>
<tr><td><code>L</code></td><td>Labels</td></tr><tr><td><code>C</code></td><td>Cutaway view</td></tr>
<tr><td><code>F</code></td><td>Gas flow animation</td></tr><tr><td><code>W</code></td><td>Wireframe</td></tr>
<tr><td><code>G</code></td><td>Plant line / ship</td></tr>
<tr><td><code>S</code></td><td>Sea / waves</td></tr><tr><td><code>R</code></td><td>Reset the camera</td></tr>
<tr><td><code>Esc</code></td><td>Close the window</td></tr></table>
<h4>Free operation and assessment</h4>
<p>The <b>CONTROL</b> tab at the top of the right-hand panel is a complete operating station: valves, blowers, <b>inert gas generator (IGG)</b>, <b>O₂ analyser</b> (warm-up / calibration), cargo pumps, steam dump, tank branch valves, operating mode, preset states, <b>cargo type and day/night temperature cycle</b>, <b>enclosed space entry permit</b> and fault injection. Your first command starts an <b>assessment session</b>: rule violations cost points and an entry is made in the <b>IG log book</b> every simulated hour; <b>Report</b> shows the score breakdown, the log book and the alarm history (it can be printed or copied).</p>
<p><b>Interlocks:</b> starting a blower (scrubber water, water seal, gas source, power), opening the deck isolating valve (verified analyser + O₂ ≤ 5%), starting the IGG (fuel, sea water) and opening the branch valve of a tank with an entry permit are interlocked as on a real plant. The instructor can bypass the interlocks; every bypass costs points.</p>
<p><b>Alarms:</b> a critical alarm sounds the horn (the speaker button at the top switches it off). <b>ACKNOWLEDGE (ACK)</b> silences the horn; the indication stays until the alarm condition is removed. <b>HISTORY</b> lists the times raised / acknowledged / cleared.</p>
<p><b>Tank pressures:</b> tanks with an open branch valve equalise with the deck main; a tank with its valve shut (isolated) carries its own pressure and breathes with the temperature. Click a tank in the plan to read its pressure; a red frame means that its P/V valve is open or that it is under vacuum.</p>
<p><b>Saved progress:</b> completed lessons, best test score, view preferences and session results are kept in this browser; the button at the bottom left resets them.</p>
<h4>Structure of the program</h4>
<ul><li><b>Lesson notes</b> — theory, tables and rules</li>
<li><b>System tour</b> — the camera travels between the items of equipment and the gas flow is animated</li>
<li><b>Procedure</b> — you carry out the steps one by one and the system responds realistically</li>
<li><b>Simulation</b> — you watch operations such as inerting, purging and discharge</li>
<li><b>Fault scenario</b> — you diagnose the fault and decide on the response</li>
<li><b>Scenario</b> — 10 abnormal situations: high O₂, high/low pressure, vacuum, turbine trip, analyser failure, blackout, freezing, H₂S</li>
<li><b>Test</b> — a 33-question assessment, pass mark 70%</li></ul>
<div class="note">This simulator is for training only. On board, the ship's own <b>IGS operating manual</b>, the checklists and the company procedures always govern.</div>`;
