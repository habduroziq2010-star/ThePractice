import {deflateSync} from 'node:zlib';
import {blend,markText} from './design-schema.js';
const crcTable=Array.from({length:256},(_,n)=>{
  let c=n; for(let i=0;i<8;i++) c=c&1?0xedb88320^(c>>>1):c>>>1; return c>>>0;
});
function crc(buf) { let c=0xffffffff; for(const b of buf)c=crcTable[(c^b)&255]^(c>>>8); return (c^0xffffffff)>>>0; }
function chunk(type,data) {
  const t=Buffer.from(type), out=Buffer.alloc(12+data.length);
  out.writeUInt32BE(data.length); t.copy(out,4); data.copy(out,8);
  out.writeUInt32BE(crc(Buffer.concat([t,data])),8+data.length); return out;
}
const rgb=h=>h.slice(1).match(/../g).map(x=>parseInt(x,16));
function inside(x,y,points) {
  let hit=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++) {
    const [a,b]=points[i],[c,d]=points[j];
    if((b>y)!==(d>y) && x<(c-a)*(y-b)/(d-b)+a) hit=!hit;
  }
  return hit;
}
function line(x,y,a,b,width=1.35) {
  const dx=b[0]-a[0],dy=b[1]-a[1], t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));
  return (x-a[0]-t*dx)**2+(y-a[1]-t*dy)**2<=width*width;
}
const strokes=(x,y,points,w)=>points.slice(1).some((p,i)=>line(x,y,points[i],p,w));
const letters={
 A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','10001','11110','10001','10001','11110'],
 C:['01111','10000','10000','10000','10000','10000','01111'],D:['11110','10001','10001','10001','10001','10001','11110'],
 E:['11111','10000','10000','11110','10000','10000','11111'],F:['11111','10000','10000','11110','10000','10000','10000'],
 G:['01111','10000','10000','10111','10001','10001','01111'],H:['10001','10001','10001','11111','10001','10001','10001'],
 I:['11111','00100','00100','00100','00100','00100','11111'],J:['00111','00010','00010','00010','10010','10010','01100'],
 K:['10001','10010','10100','11000','10100','10010','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],
 M:['10001','11011','10101','10101','10001','10001','10001'],N:['10001','11001','10101','10011','10001','10001','10001'],
 O:['01110','10001','10001','10001','10001','10001','01110'],P:['11110','10001','10001','11110','10000','10000','10000'],
 Q:['01110','10001','10001','10001','10101','10010','01101'],R:['11110','10001','10001','11110','10100','10010','10001'],
 S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],
 U:['10001','10001','10001','10001','10001','10001','01110'],V:['10001','10001','10001','10001','10001','01010','00100'],
 W:['10001','10001','10001','10101','10101','10101','01010'],X:['10001','10001','01010','00100','01010','10001','10001'],
 Y:['10001','10001','01010','00100','00100','00100','00100'],Z:['11111','00001','00010','00100','01000','10000','11111']
};
const star=Array.from({length:8},(_,i)=>{
  const angle=-Math.PI/2+i*Math.PI/4, r=i%2?4:12; return [16+Math.cos(angle)*r,16+Math.sin(angle)*r];
});
function white(x,y,d) {
  if(d.mark==='star') return inside(x,y,star);
  if(d.mark==='book') return strokes(x,y,[[16,9],[11,7],[5,8],[5,23],[11,22],[16,25],[21,22],[27,23],[27,8],[21,7],[16,9],[16,25]],1.2);
  if(d.mark==='letter') {
    const c=markText(d), map={'А':'A','В':'B','Е':'E','К':'K','М':'M','Н':'H','О':'O','Р':'P','С':'C','Т':'T','Х':'X'};
    const rows=letters[c]||letters[map[c]]||letters.T, col=Math.floor((x-7.5)/3.4), row=Math.floor((y-4.1)/3.4);
    return col>=0&&col<5&&row>=0&&row<7&&rows[row][col]==='1';
  }
  return inside(x,y,[[4,10],[16,4],[28,10],[16,16]]) ||
    strokes(x,y,[[4,15],[16,21],[28,15]],1.4) || strokes(x,y,[[4,20],[16,26],[28,20]],1.4);
}
export function renderIcon(size,d) {
  const start=rgb(blend(d.color,'#15112e',.38)), end=rgb(blend(d.color,'#ffffff',.20));
  const stride=1+size*4, raw=Buffer.alloc(stride*size);
  for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
    let coverage=0;
    for(const dy of [.25,.75]) for(const dx of [.25,.75]) {
      const u=((x+dx)/size-.19)/.62*32, v=((y+dy)/size-.19)/.62*32;
      if(u>=0&&u<=32&&v>=0&&v<=32&&white(u,v,d)) coverage+=.25;
    }
    const mix=(x+y)/(2*(size-1)), at=y*stride+1+x*4;
    for(let k=0;k<3;k++) raw[at+k]=Math.round((start[k]*(1-mix)+end[k]*mix)*(1-coverage)+255*coverage);
    raw[at+3]=255;
  }
  const ihdr=Buffer.alloc(13); ihdr.writeUInt32BE(size); ihdr.writeUInt32BE(size,4); ihdr[8]=8; ihdr[9]=6;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}
