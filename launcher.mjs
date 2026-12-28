import {spawn} from 'node:child_process';
import {createServer} from './server.mjs';
const server=createServer();
const page=process.argv[2]==='studio'?'/studio.html':'/';
let retried=false;
server.on('error',error=>{
  if(error.code==='EADDRINUSE' && !retried) { retried=true; server.listen(0,'127.0.0.1'); return; }
  console.error(error.message); process.exitCode=1;
});
server.on('listening',()=>{
  const url='http://127.0.0.1:'+server.address().port+page;
  console.log('THE PRACTICE: '+url+'\nБарои кори сайт ин равзанаро кушода нигоҳ дор.');
  if(process.platform==='win32') {
    const child=spawn('cmd.exe',['/d','/c','start','',url],{windowsHide:true,stdio:'ignore'});
    child.on('error',()=>console.log(url)); child.unref();
  }
});
server.listen(4181,'127.0.0.1');
