// Lessons, cards, test and reference card: shared structure + texts of the page's language
import { lang } from '../i18n.js';
import structure from './lessons.js';

const [text, parts, quiz, reference, help] = await Promise.all(
  ['lessons', 'parts', 'quiz', 'reference', 'help'].map(f => import(`../text/${lang}/${f}.js`).then(m => m.default)));

export const PARTINFO = parts, QUIZ = quiz, REFCARD = reference, HELPDOC = help;

export const COURSE = structure.map(m => ({
  id: m.id, icon: m.icon, name: text[m.id][0], sub: text[m.id][1],
  lessons: m.lessons.map(l => {
    const { icon, steps, ...rest } = l, T = text[l.id];
    const L = { ...rest, t: T.t, hud: { i: icon, t: T.hud[0], x: T.hud[1] } };
    if (T.doc) L.doc = T.doc;
    if (steps) L.steps = steps.map((s, i) => {
      const x = T.steps[i];
      if (s.choices === undefined) return { ...s, t: x[0], d: x[1] };
      return { ...s, choices: { q: x.q, opts: x.o.map(([t, fb], k) => ({ t, fb, ok: k === s.choices })) } };
    });
    return L;
  })
}));
