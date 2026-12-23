// Pictures of every camera and the main screens, to compare before and after a change.
// Needs Playwright:  node tools/screens.cjs <output folder> [tr|en]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const out = path.resolve(process.argv[2] || 'screens'), edition = process.argv[3] || 'tr';
const page = 'file://' + path.resolve(__dirname, '..', edition === 'en' ? 'IGS-3D-Training-Simulator.html' : 'IGS-3D-Egitim-Simulatoru.html');
const HIDE = '#topbar,#hud,#viewbar,#legend,#camstrip,#playbar,#modal,#left,#right{display:none!important}#app{grid-template-rows:1fr!important}#main{grid-template-columns:1fr!important}';

(async () => {
  fs.mkdirSync(out, { recursive: true });
  // software rendering, so it also runs on a machine without a graphics card (slow, do not read frame rates from it)
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async size => { const p = await browser.newPage({ viewport: size }); await p.goto(page); await p.waitForTimeout(1600); return p; };
  const plant = () => { closeModal(); rig({ fans: 2, tanks: 'cargo', op: 'inert', mast: 1, press: 500, pumps: 2, tankState: { level: 0.4, o2: 5 } }); };

  await Promise.all(['schem', 'ship'].map(async scene => {
    const p = await open({ width: 760, height: 560 });
    await p.addStyleTag({ content: HIDE });
    await p.evaluate(plant);
    const cams = await p.evaluate(s => { setScene(s); document.getElementById('vLabels').click(); return (s === 'ship' ? CAMSTRIP_SHIP : CAMSTRIP_SCHEM).map(c => c[0]); }, scene);
    for (const cam of cams) {
      await p.evaluate(k => { gotoCam(k); CAM.step(10); CAM.step(10); }, cam);
      await p.waitForTimeout(420);
      await p.screenshot({ path: path.join(out, `${scene}-${cam}.png`) });
    }
  }));

  for (const [name, size] of [['desktop', { width: 1440, height: 860 }], ['phone', { width: 390, height: 780 }]]) {
    const p = await open(size);
    await p.screenshot({ path: path.join(out, `ui-${name}-start.png`) });
    await p.evaluate(plant);
    await p.waitForTimeout(900);
    await p.screenshot({ path: path.join(out, `ui-${name}-main.png`) });
    for (const id of ['btnFlam', 'btnQuiz', 'btnRef', 'btnReport']) {
      if (!await p.evaluate(b => { const e = document.getElementById(b); if (e) e.click(); return !!e; }, id)) continue;
      await p.waitForTimeout(500);
      await p.screenshot({ path: path.join(out, `ui-${name}-${id}.png`) });
      await p.evaluate(() => closeModal());
    }
  }
  await browser.close();
  console.log('Saved to', out);
})();
