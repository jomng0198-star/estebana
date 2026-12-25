/* محرك منصات المرحلة الابتدائية (لغتي / العلوم / الرياضيات)
   كل تطبيق يعرّف window.SUBJECT (المحتوى) و window.APP (الإعدادات) ثم يحمّل هذا الملف. */
(function () {
'use strict';
const S = window.SUBJECT, A = window.APP || {};
const GN = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'الأول المتوسط', 'الثاني المتوسط', 'الثالث المتوسط'];
/* الصفوف ٧–٩ = المرحلة المتوسطة (لا يُضاف لها «الابتدائي») */
const STG = g => g > 6 ? '' : ' الابتدائي';
const ROLE = { student: 'طالبة', teacher: 'معلمة', visitor: 'زائرة' };
const ALLG = Object.keys(S.grades).map(Number).sort((a, b) => a - b);
/* تطبيق مستقل لكل صف: ?g=3 يقفل التطبيق على الصف الثالث ببياناته ومعلمته الخاصة */
const LOCK = (() => { const g = +(A.grade || new URLSearchParams(location.search).get('g')); return ALLG.includes(g) ? g : 0; })();
const GRADES = LOCK ? [LOCK] : ALLG;
const SCOPE = S.key + (LOCK ? '-g' + LOCK : '');
const APPNAME = S.name + (LOCK ? ' — الصف ' + ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'][LOCK] : '');
const KEY = 'ibt_' + SCOPE + '_';
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = { get(k, d) { try { const v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
             set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) {} } };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

/* ---------- الحالة ---------- */
let user = ls.get('user', null);
let grade = ls.get('grade', GRADES[0]); if (!S.grades[grade]) grade = GRADES[0];
let page = 'home';
const INNER = { lessons: null, lab: null }; /* عارض داخل المنصة */
let remote = null; // {rows, content}
const gasUrl = () => (ls.get('gas', '') || A.gasUrl || '').trim();

/* ---------- الإعدادات والمحتوى من المعلمة ---------- */
function contentAll() {
  const local = ls.get('content', []); const map = {};
  if (!remote || !remote.content) local.forEach(c => map[c.id] = c);
  else { remote.content.forEach(c => map[c.id] = c); local.forEach(c => { if (!map[c.id] && c.pending) map[c.id] = c; }); }
  const P = SCOPE + ':';
  return Object.values(map).filter(c => !c.deleted && String(c.id).indexOf(P) === 0).map(c => Object.assign({}, c, { id: String(c.id).slice(P.length) }));
}
const contentOf = kind => contentAll().filter(c => c.kind === kind);
function cfg() {
  const c = contentAll().find(x => x.id === 'config');
  return Object.assign({ platform: S.title + (LOCK ? ' — الصف ' + GN[LOCK] : ''), email: '', school: A.school || '', teacher: A.teacher || '', principal: A.principal || '', ticker: A.ticker || [] }, c ? c.data : {});
}
/* الخطة: ١٩ أسبوعاً لكل فصل دراسي (العام ١٤٤٨هـ: الفصل الأول يبدأ ٢٣ أغسطس ٢٠٢٦ وفيه إجازة الخريف) */
const SEMS = { 1: { start: '2026-08-23', breakAfter: 13 }, 2: { start: '2027-01-17',
  /* بداية كل أسبوع (الأحد) في الفصل الثاني ١٤٤٨هـ — بعد استبعاد إجازتي عيد الفطر (٢٦ فبراير–١٣ مارس) وعيد الأضحى (٧–٢٢ مايو) */
  dates: ['2027-01-17','2027-01-24','2027-01-31','2027-02-07','2027-02-14','2027-02-21','2027-03-14','2027-03-21','2027-03-28','2027-04-04','2027-04-11','2027-04-18','2027-04-25','2027-05-02','2027-05-23','2027-05-30','2027-06-06','2027-06-13','2027-06-20'] } };
let sem = +((window.APP || {}).sem) || (Date.now() < Date.parse('2027-01-10') ? 1 : 2);
function buildWeeks(topics) {
  const T = (topics || []).filter(t => !/^مراجعة/.test(t[0]));
  const L = []; T.forEach(t => { L.push([t[0] + ' — شرح الدرس', t[1]]); L.push([t[0] + ' — تطبيق وتمارين', t[1]]); });
  L.splice(Math.round(L.length / 4) * 2, 0, ['مراجعة وتقويم منتصف الفصل', 'قياس التقدم ومعالجة الضعف']);
  const end = [['مراجعة عامة', 'تثبيت مهارات الفصل'], ['الاختبارات النهائية والتقويم الختامي', 'قياس نواتج التعلم']];
  while (L.length + end.length < 19) L.push(['نشاط إثرائي ومشروع', 'تطبيق المهارات في مواقف حياتية']);
  return L.slice(0, 19 - end.length).concat(end);
}
// خطة مخصصة بتواريخ فعلية: S.grades[g].weeks = { 1: [[الدرس، الوصف، 'YYYY-MM-DD'], ...] }
const WK = s => { const G0 = S.grades[grade] || {}; return G0.weeks && G0.weeks[s]; };
const fmtD = x => x.toLocaleDateString('ar-SA-u-nu-arab-ca-gregory', { day: 'numeric', month: 'short' });
function weekDate(s, i) {
  const W = WK(s); if (W && W[i] && W[i][2]) { const d = new Date(W[i][2] + 'T00:00:00'), e = new Date(+d + 4 * 864e5); return fmtD(d) + ' – ' + fmtD(e); }
  const c = SEMS[s]; if (c && c.dates) { if (!c.dates[i]) return ''; const d = new Date(c.dates[i] + 'T00:00:00'), e = new Date(+d + 4 * 864e5); return fmtD(d) + ' – ' + fmtD(e); }
  if (!c || s !== 1) return '';
  const slot = i + (c.breakAfter && i >= c.breakAfter ? 1 : 0);
  const d = new Date(Date.parse(c.start) + slot * 7 * 864e5), e = new Date(+d + 4 * 864e5);
  const f = x => x.toLocaleDateString('ar-SA-u-nu-arab-ca-gregory', { day: 'numeric', month: 'short' });
  return f(d) + ' – ' + f(e);
}
function currentWeek(s) {
  const W = WK(s); if (W && W[0] && W[0][2]) { let r = -1; const now = Date.now(); W.forEach((w, i) => { if (w[2] && Date.parse(w[2] + 'T00:00:00') <= now && now < Date.parse(w[2] + 'T00:00:00') + 7 * 864e5) r = i; }); return r; }
  const c = SEMS[s]; if (c && c.dates) { let r = -1; const now = Date.now(); c.dates.forEach((x, i) => { const a = Date.parse(x + 'T00:00:00'); if (a <= now && now < a + 7 * 864e5) r = i; }); return r; }
  if (s !== 1) return -1; const k = Math.floor((Date.now() - Date.parse(c.start)) / (7 * 864e5));
  if (k < 0) return -1; const i = c.breakAfter && k > c.breakAfter ? k - 1 : k; return i < 19 ? i : -1;
}
function plan(g, s) {
  s = s || sem; const c = contentAll().find(x => x.id === 'plan-' + g + '-' + s);
  if (c && c.data.weeks && c.data.weeks.length) return c.data.weeks;
  const G0 = S.grades[g]; if (G0.weeks && G0.weeks[s]) return G0.weeks[s].map(w => [w[0], w[1]]);
  return buildWeeks(s === 2 ? (G0.plan2 || G0.plan) : G0.plan);
}

/* ---------- الربط مع قوقل ---------- */
function send(d) {
  d = Object.assign({ app: APPNAME, cfgId: SCOPE + ':config', name: user ? user.name : '', role: user ? user.role : '', grade: user ? (user.grade || grade) : grade, at: Date.now(), time: new Date().toLocaleString('ar-SA') }, d);
  const q = ls.get('queue', []);
  const url = gasUrl();
  if (!url) { if (d.col) { q.push(d); ls.set('queue', q.slice(-600)); } return Promise.resolve(false); }
  return fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) })
    .then(r => r.json()).then(j => !!(j && j.ok))
    .catch(() => fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) }).then(() => true).catch(() => false));
}
function localLog(d) { const L = ls.get('log', []); L.push(Object.assign({ at: Date.now(), name: user && user.name, role: user && user.role, grade }, d)); ls.set('log', L.slice(-1500)); }
function track(col, type, detail, score, extra) {
  const d = Object.assign({ col, type, detail: detail || '', score: score == null ? '' : score }, extra || {});
  localLog(d); return send(d);
}
async function loadRemote() {
  const url = gasUrl(); if (!url) return;
  try {
    const key = user && user.role === 'teacher' ? '&key=' + encodeURIComponent(A.teacherCode || '2026') : '';
    const r = await fetch(url + '?t=' + Date.now() + key); const j = await r.json();
    if (j && j.ok) { remote = j; renderTicker(); rights(); if (user && ['home', 'stats', 'teacher', 'homework', 'files', 'stories', 'plan'].includes(page)) render(); }
  } catch (e) {}
}
function allLog() { return remote && remote.rows ? remote.rows.filter(r => r.app === APPNAME || (!LOCK && !r.app)) : ls.get('log', []); }

/* ---------- نقاط وتقدم ---------- */
const pkey = () => 'pts_' + (user ? user.name : '');
const points = () => ls.get(pkey(), 0);
function addPoints(n) { ls.set(pkey(), points() + n); const el = $('#ptsNow'); if (el) el.textContent = ar(points()); }
const progKey = () => 'prog_' + (user ? user.name : '') + '_' + grade;
const prog = () => ls.get(progKey(), {});
function done(step) { const p = prog(); if (!p[step]) { p[step] = 1; ls.set(progKey(), p); } }

/* ---------- صوت وتشجيع ---------- */
let arVoice = null, enVoice = null;
function pickVoice() { const v = speechSynthesis.getVoices(); arVoice = v.find(x => /ar-SA/i.test(x.lang)) || v.find(x => /^ar/i.test(x.lang)) || null; enVoice = v.find(x => /en-(US|GB)/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null; }
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speak(t) { try { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const en = /[a-z]/i.test(t) && !/[\u0600-\u06FF]/.test(t); const u = new SpeechSynthesisUtterance(t); u.lang = en ? 'en-US' : 'ar-SA'; const vv = en ? enVoice : arVoice; if (vv) u.voice = vv; u.rate = .92; u.pitch = 1.15; speechSynthesis.speak(u); } catch (e) {} }
// لا صوت قراءة آلي — بدله مؤثرات تصفيق واحتفال
function say(t) {}
function applause(sec) { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const t0 = actx.currentTime, dur = sec || 1.6, n = Math.round(dur * 38);
  const len = Math.floor(actx.sampleRate * .05), buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
  const master = actx.createGain(); master.gain.setValueAtTime(.0001, t0); master.gain.exponentialRampToValueAtTime(.5, t0 + .12); master.gain.setValueAtTime(.5, t0 + dur * .6); master.gain.exponentialRampToValueAtTime(.0001, t0 + dur); master.connect(actx.destination);
  for (let i = 0; i < n; i++) { const src = actx.createBufferSource(); src.buffer = buf; const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 1800; f.Q.value = .8; const g = actx.createGain(); g.gain.value = .25 + Math.random() * .5; src.connect(f); f.connect(g); g.connect(master); src.start(t0 + Math.random() * dur); }
  [523, 659, 784, 1047].forEach((fr, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'triangle'; o.frequency.value = fr; g.gain.setValueAtTime(.0001, t0 + i * .09); g.gain.exponentialRampToValueAtTime(.09, t0 + i * .09 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + i * .09 + .35); o.connect(g); g.connect(actx.destination); o.start(t0 + i * .09); o.stop(t0 + i * .09 + .4); });
} catch (e) {} }
let actx;
function beep(ok) { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.connect(g); g.connect(actx.destination);
  const t = actx.currentTime; if (ok) { o.frequency.setValueAtTime(523, t); o.frequency.setValueAtTime(659, t + .1); o.frequency.setValueAtTime(784, t + .2); } else { o.type = 'square'; o.frequency.setValueAtTime(200, t); o.frequency.setValueAtTime(150, t + .15); }
  g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .45); o.start(t); o.stop(t + .46); } catch (e) {} }
const PRAISE = ['أحسنتِ!', 'رائع جداً!', 'ممتاز يا بطلة!', 'إجابة ذكية!', 'واصلي التألق!', 'مبدعة!', 'برافو عليك!'];
function cheer(text) {
  text = text || PRAISE[Math.random() * PRAISE.length | 0];
  const c = document.createElement('div'); c.className = 'cheer'; c.innerHTML = '<b>' + esc(text) + ' 🌟</b>'; document.body.appendChild(c); setTimeout(() => c.remove(), 1400);
  confetti(40); applause(1.4);
}
function confetti(n) {
  const cols = ['#ffd84d', '#ff7eb6', '#4ade80', '#60a5fa', '#c084fc', '#fb923c'];
  for (let i = 0; i < n; i++) { const d = document.createElement('i'); d.className = 'conf'; d.style.left = Math.random() * 100 + 'vw'; d.style.background = cols[i % cols.length];
    d.style.animationDuration = (1.6 + Math.random() * 1.8) + 's'; d.style.borderRadius = Math.random() > .5 ? '50%' : '2px'; document.body.appendChild(d); setTimeout(() => d.remove(), 3600); }
}
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }

/* ---------- الخلفية الحيّة ثلاثية الأبعاد ---------- */
function bg3d() {
  const img = $('#bgImg'); img.style.backgroundImage = 'url(' + (A.bg || 'bg.jpg') + ')'; document.body.style.setProperty('--bgimg', 'url(' + (A.bg || 'bg.jpg') + ')');
  let tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - .5); ty = (e.clientY / innerHeight - .5);
    img.style.transform = 'rotateY(' + (tx * 5) + 'deg) rotateX(' + (-ty * 4) + 'deg) translate3d(' + (tx * -22) + 'px,' + (ty * -16) + 'px,0)'; });
  if (!window.THREE) return;
  const cv = $('#fx3d'); const R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(55, 1, .1, 100); cam.position.z = 14;
  sc.add(new THREE.AmbientLight(0xffffff, .75)); const dl = new THREE.DirectionalLight(0xffffff, .8); dl.position.set(3, 5, 6); sc.add(dl);
  const objs = [], cols = S.colors || [0xffd84d, 0xff7eb6, 0x60a5fa, 0x4ade80, 0xc084fc, 0xfb923c];
  const sym = S.symbols || ['★'];
  function textSprite(t, col) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.font = '900 86px Tajawal, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = 10; x.strokeStyle = 'rgba(0,0,0,.25)'; x.strokeText(t, 64, 70); x.fillStyle = '#' + col.toString(16).padStart(6, '0'); x.fillText(t, 64, 70);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: .9 })); sp.scale.set(1.5, 1.5, 1); return sp;
  }
  const geos = [new THREE.BoxGeometry(1, .25, .75), new THREE.OctahedronGeometry(.45), new THREE.TorusGeometry(.35, .13, 10, 24), new THREE.IcosahedronGeometry(.42)];
  for (let i = 0; i < 26; i++) {
    const col = cols[i % cols.length]; let m;
    if (i % 2) m = textSprite(sym[i % sym.length], col);
    else m = new THREE.Mesh(geos[i % geos.length], new THREE.MeshStandardMaterial({ color: col, roughness: .35, metalness: .1, transparent: true, opacity: .85 }));
    m.position.set((Math.random() - .5) * 26, (Math.random() - .5) * 16, (Math.random() - .5) * 8 - 2);
    m.userData = { s: .2 + Math.random() * .5, r: (Math.random() - .5) * .02, p: Math.random() * 6 };
    sc.add(m); objs.push(m);
  }
  function size() { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
  size(); addEventListener('resize', size);
  let t = 0;
  (function loop() { t += .016;
    if (!document.hidden && !$('#game').classList.contains('on')) {
      objs.forEach(o => { o.position.y += o.userData.s * .012; o.position.x += Math.sin(t + o.userData.p) * .004; if (o.isMesh) { o.rotation.x += o.userData.r; o.rotation.y += o.userData.r * 1.3; }
        if (o.position.y > 9) { o.position.y = -9; o.position.x = (Math.random() - .5) * 26; } });
      cam.position.x += (tx * 2 - cam.position.x) * .04; cam.position.y += (-ty * 1.5 - cam.position.y) * .04; cam.lookAt(0, 0, 0);
      R.render(sc, cam);
    }
    requestAnimationFrame(loop); })();
}

/* ---------- الشريط ---------- */
function renderTicker() {
  const c = cfg(); const items = (c.ticker && c.ticker.length ? c.ticker : S.ticker).slice();
  const L = allLog(); const vis = L.filter(r => r.col === 'visits');
  items.push('عدد زيارات المنصة: ' + ar(vis.length));
  const html = items.map(t => '<span>' + esc(t) + '</span>').join('');
  $('#ticker .run').innerHTML = html + html;
}

/* حقوق المعلمة */
function rights() {
  const c = cfg(); const t = c.teacher ? '© جميع الحقوق محفوظة للمعلمة ' + c.teacher + (c.school ? ' — ' + c.school : '') + ' ' + ar(new Date().getFullYear()) : '';
  document.querySelectorAll('.rights').forEach(e => { e.textContent = t; e.style.display = t ? '' : 'none'; });
  document.title = c.platform;
}

/* ---------- الدخول ---------- */
function loginView() {
  $('#lTitle').textContent = 'مرحباً بك في ' + cfg().platform; if (!user) loadRemote().then(() => { $('#lTitle').textContent = 'مرحباً بك في ' + cfg().platform; rights(); });
  $('#lSub').textContent = S.tagline; rights();
  document.querySelectorAll('.logo.sub-ic').forEach(e => e.innerHTML = subIcon());
  let role = 'student';
  const set = r => { role = r; document.querySelectorAll('.roles button').forEach(b => b.classList.toggle('on', b.dataset.r === r));
    $('#lCode').style.display = r === 'teacher' ? '' : 'none'; $('#lGrade').style.display = r === 'student' && GRADES.length > 1 ? '' : 'none'; };
  document.querySelectorAll('.roles button').forEach(b => b.onclick = () => set(b.dataset.r));
  $('#lGrade').innerHTML = GRADES.map(g => '<option value="' + g + '">الصف ' + GN[g] + STG(g) + '</option>').join('');
  set('student');
  $('#lForm').onsubmit = e => {
    e.preventDefault();
    const name = $('#lName').value.trim(); if (name.length < 2) { toast('اكتبي اسمك من فضلك'); return; }
    if (role === 'teacher' && $('#lCode').value.trim() !== String(A.teacherCode || '2026')) { toast('رمز المعلمة غير صحيح'); return; }
    const g = role === 'student' ? +$('#lGrade').value : grade;
    user = { name, role, grade: g }; grade = g; ls.set('user', user); ls.set('grade', grade);
    track('visits', 'دخول', ROLE[role]); enter();
  };
}
function enter() {
  document.body.classList.add('inapp');
  $('#meName').textContent = user.name; $('#meRole').textContent = ROLE[user.role]; $('#meAv').textContent = user.name.trim()[0];
  buildNav(); go('home'); loadRemote(); flushQueue();
  clearInterval(window._rt); window._rt = setInterval(loadRemote, 60000);
}
function flushQueue() { const url = gasUrl(); if (!url) return; const q = ls.get('queue', []); if (!q.length) return; ls.set('queue', []); q.forEach(d => send(d)); }

