import {defaultDesign,normalizeDesign,blend,markText} from './design-schema.js';
const key='tp-design-draft';
const studio=location.pathname.endsWith('/studio.html');
let base=normalizeDesign(defaultDesign), current=base;
const fonts={
  system:'Inter, "Segoe UI", Arial, sans-serif',
  serif:'Georgia, "Times New Roman", serif',
  rounded:'"Trebuchet MS", "Segoe UI", Arial, sans-serif'
};
function apply(value) {
  const d=normalizeDesign(value), root=document.documentElement;
  const vars={
    '--accent':d.color,'--design-accent':d.color,'--accent2':blend(d.color,'#ffffff',.18),
    '--soft':blend(d.color,'#ffffff',.90),'--radius':d.radius+'px',
    '--design-dark-soft':blend(d.color,'#202030',.73),
    '--brand-dark':blend(d.color,'#15112e',.49),'--brand-light':blend(d.color,'#ffffff',.22),
    '--design-font':fonts[d.font],'--design-size':d.size+'px',
    '--mark-text':JSON.stringify(markText(d))
  };
  const rgb=d.color.slice(1).match(/../g).map(x=>parseInt(x,16));
  vars['--on-accent']=(rgb[0]*.299+rgb[1]*.587+rgb[2]*.114)>155?'#191728':'#ffffff';
  for(const [k,v] of Object.entries(vars)) root.style.setProperty(k,v);
  document.body.dataset.designMark=d.mark;
  document.body.dataset.designDensity=d.density;
  document.title=d.name+' — Community';
  return d;
}
function readDraft() {
  try { const raw=localStorage.getItem(key); return raw?normalizeDesign(JSON.parse(raw)):base; }
  catch { return base; }
}
function changed() { window.dispatchEvent(new CustomEvent('tp-design-change')); }
async function refresh() {
  try {
    const response=await fetch('/site-config.json',{cache:'no-store'});
    if(!response.ok) return;
    const value=normalizeDesign(await response.json());
    if(JSON.stringify(value)===JSON.stringify(base)) return;
    base=value;
    if(!studio) { current=base; apply(current); changed(); }
  } catch { /* Keep the last published design while offline. */ }
}
const ready=(async()=>{
  await refresh();
  current=studio?readDraft():base;
  apply(current);
})();
export const design={
  ready, apply, refresh, normalize:normalizeDesign, markText,
  current:()=>current, base:()=>base, draft:readDraft,
  save(value) {
    const draft=normalizeDesign(value);
    localStorage.setItem(key,JSON.stringify(draft));
    if(studio) { current=draft; apply(current); }
  },
  reset() {
    localStorage.removeItem(key); current=base; apply(current);
  }
};
if(!studio) {
  setInterval(()=>{ if(!document.hidden) refresh(); },12000);
  window.addEventListener('focus',refresh);
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) refresh(); });
}
