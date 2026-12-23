// Instruments: value, scale, normal range and the alarms that belong to each. Used by the monitoring panel and the lesson.
import { clamp } from '../engine/math.js';
import { _ } from '../i18n.js';
import { PLANT, SET } from '../plant/index.js';
import { SIM } from '../sim/sim.js';

const round = v => Math.round(v), one = v => v.toFixed(1);

/** n name, u unit, v value (null: not valid), t text, lo…hi scale, ok normal range, al alarm keys, warn: when the value itself needs attention */
export const INSTR = {
  o2:    { n: _('Supply O₂'), u: '%', v: () => SIM.o2Valid ? SIM.o2Sup : null, t: one, lo: 0, hi: 21, ok: [0, SET.o2Deliver], al: ['o2trip', 'o2sup', 'sens', 'anv'] },
  press: { n: _('Deck pressure'), u: 'mmWG', v: () => SIM.press, t: round, lo: -900, hi: 2200, ok: [SET.pressLo, PLANT.gauge.pressWarn], al: ['pvac', 'airin', 'phi', 'pll', 'plo', 'plo2'] },
  flow:  { n: _('Gas flow'), u: 'm³/h', v: () => SIM.flow, t: round, lo: 0, hi: PLANT.gauge.flow, al: ['fan'] },
  temp:  { n: _('IG temperature'), u: '°C', v: () => SIM.igTemp, t: round, lo: 0, hi: 100, ok: [5, 50], al: ['temp'] },
  scr:   { n: _('Scrubber water'), u: '%', v: () => SIM.eq.scrubW, t: round, lo: 0, hi: 100, ok: [SET.scrubLo, 100], al: ['scrub'] },
  seal:  { n: _('Water seal level'), u: '%', v: () => SIM.eq.sealW, t: round, lo: 0, hi: 100, ok: [SET.sealLo, 100], al: ['seal'] },
  pvb:   { n: _('P/V breaker liquid'), u: '%', v: () => SIM.eq.pvbW, t: round, lo: 0, hi: 100, ok: [50, 100], al: ['pvb'] },
  boiler:{ n: _('Boiler load'), u: '%', v: () => SIM.boiler * 100, t: round, lo: 0, hi: 100, al: ['blow'] },
  raw:   { n: _('Flue gas O₂'), u: '%', v: () => SIM.o2Raw, t: one, lo: 0, hi: 21, ok: [0, SET.o2Deliver], al: [], warn: () => SIM.eq.uptake > 0.05 && SIM.o2Raw > SET.o2Deliver },
  steam: { n: _('Steam pressure'), u: '%', v: () => SIM.steamP * 100, t: round, lo: 0, hi: 100, ok: [90, 100], al: ['steamP'] },
  cargo: { n: _('Cargo flow'), u: 'm³/h', v: () => SIM.cargoQ, t: round, lo: 0, hi: PLANT.gauge.cargo, al: ['igCap'] },
  igg:   { n: _('IGG load'), u: '%', v: () => SIM.igg.state === 'run' ? SIM.igg.load * 100 : 0, t: round, lo: 0, hi: 100, al: ['igg'] },
  iggo2: { n: _('IGG outlet O₂'), u: '%', v: () => SIM.igg.state === 'run' ? SIM.igg.o2 : null, t: one, lo: 0, hi: 21, ok: [0, SET.o2Deliver], al: ['iggo2'] }
};
const inTank = (n, u, t, more) => ({ n, u, t, lo: 0, al: [], ...more });
const TANK = {
  to2: inTank(_('Tank O₂'), '%', one, { v: t => t.o2, hi: 21, ok: [0, SET.o2TankMax], warn: t => t.o2 > SET.o2TankMax && SIM.op !== 'gasfree' && SIM.op !== 'idle' }),
  thc: inTank(_('Tank hydrocarbon'), '%', one, { v: t => t.hc, hi: 16 }),
  tp:  inTank(_('Tank pressure'), 'mmWG', round, { v: t => t.press, lo: -900, hi: 2200, ok: [SET.pressLo, SET.pvOpen], warn: t => t.press < SET.pvVac || t.press > SET.pvOpen }),
  tlv: inTank(_('Cargo in tank'), '%', round, { v: t => t.level * 100, hi: 100 })
};

/** Which values change at a piece of equipment. A tank that is shut off from the main has a pressure of its own. */
const AT = {
  boiler: ['raw', 'boiler'], uptake: ['raw', 'flow'], scrubber: ['scr', 'temp'], fan1: ['flow', 'o2'], fan2: ['flow', 'o2'], reg: ['press', 'flow'],
  vent: ['flow', 'o2'], seal: ['seal', 'press'], nonret: ['press', 'flow'], deckiso: ['press', 'o2'], pvbreaker: ['press', 'pvb'], pvvalve: ['press', 'to2'],
  o2: ['o2', 'raw'], press: ['press', 'flow'], mast: ['press', 'thc'], igg: ['igg', 'iggo2'], pumps: ['cargo', 'press'], turbine: ['steam', 'cargo'],
  steam: ['steam', 'boiler'], condenser: ['steam', 'cargo'], manifold: ['cargo', 'press'], tanks: ['to2', 'press'], tank: ['to2', 'thc'], slop: ['to2', 'tlv']
};
export const valuesAt = (key, tank) => AT[key] || (!/^tank\d/.test(key) ? ['o2', 'press'] : tank.valve > 0.05 ? AT.tank : ['tp', 'to2']);

/** '' normal, 'warn' or 'bad', the way the alarm system sees it */
function stateOf(I, tank) {
  const a = I.al.map(k => SIM.alarms[k]).filter(Boolean);
  return a.some(x => x.l === 'a') ? 'bad' : a.length || I.warn?.(tank) ? 'warn' : '';
}
/** Scale with the normal range as a lighter band and a pointer at the present value */
export function instrument(key, tank) {
  const I = INSTR[key] || TANK[key], v = I.v(tank), at = x => (clamp((x - I.lo) / (I.hi - I.lo), 0, 1) * 100).toFixed(1), s = stateOf(I, tank);
  return `<div class="ins ${s}" data-key="${key}"><span class="in">${I.n}</span><span class="iv"><b>${v === null ? '– –' : I.t(v).toLocaleString('en').replace(/,/g, '\u202f')}</b> ${I.u}</span>` +
    `<span class="scale">${I.ok ? `<i class="ok" style="left:${at(I.ok[0])}%;right:${(100 - at(I.ok[1])).toFixed(1)}%"></i>` : ''}` +
    `${I.lo < 0 ? `<i class="zero" style="left:${at(0)}%"></i>` : ''}${v === null ? '' : `<i class="ptr" style="left:${at(v)}%"></i>`}</span></div>`;
}