/* ---------- القائمة ---------- */
const NAV = () => [
  ['home', '🏠', 'الرئيسية'], ['plan', '🗓️', 'الخطة الأسبوعية'], ['prepTop', '📋', 'سجل التحضير'], ['register', '📊', 'سجل المتابعة والدرجات'], ['stories', '🎬', 'شروحات قصصية'], ['lessons', '🖥️', 'عروض الدروس'], ['voice', '🎙️', 'التسجيل الصوتي'],
  ['special', S.special.icon, S.special.title], ['sheets', '📝', 'أوراق عمل تفاعلية'], ['exercises', '🧩', 'تمارين تفاعلية'],
  ['quiz', '❓', 'أسئلة'], ['homework', '📤', 'حل الواجبات'], ['files', '📁', 'الملفات'], ['game', '🎮', 'لعبة ثلاثية الأبعاد'], ['fps', '🎯', 'معركة القواعد 3D'], ['lab', '🔬', 'المختبر 3D'],
  ['cert', '🏅', 'الشهادة'], ['stats', '📊', 'الإحصائيات وقياس الأثر']
].concat([['grades', '💯', 'درجات الواجبات'], ['teacher', '🛠️', 'لوحة المعلمة']]).filter(n => !(n[0] === 'special' && LOCK && S.special.grades && !S.special.grades.includes(LOCK))).filter(n => n[0] !== 'lessons' || (S.grades[grade] && S.grades[grade].lessons2)).filter(n => n[0] !== 'fps' || A.fps).filter(n => n[0] !== 'lab' || A.lab);
function buildNav() {
  $('#navs').innerHTML = NAV().map(n => '<button class="nav" data-p="' + n[0] + '"><i>' + (ic3d(n[0]) ? '<img class="nimg" src="' + ic3d(n[0]) + '" alt="">' : n[1]) + '</i><span class="t">' + n[2] + '</span></button>').join('');
  document.querySelectorAll('#navs .nav').forEach(b => b.onclick = () => go(b.dataset.p));
  $('#brandName').textContent = cfg().platform; $('#brandLogo').innerHTML = subIcon(); rights();
}
const TEACHER_PAGES = ['prep', 'register', 'grades', 'teacher'];
function go(p, keep) {
  if (p === 'prepTop') p = 'prep';
  if (!keep && INNER[p] !== undefined) INNER[p] = null;
  if (p === 'game') { openGame(); return; }
  if (TEACHER_PAGES.includes(p) && user.role !== 'teacher') {
    const m = modal('<div style="text-align:center"><div style="font-size:54px">🔒</div><h3>هذا القسم خاص بالمعلمة</h3><p class="small">' + ({ prep: 'سجل التحضير ١٩ أسبوعاً — طباعة وإرسال للإيميل', grades: 'رصد درجات الواجبات', teacher: 'إعدادات المنصة' })[p] + '</p><br><input class="fld" id="tc" type="password" placeholder="رمز المعلمة" style="max-width:260px;text-align:center"><br><button class="btn y" id="tcGo">دخول المعلمة</button></div>');
    m.el.querySelector('#tcGo').onclick = () => { if (m.el.querySelector('#tc').value.trim() !== String(A.teacherCode || '2026')) return toast('رمز المعلمة غير صحيح');
      user = { name: user.role === 'teacher' ? user.name : 'المعلمة', role: 'teacher', grade }; ls.set('user', user); m.close(); track('visits', 'دخول', 'معلمة'); enter(); go(p); };
    return;
  }
  page = p; document.querySelectorAll('#navs .nav').forEach(b => b.classList.toggle('on', b.dataset.p === p || (p === 'prep' && b.dataset.p === 'prepTop')));
  render(); const m = $('#main'); m.classList.remove('fade'); void m.offsetWidth; m.classList.add('fade'); m.scrollTop = 0;
}
function gradeBar() {
  if (LOCK) return '<div class="grades"><button class="on">الصف ' + GN[LOCK] + '</button></div>';
  return '<div class="grades">' + GRADES.map(g => '<button data-g="' + g + '" class="' + (g === grade ? 'on' : '') + '">' + GN[g] + '</button>').join('') + '</div>';
}
function top(title) { return '<div class="top"><h2>' + title + '</h2>' + gradeBar() + '</div>'; }
function bindGrades() { document.querySelectorAll('.grades button').forEach(b => b.onclick = () => { grade = +b.dataset.g; ls.set('grade', grade); render(); }); }
const G = () => S.grades[grade];

function render() {
  const m = $('#main'); const f = PAGES[page] || PAGES.home; m.innerHTML = f(); bgIcons(m); bindGrades(); (AFTER[page] || (() => {}))();
}
/* أيقونات مسطحة أصلية داخل دوائر ملونة (ألوانها من خلفية التطبيق) */
const W = '#ffffff', K = '#2b2d3a', Y = '#ffd166', C = '#f6efe2', R = '#ef5b4c', B = '#4aa3df', Gr = '#5cb85c';
const ICONS = {
  plan: `<rect x="14" y="17" width="36" height="32" rx="4" fill="${W}"/><rect x="14" y="17" width="36" height="9" rx="4" fill="${R}"/><rect x="21" y="12" width="4" height="9" rx="2" fill="${K}"/><rect x="39" y="12" width="4" height="9" rx="2" fill="${K}"/>${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect x="${18 + c * 7.5}" y="${30 + r * 6}" width="5" height="4" rx="1" fill="${r === 1 && c === 2 ? R : '#c9ccd6'}"/>`).join('')).join('')}`,
  stories: `<rect x="13" y="24" width="38" height="25" rx="4" fill="${K}"/><path d="M13 18l36-6 2 8-36 6z" fill="${W}"/><path d="M19 17l5 7M29 15l5 7M39 13l5 7" stroke="${K}" stroke-width="3"/><path d="M28 30v13l11-6.5z" fill="${Y}"/>`,
  special: `<path d="M32 20c-6-4-13-4-19-2v28c6-2 13-2 19 2z" fill="${W}"/><path d="M32 20c6-4 13-4 19-2v28c-6-2-13-2-19 2z" fill="${C}"/><path d="M32 20v28" stroke="${K}" stroke-width="2"/><path d="M17 25h10M17 30h10M17 35h8M37 25h10M37 30h10M37 35h8" stroke="#b9bccb" stroke-width="2"/><circle cx="44" cy="15" r="5" fill="${Y}"/>`,
  sheets: `<rect x="17" y="14" width="30" height="38" rx="3" fill="${K}"/><rect x="20" y="19" width="24" height="30" rx="2" fill="${W}"/><rect x="25" y="11" width="14" height="7" rx="2" fill="#c9ccd6"/>${[0, 1, 2, 3].map(i => `<circle cx="24" cy="${25 + i * 6}" r="1.6" fill="${R}"/><rect x="28" y="${24 + i * 6}" width="13" height="2.4" rx="1" fill="#9aa0b4"/>`).join('')}`,
  exercises: `<path d="M14 14h14v5a4 4 0 108 0v-5h14v14h-5a4 4 0 100 8h5v14H36v-5a4 4 0 10-8 0v5H14V36h5a4 4 0 100-8h-5z" fill="${Y}"/><path d="M14 14h14v5a4 4 0 108 0v-5h14v14h-5a4 4 0 100 8h5v14H36v-5a4 4 0 10-8 0v5H14V36h5a4 4 0 100-8h-5z" fill="none" stroke="${K}" stroke-width="2"/>`,
  quiz: `<path d="M12 20a7 7 0 017-7h20a7 7 0 017 7v12a7 7 0 01-7 7H26l-8 7v-7a7 7 0 01-6-7z" fill="${W}"/><path d="M30 33a7 7 0 017-7h9a7 7 0 017 7v6a7 7 0 01-7 7h-2v6l-7-6a7 7 0 01-7-7z" fill="${C}"/><text x="29" y="32" font-size="17" font-weight="900" fill="${R}" text-anchor="middle" font-family="Arial">?</text>`,
  homework: `<path d="M10 34l44-20-12 38-10-12z" fill="${W}"/><path d="M32 40l-4 11 4-7z" fill="#c9ccd6"/><path d="M54 14L32 40" stroke="#c9ccd6" stroke-width="2"/>`,
  files: `<path d="M12 20a3 3 0 013-3h11l4 5h19a3 3 0 013 3v22a3 3 0 01-3 3H15a3 3 0 01-3-3z" fill="${Y}"/><rect x="18" y="26" width="28" height="16" rx="2" fill="${W}"/><path d="M12 29h40v18a3 3 0 01-3 3H15a3 3 0 01-3-3z" fill="#f6b93b"/>`,
  game: `<path d="M18 23h28a10 10 0 019.5 13l-2 6a6 6 0 01-10 2L39 40H25l-4.5 4a6 6 0 01-10-2l-2-6A10 10 0 0118 23z" fill="${K}"/><path d="M20 30v8M16 34h8" stroke="${W}" stroke-width="3" stroke-linecap="round"/><circle cx="42" cy="31" r="2.6" fill="${R}"/><circle cx="47" cy="36" r="2.6" fill="${Y}"/><circle cx="37" cy="36" r="2.6" fill="${B}"/>`,
  cert: `<path d="M24 12h7l4 14h-7zM40 12h-7l-4 14h7z" fill="${R}"/><circle cx="32" cy="38" r="13" fill="${Y}"/><circle cx="32" cy="38" r="9" fill="#f6b93b"/><path d="M32 32l1.8 3.7 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="${W}"/>`,
  stats: `<rect x="12" y="48" width="40" height="3" rx="1.5" fill="${K}"/><rect x="15" y="34" width="7" height="14" rx="1.5" fill="${W}"/><rect x="25" y="26" width="7" height="22" rx="1.5" fill="${Y}"/><rect x="35" y="30" width="7" height="18" rx="1.5" fill="${W}"/><rect x="45" y="18" width="5" height="30" rx="1.5" fill="${R}"/><path d="M16 28l10-8 10 4 12-10" stroke="${K}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  teacher: `<path d="M32 13l22 9-22 9-22-9z" fill="${K}"/><path d="M20 27v9c0 4 6 7 12 7s12-3 12-7v-9l-12 5z" fill="#3c3f52"/><path d="M52 23v11" stroke="${Y}" stroke-width="2"/><circle cx="52" cy="36" r="2.5" fill="${Y}"/>`,
  tchr: `<circle cx="32" cy="27" r="9" fill="#f5c9a5"/><path d="M18 52c0-9 6-14 14-14s14 5 14 14z" fill="${R}"/><path d="M32 12l14 6-14 6-14-6z" fill="${K}"/><path d="M23 18v5c0 0 4 2 9 2s9-2 9-2v-5" fill="${K}"/>`,
  stud: `<path d="M22 27c0-8 4-13 10-13s10 5 10 13v6H22z" fill="#6b4226"/><circle cx="32" cy="28" r="8.5" fill="#f5c9a5"/><path d="M19 52c0-8 6-13 13-13s13 5 13 13z" fill="${B}"/><circle cx="22" cy="24" r="4" fill="${R}"/><circle cx="42" cy="24" r="4" fill="${R}"/>`,
  visit: `${[0, 72, 144, 216, 288].map(a => `<ellipse cx="32" cy="22" rx="6" ry="9" fill="${W}" transform="rotate(${a} 32 32)"/>`).join('')}<circle cx="32" cy="32" r="6" fill="${Y}"/>`,
  total: `<path d="M12 46l12-12 8 7 18-19" stroke="${W}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M41 20h11v11" stroke="${W}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
};
const IC3D = ['fps', 'home', 'plan', 'prep', 'register', 'lessons', 'stories', 'voice', 'special', 'sheets', 'exercises', 'quiz', 'homework', 'files', 'game', 'cert', 'stats', 'grades', 'teacher', 'tchr', 'stud', 'visit', 'total'];
const icKey = k => k === 'prepTop' ? 'prep' : k;
/* شعار المادة: أيقونة ثلاثية الأبعاد، والإيموجي احتياط */
const subIcon = () => '<img class="subimg" src="../ibtidai/icons/sub-' + S.key + '.png?v=3d2" alt="" onerror="this.replaceWith(document.createTextNode(\'' + S.icon + '\'))">';
const ic3d = k => IC3D.includes(icKey(k)) ? '../ibtidai/icons/' + icKey(k) + '.png?v=3d2' : '';
function flatIcon(key, emoji, i) {
  const src = ic3d(key);
  const art = src ? '<img src="' + src + '" alt="" draggable="false">' : '<em>' + emoji + '</em>';
  return '<span class="fic2 i3d" style="--d:' + (i % 6) * .3 + 's">' + art + '</span>';
}
function bgIcons(root) {
  root.querySelectorAll('.tile .ic, .counter .ic').forEach((el, i) => { el.outerHTML = flatIcon(el.dataset.k, el.textContent, i); });
}

/* ---------- الصفحات ---------- */
const PAGES = {}, AFTER = {};
PAGES.home = () => {
  const c = cfg(), p = prog(), steps = [['story', 'شاهدي شرحاً قصصياً'], ['sheet', 'حلّي ورقة عمل تفاعلية'], ['quiz', 'أجيبي عن الأسئلة'], ['game', 'العبي اللعبة ثلاثية الأبعاد']];
  const n = steps.filter(s => p[s[0]]).length;
  const tiles = NAV().filter(x => !['home', 'teacher', 'prepTop', 'grades'].includes(x[0]));
  return top('') + '<div class="hero"><h1>أهلاً ' + esc(user.name) + '، مرحباً بك في<br>' + esc(c.platform) + '</h1><p>' + esc(S.tagline) + (c.school ? ' — ' + esc(c.school) : '') + '</p></div>'
    + '<div class="dcard welcome"><div><div class="prog">ابدئي رحلتك للصف ' + GN[grade] + ' · ' + ar(n) + '/' + ar(4) + ' مكتملة · نقاطك: <b id="ptsNow">' + ar(points()) + '</b> ⭐</div><ul class="steps">'
    + steps.map(s => '<li class="' + (p[s[0]] ? 'done' : '') + '"><span>' + (p[s[0]] ? '✓' : '') + '</span>' + s[1] + '</li>').join('') + '</ul></div>'
    + '<div class="burst"><svg viewBox="0 0 180 150">' + Array.from({ length: 36 }, (_, i) => { const a = i * 10 * Math.PI / 180, r = i % 2 ? 70 : 52; return '<line x1="90" y1="75" x2="' + (90 + Math.cos(a) * r) + '" y2="' + (75 + Math.sin(a) * r) + '" stroke="rgba(255,255,255,' + (i % 2 ? .5 : .25) + ')" stroke-width="1"/>'; }).join('') + '</svg><div class="logo">' + subIcon() + '</div></div></div>'
    + '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr));margin-bottom:16px"><div class="dcard tile" data-go="prepTop" style="display:flex;gap:14px;align-items:center"><span class="ic" data-k="prep">📋</span><div><h3>سجل التحضير — ١٩ أسبوعاً</h3><p>تحضير جاهز لكل درس، طباعة PDF وإرسال لإيميل المعلمة</p></div></div>'
    + '<div class="dcard tile" data-go="grades" style="display:flex;gap:14px;align-items:center"><span class="ic" data-k="grades">💯</span><div><h3>درجات الواجبات</h3><p>رصد الدرجات وكشف قابل للطباعة</p></div></div></div>'
    + countersHTML()
    + '<div class="sec-title">✨ أقسام المنصة</div><div class="grid">' + tiles.map(t => '<div class="gcard tile" data-go="' + t[0] + '"><span class="ic" data-k="' + t[0] + '">' + t[1] + '</span><h3>' + t[2] + '</h3><p>' + (DESC[t[0]] || '') + '</p></div>').join('') + '</div>';
};
const DESC = { fps: 'لعبة تصويب تعليمية ثلاثية الأبعاد بأسئلة المادة', lab: 'تجارب عملية ثلاثية الأبعاد لكل درس بأدوات حقيقية', lessons: 'عرض تفاعلي لكل درس بالصوت والصورة', register: 'حضور وغياب ومشاركة ومهام واختبارات ومجموع — مثل الإكسل', voice: 'سجّلي قراءتك واستمعي لها وأرسليها للمعلمة', plan: 'توزيع الدروس أسبوعاً بأسبوع', stories: 'شروحات قصيرة جداً بالصور والحركة', special: '', sheets: 'أكملي وصلي وصنّفي', exercises: 'رتّبي واستمعي واختاري', quiz: 'اختبري نفسك واجمعي النقاط',
  homework: 'حلّي الواجب وأرسلي PDF للمعلمة', files: 'ملفات وأوراق جاهزة للطباعة', game: 'مستويات ممتعة بالنقاط', cert: 'شهادتك باسمك', stats: 'أعداد الدخول وقياس الأثر' };
AFTER.home = () => { DESC.special = S.special.desc; document.querySelectorAll('[data-go]').forEach(t => t.onclick = () => go(t.dataset.go)); countUp(); };

