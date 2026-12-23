// Pictures of every camera and the main screens, to compare before and after a change.
// Needs Playwright:  node tools/screens.cjs <output folder> [tr|en] [webgl]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const out = path.resolve(process.argv[2] || 'screens'), edition = process.argv[3] || 'tr';
const WEBGL = process.argv[4] === 'webgl';
const page = 'http://localhost:8733/' + (edition === 'en' ? '' : 'tr/') + (WEBGL ? '?webgl' : '?quality=1');
const HIDE = '#topbar,#strip,#viewbar,#legend,#dock,#left,#right,#tabs{display:none!important}#app{display:block!important}#center{height:100vh}';
const PLANT = { fans: 2, tanks: 'cargo', op: 'inert', mast: 1, press: 500, pumps: 2, tankState: { level: 0.4, o2: 5 } };

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const server = spawn(process.execPath, [path.resolve(__dirname, '../_srv.js')], { stdio: ['ignore', 'pipe', 'inherit'] });
  await Promise.race([new Promise(r => server.stdout.once('data', r)), new Promise(r => setTimeout(r, 3000))]);
  // software rendering, so it also runs on a machine without a graphics card (slow, do not read frame rates from it)
  const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', ...(WEBGL ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    : ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-webgpu-adapter=swiftshader', '--use-angle=vulkan', '--use-vulkan=swiftshader', '--disable-vulkan-surface'])] });
  const open = async size => {
    const p = await browser.newPage({ viewport: size });
    p.on('pageerror', e => { console.error('page error:', e.message); process.exitCode = 1; });
    await p.goto(page);
    await p.waitForFunction(() => document.getElementById('boot').style.display === 'none');
    // the application's own modules: importing them again returns the running ones
    await p.evaluate(async () => {
      const from = f => import(new URL(f, document.querySelector('script[type=module]').src).href);
      window.app = Object.assign({}, ...await Promise.all(['./sim/commands.js', './ui/modal.js', './ui/view.js', './engine/camera.js'].map(from)));
    });
    return p;
  };
  const plant = o => { app.closeModal(); app.rig(o); };

  try {
    await Promise.all(['schem', 'ship'].map(async scene => {
      const p = await open({ width: 760, height: 560 });
      await p.addStyleTag({ content: HIDE });
      await p.evaluate(plant, PLANT);
      const cams = await p.evaluate(s => {
        app.setScene(s); document.getElementById('vLabels').click();
        return [...document.querySelectorAll('#camstrip button')].map(b => b.dataset.k);
      }, scene);
      for (const cam of cams) {
        await p.evaluate(async k => {
          app.gotoCam(k); app.CAM.step(10); app.CAM.step(10);
          for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
        }, cam);
        await p.screenshot({ path: path.join(out, `${scene}-${cam}.png`) });
      }
    }));

    for (const [name, size] of [['desktop', { width: 1440, height: 860 }], ['phone', { width: 390, height: 780 }]]) {
      const p = await open(size);
      await p.screenshot({ path: path.join(out, `ui-${name}-start.png`) });
      await p.evaluate(plant, PLANT);
      await p.waitForTimeout(900);
      await p.screenshot({ path: path.join(out, `ui-${name}-main.png`) });
      for (const tab of name === 'phone' ? ['mon', 'ctl', 'prog'] : ['ctl']) {
        await p.evaluate(t => { app.setPanel(t); app.showTab(t); }, tab);
        await p.waitForTimeout(500);
        await p.screenshot({ path: path.join(out, `ui-${name}-${tab}.png`) });
      }
      for (const id of ['btnFlam', 'btnQuiz', 'btnRef', 'btnReport']) {
        await p.evaluate(b => document.getElementById(b).click(), id);
        await p.waitForTimeout(500);
        await p.screenshot({ path: path.join(out, `ui-${name}-${id}.png`) });
        await p.evaluate(() => app.closeModal());
      }
    }
    console.log('Saved to', out);
  } finally {
    await browser.close();
    server.kill();
  }
})();
