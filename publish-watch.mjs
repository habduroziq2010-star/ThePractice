import {watch,readFileSync,realpathSync} from 'node:fs';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {createInterface} from 'node:readline/promises';
import {stdin,stdout} from 'node:process';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';

const root=dirname(fileURLToPath(import.meta.url));
const execute=promisify(execFile);
async function git(...args) {
  const result=await execute('git',args,{cwd:root,windowsHide:true,maxBuffer:1024*1024});
  return result.stdout.trim();
}
async function destination() {
  const top=await git('rev-parse','--show-toplevel');
  if(resolve(realpathSync(top)).toLowerCase()!==resolve(realpathSync(root)).toLowerCase())
    throw Error('Ҷузвдони сайт бояд ҷузвдони асосии репозитория бошад.');
  await git('ls-files','--error-unmatch','--','site-config.json');
  if(await git('diff','--cached','--name-only')) throw Error('Дар Git тағйироти дигари омодашуда мавҷуданд.');
  const branch=await git('symbolic-ref','--short','HEAD');
  await git('rev-parse','--abbrev-ref','--symbolic-full-name','@{upstream}');
  if(Number(await git('rev-list','--count','@{upstream}..HEAD'))!==0)
    throw Error('Дар Git тағйироти дигари фиристоданашуда мавҷуданд.');
  const target=await git('for-each-ref','--format=%(upstream:remotename)%09%(upstream:remoteref)','refs/heads/'+branch);
  const [remote,ref]=target.split('\t');
  if(!remote || remote==='.' || !ref?.startsWith('refs/heads/')) throw Error('Шохаи пайвастшудаи Git ёфт нашуд.');
  return {remote,ref};
}
let watcher,timer,running=false,again=false;
function stop(error) {
  watcher?.close(); clearTimeout(timer); process.exitCode=1;
  console.error('Нашр бозистод. '+(error.message||error));
  console.error('Ҳолати Git ва файли site-config.json-ро дар ҷузвдони сайт санҷ.');
}
async function publish() {
  if(running) { again=true; return; }
  running=true;
  try {
    const config=JSON.parse(readFileSync(resolve(root,'site-config.json'),'utf8'));
    if(!config || typeof config.name!=='string') throw Error('Файли танзимот дуруст нест.');
    if(!await git('diff','--name-only','HEAD','--','site-config.json')) return;
    const {remote,ref}=await destination();
    await git('commit','--only','-m','Update site appearance','--','site-config.json');
    await git('push','--',remote,'HEAD:'+ref);
    console.log('Танзимот ба Git фиристода шуд. Хостинг метавонад навсозиро оғоз кунад.');
  } catch(error) { stop(error); }
  finally { running=false; if(again && watcher) { again=false; schedule(); } }
}
function schedule() { clearTimeout(timer); timer=setTimeout(publish,1600); }
try {
  await destination();
  const prompt=createInterface({input:stdin,output:stdout});
  const answer=await prompt.question('Ҳар тағйири site-config.json ба Git фиристода шавад? [ҳа/не] ');
  prompt.close();
  if(['ҳа','ha','yes','y'].includes(answer.trim().toLowerCase())) {
    watcher=watch(root,(_event,filename)=>{ if(!filename || filename.toString()==='site-config.json') schedule(); });
    watcher.on('error',stop);
    console.log('Назорат оғоз шуд. Барои қатъ кардан Ctrl+C-ро пахш кун.');
  } else console.log('Нашри худкор оғоз нашуд.');
} catch(error) { stop(error); }
