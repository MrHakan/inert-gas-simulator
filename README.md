# Inert Gas System — 3D Training Simulator

A 3D training simulator for the **inert gas system (IGS) of a crude oil tanker** that runs in the browser: the
plant and the ship in 3D, a process model and a complete training programme, in English and Turkish.

![A lesson on a computer and on a phone](docs/screens.webp)

Based on SOLAS II-2 Reg. 4.5.5, FSS Code Chapter 15 and ISGOTT 6.

| Edition | Address | Plant data |
| --- | --- | --- |
| English | <https://mrhakan.github.io/inert-gas-simulator/> | Values of one ship (see *Plant data modelled*) |
| Türkçe | <https://mrhakan.github.io/inert-gas-simulator/tr/> | Generic training values: 2 × 8,000 m³/h blowers, P/V +1400/−350, breaker +2000/−700, 3 × 4,200 m³/h pumps |

Both editions have the same features and lessons. The old addresses (`IGS-3D-….html`) forward to the new ones.

The 3D view uses WebGPU, or WebGL 2 where WebGPU is missing. Picture quality adapts to the device; without either
the lessons and controls work without a picture.

## Running it locally

```bash
node _srv.js
```

then browse to <http://localhost:8733> (English) or <http://localhost:8733/tr/> (Türkçe). Opening `index.html`
from the disk does not work: browsers do not load modules from files.

## How the code is organised

There is no build step; the browser loads the files as they are.

