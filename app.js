import {design} from './design.js';
import {requestInstall} from './pwa.js';
import {readRemembered, rememberForm} from './profile-memory.js';
const icons = {
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-5v-7h-4v7H5a2 2 0 0 1-2-2z"/>',
  book: '<path d="M12 6c-3-2-6-2.5-10-1v14c4-1.5 7-1 10 1 3-2 6-2.5 10-1V5c-4-1.5-7-1-10 1zM12 6v14"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 20a2 2 0 0 0 4 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  settings: '<path d="m9 3 1-1h4l1 3 3 1 3-1 2 4-2 2v3l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-3L1 9l2-4 3 1 3-1z" transform="translate(2 2) scale(.83)"/><circle cx="12" cy="12" r="3"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
  sparkle: '<path d="m12 2 2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6m10-6v6M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  language: '<path d="M3 5h12M9 3v2c0 6-3 10-7 12m3-8c2 4 5 7 9 9m1 3 4-11 4 11m-6-4h4"/>',
  math: '<path d="M5 7h6M8 4v6m6-3h5M5 17l6-6m-6 0 6 6m4-4h5m-5 4h5"/>',
  chart: '<path d="M3 20h18M6 16v-4m6 4V7m6 9V3"/>',
  edit: '<path d="m4 20 4-1 12-12-3-3L5 16zM14 7l3 3"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  message: '<path d="M21 11a8 8 0 0 1-8 8H8l-5 3 1-6a8 8 0 0 1-1-5 9 9 0 0 1 18 0z"/>',
  flag: '<path d="M5 22V3c5-3 9 3 15 0v11c-6 3-10-3-15 0"/>',
  graduation: '<path d="m2 9 10-5 10 5-10 5zM6 11v6c4 4 8 4 12 0v-6m4-2v7"/>',
  grid: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>'
};
const ico = name => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + (icons[name] || icons.grid) + '</svg>';
const logo = '<span class="brandmark"><svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M4 10 16 4l12 6-12 6z" fill="white"/><path d="m4 15 12 6 12-6M4 20l12 6 12-6" stroke="white" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const translations = {
  tg: {
    'Learning workspace':'Фазои омӯзишӣ','Student workspace':'Фазои хонанда','Teacher workspace':'Фазои омӯзгор','School workspace':'Фазои мактаб',
    'Workspace':'Фазои корӣ','Personal':'Шахсӣ','Home':'Асосӣ','My classes':'Синфҳои ман','Practice':'Машқҳо','Study groups':'Гурӯҳҳои омӯзишӣ','Saved lessons':'Дарсҳои захирашуда','Notifications':'Огоҳиҳо','Profile':'Профил','Settings':'Танзимот','Teacher studio':'Панели омӯзгор','School admin':'Идораи мактаб',
    'Search lessons…':'Ҷустуҷӯи дарсҳо…','Switch demo profile':'Иваз кардани профили намунавӣ','Demo workspace':'Фазои намунавӣ','Local demo':'Намунаи маҳаллӣ','Switch profile':'Иваз кардани профил','Learning space':'Фазои омӯзишӣ','Your learning space':'Фазои омӯзиши шумо','Your daily learning, all in one place.':'Омӯзиши ҳаррӯзаи шумо дар як ҷой.',
    'Daily learning':'Омӯзиши ҳаррӯза','Learn together. Grow every day.':'Якҷоя омӯзед. Ҳар рӯз пеш равед.','Explore today’s lessons, practice new skills, and learn with your classmates.':'Дарсҳои имрӯзро бинед, малакаҳои навро машқ кунед ва бо ҳамсинфон омӯзед.',
    'Continue learning':'Идома додани омӯзиш','Today’s learning':'Дарсҳои имрӯз','View all':'Ҳамааш','Word of the day':'Калимаи рӯз','Weekly progress':'Пешрафти ҳафта','Lessons practiced':'Дарсҳои машқшуда','completed':'анҷом ёфт','No attempts yet':'Ҳоло машқ нест','Your study circle':'Гурӯҳи омӯзишии шумо','Open group':'Кушодани гурӯҳ',
    'Lesson':'Дарс','Minutes':'Дақиқа','Open lesson':'Кушодани дарс','Save lesson':'Захира кардан','Remove from saved':'Аз захираҳо гирифтан','All lessons':'Ҳамаи дарсҳо','Browse your learning materials.':'Маводи омӯзиширо бинед.','No lessons found.':'Дарсе ёфт нашуд.','Back':'Бозгашт','Read the lesson':'Дарсро хонед','Practice question':'Саволи машқ','Check answer':'Ҷавобро санҷед','Choose an answer.':'Ҷавобро интихоб кунед.','Correct!':'Дуруст!','Keep practicing.':'Боз машқ кунед.','Answer saved.':'Ҷавоб нигоҳ дошта шуд.',
    'Class code':'Рамзи синф','Join class':'Ба синф пайвастан','Your classes':'Синфҳои шумо','Class':'Синф','Teacher':'Омӯзгор','Students':'Хонандагон','Class code not found.':'Рамзи синф ёфт нашуд.',
    'Study together':'Якҷоя омӯзем','Teacher-led learning discussions.':'Муҳокимаҳои омӯзишӣ бо роҳбарии омӯзгор.','Write a message…':'Паём нависед…','Post message':'Фиристодани паём','Reply':'Ҷавоб','Send reply':'Фиристодани ҷавоб','Report':'Гузориш','Report reason':'Сабаби гузориш','Send report':'Фиристодани гузориш','Hide':'Пинҳон кардан','Show':'Нишон додан','Hidden post':'Паёми пинҳоншуда',
    'No saved lessons yet.':'Ҳоло дарси захирашуда нест.','Mark all as read':'Ҳамаро хондашуда қайд кардан','No notifications yet.':'Ҳоло огоҳӣ нест.','Display name':'Номи намоишӣ','Interests':'Шавқу ҳавас','Profile photo':'Акси профил','Save changes':'Нигоҳ доштан','Language':'Забон','Theme':'Намуди зоҳирӣ','Light':'Равшан','Dark':'Торик','Settings saved.':'Танзимот нигоҳ дошта шуд.',
    'Create lesson':'Сохтани дарс','Create class':'Сохтани синф','Create group':'Сохтани гурӯҳ','Edit':'Таҳрир','Delete':'Нест кардан','Publish':'Нашр кардан','Save draft':'Нигоҳ доштани нусха','Title':'Унвон','Subject':'Фан','Explanation':'Шарҳ','Question':'Савол','Answers':'Ҷавобҳо','Correct answer':'Ҷавоби дуруст','Minutes to read':'Дақиқаи хондан','Select class':'Синфро интихоб кунед','Group name':'Номи гурӯҳ','Learning goal':'Ҳадафи омӯзиш','Class name':'Номи синф','Published':'Нашршуда','Draft':'Нусха','Manage lessons':'Идораи дарсҳо','Class overview':'Маълумоти синф','Attempts':'Кӯшишҳо','Update word':'Иваз кардани калима','Word':'Калима','Pronunciation':'Талаффуз','Definition':'Маъно','Example':'Мисол','Cancel':'Бекор кардан','Close':'Пӯшидан','Saved.':'Нигоҳ дошта шуд.',
    'Search results':'Натиҷаҳои ҷустуҷӯ','No matching lessons.':'Дарси мувофиқ ёфт нашуд.','Search by title or subject.':'Аз рӯйи унвон ё фан ҷустуҷӯ кунед.','Choose a demo profile':'Профили намунавиро интихоб кунед','This is a local demonstration.':'Ин намоиши маҳаллӣ аст.','School overview':'Маълумоти мактаб','Reports':'Гузоришҳо','Reviewed':'Санҷида шуд','Mark reviewed':'Санҷидашуда қайд кардан','No reports yet.':'Ҳоло гузориш нест.','Published lessons':'Дарсҳои нашршуда','No classes yet.':'Ҳоло синф нест.','No groups yet.':'Ҳоло гурӯҳ нест.','No messages yet.':'Ҳоло паём нест.','Start practice':'Оғози машқ','Open':'Кушодан','Demo profiles':'Профилҳои намунавӣ','Student':'Хонанда','Administrator':'Мудир','No attempts yet.':'Ҳоло кӯшиш нест.'
  },
  ru: {
    'Learning workspace':'Учебное пространство','Student workspace':'Кабинет ученика','Teacher workspace':'Кабинет учителя','School workspace':'Кабинет школы',
    'Workspace':'Рабочее пространство','Personal':'Личное','Home':'Главная','My classes':'Мои классы','Practice':'Практика','Study groups':'Учебные группы','Saved lessons':'Сохранённые уроки','Notifications':'Уведомления','Profile':'Профиль','Settings':'Настройки','Teacher studio':'Кабинет учителя','School admin':'Управление школой',
    'Search lessons…':'Поиск уроков…','Switch demo profile':'Сменить демопрофиль','Demo workspace':'Демонстрация','Local demo':'Локальная версия','Switch profile':'Сменить профиль','Learning space':'Учебное пространство','Your learning space':'Ваше учебное пространство','Your daily learning, all in one place.':'Ежедневная учёба в одном месте.',
    'Daily learning':'Ежедневное обучение','Learn together. Grow every day.':'Учитесь вместе. Развивайтесь каждый день.','Explore today’s lessons, practice new skills, and learn with your classmates.':'Изучайте уроки, развивайте навыки и учитесь вместе с одноклассниками.',
    'Continue learning':'Продолжить обучение','Today’s learning':'Уроки сегодня','View all':'Все уроки','Word of the day':'Слово дня','Weekly progress':'Прогресс за неделю','Lessons practiced':'Пройдено практик','completed':'выполнено','No attempts yet':'Пока нет попыток','Your study circle':'Ваша учебная группа','Open group':'Открыть группу',
    'Lesson':'Урок','Minutes':'Минут','Open lesson':'Открыть урок','Save lesson':'Сохранить урок','Remove from saved':'Убрать из сохранённых','All lessons':'Все уроки','Browse your learning materials.':'Учебные материалы.','No lessons found.':'Уроки не найдены.','Back':'Назад','Read the lesson':'Прочитайте урок','Practice question':'Вопрос для практики','Check answer':'Проверить ответ','Choose an answer.':'Выберите ответ.','Correct!':'Верно!','Keep practicing.':'Продолжайте практиковаться.','Answer saved.':'Ответ сохранён.',
    'Class code':'Код класса','Join class':'Вступить в класс','Your classes':'Ваши классы','Class':'Класс','Teacher':'Учитель','Students':'Ученики','Class code not found.':'Код класса не найден.',
    'Study together':'Учимся вместе','Teacher-led learning discussions.':'Обсуждения под руководством учителя.','Write a message…':'Напишите сообщение…','Post message':'Отправить','Reply':'Ответить','Send reply':'Отправить ответ','Report':'Пожаловаться','Report reason':'Причина жалобы','Send report':'Отправить жалобу','Hide':'Скрыть','Show':'Показать','Hidden post':'Скрытое сообщение',
    'No saved lessons yet.':'Нет сохранённых уроков.','Mark all as read':'Отметить все прочитанными','No notifications yet.':'Нет уведомлений.','Display name':'Отображаемое имя','Interests':'Интересы','Profile photo':'Фото профиля','Save changes':'Сохранить','Language':'Язык','Theme':'Оформление','Light':'Светлая','Dark':'Тёмная','Settings saved.':'Настройки сохранены.',
    'Create lesson':'Создать урок','Create class':'Создать класс','Create group':'Создать группу','Edit':'Изменить','Delete':'Удалить','Publish':'Опубликовать','Save draft':'Сохранить черновик','Title':'Название','Subject':'Предмет','Explanation':'Объяснение','Question':'Вопрос','Answers':'Ответы','Correct answer':'Правильный ответ','Minutes to read':'Минут на чтение','Select class':'Выберите класс','Group name':'Название группы','Learning goal':'Учебная цель','Class name':'Название класса','Published':'Опубликовано','Draft':'Черновик','Manage lessons':'Управление уроками','Class overview':'Обзор класса','Attempts':'Попытки','Update word':'Изменить слово','Word':'Слово','Pronunciation':'Произношение','Definition':'Значение','Example':'Пример','Cancel':'Отмена','Close':'Закрыть','Saved.':'Сохранено.',
    'Search results':'Результаты поиска','No matching lessons.':'Подходящих уроков нет.','Search by title or subject.':'Поиск по названию или предмету.','Choose a demo profile':'Выберите демопрофиль','This is a local demonstration.':'Это локальная демонстрация.','School overview':'Обзор школы','Reports':'Жалобы','Reviewed':'Проверено','Mark reviewed':'Отметить проверенным','No reports yet.':'Жалоб пока нет.','Published lessons':'Опубликованные уроки','No classes yet.':'Классов пока нет.','No groups yet.':'Групп пока нет.','No messages yet.':'Сообщений пока нет.','Start practice':'Начать практику','Open':'Открыть','Demo profiles':'Демопрофили','Student':'Ученик','Administrator':'Администратор','No attempts yet.':'Пока нет попыток.'
  }
};
Object.assign(translations.tg, {
  'Your classes':'Синфҳои шумо','Learning spaces for your subjects.':'Фазоҳои омӯзишии фанҳои шумо.','Class overview':'Маълумоти синф',
  'Teacher studio':'Панели омӯзгор','Manage your lessons and learning activity.':'Дарсҳо ва фаъолияти омӯзиширо идора кунед.',
  'Content type':'Навъи мавод','Due date':'Муҳлати ниҳоӣ','Homework':'Вазифаи хонагӣ','Announcement':'Эълон',
  'Learn. Practice. Grow.':'Омӯз. Машқ кун. Пеш рав.','Teacher feedback':'Шарҳи омӯзгор','Switch demo profile':'Иваз кардани профили намунавӣ','For students':'Барои хонандагон',
  'For teachers':'Барои омӯзгорон','Learn together':'Якҷоя омӯзед','Practice with short lessons and exercises.':'Бо дарсҳои кӯтоҳ ва машқҳо омӯзед.',
  'Publish daily materials and follow progress.':'Маводи ҳаррӯзаро нашр кунед ва пешрафтро бинед.','Discuss questions in study circles.':'Саволҳоро дар гурӯҳҳои омӯзишӣ муҳокима кунед.'
});
Object.assign(translations.ru, {
  'Your classes':'Ваши классы','Learning spaces for your subjects.':'Учебные пространства по предметам.','Class overview':'Обзор класса',
  'Teacher studio':'Кабинет учителя','Manage your lessons and learning activity.':'Управляйте уроками и учебной активностью.',
  'Content type':'Тип материала','Due date':'Срок сдачи','Homework':'Домашнее задание','Announcement':'Объявление',
  'Learn. Practice. Grow.':'Учись. Практикуйся. Развивайся.','Teacher feedback':'Комментарий учителя','Switch demo profile':'Сменить демопрофиль','For students':'Для учеников',
  'For teachers':'Для учителей','Learn together':'Учитесь вместе','Practice with short lessons and exercises.':'Учитесь с короткими уроками и упражнениями.',
  'Publish daily materials and follow progress.':'Публикуйте материалы и отслеживайте прогресс.','Discuss questions in study circles.':'Обсуждайте вопросы в учебных группах.'
});

