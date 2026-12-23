// Interface state and helpers

export const UIST = {
  labels:true, cut:true, flow:true, wire:false, sea:true, scene:'schem',
  speed:1, playing:false, finished:false, mod:null, les:null, step:-1, stepT:0, done:{},
  answered:null, quizAns:[], quizDone:false, tab:'mon'
};
export const $=id=>document.getElementById(id);
export const H=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