function counts() {
  const L = allLog(), v = L.filter(r => r.col === 'visits');
  const c = { teacher: 0, student: 0, visitor: 0 }; v.forEach(r => { const k = r.role in c ? r.role : (r.role === 'معلمة' ? 'teacher' : r.role === 'طالبة' ? 'student' : 'visitor'); c[k]++; });
  c.total = v.length; return c;
}
function countersHTML() {
  const c = counts();
  return '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">'
    + [['👩‍🏫', 'teacher', 'دخول المعلمات', 'tchr'], ['👧', 'student', 'دخول الطالبات', 'stud'], ['🌸', 'visitor', 'دخول الزائرات', 'visit'], ['📈', 'total', 'إجمالي الدخول', 'total']]
      .map(x => '<div class="gcard counter"><div class="ic" data-k="' + x[3] + '">' + x[0] + '</div><b data-n="' + c[x[1]] + '">٠</b><span>' + x[2] + '</span></div>').join('') + '</div>';
}
function countUp() { document.querySelectorAll('[data-n]').forEach(el => { const to = +el.dataset.n; let s = null; const f = t => { s = s || t; const k = Math.min(1, (t - s) / 1200); el.textContent = ar(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }); }

/* الخطة الأسبوعية */
PAGES.plan = () => {
  const cw = currentWeek(sem);
  return top('🗓️ الخطة الأسبوعية — الصف ' + GN[grade]) + '<div class="grades" style="margin-bottom:12px">' + [1, 2].map(s => '<button data-sem="' + s + '" class="' + (s === sem ? 'on' : '') + '">الفصل الدراسي ' + (s === 1 ? 'الأول' : 'الثاني') + '</button>').join('') + '</div>'
  + '<div class="dcard" style="overflow:auto"><table class="tb ptb"><tr><th>الأسبوع</th>' + (weekDate(sem, 0) ? '<th>التاريخ</th>' : '') + '<th>الدرس / الموضوع</th><th>المهارة المستهدفة</th><th>تم؟</th></tr>'
  + plan(grade).map((w, i) => { const k = 'week_' + grade + '_' + sem + '_' + i; return '<tr' + (i === cw ? ' style="background:rgba(255,216,77,.16)"' : '') + '><td><b>' + ar(i + 1) + '</b>' + (i === cw ? ' 📍' : '') + '</td>' + (weekDate(sem, 0) ? '<td class="pdate" style="white-space:nowrap;font-size:13px">' + weekDate(sem, i) + '</td>' : '') + '<td data-l="الدرس"><b>' + esc(w[0]) + '</b></td><td data-l="المهارة">' + esc(w[1] || '') + '</td><td data-l="تم؟"><input type="checkbox" data-wk="' + k + '" ' + (ls.get(k, 0) ? 'checked' : '') + '></td></tr>'; }).join('')
  + '</table><p class="small">١٩ أسبوعاً للفصل · ' + (sem === 1 ? 'التواريخ حسب تقويم ١٤٤٨هـ مع مراعاة إجازة الخريف · 📍 الأسبوع الحالي' : 'التواريخ حسب تقويم ١٤٤٨هـ مع مراعاة إجازتي عيد الفطر وعيد الأضحى · 📍 الأسبوع الحالي') + ' · قابلة للتعديل من لوحة المعلمة</p></div>';
};
AFTER.plan = () => {
  document.querySelectorAll('[data-sem]').forEach(b => b.onclick = () => { sem = +b.dataset.sem; render(); });
  document.querySelectorAll('[data-wk]').forEach(c => c.onchange = () => { ls.set(c.dataset.wk, c.checked ? 1 : 0); if (c.checked) cheer('أنجزتِ أسبوعاً!'); });
};

/* الشروحات القصصية */
PAGES.stories = () => {
  const vids = contentOf('video').filter(v => +v.data.grade === grade);
  return top('🎬 شروحات قصصية قصيرة — الصف ' + GN[grade])
    + '<div class="grid big">' + G().stories.map((s, i) => '<div class="gcard tile" data-st="' + i + '">' + (stImg(s, 0) ? '<div class="stthumb" style="background-image:url(\'' + stImg(s, 0) + '\')"><b>' + s.scenes[0][0] + '</b></div>' : '<span class="ic">' + s.scenes[0][0] + '</span>') + '<h3>' + esc(s.title) + '</h3><p>' + esc(s.lesson || '') + '</p><div class="tags"><span class="tag">▶ ' + ar(s.scenes.length) + ' مشاهد</span><span class="tag">👏 بالتصفيق</span></div></div>').join('') + '</div>'
    + (vids.length ? '<div class="sec-title">📺 فيديوهات من المعلمة</div><div class="grid big">' + vids.map(v => '<div class="gcard"><div class="yt"><iframe src="https://www.youtube.com/embed/' + esc(ytId(v.data.url)) + '" allowfullscreen loading="lazy"></iframe></div><h3 style="margin-top:9px">' + esc(v.data.title) + '</h3></div>').join('') + '</div>' : '');
};
AFTER.stories = () => document.querySelectorAll('[data-st]').forEach(t => t.onclick = () => playStory(G().stories[+t.dataset.st]));
function ytId(u) { u = String(u || ''); const m = u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : u.slice(-11); }
function modal(html, onClose) {
  const d = document.createElement('div'); d.className = 'modal'; d.innerHTML = '<div class="dcard box"><button class="x">✕</button>' + html + '</div>';
  document.body.appendChild(d); const close = () => { d.remove(); try { speechSynthesis.cancel(); } catch (e) {} onClose && onClose(); };
  d.querySelector('.x').onclick = close; d.onclick = e => { if (e.target === d) close(); }; return { el: d, close };
}
const stImg = (s, i) => { const sc = s.scenes[i] || []; const im = sc[2] || s.img; return im ? (/^(https?:|\.\.\/|\/)/.test(im) ? im : '../ibtidai/art/' + im) : ''; };
function playStory(s) {
  let i = 0, timer;
  const m = modal('<h3 style="text-align:center">' + esc(s.title) + '</h3><div class="story"><div class="em"></div><div class="tx"></div></div><div class="bar"><i></i></div><div style="display:flex;gap:8px;justify-content:center;margin-top:14px"><button class="btn g sm" id="sPrev">→ السابق</button><button class="btn y sm" id="sPlay">↻ أعيدي</button><button class="btn g sm" id="sNext">التالي ←</button></div>' + (s.credit ? '<p class="scredit">📷 ' + esc(s.credit) + '</p>' : ''), () => clearTimeout(timer));
  const show = () => {
    const sc = s.scenes[i]; const em = m.el.querySelector('.em'), tx = m.el.querySelector('.tx');
    const im = stImg(s, i);
    if (im) { em.innerHTML = '<div class="simg" style="background-image:url(\'' + im + '\');--ox:' + (20 + (i * 37) % 60) + '%;--oy:' + (30 + (i * 23) % 40) + '%"></div><span class="sbadge">' + sc[0] + '</span>'; em.classList.add('hasimg'); }
    else { em.textContent = sc[0]; em.classList.remove('hasimg'); }
    tx.textContent = sc[1]; tx.style.animation = 'none'; void tx.offsetWidth; tx.style.animation = '';
    m.el.querySelector('.bar i').style.width = ((i + 1) / s.scenes.length * 100) + '%'; say(sc[1]);
    clearTimeout(timer); timer = setTimeout(() => { if (i < s.scenes.length - 1) { i++; show(); } else finish(); }, Math.max(3600, sc[1].length * 110));
  };
  const finish = () => { if (m.el.isConnected) { done('story'); addPoints(5); track('activity', 'قصة', s.title, 5); cheer('أنهيتِ القصة!'); } };
  m.el.querySelector('#sNext').onclick = () => { if (i < s.scenes.length - 1) { i++; show(); } else finish(); };
  m.el.querySelector('#sPrev').onclick = () => { if (i > 0) { i--; show(); } };
  m.el.querySelector('#sPlay').onclick = show; show();
}

/* القسم الخاص: قصص الحروف / تجارب علمية / قصص الأرقام */
PAGES.special = () => {
  const sp = S.special, ok = !sp.grades || sp.grades.includes(grade);
  if (!ok) return top(sp.icon + ' ' + sp.title) + '<div class="dcard empty">هذا القسم مخصص للصفوف: ' + sp.grades.map(g => GN[g]).join(' و') + '. اختاري أحد هذه الصفوف من الأعلى.</div>';
  return top(sp.icon + ' ' + sp.title + (sp.grades ? ' — للصفوف ' + sp.grades.map(g => GN[g]).join(' و') : '')) + '<p style="margin:-6px 0 14px;text-shadow:0 2px 8px #000">' + esc(sp.desc) + '</p>'
    + '<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(' + (sp.wide ? 250 : 120) + 'px,1fr))">' + sp.items.map((x, i) => '<div class="gcard tile letter" data-sp="' + i + '"><b>' + esc(x.t) + '</b><span>' + x.e + '</span><small>' + esc(x.w) + '</small></div>').join('') + '</div>';
};
AFTER.special = () => document.querySelectorAll('[data-sp]').forEach(t => t.onclick = () => {
  const x = S.special.items[+t.dataset.sp];
  playStory({ title: S.special.one + ' ' + x.t + ' — ' + x.w, scenes: x.s.map((line, k) => [k === 0 ? x.e : (x.e2 || x.e), line]) });
});

/* أوراق العمل */
PAGES.sheets = () => {
  const sh = G().sheets;
  return top('📝 أوراق عمل تفاعلية — الصف ' + GN[grade]) + '<div class="grid big">'
    + [['fill', '✏️', 'أكملي الفراغ', sh.fill.length + ' أسئلة'], ['match', '🔗', 'صِلي بين العمودين', sh.match.length + ' أزواج'], ['classify', '🗂️', 'صنّفي في المجموعة الصحيحة', sh.classify.items.length + ' بطاقات']]
      .map(x => '<div class="gcard tile" data-ws="' + x[0] + '"><span class="ic" data-k="sheets">' + x[1] + '</span><h3>' + x[2] + '</h3><div class="tags"><span class="tag">' + ar(x[3]) + '</span><span class="tag">🖨️ قابلة للطباعة من الملفات</span></div></div>').join('') + '</div>';
};
AFTER.sheets = () => document.querySelectorAll('[data-ws]').forEach(t => t.onclick = () => ({ fill: wsFill, match: wsMatch, classify: wsClassify })[t.dataset.ws]());
function finishActivity(kind, title, score, total, step) {
  const pts = score * 5; addPoints(pts); if (step) done(step);
  track('results', kind, title + ' — الصف ' + GN[grade], score + '/' + total);
  return '<div style="text-align:center"><div style="font-size:70px">' + (score === total ? '🏆' : score >= total / 2 ? '🌟' : '💪') + '</div><h2>' + ar(score) + ' من ' + ar(total) + '</h2><p>+' + ar(pts) + ' نقطة</p><br><button class="btn y" onclick="this.closest(\'.modal\').querySelector(\'.x\').click()">رائع!</button></div>';
}
function mcqRunner(title, items, kind, step) {
  let i = 0, sc = 0; const list = shuffle(items);
  const m = modal('<h3>' + title + '</h3><div class="bar" style="margin:10px 0"><i></i></div><div id="body"></div>');
  const body = m.el.querySelector('#body');
  const show = () => {
    if (i >= list.length) { if (sc === list.length) cheer('علامة كاملة!'); body.innerHTML = finishActivity(kind, title, sc, list.length, step); return; }
    const it = list[i]; const opts = shuffle(it[1].map((o, k) => [o, k === it[2]]));
    m.el.querySelector('.bar i').style.width = (i / list.length * 100) + '%';
    body.innerHTML = '<div class="q">' + esc(it[0]) + '</div><div class="opts">' + opts.map((o, k) => '<button class="opt" data-k="' + k + '">' + esc(o[0]) + '</button>').join('') + '</div><div class="feedback"></div>';
    body.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      const ok = opts[+b.dataset.k][1]; body.querySelectorAll('.opt').forEach(x => x.disabled = true);
      b.classList.add(ok ? 'ok' : 'no');
      if (ok) { sc++; cheer(); } else { beep(false); body.querySelectorAll('.opt').forEach((x, k) => { if (opts[k][1]) x.classList.add('ok'); }); body.querySelector('.feedback').textContent = 'لا بأس، الإجابة الصحيحة باللون الأخضر 💚'; }
      setTimeout(() => { i++; show(); }, ok ? 1300 : 2000);
    });
  };
  show();
}
function wsFill() { mcqRunner('✏️ أكملي الفراغ — الصف ' + GN[grade], G().sheets.fill, 'ورقة عمل: أكملي', 'sheet'); }
function wsMatch() {
  const pairs = G().sheets.match; const L = shuffle(pairs.map((p, i) => [p[0], i])), R = shuffle(pairs.map((p, i) => [p[1], i]));
  let sel = null, got = 0, err = 0;
  const m = modal('<h3>🔗 صِلي كل بطاقة بما يناسبها</h3><p class="small">اضغطي بطاقة من اليمين ثم ما يناسبها من اليسار</p><br><div class="mcols"><div class="chips" id="mL"></div><div class="chips" id="mR"></div></div><div class="feedback"></div>');
  m.el.querySelector('#mL').innerHTML = L.map(x => '<button class="chip" data-i="' + x[1] + '">' + esc(x[0]) + '</button>').join('');
  m.el.querySelector('#mR').innerHTML = R.map(x => '<button class="chip" data-j="' + x[1] + '">' + esc(x[0]) + '</button>').join('');
  m.el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { m.el.querySelectorAll('[data-i]').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); sel = b; });
  m.el.querySelectorAll('[data-j]').forEach(b => b.onclick = () => {
    if (!sel) { toast('اختاري بطاقة من اليمين أولاً'); return; }
    if (sel.dataset.i === b.dataset.j) { sel.classList.add('ok', 'used'); b.classList.add('ok', 'used'); sel = null; got++; beep(true);
      if (got === pairs.length) { cheer('وصلتِ الكل!'); const sc = Math.max(0, pairs.length - err); setTimeout(() => { m.el.querySelector('.box').innerHTML = '<button class="x">✕</button>' + finishActivity('ورقة عمل: صلي', 'صلي بين العمودين', sc, pairs.length, 'sheet'); m.el.querySelector('.x').onclick = m.close; }, 1200); } }
    else { err++; beep(false); b.style.animation = 'shake .4s'; setTimeout(() => b.style.animation = '', 400); }
  });
}
function wsClassify() {
  const c = G().sheets.classify; const items = shuffle(c.items.map((x, i) => [x[0], x[1], i])); let cur = 0, sc = 0;
  const m = modal('<h3>🗂️ صنّفي البطاقة</h3><p class="small">اضغطي المجموعة الصحيحة للبطاقة الظاهرة</p><div style="text-align:center;margin:16px"><span class="chip" id="cCard" style="font-size:24px;display:inline-block"></span></div><div class="bins"><div class="bin" data-b="0"><h4>' + esc(c.bins[0]) + '</h4><div class="chips" style="border:0"></div></div><div class="bin" data-b="1"><h4>' + esc(c.bins[1]) + '</h4><div class="chips" style="border:0"></div></div></div>');
  const card = m.el.querySelector('#cCard'); const show = () => card.textContent = items[cur][0]; show();
  m.el.querySelectorAll('.bin').forEach(b => b.onclick = () => {
    if (cur >= items.length) return;
    const it = items[cur], ok = +b.dataset.b === it[1];
    m.el.querySelector('.bin[data-b="' + it[1] + '"] .chips').insertAdjacentHTML('beforeend', '<span class="chip ' + (ok ? 'ok' : '') + '" style="font-size:14px">' + esc(it[0]) + (ok ? '' : ' ✗') + '</span>');
    if (ok) { sc++; beep(true); } else beep(false);
    cur++; if (cur < items.length) show(); else { card.textContent = '🎉'; if (sc === items.length) cheer('تصنيف ممتاز!'); setTimeout(() => { m.el.querySelector('.box').innerHTML = '<button class="x">✕</button>' + finishActivity('ورقة عمل: صنفي', 'صنفي', sc, items.length, 'sheet'); m.el.querySelector('.x').onclick = m.close; }, 1300); }
  });
}

/* التمارين */
PAGES.exercises = () => top('🧩 تمارين تفاعلية — الصف ' + GN[grade]) + '<div class="grid big">'
  + G().arrange.map((a, i) => '<div class="gcard tile" data-ar="' + i + '"><span class="ic" data-k="exercises">🧱</span><h3>' + esc(S.arrangeTitle || 'رتّبي الكلمات') + ' ' + ar(i + 1) + '</h3><p>' + ar(a.length) + ' بطاقات</p></div>').join('')
  + (G().listen && G().listen.length >= 3 ? '<div class="gcard tile" data-ls="1"><span class="ic" data-k="quiz">🎧</span><h3>استمعي واختاري</h3><p>اسمعي الكلمة واختاري الصحيحة</p></div>' : '') + '</div>';
AFTER.exercises = () => {
  document.querySelectorAll('[data-ar]').forEach(t => t.onclick = () => exArrange(G().arrange[+t.dataset.ar]));
  const l = $('[data-ls]'); if (l) l.onclick = exListen;
};
function exArrange(words) {
  const sh = shuffle(words.map((w, i) => [w, i])); let got = [];
  const m = modal('<h3>🧱 ' + esc(S.arrangeTitle || 'رتّبي الكلمات لتكوين جملة صحيحة') + '</h3><br><div class="chips" id="aOut"></div><div class="chips" id="aIn">' + sh.map((x, k) => '<button class="chip" data-k="' + k + '">' + esc(x[0]) + '</button>').join('') + '</div><div style="text-align:center"><button class="btn g sm" id="aRe">↺ من جديد</button></div><div class="feedback"></div>');
  const out = m.el.querySelector('#aOut');
  m.el.querySelectorAll('#aIn .chip').forEach(b => b.onclick = () => {
    const x = sh[+b.dataset.k]; b.classList.add('used'); got.push(x[1]); out.insertAdjacentHTML('beforeend', '<span class="chip">' + esc(x[0]) + '</span>');
    if (got.length === words.length) {
      const ok = got.every((v, i) => v === i);
      if (ok) { out.querySelectorAll('.chip').forEach(c => c.classList.add('ok')); cheer(); say(words.join(' ')); addPoints(10); track('activity', 'تمرين ترتيب', words.join(' '), 10); m.el.querySelector('.feedback').textContent = '✔ ' + words.join(' '); }
      else { beep(false); m.el.querySelector('.feedback').textContent = 'حاولي مرة أخرى 💪'; }
    }
  });
  m.el.querySelector('#aRe').onclick = () => { got = []; out.innerHTML = ''; m.el.querySelector('.feedback').textContent = ''; m.el.querySelectorAll('#aIn .chip').forEach(c => c.classList.remove('used')); };
}
function exListen() {
  const words = G().listen; const items = shuffle(words).map(w => { const others = shuffle(words.filter(x => x !== w)).slice(0, 2); return [w, shuffle([w].concat(others))]; });
  let i = 0, sc = 0;
  const m = modal('<h3>🎧 استمعي واختاري</h3><div id="lb"></div>'); const b = m.el.querySelector('#lb');
  const show = () => {
    if (i >= items.length) { b.innerHTML = finishActivity('تمرين استماع', 'استمعي واختاري', sc, items.length); return; }
    const it = items[i]; b.innerHTML = '<div style="text-align:center;margin:18px"><button class="btn y" id="lp" style="font-size:22px">🔊 استمعي</button></div><div class="opts">' + it[1].map(o => '<button class="opt">' + esc(o) + '</button>').join('') + '</div>';
    const play = () => speak(it[0]); b.querySelector('#lp').onclick = play;
    b.querySelectorAll('.opt').forEach(o => o.onclick = () => { const ok = o.textContent === it[0]; o.classList.add(ok ? 'ok' : 'no'); if (ok) { sc++; cheer(); } else beep(false); setTimeout(() => { i++; show(); }, 1300); });
  };
  show();
}

/* الأسئلة */
PAGES.quiz = () => top('❓ أسئلة — الصف ' + GN[grade]) + '<div class="grid big"><div class="gcard tile" data-qz="all"><span class="ic" data-k="quiz">🎯</span><h3>اختبار الصف ' + GN[grade] + '</h3><p>' + ar(G().questions.length) + ' سؤالاً بخيارات متعددة</p><div class="tags"><span class="tag">⭐ ٥ نقاط لكل إجابة</span><span class="tag">📧 تصل النتيجة للمعلمة</span></div></div>'
  + '<div class="gcard tile" data-qz="quick"><span class="ic" data-k="stats">⚡</span><h3>تحدي سريع</h3><p>٥ أسئلة عشوائية</p></div></div>';
AFTER.quiz = () => document.querySelectorAll('[data-qz]').forEach(t => t.onclick = () => {
  const all = t.dataset.qz === 'all'; mcqRunner((all ? '🎯 اختبار' : '⚡ تحدي سريع') + ' — الصف ' + GN[grade], all ? G().questions : shuffle(G().questions).slice(0, 5), all ? 'اختبار' : 'تحدي سريع', 'quiz');
});

/* الواجبات */
PAGES.homework = () => {
  const hw = contentOf('homework').filter(h => +h.data.grade === grade).sort((a, b) => (b.data.at || 0) - (a.data.at || 0));
  const mine = allLog().filter(r => r.type === 'واجب' && r.name === user.name);
  return top('📤 حل الواجبات — الصف ' + GN[grade])
    + (hw.length ? '<div class="grid big">' + hw.map(h => '<div class="gcard"><span class="ic" style="font-size:30px">📚</span><h3>' + esc(h.data.title) + '</h3><p style="white-space:pre-wrap;margin:6px 0">' + esc(h.data.desc || '') + '</p>' + (h.data.due ? '<div class="tags"><span class="tag">⏰ التسليم: ' + esc(h.data.due) + '</span></div>' : '') + '<br><button class="btn y sm" data-hw="' + esc(h.id) + '">✍️ حلّي وأرسلي</button></div>').join('') + '</div>'
       : '<div class="gcard empty">لا توجد واجبات مضافة لهذا الصف بعد. يمكنك إرسال أي حل للمعلمة من الزر بالأسفل.</div>')
    + '<div style="text-align:center;margin:16px"><button class="btn" data-hw="free">📎 إرسال ملف PDF للمعلمة</button></div>'
    + (mine.length ? '<div class="sec-title">✅ ما أرسلتِه</div><div class="dcard"><table class="tb"><tr><th>الواجب</th><th>الوقت</th><th>الدرجة</th><th>ملاحظة المعلمة</th></tr>' + mine.slice(-15).reverse().map(r => { const g = gradeOf(r); return '<tr><td>' + esc(r.detail) + '</td><td>' + new Date(r.at).toLocaleString('ar-SA') + '</td><td><b>' + (g ? esc(g.score) + ' / ' + esc(g.max || 10) : '⏳ لم تُصحَّح') + '</b></td><td>' + esc(g && g.note || '') + '</td></tr>'; }).join('') + '</table></div>' : '');
};
AFTER.homework = () => document.querySelectorAll('[data-hw]').forEach(b => b.onclick = () => {
  const h = contentOf('homework').find(x => x.id === b.dataset.hw); const title = h ? h.data.title : 'إرسال حر';
  const m = modal('<h3>📤 ' + esc(title) + '</h3><br><form class="form" id="hf"><label>اكتبي إجابتك (اختياري)</label><textarea class="fld" id="hAns" placeholder="اكتبي الحل هنا..."></textarea>'
    + '<label>أرفقي ملف الحل (PDF أو صورة، حتى ١٠ ميجا)</label><input class="fld" type="file" id="hFile" accept="application/pdf,image/*">'
    + '<button class="btn y" type="submit">🚀 إرسال للمعلمة</button><div class="small" id="hSt"></div></form>');
  m.el.querySelector('#hf').onsubmit = async e => {
    e.preventDefault(); const st = m.el.querySelector('#hSt'); const ans = m.el.querySelector('#hAns').value.trim(); const f = m.el.querySelector('#hFile').files[0];
    if (!ans && !f) { toast('اكتبي الحل أو أرفقي ملفاً'); return; }
    if (f && f.size > 10 * 1024 * 1024) { toast('الملف أكبر من ١٠ ميجا'); return; }
    st.textContent = '⏳ جاري الإرسال...';
    let file = null; if (f) file = { name: f.name, mime: f.type || 'application/pdf', data: await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1]); fr.readAsDataURL(f); }) };
    if (!gasUrl()) { st.innerHTML = '⚠️ لم تُربط المنصة بقوقل بعد. أخبري المعلمة.'; return; }
    const ok = await send({ col: 'homework', type: 'واجب', detail: title, answer: ans, file });
    localLog({ col: 'homework', type: 'واجب', detail: title });
    addPoints(15); cheer('وصل واجبك للمعلمة!'); st.textContent = ok ? '✅ تم الإرسال إلى بريد المعلمة' : '✅ تم الإرسال'; setTimeout(m.close, 1800);
  };
});

/* الملفات */
PAGES.files = () => {
  const files = contentOf('file').filter(f => !f.data.grade || +f.data.grade === grade);
  const kind = f => { const t = (f.data.type || '').toLowerCase(); return ['pdf', 'doc', 'ppt', 'xls', 'img', 'vid'].includes(t) ? t : 'lnk'; };
  const lab = { pdf: 'PDF', doc: 'Word', ppt: 'PPT', xls: 'Excel', img: 'صورة', vid: 'فيديو', lnk: 'رابط' };
  return top('📁 الملفات — الصف ' + GN[grade]) + '<div class="grid big">'
    + '<div class="gcard tile file" data-print="plan"><div class="fic pdf">PDF</div><div><h3>الخطة الأسبوعية</h3><p>طباعة / حفظ PDF</p></div></div>'
    + '<div class="gcard tile file" data-print="sheet"><div class="fic pdf">PDF</div><div><h3>ورقة عمل للطباعة</h3><p>أسئلة الصف ' + GN[grade] + '</p></div></div>'
    + files.map(f => '<a class="gcard tile file" href="' + esc(f.data.url) + '" target="_blank" rel="noopener"><div class="fic ' + kind(f) + '">' + lab[kind(f)] + '</div><div><h3>' + esc(f.data.title) + '</h3><p>' + esc(f.data.note || 'اضغطي للفتح') + '</p></div></a>').join('') + '</div>';
};
AFTER.files = () => document.querySelectorAll('[data-print]').forEach(b => b.onclick = () => printSheet(b.dataset.print));
function printSheet(what) {
  const c = cfg(); let html = '<div style="font-family:Tajawal;direction:rtl"><h2 style="text-align:center">' + esc(c.platform) + ' — الصف ' + GN[grade] + '</h2><p style="text-align:center">' + esc(c.school) + '</p><p>الاسم: ............................ التاريخ: ............</p><hr>';
  if (what === 'plan') html += '<h3>الخطة الأسبوعية — الفصل الدراسي ' + (sem === 1 ? 'الأول' : 'الثاني') + '</h3><table border="1" cellpadding="6" style="width:100%;border-collapse:collapse;font-size:13px"><tr><th>الأسبوع</th>' + (weekDate(sem, 0) ? '<th>التاريخ</th>' : '') + '<th>الدرس</th><th>المهارة</th></tr>' + plan(grade).map((w, i) => '<tr><td>' + (i + 1) + '</td>' + (weekDate(sem, 0) ? '<td>' + weekDate(sem, i) + '</td>' : '') + '<td>' + esc(w[0]) + '</td><td>' + esc(w[1] || '') + '</td></tr>').join('') + '</table>';
  else html += G().questions.map((q, i) => '<p><b>' + (i + 1) + ') ' + esc(q[0]) + '</b><br>' + shuffle(q[1]).map(o => '◯ ' + esc(o)).join('&nbsp;&nbsp;&nbsp;&nbsp;') + '</p>').join('');
  html += '<p style="margin-top:30px">المعلمة: ' + esc(c.teacher) + '</p></div>';
  let p = $('#printArea'); if (!p) { p = document.createElement('div'); p.id = 'printArea'; document.body.appendChild(p); }
  p.innerHTML = html; setTimeout(() => print(), 200);
}

