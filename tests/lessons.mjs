// Plays every lesson of both editions without a browser and checks the process model.
// node tests/lessons.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

// What the trainee does on the control panel in the hands-on lessons of the Turkish edition.
const TRAINEE = {
  'l11b#3': ({ SIM }) => { SIM.eq.scrubPump = true; },
  'l11b#4': ({ SIM }) => { SIM.eq.sealPump = true; },
  'l11b#5': ({ SIM }) => { SIM.an.on = true; if (SIM.an.warm >= 0.999 && !SIM.an.cal) SIM.calibrate(); },
  'l11b#6': ({ SIM, V }) => { V('uptake', 1); V('vent', 1); SIM.steamDump = 0.9; },
  'l11b#7': ({ SIM, V }) => { if (!SIM.permit('fan1')) SIM.eq.fan1 = true; V('reg', 0.6); },
  'l11b#9': ({ SIM, V }) => { V('mast', 1); V('nonret', 1); V('vent', 0); if (!SIM.permit('deckiso')) V('deckiso', 1); },
  'l11b#10': ({ Vt }) => { Vt('cargo', 1); },
  'l20b#3': ({ SIM }) => { SIM.tankBy('1P').pvent = true; }
};
// The entry permit is signed in a dialog, which this test does not open.
const SKIPPED = ['l20b#4'];

// Stands in for the page and WebGL: every property exists, every call returns the same stand-in, numbers read as 0.
function stub() {
  const own = new Map();
  const p = new Proxy(function () {}, {
    get: (_, k) => k === Symbol.toPrimitive ? h => h === 'string' ? '' : 0 : k === Symbol.iterator ? () => [][Symbol.iterator]()
      : own.has(k) ? own.get(k) : ['length', 'width', 'height'].includes(k) ? 0 : p,
    set: (_, k, v) => (own.set(k, v), true),
    apply: () => p,
    construct: () => p
  });
  return p;
}

const problems = [];

function load(file) {
  const html = fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  const code = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
  const page = stub(), queue = [];
  const ctx = vm.createContext({
    document: page, navigator: page, localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    console: { log() {}, warn: e => problems.push(e), error: (...e) => problems.push(e.pop()) },
    addEventListener() {}, requestAnimationFrame() {}, setTimeout: f => queue.push(f), clearTimeout() {}, setInterval() {}, clearInterval() {}, performance, Image: page
  });
  ctx.window = ctx;
  vm.runInContext(code + ';globalThis.app={SIM,COURSE,UIST,VALVES,loadLesson,nextStep,animateNodes,rig,baseState,V,Vt};', ctx, { filename: file });
  for (let k = 0; k < 40 && queue.length; k++) queue.shift()();   // the boot sequence
  return ctx.app;
}

function play(app, fps, speed) {
  const { SIM, COURSE, UIST, loadLesson, nextStep, animateNodes } = app;
  const missed = [], dt = 1 / fps;
  let goals = 0;
  COURSE.forEach((m, mi) => m.lessons.forEach((L, li) => {
    if (!L.steps) return;
    loadLesson(mi, li);
    UIST.playing = true;
    for (let i = 0, T = 0, seen = -1; UIST.playing && i < 200000; i++) {
      const at = UIST.step, s = L.steps[at];
      if (s.until && at !== seen) goals++;
      seen = at;
      TRAINEE[`${L.id}#${at + 1}`]?.(app);
      SIM.step(dt * SIM.timeScale * speed);
      animateNodes(dt, T += dt);
      UIST.stepT += dt * speed;
      if (s.choices) UIST.answered = 0;
      const late = UIST.stepT > (s.dur || 6) * 3.4;
      if (s.manual || s.choices ? UIST.stepT > 2 : s.until ? s.until(SIM) || late : UIST.stepT > (s.dur || 6)) {
        if (s.until && !s.until(SIM)) missed.push(`${L.id}#${at + 1}`);
        nextStep();
      }
    }
  }));
  return { goals, missed };
}

for (const file of ['IGS-3D-Training-Simulator.html', 'IGS-3D-Egitim-Simulatoru.html']) {
  const app = load(file), { SIM, VALVES, rig, baseState, animateNodes } = app;
  const run = (seconds, dt = 2) => { for (let t = 0; t < seconds; t += dt) { SIM.step(dt); animateNodes(dt / 400, 0); } };

  for (const [fps, speed] of [[30, 1], [10, 4]]) {      // a normal pace, and a slow device at 4x speed
    const { goals, missed } = play(app, fps, speed);
    assert.ok(goals > 30, 'lessons were played');
    assert.deepEqual(missed.filter(id => !SKIPPED.includes(id)), [], `${file}, ${fps} fps, ${speed}x: lesson goals never reached`);
  }

  rig({ fans: 2, tanks: '1P', op: 'inert', mast: 1, press: 300, tankState: { o2: 5 } });
  run(60);
  assert.ok(SIM.eq.deckiso > 0.9, 'good gas goes to deck');
  SIM.faults.o2Sensor = true; SIM.faults.combustion = true; SIM.faults.boilerLow = true;
  run(4 * 3600);
  assert.ok(SIM.o2Sup < 2 && SIM.tanks[0].o2 > 8, 'a faulty analyser reads low while the tanks fill with bad gas');

  rig({ fans: 2, tanks: 'cargo', op: 'inert', mast: 1, press: 300 });
  SIM.faults.combustion = true; SIM.faults.boilerLow = true;
  run(1800);
  assert.ok(SIM.eq.deckiso < 0.01 && VALVES.deckiso.tgt === 0, 'O2 above 8% closes the deck valve, and it stays closed');
  assert.equal(SIM.log.filter(e => e.tag === 'TRIP').length, 1, 'the cut-off is logged once');

  rig({ fans: 2, tanks: '1P', op: 'inert', press: 0, vent: 1 });
  run(1800);
  assert.ok(SIM.tanks[0].inj < 1, 'an open vent valve sends the gas to atmosphere');

  baseState();
  run(10 * 3600);
  assert.equal(SIM.trip, null, 'a stopped plant does not trip');
  assert.deepEqual(problems.map(String), [], `${file}: errors while playing the lessons`);
  console.log(`${file}: all checks passed`);
}
