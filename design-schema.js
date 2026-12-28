export const defaultDesign = {
  name:'ThePractice', headline:'', subtitle:'', announcement:'', color:'#5545d8',
  font:'system', size:15, radius:19, density:'comfortable', mark:'layers',
  landing:'issues', modules:{issues:true,feed:true,classes:true,practice:true,groups:true}
};
const choice=(value,values,fallback)=>values.includes(value)?value:fallback;
const text=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';
export function normalizeDesign(input={}) {
  if(!input || typeof input!=='object' || Array.isArray(input)) input={};
  const modules=Object.fromEntries(Object.keys(defaultDesign.modules).map(k=>[k,typeof input.modules?.[k]==='boolean'?input.modules[k]:true]));
  const landing=choice(input.landing,['home',...Object.keys(modules)],'issues');
  return {
    name:text(input.name,40)||defaultDesign.name, headline:text(input.headline,100), subtitle:text(input.subtitle,240), announcement:text(input.announcement,180),
    color:typeof input.color==='string' && /^#[0-9a-f]{6}$/i.test(input.color)?input.color.toLowerCase():defaultDesign.color,
    font:choice(input.font,['system','serif','rounded'],defaultDesign.font),
    size:choice(Number(input.size),[14,15,16,18],defaultDesign.size),
    radius:choice(Number(input.radius),[4,12,19,28],defaultDesign.radius),
    density:choice(input.density,['comfortable','compact'],defaultDesign.density),
    mark:choice(input.mark,['layers','book','star','letter'],defaultDesign.mark),
    landing:landing==='home'||modules[landing]?landing:'home', modules
  };
}
export function blend(hex,target,amount) {
  const a=hex.slice(1).match(/../g).map(x=>parseInt(x,16));
  const b=target.slice(1).match(/../g).map(x=>parseInt(x,16));
  return '#'+a.map((v,i)=>Math.round(v*(1-amount)+b[i]*amount).toString(16).padStart(2,'0')).join('');
}
export const markText=d=>({book:'▤',star:'✦',letter:Array.from(d.name)[0]?.toUpperCase()||'T',layers:'◆'}[d.mark]);
