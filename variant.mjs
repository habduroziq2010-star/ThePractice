import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {normalizeDesign} from './design-schema.js';
const files=[
  'app.js','style.css','index.html','hero-art.svg','server.mjs','seed.mjs','package.json',
  'start.cmd','studio.cmd','launcher.mjs','README.md','Dockerfile','.dockerignore','design-schema.js',
  'design.js','studio.html','studio.js','studio.css','variant.mjs','tests/workflows.test.mjs',
  'pwa.js','sw.js','offline.html','icon-render.mjs','render.yaml','render-persistent.yaml','.gitignore','publish-watch.mjs','publish.cmd','tests/live.test.mjs'
];
const table=Array.from({length:256},(_,n)=>{
  let c=n; for(let k=0;k<8;k++) c=c&1?0xedb88320^(c>>>1):c>>>1; return c>>>0;
});
function crc32(bytes) {
  let c=0xffffffff; for(const b of bytes) c=table[(c^b)&255]^(c>>>8); return (c^0xffffffff)>>>0;
}
export function createVariant(root, input) {
  const config=normalizeDesign(input), local=[], central=[]; let offset=0;
  const entries=[...files.map(file=>[file,readFileSync(join(root,file))]),
    ['site-config.json',Buffer.from(JSON.stringify(config,null,2)+'\n')]];
  for(const [file,data] of entries) {
    const name=Buffer.from('ThePractice-Clean/'+file), crc=crc32(data);
    const header=Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50,0); header.writeUInt16LE(20,4);
    header.writeUInt16LE(0x21,12); header.writeUInt32LE(crc,14);
    header.writeUInt32LE(data.length,18); header.writeUInt32LE(data.length,22); header.writeUInt16LE(name.length,26);
    local.push(header,name,data);
    const dir=Buffer.alloc(46);
    dir.writeUInt32LE(0x02014b50,0); dir.writeUInt16LE(20,4); dir.writeUInt16LE(20,6);
    dir.writeUInt16LE(0x21,14); dir.writeUInt32LE(crc,16); dir.writeUInt32LE(data.length,20);
    dir.writeUInt32LE(data.length,24); dir.writeUInt16LE(name.length,28); dir.writeUInt32LE(offset,42);
    central.push(dir,name); offset+=header.length+name.length+data.length;
  }
  const directory=Buffer.concat(central), end=Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50,0); end.writeUInt16LE(entries.length,8); end.writeUInt16LE(entries.length,10);
  end.writeUInt32LE(directory.length,12); end.writeUInt32LE(offset,16);
  return Buffer.concat([...local,directory,end]);
}