/* الشهادة */
PAGES.cert = () => {
  const pts = points(), need = 50;
  return top('🏅 الشهادة') + '<div class="dcard">' + (pts >= need || user.role !== 'student'
    ? '<canvas id="certCv" width="1600" height="1130"></canvas><div style="display:flex;gap:8px;justify-content:center;margin-top:14px;flex-wrap:wrap"><button class="btn y" id="cDl">⬇️ تحميل الشهادة</button><button class="btn g" id="cPr">🖨️ طباعة</button><button class="btn p" id="cSend">📧 إرسالها للمعلمة</button></div>'
    : '<div class="empty"><div style="font-size:64px">🔒</div><h3>اجمعي ' + ar(need) + ' نقطة لتحصلي على شهادتك</h3><p>نقاطك الآن: ' + ar(pts) + ' ⭐</p><div class="bar" style="max-width:360px;margin:14px auto"><i style="width:' + Math.min(100, pts / need * 100) + '%"></i></div><button class="btn y" onclick="document.querySelector(\'[data-p=game]\').click()">🎮 العبي واجمعي النقاط</button></div>') + '</div>';
};
AFTER.cert = () => {
  const cv = $('#certCv'); if (!cv) return;
  const ld = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  Promise.all([ld((window.APP && APP.bg) || 'bg.jpg'), Promise.all(['moe', 'vision2030', 'madrasati'].map(n => ld('../ibtidai/art/logo-' + n + '.png'))), document.fonts.ready]).then(([bgi, logos]) => drawCert(cv, bgi, logos));
  $('#cDl').onclick = () => { const a = document.createElement('a'); a.download = 'شهادة ' + user.name + '.png'; a.href = cv.toDataURL('image/png'); a.click(); };
  $('#cPr').onclick = () => { let p = $('#printArea'); if (!p) { p = document.createElement('div'); p.id = 'printArea'; document.body.appendChild(p); } p.innerHTML = '<img src="' + cv.toDataURL() + '" style="width:100%">'; setTimeout(() => print(), 200); };
  $('#cSend').onclick = () => { track('results', 'شهادة', 'شهادة تميز — الصف ' + GN[grade], points()); cheer('مبروك الشهادة!'); toast('أُرسلت للمعلمة ✅'); };
  confetti(60);
};
function drawCert(cv, bgi, logos) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, c = cfg(), CC = '#5b3f8c';
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
  // أشكال هندسية ملونة على الجانبين (نمط الشهادة)
  const COLS = ['#f4a7c6', '#e8559a', '#8e5bb5', '#5b3f8c', '#27a69a', '#7fd1c7', '#ffc94d', '#f7a531', '#b9a3e0'];
  let sd = 7; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  const tri = (pts, col, al) => { x.globalAlpha = al; x.fillStyle = col; x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.closePath(); x.fill(); x.globalAlpha = 1; };
  [0, 1].forEach(side => { const X = v => side ? W - v : v;
    for (let y = -60; y < H + 60; y += 95) {
      const w1 = 110 + rnd() * 120, w2 = 50 + rnd() * 90;
      tri([X(0), y, X(w1), y + 60 + rnd() * 80, X(0), y + 200 + rnd() * 60], COLS[(rnd() * COLS.length) | 0], .92);
      tri([X(w2 * .4), y + 40, X(w2 + 80), y + 150, X(10), y + 230], COLS[(rnd() * COLS.length) | 0], .55);
      if (rnd() > .55) { const cx = 200 + rnd() * 50, cy = y + rnd() * 90; tri([X(cx), cy, X(cx + 40 + rnd() * 30), cy + 30, X(cx + 10), cy + 70], COLS[(rnd() * COLS.length) | 0], .8); }
    } });
  const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
  // الشعارات أعلى الوسط: وزارة التعليم — رؤية ٢٠٣٠ — مدرستي
  const LH = 110, ls = (logos || []).filter(Boolean), lws = ls.map(l => l.naturalWidth / l.naturalHeight * LH), gapL = 50;
  let lx = W / 2 + (lws.reduce((p, q) => p + q, 0) + gapL * (ls.length - 1)) / 2;
  ls.forEach((lg, i) => { lx -= lws[i]; x.drawImage(lg, lx, 60, lws[i], LH); lx -= gapL; });
  x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.font = '900 110px Tajawal'; x.fillStyle = CC; x.save(); x.shadowColor = 'rgba(91,63,140,.25)'; x.shadowOffsetY = 5; x.fillText('شهادة شكر وتقدير', W / 2, 320); x.restore();
  // سطر فيه نص وخانات (تظهر فارغة إذا لم تُضف البيانات)
  const row = (y, parts) => {
    x.font = '700 38px Tajawal';
    const ws = parts.map(p => p.pill != null ? p.w : x.measureText(p.t).width), gap = 18, tot = ws.reduce((a, b) => a + b, 0) + gap * (parts.length - 1);
    let r = W / 2 + tot / 2;
    parts.forEach((p, i) => { const w = ws[i];
      if (p.pill != null) { rr(r - w, y - 40, w, 56, 28); x.fillStyle = '#6aab92'; x.fill();
        if (p.pill) { x.fillStyle = '#fff'; x.textAlign = 'center'; let fs = 36; do { x.font = '800 ' + fs + 'px Tajawal'; fs -= 2; } while (x.measureText(p.pill).width > w - 30 && fs > 20); x.fillText(p.pill, r - w / 2, y); } }
      else { x.fillStyle = '#3b2a65'; x.textAlign = 'right'; x.font = '700 38px Tajawal'; x.fillText(p.t, r, y); }
      r -= w + gap; });
    x.textAlign = 'center'; };
  row(430, [{ t: 'يسر إدارة مدرسة' }, { pill: (c.school || '').replace(/^\s*(مدرسة|مدارس)\s+/, ''), w: 360 }, { t: 'أن تتقدم بوافر الشكر والتقدير' }]);
  row(525, [{ t: 'للطالبة' }, { pill: user.name || '', w: 420 }, { t: 'بالصف' }, { pill: GN[grade] + STG(grade), w: 300 }]);
  x.fillStyle = '#3b2a65'; x.font = '600 36px Tajawal';
  x.fillText('وذلك لتميّزها في منصة ' + S.name + ' وحصولها على ' + ar(points()) + ' نقطة', W / 2, 625);
  x.fillText('مع تمنياتنا لها بدوام التوفيق والنجاح', W / 2, 680);
  // التوقيعات
  [[W - 460, 'المعلمة', c.teacher], [460, 'مديرة المدرسة', c.principal]].forEach(([sx, lb, nm]) => {
    x.fillStyle = '#3b2a65'; x.font = '800 36px Tajawal'; x.fillText(lb, sx, 800);
    x.strokeStyle = '#7a5aa8'; x.lineWidth = 5; x.beginPath(); x.moveTo(sx - 140, 822); x.lineTo(sx + 140, 822); x.stroke();
    if (nm) { x.font = '700 38px Tajawal'; x.fillStyle = '#3b2a65'; x.fillText(nm, sx, 880); } });
  x.font = '500 28px Tajawal'; x.fillStyle = '#6b5b8a'; x.fillText(new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long', day: 'numeric' }), W / 2, 950);
}

