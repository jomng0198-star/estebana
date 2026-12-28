/* مشغّل عروض الدروس — تصميم «الرحلة» (فيروزي/أبيض)
   مقدمة فيديو، تعليق صوتي بتظليل الكلمات، صور لكل شريحة، مؤثرات صوتية، نقاط ونجوم واحتفال */
(function () {
'use strict';
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LID = document.body.dataset.lesson;
const L = (window.LESSONS || []).find(x => x.id === LID);
if (!L) { document.body.innerHTML = '<p style="padding:40px">الدرس غير موجود</p>'; return; }
const APP = window.APP || {};
const MEDIA = (window.LESSON_MEDIA || {})[LID] || {};   /* صور الشرائح والفيديو المتوفرة لهذا الدرس */
document.title = L.title + ' — العلوم · الصف الثالث المتوسط';

const MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const WEEKS = ((window.SUBJECT || {}).grades || {})[9] && window.SUBJECT.grades[9].weeks && window.SUBJECT.grades[9].weeks[2] || [];
function wDate(w) { const r = WEEKS[w - 1]; return r && r[2] ? new Date(r[2] + 'T00:00:00') : null; }
const fd = d => AR(d.getDate()) + ' ' + MON[d.getMonth()];
const d1 = wDate(L.weeks[0]);
const DATE = d1 ? fd(d1) : '';
const WEEK = L.weeks.map(AR).join(' – ');

const S = [{ k: 'cover', n: 'مرحباً بكِ في درس ' + L.title + '. ' + (L.sub || '') + ' هيا نبدأ!' }, { k: 'goals', n: 'في هذا الدرس سوف: ' + L.goals.join('، و') + '.' }]
  .concat(L.slides.map((s, j) => Object.assign({ k: s.sim ? 'sim' : s.q ? 'q' : s.sum ? 'sum' : 'text', j }, s)));
const QN = S.filter(x => x.k === 'q').length;
let cur = -1, auto = true, capOn = true, muted = false, audio = null, score = 0, xp = 0, answered = {}, wrong = {}, simStop = null, revealT = [], started = false, kara = null;
const FALLBACK = 'img/' + L.id + '.jpg';
const imgOf = s => (s.j != null && MEDIA.img && MEDIA.img[s.j]) ? MEDIA.img[s.j] : FALLBACK;
const ICONS = ['🔬', '⚛️', '✏️', '💡', '🧪', '📏'];

/* ===== الهيكل ===== */
document.body.innerHTML = '<div class="app"><canvas id="bgfx"></canvas>'
  + '<header class="top"><button class="ibtn" id="bBack" title="العودة للمنصة">🏠</button>'
  + '<span class="logo"><img src="../../ibtidai/icons/sub-oloom.png?v=3d2" alt=""></span>'
  + '<span class="brand"><small>العلوم · ثالث متوسط · الأسبوع ' + WEEK + '</small><b>' + esc(L.title) + '</b></span>'
  + '<span class="prog"><i></i></span>'
  + '<span class="xp" id="xp"><span class="st">★</span><b>' + AR(0) + '</b><span class="lv">نقطة</span></span>'
  + '<button class="ibtn" id="bCap" aria-pressed="true" title="النص المكتوب">💬</button>'
  + '<button class="ibtn" id="bMute" aria-pressed="false" title="كتم الصوت">🔊</button>'
  + '<button class="ibtn opt-h" id="bFull" title="ملء الشاشة">⛶</button></header>'
  + '<main class="stage" id="stage"></main>'
  + '<nav class="nav"><button class="nb" id="bPrev">→ السابق</button><div class="dots" id="dots"></div><button class="nb go" id="bNext">التالي ←</button></nav></div>'
  + '<div class="toast" id="toast"></div>';
const stage = $('#stage');

function narrBox(s) {
  if (!s.n) return '';
  const words = s.n.split(/\s+/).map(w => '<span class="w">' + esc(w) + '</span>').join(' ');
  return '<div class="narr in" style="--i:5"><div class="hd"><span><span class="eq3"><i></i><i></i><i></i></span> المعلمة تشرح</span><button class="rp" data-rp>↻ إعادة</button></div><p>' + words + '</p></div>';
}
function sceneHTML(s, i) {
  let h = '';
  if (s.k === 'cover') {
    const vid = MEDIA.video ? '<video src="' + MEDIA.video + '" poster="' + (MEDIA.poster || FALLBACK) + '" muted loop playsinline autoplay></video>' : '<img src="' + FALLBACK + '" alt="">';
    h = '<div class="wrap center">'
      + '<div class="media hero in" style="--i:0">' + vid + '</div>'
      + '<span class="badge in" style="--i:1">' + esc(L.chapter) + '</span>'
      + '<h1 class="in" style="--i:2">' + esc(L.title) + '</h1>'
      + '<p class="lead in" style="--i:3">' + esc(L.sub || '') + '</p>'
      + '<div class="pills in" style="--i:4"><span class="pill">📅 الأسبوع <b>' + WEEK + '</b>' + (DATE ? ' — ' + DATE : '') + '</span><span class="pill">🎯 <b>' + AR(L.goals.length) + '</b> أهداف</span><span class="pill">❓ <b>' + AR(QN) + '</b> أسئلة</span></div>'
      + '<button class="cta in" style="--i:5" id="goBtn">▶ ابدئي الرحلة</button></div>';
  } else if (s.k === 'goals') {
    h = '<div class="wrap"><span class="eyebrow in">🎯 قبل أن نبدأ</span><h2 class="in" style="--i:1">أهداف الدرس</h2>'
      + '<div class="goals">' + L.goals.map((g, k) => '<div class="gcard in" style="--i:' + (k + 2) + '"><span class="ic">' + ICONS[k % ICONS.length] + '</span><span>' + esc(g) + '</span></div>').join('') + '</div>' + narrBox(s) + '</div>';
  } else if (s.k === 'text') {
    h = '<div class="wrap split"><div class="media in"><img src="' + imgOf(s) + '" alt="" loading="lazy"></div>'
      + '<div class="col"><span class="eyebrow in" style="--i:1">' + esc(L.title) + '</span><h2 class="in" style="--i:2">' + esc(s.h) + '</h2>'
      + '<p class="lead in" style="--i:3">' + esc(s.t) + '</p>'
      + '<ul class="pts">' + (s.pts || []).map(p => '<li>' + esc(p) + '</li>').join('') + '</ul></div>' + narrBox(s) + '</div>';
  } else if (s.k === 'sim') {
    h = '<div class="wrap"><span class="eyebrow in">🧪 جرّبي بنفسك</span><h2 class="in" style="--i:1">' + esc(s.h) + '</h2><p class="lead in" style="--i:2">' + esc(s.t) + '</p>'
      + '<div class="simbox in" style="--i:3"><canvas></canvas><div class="ctrl"></div></div>'
      + '<div class="center in" style="--i:4;display:flex;justify-content:center"><a class="lab3d" href="../lab/' + L.id + '.html">🔬 التجربة ثلاثية الأبعاد</a></div>' + narrBox(s) + '</div>';
  } else if (s.k === 'q') {
    const qi = S.slice(0, i + 1).filter(x => x.k === 'q').length;
    h = '<div class="wrap"><div class="cq in"><div class="meta"><span>❓ سؤال ' + AR(qi) + ' من ' + AR(QN) + '</span><span>+١٠ نقاط</span></div>'
      + '<div class="qq">' + esc(s.q) + '</div><div class="opts">' + s.o.map((o, k) => '<button class="opt" data-k="' + k + '">' + esc(o) + '</button>').join('') + '</div>'
      + '<div class="fb"></div></div></div>';
  } else if (s.k === 'sum') {
    h = '<div class="wrap center"><span class="eyebrow in">🌟 أحسنتِ! وصلتِ لنهاية الرحلة</span><h2 class="in" style="--i:1">خلاصة الدرس</h2>'
      + '<div class="stars in" style="--i:2" id="stars"><span>⭐</span><span>⭐</span><span>⭐</span></div>'
      + '<div class="res in" style="--i:3"><div><b id="rScore">٠</b><small>إجابات صحيحة</small></div><div><b id="rXp">٠</b><small>نقطة</small></div></div>'
      + '<ul class="pts" style="text-align:right;width:100%">' + s.sum.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>'
      + '<a class="lab3d in" style="--i:4" href="../lab/' + L.id + '.html">🔬 نفّذي التجربة في المختبر ثلاثي الأبعاد</a>'
      + narrBox(s)
      + '<div class="mcred in" style="--i:6">' + (APP.teacher ? '<div><small>إعداد المعلمة</small><b>' + esc(APP.teacher) + '</b></div>' : '') + (APP.principal ? '<div><small>قائدة المدرسة</small><b>' + esc(APP.principal) + '</b></div>' : '') + '</div></div>';
  }
  return '<section class="scene" data-k="' + s.k + '">' + h + '</section>';
}
stage.innerHTML = S.map(sceneHTML).join('');
const els = [...stage.children];
$('#dots').innerHTML = S.map((s, i) => '<button class="dot" data-i="' + i + '" aria-label="شريحة ' + AR(i + 1) + '"></button>').join('');
const dots = [...$('#dots').children];

/* ===== المؤثرات الصوتية ===== */
const SFX = {}; ['whoosh', 'ok', 'no', 'pop', 'win'].forEach(n => { const a = new Audio('sfx/' + n + '.mp3'); a.preload = 'auto'; SFX[n] = a; });
const VOL = { whoosh: .35, ok: .7, no: .5, pop: .25, win: .7 };
function sfx(n) { if (muted || !SFX[n]) return; try { const a = SFX[n].cloneNode(); a.volume = VOL[n] || .5; a.play().catch(() => { }); } catch (e) { } }

/* ===== التعليق والكاريوكي ===== */
function stopKara() { if (kara) cancelAnimationFrame(kara); kara = null; }
function karaoke(el, au) {
  stopKara(); const ws = [...el.querySelectorAll('.narr .w')]; if (!ws.length) return;
  const len = ws.map(w => w.textContent.length + 2), tot = len.reduce((a, b) => a + b, 0); let acc = 0; const at = len.map(l => (acc += l) / tot);
  const nb = el.querySelector('.narr');
  (function f() {
    if (!au || au.paused && au.currentTime === 0) { kara = requestAnimationFrame(f); return; }
    const d = isFinite(au.duration) ? au.duration : 0, p = d ? Math.min(1, au.currentTime / (d * .97)) : 0;
    let c = -1; ws.forEach((w, k) => { const on = p >= (k ? at[k - 1] : 0); w.classList.toggle('on', on); if (on) c = k; });
    ws.forEach((w, k) => w.classList.toggle('cur', k === c && p < 1));
    nb && nb.classList.toggle('play', !au.paused && !au.ended);
    if (!au.ended) kara = requestAnimationFrame(f); else { ws.forEach(w => { w.classList.add('on'); w.classList.remove('cur'); }); nb && nb.classList.remove('play'); }
  })();
}
function speak(i) {
  if (audio) { audio.pause(); audio.onended = null; audio = null; } stopKara();
  const s = S[i], el = els[i]; if (!s.n) return;
  audio = new Audio('aud/' + L.id + '_' + String(i).padStart(2, '0') + '.mp3'); audio.muted = muted;
  audio.onloadedmetadata = () => reveal(i, audio.duration);
  audio.onended = () => { if (auto && cur === i && (s.k === 'text' || s.k === 'goals')) setTimeout(() => { if (cur === i && auto) go(i + 1); }, 1500); };
  audio.onerror = () => { reveal(i, 0); el.querySelectorAll('.narr .w').forEach(w => w.classList.add('on')); };
  if (!capOn) { } karaoke(el, audio);
  audio.play().catch(() => reveal(i, 0));
}
function reveal(i, dur) {
  const li = [...els[i].querySelectorAll('.pts li, .gcard')]; revealT.forEach(clearTimeout); revealT = [];
  const step = dur && isFinite(dur) ? Math.max(.7, (dur * .8) / (li.length + 1)) : .8;
  li.forEach((x, k) => revealT.push(setTimeout(() => { if (!x.classList.contains('v')) { x.classList.add('v'); sfx('pop'); } }, (k + 1) * step * 1000)));
}

/* ===== النقاط والاحتفال ===== */
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('show'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('show'), 1800); }
function addXp(n) { xp += n; const x = $('#xp'); x.querySelector('b').textContent = AR(xp); x.classList.remove('bump'); void x.offsetWidth; x.classList.add('bump'); toast('+' + AR(n) + ' ⭐ أحسنتِ!'); }
function celebrate(title, msg, pts) {
  const c = document.createElement('div'); c.className = 'cel';
  const rain = Array.from({ length: 26 }, () => '<i style="--x:' + (Math.random() * 100) + '%;--d:' + (1.6 + Math.random() * 1.4) + 's;--l:' + (Math.random() * .6) + 's">' + ['⭐', '✨', '🎉', '⚛️', '💙'][Math.random() * 5 | 0] + '</i>').join('');
  c.innerHTML = '<div class="cel-rain">' + rain + '</div><div class="cel-card"><div class="cel-crown">👑</div><div class="cel-name">' + esc(title) + '</div><div class="cel-msg">' + esc(msg) + '</div>' + (pts ? '<span class="cel-pt">+' + AR(pts) + ' نقطة</span>' : '') + '</div>';
  document.body.appendChild(c); const close = () => { c.remove(); }; c.onclick = close; setTimeout(close, 2600);
}

/* ===== التنقل ===== */
function go(i) {
  if (i < 0 || i >= S.length || i === cur) return;
  if (simStop) { simStop(); simStop = null; }
  if (cur >= 0) sfx('whoosh');
  document.querySelectorAll('.cel').forEach(c => c.remove());
  els.forEach((e, k) => e.classList.toggle('on', k === i));
  dots.forEach((d, k) => { d.classList.toggle('on', k === i); d.classList.toggle('done', k < i); });
  els[i].querySelectorAll('.pts li, .gcard').forEach(x => x.classList.remove('v'));
  els[i].querySelectorAll('.narr .w').forEach(w => w.classList.remove('on', 'cur'));
  els[i].scrollTop = 0;
  cur = i; $('.prog i').style.width = ((i + 1) / S.length * 100) + '%';
  const s = S[i];
  if (s.k === 'sim') simStop = SIMS[s.sim](els[i].querySelector('canvas'), els[i].querySelector('.ctrl'));
  if (s.k === 'sum') finish();
  if (i > 0 || started) speak(i);
  $('#bPrev').disabled = i === 0;
  $('#bNext').textContent = i === S.length - 1 ? '🏠 إنهاء' : 'التالي ←';
}
function finish() {
  const st = score === QN ? 3 : score >= QN - 1 ? 2 : score > 0 ? 1 : 0;
  $('#rScore').textContent = AR(score) + ' / ' + AR(QN); $('#rXp').textContent = AR(xp);
  [...$('#stars').children].forEach((e, k) => { e.classList.toggle('on', k < st); e.style.setProperty('--d', (k * .25) + 's'); });
  sfx('win'); setTimeout(() => celebrate('ممتاز!', 'أنهيتِ درس ' + L.title, 0), 400);
  try { localStorage.setItem('oloom9-lesson-' + L.id, JSON.stringify({ score, n: QN, xp, t: Date.now() })); } catch (e) { }
}
const EMB = /[?&]embed=1/.test(location.search) || (function () { try { return window.self !== window.top; } catch (e) { return true; } })();
function back() { if (audio) audio.pause(); if (EMB) { try { window.parent.postMessage({ closeInner: 1 }, location.origin); } catch (e) { } return; } location.href = '../'; }
if (EMB) document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a.lab3d'); if (!a) return; e.preventDefault(); if (audio) audio.pause(); try { window.parent.postMessage({ openLab: L.id }, location.origin); } catch (er) { } });

function begin() { started = true; go(1); }
els[0].querySelector('#goBtn').onclick = begin;
$('#bNext').onclick = () => { if (cur === 0) return begin(); started = true; cur === S.length - 1 ? back() : go(cur + 1); };
$('#bPrev').onclick = () => go(cur - 1);
$('#bBack').onclick = back;
dots.forEach(d => d.onclick = () => { started = true; go(+d.dataset.i); });
stage.addEventListener('click', e => { if (e.target.closest('[data-rp]')) speak(cur); });
$('#bCap').onclick = e => { capOn = !capOn; e.currentTarget.setAttribute('aria-pressed', capOn); document.body.classList.toggle('nocap', !capOn); };
$('#bMute').onclick = e => { muted = !muted; e.currentTarget.setAttribute('aria-pressed', muted); e.currentTarget.textContent = muted ? '🔇' : '🔊'; if (audio) audio.muted = muted; };
$('#bFull').onclick = () => { const d = document.documentElement; if (!document.fullscreenElement) (d.requestFullscreen || d.webkitRequestFullscreen || (() => { })).call(d); else document.exitFullscreen(); };
addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input')) return; if (e.key === 'ArrowLeft') $('#bNext').click(); if (e.key === 'ArrowRight') go(cur - 1); });
let tx = null, ty = 0; stage.addEventListener('touchstart', e => { if (e.target.tagName !== 'CANVAS' && e.target.type !== 'range') { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } }, { passive: true });
stage.addEventListener('touchend', e => { if (tx == null) return; const d = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null; if (Math.abs(d) > 70 && Math.abs(d) > Math.abs(dy) * 1.5) d > 0 ? $('#bNext').click() : go(cur - 1); });

/* الأسئلة: ١٠ نقاط لأول محاولة صحيحة، ٥ بعد خطأ */
els.forEach((el, i) => el.querySelectorAll('.opt').forEach(b => b.onclick = () => {
  const s = S[i], k = +b.dataset.k; if (answered[i]) return;
  if (k === s.a) {
    b.classList.add('ok'); answered[i] = 1; if (!wrong[i]) score += 1; addXp(wrong[i] ? 5 : 10); sfx('ok');
    el.querySelector('.fb').textContent = '👏 أحسنتِ! ' + (s.why || ''); el.querySelectorAll('.opt').forEach(x => x.disabled = true);
    if (!wrong[i]) celebrate('إجابة صحيحة!', s.why || '', 10);
    if (auto) setTimeout(() => { if (cur === i) go(i + 1); }, 3400);
  } else { wrong[i] = 1; b.classList.add('no'); sfx('no'); el.querySelector('.fb').textContent = 'حاولي مرة أخرى 💪'; setTimeout(() => b.classList.remove('no'), 600); }
}));

/* خلفية متحركة خفيفة: جسيمات فيروزية */
(function bg() {
  const c = $('#bgfx'), x = c.getContext('2d'); let W, H; const P = Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), r: 2 + Math.random() * 5, v: .0002 + Math.random() * .0005, a: Math.random() * 6 }));
  function rs() { const d = Math.min(devicePixelRatio || 1, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); } rs(); addEventListener('resize', rs);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  (function f(t) { x.clearRect(0, 0, W, H); P.forEach(p => { p.y -= p.v; if (p.y < -.05) p.y = 1.05; const X = (p.x + Math.sin(t / 3000 + p.a) * .02) * W, Y = p.y * H; x.beginPath(); x.arc(X, Y, p.r, 0, 7); x.fillStyle = 'rgba(42,157,154,.18)'; x.fill(); }); requestAnimationFrame(f); })(0);
})();

/* ===== مقدمة الفيديو ===== */
function intro() {
  if (!MEDIA.video || EMB && /[?&]nointro=1/.test(location.search)) return;
  const d = document.createElement('div'); d.id = 'intro';
  d.innerHTML = '<video src="' + MEDIA.video + '" poster="' + (MEDIA.poster || FALLBACK) + '" playsinline preload="auto"></video>'
    + '<div class="intro-ui"><h3>' + esc(L.title) + '</h3><p>' + esc(L.chapter) + '</p><button class="intro-play"><span>▶</span>شاهدي المقدمة</button></div>'
    + '<button class="intro-skip">تخطّي ←</button>';
  document.body.appendChild(d);
  const v = d.querySelector('video'), ui = d.querySelector('.intro-ui');
  const end = () => { d.classList.add('out'); v.pause(); setTimeout(() => d.remove(), 800); begin(); };
  d.querySelector('.intro-play').onclick = () => { ui.classList.add('hide'); v.muted = muted; v.play().catch(end); };
  v.onended = end; d.querySelector('.intro-skip').onclick = () => { d.classList.add('out'); v.pause(); setTimeout(() => d.remove(), 800); };
}

/* ===== المحاكاة (مشتركة مع المشغّل السابق) ===== */
