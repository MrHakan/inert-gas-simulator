// The plant is chosen by the page: <html data-plant="ship"> or "generic". It does not depend on the language.
const name = document.documentElement.dataset.plant === 'generic' ? 'generic' : 'ship';
export const PLANT = (await import(`./${name}.js`)).default;
export const SET = PLANT.set;
export const TANKDEF = PLANT.tanks;