/* ---------- 🎙️ التسجيل الصوتي: القراءة والاستماع ---------- */
const VDB = () => new Promise(res => { try { const r = indexedDB.open('voice-' + KEY, 1); r.onupgradeneeded = () => r.result.createObjectStore('rec', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } });
const vTx = (mode, fn) => VDB().then(db => db ? new Promise(res => { const t = db.transaction('rec', mode), st = t.objectStore('rec'); const q = fn(st); t.oncomplete = () => res(q && q.result); t.onerror = () => res(null); }) : null);
const vPut = r => vTx('readwrite', st => st.put(r));
const vDel = id => vTx('readwrite', st => st.delete(id));
const vAll = () => vTx('readonly', st => st.getAll()).then(a => (a || []).filter(r => r.grade === grade).sort((x, y) => y.at - x.at));
const b64 = blob => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1]); fr.readAsDataURL(blob); });
const mmss = s => ar(Math.floor(s / 60)) + ':' + ar(String(Math.floor(s % 60)).padStart(2, '0'));
// النصوص: من المادة (voice) أو من الشروحات القصصية
function voiceTexts() {
  const g = G(); if (g.voice && g.voice.length) return g.voice;
  return (g.stories || []).map(s => ({ t: s.title, k: 'قراءة', x: s.scenes.map(c => c[1]).join(' ') }));
}
function driveId(u) { const m = String(u || '').match(/[-\w]{25,}/); return m ? m[0] : ''; }
function sendFileJ(d) { // إرسال ملف وانتظار رابط درايف
  const url = gasUrl(); if (!url) return Promise.resolve(null);
  d = Object.assign({ app: APPNAME, cfgId: SCOPE + ':config', name: user ? user.name : '', role: user ? user.role : '', grade, at: Date.now(), time: new Date().toLocaleString('ar-SA') }, d);
  return fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) }).then(r => r.json()).catch(() => null);
}
// المسجّل
function recorder(title, text, onDone) {
  const m = modal('<h3>🎙️ ' + esc(title) + '</h3>' + (text ? '<div class="vtext">' + esc(text) + '</div>' : '')
    + '<div class="vrec"><div class="vmeter"><i id="vLv"></i></div><div class="vtime" id="vT">٠:٠٠</div>'
    + '<button class="vbtn" id="vGo" title="ابدئي التسجيل">🎙️</button><div class="small" id="vSt">اضغطي الميكروفون وابدئي القراءة بصوت واضح</div>'
    + '<audio id="vA" controls style="display:none;width:100%;margin-top:10px"></audio>'
    + '<div id="vAct" style="display:none;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px"><button class="btn sm" id="vRe">🔁 إعادة</button><button class="btn y sm" id="vOk">💾 حفظ</button></div></div>', () => stop(true));
  const $m = s => m.el.querySelector(s);
  let rec = null, stream = null, chunks = [], t0 = 0, tick = null, blob = null, ac = null, raf = 0;
  const stop = quiet => { try { if (rec && rec.state !== 'inactive') rec.stop(); } catch (e) {} if (stream) stream.getTracks().forEach(t => t.stop()); clearInterval(tick); cancelAnimationFrame(raf); try { if (ac && ac.state !== 'closed') ac.close().catch(() => {}); ac = null; } catch (e) {} if (!quiet) $m('#vGo').classList.remove('on'); };
  $m('#vGo').onclick = async () => {
    if (rec && rec.state === 'recording') { stop(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) { toast('المتصفح لا يدعم التسجيل، جربي متصفح كروم أو سفاري الحديث'); return; }
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { $m('#vSt').textContent = '⚠️ اسمحي للمتصفح باستخدام الميكروفون ثم حاولي مرة أخرى'; return; }
    const mime = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg'].find(x => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x)) || '';
    rec = new MediaRecorder(stream, mime ? { mimeType: mime } : {}); chunks = [];
    rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    rec.onstop = () => { blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }); const a = $m('#vA'); a.src = URL.createObjectURL(blob); a.style.display = 'block'; $m('#vAct').style.display = 'flex'; $m('#vSt').textContent = '✅ استمعي لتسجيلك، ثم احفظيه أو أعيديه'; };
    rec.start(); t0 = Date.now(); $m('#vGo').classList.add('on'); $m('#vGo').textContent = '⏹️'; $m('#vSt').textContent = '🔴 جاري التسجيل… اضغطي للإيقاف'; $m('#vA').style.display = 'none'; $m('#vAct').style.display = 'none';
    tick = setInterval(() => { const s = (Date.now() - t0) / 1000; $m('#vT').textContent = mmss(s); if (s >= 180) { stop(); toast('الحد الأقصى ٣ دقائق'); } }, 250);
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); const an = ac.createAnalyser(); an.fftSize = 256; ac.createMediaStreamSource(stream).connect(an); const buf = new Uint8Array(an.frequencyBinCount);
      const loop = () => { an.getByteTimeDomainData(buf); let mx = 0; for (const v of buf) mx = Math.max(mx, Math.abs(v - 128)); $m('#vLv').style.width = Math.min(100, mx * 1.6) + '%'; raf = requestAnimationFrame(loop); }; loop(); } catch (e) {}
    rec.addEventListener('stop', () => { $m('#vGo').textContent = '🎙️'; $m('#vGo').classList.remove('on'); });
  };
  $m('#vRe').onclick = () => { blob = null; $m('#vA').style.display = 'none'; $m('#vAct').style.display = 'none'; $m('#vT').textContent = '٠:٠٠'; $m('#vGo').click(); };
  $m('#vOk').onclick = async () => { if (!blob) return; $m('#vOk').disabled = true; await onDone(blob, (Date.now() - t0) / 1000); m.close(); };
}
async function sendVoice(r) {
  if (!gasUrl()) { toast('⚠️ لم تُربط المنصة بقوقل بعد — التسجيل محفوظ في جهازك'); return false; }
  if (r.blob.size > 12 * 1024 * 1024) { toast('التسجيل كبير جداً'); return false; }
  toast('⏳ جاري الإرسال للمعلمة…');
  const ext = /mp4/.test(r.mime) ? 'm4a' : /ogg/.test(r.mime) ? 'ogg' : 'webm';
  const ok = await send({ col: 'voice', type: 'تسجيل صوتي', detail: r.title, score: mmss(r.dur || 0), file: { name: r.title + '.' + ext, mime: r.mime, data: await b64(r.blob) } });
  localLog({ col: 'voice', type: 'تسجيل صوتي', detail: r.title });
  r.sent = 1; await vPut(r); addPoints(10); cheer('وصل تسجيلك للمعلمة!'); return ok;
}
PAGES.voice = () => {
  const T = voiceTexts(), isT = user.role === 'teacher';
  const models = contentOf('voicemodel').filter(x => +x.data.grade === grade);
  const studs = isT ? allLog().filter(r => r.type === 'تسجيل صوتي').slice(-60).reverse() : [];
  return top('🎙️ التسجيل الصوتي — القراءة والاستماع')
    + '<p style="margin:-6px 0 14px;text-shadow:0 2px 8px #000">اقرئي النص بصوتك وسجّليه، استمعي لنفسك، ثم احفظيه أو أرسليه للمعلمة. ' + (isT ? 'وأنتِ تقدرين تسجلين قراءة نموذجية لكل نص تسمعها الطالبات.' : '') + '</p>'
    + (models.length ? '<div class="sec-title">🎧 استمعي لقراءة المعلمة</div><div class="grid">' + models.map(x => '<div class="gcard tile" data-vm="' + esc(x.id) + '"><span class="ic" style="font-size:34px">🎧</span><h3>' + esc(x.data.title) + '</h3><p>قراءة نموذجية</p></div>').join('') + '</div>' : '')
    + '<div class="sec-title">📖 اختاري نصاً واقرئيه</div><div class="grid">'
    + T.map((x, i) => '<div class="gcard tile" data-vt="' + i + '"><span class="ic" style="font-size:34px">' + (x.k === 'شعر' ? '🪶' : x.k === 'قرآن' ? '📗' : '📖') + '</span><h3>' + esc(x.t) + '</h3><p>' + esc((x.x || '').slice(0, 60)) + '…</p>'
      + '<div class="tags"><span class="tag">🎙️ سجّلي قراءتك</span>' + (isT ? '<span class="tag" data-vmodel="' + i + '">⭐ قراءة نموذجية</span>' : '') + '</div></div>').join('')
    + '<div class="gcard tile" data-vt="free"><span class="ic" style="font-size:34px">🎤</span><h3>تسجيل حر</h3><p>اقرئي أي نص من الكتاب أو سمّعي ما حفظتِ</p></div></div>'
    + '<div class="sec-title">🗂️ تسجيلاتي المحفوظة</div><div id="vMine" class="dcard"><p class="small">⏳ جاري التحميل…</p></div>'
    + (isT ? '<div class="sec-title">📥 تسجيلات الطالبات</div><div class="dcard" style="overflow:auto">' + (studs.length ? '<table class="tb"><tr><th>الطالبة</th><th>النص</th><th>المدة</th><th>الوقت</th><th>الاستماع</th></tr>' + studs.map(r => '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.detail) + '</td><td>' + esc(r.score || '') + '</td><td>' + new Date(r.at).toLocaleString('ar-SA') + '</td><td>' + (r.link ? '<button class="btn sm" data-vl="' + esc(r.link) + '">▶️ استماع</button>' : '<span class="small">يصل في بريدك</span>') + '</td></tr>').join('') + '</table>' : '<p class="small">لا توجد تسجيلات بعد. تصلك تسجيلات الطالبات هنا وفي بريدك بعد ربط المنصة بقوقل.</p>') + '</div>' : '');
};
function playDrive(title, link) { const id = driveId(link); modal('<h3>🎧 ' + esc(title) + '</h3>' + (id ? '<iframe src="https://drive.google.com/file/d/' + id + '/preview" style="width:100%;height:120px;border:0;border-radius:14px;background:#fff"></iframe>' : '') + '<p style="text-align:center;margin-top:8px"><a class="btn sm" href="' + esc(link) + '" target="_blank" rel="noopener">فتح في قوقل درايف</a></p>'); }
AFTER.voice = () => {
  const T = voiceTexts(), isT = user.role === 'teacher';
  const mine = async () => { const L = await vAll(); const box = $('#vMine'); if (!box) return;
    box.innerHTML = L.length ? L.map(r => '<div class="vitem"><div><b>' + esc(r.title) + '</b> <span class="small">' + (r.kind === 'model' ? '⭐ نموذجية — ' : '') + mmss(r.dur || 0) + ' — ' + new Date(r.at).toLocaleDateString('ar-SA') + (r.sent ? ' — ✅ أُرسل' : '') + '</span></div><audio controls preload="none" data-vid="' + r.id + '"></audio><div style="display:flex;gap:6px">' + (r.kind !== 'model' && !r.sent ? '<button class="btn y sm" data-vs="' + r.id + '">📤 إرسال</button>' : '') + '<button class="btn sm" data-vd="' + r.id + '">🗑️</button></div></div>').join('') : '<p class="small">لا توجد تسجيلات محفوظة بعد. اختاري نصاً من الأعلى وابدئي 🎙️</p>';
    box.querySelectorAll('audio[data-vid]').forEach(a => { const r = L.find(x => x.id === a.dataset.vid); if (r) a.src = URL.createObjectURL(r.blob); });
    box.querySelectorAll('[data-vs]').forEach(b => b.onclick = async () => { const r = L.find(x => x.id === b.dataset.vs); if (r) { b.disabled = true; await sendVoice(r); mine(); } });
    box.querySelectorAll('[data-vd]').forEach(b => b.onclick = async () => { if (confirm('حذف التسجيل؟')) { await vDel(b.dataset.vd); mine(); } }); };
  mine();
  const save = (title, kind) => async (blob, dur) => { const r = { id: 'v' + Date.now(), title, kind, grade, name: user.name, at: Date.now(), mime: blob.type, blob, dur }; await vPut(r);
    track('voice', kind === 'model' ? 'قراءة نموذجية' : 'تسجيل محفوظ', title); addPoints(5); confetti(40); applause(1.2); toast('💾 حُفظ التسجيل في التطبيق'); mine();
    if (kind === 'model') { const j = await sendFileJ({ col: 'voice', type: 'قراءة نموذجية', detail: title, file: { name: title + '.webm', mime: blob.type, data: await b64(blob) } });
      if (j && j.link) { saveContent('vm-' + Date.now(), 'voicemodel', { title, link: j.link, grade }); toast('✅ أصبحت القراءة النموذجية متاحة للطالبات'); go('voice'); } else toast('القراءة محفوظة في جهازك — تظهر للطالبات بعد ربط المنصة بقوقل'); }
    else if (gasUrl() && confirm('هل ترسلين التسجيل للمعلمة الآن؟')) { await sendVoice(r); mine(); } };
  document.querySelectorAll('[data-vt]').forEach(c => c.onclick = e => { if (e.target.closest('[data-vmodel]')) return; const k = c.dataset.vt;
    if (k === 'free') recorder('تسجيل حر', '', save('تسجيل حر — ' + new Date().toLocaleDateString('ar-SA'), 'free')); else recorder(T[+k].t, T[+k].x, save(T[+k].t, 'read')); });
  document.querySelectorAll('[data-vmodel]').forEach(b => b.onclick = () => { const x = T[+b.dataset.vmodel]; recorder('قراءة نموذجية: ' + x.t, x.x, save(x.t, 'model')); });
  document.querySelectorAll('[data-vm]').forEach(c => c.onclick = () => { const x = contentOf('voicemodel').find(y => y.id === c.dataset.vm); if (x) { playDrive(x.data.title, x.data.link); track('voice', 'استماع', x.data.title); } });
  document.querySelectorAll('[data-vl]').forEach(b => b.onclick = () => playDrive('تسجيل طالبة', b.dataset.vl));
};

/* ---------- 📊 سجل المتابعة (مثل الإكسل): حضور وغياب ومشاركة ومهام واختبارات والمجموع ---------- */
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
const ATT = ['', '✓', '✗', '⏰']; // حاضرة، غائبة، متأخرة
let regWeek = -1, regView = 'week', regCls = 1;
/* ٤ فصول (شُعب) لكل معلمة — الفصل ١ يستخدم المعرّفات القديمة حفاظاً على البيانات المحفوظة */
const CLS = c => c === 1 ? '' : 'c' + c + '-';
const NCLS = () => Math.max(1, Math.min(8, +((window.APP || {}).classes) || 4));
const clsNames = () => Object.assign({ 1: 'فصل ١', 2: 'فصل ٢', 3: 'فصل ٣', 4: 'فصل ٤', 5: 'فصل ٥', 6: 'فصل ٦', 7: 'فصل ٧', 8: 'فصل ٨' }, (contentAll().find(x => x.id === 'clsnames') || { data: {} }).data);
const regCfg = () => Object.assign({ p: 5, t: 5, q: 10 }, (contentAll().find(x => x.id === 'regcfg') || { data: {} }).data);
function regNames() {
  const c = contentAll().find(x => x.id === CLS(regCls) + 'students');
  if (c && c.data.names && c.data.names.length) return c.data.names;
  if (regCls !== 1) return [];
  const s = new Set(); allLog().forEach(r => { if (r.role === 'student' && r.name && +r.grade === grade) s.add(String(r.name).trim()); });
  return [...s].sort((a, b) => a.localeCompare(b, 'ar'));
}
const regOf = w => (contentAll().find(x => x.id === CLS(regCls) + 'reg-' + sem + '-' + w) || { data: { r: {} } }).data.r || {};
function regRow(r) { const a = r.a || [], v = k => +r[k] || 0; return { pres: a.filter(x => x === '✓' || x === '⏰').length, abs: a.filter(x => x === '✗').length, late: a.filter(x => x === '⏰').length, p: v('p'), t: v('t'), q: v('q') }; }
function regTotals(names) {
  const W = plan(grade).length, cf = regCfg(); const out = {};
  names.forEach(n => out[n] = { pres: 0, abs: 0, late: 0, p: 0, t: 0, q: 0, weeks: 0 });
  for (let w = 0; w < W; w++) { const R = regOf(w); let used = false; names.forEach(n => { if (R[n]) { used = true; const x = regRow(R[n]); Object.keys(x).forEach(k => out[n][k] += x[k]); } }); if (used) names.forEach(n => out[n].weeks++); }
  names.forEach(n => { const o = out[n], wk = Math.max(1, o.weeks); o.maxP = cf.p * wk; o.maxT = cf.t * wk; o.maxQ = cf.q * wk; o.sum = o.p + o.t + o.q; o.max = o.maxP + o.maxT + o.maxQ; o.pct = o.max ? Math.round(o.sum / o.max * 100) : 0; });
  return out;
}
function regTable(names, w, print) {
  const R = regOf(w), cf = regCfg();
  const head = '<tr><th class="xn">م</th><th class="xname">اسم الطالبة</th>' + DAYS.map((d, i) => '<th class="xd" data-day="' + i + '" title="اضغطي لتحضير الجميع">' + d + '</th>').join('')
    + '<th class="xs">الحضور</th><th class="xs">الغياب</th><th class="xs">التأخر</th><th class="xs">المشاركة<br><small>/' + ar(cf.p) + '</small></th><th class="xs">المهام<br><small>/' + ar(cf.t) + '</small></th><th class="xs">الاختبارات<br><small>/' + ar(cf.q) + '</small></th><th class="xs xt">المجموع<br><small>/' + ar(cf.p + cf.t + cf.q) + '</small></th></tr>';
  const rows = names.map((n, i) => { const r = R[n] || {}, a = r.a || [], x = regRow(r);
    return '<tr data-n="' + esc(n) + '"><td class="xn">' + ar(i + 1) + '</td><td class="xname">' + esc(n) + '</td>' + DAYS.map((d, k) => '<td class="xa ' + ({ '✓': 'ok', '✗': 'no', '⏰': 'lt' }[a[k]] || '') + '" data-k="' + k + '">' + (a[k] || '') + '</td>').join('')
      + '<td class="xc">' + ar(x.pres) + '</td><td class="xc no">' + ar(x.abs) + '</td><td class="xc">' + ar(x.late) + '</td>'
      + ['p', 't', 'q'].map(k => print ? '<td class="xc">' + (r[k] == null || r[k] === '' ? '' : ar(r[k])) + '</td>' : '<td><input class="xin" type="number" min="0" max="' + cf[k] + '" data-f="' + k + '" value="' + esc(r[k] == null ? '' : r[k]) + '"></td>').join('')
      + '<td class="xc xt">' + ar(x.p + x.t + x.q) + '</td></tr>'; }).join('');
  return '<table class="xsheet">' + head + (rows || '<tr><td colspan="14" class="empty">أضيفي أسماء الطالبات من زر «👩‍🎓 الطالبات»</td></tr>') + '</table>';
}
function regTotalTable(names) {
  const T = regTotals(names);
  return '<table class="xsheet"><tr><th class="xn">م</th><th class="xname">اسم الطالبة</th><th class="xs">أيام الحضور</th><th class="xs">أيام الغياب</th><th class="xs">التأخر</th><th class="xs">المشاركة</th><th class="xs">المهام</th><th class="xs">الاختبارات</th><th class="xs xt">المجموع</th><th class="xs xt">النسبة</th><th class="xs">التقدير</th></tr>'
    + (names.map((n, i) => { const o = T[n]; const est = o.pct >= 90 ? 'ممتازة' : o.pct >= 80 ? 'جيد جداً' : o.pct >= 65 ? 'جيدة' : o.pct >= 50 ? 'مقبولة' : o.sum ? 'تحتاج متابعة' : '—';
      return '<tr><td class="xn">' + ar(i + 1) + '</td><td class="xname">' + esc(n) + '</td><td class="xc">' + ar(o.pres) + '</td><td class="xc no">' + ar(o.abs) + '</td><td class="xc">' + ar(o.late) + '</td><td class="xc">' + ar(o.p) + ' / ' + ar(o.maxP) + '</td><td class="xc">' + ar(o.t) + ' / ' + ar(o.maxT) + '</td><td class="xc">' + ar(o.q) + ' / ' + ar(o.maxQ) + '</td><td class="xc xt">' + ar(o.sum) + ' / ' + ar(o.max) + '</td><td class="xc xt">' + ar(o.pct) + '٪</td><td class="xc">' + est + '</td></tr>'; }).join('') || '<tr><td colspan="11" class="empty">لا توجد طالبات بعد</td></tr>') + '</table>';
}
PAGES.register = () => {
  if (regWeek < 0) { const cw = currentWeek(sem); regWeek = cw >= 0 ? cw : 0; }
  const names = regNames(), W = plan(grade);
  return top('📊 سجل المتابعة والدرجات')
    + '<div class="grades" style="margin-bottom:12px">' + [1, 2].map(s => '<button data-rsem="' + s + '" class="' + (s === sem ? 'on' : '') + '">الفصل ' + (s === 1 ? 'الأول' : 'الثاني') + '</button>').join('') + '<button data-rv="week" class="' + (regView === 'week' ? 'on' : '') + '">📅 الأسبوع</button><button data-rv="total" class="' + (regView === 'total' ? 'on' : '') + '">∑ المجموع الكلي</button></div>'
    + '<div class="grades" style="margin-bottom:12px">' + Array.from({ length: NCLS() }, (_, k) => k + 1).map(c => '<button data-rcls="' + c + '" class="' + (c === regCls ? 'on' : '') + '">🏫 ' + esc(clsNames()[c]) + '</button>').join('') + '</div>'
    + '<div class="dcard"><div class="xbar">' + (regView === 'week' ? '<select class="fld" id="rW" style="max-width:420px;margin:0">' + W.map((w, i) => '<option value="' + i + '"' + (i === regWeek ? ' selected' : '') + '>الأسبوع ' + ar(i + 1) + (weekDate(sem, i) ? ' (' + weekDate(sem, i) + ')' : '') + ' — ' + esc(w[0]) + '</option>').join('') + '</select>' : '')
    + '<button class="btn sm" id="rStu">👩‍🎓 الطالبات (' + ar(names.length) + ')</button><button class="btn sm" id="rCfg">⚙️ الدرجات</button>' + (regView === 'week' ? '<button class="btn sm" id="rAll">✓ تحضير الجميع اليوم</button>' : '')
    + '<button class="btn g sm" id="rPrint">🖨️ طباعة</button><button class="btn y sm" id="rXls">📥 تحميل Excel</button><button class="btn p sm" id="rMail">📧 لإيميلي</button></div>'
    + '<p class="small" style="margin:6px 0">' + (regView === 'week' ? 'اضغطي خانة اليوم للتبديل: ✓ حاضرة ← ✗ غائبة ← ⏰ متأخرة. اكتبي درجات المشاركة والمهام والاختبارات، ويُحفظ كل شيء تلقائياً.' : 'المجموع الكلي يُحسب تلقائياً من كل أسابيع الفصل.') + '</p>'
    + '<div class="xwrap">' + (regView === 'week' ? regTable(names, regWeek) : regTotalTable(names)) + '</div></div>';
};
let regTimer = 0;
function regSave(w, R) { clearTimeout(regTimer); regTimer = setTimeout(() => { saveContent(CLS(regCls) + 'reg-' + sem + '-' + w, 'register', { r: R, w, sem, cls: regCls }); toast('💾 حُفظ'); }, 700); }
AFTER.register = () => {
  const names = regNames(); const R = JSON.parse(JSON.stringify(regOf(regWeek)));
  const rowOf = n => (R[n] = R[n] || { a: ['', '', '', '', ''] });
  const recalc = tr => { const x = regRow(R[tr.dataset.n] || {}); const c = tr.querySelectorAll('.xc'); c[0].textContent = ar(x.pres); c[1].textContent = ar(x.abs); c[2].textContent = ar(x.late); c[3].textContent = ar(x.p + x.t + x.q); };
  document.querySelectorAll('[data-rsem]').forEach(b => b.onclick = () => { sem = +b.dataset.rsem; regWeek = -1; go('register'); });
  document.querySelectorAll('[data-rv]').forEach(b => b.onclick = () => { regView = b.dataset.rv; go('register'); });
  document.querySelectorAll('[data-rcls]').forEach(b => b.onclick = () => { regCls = +b.dataset.rcls; go('register'); });
  const sel = $('#rW'); if (sel) sel.onchange = () => { regWeek = +sel.value; go('register'); };
  document.querySelectorAll('.xsheet td.xa').forEach(td => td.onclick = () => { const tr = td.closest('tr'), r = rowOf(tr.dataset.n), k = +td.dataset.k;
    r.a[k] = ATT[(ATT.indexOf(r.a[k] || '') + 1) % ATT.length]; td.textContent = r.a[k]; td.className = 'xa ' + ({ '✓': 'ok', '✗': 'no', '⏰': 'lt' }[r.a[k]] || ''); recalc(tr); regSave(regWeek, R); });
  document.querySelectorAll('.xsheet th.xd').forEach(th => th.onclick = () => { const k = +th.dataset.day; names.forEach(n => { const r = rowOf(n); if (!r.a[k]) r.a[k] = '✓'; }); regSave(regWeek, R); setTimeout(() => go('register'), 750); });
  const all = $('#rAll'); if (all) all.onclick = () => { const k = Math.min(4, Math.max(0, new Date().getDay())); names.forEach(n => { const r = rowOf(n); if (!r.a[k]) r.a[k] = '✓'; }); regSave(regWeek, R); toast('✓ تم تحضير الجميع ليوم ' + DAYS[k]); setTimeout(() => go('register'), 750); };
  document.querySelectorAll('.xsheet .xin').forEach(inp => inp.oninput = () => { const tr = inp.closest('tr'), r = rowOf(tr.dataset.n); const mx = +inp.max || 100; let v = inp.value === '' ? '' : Math.max(0, Math.min(mx, +inp.value)); if (v !== '' && +inp.value !== v) inp.value = v; r[inp.dataset.f] = v; recalc(tr); regSave(regWeek, R); });
  $('#rStu').onclick = () => { const m = modal('<h3>👩‍🎓 أسماء الطالبات — ' + esc(clsNames()[regCls]) + '</h3><label>اسم الفصل (مثال: ٥/١ أو خامس أ)</label><input class="fld" id="rCn" value="' + esc(clsNames()[regCls]) + '"><p class="small">اكتبي أو الصقي الأسماء (اسم في كل سطر) — يمكنك نسخها من نظام نور أو من ملف إكسل.</p><textarea class="fld" id="rN" style="min-height:260px">' + esc(regNames().join('\n')) + '</textarea><button class="btn y" id="rNs">💾 حفظ الأسماء</button>');
    m.el.querySelector('#rNs').onclick = () => { const L = m.el.querySelector('#rN').value.split(/\n|،|,/).map(s => s.trim()).filter(Boolean); saveContent(CLS(regCls) + 'students', 'students', { names: [...new Set(L)] }); const cn = m.el.querySelector('#rCn').value.trim(); if (cn) { const o = clsNames(); o[regCls] = cn; saveContent('clsnames', 'clsnames', o); } m.close(); toast('✅ حُفظت ' + ar(L.length) + ' طالبة'); go('register'); }; };
  $('#rCfg').onclick = () => { const c = regCfg(); const m = modal('<h3>⚙️ الدرجة العظمى لكل أسبوع</h3><div class="form"><label>المشاركة</label><input class="fld" type="number" id="cP" value="' + c.p + '"><label>المهام والواجبات</label><input class="fld" type="number" id="cT" value="' + c.t + '"><label>الاختبارات القصيرة</label><input class="fld" type="number" id="cQ" value="' + c.q + '"><button class="btn y" id="cS">💾 حفظ</button></div>');
    m.el.querySelector('#cS').onclick = () => { saveContent('regcfg', 'regcfg', { p: +m.el.querySelector('#cP').value || 0, t: +m.el.querySelector('#cT').value || 0, q: +m.el.querySelector('#cQ').value || 0 }); m.close(); go('register'); }; };
  const body = () => regView === 'week' ? '<p style="margin:4px 0">الأسبوع ' + ar(regWeek + 1) + (weekDate(sem, regWeek) ? ' (' + weekDate(sem, regWeek) + ')' : '') + ' — ' + esc(plan(grade)[regWeek][0]) + '</p>' + regTable(names, regWeek, true) : regTotalTable(names);
  const title = () => (regView === 'week' ? 'سجل المتابعة الأسبوعي' : 'سجل المتابعة — المجموع الكلي') + ' — ' + clsNames()[regCls];
  $('#rPrint').onclick = () => doPrint(header(title()) + '<style>.xsheet{border-collapse:collapse;width:100%;font-size:12px}.xsheet th,.xsheet td{border:1px solid #444;padding:4px;text-align:center}.xsheet th{background:#e2efda}</style>' + body() + sign());
  $('#rMail').onclick = () => mailMe(title(), header(title()) + body().replace(/<table class="xsheet">/g, '<table border="1" cellpadding="5" style="border-collapse:collapse;text-align:center">'));
  $('#rXls').onclick = () => { // ملف إكسل (CSV بترميز يفتح العربية)
    const rows = [];
    if (regView === 'week') { const R0 = regOf(regWeek), cf = regCfg(); rows.push(['م', 'اسم الطالبة'].concat(DAYS, ['الحضور', 'الغياب', 'التأخر', 'المشاركة /' + cf.p, 'المهام /' + cf.t, 'الاختبارات /' + cf.q, 'المجموع']));
      names.forEach((n, i) => { const r = R0[n] || {}, a = r.a || [], x = regRow(r); rows.push([i + 1, n].concat(DAYS.map((d, k) => ({ '✓': 'حاضرة', '✗': 'غائبة', '⏰': 'متأخرة' }[a[k]] || '')), [x.pres, x.abs, x.late, r.p ?? '', r.t ?? '', r.q ?? '', x.p + x.t + x.q])); }); }
    else { const T = regTotals(names); rows.push(['م', 'اسم الطالبة', 'أيام الحضور', 'أيام الغياب', 'التأخر', 'المشاركة', 'المهام', 'الاختبارات', 'المجموع', 'من', 'النسبة %']);
      names.forEach((n, i) => { const o = T[n]; rows.push([i + 1, n, o.pres, o.abs, o.late, o.p, o.t, o.q, o.sum, o.max, o.pct]); }); }
    const csv = '﻿' + rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'سجل المتابعة - ' + S.name + ' - الصف ' + GN[grade] + ' - ' + clsNames()[regCls] + (regView === 'week' ? ' - الأسبوع ' + (regWeek + 1) : ' - المجموع') + '.csv'; a.click(); toast('📥 تم تحميل ملف Excel'); };
};

/* ═══ عروض الدروس التفاعلية (الفصل الدراسي الثاني) ═══
   G().lessons2 = [{ week: 1, title: 'اسم الدرس', unit: 'الوحدة', ppt: 'ملف.pptx',
     slides: [{ h: 'عنوان', t: 'نص', img: 'l5/s2/..jpg', au: 'l5/s2/..mp3' } | { q: 'سؤال', o: ['أ','ب','ج'], a: 0, img, au }] }] */
const lessons2 = () => (G().lessons2 || []).slice().sort((a, b) => (a.weeks ? a.weeks[0] : a.week) - (b.weeks ? b.weeks[0] : b.week));
const artUrl = p => !p ? '' : (/^(https?:|\.\.\/|\/)/.test(p) ? p : '../ibtidai/art/' + p);
/* عارض داخل المنصة: يفتح عرض الدرس أو التجربة داخل الصفحة نفسها */
const embedUrl = u => u + (u.includes('?') ? '&' : '?') + 'embed=1';
function innerView(title, src, backTxt, extra) {
  return '<div class="top inner-top"><button class="btn g sm" id="inBack">→ ' + backTxt + '</button><h2>' + title + '</h2>' + (extra || '') + '<button class="btn g sm" id="inFull" title="ملء الشاشة">⛶</button></div>'
    + '<div class="inframe"><iframe id="inF" src="' + embedUrl(src) + '" allow="autoplay; fullscreen" allowfullscreen title="' + esc(title.replace(/<[^>]+>/g, '')) + '"></iframe></div>';
}
function bindInner(key) {
  const b = document.getElementById('inBack'); if (!b) return false;
  b.onclick = () => { INNER[key] = null; render(); };
  document.getElementById('inFull').onclick = () => { const f = document.getElementById('inF'); (f.requestFullscreen || f.webkitRequestFullscreen || (() => { })).call(f); };
  document.querySelectorAll('[data-inlab]').forEach(x => x.onclick = () => { const i = +x.dataset.inlab; INNER.lessons = null; INNER.lab = i; go('lab', true); });
  return true;
}
PAGES.lessons = () => {
  const L = lessons2(), cw = currentWeek(2);
  if (INNER.lessons != null && L[INNER.lessons]) { const l = L[INNER.lessons], i = INNER.lessons; return innerView('🖥️ ' + esc(l.title), l.url, 'كل الدروس', l.lab ? '<button class="btn sm" data-inlab="' + i + '">🔬 تجربة 3D</button>' : ''); }
  const head = top('🖥️ عروض الدروس التفاعلية — الفصل الدراسي الثاني');
  if (!L.length) return head + '<div class="dcard" style="text-align:center;padding:40px"><div style="font-size:60px">🖥️</div><h3>عروض الفصل الدراسي الثاني قيد الإعداد</h3><p class="small">لكل درس عرض تفاعلي بالصوت والصورة، مع اسم الدرس والتاريخ والأسبوع.</p></div>';
  const wk = l => l.weeks ? l.weeks.map(ar).join(' – ') : ar(l.week), w0 = l => (l.weeks ? l.weeks[0] : l.week) - 1, isNow = l => (l.weeks || [l.week]).some(w => w - 1 === cw);
  return head + '<div class="grid big">' + L.map((l, i) => '<div class="gcard tile lcard' + (isNow(l) ? ' now' : '') + '" data-ls="' + i + '">'
    + ((l.img || (l.slides && l.slides[0] && l.slides[0].img)) ? '<div class="stthumb" style="background-image:url(\'' + (l.img || artUrl(l.slides[0].img)) + '\')"><b>🖥️</b></div>' : '<span class="ic">🖥️</span>')
    + '<div class="lmeta"><span>الأسبوع ' + wk(l) + '</span><span>' + (weekDate(2, w0(l)) || '') + '</span></div>'
    + '<h3>' + esc(l.title) + '</h3><p>' + esc(l.unit || '') + '</p><div class="tags"><span class="tag">▶ ' + ar(l.n || (l.slides || []).length) + ' شريحة</span><span class="tag">🔊 بالصوت</span>' + (l.sims ? '<span class="tag">🧪 محاكاة</span>' : '') + (l.lab ? '<span class="tag labtag" data-lab="' + i + '">🔬 تجربة 3D</span>' : '') + (isNow(l) ? '<span class="tag" style="background:#ffd84d;color:#222">📍 هذا الأسبوع</span>' : '') + '</div></div>').join('') + '</div>';
};
AFTER.lessons = () => {
  if (bindInner('lessons')) return;
  document.querySelectorAll('[data-ls]').forEach(t => t.onclick = () => { const i = +t.dataset.ls, l = lessons2()[i]; if (l.url) { INNER.lessons = i; render(); $('#main').scrollTop = 0; } else playLesson(l); });
  document.querySelectorAll('[data-lab]').forEach(t => t.onclick = e => { e.stopPropagation(); INNER.lab = +t.dataset.lab; go('lab', true); });
};
function playLesson(l) {
  let i = 0, au = null, auto = true;
  const m = modal('<div class="lhdr"><div><small>الدرس</small><b>' + esc(l.title) + '</b></div><div><small>الأسبوع</small><b>' + ar(l.week) + '</b></div><div><small>التاريخ</small><b>' + (weekDate(2, l.week - 1) || '—') + '</b></div></div>'
    + '<div class="lslide"></div><div class="bar"><i></i></div>'
    + '<div class="lctl"><button class="btn g sm" id="lPrev">→ السابق</button><button class="btn sm" id="lAu">🔊 استمعي</button><button class="btn sm" id="lAuto">⏯️ تلقائي</button><span id="lNum"></span>'
    + (l.ppt ? '<a class="btn sm" href="' + artUrl(l.ppt) + '" download>📥 PowerPoint</a>' : '') + '<button class="btn g sm" id="lNext">التالي ←</button></div>', () => { if (au) au.pause(); });
  m.el.querySelector('.dcard').classList.add('lbox');
  const box = m.el.querySelector('.lslide');
  const play = () => { if (au) { au.pause(); au = null; } const s = l.slides[i]; if (!s.au) return; au = new Audio(artUrl(s.au)); au.onended = () => { if (auto && !s.q && i < l.slides.length - 1) { i++; show(); } }; au.play().catch(() => {}); };
  const show = () => {
    const s = l.slides[i];
    box.innerHTML = (s.img ? '<div class="limg" style="background-image:url(\'' + artUrl(s.img) + '\')"></div>' : '')
      + '<div class="ltx">' + (s.q ? '<h3>❓ ' + esc(s.q) + '</h3><div class="lopts">' + s.o.map((o, k) => '<button class="lopt" data-k="' + k + '">' + esc(o) + '</button>').join('') + '</div>'
        : (s.h ? '<h3>' + esc(s.h) + '</h3>' : '') + '<p>' + esc(s.t || '').replace(/\n/g, '<br>') + '</p>') + '</div>';
    box.className = 'lslide' + (s.img ? '' : ' noimg'); void box.offsetWidth; box.classList.add('in');
    m.el.querySelector('.bar i').style.width = ((i + 1) / l.slides.length * 100) + '%';
    m.el.querySelector('#lNum').textContent = ar(i + 1) + ' / ' + ar(l.slides.length);
    box.querySelectorAll('.lopt').forEach(b => b.onclick = () => { const ok = +b.dataset.k === s.a; b.classList.add(ok ? 'ok' : 'no'); if (ok) { box.querySelectorAll('.lopt').forEach(x => x.disabled = true); applause(1.4); toast('👏 أحسنتِ!'); } else toast('حاولي مرة أخرى 💪'); });
    play();
  };
  m.el.querySelector('#lPrev').onclick = () => { if (i > 0) { i--; show(); } };
  m.el.querySelector('#lNext').onclick = () => { if (i < l.slides.length - 1) { i++; show(); } else { if (au) au.pause(); applause(2); m.close(); toast('🎉 انتهى العرض'); } };
  m.el.querySelector('#lAu').onclick = play;
  const ab = m.el.querySelector('#lAuto'); ab.onclick = () => { auto = !auto; ab.classList.toggle('y', auto); toast(auto ? '⏯️ التنقل التلقائي مفعّل' : '⏸️ التنقل يدوي'); }; ab.classList.add('y');
  show();
}

/* المختبر ثلاثي الأبعاد (يُفعَّل بـ APP.lab) */
PAGES.lab = () => {
  const L = lessons2();
  if (INNER.lab != null && L[INNER.lab] && L[INNER.lab].lab) { const l = L[INNER.lab]; return innerView('🔬 ' + esc(l.labt || l.title), l.lab, 'كل التجارب', '<span class="tag">درس: ' + esc(l.title) + '</span>'); }
  return top('🔬 المختبر ثلاثي الأبعاد') + '<div class="dcard" style="padding:16px 20px"><b>🔬 مختبر العلوم ثلاثي الأبعاد</b><p class="small" style="margin:6px 0 0">لكل درس تجربة عملية بأدوات حقيقية: اسحبي الأداة أو اضغطي عليها، واتبعي الخطوات، واسمعي أصوات التفاعل، ثم أجيبي عن أسئلة «ماذا تعلّمنا؟». اختاري التجربة:</p></div>'
    + '<div class="grid big" style="margin-top:12px">' + L.map((l, i) => l.lab ? '<div class="gcard tile lcard" data-lb="' + i + '">' + (l.img ? '<div class="stthumb" style="background-image:url(\'' + l.img + '\')"><b>🔬</b></div>' : '') + '<div class="lmeta"><span>الأسبوع ' + (l.weeks || [l.week]).map(ar).join(' – ') + '</span></div><h3>' + esc(l.labt || l.title) + '</h3><p>' + esc(l.title) + '</p></div>' : '').join('') + '</div>';
};
window.addEventListener('message', e => {
  if (e.origin !== location.origin || !e.data) return; const d = e.data, L = lessons2();
  if (d.openLab) { const i = L.findIndex(l => l.id === d.openLab); if (i >= 0) { INNER.lessons = null; INNER.lab = i; go('lab', true); } }
  if (d.openLesson) { const i = L.findIndex(l => l.id === d.openLesson); if (i >= 0) { INNER.lab = null; INNER.lessons = i; go('lessons', true); } }
  if (d.closeInner && INNER[page] !== undefined) { INNER[page] = null; render(); }
});
AFTER.lab = () => { if (bindInner('lab')) return; document.querySelectorAll('[data-lb]').forEach(t => t.onclick = () => { INNER.lab = +t.dataset.lb; render(); $('#main').scrollTop = 0; }); };
/* لعبة «معركة القواعد 3D» (تُفعَّل بـ APP.fps) */
PAGES.fps = () => top('🎯 معركة القواعد 3D') + '<div class="dcard" style="text-align:center;padding:26px"><img src="' + ic3d('fps') + '" alt="" style="width:120px;height:120px;filter:drop-shadow(0 8px 16px rgba(0,0,0,.4))"><h2 style="margin:8px 0">معركة القواعد 3D</h2><p>لعبة تصويب تعليمية بمنظور الشخص الأول: طهّري القاعدة من الطائرات الآلية، واختاري صندوق الإمداد الذي يحمل الإجابة الصحيحة لتفتحي أسلحة جديدة ودرعاً.</p><p class="small">🔫 بندقية هجومية · 💥 خرطوش · 🔭 قنّاصة · ⚙️ رشاش خفيف — تعمل على الحاسوب والجوال والآيباد</p><a class="btn" href="' + A.fps + '" style="display:inline-block;font-size:20px;padding:14px 34px;margin-top:8px">▶ ابدئي المعركة</a><p class="small" style="margin-top:14px">تصميم وإعداد المعلمة ' + esc(A.teacher || '') + ' — منصة الداعم التعليمي</p></div>';

/* الإحصائيات وقياس الأثر */
PAGES.stats = () => {
  const L = allLog(), c = counts();
  const res = L.filter(r => r.col === 'results'); const pct = r => { const m = String(r.score).match(/(\d+)\s*\/\s*(\d+)/); return m ? +m[1] / +m[2] : null; };
  const ps = res.map(pct).filter(v => v != null); const avg = ps.length ? Math.round(ps.reduce((a, b) => a + b, 0) / ps.length * 100) : 0;
  const act = L.filter(r => r.col === 'activity' || r.col === 'results' || r.col === 'game' || r.col === 'homework');
  const by = k => L.filter(r => r.type === k).length;
  const students = new Set(L.filter(r => (r.role === 'student' || r.role === 'طالبة') && r.name).map(r => r.name)).size;
  const activeStu = new Set(act.filter(r => r.name).map(r => r.name)).size;
  const impact = students ? Math.round(activeStu / students * 100) : 0;
  const perG = GRADES.map(g => L.filter(r => r.col === 'visits' && +r.grade === g).length); const mx = Math.max(1, ...perG);
  const days = {}; L.filter(r => r.col === 'visits').forEach(r => { const d = new Date(r.at).toISOString().slice(5, 10); days[d] = (days[d] || 0) + 1; });
  const dk = Object.keys(days).sort().slice(-10), dm = Math.max(1, ...dk.map(k => days[k]));
  return top('📊 الإحصائيات وقياس الأثر') + countersHTML()
    + '<div class="sec-title">🎯 مؤشرات الأثر</div><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">'
    + [['📝', res.length, 'اختبار وورقة عمل', 'sheets'], ['💯', avg + '%', 'متوسط الدرجات', 'stats'], ['🎮', by('لعبة'), 'جولة لعب', 'game'], ['🎬', by('قصة'), 'مشاهدة قصة', 'stories'], ['📤', by('واجب'), 'واجب مُرسل', 'homework'], ['🚀', impact + '%', 'نسبة الطالبات النشطات', 'total']]
      .map(x => '<div class="gcard counter"><div class="ic" data-k="' + (x[3] || '') + '">' + x[0] + '</div><b>' + ar(x[1]) + '</b><span>' + x[2] + '</span></div>').join('') + '</div>'
    + '<div class="grid big" style="margin-top:14px"><div class="dcard"><h3>الدخول حسب الصف</h3><br>' + perG.map((n, i) => '<div style="display:flex;gap:8px;align-items:center;margin:7px 0"><span style="width:60px;font-size:13px">' + GN[GRADES[i]] + '</span><div class="bar" style="flex:1;height:14px"><i style="width:' + (n / mx * 100) + '%"></i></div><b style="width:34px">' + ar(n) + '</b></div>').join('') + '</div>'
    + '<div class="dcard"><h3>الدخول اليومي</h3><br><div style="display:flex;align-items:flex-end;gap:6px;height:160px">' + (dk.length ? dk.map(k => '<div style="flex:1;text-align:center;font-size:10px"><div style="height:' + (days[k] / dm * 130) + 'px;background:linear-gradient(var(--acc2),var(--acc));border-radius:6px 6px 2px 2px"></div>' + k + '</div>').join('') : '<div class="empty" style="width:100%">لا بيانات بعد</div>') + '</div></div></div>'
    + (user.role === 'teacher' ? '<div class="sec-title">🧾 آخر النتائج</div><div class="dcard" style="overflow:auto"><table class="tb"><tr><th>الاسم</th><th>الصف</th><th>النشاط</th><th>النتيجة</th><th>الوقت</th></tr>'
      + (res.slice(-30).reverse().map(r => '<tr><td>' + esc(r.name) + '</td><td>' + esc(GN[r.grade] || r.grade) + '</td><td>' + esc(r.type + ' ' + (r.detail || '')) + '</td><td>' + esc(r.score) + '</td><td>' + new Date(r.at).toLocaleString('ar-SA') + '</td></tr>').join('') || '<tr><td colspan="5" class="empty">لا نتائج بعد</td></tr>') + '</table></div>' : '')
    + '<p class="small" style="text-shadow:0 1px 6px #000">' + (remote ? 'البيانات مباشرة من جدول قوقل لكل الأجهزة.' : 'تُعرض بيانات هذا الجهاز فقط حتى تُربط المنصة بقوقل.') + '</p>';
};
AFTER.stats = countUp;


/* ---------- درجات الواجبات ---------- */
const subId = r => 'gr-' + String(r.name || '').replace(/\s+/g, '_') + '-' + r.at;
function gradeOf(r) { const c = contentAll().find(x => x.id === subId(r)); return c ? c.data : null; }
function header(title) {
  const c = cfg();
  return '<table style="width:100%;font-size:13px;margin-bottom:8px"><tr><td style="text-align:right">المملكة العربية السعودية<br>وزارة التعليم<br>' + esc(c.school || 'المدرسة: ...............') + '</td>'
    + '<td style="text-align:center"><b style="font-size:18px">' + esc(title) + '</b><br>' + esc(S.name) + ' — الصف ' + GN[grade] + STG(grade) + '</td>'
    + '<td style="text-align:left">العام الدراسي ١٤٤٨هـ<br>الفصل الدراسي ' + (sem === 1 ? 'الأول' : 'الثاني') + '<br>المعلمة: ' + esc(c.teacher || '...............') + '</td></tr></table>';
}
function sign() { const c = cfg(); return '<table style="width:100%;margin-top:28px;font-size:14px"><tr><td>المعلمة: ' + esc(c.teacher || '...............') + '<br>التوقيع: ...............</td><td style="text-align:left">مديرة المدرسة: ' + esc(c.principal || '...............') + '<br>التوقيع: ...............</td></tr></table>'; }
function doPrint(html) { let p = $('#printArea'); if (!p) { p = document.createElement('div'); p.id = 'printArea'; document.body.appendChild(p); } p.innerHTML = '<div style="font-family:Tajawal,Arial;direction:rtl">' + html + '</div>'; setTimeout(() => print(), 250); }
async function mailMe(subject, html) {
  const c = cfg(); if (!gasUrl()) { toast('اربطي المنصة بقوقل أولاً من لوحة المعلمة'); return; }
  if (!c.email) { toast('اكتبي إيميلك في لوحة المعلمة أولاً'); return; }
  toast('⏳ جاري الإرسال...');
  await send({ action: 'mail', key: A.teacherCode || '2026', subject: subject + ' — ' + APPNAME, html: '<div dir="rtl" style="font-family:Tahoma">' + html + '</div>' });
  toast('📧 أُرسل إلى ' + c.email);
}
function gradesTable(subs, editable) {
  return '<table class="tb" border="1" style="border-collapse:collapse;width:100%"><tr><th>م</th><th>الطالبة</th><th>الواجب</th><th>تاريخ التسليم</th><th>الملف</th><th>الدرجة</th><th>ملاحظة</th>' + (editable ? '<th></th>' : '') + '</tr>'
    + (subs.map((r, i) => { const g = gradeOf(r) || {}; const id = subId(r);
      return '<tr><td>' + ar(i + 1) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.detail) + '</td><td>' + new Date(r.at).toLocaleDateString('ar-SA') + '</td><td>' + (r.link ? '<a href="' + esc(r.link) + '" target="_blank">📄 فتح</a>' : '—') + '</td>'
        + (editable ? '<td style="white-space:nowrap"><input class="fld" style="width:64px;margin:0;padding:6px" type="number" min="0" data-sc="' + esc(id) + '" value="' + esc(g.score == null ? '' : g.score) + '"> / <input class="fld" style="width:54px;margin:0;padding:6px" type="number" min="1" data-mx="' + esc(id) + '" value="' + esc(g.max || 10) + '"></td><td><input class="fld" style="margin:0;padding:6px" data-nt="' + esc(id) + '" value="' + esc(g.note || '') + '" placeholder="ممتازة 🌟"></td><td><button class="btn y sm" data-sv="' + esc(id) + '" data-i="' + i + '">💾</button></td>'
          : '<td>' + (g.score == null ? '—' : esc(g.score) + ' / ' + esc(g.max || 10)) + '</td><td>' + esc(g.note || '') + '</td>') + '</tr>'; }).join('') || '<tr><td colspan="8" class="empty">لا توجد واجبات مستلمة بعد</td></tr>') + '</table>';
}
PAGES.grades = () => {
  const subs = allLog().filter(r => r.type === 'واجب' && (!LOCK || +r.grade === grade || !r.grade));
  const done = subs.filter(r => gradeOf(r)).length;
  return top('💯 درجات الواجبات') + '<div class="dcard"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px"><span class="tag">📥 ' + ar(subs.length) + ' واجب مستلم</span><span class="tag">✅ ' + ar(done) + ' مُصحَّح</span><span style="flex:1"></span><button class="btn g sm" id="grPrint">🖨️ طباعة كشف الدرجات</button><button class="btn p sm" id="grMail">📧 إرسال الكشف لإيميلي</button></div><div style="overflow:auto">' + gradesTable(subs, true) + '</div><p class="small">الدرجة تظهر للطالبة في صفحة «حل الواجبات».' + (remote ? '' : ' (اربطي المنصة بقوقل ليصل الحل من أجهزة الطالبات)') + '</p></div>';
};
AFTER.grades = () => {
  const subs = allLog().filter(r => r.type === 'واجب' && (!LOCK || +r.grade === grade || !r.grade));
  document.querySelectorAll('[data-sv]').forEach(b => b.onclick = () => { const id = b.dataset.sv, r = subs[+b.dataset.i];
    const sc = document.querySelector('[data-sc="' + id + '"]').value, mx = document.querySelector('[data-mx="' + id + '"]').value || 10, nt = document.querySelector('[data-nt="' + id + '"]').value;
    if (sc === '') return toast('اكتبي الدرجة'); saveContent(id, 'grade', { score: +sc, max: +mx, note: nt, name: r.name, detail: r.detail }); toast('حُفظت الدرجة ✅'); b.textContent = '✅'; });
  const sheet = () => header('كشف درجات الواجبات') + gradesTable(subs, false) + sign();
  $('#grPrint').onclick = () => doPrint(sheet());
  $('#grMail').onclick = () => mailMe('كشف درجات الواجبات', sheet());
};

/* ---------- جدول التحضير ---------- */
const STRAT = ['التعلم التعاوني', 'العصف الذهني', 'التعلم باللعب', 'الحوار والمناقشة', 'التعلم بالقصة', 'الخرائط الذهنية', 'التعلم النشط', 'حل المشكلات', 'فكّر - زاوج - شارك', 'المحطات التعليمية'];
const TOOLS = ['السبورة الذكية', 'المنصة التفاعلية', 'أوراق العمل', 'بطاقات تعليمية', 'الكتاب المدرسي', 'مقاطع فيديو قصيرة', 'نماذج ومجسمات', 'اللعبة التعليمية ثلاثية الأبعاد'];
let prepWeek = -1;
function prepOf(i) {
  const w = plan(grade)[i] || ['', '']; const c = contentAll().find(x => x.id === 'prep-' + grade + '-' + sem + '-' + i);
  const lesson = w[0].replace(/ — (شرح الدرس|تطبيق وتمارين)$/, ''), skill = w[1] || '';
  const def = { lesson: w[0], date: weekDate(sem, i),
    goals: 'أن تتعرف الطالبة على ' + lesson + '.\nأن تطبّق الطالبة مهارة: ' + skill + '.\nأن تحل الطالبة تدريبات الدرس بدقة.\nأن تشارك الطالبة بفاعلية في أنشطة المنصة.',
    strategies: [STRAT[i % STRAT.length], STRAT[(i + 3) % STRAT.length], STRAT[(i + 6) % STRAT.length]].join('، '),
    tools: [TOOLS[0], TOOLS[1], TOOLS[2], TOOLS[i % 2 ? 7 : 5]].join('، '),
    intro: 'تمهيد بقصة قصيرة من قسم الشروحات القصصية وطرح سؤال مثير للتفكير (٥ دقائق).',
    steps: 'عرض الدرس بالأمثلة والصور (١٥ دقيقة).\nتطبيق جماعي بورقة عمل تفاعلية (١٠ دقائق).\nلعبة تعليمية على المنصة لتثبيت المفهوم (٥ دقائق).',
    assess: 'أسئلة شفهية أثناء الدرس، ورقة العمل التفاعلية، اختبار قصير في قسم الأسئلة.',
    closing: 'تلخيص الدرس مع الطالبات وتكريم المتميزات بالنقاط (٥ دقائق).',
    hw: 'حل واجب الدرس من قسم «حل الواجبات» وإرساله للمعلمة.' };
  return Object.assign(def, c ? c.data : {});
}
const PF = [['lesson', 'الدرس'], ['date', 'التاريخ'], ['goals', 'الأهداف'], ['strategies', 'استراتيجيات التدريس'], ['tools', 'الوسائل التعليمية'], ['intro', 'التمهيد'], ['steps', 'إجراءات الدرس'], ['assess', 'التقويم'], ['closing', 'الغلق'], ['hw', 'الواجب']];
function prepPrintHTML(i) { const p = prepOf(i);
  return header('تحضير درس — الأسبوع ' + ar(i + 1)) + '<table border="1" cellpadding="8" style="width:100%;border-collapse:collapse;font-size:14px">' + PF.map(f => '<tr><th style="width:150px;background:#f3efe4;text-align:right">' + f[1] + '</th><td style="white-space:pre-wrap">' + esc(p[f[0]]) + '</td></tr>').join('') + '</table>' + sign(); }
function prepAllHTML() {
  return header('سجل التحضير — ١٩ أسبوعاً') + '<table border="1" cellpadding="6" style="width:100%;border-collapse:collapse;font-size:12px"><tr style="background:#f3efe4"><th>الأسبوع</th><th>التاريخ</th><th>الدرس</th><th>الأهداف</th><th>الاستراتيجيات</th><th>الوسائل</th><th>التقويم</th><th>الواجب</th></tr>'
    + plan(grade).map((_, i) => { const p = prepOf(i); return '<tr><td>' + ar(i + 1) + '</td><td>' + esc(p.date) + '</td><td>' + esc(p.lesson) + '</td><td style="white-space:pre-wrap">' + esc(p.goals) + '</td><td>' + esc(p.strategies) + '</td><td>' + esc(p.tools) + '</td><td>' + esc(p.assess) + '</td><td>' + esc(p.hw) + '</td></tr>'; }).join('') + '</table>' + sign();
}
PAGES.prep = () => {
  if (prepWeek < 0) { const cw = currentWeek(sem); prepWeek = cw >= 0 ? cw : 0; }
  const p = prepOf(prepWeek);
  return top('📋 جدول التحضير') + '<div style="text-align:center;margin:-4px 0 12px"><button class="btn y" onclick="go(\'register\')">📊 فتح سجل المتابعة والدرجات (حضور، غياب، مشاركة، مهام، اختبارات، مجموع)</button></div><div class="grades" style="margin-bottom:12px">' + [1, 2].map(s => '<button data-sem="' + s + '" class="' + (s === sem ? 'on' : '') + '">الفصل ' + (s === 1 ? 'الأول' : 'الثاني') + '</button>').join('') + '</div>'
    + '<div class="dcard form"><div class="row2"><div><label>الأسبوع</label><select class="fld" id="pW">' + plan(grade).map((w, i) => '<option value="' + i + '"' + (i === prepWeek ? ' selected' : '') + '>الأسبوع ' + ar(i + 1) + ' — ' + esc(w[0]) + '</option>').join('') + '</select></div><div><label>&nbsp;</label><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn y sm" id="pSave">💾 حفظ</button><button class="btn g sm" id="pPrint">🖨️ طباعة / PDF</button><button class="btn p sm" id="pMail">📧 إرسال لإيميلي</button></div></div></div>'
    + PF.map(f => '<label>' + f[1] + '</label>' + (['goals', 'steps'].includes(f[0]) ? '<textarea class="fld" data-pf="' + f[0] + '">' + esc(p[f[0]]) + '</textarea>' : '<input class="fld" data-pf="' + f[0] + '" value="' + esc(p[f[0]]) + '">')).join('')
    + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn g sm" id="pAllPrint">🖨️ طباعة سجل التحضير كاملاً (١٩ أسبوعاً)</button><button class="btn p sm" id="pAllMail">📧 إرسال السجل كاملاً لإيميلي</button></div><p class="small">التحضير جاهز تلقائياً من الخطة الأسبوعية، عدّليه كما تحبين واحفظيه.</p></div>';
};
AFTER.prep = () => {
  document.querySelectorAll('[data-sem]').forEach(b => b.onclick = () => { sem = +b.dataset.sem; prepWeek = -1; render(); });
  $('#pW').onchange = e => { prepWeek = +e.target.value; render(); };
  const collect = () => { const d = {}; document.querySelectorAll('[data-pf]').forEach(e => d[e.dataset.pf] = e.value); return d; };
  const save = () => saveContent('prep-' + grade + '-' + sem + '-' + prepWeek, 'prep', collect());
  $('#pSave').onclick = () => { save(); toast('حُفظ التحضير ✅'); };
  $('#pPrint').onclick = () => { save(); doPrint(prepPrintHTML(prepWeek)); };
  $('#pMail').onclick = () => { save(); mailMe('تحضير الأسبوع ' + (prepWeek + 1), prepPrintHTML(prepWeek)); };
  $('#pAllPrint').onclick = () => { save(); doPrint(prepAllHTML()); };
  $('#pAllMail').onclick = () => { save(); mailMe('سجل التحضير كاملاً', prepAllHTML()); };
};

/* لوحة المعلمة */
PAGES.teacher = () => {
  const c = cfg(); const hw = contentOf('homework'), fl = contentOf('file'), vd = contentOf('video');
  const subs = allLog().filter(r => r.type === 'واجب');
  const list = (arr, f) => arr.length ? arr.map(x => '<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)"><span style="flex:1">' + f(x) + '</span><button class="btn g sm" data-del="' + esc(x.id) + '">🗑️</button></div>').join('') : '<p class="small">لا يوجد</p>';
  return top('🛠️ لوحة المعلمة') + '<div class="grid big">'
    + '<div class="dcard form"><h3>⚙️ بيانات المنصة</h3><label>اسم المنصة</label><input class="fld" id="tP" value="' + esc(c.platform) + '"><label>اسم المدرسة</label><input class="fld" id="tS" value="' + esc(c.school) + '">'
    + '<div class="row2"><div><label>المعلمة (صاحبة الحقوق)</label><input class="fld" id="tT" value="' + esc(c.teacher) + '"></div><div><label>المديرة</label><input class="fld" id="tM" value="' + esc(c.principal) + '"></div></div><label>إيميل المعلمة (تصلها النتائج والواجبات)</label><input class="fld" id="tE" dir="ltr" type="email" value="' + esc(c.email) + '">'
    + '<label>الشريط المتحرك (كل سطر خبر أو إعلان أو عبارة)</label><textarea class="fld" id="tK">' + esc((c.ticker.length ? c.ticker : S.ticker).join('\n')) + '</textarea><button class="btn y" id="tSave">💾 حفظ</button></div>'
    + '<div class="dcard form"><h3>📚 إضافة واجب</h3><select class="fld" id="hG">' + GRADES.map(g => '<option value="' + g + '"' + (g === grade ? ' selected' : '') + '>الصف ' + GN[g] + '</option>').join('') + '</select><input class="fld" id="hT" placeholder="عنوان الواجب"><textarea class="fld" id="hD" placeholder="وصف الواجب والمطلوب"></textarea><input class="fld" id="hDue" placeholder="موعد التسليم (اختياري)"><button class="btn y" id="hAdd">➕ إضافة</button>' + list(hw, x => '📚 ' + esc(x.data.title) + ' — ' + GN[x.data.grade]) + '</div>'
    + '<div class="dcard form"><h3>📁 إضافة ملف</h3><input class="fld" id="fT" placeholder="اسم الملف"><input class="fld" id="fU" placeholder="رابط الملف (قوقل درايف مثلاً)"><div class="row2"><select class="fld" id="fK"><option value="pdf">PDF</option><option value="doc">Word</option><option value="ppt">بوربوينت</option><option value="xls">Excel</option><option value="img">صورة</option><option value="vid">فيديو</option><option value="lnk">رابط</option></select><select class="fld" id="fG"><option value="">كل الصفوف</option>' + GRADES.map(g => '<option value="' + g + '">' + GN[g] + '</option>').join('') + '</select></div><button class="btn y" id="fAdd">➕ إضافة</button>' + list(fl, x => '📄 ' + esc(x.data.title)) + '</div>'
    + '<div class="dcard form"><h3>📺 إضافة فيديو يوتيوب</h3><select class="fld" id="vG">' + GRADES.map(g => '<option value="' + g + '"' + (g === grade ? ' selected' : '') + '>الصف ' + GN[g] + '</option>').join('') + '</select><input class="fld" id="vT" placeholder="عنوان الفيديو"><input class="fld" id="vU" placeholder="رابط يوتيوب"><button class="btn y" id="vAdd">➕ إضافة</button>' + list(vd, x => '📺 ' + esc(x.data.title) + ' — ' + GN[x.data.grade]) + '</div>'
    + '<div class="dcard form"><h3>🗓️ تعديل الخطة الأسبوعية — الصف ' + GN[grade] + ' — الفصل ' + (sem === 1 ? 'الأول' : 'الثاني') + '</h3><label>١٩ سطراً، كل سطر: الدرس | المهارة (غيّري الفصل من صفحة الخطة)</label><textarea class="fld" id="pl" style="min-height:200px">' + esc(plan(grade).map(w => w[0] + ' | ' + (w[1] || '')).join('\n')) + '</textarea><button class="btn y" id="plSave">💾 حفظ الخطة</button></div>'
    + '<div class="dcard form"><h3>🔗 الربط مع قوقل</h3><label>رابط تطبيق الويب (ينتهي بـ /exec)</label><input class="fld" id="gU" dir="ltr" value="' + esc(gasUrl()) + '"><button class="btn y" id="gSave">💾 حفظ وتجربة</button><p class="small">الحالة: ' + (remote ? '✅ مربوطة' : gasUrl() ? '⏳ جاري الاتصال' : '⚠️ غير مربوطة') + '</p></div>'
    + '</div><div class="sec-title">📥 الواجبات المستلمة <button class="btn y sm" id="toGrades">💯 رصد الدرجات</button></div><div class="dcard" style="overflow:auto"><table class="tb"><tr><th>الطالبة</th><th>الصف</th><th>الواجب</th><th>الحل</th><th>الملف</th><th>الوقت</th></tr>'
    + (subs.slice(-60).reverse().map(r => '<tr><td>' + esc(r.name) + '</td><td>' + esc(GN[r.grade] || r.grade) + '</td><td>' + esc(r.detail) + '</td><td>' + esc(r.answer || '') + '</td><td>' + (r.link ? '<a href="' + esc(r.link) + '" target="_blank">📄 فتح</a>' : '—') + '</td><td>' + new Date(r.at).toLocaleString('ar-SA') + '</td></tr>').join('') || '<tr><td colspan="6" class="empty">لا يوجد بعد — تصل أيضاً على بريدك</td></tr>') + '</table></div>';
};
function saveContent(id, kind, data) {
  id = SCOPE + ':' + id; const L = ls.get('content', []).filter(c => c.id !== id); const item = { id, kind, data, pending: 1 }; L.push(item); ls.set('content', L);
  if (remote && remote.content) { remote.content = remote.content.filter(c => c.id !== id); remote.content.push(item); }
  send({ action: 'content', id, kind, data, key: A.teacherCode || '2026' });
}
function delContent(id) {
  id = SCOPE + ':' + id; ls.set('content', ls.get('content', []).filter(c => c.id !== id));
  if (remote && remote.content) remote.content = remote.content.filter(c => c.id !== id);
  send({ action: 'delete', id, key: A.teacherCode || '2026' });
}
AFTER.teacher = () => {
  $('#toGrades').onclick = () => go('grades');
  const v = id => $(id).value.trim(); const uid = p => p + '-' + Date.now().toString(36);
  $('#tSave').onclick = () => { saveContent('config', 'config', { platform: v('#tP') || cfg().platform, email: v('#tE'), school: v('#tS'), teacher: v('#tT'), principal: v('#tM'), ticker: v('#tK').split('\n').map(s => s.trim()).filter(Boolean) }); buildNav(); renderTicker(); toast('تم الحفظ ✅'); render(); };
  $('#hAdd').onclick = () => { if (!v('#hT')) return toast('اكتبي عنوان الواجب'); saveContent(uid('hw'), 'homework', { grade: +v('#hG'), title: v('#hT'), desc: v('#hD'), due: v('#hDue'), at: Date.now() }); toast('أُضيف الواجب ✅'); render(); };
  $('#fAdd').onclick = () => { if (!v('#fT') || !v('#fU')) return toast('اكتبي الاسم والرابط'); saveContent(uid('f'), 'file', { title: v('#fT'), url: v('#fU'), type: v('#fK'), grade: v('#fG') }); toast('أُضيف الملف ✅'); render(); };
  $('#vAdd').onclick = () => { if (!v('#vT') || !v('#vU')) return toast('اكتبي العنوان والرابط'); saveContent(uid('v'), 'video', { grade: +v('#vG'), title: v('#vT'), url: v('#vU') }); toast('أُضيف الفيديو ✅'); render(); };
  $('#plSave').onclick = () => { const weeks = $('#pl').value.split('\n').map(l => l.split('|').map(s => s.trim())).filter(w => w[0]); saveContent('plan-' + grade + '-' + sem, 'plan', { weeks }); toast('حُفظت الخطة ✅'); };
  $('#gSave').onclick = () => { ls.set('gas', v('#gU')); remote = null; toast('جاري التجربة...'); flushQueue(); loadRemote().then(() => { toast(remote ? 'تم الربط بنجاح ✅' : 'تعذّر الاتصال، تأكدي من الرابط'); render(); }); };
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { delContent(b.dataset.del); toast('حُذف'); render(); });
};

/* ---------- اللعبة ثلاثية الأبعاد ---------- */
let GM = null;
function openGame() {
  const el = $('#game'); el.classList.add('on');
  if (!window.THREE) { el.innerHTML = '<div class="gmsg"><div class="dcard">تعذّر تحميل محرك اللعبة، تأكدي من الإنترنت.<br><br><button class="btn" onclick="this.closest(\'#game\').classList.remove(\'on\')">رجوع</button></div></div>'; return; }
  if (!GM) GM = buildGame(el);
  GM.menu();
}
const GAMES = Object.entries(window.ADVENTURES || {}).map(([k, g]) => [k, g.icon, g.name, g.desc]).concat([['blocks', '🧊', 'المكعبات السحرية', 'اضغطي المكعب الصحيح'], ['ball', '⚽', 'ركلة الجزاء', 'سدّدي الكرة في المرمى الصحيح'],
  ['balloons', '🎈', 'فرقعة البالونات', 'فرقعي البالون الصحيح قبل أن يطير'], ['crush', '🍬', 'كراش الحلوى', 'حطّمي كل الحلوى الصحيحة']]);
function buildGame(el) {
  el.innerHTML = '<canvas id="gcv"></canvas><div id="crush"></div><div class="hud"><button class="pill" id="gx">✕ خروج</button><button class="pill" id="gmn">🎮 الألعاب</button><span class="pill" id="gL"></span><span class="pill" id="gS"></span><span class="pill" id="gH"></span></div><div class="gq" id="gQ"></div><div id="wq"></div><div id="gM"></div>';
  const cv = $('#gcv'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2));
  const sky = S.skyColor || 0x8fd3ff;
  const sc = new THREE.Scene(); sc.background = new THREE.Color(sky); sc.fog = new THREE.Fog(sky, 20, 50);
  const cam = new THREE.PerspectiveCamera(55, 1, .1, 100);
  sc.add(new THREE.HemisphereLight(0xffffff, 0x88cc66, .62)); const sun = new THREE.DirectionalLight(0xffffff, .6); sun.position.set(5, 10, 6); sc.add(sun);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 48), new THREE.MeshStandardMaterial({ color: S.groundColor || 0x7ed957, roughness: 1 })); ground.rotation.x = -Math.PI / 2; sc.add(ground);
  const deco = new THREE.Group(); sc.add(deco);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = 15 + Math.random() * 8; const t = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(.18, .25, 1.2), new THREE.MeshStandardMaterial({ color: 0x8b5a2b })); tr.position.y = .6;
    const lf = new THREE.Mesh(new THREE.ConeGeometry(.9, 2, 8), new THREE.MeshStandardMaterial({ color: [0x2ecc71, 0x27ae60, 0x58d68d][i % 3] })); lf.position.y = 2;
    t.add(tr, lf); t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 8); deco.add(t); }
  const clouds = []; for (let i = 0; i < 8; i++) { const c = new THREE.Group(); for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.7 + Math.random() * .5, 14, 12), new THREE.MeshStandardMaterial({ color: 0xffffff })); s.position.set(k * .9 - 1.3, Math.random() * .4, Math.random() * .4); c.add(s); }
    c.position.set((Math.random() - .5) * 34, 9 + Math.random() * 4, -16 - Math.random() * 10); sc.add(c); clouds.push(c); }
  // ملعب الكرة
  const pitch = new THREE.Group(); sc.add(pitch); pitch.visible = false;
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(30, 22), new THREE.MeshStandardMaterial({ color: 0x3fa34d })); grass.rotation.x = -Math.PI / 2; grass.position.y = .01; pitch.add(grass);
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(30, 1.8), new THREE.MeshStandardMaterial({ color: 0x4cb85a })); s.rotation.x = -Math.PI / 2; s.position.set(0, .02, -9 + i * 3.6); pitch.add(s); }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.42, 24, 18), new THREE.MeshStandardMaterial({ map: ballTex(), roughness: .5 })); ball.position.set(0, .42, 6); pitch.add(ball);

  const objs = [], parts = []; const ray = new THREE.Raycaster(), mp = new THREE.Vector2();
  const COLS = [0xff6b9d, 0x4dabf7, 0xffd43b, 0x69db7c, 0xb197fc, 0xffa94d];
  function ballTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#222';
    for (let i = 0; i < 9; i++) { x.beginPath(); const cx = (i * 61) % 256, cy = 20 + (i * 37) % 90; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; x.lineTo(cx + Math.cos(a) * 16, cy + Math.sin(a) * 16); } x.fill(); } return new THREE.CanvasTexture(c); }
  function tex(t, col, round) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    if (col != null) { x.fillStyle = '#' + col.toString(16).padStart(6, '0'); x.fillRect(0, 0, 256, 256); }
    x.fillStyle = 'rgba(255,255,255,.93)'; x.beginPath(); if (round) x.arc(128, 128, 112, 0, 7); else if (x.roundRect) x.roundRect(18, 18, 220, 220, 34); else x.rect(18, 18, 220, 220); x.fill();
    x.fillStyle = '#2a2340'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; let fs = 92; x.font = '900 ' + fs + 'px Tajawal, sans-serif'; while (x.measureText(t).width > 196 && fs > 20) { fs -= 4; x.font = '900 ' + fs + 'px Tajawal, sans-serif'; } x.fillText(t, 128, 136);
    return new THREE.CanvasTexture(c); }
  function label(t, w) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: tex(t, null, true), transparent: true })); return m; }

  let mode = 'blocks', lvl = 1, score = 0, hearts = 3, qi = 0, qs = [], busy = false, tt = 0, cur = null;
  const LV = 5, PER = 5;
  const hud = () => { $('#gL').textContent = adv ? '🎮 ' + adv.name + ' — المرحلة ' + ar(adv.level || 1) + '/' + ar(3) : '🏁 المستوى ' + ar(lvl) + '/' + ar(LV); $('#gS').textContent = '⭐ ' + ar(score); $('#gH').textContent = '❤️'.repeat(hearts) || '💔'; };
  function clear() { objs.forEach(o => sc.remove(o)); objs.length = 0; $('#crush').innerHTML = ''; $('#crush').style.display = 'none'; advClear(); }
  /* ---- محرك ألعاب المغامرات ---- */
  let adv = null;
  function advClear() { if (!adv) return; sc.remove(adv.root); adv = null; $('#wq').innerHTML = ''; const st = $('#advStage'); if (st) st.remove(); sc.background = new THREE.Color(sky); sc.fog.color = new THREE.Color(sky); clouds.forEach(c => c.visible = true); }
  const ALV = 3;
  function advStart(key, level) {
    level = level || 1; clear(); const G0 = window.ADVENTURES[key]; ground.visible = deco.visible = pitch.visible = false; clouds.forEach(c => c.visible = key !== 'space');
    const root = new THREE.Group(); sc.add(root); const anims = [], picks = [], tweens = [];
    const pool = G().questions.concat(G().sheets.fill);
    const c = adv = { root, anims, picks, tweens, cam, locked: true, name: G0.name, level,
      questions: n => { let a = []; while (a.length < n) a = a.concat(shuffle(pool)); return a.slice(0, n); },
      shuffle, say, confetti, setSky: col => { sc.background = new THREE.Color(col); sc.fog.color = new THREE.Color(col); },
      anim: (fn) => anims.push(fn), pick: o => picks.push(o), lock: () => c.locked = true, unlock: () => c.locked = false, alive: () => hearts > 0,
      tween: (o, props, ms, cb) => { const from = {}; for (const k in props) from[k] = o[k]; tweens.push({ o, from, props, ms, t0: performance.now(), cb }); },
      jump: (o, a, b, ms, cb) => tweens.push({ o, jump: [a.clone(), b.clone()], ms, t0: performance.now(), cb }),
      boom: (pos, col, n) => boom(pos.clone ? pos.clone() : pos, col, n),
      fade: () => { const f = document.createElement('div'); f.className = 'gfade'; el.appendChild(f); setTimeout(() => f.remove(), 900); },
      showQ: t => { $('#gQ').style.display = ''; $('#gQ').textContent = '❓ ' + t; },
      right: () => { score += 10; addPoints(2); cheer(); hud(); },
      wrong: () => { hearts--; beep(false); hud(); say('حاولي مرة أخرى'); if (hearts <= 0) setTimeout(() => over(false), 600); },
      intro: (text, cb) => { if (level > 1) { c.locked = false; setTimeout(() => cb && cb(), 1500); return; } msg('<div style="font-size:60px">' + G0.icon + '</div><h2>' + G0.name + '</h2><p style="font-size:17px;line-height:1.8">' + esc(text) + '</p><br><button class="btn y" id="gGo">ابدئي ▶</button>'); say(text.replace(/[^\u0600-\u06FF\s،!؟]/g, ''));
        $('#gGo').onclick = () => { $('#gM').innerHTML = ''; c.locked = false; cb && cb(); }; },
      ask: (it, cb) => { $('#gQ').style.display = 'none'; c.pan && c.pan(); const correct = it[1][it[2]], opts = shuffle(it[1].slice());
        $('#wq').innerHTML = '<div class="wsign"><div class="wq-q">' + esc(it[0]) + '</div><div class="wq-o">' + opts.map((o, i) => '<button class="wplank" data-i="' + i + '">' + ar(i + 1) + ') ' + esc(o) + '</button>').join('') + '</div></div>';
        $('#wq').querySelectorAll('.wplank').forEach(b => b.onclick = () => { const ok = opts[+b.dataset.i] === correct; $('#wq').querySelectorAll('.wplank').forEach(x => { x.disabled = true; if (opts[+x.dataset.i] === correct) x.classList.add('ok'); }); if (!ok) b.classList.add('no');
          if (ok) { c.right(); c.bump && c.bump(true); } else { c.wrong(); c.bump && c.bump(false); }
          setTimeout(() => { $('#wq').innerHTML = ''; if (hearts > 0) cb(ok); }, ok ? 1100 : 1500); }); },
      finish: text => { c.locked = true; $('#gQ').style.display = 'none';
        if (level < ALV) { addPoints(5); setTimeout(() => { confetti(100); applause(2.2);
          msg('<div style="font-size:60px">🎉</div><h2>أنهيتِ المرحلة ' + ar(level) + '!</h2><div class="stars">' + '⭐'.repeat(level) + '☆'.repeat(ALV - level) + '</div><p>نقاطك: ' + ar(score) + '</p><br><button class="btn y" id="gNext">المرحلة ' + ar(level + 1) + ' 🔓 ▶</button>');
          $('#gNext').onclick = () => { $('#gM').innerHTML = ''; const f = document.createElement('div'); f.className = 'lvlgo'; f.innerHTML = '<b>المرحلة ' + ar(level + 1) + '</b>'; el.appendChild(f); setTimeout(() => f.remove(), 1600); advStart(key, level + 1); hud(); }; }, 1800); return; } const st = hearts === 3 ? 3 : hearts === 2 ? 2 : 1; done('game'); track('game', 'لعبة', G0.name + ' — الصف ' + GN[grade], score, { stars: st });
        setTimeout(() => { confetti(120); applause(3); say(text.replace(/[^\u0600-\u06FF\s،!؟]/g, ''));
          msg('<div style="font-size:64px">🏆</div><h2>' + esc(text) + '</h2><div class="stars">' + '⭐'.repeat(st) + '☆'.repeat(3 - st) + '</div><p>نقاطك: ' + ar(score) + '</p><br><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn y" id="gAgain">🔁 العبي من جديد</button><button class="btn p" id="gOther">🎮 لعبة أخرى</button></div>');
          $('#gAgain').onclick = () => start(key); $('#gOther').onclick = menu; }, 2200); },
      onPick: null };
    if (G0.sky) c.setSky(G0.sky);
    if (G0.dom) { const st = document.createElement('div'); st.id = 'advStage'; st.innerHTML = '<div class="as-bg"></div><div class="as-fx"></div><div class="as-ui"></div>'; el.insertBefore(st, $('#gQ'));
      c.stage = st; c.ui = st.querySelector('.as-ui');
      c.setBg = (src, fx) => { const bg = st.querySelector('.as-bg'); const n = document.createElement('div'); n.className = 'as-img ' + (fx || ''); n.style.backgroundImage = 'url(' + src + ')'; bg.appendChild(n); requestAnimationFrame(() => n.classList.add('in')); setTimeout(() => { while (bg.children.length > 1) bg.firstChild.remove(); }, 1200); };
      c.pan = () => { const im = st.querySelector('.as-img:last-child'); if (!im || im.classList.contains('still')) return; const z = 1.12 + Math.random() * .12, ox = 20 + Math.random() * 60, oy = 25 + Math.random() * 50; im.style.animation = 'none'; im.style.transformOrigin = ox + '% ' + oy + '%'; im.style.transition = 'transform 1.6s cubic-bezier(.4,0,.2,1)'; im.style.transform = 'scale(' + z + ')'; };
      c.bump = ok => { const h = st.querySelector('.hero'); if (h) { h.classList.remove('hjump', 'hno'); void h.offsetWidth; h.classList.add(ok ? 'hjump' : 'hno'); return; } st.classList.remove('bumpok', 'bumpno'); void st.offsetWidth; st.classList.add(ok ? 'bumpok' : 'bumpno'); };
      // شخصية منفصلة تتحرك فوق الخلفية (box بإحداثيات الرسمة ١٦٠٠×٩٠٠)
      c.hero = (src, box) => { const im = st.querySelector('.as-img:last-child'); if (!im) return; const h = document.createElement('div'); h.className = 'hero'; h.innerHTML = '<img src="' + src + '" alt="">'; im.appendChild(h);
        const place = () => { const W = st.clientWidth, H = st.clientHeight, k = Math.max(W / 1600, H / 900), ox = (W - 1600 * k) / 2, oy = (H - 900 * k) / 2; Object.assign(h.style, { left: ox + box[0] * k + 'px', top: oy + box[1] * k + 'px', width: box[2] * k + 'px', height: box[3] * k + 'px' }); };
        place(); addEventListener('resize', place); c.heroEl = h; c.heroBox = box; c.heroPlace = place; return h; };
      c.heroTo = (x, y, ms) => { const h = c.heroEl; if (!h) return; h.style.transition = 'left ' + (ms || 700) + 'ms cubic-bezier(.3,.7,.4,1), top ' + (ms || 700) + 'ms cubic-bezier(.3,-0.6,.6,1)'; c.heroBox[0] = x; c.heroBox[1] = y; c.heroPlace(); h.classList.remove('hjump'); void h.offsetWidth; h.classList.add('hjump'); };
      c.heroWalk = (dx, ms) => { const h = c.heroEl; if (!h) return; h.classList.add('hwalk'); h.style.transition = 'transform ' + (ms || 1400) + 'ms ease-in-out'; h.style.transform = 'translateX(' + dx + 'px)'; setTimeout(() => h.classList.remove('hwalk'), ms || 1400); };
      { const fx = st.querySelector('.as-fx'), E = G0.drift || ['✨']; for (let i = 0; i < 10; i++) { const d = document.createElement('b'); d.className = 'drift'; d.textContent = E[i % E.length]; d.style.left = Math.random() * 100 + '%'; d.style.animationDuration = 9 + Math.random() * 8 + 's'; d.style.animationDelay = -Math.random() * 12 + 's'; d.style.fontSize = 18 + Math.random() * 18 + 'px'; fx.appendChild(d); } }
      c.sparkle = n => { const fx = st.querySelector('.as-fx'); for (let i = 0; i < (n || 30); i++) { const d = document.createElement('i'); d.style.left = Math.random() * 100 + '%'; d.style.top = Math.random() * 100 + '%'; d.style.animationDelay = Math.random() * 3 + 's'; fx.appendChild(d); } }; }
    G0.start(c);
  }
  function setCam() {
    if (adv) return;
    pitch.visible = mode === 'ball'; ground.visible = deco.visible = mode !== 'ball';
    if (mode === 'ball') { cam.position.set(0, 3, 11); cam.lookAt(0, 1.2, -2); }
    else { cam.position.set(0, 3.2, cam.aspect < .8 ? 15 : 10); cam.lookAt(0, 1.6, 0); }
  }
  function options(it) { const n = Math.min(it[1].length, 3 + (lvl > 2 && mode !== 'ball' ? 1 : 0)); const correct = it[1][it[2]];
    return { correct, opts: shuffle([correct].concat(shuffle(it[1].filter((_, k) => k !== it[2])).slice(0, n - 1))) }; }
  function ask() {
    clear(); busy = false; if (qi >= PER) return levelDone();
    const it = qs[qi]; $('#gQ').textContent = '❓ ' + it[0]; $('#gQ').style.display = '';
    const { correct, opts } = options(it); cur = { correct };
    if (mode === 'crush') return crushStart(it, correct);
    const n = opts.length, span = (n - 1) * (mode === 'ball' ? 3.4 : 2.7);
    opts.forEach((o, k) => {
      const col = COLS[(k + qi) % COLS.length], x0 = -span / 2 + k * (mode === 'ball' ? 3.4 : 2.7); let m;
      if (mode === 'blocks') {
        m = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), [0, 1, 2, 3, 4, 5].map(f => new THREE.MeshStandardMaterial({ color: col, map: f === 4 ? tex(o, col) : null, roughness: .4 })));
        m.position.set(x0, 1.6, -1); m.scale.setScalar(.01);
      } else if (mode === 'balloons') {
        m = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(1.05, 28, 22), new THREE.MeshStandardMaterial({ color: col, roughness: .25, metalness: .05 })); b.scale.y = 1.18; m.add(b);
        const lb = label(o, 1.5); lb.position.z = 1.08; m.add(lb);
        const str = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, 2.2), new THREE.MeshBasicMaterial({ color: 0x555555 })); str.position.y = -2.3; m.add(str);
        m.position.set(x0, 1.2 + Math.random() * 1.2, -1 + Math.random());
      } else { // ball: مرمى
        m = new THREE.Group(); const pm = new THREE.MeshStandardMaterial({ color: 0xffffff });
        const p1 = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 2.2), pm); p1.position.set(-1.4, 1.1, 0); const p2 = p1.clone(); p2.position.x = 1.4;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 2.9), pm); bar.rotation.z = Math.PI / 2; bar.position.y = 2.2;
        const net = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.2, 10, 8), new THREE.MeshStandardMaterial({ color: col, wireframe: true })); net.position.set(0, 1.1, -.3);
        const hit = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 3.6), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(0, 1.8, 0);
        const lb = label(o, 1.5); lb.position.set(0, 3.2, 0);
        m.add(p1, p2, bar, net, hit, lb); m.userData.net = net; m.position.set(x0, 0, -4);
      }
      m.userData = Object.assign(m.userData || {}, { ok: o === correct, base: m.position.y, ph: k, vx: mode === 'blocks' && lvl >= 3 ? (Math.random() - .5) * .02 * lvl : 0, col });
      sc.add(m); objs.push(m);
    });
  }
  function boom(pos, col, n) { for (let i = 0; i < (n || 40); i++) { const p = new THREE.Mesh(new THREE.TetrahedronGeometry(.13), new THREE.MeshStandardMaterial({ color: [col, 0xffd43b, 0xffffff, 0xff6b9d][i % 4] })); p.position.copy(pos); p.userData = { v: new THREE.Vector3((Math.random() - .5) * .3, Math.random() * .3 + .1, (Math.random() - .5) * .3), life: 60 }; sc.add(p); parts.push(p); } }
  function right(pos, col) { score += 10 * lvl; addPoints(2); if (pos) boom(pos, col); cheer(); hud(); qi++; setTimeout(ask, 1400); }
  function wrong(o) { hearts--; beep(false); if (o) o.userData.shake = 20; hud(); say('حاولي مرة أخرى'); if (hearts <= 0) { busy = true; setTimeout(() => over(false), 700); } else setTimeout(() => busy = false, 500); }
  function hit(o) {
    if (busy) return; busy = true;
    if (mode === 'ball') return kick(o);
    if (o.userData.ok) { const p = o.getWorldPosition(new THREE.Vector3()); sc.remove(o); right(p, o.userData.col); } else wrong(o);
  }
  let kickT = -1, kickFrom, kickTo, kickGoal;
  function kick(goal) { kickGoal = goal; kickFrom = new THREE.Vector3(0, .42, 6); kickTo = goal.position.clone().add(new THREE.Vector3((Math.random() - .5) * 1.4, 1 + Math.random() * .6, 0)); kickT = 0; beep(true); }
  function kickEnd() {
    const g = kickGoal; kickT = -1;
    if (g.userData.ok) { g.userData.shake = 26; right(ball.position.clone(), g.userData.col); setTimeout(() => ball.position.set(0, .42, 6), 1300); }
    else { ball.position.set(0, .42, 6); wrong(g); }
  }
  // كراش الحلوى
  const CANDY = ['#ff5d8f', '#ffb703', '#8ac926', '#4cc9f0', '#b5179e', '#fb8500'];
  function crushStart(it, correct) {
    const box = $('#crush'); box.style.display = 'grid'; const N = 6; let need = 4, got = 0;
    const wrongs = it[1].filter((_, k) => k !== it[2]);
    const make = () => { const ok = Math.random() < .3; return { t: ok ? correct : wrongs[Math.random() * wrongs.length | 0], c: CANDY[Math.random() * CANDY.length | 0], id: Math.random() }; };
    let grid = Array.from({ length: N }, () => Array.from({ length: N }, make));
    const count = () => grid.flat().filter(c => c.t === correct).length;
    while (count() < need) grid[Math.random() * N | 0][Math.random() * N | 0] = Object.assign(make(), { t: correct });
    const draw = (fresh) => {
      box.innerHTML = '<div class="ctarget">حطّمي ' + ar(need - got) + ' حلوى تحمل الإجابة الصحيحة 🍬</div>' + grid.map((row, r) => row.map((c, k) => '<button class="candy' + (fresh && fresh.has(c.id) ? ' drop' : '') + '" data-r="' + r + '" data-k="' + k + '" style="--c:' + c.c + '"><span>' + esc(c.t) + '</span></button>').join('')).join('');
      box.querySelectorAll('.candy').forEach(b => b.onclick = () => tap(+b.dataset.r, +b.dataset.k, b));
    };
    const tap = (r, k, b) => {
      if (busy) return; const c = grid[r][k];
      if (c.t !== correct) { b.classList.add('nope'); setTimeout(() => b.classList.remove('nope'), 400); wrong(null); return; }
      busy = true; b.classList.add('pop'); beep(true); confetti(10); got++; score += 2 * lvl; hud();
      // تحطيم الحلوى المتطابقة المجاورة بنفس اللون (كومبو)
      const kill = new Set([r + ',' + k]); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => { const rr = r + d[0], kk = k + d[1]; if (grid[rr] && grid[rr][kk] && grid[rr][kk].c === c.c) { kill.add(rr + ',' + kk); } });
      kill.forEach(s => { const [rr, kk] = s.split(',').map(Number); const e = box.querySelector('[data-r="' + rr + '"][data-k="' + kk + '"]'); if (e) e.classList.add('pop'); });
      if (kill.size > 1) { score += 3 * kill.size; hud(); toast('كومبو ×' + ar(kill.size) + ' 🍭'); }
      setTimeout(() => {
        const fresh = new Set();
        for (let col = 0; col < N; col++) { const keep = []; for (let row = 0; row < N; row++) if (!kill.has(row + ',' + col)) keep.push(grid[row][col]);
          while (keep.length < N) { const n = make(); fresh.add(n.id); keep.unshift(n); } for (let row = 0; row < N; row++) grid[row][col] = keep[row]; }
        if (got >= need) { draw(fresh); cheer('ممتاز يا بطلة!'); qi++; setTimeout(ask, 1300); return; }
        while (count() < need - got) { const n = Object.assign(make(), { t: correct }); fresh.add(n.id); grid[Math.random() * N | 0][Math.random() * N | 0] = n; }
        draw(fresh); busy = false;
      }, 380);
    };
    draw(new Set(grid.flat().map(c => c.id)));
  }
  function msg(html) { $('#gM').innerHTML = '<div class="gmsg"><div class="dcard">' + html + '</div></div>'; }
  function levelDone() {
    clear(); const st = hearts === 3 ? 3 : hearts === 2 ? 2 : 1; done('game');
    track('game', 'لعبة', GAMES.find(g => g[0] === mode)[2] + ' — المستوى ' + lvl + ' — الصف ' + GN[grade], score, { stars: st });
    if (lvl >= LV) return over(true);
    confetti(80);
    msg('<div style="font-size:60px">🎉</div><h2>أنهيتِ المستوى ' + ar(lvl) + '!</h2><div class="stars">' + '⭐'.repeat(st) + '☆'.repeat(3 - st) + '</div><p>نقاطك: ' + ar(score) + '</p><br><button class="btn y" id="gNext">المستوى التالي ←</button>');
    $('#gNext').onclick = () => { $('#gM').innerHTML = ''; lvl++; hearts = 3; startLevel(); };
  }
  function over(win) {
    clear(); $('#gQ').textContent = win ? '🏆 بطلة اللعبة!' : '💪 حاولي من جديد';
    if (win) { confetti(140); applause(3); }
    msg('<div style="font-size:64px">' + (win ? '🏆' : '🌈') + '</div><h2>' + (win ? 'مبروك! أنهيتِ كل المستويات' : 'انتهت المحاولات') + '</h2><p>مجموع نقاطك: ' + ar(score) + '</p><br><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn y" id="gAgain">🔁 العبي من جديد</button><button class="btn p" id="gOther">🎮 لعبة أخرى</button><button class="btn g" id="gOut">خروج</button></div>');
    $('#gAgain').onclick = () => start(mode); $('#gOther').onclick = menu; $('#gOut').onclick = close;
  }
  function startLevel() {
    const pool = G().questions.concat(G().sheets.fill); qs = shuffle(pool).slice(0, PER); qi = 0; hud(); setCam();
    const g = GAMES.find(x => x[0] === mode);
    msg('<div style="font-size:56px">' + g[1] + '</div><h2>' + g[2] + ' — المستوى ' + ar(lvl) + '</h2><p>' + g[3] + '!</p><p class="small">لديك ٣ قلوب ❤️ — تزداد الصعوبة كلما تقدمتِ</p><br><button class="btn y" id="gGo">ابدئي ▶</button>');
    $('#gGo').onclick = () => { $('#gM').innerHTML = ''; ask(); };
  }
  function start(m) { mode = m; lvl = 1; score = 0; hearts = 3; $('#gM').innerHTML = ''; if (window.ADVENTURES && window.ADVENTURES[m]) { hud(); $('#gL').textContent = '🎮 ' + window.ADVENTURES[m].name; advStart(m); return; } startLevel(); }
  function menu() {
    clear(); mode = 'blocks'; setCam(); $('#gQ').style.display = 'none'; hud();
    msg('<h2>🎮 اختاري لعبتك</h2><p class="small">كل الألعاب بأسئلة الصف ' + GN[grade] + ' — ٥ مستويات</p><br><div class="gpick">' + GAMES.map(g => '<button class="gcard" data-gm="' + g[0] + '"><b>' + g[1] + '</b><span>' + g[2] + '</span><small>' + g[3] + '</small></button>').join('') + '</div>');
    document.querySelectorAll('[data-gm]').forEach(b => b.onclick = () => start(b.dataset.gm));
  }
  function close() { el.classList.remove('on'); clear(); try { speechSynthesis.cancel(); } catch (e) {} if (page) render(); }
  $('#gx').onclick = close; $('#gmn').onclick = menu;
  cv.addEventListener('pointerdown', e => {
    if (mode === 'crush') return;
    const r = cv.getBoundingClientRect(); mp.x = (e.clientX - r.left) / r.width * 2 - 1; mp.y = -(e.clientY - r.top) / r.height * 2 + 1; ray.setFromCamera(mp, cam);
    if (adv) { if (adv.locked || !adv.onPick || $('#wq').innerHTML) return; const h = ray.intersectObjects(adv.picks, true); if (!h.length) return; let o = h[0].object; while (o.parent && !adv.picks.includes(o)) o = o.parent; adv.onPick(o); return; }
    const h = ray.intersectObjects(objs, true); if (!h.length) return; let o = h[0].object; while (o.parent && !objs.includes(o)) o = o.parent; if (objs.includes(o)) hit(o);
  });
  function size() { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); setCam(); }
  addEventListener('resize', size); size();
  (function loop() { tt += .016;
    if (el.classList.contains('on')) {
      objs.forEach(o => { const u = o.userData;
        if (mode === 'blocks') { o.scale.setScalar(Math.min(1, o.scale.x + .06)); o.position.y = u.base + Math.sin(tt * 2 + u.ph) * .25; o.rotation.y = Math.sin(tt * 1.2 + u.ph) * .35; o.rotation.x = Math.sin(tt + u.ph) * .08;
          if (u.vx) { o.position.x += u.vx; if (Math.abs(o.position.x) > 5) u.vx *= -1; } }
        else if (mode === 'balloons') { o.position.y += .006 + lvl * .003; o.position.x += Math.sin(tt * 1.5 + u.ph * 2) * .01; o.rotation.z = Math.sin(tt + u.ph) * .12;
          if (o.position.y > 8.5) { o.position.y = -1.5; } }
        else if (mode === 'ball' && u.shake) { u.net.position.z = -.3 - Math.sin(u.shake) * .25; }
        if (u.shake) { if (mode !== 'ball') o.position.x += Math.sin(u.shake) * .08; u.shake--; } });
      if (kickT >= 0) { kickT += .035; const k = Math.min(1, kickT); ball.position.lerpVectors(kickFrom, kickTo, k); ball.position.y += Math.sin(k * Math.PI) * 1.6; ball.rotation.x -= .3; if (k >= 1) kickEnd(); }
      else if (mode === 'ball') ball.position.y = .42 + Math.abs(Math.sin(tt * 3)) * .08;
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.position.add(p.userData.v); p.userData.v.y -= .01; p.rotation.x += .2; if (--p.userData.life <= 0) { sc.remove(p); parts.splice(i, 1); } }
      clouds.forEach((c, i) => { c.position.x += .006 * (1 + i % 3); if (c.position.x > 20) c.position.x = -20; });
      if (adv) { const now = performance.now(); adv.anims.forEach(f => f(tt));
        for (let i = adv.tweens.length - 1; i >= 0; i--) { const w = adv.tweens[i], k = Math.min(1, (now - w.t0) / w.ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          if (w.jump) { w.o.position.lerpVectors(w.jump[0], w.jump[1], k); w.o.position.y += Math.sin(k * Math.PI) * 1.8; } else for (const p in w.props) w.o[p] = w.from[p] + (w.props[p] - w.from[p]) * e;
          if (k >= 1) { adv.tweens.splice(i, 1); w.cb && w.cb(); } } }
      R.render(sc, cam);
    }
    requestAnimationFrame(loop); })();
  return { menu, start };
}

/* ---------- تشغيل ---------- */
document.title = cfg().platform;
bg3d(); renderTicker(); loginView();
$('#toggle').onclick = () => document.body.classList.toggle('mini');
$('#logout').onclick = () => { if (confirm('تسجيل الخروج؟')) { ls.set('user', null); location.reload(); } };
if (user) enter();
else track('views', 'زيارة');
})();
