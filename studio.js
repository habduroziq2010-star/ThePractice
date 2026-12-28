import {design} from './design.js';
const form=document.getElementById('design-form');
const status=document.getElementById('studio-status');
const modules=['issues','feed','classes','practice','groups'];
const labels={home:'Асосӣ',issues:'Тахтаи масъалаҳо',feed:'Ҷараёни ҷомеа',classes:'Синфҳо',practice:'Машқҳо',groups:'Гурӯҳҳо'};
let draft;
function message(text) { status.textContent=text; }
function readForm() {
  const data=Object.fromEntries(new FormData(form));
  data.modules=Object.fromEntries(modules.map(k=>[k,form.elements[k].checked]));
  return design.normalize(data);
}
function landingOptions(selected) {
  const select=form.elements.landing;
  const allowed=['home',...modules.filter(k=>form.elements[k].checked)];
  select.replaceChildren(...allowed.map(k=>new Option(labels[k],k)));
  select.value=allowed.includes(selected)?selected:'home';
}
function fill(value) {
  const d=design.normalize(value);
  for(const k of ['name','headline','subtitle','announcement','color','font','size','radius','density','mark']) form.elements[k].value=String(d[k]);
  for(const k of modules) form.elements[k].checked=d.modules[k];
  landingOptions(d.landing); update();
}
function update() {
  draft=readForm(); design.apply(draft);
  document.getElementById('preview-name').textContent=draft.name;
  document.getElementById('preview-eyebrow').textContent=draft.name;
  document.getElementById('preview-title').textContent=draft.headline||'Масъалаҳои ҷомеа';
  document.getElementById('preview-subtitle').textContent=draft.subtitle||'Масъалаҳоро якҷоя муҳокима ва ҳал кунед.';
  const announcement=document.getElementById('preview-announcement');
  announcement.textContent=draft.announcement; announcement.hidden=!draft.announcement;
  document.querySelector('.preview-mark').textContent=draft.mark==='layers'?'◆':design.markText(draft);
  const links=document.getElementById('preview-links');
  links.replaceChildren(...['home',...modules.filter(k=>draft.modules[k])].map(k=>{
    const el=document.createElement('div'); el.textContent=labels[k]; if(k===draft.landing) el.className='active'; return el;
  }));
}
function saveFile(blob,name) {
  const url=URL.createObjectURL(blob), link=document.createElement('a');
  link.href=url; link.download=name; document.body.append(link); link.click(); link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
form.addEventListener('input',e=>{
  if(modules.includes(e.target.name)) landingOptions(form.elements.landing.value);
  update(); message('');
});
form.addEventListener('submit',e=>e.preventDefault());
document.querySelectorAll('[data-color]').forEach(button=>button.addEventListener('click',()=>{
  form.elements.color.value=button.dataset.color; update(); message('');
}));
document.getElementById('save-local').addEventListener('click',()=>{
  try { design.save(draft); message('Лоиҳа дар ҳамин браузер нигоҳ дошта шуд.'); }
  catch { message('Нигоҳдории браузер дастрас нест. Файли танзимотро боргирӣ кун.'); }
});
document.getElementById('publish-config').addEventListener('click',async()=>{
  if(!window.showOpenFilePicker) { message('Ин браузер интихоби файлро дастгирӣ намекунад. «Файли танзимот»-ро боргирӣ кун.'); return; }
  try {
    const [handle]=await window.showOpenFilePicker({multiple:false,types:[{description:'Site configuration',accept:{'application/json':['.json']}}]});
    if(handle.name!=='site-config.json') { message('Файли site-config.json-ро интихоб кун.'); return; }
    if(!window.confirm('Танзимоти файли интихобшударо иваз кунем?')) return;
    const writable=await handle.createWritable();
    await writable.write(JSON.stringify(draft,null,2)+'\n'); await writable.close();
    try { design.save(draft); } catch {}
    message('Файл нав шуд. Барои сайти интернетӣ тағйирот бояд дар хостинг ҷойгир шавад.');
  } catch(error) {
    if(error.name!=='AbortError') message('Файл нигоҳ дошта нашуд. «Файли танзимот»-ро боргирӣ кун.');
  }
});
document.getElementById('reset-design').addEventListener('click',()=>{
  fill(design.base()); message('Тарҳи аслӣ ба пешнамоиш баргашт. Барои нигоҳдорӣ тугмаро пахш кун.');
});
document.getElementById('export-config').addEventListener('click',()=>{
  saveFile(new Blob([JSON.stringify(draft,null,2)],{type:'application/json'}),'site-config.json');
  message('Файли танзимот омода шуд.');
});
document.getElementById('import-config').addEventListener('change',async e=>{
  const file=e.target.files[0]; if(!file) return;
  try { if(file.size>20000) throw Error(); const value=JSON.parse(await file.text()); if(!value||typeof value!=='object'||!('name' in value)) throw Error(); fill(value); message('Танзимот ба пешнамоиш ворид шуд.'); }
  catch { message('Файл хонда нашуд. Файли site-config.json-ро интихоб кун.'); }
  finally { e.target.value=''; }
});
document.getElementById('download-project').addEventListener('click',async e=>{
  const button=e.currentTarget; button.disabled=true; message('Версия омода мешавад…');
  try {
    const r=await fetch('/api/build-variant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(draft)});
    if(!r.ok) throw Error();
    saveFile(await r.blob(),'ThePractice-Custom.zip'); message('ZIP омода шуд. Дар он тарҳи интихобкардаат ҷойгир аст.');
  } catch { message('Боргирӣ нашуд. Боз кӯшиш кун.'); }
  finally { button.disabled=false; }
});
design.ready.then(()=>fill(design.draft()));
