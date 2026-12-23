// Clock and duration
import { _ } from '../i18n.js';

export function fmtDur(s){ s=Math.max(0,Math.round(s)); const h=Math.floor(s/3600), m=Math.floor(s%3600/60);
  return h? _('{0} h {1} min', h, String(m).padStart(2,'0')) : _('{0} min', m); }
export function clockAt(tt){ const hh=String(Math.floor(tt/3600)%24).padStart(2,'0'), mm=String(Math.floor(tt/60)%60).padStart(2,'0'); return hh+':'+mm; }
