import http from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { makeSeed } from './seed.mjs';
import {createVariant} from './variant.mjs';
import {normalizeDesign} from './design-schema.js';
import {renderIcon} from './icon-render.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const dataDir = process.env.TP_DATA_DIR || join(root, 'data');
const dataFile = join(dataDir, 'workspace.json');
const iconCache=new Map();
function siteDesign() {
  return normalizeDesign(JSON.parse(readFileSync(join(root,'site-config.json'),'utf8')));
}
const id = () => randomUUID();
const date = () => new Date().toISOString().slice(0, 10);
const clean = (value, max = 500) => String(value ?? '').trim().slice(0, max);
function save(db) {
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(dataFile + '.tmp', JSON.stringify(db, null, 2));
  renameSync(dataFile + '.tmp', dataFile);
}
function load() {
  if (!existsSync(dataFile)) save(makeSeed());
  const db = JSON.parse(readFileSync(dataFile, 'utf8'));
  db.feed ||= [];
  db.issues ||= [];
  db.word ||= {word:'',pronunciation:'',definition:'',example:''};
  return db;
}
function joinDemo(db, name, requestedRole) {
  const alias=clean(name,81);
  if (!alias) throw Error('Ном ё лақабро нависед.');
  const role=requestedRole==='teacher'?'teacher':'student';
  const person={id:id(),name:alias,role,initials:alias.split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase(),classes:[],interests:''};
  db.people.push(person);
  db.preferences[person.id]={language:'tg',theme:'light'};
  return person.id;
}
function apply(db, action, p = {}) {
  const person = db.people.find(x => x.id === p.person);
  if (!person) throw Error('Choose a demo profile first.');
  const need = (value, message) => { if (!value) throw Error(message); return value; };
  const teacher = () => need(person.role === 'teacher' || person.role === 'admin', 'Choose a teacher demo profile.');
  const student = () => need(person.role === 'student', 'Choose a student demo profile.');
  const notify = (user, text) => db.notifications.unshift({ id: id(), user, text, read: false, date: date() });
  const lesson = () => need(db.lessons.find(x => x.id === p.lessonId), 'Lesson not found.');
  const group = () => need(db.groups.find(x => x.id === p.groupId), 'Group not found.');
  switch (action) {
    case 'issueCreate': {
      const title=need(clean(p.title,120),'Унвонро нависед.');
      const body=need(clean(p.body,3000),'Масъаларо шарҳ диҳед.');
      const category=['study','groups','projects','other'].includes(p.category)?p.category:'other';
      db.issues.unshift({id:id(),author:person.id,title,body,category,status:'open',votes:[],comments:[],date:date()}); break;
    }
    case 'issueVote':
    case 'issueComment':
    case 'issueStatus': {
      const issue=need(db.issues.find(x=>x.id===p.issueId),'Масъала ёфт нашуд.');
      if(action==='issueVote') issue.votes=issue.votes.includes(person.id)?issue.votes.filter(x=>x!==person.id):[...issue.votes,person.id];
      if(action==='issueComment') {
        issue.comments.push({id:id(),author:person.id,text:need(clean(p.text,1200),'Шарҳро нависед.'),date:date()});
        if(issue.author!==person.id) notify(issue.author,'Ба масъалаи шумо шарҳ навиштанд.');
      }
      if(action==='issueStatus') {
        need(issue.author===person.id,'Ҳолатро муаллиф иваз мекунад.');
        need(['open','progress','resolved'].includes(p.status),'Ҳолатро интихоб кунед.');
        issue.status=p.status;
      }
      break;
    }
    case 'feedPublish': {
      const text=need(clean(p.text,2000),'Write a post.');
      db.feed.unshift({id:id(),author:person.id,text,date:date(),likes:[],savedBy:[],comments:[]}); break;
    }
    case 'feedLike':
    case 'feedSave':
    case 'feedComment': {
      const post=need(db.feed.find(x=>x.id===p.postId),'Post not found.');
      if(action==='feedComment') {
        post.comments.push({id:id(),author:person.id,text:need(clean(p.text,1200),'Write a comment.'),date:date()});
        if(post.author!==person.id) notify(post.author,'Someone commented on your post.');
      } else {
        const key=action==='feedLike'?'likes':'savedBy';
        post[key] = post[key].includes(person.id) ? post[key].filter(x=>x!==person.id) : [...post[key],person.id];
        if(action==='feedLike' && post.likes.includes(person.id) && post.author!==person.id) notify(post.author,'Someone liked your post.');
      }
      break;
    }
    case 'saveLesson': {
      student(); lesson(); const list = db.saved[person.id] ||= [];
      db.saved[person.id] = list.includes(p.lessonId) ? list.filter(x => x !== p.lessonId) : [...list, p.lessonId]; break;
    }
    case 'attempt': {
      student(); const l = lesson(); const answer = Number(p.answer);
      need(Number.isInteger(answer) && answer >= 0 && answer < l.options.length, 'Choose an answer.');
      db.attempts.unshift({ id: id(), person: person.id, lessonId: l.id, answer, correct: answer === l.answer, date: date() }); break;
    }
    case 'joinClass': {
      student(); const c = need(db.classes.find(x => x.code.toUpperCase() === clean(p.code, 30).toUpperCase()), 'Class code not found.');
      if (!person.classes.includes(c.id)) person.classes.push(c.id); break;
    }
    case 'createClass': {
      teacher(); const name = need(clean(p.name, 80), 'Enter a class name.'); const subject = need(clean(p.subject, 60), 'Enter a subject.');
      db.classes.push({ id: id(), name, subject, code: id().replaceAll('-', '').slice(0, 8).toUpperCase(), teacher: person.id });
      person.classes.push(db.classes.at(-1).id); break;
    }
    case 'publishLesson':
    case 'saveDraft': {
      teacher(); const c = need(db.classes.find(x => x.id === p.classId && (x.teacher === person.id || person.role === 'admin')), 'Choose one of your classes.');
      const title = need(clean(p.title, 100), 'Enter a title.'); const body = need(clean(p.body, 6000), 'Enter a lesson explanation.');
      const announcement = p.type === 'Announcement';
      const question = announcement ? '' : need(clean(p.question, 300), 'Enter a question.');
      const options = announcement ? [] : (Array.isArray(p.options) ? p.options : []).map(x => clean(x, 180));
      if (!announcement) need(options.length >= 2 && options.every(Boolean), 'Enter at least two answers.');
      const answer = announcement ? null : Number(p.answer);
      if (!announcement) need(Number.isInteger(answer) && answer >= 0 && answer < options.length, 'Choose the correct answer.');
      const item = { id: id(), title, body, question, options, answer, explanation: clean(p.explanation, 500) || 'Review the lesson explanation and try again.', classId: c.id, subject: c.subject, teacher: person.id, type: ['Lesson','Practice','Homework','Announcement'].includes(p.type) ? p.type : 'Lesson', due: /^\d{4}-\d{2}-\d{2}$/.test(p.due || '') ? p.due : '', minutes: Math.max(1, Math.min(60, Number(p.minutes) || 8)), date: date(), published: action === 'publishLesson' };
      if (p.editId) { const index = db.lessons.findIndex(x => x.id === p.editId && (x.teacher === person.id || person.role === 'admin')); need(index >= 0, 'Lesson not found.'); item.id = p.editId; item.teacher = db.lessons[index].teacher; db.lessons[index] = item; } else db.lessons.unshift(item);
      if (item.published) for (const s of db.people.filter(x => x.role === 'student' && x.classes.includes(c.id))) notify(s.id, 'New lesson: ' + title);
      break;
    }
    case 'deleteLesson': {
      teacher(); const l = lesson(); need(l.teacher === person.id || person.role === 'admin', 'Choose your own lesson.');
      db.lessons = db.lessons.filter(x => x.id !== l.id); db.attempts = db.attempts.filter(x => x.lessonId !== l.id);
      for (const key of Object.keys(db.saved)) db.saved[key] = db.saved[key].filter(x => x !== l.id); break;
    }
    case 'createGroup': {
      teacher(); const c = need(db.classes.find(x => x.id === p.classId && (x.teacher === person.id || person.role === 'admin')), 'Choose one of your classes.');
      db.groups.push({ id: id(), name: need(clean(p.name, 80), 'Enter a group name.'), subject: c.subject, classId: c.id, teacher: person.id, goal: clean(p.goal, 300), members: db.people.filter(x => x.role === 'student' && x.classes.includes(c.id)).map(x => x.id), posts: [] }); break;
    }
    case 'post': {
      const g = group(); const text = need(clean(p.text, 1200), 'Write a message.');
      g.posts.push({ id: id(), author: person.id, text, date: date(), hidden: false, replies: [] }); break;
    }
    case 'reply': {
      const g = group(); const post = need(g.posts.find(x => x.id === p.postId), 'Post not found.');
      post.replies.push({ id: id(), author: person.id, text: need(clean(p.text, 1200), 'Write a reply.'), date: date() });
      if (post.author !== person.id) notify(post.author, 'Someone replied to your study discussion.'); break;
    }
    case 'hidePost': {
      teacher(); const g = group(); const post = need(g.posts.find(x => x.id === p.postId), 'Post not found.'); post.hidden = !post.hidden; break;
    }
    case 'report': {
      const g = group(); need(g.posts.some(x => x.id === p.postId), 'Post not found.');
      db.reports.push({ id: id(), groupId: g.id, postId: p.postId, author: person.id, reason: clean(p.reason, 500) || 'Please review this post.', reviewed: false }); break;
    }
    case 'reviewReport': {
      need(person.role === 'admin', 'Choose the administrator demo profile.'); const r = need(db.reports.find(x => x.id === p.reportId), 'Report not found.'); r.reviewed = true; break;
    }
    case 'feedback': {
      teacher(); const a = need(db.attempts.find(x => x.id === p.attemptId), 'Attempt not found.');
      const l = need(db.lessons.find(x => x.id === a.lessonId), 'Lesson not found.');
      need(l.teacher === person.id || person.role === 'admin', 'Choose an attempt for your lesson.');
      a.feedback = need(clean(p.text, 700), 'Write feedback.'); notify(a.person, 'Your teacher added feedback.'); break;
    }
    case 'profile': {
      person.name = need(clean(p.name, 60), 'Enter a display name.'); person.initials = person.name.split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase();
      person.interests = clean(p.interests, 200); if (p.avatar && /^data:image\/(png|jpeg|webp);base64,/.test(p.avatar) && p.avatar.length < 700000) person.avatar = p.avatar; break;
    }
    case 'word': {
      teacher(); db.word = { word: need(clean(p.word, 80), 'Enter a word.'), pronunciation: clean(p.pronunciation, 80), definition: need(clean(p.definition, 400), 'Enter a definition.'), example: clean(p.example, 400) }; break;
    }
    case 'readNotifications': db.notifications.filter(x => x.user === person.id).forEach(x => { x.read = true; }); break;
    case 'preferences': db.preferences[person.id] = { language: ['en', 'tg', 'ru'].includes(p.language) ? p.language : 'en', theme: p.theme === 'dark' ? 'dark' : 'light' }; break;
    default: throw Error('Unknown action.');
  }
  return db;
}
const files = {
  '/':['index.html','text/html; charset=utf-8'], '/app.js':['app.js','text/javascript; charset=utf-8'],
  '/style.css':['style.css','text/css; charset=utf-8'], '/hero-art.svg':['hero-art.svg','image/svg+xml'],
  '/studio.html':['studio.html','text/html; charset=utf-8'], '/studio.css':['studio.css','text/css; charset=utf-8'],
  '/studio.js':['studio.js','text/javascript; charset=utf-8'], '/design.js':['design.js','text/javascript; charset=utf-8'],
  '/design-schema.js':['design-schema.js','text/javascript; charset=utf-8'], '/site-config.json':['site-config.json','application/json'],
  '/pwa.js':['pwa.js','text/javascript; charset=utf-8'], '/profile-memory.js':['profile-memory.js','text/javascript; charset=utf-8'], '/sw.js':['sw.js','text/javascript; charset=utf-8'],
  '/offline.html':['offline.html','text/html; charset=utf-8']
};
export function createServer() {
  return http.createServer(async (req, res) => {
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      if(req.method==='GET' && path==='/manifest.webmanifest') {
        const d=siteDesign(), manifest={
          id:'/',name:d.name,short_name:Array.from(d.name).slice(0,12).join(''),start_url:'/',scope:'/',
          display:'standalone',background_color:'#f5f6fb',theme_color:d.color,
          icons:[192,512].map(size=>({src:'/icons/icon-'+size+'.png',sizes:size+'x'+size,type:'image/png',purpose:'any maskable'}))
        };
        res.writeHead(200,{'Content-Type':'application/manifest+json'}); res.end(JSON.stringify(manifest)); return;
      }
      if(req.method==='GET' && ['/icons/icon-192.png','/icons/icon-512.png','/icons/apple-touch.png'].includes(path)) {
        const size=path.includes('192')?192:path.includes('512')?512:180, d=siteDesign();
        const key=JSON.stringify([size,d.color,d.mark,d.name]);
        if(!iconCache.has(key)) { if(iconCache.size>12) iconCache.clear(); iconCache.set(key,renderIcon(size,d)); }
        res.writeHead(200,{'Content-Type':'image/png'}); res.end(iconCache.get(key)); return;
      }
      if(path==='/api/build-variant' && req.method==='POST') {
        let body=''; for await(const chunk of req) { body+=chunk; if(body.length>20000) throw Error('Configuration is too large.'); }
        const zip=createVariant(root,JSON.parse(body));
        res.writeHead(200,{'Content-Type':'application/zip','Content-Disposition':'attachment; filename="ThePractice-Custom.zip"'});
        res.end(zip); return;
      }
      if (path === '/api/join-demo' && req.method === 'POST') {
        let body=''; for await (const chunk of req) { body+=chunk; if(body.length>1000) throw Error('Ном хеле дароз аст.'); }
        const input=JSON.parse(body), db=load(), personId=joinDemo(db,input.name,input.role); save(db);
        res.writeHead(200,{'Content-Type':'application/json'}); res.end(JSON.stringify({personId,state:db})); return;
      }
      if (path === '/api/state' && req.method === 'GET') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(load())); return; }
      if (path === '/api/action' && req.method === 'POST') {
        let body = ''; for await (const chunk of req) { body += chunk; if (body.length > 750000) throw Error('Image is too large.'); }
        const input = JSON.parse(body); const db = apply(load(), input.action, input.payload); save(db);
        res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(db)); return;
      }
      if (req.method === 'GET' && files[path]) {
        const [file, type] = files[path];
        const headers={ 'Content-Type': type };
        if(path==='/site-config.json') headers['Cache-Control']='no-store';
        res.writeHead(200,headers); res.end(readFileSync(join(root,file))); return;
      }
      res.writeHead(404); res.end('Not found');
    } catch (error) { res.writeHead(400, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ error: error.message })); }
  });
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const port = Number(process.env.PORT || 4181);
  createServer().listen(port, process.env.HOST || '127.0.0.1', () => console.log(`ThePractice is running on port ${port}`));
}
