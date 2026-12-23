// Quick reference card.
export default `
<h4>🎯 Critical Values</h4>
<table><tr><th>Parameter</th><th>Value</th><th>Note</th></tr>
<tr><td>Supply gas O₂</td><td><b>≤ 5%</b></td><td>HIGH alarm at 5%</td></tr>
<tr><td>Tank atmosphere O₂</td><td><b>≤ 8%</b></td><td>HIGH/HIGH at 8% → supply cut</td></tr>
<tr><td>Critical O₂ (theoretical)</td><td>11%</td><td>No ignition below it</td></tr>
<tr><td>Deck main working band</td><td><b>2.0 – 15.0 kPa</b></td><td>200 – 1530 mmWG</td></tr>
<tr><td>Deck main LOW alarm</td><td>2.0 kPa (200 mmWG)</td><td>Reduce the discharge rate</td></tr>
<tr><td>Deck main LOW LOW</td><td><b>1.0 kPa (100 mmWG)</b></td><td>Regulatory minimum · cargo oil pumps trip after 2 min</td></tr>
<tr><td>Deck main HIGH alarm</td><td>15.0 kPa (1530 mmWG)</td><td>90% of the lowest relief setting</td></tr>
<tr><td>Tank P/V valve</td><td>+1700 / −350 mmWG</td><td>Varies from ship to ship</td></tr>
<tr><td>P/V breaker</td><td><b>+18.53 / −6.18 kPa</b></td><td>+1890 / −630 mmWG</td></tr>
<tr><td>IG temperature</td><td>normal 5-60°C, alarm <b>65°C</b></td><td>Alarm + shutdown</td></tr>
<tr><td>Blower capacity</td><td>≥ 125%</td><td>Of the max. discharge rate</td></tr>
<tr><td>Purging target</td><td>HC &lt; 2% vol.</td><td>Before ventilation</td></tr>
<tr><td>For entry</td><td>O₂ 20.9% · HC &lt; 1% LEL</td><td>+ entry permit</td></tr>
<tr><td>Mast riser exit velocity</td><td>≥ 30 m/s</td><td>Purge stacks ≥ 20 m/s</td></tr>
<tr><td>Scrubber outlet temp.</td><td>Sea water +3-5°C</td><td>Normal operation</td></tr></table>

<h4>🏭 Plant Data (as modelled)</h4>
<table><tr><th>Item</th><th>Data</th></tr>
<tr><td>System type</td><td>Flue-gas IGS, nominal capacity <b>13,150 m³/h</b></td></tr>
<tr><td>Discharge pressure</td><td>min. 10 kPa at the main control valve</td></tr>
<tr><td>Scrubber</td><td>13,150 m³/h · cooling water <b>210 m³/h at 0.12 MPa</b> · sealing water 2.6 m³/h</td></tr>
<tr><td>Scrubber performance</td><td>SO₂ removal <b>≥ 90%</b> (0.3% S at inlet) · outlet 3-5°C above sea water</td></tr>
<tr><td>Flue gas inlet</td><td>max. <b>400°C</b>, atmospheric · consumption ≥ 150% of nominal capacity</td></tr>
<tr><td>Inert gas fans</td><td><b>2 × 13,150 m³/h</b> · 18.63 kPa (1900 mmWG) · 112 kW motors, 440 V / 60 Hz</td></tr>
<tr><td>Fan after stop</td><td>fresh-water rinsing ~1 m³/h for 5-10 min</td></tr>
<tr><td>Deck water seal</td><td>13,150 m³/h · sealing water 2.4 m³/h · steam heating ~50 kg/h at 0.6 MPa</td></tr>
<tr><td>P/V breaker</td><td>+18.53 / −6.18 kPa (+1890 / −630 mmWG)</td></tr>
<tr><td>Valves</td><td>main control · purge control · 2 × uptake + air seal · fan in/outlet · vent before the deck seal</td></tr>
<tr><td>Control air</td><td>normal 0.69 MPa, LOW alarm 0.39 MPa</td></tr>
<tr><td>Sea water quality</td><td>filtered, mesh 4 mm, max. 32°C</td></tr></table>

<h4>▶️ Start-up Sequence</h4>
<ol><li>START the scrubber water circuit</li><li>OPEN the water seal supply, verify the level</li>
<li>OPEN the flue gas isolating valve</li><li>OPEN the atmospheric vent valve · deck isolating valve CLOSED</li>
<li>START a blower, open the gas regulating valve partly</li><li>VERIFY O₂ ≤ 5% (analyser)</li>
<li>Check the temperature and the scrubber performance</li><li>OPEN the mast riser / vent route</li>
<li>OPEN the deck isolating valve · CLOSE the vent</li><li>OPEN the tank branch valves</li>
<li>Set the pressure, monitor it and RECORD</li></ol>

<h4>⏹️ Shutdown Sequence</h4>
<ol><li>CLOSE the tank branches</li><li>CLOSE the deck isolating valve (lock the pressure in)</li>
<li>OPEN the atmospheric vent</li><li>CLOSE the flue gas isolating valve</li>
<li>PURGE with fresh air</li><li>STOP the blowers</li>
<li>Shut the scrubber water — <b>LEAVE the water seal RUNNING</b></li></ol>

<h4>🚨 Alarms and Shutdowns</h4>
<table><tr><th>Condition</th><th>Alarm</th><th>Automatic shutdown</th></tr>
<tr><td>O₂ HIGH 5% / HIGH-HIGH 8%</td><td>✔</td><td>✔ at 8% (supply to deck is cut)</td></tr>
<tr><td>Deck main LOW — 200 mmWG</td><td>✔</td><td>—</td></tr>
<tr><td>Deck main LOW LOW — 100 mmWG</td><td>✔</td><td>✔ cargo oil pumps after 2 min</td></tr>
<tr><td>Deck main HIGH — 1530 mmWG</td><td>✔</td><td>—</td></tr>
<tr><td>Scrubber cooling water LOW — 0.08 MPa</td><td>✔</td><td>✔</td></tr>
<tr><td>Gas temperature &gt; 65°C</td><td>✔</td><td>✔</td></tr>
<tr><td>Blower failure</td><td>✔</td><td>✔</td></tr>
<tr><td>Water seal level LOW — 50 mm below N.W.L.</td><td>✔</td><td>✔</td></tr>
<tr><td>Loss of power to control/analyser</td><td>✔</td><td>—</td></tr>
<tr><td>Control air LOW — 0.39 MPa</td><td>✔</td><td>✔ (valves to fail-safe)</td></tr></table>

<h4>🔄 Operation Sequences</h4>
<div class="note"><b>Gas-free tank → loading:</b> INERT (O₂&lt;8%) → load<br>
<b>After discharge → entry:</b> PURGE (HC&lt;2%) → GAS FREE (O₂ 20.9%) → entry permit → enter<br>
<b>On passage:</b> monitor the pressure → TOP UP if it falls<br>
<b>COW:</b> verify O₂&lt;8% → wash → keep measuring during the wash</div>

<h4>⚙️ Cargo Pumps and Tank Layout</h4>
<table><tr><th>Item</th><th>Value / Rule</th></tr>
<tr><td>Cargo tanks</td><td>6 pairs (1P/1S … 6P/6S) + 2 slop tanks = <b>14 tanks</b></td></tr>
<tr><td>Cargo pumps</td><td>3 × 3,500 m³/h, steam turbine driven</td></tr>
<tr><td>Stripping pump</td><td>260 m³/h</td></tr>
<tr><td>Total discharge rate</td><td>~10,500 m³/h</td></tr>
<tr><td>Required IG capacity</td><td>≥ 125% → 13,150 m³/h, delivered by one blower (2 × 100%)</td></tr>
<tr><td>Turbine speed</td><td>~4,300 rpm, governor controlled</td></tr>
<tr><td>Chain of dependence</td><td>Pump speed → steam demand → boiler load → flue gas O₂</td></tr>
<tr><td>While the pumps are stopped</td><td>Open the <b>steam dump</b> — otherwise the O₂ rises</td></tr></table>

<h4>🌡️ Thermal Breathing and Isolated Tanks</h4>
<table><tr><th>Item</th><th>Value / Rule</th></tr>
<tr><td>Temperature → pressure</td><td>At constant volume <b>≈ 34 mmWG / °C</b> (10330 mmWG / 300 K)</td></tr>
<tr><td>By day</td><td>The pressure rises → leave a margin to the HIGH alarm and the P/V setting (passage band 700-1000 mmWG)</td></tr>
<tr><td>At night</td><td>The pressure falls → <b>TOP UP</b> before it drops below 200 mmWG</td></tr>
<tr><td>Isolated tank (valve shut)</td><td>Does not equalise with the main; protected only by its <b>own P/V valve</b>. The P/V breaker does not protect an isolated tank</td></tr></table>

<h4>🔥 Inert Gas Generator (IGG)</h4>
<table><tr><th>Item</th><th>Value / Rule</th></tr>
<tr><td>Capacity · O₂</td><td>6,000 m³/h (generic training value) · 1.5-3.5% (independent of the boiler load)</td></tr>
<tr><td>Starting sequence</td><td>Sea water → fuel → 90 s air purge → ignition → load → quality on the vent line → deck</td></tr>
<tr><td>Trips</td><td>Flame failure · loss of cooling water · high temperature · low fuel pressure · electric power</td></tr>
<tr><td>Blowers</td><td>With the IGG running and the flue gas valve shut the blowers are STOPPED — otherwise air mixes in</td></tr></table>

<h4>🧪 H₂S and Enclosed Space Entry</h4>
<table><tr><th>Parameter</th><th>Limit</th></tr>
<tr><td>Entry: O₂ · HC · H₂S · CO</td><td><b>20.9% · &lt; 1% LEL · &lt; 5 ppm · &lt; 30 ppm</b> (top / middle / bottom)</td></tr>
<tr><td>Deck H₂S alarm</td><td>10 ppm → restrict access, shut the HVAC, stay upwind, detector + EEBD</td></tr>
<tr><td>Loss of smell</td><td>~100 ppm — smell is NOT a reliable warning; 500+ ppm is fatal</td></tr>
<tr><td>Permit</td><td>Isolated + blanked · continuous ventilation · attendant · communication · rescue equipment · approval · validity (8 h)</td></tr>
<tr><td>Automatic voiding</td><td>If the atmosphere degrades, the branch valve is opened or the time runs out → everyone leaves immediately</td></tr></table>

<h4>🔒 Interlocks</h4>
<table><tr><th>Command</th><th>Condition</th></tr>
<tr><td>Start an IG blower</td><td>Scrubber water ≥ 45% · water seal ≥ 40% · gas source · electric power · no trip</td></tr>
<tr><td>Open the deck isolating valve</td><td>Analyser verified (warmed up + calibrated) · O₂ ≤ 5% (with gas flowing)</td></tr>
<tr><td>Start the IGG</td><td>Fuel · sea water · electric power</td></tr>
<tr><td>Open a tank branch valve</td><td>No active entry permit for that tank</td></tr></table>

<h4>🔔 Alarm Management</h4>
<div class="note"><b>ACKNOWLEDGE (ACK)</b> silences the horn, the indication stays until the alarm condition is removed · <b>SILENCE</b> stops the horn until the next alarm · <b>HISTORY</b> shows the times raised / acknowledged / cleared. A critical alarm left unacknowledged for more than 10 minutes lowers the assessment score.</div>

<h4>❌ Never Do</h4>
<ul><li>Bypass an automatic shutdown</li>
<li>Open the deck isolating valve before the gas quality is verified</li>
<li>Deliver gas to a tank with the vent route closed</li>
<li>Ventilate directly without purging</li>
<li>Continue discharging or COW with the IGS defective</li>
<li>Enter a tank without measuring</li>
<li>Shut off the water seal supply when the IGS is stopped</li>
<li>Bypass an interlock without a risk assessment</li>
<li>Acknowledge an alarm without removing its cause</li>
<li>Open a branch valve while an entry permit is active</li>
<li>Run the blowers with the flue gas valve shut while the IGG is running</li></ul>`;
