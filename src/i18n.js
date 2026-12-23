// Interface language. The English text is the key; src/text/tr/ui.js holds the Turkish.
export const lang = document.documentElement.lang === 'tr' ? 'tr' : 'en';
export const locale = lang === 'tr' ? 'tr-TR' : 'en-GB';
const dict = lang === 'en' ? {} : (await import(`./text/${lang}/ui.js`)).default;

/** _('Error: {0}', message). '##...' at the end separates equal English texts and is not shown. */
export const _ = (text, ...args) =>
  (dict[text] ?? text).replace(/##\w+$/, '').replace(/\{(\d+)\}/g, (m, i) => i in args ? args[i] : m);
