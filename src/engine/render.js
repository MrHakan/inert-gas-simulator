// Renderer and image pipeline
import {
  ACESFilmicToneMapping, PCFShadowMap, RenderPipeline, WebGPURenderer, ao, bloom, builtinAOContext, mrt, normalView, oitPass, pass, screenUV
} from '../../vendor/three.js';
import { _ } from '../i18n.js';
import { UIST, $ } from '../ui/state.js';
import { CAM, CV } from './camera.js';
import { projectLabels } from './labels.js';
import { MAT } from './materials.js';
import { SCENES } from './scene.js';
import { buildWorld, followSun, setShadowSize, showSea } from './world.js';

/* Picture quality. A device that cannot keep up moves one step down by itself.
   ao: contact shadows in corners, glow: bloom of flames, oit: transparent parts blend correctly in any order */
const QUALITY = [
  { ratio: 1.0, samples: 0, shadow: 1024 },
  { ratio: 1.5, samples: 4, shadow: 2048, glow: true },
  { ratio: 2.0, samples: 4, shadow: 4096, glow: true, ao: true, oit: true }
];
let renderer = null, pipe = null, passes = [], level = 0, RW = 1, RH = 1;

/** Lessons and controls go on working without a picture */
export const showNoPicture = text => $('center').insertAdjacentHTML('afterbegin', `<p class="nogpu">${text}</p>`);

export async function initRenderer() {
  const q = new URLSearchParams(location.search);              // ?webgl and ?quality=0..2 are for testing
  const r = new WebGPURenderer({ canvas: CV, forceWebGL: q.has('webgl'), powerPreference: 'high-performance' });
  await r.init();
  r.onDeviceLost = info => { console.error(info.message); renderer = null; showNoPicture(_('The graphics card stopped responding. Reload the page to see the 3D view again; your progress is saved.')); };
  r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 0.95;
  r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
  buildWorld(r);
  renderer = r;
  const webgpu = !!renderer.backend.isWebGPUBackend, small = matchMedia('(pointer: coarse)').matches;
  setQuality(q.has('quality') ? +q.get('quality') : webgpu ? (small ? 1 : 2) : (small ? 0 : 1));
  auto = !q.has('quality');
}

function setQuality(n) {
  level = n;
  const Q = QUALITY[n], first = SCENES[UIST.scene];
  setShadowSize(Q.shadow);
  passes.forEach(p => p.dispose()); pipe?.dispose();
  const main = (Q.oit ? oitPass : pass)(first, CAM.cam, { samples: Q.samples });
  passes = [main];
  if (Q.ao) {
    const pre = pass(first, CAM.cam, { samples: 0 });
    pre.transparent = false;
    pre.setMRT(mrt({ output: normalView }));
    const corners = ao(pre.getTextureNode('depth'), pre.getTextureNode(), CAM.cam);
    corners.resolutionScale = 0.5; corners.radius.value = 1.1; corners.thickness.value = 1.2;
    main.contextNode = builtinAOContext(corners.getTextureNode().sample(screenUV).r);
    passes.push(pre);
  }
  pipe = new RenderPipeline(renderer);
  pipe.outputNode = Q.glow ? main.add(bloom(main, 0.22, 0.4, 3.2)) : main;
  RW = RH = 0;                                                   // size again
}

/** Compiles the shaders of a scene in the background, so that neither the start nor a change of scene freezes the page */
export const prepare = name => renderer && Promise.all(passes.map(p => { p.scene = SCENES[name]; return p.compileAsync(renderer); }));

export function resize() {
  const r = CV.getBoundingClientRect();
  if (renderer && (r.width !== RW || r.height !== RH)) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, QUALITY[level].ratio));
    renderer.setSize(Math.max(1, r.width), Math.max(1, r.height), false);
  }
  RW = r.width; RH = r.height;
  CAM.resize(RW, RH);
  const tr = $('trend');
  if (tr) { const b = tr.getBoundingClientRect(); if (b.width > 10 && tr.width !== Math.round(b.width * 2)) { tr.width = Math.round(b.width * 2); tr.height = 200; } }
}
window.addEventListener('resize', resize);

/* A step down after two seconds of slow frames. The first seconds do not count: shaders are still being compiled. */
let auto = false, slow = 0, seen = 0;
function watchSpeed(dt) {
  if (!auto || level === 0 || document.hidden || (seen += dt) < 6) return;
  slow = Math.max(0, slow + (dt > 0.038 ? dt : -dt));
  if (slow > 2) { slow = 0; seen = 0; setQuality(level - 1); }
}

/** For testing: what the last frame cost */
export const stats = () => renderer && { backend: renderer.backend.constructor.name, level, calls: renderer.info.render.drawCalls, triangles: renderer.info.render.triangles };

export function render(dt) {
  if (renderer) {
    for (const p of passes) p.scene = SCENES[UIST.scene];
    for (const k in MAT) MAT[k].wireframe = UIST.wire;
    showSea();
    followSun();
    pipe.render();
    watchSpeed(dt);
  }
  projectLabels(RW, RH);
}