let db, personId = localStorage.getItem('tp-community-person') || '', page = 'issues', itemId = '', query = '', modal = '', editId = '', chosenAnswer = null, lastResult = null, joined = false;
let lang = 'en', theme = 'light', toastTimer;
const person = () => db.people.find(p => p.id === personId) || db.people[0];
const pref = () => db.preferences[personId] || {};
const t = s => translations[lang]?.[s] || s;
const nameOf = id => db.people.find(p => p.id === id)?.name || '—';
const cls = id => db.classes.find(c => c.id === id);
const lessonOf = id => db.lessons.find(l => l.id === id);
const roleLabel = r => t(r === 'student' ? 'Student' : r === 'teacher' ? 'Teacher' : 'Administrator');
const avatar = p => '<span class="avatar">' + (p.avatar ? '<img alt="" src="' + esc(p.avatar) + '">' : esc(p.initials)) + '</span>';
const button = (label, action, icon, extra = '', attrs = '') => '<button type="button" class="btn ' + extra + '" data-action="' + action + '" ' + attrs + '>' + (icon ? ico(icon) : '') + esc(t(label)) + '</button>';
const textButton = (label, action, attrs = '') => '<button type="button" class="text-btn" data-action="' + action + '" ' + attrs + '>' + esc(t(label)) + ico('arrow') + '</button>';
const dateText = d => { try { return new Intl.DateTimeFormat(lang === 'tg' ? 'tg-TJ' : lang === 'ru' ? 'ru-RU' : 'en-US', { month:'short', day:'numeric' }).format(new Date(d + 'T12:00:00')); } catch { return d; } };
function fullDate(d) {
  if (lang === 'tg') {
    const days = ['Якшанбе','Душанбе','Сешанбе','Чоршанбе','Панҷшанбе','Ҷумъа','Шанбе'];
    const months = ['январ','феврал','март','апрел','май','июн','июл','август','сентябр','октябр','ноябр','декабр'];
    return days[d.getDay()] + ', ' + d.getDate() + ' ' + months[d.getMonth()];
  }
  return new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'en-US',{weekday:'long',month:'short',day:'numeric'}).format(d);
}
const today = () => new Date().toISOString().slice(0, 10);
const visibleLessons = () => db.lessons.filter(l => l.published && (person().role === 'admin' || person().classes.includes(l.classId) || l.teacher === personId));
const myGroups = () => db.groups.filter(g => person().role === 'admin' || g.teacher === personId || g.members.includes(personId));
const myAttempts = () => db.attempts.filter(a => a.person === personId);
const saved = id => (db.saved[personId] || []).includes(id);
function tell(message) {
  const el = document.getElementById('toast'); el.textContent = t(message); el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
}
async function act(action, payload = {}) {
  const r = await fetch('/api/action', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({action, payload:{...payload, person:personId}}) });
  const result = await r.json(); if (!r.ok) throw Error(result.error || 'Could not save.');
  db = result; return result;
}
function applyPrefs() {
  lang = pref().language || 'en'; theme = pref().theme || 'light';
  document.documentElement.lang = lang; document.body.classList.toggle('dark', theme === 'dark');
}
function navItem(id, label, icon) {
  const module=({saved:'practice',studio:'classes'}[id]||id);
  if (module in design.current().modules && !design.current().modules[module]) return '';
  return '<button type="button" data-action="nav" data-page="' + id + '" aria-label="' + esc(t(label)) + '" class="' + (page === id ? 'active' : '') + '" ' + (page === id ? 'aria-current="page"' : '') + '>' + ico(icon) + '<span>' + esc(t(label)) + '</span></button>';
}
function nav() {
  const role = person().role;
  return '<aside class="sidebar"><button type="button" class="brand" data-action="nav" data-page="welcome" aria-label="' + esc(design.current().name) + '">' + logo + '<div class="brand-text"><div class="brandname">' + esc(design.current().name) + '</div><div class="brandcaption">' + esc(t('Learning workspace')) + '</div></div></button>' +
    '<div class="nav-label">' + esc(t('Workspace')) + '</div><nav class="nav">' +
    navItem('issues','Issue board','flag') + navItem('feed','Community feed','message') + navItem('home','Home','home') + navItem('classes','My classes','book') + navItem('practice','Practice','target') + navItem('groups','Study groups','users') +
    (role === 'student' ? '' : navItem(role === 'admin' ? 'admin' : 'studio',role === 'admin' ? 'School admin' : 'Teacher studio','edit')) + '</nav>' +
    '<div class="nav-label">' + esc(t('Personal')) + '</div><nav class="nav extra">' + navItem('saved','Saved lessons','bookmark') + navItem('notifications','Notifications','bell') + navItem('profile','Profile','user') + navItem('settings','Settings','settings') + '<button type="button" data-action="open-design">' + ico('edit') + '<span>' + esc(t('Design studio')) + '</span></button><button type="button" data-action="install-app">' + ico('plus') + '<span>Насби барнома</span></button></nav>' +
    '<div class="side-spacer"></div><div class="side-note"><div class="noteicon">' + ico('layers') + '</div><b>' + esc(t('Demo workspace')) + '</b><p>' + esc(t('This is a local demonstration.')) + '</p></div>' +
    '<button type="button" class="side-person" data-action="profiles" aria-label="' + esc(t('Profile')) + '">' + avatar(person()) + '<span class="person-meta"><b>' + esc(person().name) + '</b><small>' + esc(roleLabel(role)) + '</small></span>' + ico('down') + '</button></aside>';
}
function mobileNav() {
  const labels=lang==='tg'?['Масъалаҳо','Ҷомеа','Асосӣ','Синфҳо']:lang==='ru'?['Вопросы','Лента','Главная','Классы']:['Issues','Feed','Home','Classes'];
  return '<nav class="mobile-nav" aria-label="Навигатсия">' +
    navItem('issues',labels[0],'flag') + navItem('feed',labels[1],'message') +
    navItem('home',labels[2],'home') + navItem('classes',labels[3],'book') +
    '<button type="button" data-action="mobile-menu" aria-label="Бештар">' + ico('grid') + '<span>Бештар</span></button></nav>';
}
function mobileMenu() {
  const role=person().role;
  const entries=navItem('practice','Practice','target')+navItem('groups','Study groups','users')+
    (role==='student'?'':navItem(role==='admin'?'admin':'studio',role==='admin'?'School admin':'Teacher studio','edit'))+
    navItem('saved','Saved lessons','bookmark')+navItem('notifications','Notifications','bell')+
    navItem('profile','Profile','user')+navItem('settings','Settings','settings');
  showModal('Бештар','<nav class="nav mobile-menu-list">'+entries+
    '<button type="button" data-action="install-app">'+ico('plus')+'<span>Насби барнома</span></button>'+
    '<button type="button" data-action="open-design">'+ico('edit')+'<span>Муҳаррири сайт</span></button></nav>');
}
function welcomePage() {
  return '<section class="hero welcome-hero"><div class="hero-copy"><span class="hero-kicker">' + ico('sparkle') + ' ' + esc(design.current().name) + '</span><h2>' + esc(t('Learn. Practice. Grow.')) + '</h2>' +
    '<p>' + esc(t('Explore today’s lessons, practice new skills, and learn with your classmates.')) + '</p>' +
    button('Explore demo','nav','arrow','light','data-page="home"') + '</div><img class="hero-art" src="/hero-art.svg" alt=""></section>' +
    '<div class="feature-grid">' + [['For students','Practice with short lessons and exercises.','target'],['For teachers','Publish daily materials and follow progress.','book'],['Learn together','Discuss questions in study circles.','users']].map(([title,body,icon]) =>
      '<article class="card"><span class="panel-icon">' + ico(icon) + '</span><h3>' + esc(t(title)) + '</h3><p class="muted">' + esc(t(body)) + '</p></article>').join('') + '</div>' +
    '<div class="actions">' + button('Issue board','nav','flag','outline','data-page="issues"') + '</div>';
}
function topbar() {
  const role = person().role, unread = db.notifications.filter(n => n.user === personId && !n.read).length;
  const workspace = role === 'student' ? 'Student workspace' : role === 'teacher' ? 'Teacher workspace' : 'School workspace';
  return '<header class="topbar"><div class="crumb">' + ico('grid') + esc(t(workspace)) + '</div><button type="button" class="mobile-brand" data-action="nav" data-page="welcome">' + logo + esc(design.current().name) + '</button><div class="top-spacer"></div>' +
    '<form class="searchbox" id="search-form">' + ico('search') + '<input id="search-input" name="query" aria-label="' + esc(t('Search lessons…')) + '" placeholder="' + esc(t('Search lessons…')) + '" value="' + esc(page === 'search' ? query : '') + '"><kbd>/</kbd></form>' +
    '<select class="lang" id="language" aria-label="' + esc(t('Language')) + '">' + [['en','EN'],['tg','TJ'],['ru','RU']].map(([v,l]) => '<option value="' + v + '" ' + (lang === v ? 'selected' : '') + '>' + l + '</option>').join('') + '</select>' +
    '<button type="button" class="iconbtn" data-action="nav" data-page="notifications" aria-label="' + esc(t('Notifications')) + '">' + ico('bell') + (unread ? '<i class="dot"></i>' : '') + '</button>' +
    '<button type="button" class="iconbtn" data-action="open-design" aria-label="' + esc(t('Design studio')) + '" title="' + esc(t('Design studio')) + '">' + ico('edit') + '</button>' +
    '<button type="button" class="iconbtn" data-action="profiles" aria-label="' + esc(t('Profile')) + '">' + avatar(person()) + '</button></header>';
}
function head(title, subtitle = '', eyebrow = '') {
  return '<div class="page-head"><div>' + (eyebrow ? '<div class="eyebrow">' + esc(t(eyebrow)) + '</div>' : '') + '<h1>' + esc(t(title)) + '</h1>' + (subtitle ? '<p class="subtitle">' + esc(t(subtitle)) + '</p>' : '') + '</div></div>';
}
function lessonCard(l) {
  const math = /math/i.test(l.subject), glyph = math ? 'math' : 'book';
  return '<article class="card lesson-card"><div class="lesson-visual ' + (math ? 'math' : '') + '"><span class="visual-orbit"></span><span class="badge">' + esc(l.subject) + '</span><span class="visual-glyph">' + ico(glyph) + '</span></div>' +
    '<div class="lesson-body"><h3>' + esc(l.title) + '</h3><div class="lesson-meta">' + ico('clock') + l.minutes + ' ' + esc(t('Minutes')) + ' · ' + esc(nameOf(l.teacher)) + '</div>' +
    '<div class="lesson-foot">' + textButton('Open lesson','lesson','data-id="' + esc(l.id) + '"') +
    (person().role === 'student' ? '<button type="button" class="iconbtn ' + (saved(l.id) ? 'saved' : '') + '" data-action="save" data-id="' + esc(l.id) + '" aria-label="' + esc(t(saved(l.id) ? 'Remove from saved' : 'Save lesson')) + '">' + ico('bookmark') + '</button>' : '') + '</div></div></article>';
}
function home() {
  const lessons = design.current().modules.practice ? visibleLessons() : [], attempts = myAttempts(), groups = design.current().modules.groups ? myGroups() : [];
  const weekStart = new Date(Date.now() - 6 * 86400000).toISOString().slice(0,10);
  const count = new Set(attempts.filter(a => a.date >= weekStart).map(a => a.lessonId)).size, pct = lessons.length ? Math.min(100, Math.round(count / lessons.length * 100)) : 0;
  const next = lessons.find(l => !attempts.some(a => a.lessonId === l.id)) || lessons[0];
  const role = person().role;
  const weekday = fullDate(new Date());
  return '<div class="page-head"><div><div class="eyebrow">' + esc(t('Learning space')) + '</div><h1>' + esc(t('Your learning space')) + '</h1><p class="subtitle">' + esc(t('Your daily learning, all in one place.')) + '</p></div><div class="date-pill">' + ico('calendar') + esc(weekday) + '</div></div>' +
    '<section class="hero"><div class="hero-copy"><span class="hero-kicker">' + ico('sparkle') + esc(t('Daily learning')) + '</span><h2>' + esc(t('Learn together. Grow every day.')) + '</h2><p>' + esc(t('Explore today’s lessons, practice new skills, and learn with your classmates.')) + '</p>' +
    (role === 'student' ? (next ? button('Continue learning','lesson','arrow','light','data-id="' + esc(next.id) + '"') : button('Join class','join','plus','light')) : button('Create lesson','new-lesson','plus','light')) + '</div><img class="hero-art" src="/hero-art.svg" alt=""></section>' +
    '<div class="dashboard-grid"><div><div class="section-head"><h2>' + esc(t('Today’s learning')) + '</h2>' + textButton('View all','nav','data-page="practice"') + '</div>' +
    (lessons.length ? '<div class="lesson-grid">' + lessons.slice(0,2).map(lessonCard).join('') + '</div>' : '<div class="card empty">' + esc(t('No lessons found.')) + '</div>') +
    (groups.length ? '<div class="card group-banner"><span class="group-icon">' + ico('users') + '</span><div><h3>' + esc(t('Your study circle')) + '</h3><p>' + esc(groups[0].name) + '</p></div>' + textButton('Open group','group','data-id="' + esc(groups[0].id) + '"') + '</div>' : '') +
    '</div><div class="stack">' + (db.word.word || role !== 'student' ? '<section class="card panel word-panel"><div class="panel-title"><span class="panel-icon">' + ico('language') + '</span>' + esc(t('Word of the day')) + '</div>' +
    (db.word.word ? '<div class="word">' + esc(db.word.word) + '</div><div class="pron">' + esc(db.word.pronunciation) + '</div><p class="definition">' + esc(db.word.definition) + '</p>' + (db.word.example ? '<p class="example">' + esc(db.word.example) + '</p>' : '') : '') +
    (role !== 'student' ? textButton('Update word','word') : '') + '</section>' : '') +
    '<section class="card panel"><div class="panel-title"><span class="panel-icon">' + ico('chart') + '</span>' + esc(t('Weekly progress')) + '</div><div class="week-chart" aria-label="' + esc(t('Weekly progress')) + '">' +
    Array.from({length:7},(_,i) => { const d = new Date(Date.now() - (6-i)*86400000), key = d.toISOString().slice(0,10), n = new Set(attempts.filter(a => a.date === key).map(a => a.lessonId)).size; return '<div class="day"><span class="bar" title="' + esc(key + ' · ' + n) + '" style="height:' + (n ? Math.min(42,12+n*9) : 5) + 'px"></span><small>' + esc(new Intl.DateTimeFormat(lang === 'tg' ? 'tg-TJ' : lang === 'ru' ? 'ru-RU' : 'en-US',{weekday:'narrow'}).format(d)) + '</small></div>'; }).join('') +
    '</div><div class="progress-label"><span>' + esc(t('Lessons practiced')) + '</span><b>' + count + '/' + lessons.length + '</b></div><div class="progress-track"><i style="width:' + pct + '%"></i></div><p class="muted" style="margin-top:9px">' + pct + '% ' + esc(t('completed')) + '</p></section></div></div>';
}
function lessonList(kind) {
  let lessons = visibleLessons(), title = kind === 'saved' ? 'Saved lessons' : kind === 'search' ? 'Search results' : 'All lessons';
  if (kind === 'saved') lessons = lessons.filter(l => saved(l.id));
  if (kind === 'search') lessons = lessons.filter(l => (l.title + ' ' + l.subject + ' ' + l.body).toLowerCase().includes(query.toLowerCase()));
  return head(title, kind === 'search' ? query : 'Browse your learning materials.') +
    (lessons.length ? '<div class="view-grid">' + lessons.map(lessonCard).join('') + '</div>' : '<div class="card empty">' + esc(t(kind === 'saved' ? 'No saved lessons yet.' : kind === 'search' ? 'No matching lessons.' : 'No lessons found.')) + '</div>');
}
function lessonPage() {
  const l = lessonOf(itemId); if (!l) return lessonList('practice');
  const isStudent = person().role === 'student';
  const previous = myAttempts().find(a => a.lessonId === l.id);
  return '<div class="actions" style="margin:0 0 15px">' + button('Back','back','chevron','outline') + '</div>' + head(l.title, l.subject + ' · ' + nameOf(l.teacher), 'Lesson') +
    '<article class="card detail">' + (l.due ? '<p class="muted">' + esc(t('Due date')) + ' · ' + esc(dateText(l.due)) + '</p>' : '') + '<h2>' + esc(t('Read the lesson')) + '</h2><p class="reading">' + esc(l.body) + '</p>' +
    (l.question ? '<h2>' + esc(t('Practice question')) + '</h2><p style="margin:9px 0">' + esc(l.question) + '</p>' : '') +
    (isStudent && l.question ? '<form id="attempt-form">' + l.options.map((o,i) => '<label class="option"><input type="radio" name="answer" value="' + i + '" ' + (chosenAnswer === i ? 'checked' : '') + ' required>' + esc(o) + '</label>').join('') +
      '<button class="btn" type="submit">' + ico('check') + esc(t('Check answer')) + '</button></form>' +
      (lastResult !== null ? '<div class="feedback"><b>' + esc(t(lastResult ? 'Correct!' : 'Keep practicing.')) + '</b><p>' + esc(l.explanation) + '</p></div>' : '') +
      (previous?.feedback ? '<div class="feedback"><b>' + esc(t('Teacher feedback')) + '</b><p>' + esc(previous.feedback) + '</p></div>' : '') : '') +
    (isStudent ? '<div class="actions">' + button(saved(l.id) ? 'Remove from saved' : 'Save lesson','save','bookmark','outline','data-id="' + esc(l.id) + '"') + '</div>'
      : (l.question ? '<p class="muted">' + esc(l.options[l.answer]) + ' · ' + esc(l.explanation) + '</p>' : '') + (l.teacher === personId ? '<div class="actions">' + button('Edit','edit-lesson','edit','outline','data-id="' + esc(l.id) + '"') + '</div>' : '')) + '</article>';
}
function classesPage() {
  const list = db.classes.filter(c => person().role === 'admin' || person().classes.includes(c.id) || c.teacher === personId);
  return head('Your classes','Learning spaces for your subjects.') +
    '<div class="actions" style="margin:0 0 17px">' + (person().role === 'student' ? button('Join class','join','plus') : button('Create class','new-class','plus')) + '</div>' +
    (list.length ? '<div class="list">' + list.map(c => '<article class="card row-card"><span class="group-icon">' + ico('book') + '</span><div class="grow"><h3>' + esc(c.name) + '</h3><p class="muted">' + esc(t('Teacher')) + ' · ' + esc(nameOf(c.teacher)) + '</p>' +
      (person().role !== 'student' ? '<p class="muted">' + esc(t('Class code')) + ' · <b>' + esc(c.code) + '</b></p>' : '') + '</div>' + textButton('Open','class','data-id="' + esc(c.id) + '"') + '</article>').join('') + '</div>' : '<div class="card empty">' + esc(t('No classes yet.')) + '</div>');
}
function classPage() {
  const c = cls(itemId); if (!c) return classesPage();
  const ls = visibleLessons().filter(l => l.classId === c.id);
  const members = db.people.filter(p => p.role === 'student' && p.classes.includes(c.id));
  return '<div class="actions" style="margin:0 0 15px">' + button('Back','nav','chevron','outline','data-page="classes"') + '</div>' +
    head(c.name, t('Teacher') + ' · ' + nameOf(c.teacher), 'Class overview') +
    '<p class="muted" style="margin-bottom:14px">' + esc(t('Students')) + ' · ' + members.length + (person().role !== 'student' ? ' · ' + esc(t('Class code')) + ' ' + esc(c.code) : '') + '</p>' +
    '<div class="view-grid">' + ls.map(lessonCard).join('') + '</div>';
}
function groupsPage() {
  const groups = myGroups();
  return head('Study together','Teacher-led learning discussions.') +
    (person().role !== 'student' ? '<div class="actions" style="margin:0 0 15px">' + button('Create group','new-group','plus') + '</div>' : '') +
    (groups.length ? '<div class="list">' + groups.map(g => '<article class="card row-card"><span class="group-icon">' + ico('users') + '</span><div class="grow"><h3>' + esc(g.name) + '</h3><p class="muted">' + esc(g.subject) + ' · ' + g.members.length + ' ' + esc(t('Students')) + '</p></div>' + textButton('Open group','group','data-id="' + esc(g.id) + '"') + '</article>').join('') + '</div>' : '<div class="card empty">' + esc(t('No groups yet.')) + '</div>');
}
function groupPage() {
  const g = db.groups.find(x => x.id === itemId); if (!g) return groupsPage();
  const posts = g.posts.filter(p => !p.hidden || person().role !== 'student');
  return '<div class="actions" style="margin:0 0 15px">' + button('Back','nav','chevron','outline','data-page="groups"') + '</div>' + head(g.name, g.goal, 'Study groups') +
    '<section class="card detail">' +
    (posts.length ? posts.map(p => '<article class="post"><b>' + esc(nameOf(p.author)) + '</b> <span class="muted">· ' + esc(dateText(p.date)) + '</span><p>' + esc(p.hidden ? t('Hidden post') : p.text) + '</p>' +
      (!p.hidden ? p.replies.map(r => '<div class="reply"><b>' + esc(nameOf(r.author)) + '</b><p>' + esc(r.text) + '</p></div>').join('') : '') +
      '<div class="actions">' + (!p.hidden ? button('Reply','reply','message','outline','data-id="' + esc(p.id) + '"') + button('Report','report','flag','outline','data-id="' + esc(p.id) + '"') : '') +
      (person().role !== 'student' ? button(p.hidden ? 'Show' : 'Hide','hide','flag','outline','data-id="' + esc(p.id) + '"') : '') + '</div></article>').join('') : '<p class="muted">' + esc(t('No messages yet.')) + '</p>') +
    '<form id="post-form"><label class="field"><span>' + esc(t('Write a message…')) + '</span><textarea name="text" maxlength="1200" required></textarea></label><button class="btn" type="submit">' + ico('message') + esc(t('Post message')) + '</button></form></section>';
}
function studioPage() {
  const ls = db.lessons.filter(l => l.teacher === personId || person().role === 'admin');
  const ids = new Set(ls.map(l => l.id)), attempts = db.attempts.filter(a => ids.has(a.lessonId));
  const classes = db.classes.filter(c => c.teacher === personId || person().role === 'admin');
  return head('Teacher studio','Manage your lessons and learning activity.') +
    '<div class="studio-stats">' + [['My classes',classes.length,'book'],['Published lessons',ls.filter(l => l.published).length,'layers'],['Attempts',attempts.length,'chart']].map(([label,n,icon]) => '<div class="card stat"><span class="panel-icon">' + ico(icon) + '</span><strong>' + n + '</strong><span class="muted">' + esc(t(label)) + '</span></div>').join('') + '</div>' +
    '<div class="actions" style="margin:0 0 20px">' + button('Create lesson','new-lesson','plus') + button('Create class','new-class','plus','outline') + button('Update word','word','language','outline') + '</div>' +
    '<div class="section-head"><h2>' + esc(t('Manage lessons')) + '</h2></div><div class="list">' + (ls.length ? ls.map(l => '<article class="card row-card"><span class="panel-icon">' + ico('book') + '</span><div class="grow"><h3>' + esc(l.title) + '</h3><p class="muted">' + esc(l.subject) + ' · ' + esc(t(l.published ? 'Published' : 'Draft')) + '</p></div>' +
      button('Edit','edit-lesson','edit','outline','data-id="' + esc(l.id) + '"') + button('Delete','delete-lesson','close','outline','data-id="' + esc(l.id) + '"') + '</article>').join('') : '<div class="card empty">' + esc(t('No lessons found.')) + '</div>') + '</div>' +
    '<div class="section-head" style="margin-top:23px"><h2>' + esc(t('Attempts')) + '</h2></div><div class="list">' +
    (attempts.length ? attempts.map(a => '<article class="card row-card"><div class="grow"><h3>' + esc(nameOf(a.person)) + ' · ' + esc(lessonOf(a.lessonId)?.title) + '</h3><p class="muted">' + esc(t(a.correct ? 'Correct!' : 'Keep practicing.')) + (a.feedback ? ' · ' + esc(a.feedback) : '') + '</p></div>' + button('Reply','feedback','message','outline','data-id="' + esc(a.id) + '"') + '</article>').join('') : '<div class="card empty">' + esc(t('No attempts yet.')) + '</div>') + '</div>';
}
function adminPage() {
  return head('School overview',db.school) +
    '<div class="studio-stats">' + [['My classes',db.classes.length],['Students',db.people.filter(p => p.role === 'student').length],['Published lessons',db.lessons.filter(l => l.published).length]].map(([label,n]) => '<div class="card stat"><strong>' + n + '</strong><span class="muted">' + esc(t(label)) + '</span></div>').join('') + '</div>' +
    '<div class="actions" style="margin:0 0 20px">' + button('Create class','new-class','plus') + button('Teacher studio','nav','edit','outline','data-page="studio"') + '</div>' +
    '<div class="section-head"><h2>' + esc(t('Reports')) + '</h2></div><div class="list">' +
    (db.reports.length ? db.reports.map(r => '<article class="card row-card"><div class="grow"><h3>' + esc(r.reason) + '</h3><p class="muted">' + esc(db.groups.find(g => g.id === r.groupId)?.name) + '</p></div>' +
      (r.reviewed ? esc(t('Reviewed')) : button('Mark reviewed','review-report','check','outline','data-id="' + esc(r.id) + '"')) + '</article>').join('') : '<div class="card empty">' + esc(t('No reports yet.')) + '</div>') + '</div>';
}
function notificationsPage() {
  const list = db.notifications.filter(n => n.user === personId);
  return head('Notifications') + '<div class="actions" style="margin:0 0 15px">' + button('Mark all as read','read','check','outline') + '</div>' +
    (list.length ? '<div class="list">' + list.map(n => '<article class="card row-card"><span class="panel-icon">' + ico('bell') + '</span><div class="grow"><b>' + esc(n.text) + '</b><p class="muted">' + esc(dateText(n.date)) + (n.read ? '' : ' · ●') + '</p></div></article>').join('') + '</div>' : '<div class="card empty">' + esc(t('No notifications yet.')) + '</div>');
}
function field(label, name, value = '', type = 'text', extra = '') {
  return '<label class="field"><span>' + esc(t(label)) + '</span><input type="' + type + '" name="' + name + '" value="' + esc(value) + '" ' + extra + '></label>';
}
function area(label, name, value = '', max = 6000) {
  return '<label class="field"><span>' + esc(t(label)) + '</span><textarea name="' + name + '" maxlength="' + max + '" required>' + esc(value) + '</textarea></label>';
}
function selectClass(selected = '') {
  const list = db.classes.filter(c => c.teacher === personId || person().role === 'admin');
  return '<label class="field"><span>' + esc(t('Select class')) + '</span><select name="classId" required>' + list.map(c => '<option value="' + esc(c.id) + '" ' + (c.id === selected ? 'selected' : '') + '>' + esc(c.name) + '</option>').join('') + '</select></label>';
}
function submit(label = 'Save changes', value = '') {
  return '<button class="btn" type="submit" ' + (value ? 'name="mode" value="' + value + '"' : '') + '>' + ico('check') + esc(t(label)) + '</button>';
}
function profilePage() {
  const p = person();
  const contact=readContact();
  return head('Profile', roleLabel(p.role)) + '<section class="card detail"><div class="actions" style="margin:0 0 17px">' + avatar(p) + '<h2>' + esc(p.name) + '</h2></div>' +
    '<form id="profile-form">' + field('Display name','name',p.name,'text','required maxlength="60"') + field('Interests','interests',p.interests || '','text','maxlength="200"') +
    '<label class="field"><span>' + esc(t('Profile photo')) + '</span><input type="file" name="avatar" accept="image/png,image/jpeg,image/webp"></label>' + submit() + '</form>' +
    '<div class="actions">' + button('Settings','nav','settings','outline','data-page="settings"') + '<button type="button" class="btn outline" data-action="install-app">Насби барнома</button></div></section>'+
    '<section class="card detail contact-panel"><h2>Маълумоти тамос</h2><p class="muted">Танҳо дар ҳамин браузер нигоҳ дошта мешавад.</p>'+
    '<form id="contact-form">'+field('Телефон','phone',contact.phone||'','tel','required maxlength="24"')+
    field('Почтаи электронӣ','email',contact.email||'','email','required maxlength="254"')+'<button class="btn" type="submit">Нигоҳ доштан</button></form></section>';
}
function settingsPage() {
  return head('Settings') + '<section class="card detail"><form id="settings-form"><label class="field"><span>' + esc(t('Language')) + '</span><select name="language">' +
    [['en','English'],['tg','Тоҷикӣ'],['ru','Русский']].map(([v,l]) => '<option value="' + v + '" ' + (lang === v ? 'selected' : '') + '>' + l + '</option>').join('') +
    '</select></label><label class="field"><span>' + esc(t('Theme')) + '</span><select name="theme">' + ['light','dark'].map(v => '<option value="' + v + '" ' + (theme === v ? 'selected' : '') + '>' + esc(t(v === 'light' ? 'Light' : 'Dark')) + '</option>').join('') + '</select></label>' + submit() + '</form></section>';
}
function render() {
  if (!db || !joined) return;
  applyPrefs();
  const pages = {issues:issuesPage, feed:feedPage, home, welcome:welcomePage, classes:classesPage, class:classPage, practice:() => lessonList('practice'), saved:() => lessonList('saved'), search:() => lessonList('search'), lesson:lessonPage, groups:groupsPage, group:groupPage, studio:studioPage, admin:adminPage, notifications:notificationsPage, profile:profilePage, settings:settingsPage};
  const announcement=design.current().announcement;
  const banner=announcement?'<div class="site-announcement" role="status">'+esc(announcement)+'</div>':'';
  document.getElementById('app').innerHTML = '<div class="shell">' + nav() + '<main class="main">' + topbar() + '<div class="content">' + banner + (pages[page] || home)() +
    '<footer class="site-footer"><span>' + esc(design.current().name) + ' · ' + esc(t('Local demo')) + '</span><span><b>Abduroziq Haydarov</b> · Co-founder</span></footer></div></main>' + mobileNav() + '</div>';
}
function go(p, id = '') {
  const hash = '#' + p + (id ? '/' + encodeURIComponent(id) : '');
  if (location.hash === hash) { page = p; itemId = id; render(); window.scrollTo(0,0); }
  else location.hash = hash;
}
function route() {
  const parts = location.hash.slice(1).split('/');
  page = parts[0] || design.current().landing; itemId = decodeURIComponent(parts[1] || '');
  const module=({lesson:'practice',class:'classes',group:'groups',saved:'practice',studio:'classes'}[page]||page);
  if (module in design.current().modules && !design.current().modules[module]) {
    page='home'; itemId=''; history.replaceState(null,'','#home');
  }
  chosenAnswer = null; lastResult = null; closeModal(); render(); window.scrollTo(0,0);
}
function closeModal() { modal = ''; document.getElementById('modal-root').innerHTML = ''; }
function showModal(title, content, wide = false) {
  modal=title;
  document.getElementById('modal-root').innerHTML = '<div class="overlay" data-action="overlay"><section class="modal ' + (wide ? 'wide' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(t(title)) + '">' +
    '<div class="modal-head"><h2>' + esc(t(title)) + '</h2><button class="iconbtn" type="button" data-action="close" aria-label="' + esc(t('Close')) + '">' + ico('close') + '</button></div>' + content + '</section></div>';
  const first = document.querySelector('.modal input, .modal textarea, .modal select, .modal button'); if (first) first.focus();
}
function lessonEditor(id = '') {
  if (!db.classes.some(c => c.teacher === personId || person().role === 'admin')) {
    showModal('Create class', '<p class="muted">Create a class before publishing a lesson.</p><div class="actions">' + button('Create class','new-class','plus') + '</div>'); return;
  }
  editId = id; const l = lessonOf(id) || {};
  showModal(id ? 'Edit' : 'Create lesson', '<form id="lesson-form">' + selectClass(l.classId) +
    '<div class="form-grid"><label class="field"><span>' + esc(t('Content type')) + '</span><select name="type">' + ['Lesson','Practice','Homework','Announcement'].map(x => '<option value="' + x + '" ' + ((l.type || 'Lesson') === x ? 'selected' : '') + '>' + esc(t(x)) + '</option>').join('') + '</select></label>' +
    field('Due date','due',l.due || '','date') + '</div>' +
    field('Title','title',l.title || '', 'text','required maxlength="100"') + area('Explanation','body',l.body || '') +
    '<fieldset id="question-fields" ' + (l.type === 'Announcement' ? 'hidden disabled' : '') + ' style="border:0;padding:0;margin:0">' +
    field('Question','question',l.question || '', 'text','required maxlength="300"') +
    '<div class="form-grid">' + [0,1,2].map(i => field(t('Answers') + ' ' + (i+1),'option' + i, l.options?.[i] || '', 'text','required maxlength="180"')).join('') +
    '<label class="field"><span>' + esc(t('Correct answer')) + '</span><select name="answer">' + [0,1,2].map(i => '<option value="' + i + '" ' + (l.answer === i ? 'selected' : '') + '>' + (i+1) + '</option>').join('') + '</select></label></div></fieldset>' +
    field('Minutes to read','minutes',l.minutes || 8,'number','min="1" max="60" required') +
    field('Explanation','explanation',l.explanation || '', 'text','maxlength="500"') +
    '<div class="actions">' + submit('Publish','publish') + submit('Save draft','draft') + '</div></form>', true);
}
function profilesModal() {
  showModal('Choose a demo profile', '<p class="muted" style="margin-bottom:10px">' + esc(t('This is a local demonstration.')) + '</p>' +
    db.people.map(p => '<button type="button" class="profile-choice ' + (p.id === personId ? 'current' : '') + '" data-action="switch" data-id="' + esc(p.id) + '">' + avatar(p) +
      '<span class="person-meta"><b>' + esc(p.name) + '</b><small>' + esc(roleLabel(p.role)) + '</small></span>' + (p.id === personId ? ico('check') : '') + '</button>').join('') +
    '<div class="actions">' + button('Profile','nav','user','outline','data-page="profile"') + button('Settings','nav','settings','outline','data-page="settings"') +
    (person().role === 'teacher' ? button('Teacher studio','nav','edit','outline','data-page="studio"') : person().role === 'admin' ? button('School admin','nav','edit','outline','data-page="admin"') : button('Saved lessons','nav','bookmark','outline','data-page="saved"')) + '</div>');
}
function simpleModal(title, formId, fields, label) {
  showModal(title, '<form id="' + formId + '">' + fields + '<div class="actions">' + submit(label) + button('Cancel','close',null,'outline') + '</div></form>');
}
function selectGroupClass() {
  if (!db.classes.some(c => c.teacher === personId || person().role === 'admin')) {
    simpleModal('Create class','class-form',field('Class name','name','','text','required maxlength="80"') + field('Subject','subject','','text','required maxlength="60"'),'Create class'); return;
  }
  simpleModal('Create group','group-form',selectClass() + field('Group name','name','','text','required maxlength="80"') + area('Learning goal','goal','',300),'Create group');
}
function wordModal() {
  const w = db.word;
  simpleModal('Update word','word-form',field('Word','word',w.word,'text','required maxlength="80"') +
    field('Pronunciation','pronunciation',w.pronunciation,'text','maxlength="80"') + area('Definition','definition',w.definition,400) +
    area('Example','example',w.example,400),'Save changes');
}
function imageData(file) {
  return new Promise((resolve,reject) => {
    if (!file || !file.size) { resolve(''); return; }
    if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) { reject(Error('Choose a PNG, JPEG or WebP image under 10 MB.')); return; }
    const url = URL.createObjectURL(file), image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas'); canvas.width = canvas.height = 256;
      const context = canvas.getContext('2d'), size = Math.min(image.width,image.height);
      context.drawImage(image,(image.width-size)/2,(image.height-size)/2,size,size,0,0,256,256);
      URL.revokeObjectURL(url); resolve(canvas.toDataURL('image/jpeg',.85));
    };
    image.onerror = () => { URL.revokeObjectURL(url); reject(Error('Could not open image.')); };
    image.src = url;
  });
}
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-action]');
  if (!el) { if (e.target.closest('.searchbox')) document.getElementById('search-input')?.focus(); return; }
  const action = el.dataset.action, id = el.dataset.id || '';
  if (action === 'overlay') { if (e.target === el) closeModal(); return; }
  try {
    if (action === 'mobile-menu') return mobileMenu();
    if (action === 'install-app') {
      closeModal();
      const result=await requestInstall();
      if(result==='installed') return tell('Барнома аллакай насб шудааст.');
      if(result==='instructions') return showModal('Насби барнома','<p>Дар Android менюи браузерро кушоед ва «Install app» ё «Add to Home screen»-ро интихоб кунед.</p><p>Дар iPhone дар Safari «Share» ва баъд «Add to Home Screen»-ро пахш кунед.</p><p class="muted">Барои насб пайванди HTTPS ё нусхаи маҳаллӣ лозим аст.</p>');
      return;
    }
    if (action === 'open-design') { location.href='/studio.html'; return; }
    if (action === 'issue-filter') { issueFilter=id; render(); return; }
    if (action === 'issue-compose') { issueComposer=!issueComposer; render(); if(issueComposer) document.querySelector('#issue-form input[name="title"]')?.focus(); return; }
    if (action === 'issue-discuss') { if(issueExpanded.has(id)) issueExpanded.delete(id); else issueExpanded.add(id); render(); return; }
    if (action === 'issue-vote') { await act('issueVote',{issueId:id}); render(); return; }
    if (action === 'feed-filter') { feedFilter=id; render(); return; }
    if (action === 'feed-like' || action === 'feed-save') { await act(action==='feed-like'?'feedLike':'feedSave',{postId:id}); render(); return; }
    if (action === 'feed-comments') { if(openComments.has(id)) openComments.delete(id); else openComments.add(id); render(); return; }
    if (action === 'close') return closeModal();
    if (action === 'nav') { closeModal(); return go(el.dataset.page); }
    if (action === 'back') { if (history.length > 1) history.back(); else go('home'); return; }
    if (['lesson','class','group'].includes(action)) return go(action,id);
    if (action === 'profiles') return go('profile');
    if (action === 'switch') { personId = id; localStorage.setItem('tp-person',id); closeModal(); go(person().role === 'teacher' ? 'studio' : person().role === 'admin' ? 'admin' : 'home'); render(); return; }
    if (action === 'save') { await act('saveLesson',{lessonId:id}); render(); tell('Saved.'); return; }
    if (action === 'new-lesson') return lessonEditor();
    if (action === 'edit-lesson') return lessonEditor(id);
    if (action === 'new-class') return simpleModal('Create class','class-form',field('Class name','name','','text','required maxlength="80"') + field('Subject','subject','','text','required maxlength="60"'),'Create class');
    if (action === 'new-group') return selectGroupClass();
    if (action === 'join') return simpleModal('Join class','join-form',field('Class code','code','','text','required maxlength="30"'),'Join class');
    if (action === 'word') return wordModal();
    if (action === 'reply') return simpleModal('Reply','reply-form','<input type="hidden" name="postId" value="' + esc(id) + '">' + area('Write a message…','text','',1200),'Send reply');
    if (action === 'report') return simpleModal('Report','report-form','<input type="hidden" name="postId" value="' + esc(id) + '">' + area('Report reason','reason','',500),'Send report');
    if (action === 'feedback') return simpleModal('Reply','feedback-form','<input type="hidden" name="attemptId" value="' + esc(id) + '">' + area('Write a message…','text','',700),'Send reply');
    if (action === 'hide') { await act('hidePost',{groupId:itemId,postId:id}); render(); tell('Saved.'); return; }
    if (action === 'read') { await act('readNotifications'); render(); return; }
    if (action === 'review-report') { await act('reviewReport',{reportId:id}); render(); return; }
    if (action === 'delete-lesson') {
      return showModal('Delete', '<p>' + esc(lessonOf(id)?.title) + '</p><div class="actions">' + button('Delete','confirm-delete','close','','data-id="' + esc(id) + '"') + button('Cancel','close',null,'outline') + '</div>');
    }
    if (action === 'confirm-delete') { await act('deleteLesson',{lessonId:id}); closeModal(); render(); tell('Saved.'); return; }
  } catch (error) { tell(error.message); }
});
document.addEventListener('submit', async e => {
  const form = e.target; if (!(form instanceof HTMLFormElement)) return;
  e.preventDefault(); const data = Object.fromEntries(new FormData(form));
  const submitter = e.submitter; if (submitter) submitter.disabled = true;
  try {
    if (form.id === 'join-demo-form') { await joinCommunity(data); return; }
    if (form.id === 'contact-form') {
      if(!validPhone(data.phone)) throw Error('Рақами телефонро санҷед.');
      localStorage.setItem('tp-contact-'+personId,JSON.stringify({phone:data.phone,email:data.email}));
      const saved=readRemembered(localStorage);
      if(saved) rememberForm(localStorage,{...saved,phone:data.phone,email:data.email});
      tell('Saved.'); return;
    }
    if (form.id === 'issue-form') { await act('issueCreate',data); issueComposer=false; issueDraft={}; issueFilter='all'; issueQuery=''; issueSort='new'; render(); tell(t('Issue published')); return; }
    if (form.classList.contains('issue-comment-form')) { await act('issueComment',data); issueCommentsDraft.delete(data.issueId); render(); return; }
    if (form.id === 'feed-form') { await act('feedPublish',data); feedDrafts.delete(personId); feedFilter='all'; render(); tell('Post published.'); return; }
    if (form.classList.contains('feed-comment-form')) { await act('feedComment',data); feedDrafts.delete(personId+':'+data.postId); render(); return; }
    if (form.id === 'search-form') { query = String(data.query || '').trim(); go('search'); return; }
    if (form.id === 'attempt-form') {
      chosenAnswer = Number(data.answer); await act('attempt',{lessonId:itemId,answer:chosenAnswer});
      lastResult = db.attempts[0].correct; render(); tell('Answer saved.'); return;
    }
    if (form.id === 'lesson-form') {
      const payload = {...data,options:[data.option0,data.option1,data.option2],editId};
      await act(submitter?.value === 'draft' ? 'saveDraft' : 'publishLesson',payload);
    } else if (form.id === 'class-form') await act('createClass',data);
    else if (form.id === 'group-form') await act('createGroup',data);
    else if (form.id === 'join-form') await act('joinClass',data);
    else if (form.id === 'word-form') await act('word',data);
    else if (form.id === 'post-form') await act('post',{...data,groupId:itemId});
    else if (form.id === 'reply-form') await act('reply',{...data,groupId:itemId});
    else if (form.id === 'report-form') await act('report',{...data,groupId:itemId});
    else if (form.id === 'feedback-form') await act('feedback',data);
    else if (form.id === 'profile-form') {
      await act('profile',{...data,avatar:await imageData(form.elements.avatar.files[0])});
      const saved=readRemembered(localStorage);
      const parts=String(data.name||'').trim().split(/\s+/);
      if(saved && parts.length>1) rememberForm(localStorage,{...saved,firstName:parts.shift(),lastName:parts.join(' ')});
    }
    else if (form.id === 'settings-form') await act('preferences',data);
    else return;
    closeModal(); render(); tell(form.id === 'settings-form' ? 'Settings saved.' : 'Saved.');
    if (form.id === 'class-form' && page === 'home') go('classes');
  } catch (error) { tell(error.message); }
  finally { if (submitter) submitter.disabled = false; }
});
document.addEventListener('change', async e => {
  if (e.target.matches('#issue-sort')) { issueSort=e.target.value; render(); return; }
  if (e.target.matches('.issue-status')) {
    try { await act('issueStatus',{issueId:e.target.dataset.id,status:e.target.value}); render(); } catch(error) { tell(error.message); }
    return;
  }
  if (e.target.matches('#lesson-form select[name="type"]')) {
    const fields = document.getElementById('question-fields');
    fields.hidden = fields.disabled = e.target.value === 'Announcement';
  }
  if (e.target.id === 'language') {
    try { await act('preferences',{language:e.target.value,theme}); render(); } catch (error) { tell(error.message); }
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
  if (e.key === '/' && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)) {
    e.preventDefault(); document.getElementById('search-input')?.focus();
  }
});
window.addEventListener('hashchange',route);
async function refreshWorkspace() {
  if (!db || !joined || document.hidden || modal || ['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)) return;
  try {
    const response = await fetch('/api/state'); if (!response.ok) return;
    const latest = await response.json();
    if (JSON.stringify(latest) !== JSON.stringify(db)) { db = latest; render(); }
  } catch { /* Keep the current view until the local server is available again. */ }
}
window.addEventListener('focus',refreshWorkspace);
setInterval(refreshWorkspace,15000);
async function start() {
  try {
    const r = await fetch('/api/state'); if (!r.ok) throw Error('Could not open workspace.');
    db = await r.json();
    const stored=localStorage.getItem('tp-community-person');
    const existing=db.people.find(p => p.id === stored);
    if (!existing) {
      const saved=readRemembered(localStorage);
      if(saved) {
        try { await joinCommunity(saved); return; } catch { /* Show the saved form if the workspace is unavailable. */ }
      }
      showJoin(); return;
    }
    personId=stored;
    if(!readRemembered(localStorage)) {
      const parts=String(existing.name||'').trim().split(/\s+/);
      if(parts.length>1) rememberForm(localStorage,{firstName:parts.shift(),lastName:parts.join(' '),role:existing.role,...readContact()});
    }
    joined=true; route();
  } catch (error) {
    document.getElementById('app').innerHTML = '<main class="boot-error"><section class="card"><div class="join-logo">'+logo+'<b>ThePractice</b></div><h1>Саҳифа кушода нашуд</h1><p>Пайвасти интернетро санҷед ва дубора кӯшиш кунед.</p><button type="button" class="btn" id="retry-start">Дубора кӯшиш кардан</button></section></main>';
    document.getElementById('retry-start').addEventListener('click',()=>location.reload());
  }
}
design.ready.then(start);
let pendingDesign=false;
function showPublishedDesign() {
  if(!pendingDesign || !joined || modal || ['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)) return;
  pendingDesign=false;
  const module=({lesson:'practice',class:'classes',group:'groups',saved:'practice',studio:'classes'}[page]||page);
  if(module in design.current().modules && !design.current().modules[module]) route();
  else render();
}
window.addEventListener('tp-design-change',()=>{ pendingDesign=true; showPublishedDesign(); });
document.addEventListener('focusout',()=>setTimeout(showPublishedDesign,0));
setInterval(showPublishedDesign,2000);

let feedFilter='all';
const openComments=new Set();
const feedDrafts=new Map();
document.addEventListener('input',e=>{
  const form=e.target.closest('form');
  if(!form || e.target.name!=='text') return;
  if(form.id==='feed-form') feedDrafts.set(personId,e.target.value);
  if(form.classList.contains('feed-comment-form')) feedDrafts.set(personId+':'+form.elements.postId.value,e.target.value);
});
Object.assign(translations.tg, {'Community feed':'Ҷараёни ҷомеа','Community':'Ҷомеа','Learning community':'Ҷомеаи омӯзишӣ','Share an update…':'Чӣ хабар ё савол дорӣ?','Publish post':'Нашр кардан','All posts':'Ҳамаи паёмҳо','My posts':'Паёмҳои ман','Saved posts':'Паёмҳои захирашуда','Like':'Писанд','Comments':'Шарҳҳо','Save':'Захира','Write a comment…':'Шарҳ нависед…','Send':'Фиристодан','No posts yet.':'Ҳоло паём нест.','Post published.':'Паём нашр шуд.','Your learning hub':'Фазои омӯзишии шумо','Explore lessons, classes and study groups.':'Дарсҳо, синфҳо ва гурӯҳҳоро бинед.','Open workspace':'Кушодани фазои омӯзишӣ'});
Object.assign(translations.ru, {'Community feed':'Лента сообщества','Community':'Сообщество','Learning community':'Учебное сообщество','Share an update…':'Поделитесь новостью…','Publish post':'Опубликовать','All posts':'Все записи','My posts':'Мои записи','Saved posts':'Сохранённые записи','Like':'Нравится','Comments':'Комментарии','Save':'Сохранить','Write a comment…':'Напишите комментарий…','Send':'Отправить','No posts yet.':'Записей пока нет.','Post published.':'Запись опубликована.'});
function feedPage() {
  const all=db.feed || [], me=person();
  const posts=all.filter(p=>feedFilter==='all' || (feedFilter==='mine' && p.author===personId) || (feedFilter==='saved' && p.savedBy.includes(personId)));
  const tabs=[['all','All posts'],['mine','My posts'],['saved','Saved posts']].map(([id,label])=>'<button type="button" data-action="feed-filter" data-id="'+id+'" class="feed-tab '+(feedFilter===id?'selected':'')+'">'+esc(t(label))+'</button>').join('');
  return '<div class="feed-heading issue-heading"><img class="heading-art" src="/hero-art.svg" alt=""><div class="heading-copy"><div class="eyebrow">'+esc(design.current().name)+' · '+esc(t('Community'))+'</div><h1>'+esc(t('Learning community'))+'</h1><p class="subtitle">'+esc(t('Your learning hub'))+'</p></div></div>'+
    '<div class="feed-layout"><div class="feed-stream"><section class="card feed-compose"><div class="feed-person">'+avatar(me)+'<div><b>'+esc(me.name)+'</b><small>'+esc(roleLabel(me.role))+'</small></div></div>'+
    '<form id="feed-form"><textarea name="text" required maxlength="2000" aria-label="'+esc(t('Share an update…'))+'" placeholder="'+esc(t('Share an update…'))+'">'+esc(feedDrafts.get(personId)||'')+'</textarea><div class="compose-foot"><span>✦ ThePractice</span><button class="btn" type="submit">'+ico('plus')+esc(t('Publish post'))+'</button></div></form></section>'+
    '<div class="feed-tabs">'+tabs+'</div>'+(posts.length?posts.map(feedCard).join(''):'<div class="card empty">'+esc(t('No posts yet.'))+'</div>')+
    '</div><aside class="feed-aside"><section class="card panel feed-shortcuts"><div class="panel-title"><span class="panel-icon">'+ico('book')+'</span>'+esc(t('Your learning hub'))+'</div><p class="muted">'+esc(t('Explore lessons, classes and study groups.'))+'</p><div class="feed-links">'+[['home','Home','home'],['practice','Practice','target'],['groups','Study groups','users']].map(([id,label,icon])=>'<button type="button" data-action="nav" data-page="'+id+'">'+ico(icon)+esc(t(label))+ico('chevron')+'</button>').join('')+'</div></section></aside></div>';
}
function feedCard(p) {
  const author=db.people.find(x=>x.id===p.author) || {name:'ThePractice',initials:'TP'};
  const liked=p.likes.includes(personId), kept=p.savedBy.includes(personId), id=esc(p.id);
  return '<article class="card feed-card"><div class="feed-person">'+avatar(author)+'<div><b>'+esc(author.name)+'</b><small>'+esc(dateText(p.date))+' · ThePractice</small></div></div>'+
    '<p class="feed-text">'+esc(p.text)+'</p><div class="feed-actions">'+
    '<button type="button" data-action="feed-like" data-id="'+id+'" aria-pressed="'+liked+'" class="'+(liked?'selected':'')+'">♥ '+esc(t('Like'))+' · '+p.likes.length+'</button>'+
    '<button type="button" data-action="feed-comments" data-id="'+id+'">'+ico('message')+esc(t('Comments'))+' · '+p.comments.length+'</button>'+
    '<button type="button" data-action="feed-save" data-id="'+id+'" aria-pressed="'+kept+'" class="'+(kept?'selected':'')+'">'+ico('bookmark')+esc(t('Save'))+'</button></div>'+
    (openComments.has(p.id)?'<div class="feed-comments">'+p.comments.map(c=>'<div class="feed-comment"><b>'+esc(nameOf(c.author))+'</b><p>'+esc(c.text)+'</p></div>').join('')+
    '<form class="feed-comment-form"><input type="hidden" name="postId" value="'+id+'"><input name="text" required maxlength="1200" value="'+esc(feedDrafts.get(personId+':'+p.id)||'')+'" placeholder="'+esc(t('Write a comment…'))+'" aria-label="'+esc(t('Write a comment…'))+'"><button class="btn" type="submit">'+esc(t('Send'))+'</button></form></div>':'')+'</article>';
}

let issueFilter='all', issueComposer=false, issueDraft={}, issueSort='new', issueQuery='';
const issueExpanded=new Set(), issueCommentsDraft=new Map();
Object.assign(translations.tg,{
  'Design studio':'Муҳаррири сайт',
  'Issue board':'Тахтаи масъалаҳо','Community feed':'Ҷараёни ҷомеа','Community issues':'Масъалаҳои ҷомеа',
  'Discuss and solve problems together.':'Масъалаҳоро якҷоя муҳокима ва ҳал кунед.',
  'New issue':'Масъалаи нав','Issue title':'Унвони масъала','Describe the issue':'Масъаларо шарҳ диҳед',
  'Category':'Гурӯҳбандӣ','Study':'Омӯзиш','Groups':'Гурӯҳҳо','Projects':'Лоиҳаҳо','Other':'Дигар',
  'All':'Ҳама','Open':'Кушода','In progress':'Дар баррасӣ','Resolved':'Ҳал шуд',
  'Publish issue':'Нашри масъала','Issue published':'Масъала нашр шуд','Discuss':'Муҳокима',
  'Support':'Дастгирӣ','Write a comment…':'Шарҳ нависед…','Send':'Фиристодан',
  'No issues here yet.':'Ҳоло масъала нест.','Status':'Ҳолат','Newest first':'Аввал навтарин','Most supported':'Бештарин дастгирӣ','Search issues':'Ҷустуҷӯи масъалаҳо',
  'Local demo':'Намоиши муштарак','Demo workspace':'Фазои намоишӣ','This is a local demonstration.':'Танҳо барои муҳокимаи маълумоти ғайримахфӣ.'
});
Object.assign(translations.ru,{
  'Design studio':'Редактор сайта',
  'Issue board':'Доска вопросов','Community feed':'Лента сообщества','Community issues':'Вопросы сообщества',
  'Discuss and solve problems together.':'Обсуждайте и решайте вопросы вместе.',
  'New issue':'Новый вопрос','Issue title':'Название вопроса','Describe the issue':'Опишите вопрос',
  'Category':'Категория','Study':'Учёба','Groups':'Группы','Projects':'Проекты','Other':'Другое',
  'All':'Все','Open':'Открыт','In progress':'В работе','Resolved':'Решён',
  'Publish issue':'Опубликовать вопрос','Issue published':'Вопрос опубликован','Discuss':'Обсудить',
  'Support':'Поддержать','Write a comment…':'Напишите комментарий…','Send':'Отправить','Newest first':'Сначала новые','Most supported':'Больше поддержки','Search issues':'Поиск вопросов',
  'No issues here yet.':'Вопросов пока нет.','Status':'Статус','Local demo':'Совместная демонстрация'
});
const statusLabel=s=>({open:'Open',progress:'In progress',resolved:'Resolved'}[s]||'Open');
const categoryLabel=s=>({study:'Study',groups:'Groups',projects:'Projects',other:'Other'}[s]||'Other');
function issuesPage() {
  const list=(db.issues||[]).filter(i=>issueFilter==='all'||i.status===issueFilter);
  if(issueSort==='votes') list.sort((a,b)=>b.votes.length-a.votes.length);
  const tabs=[['all','All'],['open','Open'],['progress','In progress'],['resolved','Resolved']].map(([id,label])=>
    '<button type="button" class="feed-tab '+(issueFilter===id?'selected':'')+'" data-action="issue-filter" data-id="'+id+'">'+esc(t(label))+'</button>').join('');
  const form=issueComposer?'<section class="card issue-composer"><form id="issue-form">'+
    '<label class="field">'+esc(t('Issue title'))+'<input name="title" required maxlength="120" value="'+esc(issueDraft.title||'')+'"></label>'+
    '<label class="field">'+esc(t('Describe the issue'))+'<textarea name="body" required maxlength="3000">'+esc(issueDraft.body||'')+'</textarea></label>'+
    '<label class="field">'+esc(t('Category'))+'<select name="category">'+['study','groups','projects','other'].map(v=>'<option value="'+v+'" '+(issueDraft.category===v?'selected':'')+'>'+esc(t(categoryLabel(v)))+'</option>').join('')+'</select></label>'+
    '<button class="btn" type="submit">'+ico('plus')+esc(t('Publish issue'))+'</button></form></section>':'';
  return '<div class="feed-heading issue-heading"><img class="heading-art" src="/hero-art.svg" alt=""><div class="heading-copy"><div class="eyebrow">'+esc(design.current().name)+'</div><h1>'+esc(design.current().headline||t('Community issues'))+'</h1><p class="subtitle">'+esc(design.current().subtitle||t('Discuss and solve problems together.'))+'</p></div></div>'+
    '<div class="issue-toolbar"><div class="feed-tabs">'+tabs+'</div>'+button('New issue','issue-compose','plus')+'</div>'+
    '<div class="issue-tools"><input id="issue-search" type="search" value="'+esc(issueQuery)+'" placeholder="'+esc(t('Search issues'))+'" aria-label="'+esc(t('Search issues'))+'"><select id="issue-sort" aria-label="'+esc(t('Status'))+'">'+[['new','Newest first'],['votes','Most supported']].map(([v,l])=>'<option value="'+v+'" '+(issueSort===v?'selected':'')+'>'+esc(t(l))+'</option>').join('')+'</select></div>'+form+
    '<div class="issue-list">'+(list.length?list.map(issueCard).join(''):'<div class="card empty issue-empty"><span class="empty-illustration" aria-hidden="true">'+ico('flag')+'</span><h2>'+esc(t('No issues here yet.'))+'</h2><p>'+esc(t('Discuss and solve problems together.'))+'</p></div>')+'</div>';
}
function issueCard(i) {
  const id=esc(i.id), expanded=issueExpanded.has(i.id), voted=i.votes.includes(personId);
  const search=(i.title+' '+i.body+' '+nameOf(i.author)).toLowerCase();
  const status=i.author===personId?'<select class="issue-status" data-id="'+id+'" aria-label="'+esc(t('Status'))+'">'+['open','progress','resolved'].map(s=>'<option value="'+s+'" '+(i.status===s?'selected':'')+'>'+esc(t(statusLabel(s)))+'</option>').join('')+'</select>':
    '<span class="issue-state '+esc(i.status)+'">'+esc(t(statusLabel(i.status)))+'</span>';
  return '<article class="card issue-card" data-search="'+esc(search)+'" '+(search.includes(issueQuery.toLowerCase())?'':'hidden')+'><div class="issue-meta"><span class="issue-category">'+esc(t(categoryLabel(i.category)))+'</span>'+status+'</div>'+
    '<h2>'+esc(i.title)+'</h2><p class="issue-body">'+esc(i.body)+'</p><div class="issue-author">'+esc(nameOf(i.author))+' · '+esc(dateText(i.date))+'</div>'+
    '<div class="feed-actions"><button type="button" class="'+(voted?'selected':'')+'" aria-pressed="'+voted+'" data-action="issue-vote" data-id="'+id+'">↑ '+esc(t('Support'))+' · '+i.votes.length+'</button>'+
    '<button type="button" data-action="issue-discuss" data-id="'+id+'">'+ico('message')+esc(t('Discuss'))+' · '+i.comments.length+'</button></div>'+
    (expanded?'<div class="feed-comments">'+i.comments.map(c=>'<div class="feed-comment"><b>'+esc(nameOf(c.author))+'</b><p>'+esc(c.text)+'</p></div>').join('')+
    '<form class="issue-comment-form"><input type="hidden" name="issueId" value="'+id+'"><input name="text" required maxlength="1200" value="'+esc(issueCommentsDraft.get(i.id)||'')+'" placeholder="'+esc(t('Write a comment…'))+'" aria-label="'+esc(t('Write a comment…'))+'"><button class="btn" type="submit">'+esc(t('Send'))+'</button></form></div>':'')+'</article>';
}
document.addEventListener('input',e=>{
  if(e.target.id==='issue-search') {
    issueQuery=e.target.value;
    document.querySelectorAll('.issue-card').forEach(card=>{card.hidden=!(card.dataset.search||'').includes(issueQuery.toLowerCase());});
  }
  const form=e.target.closest('form');
  if(form?.id==='issue-form') issueDraft=Object.fromEntries(new FormData(form));
  if(form?.classList.contains('issue-comment-form') && e.target.name==='text') issueCommentsDraft.set(form.elements.issueId.value,e.target.value);
});
function showJoin() {
  document.documentElement.lang='tg';
  document.getElementById('app').innerHTML='<main class="join-screen"><aside class="join-art-panel"><div class="join-art-brand">'+logo+'<b>'+esc(design.current().name)+'</b></div><img src="/hero-art.svg" alt=""><div class="join-art-caption"><h2>Ҷомеаи омӯзишӣ</h2><p>Дарсҳо, масъалаҳо ва гуфтугӯҳо дар як ҷой.</p></div></aside><section class="card join-card"><div class="join-logo">'+logo+'<b>'+esc(design.current().name)+'</b></div>'+
    '<div class="eyebrow">Ҷомеаи омӯзишӣ</div><h1>Сохтани профил</h1><p>Барои намоиш маълумоти сохта ворид кунед. Ному насаб дар ҷомеа намоён мешавад. Телефон ва почта танҳо дар ҳамин браузер мемонанд.</p>'+
    '<form id="join-demo-form"><label class="field">Ном<input name="firstName" required maxlength="40" autocomplete="given-name"></label>'+
    '<label class="field">Насаб<input name="lastName" required maxlength="40" autocomplete="family-name"></label>'+
    '<label class="field">Рақами телефон<input name="phone" type="tel" required maxlength="24" autocomplete="tel"></label>'+
    '<label class="field">Gmail ё почтаи электронӣ<input name="email" type="email" required maxlength="254" autocomplete="email"></label>'+
    '<label class="field">Нақши намунавӣ<select name="role"><option value="student">Хонанда</option><option value="teacher">Омӯзгор</option></select></label>'+
    '<button class="btn" type="submit">Сохтани профил '+ico('arrow')+'</button></form><div class="actions"><button type="button" class="btn outline" data-action="install-app">Насби барнома</button></div><small>Ин профили намоишӣ аст.</small><footer class="site-footer"><span><b>Abduroziq Haydarov</b> · Co-founder</span></footer></section></main>';
  const saved=readRemembered(localStorage);
  if(saved) {
    const form=document.getElementById('join-demo-form');
    for(const key of ['firstName','lastName','phone','email','role']) form.elements[key].value=saved[key];
  }
}
function validPhone(value) { const n=String(value||'').replace(/\D/g,'').length; return n>=7 && n<=15; }
function readContact() {
  try { return JSON.parse(localStorage.getItem('tp-contact-'+personId)||'{}'); } catch { return {}; }
}
async function joinCommunity(data) {
  if(!String(data.firstName||'').trim() || !String(data.lastName||'').trim()) throw Error('Ном ва насабро нависед.');
  if(!validPhone(data.phone)) throw Error('Рақами телефонро санҷед.');
  const name=(String(data.firstName||'').trim()+' '+String(data.lastName||'').trim()).trim();
  const response=await fetch('/api/join-demo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,role:data.role})});
  const result=await response.json();
  if(!response.ok) throw Error(result.error||'Дохил шудан нашуд.');
  db=result.state; personId=result.personId; localStorage.setItem('tp-community-person',personId);
  localStorage.setItem('tp-contact-'+personId,JSON.stringify({phone:data.phone,email:data.email}));
  rememberForm(localStorage,{firstName:data.firstName,lastName:data.lastName,phone:data.phone,email:data.email,role:data.role});
  joined=true; location.hash='#'+design.current().landing; route();
}