| Path | Content |
| --- | --- |
| `index.html`, `tr/index.html` | The two pages. `<html lang>` picks the language, `data-plant` the plant |
| `src/plant/` | Plant data: `ship.js` (English), `generic.js` (Turkish), `common.js` |
| `src/text/<language>/` | All texts: lessons, test, equipment cards, reference card, help, interface (`tr/ui.js`) |
| `src/lessons/lessons.js` | Structure and logic of the lessons, shared by both languages |
| `src/sim/` | Process simulation, valve commands, plant set-ups |
| `src/models/`, `src/engine/` | 3D models and drawing |
| `vendor/three.js` | The parts of [three.js](https://threejs.org) r188 (MIT) that are used, bundled by `npm run vendor` |
| `src/ui/` | Interface |
| `vendor/fonts/` | National Park and IBM Plex Sans Condensed (OFL); the icons in `src/ui/icons.js` are from [Lucide](https://lucide.dev) (ISC) |

## What is in it

**9 modules, 46 lessons**

| Module | Content |
| --- | --- |
| Fundamentals | Fire triangle, flammability diagram, inert gas sources, regulatory framework |
| System components | End-to-end 3D tour, scrubber, blowers, deck water seal, P/V devices, instrumentation |
| Start-up procedure | Pre-start checks, interlocked cold start you perform yourself, step-by-step start-up, normal shutdown, IGG operation |
| Cargo operations | Inerting (dilution vs. displacement), loading, discharge, topping-up, day/night thermal breathing, COW |
| Purging and gas freeing | Purging to HC < 2%, gas freeing, enclosed space entry, entry permit and gas-free certificate |
| Alarms, faults and safety | Alarm and shutdown list, three fault scenarios, hazards, IG quality and cargo contamination |
| Cargo pumps and steam | Steam-turbine cargo pumps, the pump → steam → boiler → IG quality chain |
| Scenarios | Free operation plus 10 abnormal situations |
| Assessment | Quick reference card and a knowledge test (33 questions in English, 30 in Turkish) |

**Simulation** — an O₂ mixing model (dilution and displacement), a pressure balance based on the
connected gas volume, tank atmospheres per tank, the boiler-load / flue-gas-O₂ relationship, the steam
system and the cargo pumps, alarms, automatic shutdowns and a trend recorder.

**Phone and tablet** — the 3D view stays on top; lesson, monitoring, control and program are four tabs at the
bottom of the screen. Drag with one finger to rotate and pinch to zoom.

**Free operation control station** — valves, blowers, cargo pumps, steam dump, the branch valve of each
of the 14 tanks, operating modes, preset states and injectable faults, so the plant can be run
without following a lesson.

## Operating features

1. **Interlocks and start-up sequence** — blower start is blocked without scrubber water, water seal
   level or a gas source; the deck isolating valve stays locked until the O₂ analyser is warmed up,
   calibrated and reading ≤ 5%; a tank with an active entry permit cannot have its branch valve opened.
   The instructor can bypass the interlocks — every bypass costs points.
2. **Per-tank pressure and thermal breathing** — tanks with an open branch valve equalise with the deck
   main; an isolated tank carries its own pressure and is protected only by its own P/V valve. A day/night
   temperature cycle (≈ 34 mmWG per °C) raises the pressure in the afternoon and lets it fall at night,
   so topping-up becomes a real, observed need.
3. **Inert gas generator (IGG)** — an independent combustion unit for port operation with the boilers
   shut down: purge → ignition → load, its own blower and cooling, flame-failure and cooling-water trips,
   a 3D model in both scenes and a warning when the blowers are run with the uptake closed.
4. **Alarm management** — audible horn for critical alarms, ACK / silence, unacknowledged-alarm
   blinking and an alarm history (raised / acknowledged / cleared times).
5. **H₂S and enclosed space entry** — sour crude releases H₂S into the ullage space; a deck H₂S alarm
   during venting; an entry permit form with live measurements (O₂ 20.9%, HC < 1% LEL, H₂S < 5 ppm,
   isolation, portable ventilation), a supervisor checklist and a gas-free certificate. The permit is
   voided automatically if the atmosphere deteriorates or the branch valve is opened.
6. **Session scoring, IG log book and report** — free operation is scored against 13 rules (P/V lift,
   vacuum, cargo operation in a non-inert tank, interlock bypass, unacknowledged alarm, permit
   violation…); an hourly IG log book is kept and a printable / copyable report is produced.
7. **Persistent progress** — completed lessons, best test score, view preferences and session results
   are kept in the browser (localStorage) and can be reset from the lesson panel.

## Plant data modelled (English edition)

| Item | Value |
| --- | --- |
| Nominal capacity | 13,150 m³/h, min. 10 kPa at the main control valve |
| Inert gas blowers | 2 × 13,150 m³/h, 18.63 kPa (1900 mmWG) static, 112 kW |
| Scrubber | Cooling water 210 m³/h at 0.12 MPa · SO₂ removal ≥ 90% · outlet 3-5 °C above sea water |
| Flue gas inlet | Max. 400 °C, atmospheric |
| Deck water seal | Sealing water 2.4 m³/h · steam heating ~50 kg/h · low level alarm 50 mm below N.W.L. |
| Deck main working band | 2.0 – 15.0 kPa (200 – 1530 mmWG) |
| Pressure alarms | LOW 2.0 kPa · LOW LOW 1.0 kPa (cargo oil pumps trip after 2 min) · HIGH 15.0 kPa |
| P/V breaker | +18.53 / −6.18 kPa (+1890 / −630 mmWG) |
| Tank P/V valve | +1700 / −350 mmWG |
| Oxygen | Supply HIGH 5% · HIGH-HIGH 8% (supply to deck cut automatically) |
| IG temperature | Normal 5-60 °C, alarm 65 °C |
| Cargo pumps | 3 × 3,500 m³/h, steam turbine driven, plus a 260 m³/h stripping pump |

## Controls

| Action | Control |
| --- | --- |
| Rotate | Drag with the left button |
| Pan | Right button, or Shift + drag |
| Zoom | Mouse wheel |
| Equipment information | Click a label or the model |

Keyboard: `Space` play/pause · `←` `→` previous/next step · `L` labels · `C` cutaway · `F` gas flow ·
`W` wireframe · `S` sea · `G` schematic/ship view · `R` reset camera · `Esc` close window.

Progress, best test score and view preferences are kept in the browser and shared by both languages.

## Tests

```bash
node tests/lessons.mjs
```

Plays every lesson of both editions without a browser, at a normal pace and on a slow device at 4× speed, and
fails if a lesson cannot reach its goal. It also checks the O₂ cut-off, the vent valve, a faulty analyser, a
stopped plant, missing translations and that both languages have the same lesson steps. No dependencies; the
Pages workflow runs it before publishing.

```bash
node tools/screens.cjs <folder> [tr|en]
```

Takes a picture of every camera and of the main screens (needs Playwright).

## Publishing

The site is published by `.github/workflows/pages.yml` on every push to `main` (and on demand from the Actions
tab). The workflow runs the tests and copies the pages and `src/` as they are; nothing is built.

The first run needs *Settings → Pages → Source* set to **GitHub Actions**; the workflow tries to set
this itself, so in most cases there is nothing to do.

## Note

This simulator is a training aid. On board, the ship's own IGS operating manual, the checklists and the
company procedures always govern.
