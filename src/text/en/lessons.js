// Lesson texts. Structure and logic: src/lessons/lessons.js. Step: [title, text] or {q, o:[[option, feedback]]}.
export default {
  m1:['Fundamentals', 'Why is inert gas needed?'],

  l1:{t:'The fire triangle and the tanker atmosphere',
    hud:['Fire Triangle',
      'Combustion needs three elements: fuel, oxygen and a source of ignition. The IGS breaks the triangle by removing the oxygen.'],
    doc:`<h4>Why is a crude oil tanker inerted?</h4>
   <p>A discharged cargo tank always contains <b>hydrocarbon vapour</b>. When this vapour mixes with air it forms an <b>explosive mixture</b> within a certain range. Most tanker accidents have happened in empty or partly empty tanks.</p>
   <table><tr><th>Concept</th><th>Typical value (crude oil)</th><th>Meaning</th></tr>
   <tr><td>LEL — Lower explosive limit</td><td>~1% vol. HC</td><td>Below this value the mixture is too lean to ignite</td></tr>
   <tr><td>UEL — Upper explosive limit</td><td>~10% vol. HC</td><td>Above this value the mixture is too rich to ignite</td></tr>
   <tr><td>Critical O₂ level</td><td>11% vol.</td><td>Below this O₂ level there is no ignition whatever the HC content</td></tr>
   <tr><td>Safety limit (IGS)</td><td><b>8% vol. O₂</b></td><td>The legal limit: 11% with a safety margin added</td></tr></table>
   <h4>Breaking the fire triangle</h4>
   <p>Removing every source of ignition is impossible in practice: static electricity, pyrophoric iron sulphide, a hot surface or an impact spark are always possible. The fuel cannot be removed either — the cargo itself is the fuel. That leaves a single controllable element: <b>OXYGEN</b>.</p>
   <div class="note"><b>The basic principle of the IGS:</b> keep the oxygen in the tank atmosphere below 8% and hold the tank at <b>positive pressure</b>, so that air cannot enter and no flammable mixture can form.</div>
   <h4>Why positive pressure?</h4>
   <p>If the tank atmosphere is held above atmospheric pressure, <b>air cannot leak in</b> through any opening; leakage is always outward. For that reason IGS tanks are always held above the regulatory minimum of <code>100 mmWG</code>; in service the LOW alarm is set at <code>200 mmWG</code>.</p>
   <div class="note warn"><b>Remember:</b> an inert atmosphere is <b>not breathable</b>. A tank at 8% O₂ is safe from fire but lethal to a human being. Entry into a tank that has not been gas freed is strictly forbidden.</div>`},

  l2:{t:'Flammability diagram and critical dilution',
    hud:['Flammability Diagram',
      'Follow the inerting, purging and gas freeing paths on the HC — O₂ diagram.'],
    doc:`<h4>Reading the diagram</h4>
   <p>The horizontal axis is the <b>hydrocarbon content (% vol.)</b> of the tank atmosphere, the vertical axis its <b>oxygen content (% vol.)</b>. The shaded area inside the triangle is the <b>flammable (explosive) zone</b>. The aim: never to PASS through this zone in any operation.</p>
   <ul>
   <li><b>Point A:</b> fresh-air, gas-free tank (O₂ 21%, HC 0%)</li>
   <li><b>Zone B:</b> loaded / inerted tank (O₂ &lt;8%, HC may be high)</li>
   <li><b>Critical dilution line:</b> the line followed when a point is diluted with fresh air. If that line runs TANGENT to the flammable zone it is dangerous.</li>
   </ul>
   <h4>The correct sequence — it saves lives</h4>
   <table><tr><th>Wrong</th><th>Right</th></tr>
   <tr><td>Admitting fresh air directly into an inerted tank. The dilution path crosses the flammable zone.</td>
       <td><b>Purge first</b> to bring the HC below 2%, <b>then</b> gas free.</td></tr>
   <tr><td>Loading cargo directly into a gas-free tank.</td>
       <td><b>Inert first</b> to bring the O₂ below 8%, then load.</td></tr></table>
   <div class="note"><b>Rule:</b> the only way to stay out of the flammable zone is to make every transition <b>through inert gas</b>. A direct air ↔ hydrocarbon transition is forbidden.</div>`},

  l3:{t:'Inert gas sources and composition',
    hud:['Gas Source',
      'Flue gas is the most common source. As the boiler load falls, the excess air raises the O₂.'],
    doc:`<h4>Three types of source</h4>
   <table><tr><th>Source</th><th>O₂ content</th><th>Use</th></tr>
   <tr><td><b>Boiler flue gas</b></td><td>2-5%</td><td>The most common on crude oil tankers. A free by-product.</td></tr>
   <tr><td><b>Inert gas generator</b> (IGG)</td><td>0.5-2%</td><td>Independent combustion unit. On product/chemical tankers, or where the boiler load varies.</td></tr>
   <tr><td><b>Nitrogen</b> (N₂ generator / tank)</td><td>&lt;0.5%</td><td>On chemical and LNG/LPG ships; where high purity is required.</td></tr></table>
   <h4>Typical composition of flue gas</h4>
   <dl class="kv">
   <dt>N₂ (nitrogen)</dt><dd>~77% — the main inert component</dd>
   <dt>CO₂</dt><dd>12-14%</dd>
   <dt>O₂</dt><dd>2-5% <span class="pill c">critical parameter</span></dd>
   <dt>SO₂</dt><dd>0.02-0.3% — depends on the sulphur in the fuel, corrosive</dd>
   <dt>CO, NOx, soot</dt><dd>traces — partly removed in the scrubber</dd>
   <dt>Temperature</dt><dd>200-350°C (sea water +4°C at the scrubber outlet)</dd></dl>
   <div class="note warn"><b>Relationship with boiler load:</b> when the boiler runs at low load, excess air is supplied for combustion; the O₂ in the flue gas can rise to 8-10%. The quality of the inert gas then deteriorates. The remedy: raise the boiler load (for example by opening the steam dump to the condenser) or use an IGG.</div>
   <div class="note dgr"><b>CO hazard:</b> poor combustion increases the carbon monoxide in the flue gas. CO is both toxic and flammable; it must be taken into account when measuring tank atmospheres.</div>`},

  l4:{t:'Regulatory requirements: SOLAS / FSS / ISGOTT',
    hud:['Regulatory Framework',
      'SOLAS II-2 Reg.4.5.5, FSS Code Chapter 15 and ISGOTT 6 define the IGS requirements.'],
    doc:`<h4>On which ships is it mandatory?</h4>
   <ul>
   <li><b>Crude oil tankers:</b> 8,000 DWT and above (built after 1 January 2016; before that 20,000 DWT).</li>
   <li>Every tanker that carries out crude oil washing (<b>COW</b>) — without exception.</li>
   <li>The scope has also been extended to tankers carrying products with a flash point &lt;60°C.</li>
   </ul>
   <h4>Plant performance requirements (FSS Code Ch.15)</h4>
   <table><tr><th>Parameter</th><th>Requirement</th></tr>
   <tr><td>O₂ of the supply gas</td><td><b>≤ 5% vol.</b></td></tr>
   <tr><td>O₂ of the tank atmosphere</td><td><b>≤ 8% vol.</b></td></tr>
   <tr><td>Tank pressure</td><td>Always <b>positive</b> — LOW alarm 200 mmWG, minimum 100 mmWG</td></tr>
   <tr><td>Blower capacity</td><td><b>≥ 125%</b> of the maximum discharge rate</td></tr>
   <tr><td>Backflow barrier</td><td>Water seal <b>+</b> non-return valve (2 independent)</td></tr>
   <tr><td>O₂ measurement</td><td>Fixed, continuous, <b>with a recorder</b></td></tr>
   <tr><td>Pressure measurement</td><td>Continuous indication + recording, repeated in the CCR</td></tr></table>
   <h4>Records and documentation</h4>
   <p>The O₂ content of every tank and the deck pressure are recorded. The cargo operation plan covers the status of the IGS. On the <b>Ship/Shore Safety Checklist</b> it is confirmed that the IGS is in working order.</p>
   <div class="note"><b>The most common inspection findings:</b> O₂ analyser not calibrated, water seal level alarm not tested, P/V breaker liquid level low, deck main drains blocked, alarm and trip tests not recorded.</div>`},

  m2:['System Components', '3D equipment tour'],

  l5:{t:'General flow diagram — end-to-end tour',
    hud:['System Tour',
      'Follow the whole line from the boiler to the tank. Each stop introduces a piece of equipment.'],
    steps:[
      ['Flue gas source',
       'The flue gas is taken from the uptake of the boiler. The isolating valve separates the plant from the engine room.'],
      ['Scrubber tower',
       'The gas is washed with sea water: it is cooled and the SO₂ and soot are removed. At the outlet the gas is clean and cool.'],
      ['Inert gas blowers',
       'Two centrifugal blowers deliver the gas to deck. Their capacity is at least 125% of the maximum discharge rate.'],
      ['Gas regulating valve and vent',
       'Until the gas quality is verified, the gas is not delivered to deck but released to atmosphere.'],
      ['Deck water seal',
       'The most critical safety element of the system: it prevents hydrocarbon gas from flowing back into the engine room.'],
      ['Non-return and deck isolating valves',
       'After the water seal the mechanical non-return valve forms the second barrier; the deck isolating valve separates the plant from the line.'],
      ['Deck main line',
       'The inert gas is distributed to all cargo tanks. Pressure measurement and the O₂ analyser are fitted on the line.'],
      ['P/V breaker',
       'The liquid-filled final safety device; it prevents excess pressure and vacuum if the tank P/V valves fail.'],
      ['Cargo tanks and P/V valves',
       'Every tank has its own branch valve and its own P/V relief valve.'],
      ['Mast riser',
       'Large gas volumes are released here during loading and gas freeing; the exit velocity is ≥30 m/s.']]},

  l6:{t:'Scrubber tower',
    hud:['Scrubber Tower',
      'The 300°C flue gas is washed with sea water: cooled and cleaned.'],
    doc:`<h4>Its duties</h4>
   <ol><li><b>Cooling:</b> the 200-350°C gas is brought down to about 4°C above the sea water temperature. Otherwise the deck line and the tank coating are damaged.</li>
   <li><b>SO₂ removal:</b> 90-95% of the sulphur dioxide is washed out. SO₂ + water = sulphurous/sulphuric acid → severe corrosion.</li>
   <li><b>Soot and particulate trapping:</b> soot builds up inside the tank, makes cleaning harder and creates a static electricity risk.</li></ol>
   <h4>Internal arrangement</h4>
   <ul><li><b>Venturi throat:</b> the gas is accelerated, giving intense contact with the water droplets.</li>
   <li><b>Spray nozzles:</b> sea water sprayed in stages.</li>
   <li><b>Packed bed / impingement plates:</b> increase the contact surface.</li>
   <li><b>Demister (droplet catcher):</b> stops the gas carrying water droplets; otherwise the blowers and the line are damaged.</li>
   <li><b>Overboard discharge:</b> the dirty wash water is discharged in accordance with MARPOL.</li></ul>
   <h4>Operational checks</h4>
   <div class="note"><b>Before starting up:</b> the sea water inlet and overboard valves must be open, the water flow and pressure confirmed, the drains empty, the sight glass clean and the demister free of blockage.</div>
   <div class="note dgr"><b>Loss of water = AUTOMATIC SHUTDOWN.</b> Without water to the scrubber the gas can be neither cooled nor washed. The system stops the blowers. Hot, acidic gas reaching the deck line destroys the line and the tank coating.</div>`},

  l7:{t:'Inert gas blowers',
    hud:['IG Blowers',
      'Two centrifugal blowers; combined capacity at least 125% of the maximum discharge rate.'],
    doc:`<h4>Design</h4>
   <dl class="kv">
   <dt>Number</dt><dd>2 sets, each 100% capacity (one standby); on some ships one blower can be switched to fresh-air mode</dd>
   <dt>Type</dt><dd>Centrifugal, with a corrosion-resistant coated impeller</dd>
   <dt>Capacity</dt><dd><b>13,150 m³/h</b> each — ≥ <b>125%</b> of the maximum cargo discharge rate (SOLAS)</dd>
   <dt>Discharge pressure</dt><dd>18.63 kPa (<b>1900 mmWG</b>) total static pressure; min. 10 kPa at the main control valve</dd>
   <dt>Material</dt><dd>Resistant to acidic condensate; the scroll casing is epoxy/rubber lined</dd></dl>
   <h4>Operating rules</h4>
   <ul><li>The scrubber water circuit must be running BEFORE a blower is started.</li>
   <li>After a blower is stopped the casing is rinsed with fresh water (about 1 m³/h for 5-10 minutes) and purged — this prevents corrosion from acidic condensate.</li>
   <li>Both blowers may be run together (discharge / gas freeing, where a high flow is needed).</li>
   <li>A blower stopping raises an alarm; losing a blower during discharge creates a serious <b>vacuum risk</b>.</li></ul>
   <div class="note warn"><b>A common mistake:</b> starting the blower while the gas regulating valve is left fully closed. The gas has nowhere to go, the blower heats up and the pressure rises. During start-up the gas is always released through the atmospheric vent line.</div>`},

  l8:{t:'Deck water seal and non-return valve',
    hud:['Water Seal',
      'The critical barrier that prevents hydrocarbon gas from flowing back into the engine room.'],
    doc:`<h4>Principle of operation</h4>
   <p>The gas enters through the down-comer BELOW the water level, passes through the water, leaves at the surface and continues from the dry side to the deck line. When a pressure builds up in the opposite direction (from the tank towards the engine room), the water column <b>physically blocks</b> the passage.</p>
   <h4>Types</h4>
   <table><tr><th>Type</th><th>Characteristic</th></tr>
   <tr><td><b>Wet</b></td><td>The most common. The down-comer is permanently in water. Simple, but there is a risk of water carry-over.</td></tr>
   <tr><td><b>Semi-dry</b></td><td>The water is drained by a venturi effect; carry-over is reduced.</td></tr>
   <tr><td><b>Dry</b></td><td>The chamber is drained while gas is flowing and refills automatically when the flow stops. No carry-over.</td></tr></table>
   <h4>Critical checks</h4>
   <ul><li><b>Continuous water supply</b> — the pump and the line are checked.</li>
   <li><b>Level alarm</b> — low level gives an alarm plus an automatic shutdown; it must be tested.</li>
   <li><b>Frost protection</b> — in cold climates heating / steam tracing is essential. A frozen water seal is no barrier at all.</li>
   <li>The <b>overflow line</b> must be clear; if it blocks, the water level rises and water is carried into the deck line.</li></ul>
   <div class="note dgr"><b>A lethal scenario:</b> if the water seal level is low while the tank pressure is higher than that of the IGS side, hydrocarbon gas can pass into the engine room. Meeting a source of ignition there (a hot surface, electrical equipment) means an explosion. That is why <b>two independent barriers</b> — the water seal and the non-return valve — are mandatory.</div>`},

  l9:{t:'P/V valves, P/V breaker and mast riser',
    hud:['Pressure Safety',
      'Three stages of protection: tank P/V valves → P/V breaker → mast riser.'],
    doc:`<h4>Staged pressure protection</h4>
   <table><tr><th>Stage</th><th>Device</th><th>Typical setting</th><th>Duty</th></tr>
   <tr><td>1</td><td>Mast riser / vent line</td><td>Opened manually</td><td>Releasing large volumes during loading and gas freeing</td></tr>
   <tr><td>2</td><td>Tank P/V valve</td><td>+1700 / -350 mmWG</td><td>Handles normal small volume changes</td></tr>
   <tr><td>3</td><td><b>P/V breaker</b></td><td>+1890 / -630 mmWG</td><td>Final protection if the P/V valves fail</td></tr></table>
   <h4>Why is it needed?</h4>
   <ul><li><b>Excess pressure:</b> the tank top structure, the deck plating and the line deform; gaskets and welds blow out.</li>
   <li><b>Vacuum:</b> the tank collapses inwards (implosion). If the IGS supply is lost during discharge this can happen within minutes.</li>
   <li>When the vacuum relief opens, <b>AIR enters</b> the tank — the atmosphere is no longer inert. Beyond the pressure problem, this is a <b>fire risk</b>.</li></ul>
   <div class="note warn"><b>Maintenance:</b> the P/V breaker liquid level and its frost protection are checked regularly. If the liquid evaporates the device gives no protection. The P/V valves are tested periodically for sticking and blockage.</div>`},

  l10:{t:'Instrumentation, alarm and shutdown logic',
    hud:['Instrumentation',
      'O₂, pressure and temperature are monitored and recorded continuously.'],
    doc:`<h4>Mandatory measurements</h4>
   <table><tr><th>Measurement</th><th>Location</th><th>Recording</th></tr>
   <tr><td>O₂ content</td><td>Blower outlet / supply line</td><td><b>Mandatory</b></td></tr>
   <tr><td>Deck line pressure</td><td>Deck main</td><td><b>Mandatory</b></td></tr>
   <tr><td>Gas temperature</td><td>Scrubber outlet / blower discharge</td><td>Indication + alarm</td></tr>
   <tr><td>Scrubber water flow</td><td>Scrubber supply</td><td>Alarm + shutdown</td></tr>
   <tr><td>Water seal level</td><td>Deck seal</td><td>Alarm + shutdown</td></tr></table>
   <h4>Calibration</h4>
   <p>Before every use the O₂ analyser is verified with <b>zero (N₂ or zero gas)</b> and <b>span (clean air 20.9%)</b>. The sample line contains a water trap, a filter and a flow indicator; without sample flow the reading is invalid.</p>
   <div class="note dgr"><b>Critical:</b> an analyser that has not been calibrated can show that "everything is fine". The fixed analyser reading must be <b>cross-checked</b> against a tank atmosphere measurement taken with a portable instrument.</div>`},

  m3:['Start-up Procedure', 'Step-by-step commissioning'],

  l11:{t:'Pre-start checks',
    hud:['Pre-Start Checks',
      'The checks to be carried out before the system is started. Work through every step.'],
    steps:[
      ['Alarm and shutdown tests',
       'Verify that all alarms and automatic shutdowns have been tested and that the records are kept. An untested shutdown is a shutdown that does not exist.'],
      ['O₂ analyser calibration',
       'Carry out the zero and span calibration (clean air 20.9%). Check the sample line flow, the filter and the water trap.'],
      ['Scrubber water circuit',
       'Open the sea water inlet and overboard valves, start the pump, confirm the flow and pressure. Empty the drains.'],
      ['Deck water seal',
       'Open the water supply, confirm the correct level and that the overflow line is clear. In cold weather check the heating.'],
      ['P/V breaker liquid level',
       'Check the liquid level and top it up if necessary. Frost protection must be in place.'],
      ['Verification of valve positions',
       'Deck isolating valve CLOSED, atmospheric vent valve OPEN, tank branch valves CLOSED. This line-up prevents gas reaching deck before the gas quality is verified.'],
      ['Boiler condition',
       'Verify that the boiler load is sufficient. Low load = excess air = high O₂. Raise the load if necessary.'],
      ['Pre-start checks complete',
       'The system is ready to be started. The next lesson covers the step-by-step start-up.']],
    doc:`<h4>Why this order?</h4>
   <p>The pre-start checks guarantee, before commissioning, that the <b>safety barriers</b> of the system are in working order. The water circuits must be ready before the gas; otherwise the first gas enters the system hot and acidic.</p>
   <div class="note"><b>Golden rule:</b> the deck isolating valve is not opened until the gas quality (O₂ ≤ 5%) has been VERIFIED with the analyser.</div>`},

  l11b:{t:'Interlocks and cold start (you operate)',
    hud:['Interlocks',
      'YOU start the plant from the CONTROL tab. The interlocks prevent a wrong sequence; at every step see what the system needs before it gives permission.'],
    steps:[
      ['Cold plant',
       'The system has been reset: water circuits stopped, O₂ analyser off, all valves shut. Open the CONTROL tab on the right-hand panel. In this lesson you carry out the steps; it does not move on until the system is ready.'],
      ['Try the blower first',
       'Try to switch on CONTROL → IGS Plant → "IG Blower No.1". The interlock stops you and writes the reason in the event log: no scrubber water flow. On a real plant, too, the blower does not run before the water circuits are ready.'],
      ['Scrubber water pump',
       'Switch on the "Scrubber water pump" and wait for the Scrubber Water gauge to rise above 45%.'],
      ['Deck water seal',
       'Switch on the "Water seal supply". Below 40% the blower interlock does not release; the water seal is the barrier that prevents backflow from the tanks to the engine room.'],
      ['O₂ analyser',
       'Switch on the analyser power in the "O₂ Analyser" group. Warm-up takes about 15 minutes; then press "Calibrate" for the zero/span calibration. The deck isolating valve cannot be opened with an unverified analyser.'],
      ['Gas source and vent route',
       'OPEN the flue gas isolating valve, OPEN the atmospheric vent valve and keep the deck isolating valve SHUT. Open the steam dump valve to 90% to load the boiler.'],
      ['Start the blower',
       '"IG Blower No.1" now starts without being stopped by the interlock. Open the gas regulating valve to about 60%; the gas goes to atmosphere through the vent line while its quality is verified.'],
      ['Wait for the quality',
       'The deck isolating valve stays LOCKED until the supply O₂ falls below 5%. Try to open it early and read the interlock message. If the boiler load is low, raise it with the steam dump.'],
      ['Deliver to deck',
       'OPEN the mast riser valve (the way out for the displaced gas), then OPEN the deck isolating valve and SHUT the vent valve.'],
      ['Tank branches',
       'Open the branch valves of the cargo tanks with "Open cargo". Inerting has started; keep the deck pressure above 200 mmWG.'],
      ['Completed',
       'You have brought the plant into service in the correct order, as the interlocks allow it. The instructor can remove the interlocks with "BYPASS the interlocks" — but every bypass costs session points, and on a real ship it is a disciplinary matter.']],
    doc:`<h4>What do the interlocks prevent?</h4>
   <table><tr><th>Command</th><th>Condition</th><th>Reason</th></tr>
   <tr><td><b>Start an IG blower</b></td><td>Scrubber water flow ≥ 45% · water seal level ≥ 40% with its supply on · gas source (flue gas valve open or IGG running) · electric power · no trip</td><td>Hot, acidic gas must not enter a dry scrubber; the water seal barrier must be ready</td></tr>
   <tr><td><b>Open the deck isolating valve</b></td><td>With gas flowing: analyser verified (warmed up + calibrated) and supply O₂ ≤ 5%</td><td>Off-spec gas spoils the tank atmosphere; an unknown quality is not accepted either</td></tr>
   <tr><td><b>Start the IGG</b></td><td>Fuel supply · sea water (cooling/washing) · electric power</td><td>Without water the generator overheats; without fuel the ignition trips</td></tr>
   <tr><td><b>Open a tank branch valve</b></td><td>No ACTIVE enclosed space entry permit for that tank</td><td>Inert gas must not be delivered to a tank with people inside</td></tr></table>
   <div class="note warn"><b>Bypass:</b> the instructor can remove the interlocks (this is also possible on a real plant in case of a defect), but only with a written risk assessment and the master's approval. In the simulator every bypass costs points.</div>
   <div class="note"><b>The continuous protections are separate:</b> the shutdowns for loss of scrubber water, excessive temperature, loss of water seal level and O₂ > 8% (FSS Code) are always active, independent of the interlocks.</div>`},

  l12:{t:'Starting the system',
    hud:['Start-up',
      'Follow the real sequence. Work through the steps in order and watch the system response on the instrument panel.'],
    steps:[
      ['1 — Start the scrubber water pump',
       'Water BEFORE gas. No flue gas is admitted until water is flowing to the scrubber.'],
      ['2 — Open the water seal supply',
       'Wait until the water seal level is back to normal. Watch the level alarm clear.'],
      ['3 — Open the flue gas isolating valve',
       'Gas starts to be taken from the boiler uptake. The line heats up. The steam dump keeps the boiler under load, so the flue gas O₂ stays low.'],
      ['4 — Open the atmospheric vent valve',
       'The gas is directed to atmosphere, not to deck. It stays that way until the quality is verified.'],
      ['5 — Start the inert gas blower',
       'Blower No.1 is put in service. The gas regulating valve is partly opened.'],
      ['6 — Verify the gas quality',
       'Watch the O₂ analyser. The supply O₂ must fall BELOW 5%. Wait while the system stabilises.'],
      ['7 — Check the temperature and scrubber performance',
       'The gas temperature should be around sea water +4°C. A high temperature points to a scrubber problem.'],
      ['8 — Open the mast riser valve',
       'Before gas is delivered to the tanks, an escape route must be open for the displaced gas. Otherwise the pressure rises quickly.'],
      ['9 — Open the deck isolating valve',
       'The gas quality is verified; gas may now be delivered to the deck main. The non-return valve opens automatically.'],
      ['10 — Open the tank branch valves',
       'The branch valves of the tanks to be inerted are opened. Follow the gas flow in the 3D scene.'],
      ['11 — Set the pressure with the gas regulating valve',
       'Keep the deck pressure positive and under control. Target: stable operation inside the 2.0-15.0 kPa (200-1530 mmWG) band.'],
      ['12 — Normal operation',
       'The system is in service. O₂, pressure and temperature are monitored and recorded continuously. Follow the inerting of the tank atmospheres on the trend graph.']],
    doc:`<h4>The logic of the sequence</h4>
   <ol><li><b>Water → Gas:</b> the water circuits always come before the gas.</li>
   <li><b>Quality → Delivery:</b> the deck isolating valve is not opened until O₂ ≤ 5% is verified.</li>
   <li><b>Outlet → Inlet:</b> before gas is delivered to a tank, an escape route (mast riser) is opened for the displaced gas.</li>
   <li><b>Gradual opening:</b> valves are opened gradually, not suddenly; this avoids pressure shock and structural strain on the tank.</li></ol>
   <div class="note dgr"><b>A common mistake:</b> opening the tank branches while the mast riser is closed. The pressure quickly rises to the P/V valve setting, the valves lift and a high pressure alarm is raised. Try skipping step 8 in the simulation — and watch the result on the instrument panel.</div>`},

  l13:{t:'Normal shutdown procedure',
    hud:['Shutdown',
      'Stop the system safely while keeping the positive pressure in the tanks.'],
    steps:[
      ['1 — Close the tank branch valves',
       'The tanks have reached the target pressure and O₂ value; the branches are closed.'],
      ['2 — Close the deck isolating valve',
       'The positive pressure in the tanks is locked in. This keeps the atmosphere protected after the plant is stopped.'],
      ['3 — Open the atmospheric vent valve',
       'With the blower still running, the gas is directed to atmosphere.'],
      ['4 — Close the flue gas isolating valve',
       'The gas source is shut off. The blowers keep running for a while to purge the system.'],
      ['5 — Purge the blowers with fresh air',
       'The acidic condensate in the blower and the line is cleared — a MANDATORY step to prevent corrosion.'],
      ['6 — Stop the blowers',
       'The purge is complete and the blowers are stopped.'],
      ['7 — Shut the scrubber water circuit, LEAVE the water seal RUNNING',
       'The scrubber pump is stopped and the drains are opened. The deck water seal supply, however, ALWAYS stays open — it continues to act as a barrier.']],
    doc:`<div class="note dgr"><b>Never forget:</b> even when the IGS is stopped, the <b>deck water seal supply stays in service</b>. While the tanks are inert the water seal is the one backflow barrier still standing. The positive pressure in the tanks is also maintained — if it falls, topping-up is required.</div>
   <h4>Monitoring after shutdown</h4>
   <ul><li>The deck main pressure is recorded regularly; if it approaches the LOW alarm at 200 mmWG the tanks are topped up.</li>
   <li>The scrubber and line drains are emptied — a build-up of acidic water causes corrosion.</li>
   <li>If the blowers are left without a purge, the impeller and casing corrode within a few weeks.</li></ul>`},

  l13b:{t:'Operating with the IGG (boiler shut down)',
    hud:['Inert Gas Generator',
      'With a cold boiler there is no source. The independent combustion unit, the IGG, is brought into service: purge → ignition → load → quality → deck.'],
    steps:[
      ['In port, boilers cold',
       'The ship is in port; the main boiler is shut down and there is no flue gas. The tanks are inert, but the pressure has fallen to 90 mmWG and has to be topped up. The only source is the inert gas generator (IGG).'],
      ['Starting the IGG',
       'The sea water pump (cooling/washing) and the fuel supply are on. The IGG is being started: 90 seconds of air purging, ignition, then the load rises. The outlet goes to the vent line first.'],
      ['Purge and ignition',
       'The combustion chamber is first purged with air (accumulated fuel vapour could explode), then the pilot flame and the main burner follow. Watch the status in the IGG group on the CONTROL tab.'],
      ['Verify the quality',
       'The IGG outlet valve is open and the gas goes to atmosphere through the vent line. As the load rises the O₂ falls (1.5-3.5%). Below 5% it may be delivered to deck.'],
      ['Topping up the deck',
       'The deck isolating valve is open and the vent is shut. The IGG feeds the deck main with its own blower; the automatic pressure control is set to 600 mmWG.'],
      ['The pressure is rising',
       'The capacity of the IGG (6,000 m³/h) is smaller than that of the blowers; topping up takes longer, but the quality does not depend on the boiler load.'],
      {q:'What happens if you also run the IG blowers (with the flue gas valve shut) while the IGG is running?', o:[
        ['The blowers draw AIR through the shut flue gas line; air mixes into the IGG gas and the supply O₂ rises',
         'Correct. Without a source the blowers deliver air. When working with the IGG the blowers are stopped; that is what the "IG blowers running with the flue gas valve shut" warning in the simulator is for.'],
        ['The flow increases, topping up is faster and the quality does not change',
         'Wrong. The flow increases, but the extra gas is air; the O₂ rises and the 8% cut-off operates.'],
        ['The IGG trips',
         'No, the IGG keeps its own combustion going; the problem is the quality of the mixture.'],
        ['Nothing happens',
         'No. The supply O₂ quickly climbs to 8% and the supply to deck is cut off automatically.']]},
      ['Flame failure',
       'Instructor fault: the burner flame has gone out. The IGG trips automatically, the fuel is cut off and the supply to deck stops. The pressure starts to fall again.'],
      ['Restart',
       'The fault has been cleared. The IGG goes through purge → ignition → run again; meanwhile the deck isolating valve is kept shut and the vent open.'],
      ['Back in service',
       'The IGG is running; topping up continues once the quality is verified.'],
      ['Topping-up completed',
       'The deck isolating valve is open and the pressure is being raised to the target. In port the IGG is the only source; its quality (O₂) and flame supervision are watched continuously.']],
    doc:`<h4>The inert gas generator (IGG)</h4>
   <table><tr><th>Item</th><th>Value / Behaviour</th></tr>
   <tr><td>Capacity</td><td>6,000 m³/h (generic training value) — smaller than the blowers, sufficient for topping up in port and for a ballast passage</td></tr>
   <tr><td>O₂ content</td><td>1.5-3.5%; automatic combustion control, independent of the boiler load</td></tr>
   <tr><td>Fuel</td><td>Diesel (MDO); trips on low fuel pressure</td></tr>
   <tr><td>Cooling / washing</td><td>Sea water jacket and washing section; trips on loss of water</td></tr>
   <tr><td>Starting sequence</td><td>Sea water → fuel → 90 s air purge → ignition (30 s) → load → quality on the vent line → deck</td></tr>
   <tr><td>Trips</td><td>Flame failure · loss of cooling water · high gas temperature · low fuel pressure · loss of power</td></tr></table>
   <div class="note warn"><b>Blowers + IGG:</b> the IGG has its own blower. If the IG blowers run with the flue gas valve shut they deliver air; the IGG gas is diluted and the O₂ rises.</div>
   <div class="note">On crude oil tankers the IGG is usually the stand-by / port source; on product and chemical tankers it can be the main source.</div>`},

  m4:['Cargo Operations', 'Inerting, loading, discharge, COW'],

  l14:{t:'Inerting: dilution or displacement?',
    hud:['Inerting',
      'Compare the two methods: dilution (mixing) and displacement.'],
    steps:[
      ['Start: gas-free tank',
       'The tank is full of fresh air: O₂ 20.9%. Target: O₂ < 8% (in practice < 5% is aimed at for a safe margin).'],
      ['Put the system in service',
       'Scrubber, blowers and supply line in service. The gas quality is verified.'],
      ['METHOD A — Dilution',
       'The gas is admitted at the TOP of the tank at high velocity and mixes with the tank atmosphere. Simple, but the gas consumption is high: 3-5 tank volumes are needed.'],
      ['Result of dilution',
       'The O₂ falls exponentially: quickly at first, then more slowly. The last 2% of improvement consumes the most gas.'],
      ['METHOD B — Displacement',
       'The gas is admitted at the BOTTOM of the tank at low velocity (~1 m/s); the density difference forms a stratified front and the air is pushed out of the top. About 1.25 tank volumes are enough.'],
      ['Comparison',
       'Displacement uses less gas but needs a low velocity and careful control so that the stratification is not broken. Once mixing occurs the efficiency drops to that of dilution.']],
    doc:`<h4>Comparison of the two methods</h4>
   <table><tr><th></th><th>Dilution</th><th>Displacement</th></tr>
   <tr><td>Inlet point</td><td>Top of the tank</td><td>Bottom / lower level of the tank</td></tr>
   <tr><td>Gas velocity</td><td>High (turbulence wanted)</td><td>Low (~1 m/s, stratification preserved)</td></tr>
   <tr><td>Gas required</td><td><b>3-5 times</b> the tank volume</td><td><b>~1.25 times</b> the tank volume</td></tr>
   <tr><td>Behaviour</td><td>Exponential decrease</td><td>The front advances, then a rapid fall</td></tr>
   <tr><td>Risk</td><td>Dead zones (high O₂ can remain in corners)</td><td>Break-up of the front, mixing</td></tr></table>
   <div class="note warn"><b>Measurement rule:</b> before inerting can be declared complete, the tank must be measured at <b>more than one level</b> (top, middle, bottom). A single-point measurement can hide dead zones. All measurements must show O₂ ≤ 8%.</div>`},

  l15:{t:'The IGS during loading',
    hud:['Loading',
      'As cargo comes in, the displaced gas is released through the mast riser or the vapour return line.'],
    steps:[
      ['Condition before loading',
       'The tanks must be inert (O₂ < 8%) and at positive pressure. Loading does not start until this is verified.'],
      ['The IGS plant is stopped and isolated',
       'During loading inert gas is normally NOT delivered; gas LEAVES the tank. The deck isolating valve is kept closed.'],
      ['The mast riser is opened',
       'The escape route for the displaced gas. The high-velocity vent head throws the gas clear of the deck at ≥30 m/s.'],
      ['Loading starts',
       'As cargo enters the tank the gas volume shrinks, the pressure rises and gas is released through the mast riser. Watch the pressure: positive, but it must stay below the P/V setting.'],
      ['Monitoring during loading',
       'The tank level, the deck pressure and the vent outlet are watched continuously. Excess pressure damages the tank structure.'],
      ['Loading completed',
       'The vent is closed and the tanks are locked in at positive pressure. If the pressure falls on passage, topping-up is carried out.']],
    doc:`<h4>Points to watch during loading</h4>
   <ul><li>The tanks must be <b>inert</b> before loading, and this must be confirmed <b>by measurement</b>.</li>
   <li>The displaced gas is rich in hydrocarbons — a build-up of gas on deck is dangerous. The vent outlet must be clear of the accommodation and of the high-velocity type.</li>
   <li>The wind direction is taken into account; the gas cloud must not settle over the deck.</li>
   <li>If a <b>vapour return</b> line is used, the pressure is coordinated with the shore.</li>
   <li>The loading rate must not exceed the vent capacity — otherwise the tank pressure rises.</li></ul>
   <div class="note warn"><b>Static electricity:</b> at the beginning of loading, initial slow loading is used. An inert atmosphere largely removes the static risk, but gauging and sampling operations must still be carried out according to the rules.</div>`},

  l16:{t:'The IGS during discharge',
    hud:['Discharge',
      'Inert gas fills the space left by the cargo. Loss of the IGS = vacuum + risk of air ingress.'],
    steps:[
      ['Preparation before discharge',
       'The IGS plant is in service, the gas quality verified and the tank atmospheres inert. The blower capacity must be ≥125% of the discharge rate.'],
      ['The deck isolating valve is opened',
       'Inert gas is ready to be delivered to the tanks. The mast riser is CLOSED — the gas must not escape, it must fill the tank.'],
      ['Discharge starts',
       'The cargo pumps are running. Every m³ of cargo that leaves must be replaced by inert gas. Watch the deck pressure.'],
      ['Pressure balance',
       'The pressure must stay positive. If it falls, the discharge rate is reduced or the second blower is started.'],
      ['FAULT — loss of the blowers',
       'The blowers have stopped while the discharge continues. Watch the pressure and the tank O₂ values. Observe what happens.'],
      ['Result: vacuum and air ingress',
       'The pressure went negative, the P/V valves lifted on the vacuum side and AIR entered the tank. The tank atmosphere is no longer inert — there is a risk of entering the flammable zone.'],
      ['The correct response',
       'The discharge is stopped IMMEDIATELY, the blower problem is corrected, the tank atmosphere is re-inerted and the discharge is not resumed until this is verified by measurement.']],
    doc:`<h4>The critical balance during discharge</h4>
   <p>The cargo pumps draw liquid out of the tank; if gas does not take its place, a <b>vacuum</b> forms. A vacuum creates two hazards:</p>
   <ol><li><b>Structural:</b> the tank collapses inwards.</li>
   <li><b>Atmosphere:</b> the vacuum relief opens and air enters the tank → the O₂ rises → a flammable mixture can form. This is usually the more serious hazard.</li></ol>
   <div class="note dgr"><b>Rule:</b> if the IGS fails, <b>the cargo discharge is stopped immediately</b>. It is not resumed until the system is put right and the tank atmosphere is verified. This is required by ISGOTT and SOLAS.</div>
   <h4>Why 125% blower capacity?</h4>
   <p>The plant modelled here delivers 13,150 m³/h, so the maximum permissible cargo discharge rate is about 10,500 m³/h. That margin covers leakage, measurement uncertainty and fluctuations in pump flow.</p>`},

  l17:{t:'Topping-up (pressure make-up)',
    hud:['Topping-up',
      'Tank pressure falls on passage; periodic topping-up keeps it positive.'],
    steps:[
      ['Loaded passage — the pressure is falling',
       'Because of temperature changes and small leaks the tank pressure drops with time. It must not be allowed to fall to the LOW alarm at 200 mmWG, and never below the minimum of 100 mmWG.'],
      ['Start the plant',
       'A short run: scrubber, blower, quality verification.'],
      ['Verify the quality',
       'The gas is released to atmosphere until O₂ ≤ 5%.'],
      ['Top up',
       'The deck isolating valve and the tank branches are opened and the pressure is raised to the target value.'],
      ['Reach the target pressure',
       'The pressure is raised into the safe range (typically 700-1200 mmWG), without approaching the P/V setting.'],
      ['Shut the system down',
       'The branches and the deck isolating valve are closed, the pressure is locked in, and the plant is purged and stopped.']],
    doc:`<h4>Why is topping-up needed?</h4>
   <ul><li>The day/night temperature difference changes the gas volume.</li>
   <li>Small leaks (gaskets, valves, ullage ports) are unavoidable.</li>
   <li>Evaporation and absorption of the cargo affect the pressure.</li></ul>
   <p>The LOW alarm operates at <b>200 mmWG</b> and <b>100 mmWG</b> is the regulatory minimum, below which there is a real risk of air ingress. The deck pressure is therefore recorded regularly on passage and topped up when necessary.</p>
   <div class="note"><b>Measurement:</b> the tank atmosphere O₂ values are checked after topping-up as well — if the quality of the make-up gas is poor, the tank O₂ can rise.</div>`},

  l17b:{t:'Thermal breathing: the day / night pressure cycle',
    hud:['Thermal Breathing',
      'At constant volume a change of temperature changes the pressure: ≈ 34 mmWG / °C. It rises by day and falls at night. 4× speed recommended.'],
    steps:[
      ['Loaded passage, 09:00 in the morning',
       'The tanks are full and inert; the branch valves are open, the deck isolating valve is shut and the plant is stopped. Tank 6P has been isolated for maintenance (valve shut). The pressure is 350 mmWG. The deck is starting to warm up in the sun.'],
      ['Afternoon: the pressure is rising',
       'The deck plating warms up and the temperature of the ullage space increases. At constant volume each 1°C adds ≈ 34 mmWG. Watch the pressure curve in the trend graph; it peaks around 14:00.'],
      ['The isolated tank 6P',
       'The branch valve of 6P is shut: it does not equalise with the main and carries its OWN pressure. Click 6P in the tank plan on the right: its pressure differs from that of the main. An isolated tank is protected only by its own P/V valve; the P/V breaker is on the main and does not protect it.'],
      ['Night: the pressure is falling',
       'The sun has set, the ullage space cools down and the pressure falls. It must not be allowed to stay below the LOW alarm at 200 mmWG. Set the playback speed to 4× and wait.'],
      {q:'During the night the pressure has fallen to 180 mmWG, below the LOW alarm. What is the correct response?', o:[
        ['Bring the plant into service for a short time and, once the quality is verified, top the pressure up to the 700-1000 mmWG band',
         'Correct. Topping-up gas is not delivered to deck before its quality (O₂ ≤ 5%) is verified; the target band leaves a margin below the HIGH alarm (1530) and the P/V setting (1700) for the warming of the next day.'],
        ['Open the mast riser and release the pressure',
         'Wrong. The pressure is already low; opening the vent increases the risk of air ingress.'],
        ['Wait for the morning, the sun will bring the pressure back',
         'Wrong. The risk of vacuum and air ingress lasts all night; the rule is that positive pressure is maintained AT ALL TIMES.'],
        ['Shut the tank branch valves',
         'Wrong. That does not raise the pressure; it separates the tanks, and each of them keeps falling on its own.']]},
      ['Topping-up',
       'The plant is in service, the quality is verified and the deck isolating valve is open. The automatic pressure control is set to 900 mmWG, which leaves a margin below the HIGH alarm at 1530 mmWG for the daytime warming.'],
      ['Target pressure',
       'The pressure is rising above 700 mmWG. 6P is handled separately: its valve is opened for a short time, it equalises with the main and is shut again.'],
      ['Shutting down',
       'The deck isolating valve is shut, the blower is stopped and 6P is equalised. When the deck warms up in the morning the pressure will stay below the P/V setting. On passage the pressure is recorded every watch.']],
    doc:`<h4>Thermal breathing</h4>
   <p>In a closed gas volume the pressure is proportional to the absolute temperature: <code>ΔP ≈ P<sub>absolute</sub> · ΔT / T ≈ 10330 / 300 ≈ 34 mmWG / °C</code>. In the tropical sun the deck plating can reach 50-60°C, and the ullage space warms up by 10-15°C.</p>
   <table><tr><th>Ullage space ΔT</th><th>Change of pressure</th><th>Result</th></tr>
   <tr><td>+5°C</td><td>+170 mmWG</td><td>Normal, the margin is sufficient</td></tr>
   <tr><td>+10°C</td><td>+340 mmWG</td><td>A tank that starts at 1360 mmWG reaches the P/V setting (1700) — gas + HC on deck</td></tr>
   <tr><td>−10°C</td><td>−340 mmWG</td><td>A tank that starts at 500 mmWG falls below the LOW alarm at 200 mmWG — TOPPING-UP</td></tr></table>
   <div class="note"><b>Target band:</b> on passage the pressure is typically kept at 700-1000 mmWG: enough for the fall at night, and below the HIGH alarm and the P/V setting for the rise by day.</div>
   <div class="note warn"><b>Isolated tank:</b> a tank with its branch valve shut breathes independently of the deck main. Only its own P/V valve limits its pressure; the P/V breaker protects the main, NOT an isolated tank. The pressure of an isolated tank is monitored and recorded separately.</div>`},

  l18:{t:'Crude oil washing (COW) and the IGS',
    hud:['COW',
      'COW may only be carried out while the tank atmosphere is below 8% O₂. Measurement is mandatory.'],
    doc:`<h4>What is COW?</h4>
   <p>Crude oil washing cleans the tank with the cargo itself instead of water and so reduces the build-up of sediment. It gives less slop, better cargo outturn and less pollution. During washing, however, heavy <b>hydrocarbon vapour and electrostatic charge</b> are generated.</p>
   <h4>Its relationship with the IGS — an absolute condition</h4>
   <div class="note dgr"><b>Rule:</b> in every tank being crude oil washed the atmosphere must be <b>below 8% O₂</b>. This is verified by measurement BEFORE washing starts and DURING washing. If the IGS is not working, COW cannot be carried out.</div>
   <h4>Checklist before COW</h4>
   <ul><li>Tank atmosphere O₂ ≤ 8% — <b>measured separately for each tank</b>, at more than one level.</li>
   <li>Fixed and portable O₂ analysers calibrated and cross-checked.</li>
   <li>Deck pressure positive and stable.</li>
   <li>Washing machines, lines and valves passed the tightness test.</li>
   <li>The order and the timing given in the COW Manual will be followed.</li>
   <li>A deck watch is posted and gas measurements are taken periodically.</li></ul>
   <h4>Static electricity</h4>
   <p>The washing jet and the falling droplets generate an electrostatic charge. An inert atmosphere prevents that charge from causing ignition. With <b>water</b> washing (not COW) the charge is higher and additional precautions are needed.</p>
   <div class="note warn"><b>Timing of measurements:</b> the O₂ measurement is repeated immediately before washing starts and periodically during washing. If the IGS supply is lost, washing is stopped at once.</div>`},

  m5:['Purging and Gas Freeing', 'Preparing for tank entry'],

  l19:{t:'Purging',
    hud:['Purging',
      'BEFORE gas freeing, bring the hydrocarbon below 2% — so as not to cross the flammable zone.'],
    steps:[
      ['Start: discharged, inerted tank',
       'The tank has been discharged. The atmosphere is inert (O₂ 4%) but rich in hydrocarbon vapour (9%). Admitting air directly into this tank means crossing the flammable zone.'],
      ['Why is direct ventilation forbidden?',
       'On the flammability diagram, diluting HC 9% with air passes straight through the flammable zone. The HC must be reduced first.'],
      ['Start purging with the IGS',
       'Inert gas is delivered to the tank; the hydrocarbon vapour is pushed out through the mast riser. The O₂ stays low while the HC falls.'],
      ['Purging in progress',
       'Watch the HC curve fall on the trend graph. Target: HC < 2% vol. (well below about 20% LEL).'],
      ['Purging completed',
       'HC < 2%. The tank can now be gas freed safely; the dilution path will stay outside the flammable zone.']],
    doc:`<h4>The purpose of purging</h4>
   <p>Purging reduces the <b>hydrocarbon vapour in the tank by displacing it with inert gas</b>. The aim is to make sure that the mixture does not enter the flammable zone during the ventilation that follows.</p>
   <h4>The critical sequence</h4>
   <table><tr><th>Step</th><th>Atmosphere</th><th>Target</th></tr>
   <tr><td>1. After discharge</td><td>Inert + rich in HC</td><td>—</td></tr>
   <tr><td>2. <b>Purging</b> (with IG)</td><td>Inert, HC falling</td><td>HC &lt; <b>2% vol.</b></td></tr>
   <tr><td>3. <b>Gas freeing</b> (with air)</td><td>Air, O₂ rising</td><td>O₂ 21%, HC &lt; 1% LEL</td></tr></table>
   <div class="note dgr"><b>Do not break the sequence:</b> if purging is skipped, the tank atmosphere passes through the flammable zone during ventilation. This is one of the classic causes of tanker accidents.</div>
   <h4>Practical notes</h4>
   <ul><li>Purging is normally done with the mast riser or vent line open and the tank branch open.</li>
   <li>The gas inlet point and velocity are chosen so that no dead zone is left inside the tank.</li>
   <li>Measurements are taken at more than one level; the heavy vapours at the bottom are the last to clear.</li></ul>`},

  l20:{t:'Gas freeing and tank entry',
    hud:['Gas Freeing',
      'Fresh air brings the O₂ back to 21%. Before entry the enclosed space procedure is mandatory.'],
    steps:[
      ['Purged tank',
       'The tank is inert and HC < 2%. Fresh air will now be admitted.'],
      ['The IGS is isolated',
       'The flue gas is shut off and the deck isolating valve is closed. The blower is switched to fresh-air mode (or portable fans are used).'],
      ['Fresh-air mode',
       'The blowers deliver clean air. The gas source is now the atmosphere.'],
      ['Ventilation in progress',
       'The O₂ rises towards 21% and the remaining HC is pushed out. Follow the O₂ curve on the trend graph.'],
      ['Measurement and verification',
       'The tank is measured at more than one level: O₂ 20.9% · HC < 1% LEL · toxic gases (H₂S, benzene) below the limits.'],
      ['Enclosed space entry permit',
       'Even when the readings are acceptable, entry cannot be made without an enclosed space entry permit, continuous ventilation, a standby man and rescue equipment.']],
    doc:`<h4>Gas freeing criteria</h4>
   <table><tr><th>Parameter</th><th>Required for entry</th></tr>
   <tr><td>Oxygen</td><td><b>20.9%</b> (by volume, at every level)</td></tr>
   <tr><td>Hydrocarbon</td><td><b>&lt; 1% LEL</b></td></tr>
   <tr><td>Hydrogen sulphide (H₂S)</td><td>&lt; 5 ppm (varies between companies)</td></tr>
   <tr><td>Benzene</td><td>Below the exposure limit</td></tr>
   <tr><td>Carbon monoxide</td><td>&lt; 30 ppm</td></tr></table>
   <div class="note dgr"><b>Inert gas is not breathable.</b> In an atmosphere of 8% O₂ loss of consciousness comes within seconds and death within minutes. A large share of the deaths in tanker accidents is caused not by fire but by <b>asphyxiation</b>.</div>
   <h4>Conditions for enclosed space entry</h4>
   <ul><li>A written <b>entry permit</b> — approved by the master or the responsible officer</li>
   <li>The tank isolated, valves locked and tagged, the IGS branch closed and secured</li>
   <li><b>Continuous mechanical ventilation</b> maintained throughout the entry</li>
   <li><b>Periodic atmosphere measurement</b> before and during the entry</li>
   <li>A <b>standby man</b> at the entrance and a means of communication</li>
   <li>Rescue equipment, SCBA, safety harness and line ready</li></ul>
   <div class="note warn"><b>Re-inerting:</b> if the tank is to take cargo again after the maintenance, it must be re-inerted before loading and O₂ &lt; 8% verified.</div>`},

  l20b:{t:'Enclosed space entry permit and gas-free certificate',
    hud:['Entry Permit',
      'The readings are close to the limits. Open the permit form from CONTROL → Enclosed Space Entry; clear the red items, complete the checklist and issue the permit.'],
    steps:[
      ['1P, gas freed',
       'Tank 1P has been purged and ventilated. The readings are close to the limits: O₂ 20.9% · HC 0.8% LEL · H₂S 8 ppm (residue of sour cargo). The permit form has to be completed before entry.'],
      ['Open the permit form',
       'CONTROL tab → "Enclosed Space Entry" → tank 1P → "Permit form". Look at the red items: the H₂S is above the limit and there is no continuous ventilation.'],
      ['Portable ventilation',
       'Start the continuous ventilation with "START the portable fan" on the permit form. Wait until the H₂S falls below 5 ppm (4× speed recommended).'],
      ['Checklist',
       'Tick the items of the responsible officer on the form: blank, measuring levels, communication, attendant, rescue equipment, lighting, approval. When every item is green, "ISSUE PERMIT" becomes active.'],
      ['Entry',
       'The permit has been issued; the gas-free certificate appears on the form and 1P gets a dashed frame in the tank plan. Measurement and ventilation continue throughout the entry; the permit is valid for 8 hours.'],
      ['Wrong move: someone wants to open the valve',
       'Someone tries to open the branch valve of 1P by mistake. Press the 1P button on the CONTROL tab: the interlock prevents it and records the event. If it is bypassed, the permit is voided and an alarm sounds.'],
      ['When the permit is voided',
       'If the atmosphere degrades (O₂ falls, HC or H₂S rises), the valve is opened or the time runs out, the permit becomes void AUTOMATICALLY and an alarm sounds: everyone leaves the tank immediately.'],
      ['Work completed',
       'The permit is closed, the personnel are counted and, if the tank is to load cargo again, it is inerted before loading.']],
    doc:`<h4>Criteria for enclosed space entry</h4>
   <table><tr><th>Parameter</th><th>Limit</th><th>Note</th></tr>
   <tr><td>Oxygen</td><td><b>20.9%</b> (≥ 20.8%)</td><td>At every level: top / middle / bottom</td></tr>
   <tr><td>Hydrocarbon</td><td><b>&lt; 1% LEL</b></td><td>LEL of crude oil vapour ≈ 1% vol. → 1% LEL ≈ 100 ppm</td></tr>
   <tr><td>H₂S</td><td><b>&lt; 5 ppm</b> (TLV-TWA)</td><td>Residue of sour cargo, slops, sludge</td></tr>
   <tr><td>Benzene</td><td>&lt; 1 ppm</td><td>In volatile crude</td></tr>
   <tr><td>CO</td><td>&lt; 30 ppm</td><td>Combustion residue</td></tr></table>
   <h4>Conditions of the permit</h4>
   <ul><li>The tank is <b>isolated</b>: branch valve shut, locked/tagged and <b>blanked</b></li>
   <li><b>Continuous mechanical ventilation</b> and periodic measurements throughout the entry</li>
   <li>Attendant, communication, rescue equipment (SCBA/EEBD, harness, lifeline)</li>
   <li>Approval of the responsible officer and the master; limited validity (typically 8 hours)</li></ul>
   <div class="note dgr"><b>H₂S:</b> 10 ppm deck alarm · at 100 ppm the sense of smell is paralysed (smell is NOT a reliable warning) · at 500+ ppm loss of consciousness within minutes. It is heavier than air and collects at the tank bottom and in low places.</div>`},

  m6:['Alarms, Faults and Safety', 'Troubleshooting scenarios'],

  l21:{t:'Alarm and automatic shutdown list',
    hud:['Alarm List',
      'The alarms and shutdowns required by FSS Code Chapter 15.'],
    doc:`<h4>Mandatory alarms (audible + visual)</h4>
   <table><tr><th>#</th><th>Alarm</th><th>Typical set value</th></tr>
   <tr><td>1</td><td>IG oxygen content HIGH / HIGH-HIGH</td><td><b>5% / 8% vol.</b></td></tr>
   <tr><td>2</td><td>Deck main pressure LOW / LOW LOW</td><td><b>2.0 kPa / 1.0 kPa</b> (200 / 100 mmWG)</td></tr>
   <tr><td>3</td><td>Deck main pressure HIGH</td><td><b>15.0 kPa</b> (1530 mmWG) = 90% of the lowest relief setting</td></tr>
   <tr><td>4</td><td>Scrubber cooling water pressure LOW</td><td><b>0.08 MPa</b> (normal 0.12 MPa)</td></tr>
   <tr><td>5</td><td>IG temperature HIGH</td><td><b>65°C</b> (normal band 5-60°C)</td></tr>
   <tr><td>6</td><td>IG fan motor TRIP</td><td>Motor overload</td></tr>
   <tr><td>7</td><td>Deck water seal water level LOW</td><td><b>50 mm</b> below N.W.L.</td></tr>
   <tr><td>8</td><td>Electric source failure / control air pressure LOW</td><td>Control air <b>0.39 MPa</b> (normal 0.69 MPa)</td></tr>
   <tr><td>9</td><td>Loss of power/flow to the O₂ analyser</td><td>—</td></tr>
   <tr><td>10</td><td>Scrubber water level HIGH</td><td><b>250 mm</b> above N.W.L.</td></tr>
   <tr><td>11</td><td>Deck water seal sealing water pressure LOW</td><td>Maker value</td></tr></table>
   <h4>Automatic shutdowns</h4>
   <div class="note dgr">In the following situations the system stops the blowers and/or cuts the supply to deck <b>by itself</b>:
   <ul style="margin:8px 0 0 0"><li>Loss of the scrubber water supply</li>
   <li>High gas temperature</li>
   <li>Inert gas blower failure</li>
   <li>Loss of the deck water seal level</li>
   <li><b>O₂ HIGH/HIGH (&gt; 8%)</b> — the gas supply to deck is cut automatically</li>
   <li>Control air pressure low — the pneumatic valves take their fail-safe position</li></ul>
   <p style="margin:8px 0 0 0">The safety devices act together: scrubber cooling water pump <b>stop</b>, inert gas fan <b>stop</b>, uptake valve <b>shut</b>, main control valve <b>shut</b>, purge control valve <b>open</b>, fan outlet valve <b>shut</b>, operation mode to <b>GAS FREE</b>. On deck main pressure <b>LOW LOW</b> the cargo oil pumps trip after a 2-minute delay.</p></div>
   <h4>General approach after an alarm</h4>
   <ol><li>Silence the alarm, but <b>understand it before accepting it</b> — which parameter, in which direction?</li>
   <li>Assess the safety of the cargo operation in progress; <b>stop it</b> if necessary.</li>
   <li>Verify the tank pressures and O₂ values independently (with a portable instrument).</li>
   <li>Remove the root cause; do not wait for the alarm to clear by itself.</li>
   <li>Record the event and inform the master and the engine room.</li></ol>`},

  l22:{t:'Fault 1 — High supply O₂',
    hud:['High O₂',
      'The analyser reads 9.4% O₂. Find the cause and choose the correct response.'],
    steps:[
      ['Scenario',
       'While the discharge was running, the O₂ value in the supply line rose steadily and reached 9.4%. The high O₂ alarm sounded and the deck isolating valve closed automatically.'],
      ['Diagnosis',
       'Study the instrument panel: scrubber water flow normal, temperature normal, blowers running. The boiler load is very low.'],
      {q:'What is the most likely root cause?', o:[
        ['Low boiler load — excess air raises the O₂ in the flue gas',
         'Correct. When the boiler runs at low load, excess air is supplied for combustion and the flue gas O₂ can rise to 8-10%. This is the most common cause of a high O₂ alarm.'],
        ['A water leak in the scrubber is adding oxygen to the gas',
         'No. The scrubber water does not change the O₂ content of the gas to any significant degree. Loss of water creates a temperature and SO₂ problem, not an O₂ problem.'],
        ['The deck water seal level is low',
         'No. The water seal is a backflow barrier; it does not affect the supply O₂ content. It is, however, a separate and very serious safety matter.'],
        ['The tank branch valves are open too far',
         'No. The branch valves affect flow and pressure, not the O₂ content of the gas.']]},
      {q:'What is the first action to take?', o:[
        ['Stop the cargo discharge, raise the boiler load, and vent the gas to atmosphere until the quality recovers',
         'Correct. If the IGS cannot deliver gas of acceptable quality, the cargo operation is stopped. The boiler load is raised (steam dump / condenser) and the gas is released to atmosphere through the vent line until the O₂ falls.'],
        ['Accept the alarm and carry on discharging, the O₂ will come down anyway',
         'Definitely not. If gas that is out of specification is delivered to the tank, the tank atmosphere is degraded. The rule: if the IGS is inadequate, the cargo operation stops.'],
        ['Open the deck isolating valve by hand and continue',
         'Dangerous. Overriding an automatic shutdown disables a safety barrier and is strictly forbidden.'],
        ['Switch off the O₂ analyser and continue with a portable instrument',
         'No. The fixed analyser is part of the mandatory recording. If its reading is doubtful it is cross-checked, but the system is not switched off.']]},
      ['Carrying out the response',
       'The discharge is stopped, the boiler load is raised and the gas is vented to atmosphere. Watch the O₂ value fall.'],
      ['Back to normal',
       'O₂ ≤ 5%. The deck isolating valve is reopened and the discharge can continue. The event is recorded.']],
    doc:`<h4>Causes of high O₂</h4>
   <ul><li><b>Low boiler load</b> (the most common) — excess air</li>
   <li>Badly adjusted burner / air-fuel ratio</li>
   <li>Air leakage into the uptake or the scrubber shell (in areas of negative pressure)</li>
   <li>Air drawn in through the blower gland</li>
   <li>Analyser calibration error (falsely high reading)</li></ul>`},

  l23:{t:'Fault 2 — Loss of scrubber water',
    hud:['Loss of Scrubber Water',
      'No water is reaching the scrubber. The gas temperature is rising fast.'],
    steps:[
      ['Scenario',
       'The scrubber water supply pump has failed. The water flow has dropped to 18% and the gas temperature is rising.'],
      ['System response',
       'The temperature passes the 65°C limit. The automatic shutdown operates: the blowers stop and the deck isolating valve closes.'],
      {q:'Why is loss of water so critical?', o:[
        ['The gas can be neither cooled nor washed; hot acidic gas destroys the line and the tank coating',
         'Correct. All three duties of the scrubber (cooling, SO₂ removal, soot trapping) depend on the water. Without it, 300°C acidic gas goes straight to the deck line.'],
        ['The blowers are water cooled and will burn out without water',
         'No. The blowers are not water cooled. What matters is cooling and cleaning the gas.'],
        ['The water seal level falls',
         'No. The water seal is a separate water circuit. Do not confuse the two systems.'],
        ['The O₂ content of the inert gas rises',
         'No. The scrubber does not change the O₂ content to any significant degree.']]},
      {q:'What is the correct order of response?', o:[
        ['Stop the cargo operation → change over to the standby pump / check the line → restart once the system has cooled',
         'Correct. The operation is made safe first. The sea water filter, the valve positions and the standby pump are checked. The system is not restarted before it has cooled down.'],
        ['Bypass the shutdown and start the blowers again',
         'Definitely not. Bypassing an automatic shutdown leads to equipment damage and a dangerous situation.'],
        ['Feed the scrubber with fresh water',
         'Not appropriate. Fresh water is limited and chemically not as effective as sea water for SO₂ removal. It may be a temporary emergency measure, but the root cause must be corrected.'],
        ['Reduce the boiler load to lower the gas temperature',
         'Inadequate. It may lower the temperature somewhat, but there is still no washing and no SO₂ removal. The root cause is the water circuit.']]},
      ['Response',
       'The standby pump is started, the water flow is back to normal and the system is cooling.'],
      ['Restarting',
       'The temperature is back to normal. The system is restarted using the full start-up procedure.']]},

  l24:{t:'Fault 3 — Loss of deck water seal level',
    hud:['Loss of the Water Seal',
      'The most dangerous fault: risk of hydrocarbon gas flowing back into the engine room.'],
    steps:[
      ['Scenario',
       'The water seal supply line has blocked. The level has fallen to 22% and alarmed. The tank pressure is 850 mmWG.'],
      ['Why is the danger so great?',
       'The water seal is the barrier that stops the hydrocarbon gas in the tanks from passing into the engine room. If the level is lost, that barrier disappears.'],
      {q:'If the water seal barrier is lost, what is the most serious consequence?', o:[
        ['Hydrocarbon gas can pass into the engine room and meet a source of ignition',
         'Correct. The engine room has hot surfaces, electrical equipment and sources of sparks. Hydrocarbon gas reaching that space is an explosion risk. That is why SOLAS requires two independent barriers.'],
        ['The quality of the inert gas deteriorates',
         'No. The water seal does not affect the gas quality; it is a backflow barrier.'],
        ['The tank pressure falls',
         'It may do so indirectly, but that is not the main danger.'],
        ['The scrubber efficiency drops',
         'No. These are separate water circuits.']]},
      {q:'What is the correct response?', o:[
        ['Close the deck isolating valve, stop the IGS, repair the water supply, verify the level, then restart',
         'Correct. Isolate the line behind the barrier first. The non-return valve remains as the second barrier, but operation is not continued on a single barrier.'],
        ['The non-return valve is there anyway, so carry on working',
         'No. Two independent barriers are a regulatory requirement. Relying on one barrier is not acceptable.'],
        ['Drain the water seal completely to ease the gas flow',
         'Definitely not. That means deliberately removing the barrier.'],
        ['Lower the tank pressure to prevent backflow',
         'The wrong approach. Lowering the tank pressure creates a risk of air ingress and does not solve the real problem.']]},
      ['Carrying out the response',
       'The deck isolating valve is closed, the IGS is stopped, the water line is cleared and the level is back to normal.'],
      ['Verification',
       'The level is normal and the alarm has cleared. The system can be restarted with the full procedure. The event is recorded and the level alarm is tested.']],
    doc:`<div class="note dgr"><b>From real accidents:</b> backflow caused by a water seal failure has led to engine room explosions on more than one tanker. The water seal level alarm is the most critical alarm of the IGS and is <b>never bypassed</b>.</div>`},

  l29:{t:'IG quality and cargo contamination',
    hud:['IG Quality',
      'Poor inert gas quality does not only endanger the tank atmosphere — it can also spoil the cargo.'],
    doc:`<h4>Where poor quality comes from</h4>
   <ul><li><b>Scrubber:</b> worn or blocked spray nozzles reduce the washing efficiency, so soot and acid gases pass on.</li>
   <li><b>Demister:</b> a clogged demister lets water and soot through; the water then condenses in the deck main and drains into the tanks.</li>
   <li><b>Deck water seal:</b> a poor demister or eductor arrangement causes water carry-over.</li>
   <li><b>Boiler combustion:</b> poor combustion produces soot and raises both the O₂ and the CO content.</li>
   <li><b>Drains:</b> blocked drain cocks leave water and condensate standing in the deck main.</li></ul>
   <h4>What it costs</h4>
   <table><tr><th>Effect</th><th>Mechanism</th></tr>
   <tr><td>Cargo off specification</td><td>Soot and water enter the tank with the gas; clean products are the most sensitive.</td></tr>
   <tr><td>Acid corrosion</td><td>SO₂ + water = sulphurous and sulphuric acid in the deck main, in the tank and on the coating.</td></tr>
   <tr><td>Vapour contamination</td><td>Where low- and high-flashpoint cargoes share a common vent / IG line, the light vapours migrate and are absorbed by the high-flash cargo, which then fails its flashpoint.</td></tr>
   <tr><td>Condensate contamination</td><td>In cold weather the deck main works as a condenser; the condensate drains back into the tanks.</td></tr></table>
   <div class="note"><b>Practical measures:</b> keep the scrubber and the demister clean, empty the deck main drains regularly, keep the boiler combustion good, and where different grades are carried, plan the vent line-up (segregation) before loading.</div>
   <div class="note warn"><b>Note:</b> the scrubber removes at least 90% of the SO₂, but it does not change the oxygen content — that depends only on the combustion in the boiler.</div>`},

  l25:{t:'Hazards and lessons learned',
    hud:['Hazards',
      'The main hazards associated with the IGS and the lessons drawn from accidents.'],
    doc:`<h4>Main hazards</h4>
   <table><tr><th>Hazard</th><th>Mechanism</th><th>Precaution</th></tr>
   <tr><td><b>Asphyxiation</b></td><td>An inert atmosphere is not breathable; at 8% O₂ consciousness is lost within seconds</td><td>Enclosed space entry procedure, measurement, standby man, SCBA</td></tr>
   <tr><td><b>Backflow into the engine room</b></td><td>Failure of the water seal / non-return valve</td><td>Two independent barriers, level alarm, regular testing</td></tr>
   <tr><td><b>Tank overpressure</b></td><td>Gassing up with the vent closed; fast loading</td><td>Mast riser open, P/V valves and P/V breaker maintained</td></tr>
   <tr><td><b>Tank vacuum / collapse</b></td><td>Loss of the IGS during discharge</td><td>125% blower capacity, stop the discharge immediately</td></tr>
   <tr><td><b>Air ingress</b></td><td>Air enters the tank when the vacuum relief opens</td><td>Maintain positive pressure, topping-up</td></tr>
   <tr><td><b>Corrosion</b></td><td>SO₂ + water = acid; in the deck main and the scrubber</td><td>Scrubber efficiency, drains, fresh-air purge on shutdown</td></tr>
   <tr><td><b>Pyrophoric ignition</b></td><td>Iron sulphide glows when it meets air during gas freeing</td><td>Controlled ventilation, keeping surfaces wet</td></tr>
   <tr><td><b>Static electricity</b></td><td>Washing, gauging, sampling</td><td>Inert atmosphere, bonding, waiting times</td></tr></table>
   <h4>Toxic constituents of flue gas</h4>
   <table><tr><th>Gas</th><th>Typical content</th><th>TLV</th><th>Effect</th></tr>
   <tr><td>Nitrogen oxides (NO / NO₂)</td><td>~200 ppm fresh, 10-20 ppm after 1-2 days</td><td>NO 25 ppm · NO₂ 3 ppm</td><td>Little smell; forms nitrous and nitric acid with water</td></tr>
   <tr><td>Sulphur dioxide (SO₂)</td><td>~2000 ppm raw, &lt;300 ppm scrubbed</td><td>2 ppm (STEL 5 ppm)</td><td>Pungent; irritates eyes, nose and throat</td></tr>
   <tr><td>Carbon monoxide (CO)</td><td>a few ppm, &gt;200 ppm with poor combustion</td><td>25 ppm</td><td>Odourless; blocks the oxygen uptake of the blood</td></tr></table>
   <h4>Oxygen deficiency</h4>
   <ul><li><b>21%</b> normal air · at <b>19%</b> reasoning is already impaired and the victim does not notice it</li>
   <li><b>below 16%</b> — loss of consciousness can be rapid</li>
   <li><b>below 8%</b> — immediate unconsciousness and rapid death</li></ul>
   <h4>Recurring lessons from accidents</h4>
   <ol><li><b>Assuming instead of measuring.</b> The assumption that "the tank was inert" is worthless unless it is confirmed by measurement.</li>
   <li><b>Bypassing alarms.</b> A shutdown was disabled to keep the operation going — and then the accident followed.</li>
   <li><b>Breaking the sequence.</b> Purging was skipped and the tank was ventilated directly.</li>
   <li><b>Lack of maintenance.</b> P/V valves stuck, the water seal frozen, the analyser not calibrated.</li>
   <li><b>Lack of training.</b> The team did not know what the alarm meant and responded incorrectly.</li></ol>
   <div class="note"><b>Summary principle:</b> the IGS is not a passive auxiliary system but an <b>active safety system</b>. Keeping it in working order, operating it correctly and testing it regularly is the joint responsibility of the bridge and the engine room.</div>`},

  m7:['Cargo Pumps and Steam', 'Turbines, boiler load, IG quality'],

  l26:{t:'Steam-turbine-driven cargo pumps',
    hud:['Cargo Pumps',
      'Three vertical centrifugal pumps driven by steam turbines. Why not electric motors?'],
    doc:`<h4>Why a steam turbine?</h4>
   <ul><li><b>No spark risk:</b> the pump room is a hazardous space. A steam turbine does not carry the ignition risk of an electric drive; the turbine sits outside the cargo block and only the shaft goes down into the pump room through a gas-tight gland.</li>
   <li><b>Continuously variable speed:</b> the turbine speed is set steplessly with the steam nozzle valves. The discharge rate can therefore be matched to the shore acceptance rate and to the IGS capacity.</li>
   <li><b>High power density:</b> the power needed for a pump of 3,500 m³/h is delivered compactly by steam.</li>
   <li><b>The steam is there anyway:</b> while the boiler produces flue gas for the IGS it also supplies the turbine steam.</li></ul>
   <h4>Plant arrangement</h4>
   <dl class="kv">
   <dt>Number of pumps</dt><dd>3 × vertical centrifugal, 3,500 m³/h each</dd>
   <dt>Total capacity</dt><dd>~10,500 m³/h + stripping pump 260 m³/h — inside the 125% margin of the 13,150 m³/h IG plant</dd>
   <dt>Drive</dt><dd>Steam turbine, ~4,300 rpm, governor controlled</dd>
   <dt>Exhaust</dt><dd>To the condenser; the condensate returns to the boiler</dd>
   <dt>Suction</dt><dd>From the cargo suction main, through the tank suction valves</dd>
   <dt>Discharge</dt><dd>Common discharge line → cargo manifold → shore</dd></dl>
   <h4>Turbine protections</h4>
   <table><tr><th>Protection</th><th>Reason</th></tr>
   <tr><td>Overspeed trip</td><td>On a sudden loss of load the turbine runs away; mechanical damage</td></tr>
   <tr><td>Low lube oil pressure</td><td>Bearing damage</td></tr>
   <tr><td>High vibration / axial displacement</td><td>Rotor contact</td></tr>
   <tr><td>Loss of suction (cavitation)</td><td>The pump draws air once the tank is empty</td></tr>
   <tr><td>Excess vacuum (loss of the IGS)</td><td>Risk of tank collapse — the pumps are stopped</td></tr></table>
   <div class="note dgr"><b>The link with the IGS:</b> every m³ of cargo drawn out by the pumps must be replaced by inert gas. That is why the IGS blower capacity must be at least <b>125%</b> of the maximum discharge rate. If the <b>Cargo Flow</b> gauge on the right-hand panel exceeds the <b>Gas Flow</b> gauge, the pressure starts to fall.</div>`},

  l27:{t:'The chain: pump → steam → boiler → IG quality',
    hud:['System Coupling',
      'The steam demand of the cargo pumps sets the boiler load, and the boiler load sets the flue gas O₂.'],
    steps:[
      ['Start: the pumps are stopped',
       'The system is in service but the cargo pumps are not running. The steam demand is only the ship service load and a little steam dump — the boiler load is low.'],
      ['Low boiler load = high O₂',
       'At low load the boiler is supplied with excess air for combustion. The O₂ in the flue gas rises and the quality of the supply gas deteriorates. Watch the analyser.'],
      ['Start the cargo pumps',
       'Three turbines are put in service. The steam demand jumps and the boiler load rises.'],
      ['The boiler load is rising',
       'Steam demand up → boiler load up → combustion improved → flue gas O₂ down. The IG quality recovers by itself.'],
      ['Stop the pumps — what happens?',
       'The discharge is finished and the turbines have stopped. The steam demand has fallen, so the boiler load will fall too and the O₂ will rise again.'],
      ['The O₂ is rising again',
       'Because the boiler load has fallen, the flue gas O₂ climbs again. This is the most common IG quality problem on real ships.'],
      ['The remedy: the steam dump valve',
       'Steam is bypassed to the condenser to raise the boiler load artificially. The IG quality is maintained even with no cargo pump running.'],
      ['Quality restored',
       'The boiler load has risen and the O₂ is back below 5%. Remember this chain: PUMP → STEAM → BOILER → O₂.'],
      ['Summary',
       'The IGS is not a box that works on its own. It forms one whole together with the cargo, steam and combustion systems.']],
    doc:`<h4>The chain of dependence</h4>
   <p><code>Cargo pump speed → steam demand → boiler load → excess combustion air → flue gas O₂ → IG quality → tank atmosphere</code></p>
   <table><tr><th>Condition</th><th>Boiler load</th><th>Flue gas O₂</th><th>Result</th></tr>
   <tr><td>3 pumps at full speed</td><td>~95%</td><td>~2%</td><td>Excellent IG quality</td></tr>
   <tr><td>1 pump at half speed</td><td>~25%</td><td>~8%</td><td>Borderline — alarm</td></tr>
   <tr><td>Pumps stopped</td><td>~12%</td><td>~9-10%</td><td>Quality inadequate, delivery cut</td></tr>
   <tr><td>No pumps + steam dump</td><td>~90%</td><td>~2%</td><td>Quality maintained</td></tr></table>
   <div class="note"><b>Practical rule:</b> do not forget to open the steam dump valve as the discharge ends or as the pump speed is reduced; otherwise the IG quality deteriorates exactly while the tanks are being stripped.</div>`},

  l28:{t:'Full discharge operation',
    hud:['Discharge',
      '3 pumps, 12 cargo tanks, IG balance. The cargo flow must not exceed the gas flow.'],
    steps:[
      ['Condition before discharge',
       'The tanks are full and inert. The IGS is in service, the gas quality verified and the deck pressure positive.'],
      ['Manifold connection and line-up',
       'The shore arm is connected and the master valves and tank suction valves are open. The deck isolating valve is open, the mast riser CLOSED (the gas must stay in the tank).'],
      ['First pump — low speed',
       'CP-1 is started at low speed. The line pressure and the tank pressure are watched.'],
      ['Increase the rate gradually',
       'The pressure is steady. The second and third pumps are started and the speed is raised.'],
      ['Balance check',
       'Compare the Cargo Flow with the Gas Flow on the right-hand panel. The IG flow must be GREATER than the cargo flow.'],
      ['The tanks are emptying',
       'The tank levels fall and inert gas takes the place of the cargo. The dark line under the tank bars is the cargo level.'],
      ['Stripping and completion',
       'As the levels fall the main pumps are slowed down in stages and the stripping pump is started.'],
      ['Discharge completed',
       'The pumps are stopped. The tanks are empty but INERT and at positive pressure. The steam dump must stay open — otherwise the IG quality deteriorates.']],
    doc:`<h4>What to watch during discharge</h4>
   <ul><li><b>Deck pressure</b> — positive and stable; reduce the rate if it falls</li>
   <li><b>Cargo flow / IG flow ratio</b> — the IG must always be on top</li>
   <li><b>Supply O₂</b> — below 5%</li>
   <li><b>Tank levels</b> — they must fall evenly, keeping trim and stability</li>
   <li><b>Turbine speeds and bearing temperatures</b></li></ul>
   <div class="note warn"><b>Setting the rate:</b> three limits govern the discharge rate — the shore acceptance rate, the pump capacity and the <b>IGS capacity</b>. Whichever is the smallest governs the operation.</div>`},

  m8:['Scenarios', 'Free operation + 10 abnormal situations'],

  s0:{t:'Free Operation — Control Station',
    hud:['Free Operation',
      'Run the plant yourself from the CONTROL tab on the right-hand panel. No guidance, real consequences.'],
    doc:`<h4>The control station</h4>
   <p>The <b>CONTROL</b> tab at the top of the right-hand panel puts the whole plant in your hands. You do not have to follow the lesson steps — you operate the valves, blowers, pumps and boiler yourself and watch the result on the instruments and in the 3D scene.</p>
   <h4>What is available?</h4>
   <table><tr><th>Group</th><th>Controls</th></tr>
   <tr><td><b>Operating Mode</b></td><td>Idle · Inerting · Topping-up · Purging · Gas-Free · Loading · Discharge · COW</td></tr>
   <tr><td><b>Preset States</b></td><td>Reset · In service · Loaded passage · Ready to discharge · Empty/HC filled · Sour cargo loaded</td></tr>
   <tr><td><b>IGS Plant</b></td><td>Scrubber and water seal pumps, 2 blowers, fresh-air mode, flue gas / vent / non-return / deck isolating / mast riser valves</td></tr>
   <tr><td><b>Pressure Control</b></td><td>Gas regulating valve (automatic/manual), pressure set point</td></tr>
   <tr><td><b>Steam / Boiler</b></td><td>Steam dump valve, boiler load indicator</td></tr>
   <tr><td><b>Cargo Pumps</b></td><td>CP-1/2/3 start-stop and speed, stripping pump, loading rate</td></tr>
   <tr><td><b>Tank Valves</b></td><td>The branch valve of each of the 14 tanks individually + group commands</td></tr>
   <tr><td><b>IGG</b></td><td>Inert gas generator: start/stop (purge → ignition → load), fuel, outlet valve, load set</td></tr>
   <tr><td><b>O₂ Analyser</b></td><td>Power, warm-up indicator, zero/span calibration — the deck isolating valve does not open until it is verified</td></tr>
   <tr><td><b>Cargo and Environment</b></td><td>Sweet / sour (H₂S) crude, day/night temperature cycle (thermal breathing), mean temperature and swing</td></tr>
   <tr><td><b>Enclosed Space Entry</b></td><td>Select a tank → permit form: live readings, portable fan, checklist, gas-free certificate</td></tr>
   <tr><td><b>Assessment Session</b></td><td>Starts with your first command; rule violations cost points; IG log book and report (Report)</td></tr>
   <tr><td><b>Fault Injection</b></td><td>12 faults + blackout + interlock bypass (instructor panel)</td></tr></table>
   <h4>Exercises worth trying</h4>
   <ol><li><b>Start-up:</b> Reset → water pumps → switch on the O₂ analyser, wait and calibrate → flue gas valve → open the vent → start a blower → wait for O₂ ≤ 5% → open the mast riser → open the deck isolating valve → open the tank valves.</li>
   <li><b>The 125% rule:</b> Ready to discharge → run all three pumps at full speed, then throttle the main control valve to about 40%. Watch the pressure collapse and the LOW LOW trip two minutes later.</li>
   <li><b>The steam chain:</b> Stop the pumps and watch what happens to the boiler load and the O₂ with the steam dump closed.</li>
   <li><b>The vent route:</b> Open the tank valves with the mast riser closed; watch the P/V valves lift.</li>
   <li><b>A fault:</b> Inject a loss of water seal level and observe the automatic shutdown.</li></ol>
   <div class="note warn"><b>Note:</b> in free operation no protection warns you in advance — the alarms and shutdowns behave as they do in the real system, but the decisions are entirely yours. Seeing the consequence of a mistake teaches more than memorising the correct answer.</div>`},

  s1:{t:'SCN-1 · High oxygen (loss of boiler load)',
    hud:['High O₂',
      'As the discharge ends the pumps slow down, the boiler load falls and the supply O₂ rises.'],
    steps:[
      ['Situation',
       'The final stage of the discharge. The pumps are at low speed and the steam demand is small. The supply O₂ is climbing and approaching the 8% limit.'],
      ['Observation',
       'The boiler load is around 20%. The scrubber and blowers are normal and the temperature is normal. The problem is at the gas source.'],
      ['The automatic shutdown operates',
       'The O₂ passed 8%; the deck isolating valve closed automatically. No gas is reaching the tanks, and if the discharge continues the pressure will fall.'],
      {q:'What is the first thing to do here?', o:[
        ['Stop the cargo discharge, raise the boiler load with the steam dump, vent the gas to atmosphere until the quality recovers',
         'Correct. If the IGS cannot deliver acceptable gas, the cargo operation is stopped. The boiler load is raised with the steam dump; the gas is released to atmosphere through the vent line while the O₂ comes down.'],
        ['Bypass the automatic shutdown and open the deck isolating valve by hand',
         'Definitely not. Disabling a safety barrier is forbidden and the tank atmosphere would be degraded.'],
        ['Increase the pump speed, the higher flow will solve it',
         'Partly logical but in the wrong order. A higher rate does raise the boiler load, but meanwhile off-specification gas keeps going into the tank and degrades its atmosphere. The operation is stopped first.'],
        ['Start the second IG blower',
         'No. More blowers increase the flow, not the O₂ content of the gas. The problem lies in the combustion quality.']]},
      ['Response',
       'The discharge is stopped, the steam dump is opened and the gas is directed to atmosphere.'],
      ['Back to normal',
       'O₂ ≤ 5%. The deck isolating valve can be reopened and the discharge resumed. The event is recorded.']]},

  s2:{t:'SCN-2 · High pressure (vent route closed)',
    hud:['High Pressure',
      'During inerting the mast riser was left closed. The pressure is climbing fast.'],
    steps:[
      ['Situation',
       'Inert gas is being delivered to the tanks but no escape route has been opened for the displaced gas. The pressure is rising.'],
      ['The P/V valves lift',
       'The pressure has passed 1400 mmWG; the tank P/V valves have opened and gas is escaping to atmosphere. This is not normal operation but a safety device coming into action.'],
      ['The P/V breaker operates',
       'The pressure has passed 2000 mmWG as well; the liquid-filled P/V breaker has come in as the last barrier. The high pressure alarm is active.'],
      {q:'What is the real danger of this pressure level?', o:[
        ['The tank top structure, the deck plating and the gaskets/welds are strained; permanent deformation and leakage can result',
         'Correct. The P/V valves and the breaker do provide protection, but working against the design limit risks structural damage, blown gaskets and a hydrocarbon leak on deck.'],
        ['There is no danger, the relief valves are there anyway',
         'Wrong. Safety devices are a last resort, not a tool of normal operation. Lifting valves also cause gas to accumulate on deck.'],
        ['The tank O₂ content rises',
         'No. At high pressure gas escapes OUTWARDS; air does not enter. The O₂ problem arises under vacuum.'],
        ['The inert gas blowers are damaged',
         'That may be a secondary effect, but the main risk is to the tank and deck structure.']]},
      ['Response',
       'The gas regulating valve is throttled and the mast riser is opened. The pressure comes back to normal.'],
      ['The pressure is back to normal',
       'The displaced gas is now released through the mast riser; the pressure settles in the 100-400 mmWG band.'],
      ['Lesson',
       'The escape route is opened BEFORE gas is delivered to a tank. In the start-up procedure the mast riser step comes before the tank branch step.']]},

  s3:{t:'SCN-3 · Low pressure and vacuum (insufficient IG)',
    hud:['Vacuum',
      'The discharge rate has exceeded the IG capacity. The pressure is falling: risk of vacuum and air ingress.'],
    steps:[
      ['Situation',
       'Three pumps are at full rate (~10,500 m³/h) while the main control valve is throttled and only one blower is in service (~7,200 m³/h). The cargo flow exceeds the gas flow.'],
      ['The pressure is falling',
       'On the right-hand panel, Cargo Flow > Gas Flow. The deck pressure is dropping towards the LOW alarm at 200 mmWG. Someone has bypassed the LOW LOW trip of the cargo pumps, so nothing will stop them.'],
      ['Vacuum and air ingress',
       'The pressure has gone negative. The tank P/V valves have opened on the vacuum side and AIR is entering the tanks. Watch the tank O₂ values.'],
      {q:'Which is the most serious risk in this situation?', o:[
        ['The air entering the tank makes the atmosphere non-inert — a flammable mixture can form',
         'Correct. Structural collapse is serious too, but the main danger is air entering a tank rich in hydrocarbon vapour and carrying the mixture into the flammable zone.'],
        ['The cargo pumps will cavitate',
         'They may, but that is a secondary consequence.'],
        ['The cargo goes ashore more slowly',
         'That is an efficiency issue, not a safety issue.'],
        ['The IG line corrodes',
         'Unrelated. Corrosion comes from SO₂ and condensation.']]},
      {q:'What is the correct order of response?', o:[
        ['Slow down / stop the cargo pumps → start the second blower → once the pressure recovers, measure the atmosphere and re-inert',
         'Correct. Reduce the side that breaks the balance (pump flow) first, then increase the IG capacity. Because air has entered, the atmosphere must be verified again and re-inerted if necessary.'],
        ['Open the mast riser to equalise the pressure',
         'That would be a disaster. Opening the mast riser under negative pressure draws AIR straight in from the atmosphere.'],
        ['Carry on discharging, the P/V valves are doing their job',
         'No. The vacuum relief protects the tank by admitting air, but it degrades the atmosphere. The operation must be stopped.'],
        ['Close the gas regulating valve completely',
         'The opposite of what is needed. That cuts off the gas to the tank altogether and deepens the vacuum.']]},
      ['Response',
       'The pumps are stopped, the second blower is started and the gas regulating valve is opened.'],
      ['Re-inerting',
       'The pressure has recovered, but air has entered the tanks. Before the discharge is resumed every tank must be measured and O₂ < 8% verified.'],
      ['Lesson',
       'The IG plant must deliver at least 125% of the discharge rate. With the main control valve throttled, the 13,150 m³/h plant cannot keep up with a full-rate discharge.']]},

  s4:{t:'SCN-4 · Cargo pump turbine trip',
    hud:['Turbine Trip',
      'During the discharge the CP-1 turbine tripped on low oil pressure.'],
    steps:[
      ['Situation',
       'The discharge is running on three pumps and the balance is normal.'],
      ['FAULT — CP-1 has tripped',
       'The turbine shut down on low lube oil pressure. The flow dropped suddenly and the line pressure jumped.'],
      {q:'What is the IMMEDIATE effect of the turbine trip on the IGS?', o:[
        ['With the cargo flow reduced, the deck pressure RISES — the IG becomes excessive',
         'Correct. On a sudden loss of flow the IG production stays the same while the consumption falls, so the pressure rises. The gas regulating valve balances this automatically, but it must be watched. The steam demand also drops, so the boiler load and the gas quality change as well.'],
        ['The pressure falls and a vacuum forms',
         'The opposite. A vacuum occurs when the cargo flow EXCEEDS the IG flow. Here the reverse happens.'],
        ['The tank O₂ content rises suddenly',
         'No. As long as no air enters, the O₂ does not change.'],
        ['The water seal level falls',
         'Unrelated.']]},
      ['Secondary effect: steam demand',
       'With one turbine stopped the steam demand has fallen; the boiler load and hence the gas quality are affected. The chain is at work again.'],
      ['Response',
       'CP-1 is isolated and its lube oil system will be checked. The operation is balanced with the remaining two pumps and the steam dump.'],
      ['Balance restored',
       'The rate has dropped but the IG capacity is still sufficient. The cargo plan is updated and the shore is informed.']]},

  s5:{t:'SCN-5 · O₂ analyser failure',
    hud:['Analyser Failure',
      'The fixed analyser reads 1.2% while the portable instrument measures 9% in the tanks.'],
    steps:[
      ['Situation',
       'The fixed analyser reads a constant 1.2% — suspiciously steady and low. The deck watch measured 9% O₂ in a tank with a portable instrument.'],
      {q:'Why is a falsely LOW reading from the fixed analyser so dangerous?', o:[
        ['The system shows that "everything is fine"; off-specification gas goes into the tanks and nobody notices',
         'Correct. A falsely low reading also disables the high O₂ alarm and the automatic shutdown. All those barriers hang on the same sensor — which is why cross-checking is mandatory.'],
        ['The analyser alarms and the system stops',
         'No. A low reading raises no alarm; that is exactly the danger.'],
        ['The tank pressure is measured incorrectly',
         'Unrelated — that is a separate measuring circuit.'],
        ['The boiler load is calculated incorrectly',
         'Unrelated.']]},
      {q:'What should be done?', o:[
        ['Stop the gas supply to the tanks, calibrate the analyser with zero and span, check the sample line flow and filter',
         'Correct. If the measurement cannot be trusted, the operation stops. The calibration (zero gas + clean air 20.9%), the sample flow, the water trap and the filter are checked. Until it is verified, work continues on portable measurements and records are kept.'],
        ['Trust the portable instrument and carry on with the operation',
         'Not enough. The fixed analyser is part of the mandatory recording and feeds the automatic shutdowns. It cannot be left defective.'],
        ['Take the analyser out of service and silence the alarm',
         'Definitely not. That would remove a safety barrier.'],
        ['Close the tank valves and wait',
         'Incomplete. Correct as far as it goes, but the root cause must be removed.']]},
      ['Response',
       'The supply was stopped, the analyser calibrated and the sample line cleaned. The true O₂ value has come to light.'],
      ['The real situation is visible',
       'Because the boiler load was low the gas really was poor. The quality is corrected with the steam dump.'],
      ['Re-inerting the tanks',
       'The tanks that received off-specification gas are re-inerted and verified by measurement.']]},

  s6:{t:'SCN-6 · Blackout',
    hud:['Blackout',
      'A blackout during the discharge — the IG blowers and the control system have stopped.'],
    steps:[
      ['Situation',
       'While the discharge was running the generator went off line. The IG blowers stopped and the supply to the automatic control and the analyser was lost.'],
      ['The critical point',
       'Because the steam turbines are INDEPENDENT of electrical power, the cargo pumps keep running — while the IG supply has stopped. The pressure is falling fast.'],
      {q:'Why do steam-turbine pumps that keep running in a blackout create an extra hazard?', o:[
        ['Cargo keeps being drawn out although the IG supply has stopped — vacuum and air ingress develop very quickly',
         'Correct. Electric pumps would have stopped by themselves in a blackout. A steam turbine does not; that is why the blackout procedure requires the cargo pumps to be stopped BY HAND immediately.'],
        ['The turbines will overspeed',
         'The governor is mechanical and holds the speed. That is not the main problem.'],
        ['The steam pressure falls',
         'As long as the boiler is running, the steam continues.'],
        ['The cargo stops going ashore',
         'Quite the opposite — it keeps going, and that is the problem.']]},
      ['Emergency response',
       'The cargo pumps are stopped by hand, the manifold valves are closed and the shore is warned.'],
      ['Power restored',
       'The emergency generator is on line. The IG blowers are restarted and the system is brought back with the full procedure.'],
      ['Verifying the atmosphere',
       'If air entered during the vacuum, the tanks must be re-inerted. The discharge is not resumed without measurement.'],
      ['Lesson',
       'The blackout procedure must take into account that the IGS and the cargo pumps are supplied from different energy sources.']]},

  s7:{t:'SCN-7 · Overpressure during loading',
    hud:['Loading Pressure',
      'The shore increased the loading rate; the vent capacity is not enough and the tank pressure is rising.'],
    steps:[
      ['Situation',
       'Loading is in progress. The shore raised the rate to 18,000 m³/h while the mast riser valve was left only partly open. The displaced gas cannot be released fast enough.'],
      ['The pressure is climbing',
       'The tank P/V valves are approaching their lifting point. There is a risk of hydrocarbon vapour accumulating on deck.'],
      {q:'What is the correct response?', o:[
        ['Ask the shore to reduce the loading rate; stop the loading if necessary',
         'Correct. The loading rate cannot exceed the vent capacity of the ship. The maximum loading rate is agreed on the Ship/Shore Safety Checklist, and if it is exceeded the operation is stopped.'],
        ['Open the tank P/V valves by hand',
         'No. The P/V valves are automatic safety devices; manual interference is both forbidden and increases the accumulation of gas on deck.'],
        ['Start the IG blowers',
         'The opposite of what is needed. During loading gas LEAVES the tank; pushing more gas in raises the pressure further.'],
        ['Open the deck isolating valve',
         'Useless. The plant is stopped; the real problem is the mismatch between the vent capacity and the loading rate.']]},
      ['Response',
       'The mast riser valve is fully opened and, after contact with the shore, the loading rate is reduced to 11,000 m³/h.'],
      ['Balance restored',
       'The pressure is in the safe band. Loading continues at the normal rate.'],
      ['Lesson',
       'The maximum loading rate is limited by the vent (mast riser / vapour return) capacity of the ship and is agreed with the shore in writing before loading.']]},

  s8:{t:'SCN-8 · Frozen water seal (cold climate)',
    hud:['Freezing',
      'Winter passage. The water seal heating has failed and the level reading is doubtful.'],
    steps:[
      ['Situation',
       'The outside air is -8°C. The steam heating of the deck water seal has failed. The level gauge may be frozen; no flow can be seen in the supply line.'],
      ['Why it is lethal',
       'A frozen water seal is no barrier. With the tank pressure at 600 mmWG there is a risk of hydrocarbon gas passing into the engine room.'],
      {q:'What is the most misleading thing about a frozen water seal?', o:[
        ['The level gauge can show "full"; ice does not indicate the true level and the alarm can be late even though there is no water flow',
         'Correct. Freezing deceives both the barrier and the gauge. That is why in cold climates the heating, the supply flow and the overflow line are verified PHYSICALLY — the gauge is not trusted.'],
        ['Ice is actually a better barrier',
         'No. Ice leaves channels, cracks and can let gas through; it also damages the shell as it expands.'],
        ['Freezing only increases the water consumption',
         'No, it removes the safety barrier itself.'],
        ['The water keeps flowing even without heating',
         'Wrong — if the line and the chamber freeze, the flow stops.']]},
      ['Response',
       'The IGS was stopped and the deck isolating valve closed. The heating was repaired, the line thawed and the level and flow confirmed visually.'],
      ['Winter passage precautions',
       'The heating is in service, the drains have been checked and the overflow line is clear. The system can be restarted with the full procedure.'],
      ['Lesson',
       'In a cold climate the water seal, the P/V valves, the P/V breaker and the drains are each protected against freezing separately and checked physically.']]},

  s9:{t:'SCN-9 · Full voyage cycle (reference operation)',
    hud:['Voyage Cycle',
      'Discharge → purging → gas freeing → inerting → loading. The complete cycle.'],
    steps:[
      ['1 · Loaded arrival',
       'The tanks are full, inert (O₂ 4%) and at positive pressure. The ship has arrived at the discharge port.'],
      ['2 · Discharge',
       'The manifold is connected and three pumps are put in service. The IG flow is kept above the cargo flow.'],
      ['The tanks are emptying',
       'As the levels fall, inert gas takes the place of the cargo. The pressure stays positive.'],
      ['3 · Discharge complete, pumps stopped',
       'The tanks are empty but rich in HC vapour. The steam dump is opened to maintain the IG quality.'],
      ['4 · Purging (tank 1P)',
       'Tank 1P, which is to be prepared for entry, is purged with inert gas; the HC is brought below 2%.'],
      ['Purging in progress',
       'Follow the HC curve on the trend graph.'],
      ['5 · Gas freeing',
       'The IGS is isolated and the blowers are switched to fresh-air mode. The O₂ is rising towards 21%.'],
      ['Ventilation',
       'The tank is being prepared for entry. No entry without measurement and an entry permit.'],
      ['6 · Re-inerting',
       'The maintenance is finished. Before loading, the tank must be inerted again: O₂ < 8%.'],
      ['Inerting',
       'The O₂ is falling. The other tanks are already inert; only the tank that was opened is being handled.'],
      ['7 · Loading',
       'All tanks are inert. The mast riser is open and loading from shore begins.'],
      ['Loading in progress',
       'The displaced gas is released through the mast riser. The pressure is positive but below the P/V setting.'],
      ['8 · Cycle complete',
       'The tanks are full, inert and at positive pressure. The pressure is monitored on passage and topped up if it falls.']],
    doc:`<h4>The IGS through the voyage cycle</h4>
   <table><tr><th>Phase</th><th>IGS duty</th><th>Critical value</th></tr>
   <tr><td>Loaded passage</td><td>Maintain positive pressure, topping-up</td><td>&gt; 200 mmWG (LOW alarm)</td></tr>
   <tr><td>Discharge</td><td>Replace the cargo that leaves</td><td>IG flow ≥ cargo flow</td></tr>
   <tr><td>Ballast passage</td><td>Keep the atmosphere inert</td><td>O₂ &lt; 8%</td></tr>
   <tr><td>Purging</td><td>Reduce the HC</td><td>HC &lt; 2%</td></tr>
   <tr><td>Gas freeing</td><td>Admit air</td><td>O₂ 20.9% · HC &lt; 1% LEL</td></tr>
   <tr><td>Inerting</td><td>Preparation before loading</td><td>O₂ &lt; 8%</td></tr>
   <tr><td>Loading</td><td>Release the displaced gas</td><td>Pressure &lt; P/V setting</td></tr></table>`},

  s10:{t:'SCN-10 · Sour crude: the H₂S hazard',
    hud:['H₂S',
      'A sour (high-sulphur) cargo is being loaded; there is H₂S in the vented gas. The deck detector is in alarm.'],
    steps:[
      ['Situation',
       'The tanks contain sour crude; loading continues and the displaced gas leaves through the mast riser. The H₂S in the ullage spaces is high. The deck H₂S detector is in alarm.'],
      ['Observation',
       'H₂S > 10 ppm in the vented gas. The wind may be carrying the gas towards the accommodation. The odour threshold of H₂S is very low, but at high concentration the sense of smell is paralysed — smell is not a reliable warning.'],
      {q:'H₂S alarm on deck during loading: what are the first measures?', o:[
        ['Restrict access to the deck, move the personnel upwind, shut the HVAC intakes of the accommodation and, if necessary, reduce the loading rate or use vapour return',
         'Correct. ISGOTT: with a cargo that carries an H₂S risk, access to the deck is controlled, the HVAC intakes are shut, measurements continue, and personal detectors and EEBDs are kept ready.'],
        ['Shut the mast riser and keep the gas in the tank',
         'Wrong. If the vent is shut while loading continues, the tanks are overpressurised and the P/V valves lift; the gas still comes out on deck, and in an uncontrolled way.'],
        ['Ventilate the tanks with fresh air',
         'Wrong. Admitting air to a loaded / inert tank takes the atmosphere into the flammable zone.'],
        ['Silence the alarm and carry on loading',
         'Absolutely wrong. Above 100 ppm H₂S can kill within minutes.']]},
      ['Response',
       'The loading rate has been reduced, access to the deck is restricted, the accommodation HVAC is shut and the personnel work with personal H₂S detectors.'],
      ['After discharge',
       'After a sour cargo has been discharged, the residue and the slop tanks go on producing H₂S. Measurements are mandatory during purging and gas freeing; the limit for entry is 5 ppm.'],
      ['Lesson',
       'H₂S: colourless, smells of rotten eggs, heavier than air. 10 ppm alarm / restriction · 100 ppm loss of smell · 500+ ppm rapid loss of consciousness. Measurement, wind direction, personal detector, EEBD.']],
    doc:`<h4>Hydrogen sulphide (H₂S)</h4>
   <table><tr><th>Concentration</th><th>Effect</th></tr>
   <tr><td>0.1-1 ppm</td><td>Odour threshold (rotten eggs)</td></tr>
   <tr><td>5 ppm</td><td>TLV-TWA — limit for enclosed space entry</td></tr>
   <tr><td>10 ppm</td><td>Deck alarm, restricted access, detector and EEBD</td></tr>
   <tr><td>100 ppm</td><td>The sense of smell is paralysed; irritation of the eyes and airways</td></tr>
   <tr><td>500+ ppm</td><td>Loss of consciousness and death within minutes</td></tr></table>
   <div class="note warn"><b>Cargo information:</b> with sour crude the H₂S concentration in the ullage space can be hundreds of ppm. Before loading, the cargo information (MSDS) is reviewed and the deck detectors and the wind direction are planned.</div>`},

  m9:['Assessment', 'Knowledge test and summary'],

  l40:{t:'Quick reference card',
    hud:['Quick Reference',
      'All the critical values and sequences on one page.']},

  l41:{t:'Knowledge test (33 questions)',
    hud:['Test',
      'A 33-question assessment. Pass mark 70%.']}
};
