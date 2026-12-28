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
/* ===== المحاكاة ===== */
function setup(cv) {
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.max(300, r.width), h = Math.max(200, r.height);
  const k = w < 560 ? w / 560 : 1; cv._k = k;
  cv.width = w * d; cv.height = h * d;
  const x = cv.getContext('2d'); x.setTransform(d * k, 0, 0, d * k, 0, 0); return { x, W: w / k, H: h / k };
}
function loop(fn) { let on = true, last = performance.now(); (function f(t) { if (!on) return; const dt = Math.min(.05, (t - last) / 1000); last = t; fn(dt, t / 1000); requestAnimationFrame(f); })(last); return () => on = false; }
function slider(ctrl, label, min, max, val, step, cb, fmt) {
  const l = document.createElement('label'); l.innerHTML = esc(label) + ' <input type="range" min="' + min + '" max="' + max + '" step="' + (step || 1) + '" value="' + val + '"><span class="out"></span>';
  const inp = l.querySelector('input'), out = l.querySelector('.out'); const up = () => { out.textContent = fmt ? fmt(+inp.value) : AR(inp.value); cb(+inp.value); }; inp.oninput = up; up(); ctrl.appendChild(l); return inp;
}
function btn(ctrl, label, cb, on) { const b = document.createElement('button'); b.textContent = label; if (on) b.classList.add('on'); b.onclick = () => cb(b); ctrl.appendChild(b); return b; }
function group(ctrl, labels, cb, sel) { const bs = labels.map((t, i) => btn(ctrl, t, () => { bs.forEach(x => x.classList.remove('on')); bs[i].classList.add('on'); cb(i); }, i === (sel || 0))); return bs; }
function out(ctrl) { const s = document.createElement('span'); s.className = 'out'; ctrl.appendChild(s); return s; }
const T = (x, s, X, Y, o) => { x.save(); x.font = (o && o.f) || '700 16px Cairo'; x.fillStyle = (o && o.c) || '#fff'; x.textAlign = (o && o.a) || 'center'; x.textBaseline = 'middle'; x.fillText(s, X, Y); x.restore(); };
const circ = (x, X, Y, r, fill, stroke, lw) => { x.beginPath(); x.arc(X, Y, r, 0, 7); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw || 2; x.stroke(); } };
function glow(x, X, Y, r, col) { const g = x.createRadialGradient(X - r * .3, Y - r * .3, r * .1, X, Y, r); g.addColorStop(0, '#fff'); g.addColorStop(.25, col); g.addColorStop(1, shade(col)); circ(x, X, Y, r, g); }
function shade(c) { return c.replace(/^#(..)(..)(..)$/, (m, r, g, b) => '#' + [r, g, b].map(h => Math.round(parseInt(h, 16) * .45).toString(16).padStart(2, '0')).join('')); }
function arrow(x, x1, y1, x2, y2, col, w) { const a = Math.atan2(y2 - y1, x2 - x1); x.strokeStyle = x.fillStyle = col; x.lineWidth = w || 4; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); x.beginPath(); x.moveTo(x2, y2); x.lineTo(x2 - 14 * Math.cos(a - .45), y2 - 14 * Math.sin(a - .45)); x.lineTo(x2 - 14 * Math.cos(a + .45), y2 - 14 * Math.sin(a + .45)); x.fill(); }
function graph(x, X, Y, W, H, pts, xmax, ymax, xl, yl, col) {
  x.fillStyle = 'rgba(255,255,255,.04)'; x.fillRect(X, Y, W, H); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 1;
  for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(X, Y + H * i / 5); x.lineTo(X + W, Y + H * i / 5); x.stroke(); x.beginPath(); x.moveTo(X + W * i / 5, Y); x.lineTo(X + W * i / 5, Y + H); x.stroke(); }
  x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y + H); x.lineTo(X + W, Y + H); x.stroke();
  T(x, xl, X + W / 2, Y + H + 16, { f: '700 13px Cairo' }); x.save(); x.translate(X - 16, Y + H / 2); x.rotate(-Math.PI / 2); T(x, yl, 0, 0, { f: '700 13px Cairo' }); x.restore();
  x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); pts.forEach((p, i) => { const px = X + Math.min(1, p[0] / xmax) * W, py = Y + H - Math.max(0, Math.min(1, p[1] / ymax)) * H; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke();
}
function car(x, X, Y, s, col) {
  x.save(); x.translate(X, Y); x.scale(s, s);
  x.fillStyle = col; x.beginPath(); x.roundRect ? x.roundRect(-40, -22, 80, 22, 8) : x.rect(-40, -22, 80, 22); x.fill();
  x.beginPath(); x.roundRect ? x.roundRect(-22, -38, 42, 20, 8) : x.rect(-22, -38, 42, 20); x.fill();
  x.fillStyle = '#bfe6ff'; x.fillRect(-16, -34, 15, 12); x.fillRect(2, -34, 13, 12);
  circ(x, -24, 0, 10, '#222', '#888', 3); circ(x, 24, 0, 10, '#222', '#888', 3); x.restore();
}
const EL = [['H', 'الهيدروجين', 1], ['He', 'الهيليوم', 2], ['C', 'الكربون', 6], ['N', 'النيتروجين', 7], ['O', 'الأكسجين', 8], ['Ne', 'النيون', 10], ['Na', 'الصوديوم', 11], ['Mg', 'المغنيسيوم', 12], ['Cl', 'الكلور', 17], ['Ar', 'الأرجون', 18]];
const shells = z => { const s = []; let r = z; [2, 8, 8].forEach(c => { if (r > 0) { s.push(Math.min(c, r)); r -= c; } }); return s; };

const SIMS = {
  atom(cv, ctrl) {
    let e = EL[4]; const { x, W, H } = setup(cv);
    group(ctrl, EL.map(a => a[0]), i => e = EL[i], 4);
    return loop((dt, t) => {
      x.clearRect(0, 0, W, H); const cx = W * .38, cy = H / 2, sh = shells(e[2]), R0 = Math.min(W, H) * .11, gap = Math.min(W, H) * .11;
      sh.forEach((n, k) => { const r = R0 + gap * (k + 1); circ(x, cx, cy, r, null, 'rgba(255,255,255,.25)', 2); for (let j = 0; j < n; j++) { const a = t * (1.2 - k * .3) + j / n * Math.PI * 2; glow(x, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 8, k === sh.length - 1 ? '#facc15' : '#38bdf8'); } T(x, AR(n), cx + r + 2, cy - 12, { f: '800 13px Cairo', c: '#ffd36b' }); });
      for (let i = 0; i < Math.min(e[2] * 2, 24); i++) { const a = i * 2.4, rr = Math.sqrt(i) * R0 * .17; glow(x, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, R0 * .2, i % 2 ? '#ef4444' : '#cbd5e1'); }
      const px = W * .8; T(x, e[1] + ' (' + e[0] + ')', px, H * .14, { f: '900 24px Cairo', c: '#ffd36b' });
      T(x, 'العدد الذري: ' + AR(e[2]) + '  ·  التوزيع: ' + sh.map(AR).join('، '), px, H * .24, { f: '700 15px Cairo' });
      T(x, 'الإلكترونات الخارجية: ' + AR(sh[sh.length - 1]), px, H * .32, { f: '800 16px Cairo', c: '#facc15' });
      // التمثيل النقطي
      const v = sh[sh.length - 1], dy = H * .58; x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(px - 90, dy - 75, 180, 150); T(x, 'التمثيل النقطي', px, dy - 60, { f: '700 13px Cairo' });
      T(x, e[0], px, dy + 6, { f: '900 46px Cairo' }); const sp = [[0, -40], [36, 0], [0, 44], [-36, 0]];
      for (let j = 0; j < v; j++) { const s = sp[j % 4], o = j >= 4 ? 9 : -9; const horiz = s[1] === 0; circ(x, px + s[0] + (horiz ? 0 : o), dy + s[1] + (horiz ? o : 0), 5, '#facc15'); }
      T(x, (v === 8 || e[2] === 2) ? '✅ مستقرة (مستوى خارجي مكتمل)' : '⚡ تميل إلى الاتحاد مع ذرات أخرى', px, dy + 92, { f: '800 14px Cairo', c: (v === 8 || e[2] === 2) ? '#4ade80' : '#fb923c' });
    });
  },
  bond(cv, ctrl) {
    let mode = 0, t0 = performance.now() / 1000; const { x, W, H } = setup(cv);
    group(ctrl, ['⚡ رابطة أيونية (NaCl)', '🤝 رابطة تساهمية (H₂O)', '🔩 رابطة فلزية'], i => { mode = i; t0 = performance.now() / 1000; });
    btn(ctrl, '🔁 إعادة', () => t0 = performance.now() / 1000);
    return loop((dt, t) => {
      x.clearRect(0, 0, W, H); const k = Math.min(1, (t - t0) / 3.5), cy = H / 2, R = Math.min(W, H) * .16;
      if (mode === 0) {
        const sep = W * .22 * (1 - .35 * Math.max(0, (k - .7) / .3));
        const ax = W / 2 - sep, bx = W / 2 + sep;
        glow(x, ax, cy, R * .45, '#a855f7'); glow(x, bx, cy, R * .55, '#22c55e');
        [R * .8, R * 1.1].forEach(r => { circ(x, ax, cy, r, null, 'rgba(255,255,255,.2)'); circ(x, bx, cy, r, null, 'rgba(255,255,255,.2)'); });
        for (let j = 0; j < 7; j++) { const a = t + j / 8 * 6.28; glow(x, bx + Math.cos(a) * R * 1.1, cy + Math.sin(a) * R * 1.1, 7, '#38bdf8'); }
        const ex = ax + R * 1.1 + (bx - R * 1.1 - ax - R * 1.1 + R * 2.2 * .0) * k, ey = cy - Math.sin(k * Math.PI) * R * .8;
        glow(x, k < 1 ? ex : bx + Math.cos(t + 7 / 8 * 6.28) * R * 1.1, k < 1 ? ey : cy + Math.sin(t + 7 / 8 * 6.28) * R * 1.1, 8, '#facc15');
        T(x, k > .95 ? 'Na⁺' : 'Na', ax, cy, { f: '900 22px Cairo' }); T(x, k > .95 ? 'Cl⁻' : 'Cl', bx, cy, { f: '900 22px Cairo' });
        T(x, k < 1 ? 'الصوديوم يعطي إلكترونه الخارجي للكلور...' : '✅ تكوّن أيونان مختلفان في الشحنة فتجاذبا ← كلوريد الصوديوم NaCl', W / 2, H * .88, { f: '800 18px Cairo', c: '#ffd36b' });
      } else if (mode === 1) {
        const ox = W / 2, oy = cy + R * .2, hx = R * 1.05, hy = R * .7;
        glow(x, ox, oy, R * .55, '#ef4444'); T(x, 'O', ox, oy, { f: '900 26px Cairo' });
        [[-1, 1], [1, 1]].forEach(([sx]) => { const X = ox + sx * hx * Math.min(1, .6 + k), Y = oy - hy; glow(x, X, Y, R * .35, '#e2e8f0'); T(x, 'H', X, Y, { f: '900 20px Cairo', c: '#111' });
          const mx = (X + ox) / 2, my = (Y + oy) / 2; for (let j = 0; j < 2; j++) { const a = t * 2 + j * Math.PI; glow(x, mx + Math.cos(a) * 9, my + Math.sin(a) * 9, 6, '#facc15'); } });
        for (let j = 0; j < 4; j++) { const a = Math.PI / 2 + (j - 1.5) * .5; glow(x, ox + Math.cos(a) * R * .85, oy + Math.sin(a) * R * .85, 6, '#38bdf8'); }
        T(x, 'كل ذرة هيدروجين تشارك الأكسجين بزوج من الإلكترونات (رابطتان تساهميتان أحاديتان)', W / 2, H * .88, { f: '800 17px Cairo', c: '#ffd36b' });
      } else {
        const cols = 7, rows = 4, gx = W * .7 / cols, gy = H * .55 / rows, sx = W * .15 + gx / 2, sy = H * .15 + gy / 2;
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { glow(x, sx + i * gx, sy + j * gy, Math.min(gx, gy) * .28, '#94a3b8'); T(x, '+', sx + i * gx, sy + j * gy, { f: '900 16px Cairo' }); }
        for (let i = 0; i < 34; i++) { const px = W * .15 + ((i * 97 + t * 60 * (1 + i % 3)) % (W * .7)), py = H * .15 + ((i * 53 + Math.sin(t + i) * 20) % (H * .55)); glow(x, px, py, 5, '#facc15'); }
        T(x, 'أيونات فلزية موجبة في «بحر» من الإلكترونات الحرة ← توصيل للكهرباء والحرارة', W / 2, H * .88, { f: '800 17px Cairo', c: '#ffd36b' });
      }
    });
  },
  balance(cv, ctrl) {
    const RX = [
      { n: 'H₂ + O₂ ← H₂O', L: [['H₂', { H: 2 }], ['O₂', { O: 2 }]], R: [['H₂O', { H: 2, O: 1 }]] },
      { n: 'N₂ + H₂ ← NH₃', L: [['N₂', { N: 2 }], ['H₂', { H: 2 }]], R: [['NH₃', { N: 1, H: 3 }]] },
      { n: 'CH₄ + O₂ ← CO₂ + H₂O', L: [['CH₄', { C: 1, H: 4 }], ['O₂', { O: 2 }]], R: [['CO₂', { C: 1, O: 2 }], ['H₂O', { H: 2, O: 1 }]] }];
    const COL = { H: '#e2e8f0', O: '#ef4444', N: '#3b82f6', C: '#334155' };
    let r = RX[0], co = [], done = false; const { x, W, H } = setup(cv);
    const reset = () => { co = r.L.concat(r.R).map(() => 1); done = false; build(); };
    const box = document.createElement('div'); box.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;justify-content:center;width:100%';
    group(ctrl, RX.map(q => q.n), i => { r = RX[i]; reset(); }); ctrl.appendChild(box);
    function build() { box.innerHTML = ''; r.L.concat(r.R).forEach((m, i) => { const w = document.createElement('label'); w.innerHTML = '<button>−</button><b style="min-width:26px;text-align:center;font-size:18px">' + AR(co[i]) + '</b><button>+</button> ' + m[0]; const [mi, pl] = w.querySelectorAll('button'); mi.onclick = () => { co[i] = Math.max(1, co[i] - 1); build(); }; pl.onclick = () => { co[i] = Math.min(6, co[i] + 1); build(); }; box.appendChild(w); }); }
    reset();
    const count = side => { const c = {}; const arr = side === 'L' ? r.L : r.R, off = side === 'L' ? 0 : r.L.length; arr.forEach((m, i) => Object.entries(m[1]).forEach(([e, n]) => c[e] = (c[e] || 0) + n * co[off + i])); return c; };
    return loop((dt, t) => {
      x.clearRect(0, 0, W, H); const cl = count('L'), cr = count('R'), els = [...new Set(Object.keys(cl).concat(Object.keys(cr)))];
      const ok = els.every(e => cl[e] === cr[e]); const tl = Object.values(cl).reduce((a, b) => a + b, 0), tr = Object.values(cr).reduce((a, b) => a + b, 0);
      const tilt = ok ? 0 : Math.max(-.25, Math.min(.25, (tr - tl) * .04));
      const cx = W / 2, cy = H * .42, arm = W * .34;
      x.fillStyle = '#94a3b8'; x.fillRect(cx - 6, cy, 12, H * .38); x.fillRect(cx - 60, cy + H * .38, 120, 10);
      x.save(); x.translate(cx, cy); x.rotate(tilt); x.fillStyle = '#cbd5e1'; x.fillRect(-arm, -5, arm * 2, 10); x.restore();
      [[-1, r.L, 0, cl], [1, r.R, r.L.length, cr]].forEach(([s, arr, off, cnt]) => {
        const px = cx + s * arm * Math.cos(tilt), py = cy + s * arm * Math.sin(tilt);
        x.strokeStyle = '#cbd5e1'; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 60, py + 50); x.moveTo(px, py); x.lineTo(px + 60, py + 50); x.stroke();
        x.fillStyle = 'rgba(255,255,255,.15)'; x.fillRect(px - 80, py + 50, 160, 8);
        let k = 0; arr.forEach((m, i) => { for (let q = 0; q < co[off + i]; q++) { const ats = Object.entries(m[1]).flatMap(([e, n]) => Array(n).fill(e)); const bx = px - 66 + (k % 5) * 30, by = py + 36 - Math.floor(k / 5) * 26; ats.forEach((e, j) => glow(x, bx + j * 9 - ats.length * 4, by - (j % 2) * 6, 10, COL[e])); k++; } });
        T(x, Object.entries(cnt).map(([e, n]) => e + ': ' + AR(n)).join('   '), px, py + 80, { f: '800 16px Cairo', c: '#ffd36b' });
      });
      T(x, (r.L.map((m, i) => (co[i] > 1 ? AR(co[i]) : '') + m[0]).join(' + ') + '  ←  ' + r.R.map((m, i) => (co[r.L.length + i] > 1 ? AR(co[r.L.length + i]) : '') + m[0]).join(' + ')), W / 2, H * .1, { f: '900 24px Cairo' });
      T(x, ok ? '✅ المعادلة موزونة! عدد ذرات كل عنصر متساوٍ في الطرفين' : 'غيّري المعاملات حتى تتساوى الذرات', W / 2, H * .92, { f: '800 17px Cairo', c: ok ? '#4ade80' : '#fb923c' });
      if (ok && !done) { done = true; applause(1.6); chime(true); } if (!ok) done = false;
    });
  },
  rate(cv, ctrl) {
    let temp = 3, conc = 20, surf = 2, cat = false, P = [], prods = 0, hist = [], acc = 0; const { x, W, H } = setup(cv);
    const BX = W * .62;
    function init() { P = []; prods = 0; hist = []; for (let i = 0; i < conc; i++) P.push(mk(0)); for (let i = 0; i < conc; i++) P.push(mk(1, i >= conc * surf / 4)); }
    function mk(type, locked) { return { x: 20 + Math.random() * (BX - 40), y: 20 + Math.random() * (H - 40), vx: (Math.random() - .5), vy: (Math.random() - .5), t: type, locked }; }
    slider(ctrl, '🌡️ الحرارة', 1, 6, temp, 1, v => temp = v);
    slider(ctrl, '🧪 التركيز', 6, 40, conc, 2, v => { conc = v; init(); });
    slider(ctrl, '🧂 مساحة السطح', 1, 4, surf, 1, v => { surf = v; init(); }, v => ['', 'قطعة كبيرة', 'قطع', 'قطع صغيرة', 'مسحوق'][v]);
    btn(ctrl, '⚗️ محفّز', b => { cat = !cat; b.classList.toggle('on', cat); });
    btn(ctrl, '🔁 إعادة', init); init();
    return loop((dt) => {
      x.clearRect(0, 0, W, H); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 2; x.strokeRect(8, 8, BX - 16, H - 16);
      const sp = 40 + temp * 35, need = cat ? 1.5 : 3.2;
      const locked = P.filter(p => p.locked); if (locked.length) { const s = Math.sqrt(locked.length) * 9; x.fillStyle = '#7f1d1d'; x.fillRect(BX - 30 - s, H - 30 - s, s, s); }
      P.forEach(p => { if (p.locked || p.t === 3) return; p.x += p.vx * sp * dt; p.y += p.vy * sp * dt; if (p.x < 16 || p.x > BX - 16) p.vx *= -1; if (p.y < 16 || p.y > H - 16) p.vy *= -1; });
      for (let i = 0; i < P.length; i++) { const a = P[i]; if (a.t !== 0 || a.locked) continue; for (let j = 0; j < P.length; j++) { const b = P[j]; if (b.t !== 1 || b.locked) continue; if (Math.hypot(a.x - b.x, a.y - b.y) < 12) { const en = temp * (.6 + Math.random() * .8); if (en > need) { a.t = 2; b.t = 3; prods++; acc++; const L = P.find(q => q.locked); if (L) { L.locked = false; L.x = BX - 40; L.y = H - 40; } } break; } } }
      P.forEach(p => { if (p.locked || p.t === 3) return; glow(x, p.x, p.y, p.t === 2 ? 9 : 6, p.t === 0 ? '#38bdf8' : p.t === 1 ? '#ef4444' : '#4ade80'); });
      hist.push(prods); if (hist.length > 600) hist.shift();
      graph(x, BX + 40, 30, W - BX - 60, H - 110, hist.map((v, i) => [i, v]), 600, conc, 'الزمن', 'النواتج', '#4ade80');
      T(x, 'النواتج: ' + AR(prods) + ' / ' + AR(conc), BX + (W - BX) / 2 + 10, H - 40, { f: '900 18px Cairo', c: '#4ade80' });
      T(x, cat ? '⚗️ المحفّز يقلل طاقة التنشيط' : '', BX + (W - BX) / 2 + 10, H - 18, { f: '700 13px Cairo', c: '#ffd36b' });
    });
  },
  motion(cv, ctrl) {
    let v = 5, t = 0, d = 0, run = false, paused = false, pts = [[0, 0]]; const { x, W, H } = setup(cv);
    slider(ctrl, '🚗 السرعة (م/ث)', 1, 10, v, 1, val => v = val);
    btn(ctrl, '▶ تشغيل', () => { run = true; paused = false; });
    btn(ctrl, '⏸️ توقف السيارة', b => { paused = !paused; b.classList.toggle('on', paused); });
    btn(ctrl, '🔁 إعادة', () => { t = 0; d = 0; run = false; paused = false; pts = [[0, 0]]; });
    return loop(dt => {
      if (run && t < 20) { t += dt; if (!paused) d += v * dt; pts.push([t, d]); }
      x.clearRect(0, 0, W, H); const ty = H * .3, tx0 = 30, tx1 = W - 30;
      x.fillStyle = '#334155'; x.fillRect(tx0, ty - 4, tx1 - tx0, 40); x.setLineDash([16, 12]); x.strokeStyle = '#facc15'; x.lineWidth = 2; x.beginPath(); x.moveTo(tx0, ty + 16); x.lineTo(tx1, ty + 16); x.stroke(); x.setLineDash([]);
      for (let m = 0; m <= 200; m += 25) { const px = tx1 - (tx1 - tx0) * m / 200; T(x, AR(m) + 'م', px, ty + 52, { f: '700 12px Cairo' }); }
      car(x, tx1 - (tx1 - tx0) * Math.min(d, 200) / 200, ty + 6, .9, '#f97316');
      T(x, 'الزمن: ' + AR(t.toFixed(1)) + ' ث   ·   المسافة: ' + AR(d.toFixed(1)) + ' م   ·   السرعة المتوسطة: ' + AR((t ? d / t : 0).toFixed(1)) + ' م/ث', W / 2, H * .1, { f: '800 17px Cairo', c: '#ffd36b' });
      graph(x, 70, H * .5, W - 120, H * .38, pts, 20, 200, 'الزمن (ث)', 'المسافة (م)', '#38bdf8');
    });
  },
  accel(cv, ctrl) {
    let a = 2, v0 = 2, v = 2, t = 0, d = 0, run = false, pts = [[0, 2]]; const { x, W, H } = setup(cv);
    slider(ctrl, 'السرعة الابتدائية', 0, 15, v0, 1, val => { v0 = val; if (!run) { v = val; pts = [[0, val]]; } });
    slider(ctrl, 'التسارع (م/ث²)', -3, 3, a, .5, val => a = val, val => AR(val) + (val > 0 ? ' ⬆' : val < 0 ? ' ⬇' : ''));
    btn(ctrl, '▶ تشغيل', () => run = true); btn(ctrl, '🔁 إعادة', () => { run = false; t = 0; d = 0; v = v0; pts = [[0, v0]]; });
    return loop(dt => {
      if (run && t < 10) { t += dt; v = Math.max(0, v + a * dt); d += v * dt; pts.push([t, v]); }
      x.clearRect(0, 0, W, H); const ty = H * .28;
      x.fillStyle = '#334155'; x.fillRect(20, ty - 4, W - 40, 40);
      const px = W - 30 - ((d * 6) % (W - 60)); car(x, px, ty + 6, .9, '#f59e0b');
      for (let i = 0; i < Math.min(8, v); i++) { x.strokeStyle = 'rgba(255,255,255,' + (.4 - i * .04) + ')'; x.beginPath(); x.moveTo(px + 44 + i * 6, ty - 10 + i * 4); x.lineTo(px + 70 + i * 10, ty - 10 + i * 4); x.stroke(); }
      T(x, 'الزمن: ' + AR(t.toFixed(1)) + ' ث   ·   السرعة: ' + AR(v.toFixed(1)) + ' م/ث   ·   ت = (ع٢ − ع١) ÷ ز = ' + AR(t ? ((v - v0) / t).toFixed(1) : a) + ' م/ث²', W / 2, H * .08, { f: '800 16px Cairo', c: '#ffd36b' });
      T(x, a > 0 ? 'تسارع موجب: السرعة تزداد' : a < 0 ? 'تسارع سالب (تباطؤ): السرعة تقل' : 'التسارع صفر: سرعة ثابتة', W / 2, H * .45, { f: '800 16px Cairo', c: a > 0 ? '#4ade80' : a < 0 ? '#f87171' : '#cbd5e1' });
      graph(x, 70, H * .53, W - 120, H * .35, pts, 10, 30, 'الزمن (ث)', 'السرعة (م/ث)', '#f59e0b');
    });
  },
  collision(cv, ctrl) {
    let m1 = 2, m2 = 2, u1 = 4, u2 = 0, sticky = false, x1, x2, v1, v2, hit = false; const { x, W, H } = setup(cv);
    const reset = () => { x1 = W * .2; x2 = W * .65; v1 = u1; v2 = u2; hit = false; };
    slider(ctrl, 'كتلة العربة الحمراء', 1, 6, m1, 1, v => { m1 = v; reset(); }, v => AR(v) + ' كجم');
    slider(ctrl, 'سرعتها', 1, 6, u1, 1, v => { u1 = v; reset(); }, v => AR(v) + ' م/ث');
    slider(ctrl, 'كتلة العربة الزرقاء', 1, 6, m2, 1, v => { m2 = v; reset(); }, v => AR(v) + ' كجم');
    slider(ctrl, 'سرعتها', -4, 0, u2, 1, v => { u2 = v; reset(); }, v => AR(v) + ' م/ث');
    group(ctrl, ['🎱 ارتدادي', '🧲 التحامي'], i => { sticky = i === 1; reset(); });
    btn(ctrl, '▶ تصادم', reset); reset();
    return loop(dt => {
      const s = 40; x1 += v1 * s * dt * .5; x2 += v2 * s * dt * .5; const w1 = 40 + m1 * 8, w2 = 40 + m2 * 8;
      if (!hit && x1 + w1 / 2 >= x2 - w2 / 2) { hit = true; if (sticky) { const v = (m1 * u1 + m2 * u2) / (m1 + m2); v1 = v2 = v; } else { v1 = ((m1 - m2) * u1 + 2 * m2 * u2) / (m1 + m2); v2 = ((m2 - m1) * u2 + 2 * m1 * u1) / (m1 + m2); } }
      if (hit && sticky) x2 = x1 + w1 / 2 + w2 / 2;
      x.clearRect(0, 0, W, H); const gy = H * .5; x.fillStyle = '#334155'; x.fillRect(0, gy + 26, W, 8);
      // الاتجاه: يمين الشاشة موجب في الرسم (لا يهم الطالبة) — نرسم من اليسار لليمين
      [[x1, w1, '#ef4444', m1, v1], [x2, w2, '#3b82f6', m2, v2]].forEach(([X, w, c, m, v]) => { if (X < -100 || X > W + 100) return; x.fillStyle = c; x.fillRect(X - w / 2, gy - 22, w, 44); circ(x, X - w / 3, gy + 26, 9, '#111'); circ(x, X + w / 3, gy + 26, 9, '#111'); T(x, AR(m) + ' كجم', X, gy, { f: '800 15px Cairo' }); if (Math.abs(v) > .05) arrow(x, X, gy - 40, X + v * 16, gy - 40, '#ffd36b', 4); });
      const pb = m1 * u1 + m2 * u2, pa = m1 * v1 + m2 * v2;
      T(x, 'الزخم قبل التصادم: ' + AR(m1) + '×' + AR(u1) + ' + ' + AR(m2) + '×(' + AR(u2) + ') = ' + AR(pb.toFixed(1)) + ' كجم·م/ث', W / 2, H * .12, { f: '800 17px Cairo' });
      T(x, hit ? 'الزخم بعد التصادم: ' + AR(pa.toFixed(1)) + ' كجم·م/ث  ✅ الزخم محفوظ' : 'الزخم بعد التصادم: ...', W / 2, H * .22, { f: '800 17px Cairo', c: hit ? '#4ade80' : '#cbd5e1' });
      T(x, 'السرعة بعد التصادم: الحمراء ' + AR(v1.toFixed(1)) + ' م/ث · الزرقاء ' + AR(v2.toFixed(1)) + ' م/ث', W / 2, H * .85, { f: '700 15px Cairo', c: '#ffd36b' });
    });
  },
  newton2(cv, ctrl) {
    let F = 20, m = 4, fr = true, v = 0, X = 0; const { x, W, H } = setup(cv);
    slider(ctrl, '➡️ القوة', 0, 60, F, 5, val => F = val, val => AR(val) + ' نيوتن');
    slider(ctrl, '📦 الكتلة', 1, 20, m, 1, val => m = val, val => AR(val) + ' كجم');
    btn(ctrl, '🧱 احتكاك', b => { fr = !fr; b.classList.toggle('on', fr); }, true);
    btn(ctrl, '🔁 إعادة', () => { v = 0; X = 0; });
    return loop(dt => {
      const f = fr ? Math.min(.15 * m * 9.8, Math.abs(F) + Math.abs(v) * 100) * (v > .01 || F > 0 ? 1 : 0) : 0;
      const net = F - (fr ? (v > .01 ? .15 * m * 9.8 : Math.min(F, .15 * m * 9.8)) : 0), a = net / m;
      v = Math.max(0, v + a * dt); if (fr && F === 0 && v < .05) v = 0; X = (X + v * dt * 30) % (W + 120);
      x.clearRect(0, 0, W, H); const gy = H * .55; x.fillStyle = fr ? '#78350f' : '#93c5fd'; x.fillRect(0, gy + 30, W, 10);
      const cx = W - 60 - X, bw = 50 + m * 3; x.fillStyle = '#6366f1'; x.fillRect(cx - bw / 2, gy - 30, bw, 60); circ(x, cx - bw / 3, gy + 32, 9, '#111'); circ(x, cx + bw / 3, gy + 32, 9, '#111'); T(x, AR(m) + ' كجم', cx, gy, { f: '800 15px Cairo' });
      if (F > 0) arrow(x, cx + bw / 2 + 70 + F, gy, cx + bw / 2 + 6, gy, '#4ade80', 6);
      if (fr && (v > .01 || F > 0)) arrow(x, cx - bw / 2 - 6, gy + 18, cx - bw / 2 - 6 - Math.min(80, .15 * m * 9.8 * 1.5), gy + 18, '#f87171', 4);
      T(x, 'القوة المحصلة = ' + AR(Math.max(0, net).toFixed(1)) + ' نيوتن   ·   التسارع ت = ق ÷ ك = ' + AR(Math.max(0, a).toFixed(2)) + ' م/ث²   ·   السرعة = ' + AR(v.toFixed(1)) + ' م/ث', W / 2, H * .12, { f: '800 16px Cairo', c: '#ffd36b' });
      T(x, !fr && F === 0 && v > 0 ? '🚀 القانون الأول: لا قوة محصلة ← العربة تستمر بسرعة ثابتة' : fr ? '🧱 الاحتكاك يعاكس الحركة' : 'بلا احتكاك', W / 2, H * .24, { f: '800 16px Cairo', c: '#93c5fd' });
    });
  },
  newton3(cv, ctrl) {
    let m1 = 40, m2 = 60, v1 = 0, v2 = 0, X1, X2, push = 0; const { x, W, H } = setup(cv);
    const reset = () => { v1 = v2 = 0; X1 = W / 2 + 30; X2 = W / 2 - 30; push = 0; };
    slider(ctrl, 'كتلة المتزلّجة البرتقالية', 30, 80, m1, 5, v => { m1 = v; reset(); }, v => AR(v) + ' كجم');
    slider(ctrl, 'كتلة المتزلّجة الزرقاء', 30, 80, m2, 5, v => { m2 = v; reset(); }, v => AR(v) + ' كجم');
    btn(ctrl, '🤲 ادفعا!', () => { reset(); push = .4; }); btn(ctrl, '🔁 إعادة', reset); reset();
    const F = 120;
    return loop(dt => {
      if (push > 0) { push -= dt; v1 += F / m1 * dt; v2 -= F / m2 * dt; }
      X1 += v1 * dt * 40; X2 += v2 * dt * 40;
      x.clearRect(0, 0, W, H); const gy = H * .62; x.fillStyle = '#bae6fd'; x.fillRect(0, gy + 50, W, 14);
      [[X1, m1, '#f97316', 1], [X2, m2, '#3b82f6', -1]].forEach(([X, m, c, s]) => { const r = 26 + m * .5; circ(x, X, gy - 40 - r, r * .55, '#fcd34d'); x.fillStyle = c; x.beginPath(); x.roundRect ? x.roundRect(X - r * .6, gy - 40 - r * .4, r * 1.2, r * 1.9, 10) : x.rect(X - r * .6, gy - 40 - r * .4, r * 1.2, r * 1.9); x.fill(); x.fillStyle = '#e5e7eb'; x.fillRect(X - r * .7, gy + 44, r * 1.4, 5); T(x, AR(m) + ' كجم', X, gy - 10, { f: '800 13px Cairo' }); });
      if (push > 0) { arrow(x, (X1 + X2) / 2 + 10, gy - 40, (X1 + X2) / 2 + 80, gy - 40, '#4ade80', 6); arrow(x, (X1 + X2) / 2 - 10, gy - 40, (X1 + X2) / 2 - 80, gy - 40, '#4ade80', 6); }
      T(x, 'قوة الفعل = قوة رد الفعل = ' + AR(F) + ' نيوتن (متساويتان ومتعاكستان)', W / 2, H * .1, { f: '800 17px Cairo', c: '#4ade80' });
      T(x, 'تسارع البرتقالية = ' + AR((F / m1).toFixed(1)) + ' م/ث²   ·   تسارع الزرقاء = ' + AR((F / m2).toFixed(1)) + ' م/ث²', W / 2, H * .2, { f: '800 16px Cairo', c: '#ffd36b' });
      T(x, 'الزخم: ' + AR((m1 * v1).toFixed(0)) + ' و ' + AR((m2 * v2).toFixed(0)) + ' ← المجموع = ' + AR(Math.abs(m1 * v1 + m2 * v2).toFixed(0)), W / 2, H * .3, { f: '700 15px Cairo' });
    });
  },
  ohm(cv, ctrl) {
    let V = 6, R = 6, ph = 0; const { x, W, H } = setup(cv);
    slider(ctrl, '🔋 الجهد', 1, 12, V, 1, v => V = v, v => AR(v) + ' فولت');
    slider(ctrl, '〰️ المقاومة', 1, 20, R, 1, v => R = v, v => AR(v) + ' أوم');
    return loop(dt => {
      const I = V / R; ph += I * dt * 60; x.clearRect(0, 0, W, H);
      const L = W * .18, Rr = W * .82, T0 = H * .22, B = H * .78; x.strokeStyle = '#d97706'; x.lineWidth = 6; x.strokeRect(L, T0, Rr - L, B - T0);
      // بطارية
      x.fillStyle = '#111'; x.fillRect(L - 26, H / 2 - 40, 52, 80); x.fillStyle = '#facc15'; x.fillRect(L - 22, H / 2 - 36, 44, 30); T(x, AR(V) + 'V', L, H / 2 + 18, { f: '900 16px Cairo', c: '#facc15' });
      // مقاومة
      x.strokeStyle = '#e2e8f0'; x.lineWidth = 4; x.beginPath(); const rx = (L + Rr) / 2 - 60; x.moveTo(rx, B); for (let i = 0; i <= 12; i++) x.lineTo(rx + i * 10, B + (i % 2 ? -14 : 14) * (i && i < 12 ? 1 : 0)); x.stroke(); T(x, AR(R) + ' Ω', rx + 60, B + 30, { f: '800 15px Cairo' });
      // مصباح
      const bx = Rr, by = H / 2, br = Math.min(1, I / 4); const g = x.createRadialGradient(bx, by, 4, bx, by, 90); g.addColorStop(0, 'rgba(255,236,150,' + br + ')'); g.addColorStop(1, 'rgba(255,200,50,0)'); circ(x, bx, by, 90, g); circ(x, bx, by, 26, 'rgba(255,250,210,' + (.25 + br * .75) + ')', '#fff', 2);
      // إلكترونات
      const per = 2 * ((Rr - L) + (B - T0)); for (let i = 0; i < 26; i++) { let s = ((i / 26) * per + ph) % per, px, py; const w = Rr - L, h = B - T0; if (s < w) { px = L + s; py = T0; } else if (s < w + h) { px = Rr; py = T0 + s - w; } else if (s < 2 * w + h) { px = Rr - (s - w - h); py = B; } else { px = L; py = B - (s - 2 * w - h); } circ(x, px, py, 5, '#38bdf8'); }
      T(x, 'التيار = الجهد ÷ المقاومة = ' + AR(V) + ' ÷ ' + AR(R) + ' = ' + AR(I.toFixed(2)) + ' أمبير', W / 2, H * .09, { f: '900 19px Cairo', c: '#ffd36b' });
    });
  },
  circuits(cv, ctrl) {
    let par = false, on = [true, true, true], ph = 0; const { x, W, H } = setup(cv); let bulbs = [];
    group(ctrl, ['➖ توالي', '🔀 توازي'], i => par = i === 1);
    btn(ctrl, '💡 إرجاع المصابيح', () => on = [true, true, true]);
    cv.onclick = e => { const r = cv.getBoundingClientRect(), mx = (e.clientX - r.left) / (cv._k || 1), my = (e.clientY - r.top) / (cv._k || 1); bulbs.forEach((b, i) => { if (Math.hypot(mx - b[0], my - b[1]) < 34) on[i] = !on[i]; }); };
    return loop(dt => {
      x.clearRect(0, 0, W, H); ph += dt * 80; const L = W * .15, R = W * .85, T0 = H * .2, B = H * .82; x.strokeStyle = '#d97706'; x.lineWidth = 5; bulbs = [];
      x.fillStyle = '#111'; x.fillRect(L - 22, (T0 + B) / 2 - 36, 44, 72); x.fillStyle = '#facc15'; x.fillRect(L - 18, (T0 + B) / 2 - 32, 36, 26);
      let lit;
      if (!par) { x.strokeRect(L, T0, R - L, B - T0); [0, 1, 2].forEach(i => bulbs.push([L + (R - L) * (i + 1) / 4, T0])); lit = on.every(Boolean); }
      else { x.beginPath(); x.moveTo(L, T0); x.lineTo(L, B); x.moveTo(L, T0); x.lineTo(R * .95, T0); x.moveTo(L, B); x.lineTo(R * .95, B); x.stroke(); [0, 1, 2].forEach(i => { const bx = L + (R - L) * (i + 1.3) / 3.6; x.beginPath(); x.moveTo(bx, T0); x.lineTo(bx, B); x.stroke(); bulbs.push([bx, (T0 + B) / 2]); }); }
      bulbs.forEach((b, i) => { const isOn = on[i] && (par || lit), br = par ? 1 : .55; if (isOn) { const g = x.createRadialGradient(b[0], b[1], 4, b[0], b[1], 70); g.addColorStop(0, 'rgba(255,236,150,' + br + ')'); g.addColorStop(1, 'rgba(255,200,50,0)'); circ(x, b[0], b[1], 70, g); }
        if (on[i]) circ(x, b[0], b[1], 24, isOn ? 'rgba(255,250,210,.95)' : 'rgba(120,120,120,.6)', '#fff', 2); else { circ(x, b[0], b[1], 24, null, 'rgba(255,255,255,.4)', 2); T(x, '✖', b[0], b[1], { f: '900 20px Cairo', c: '#f87171' }); } });
      T(x, par ? 'دائرة توازي: لكل مصباح مسار مستقل' : 'دائرة توالي: مسار واحد للتيار', W / 2, H * .07, { f: '900 19px Cairo', c: '#ffd36b' });
      T(x, 'اضغطي على مصباح لنزعه أو إرجاعه — ' + (par ? 'تبقى المصابيح الأخرى مضيئة ✅' : (lit ? 'لاحظي أن الإضاءة أخفت' : '⚠️ انقطع المسار فانطفأت كل المصابيح')), W / 2, H * .93, { f: '800 15px Cairo', c: par || lit ? '#4ade80' : '#f87171' });
    });
  },
  magnet(cv, ctrl) {
    let flip = false, two = true, comp = null, drag = false; const { x, W, H } = setup(cv);
    btn(ctrl, '🧲 مغناطيس ثانٍ', b => { two = !two; b.classList.toggle('on', two); }, true);
    btn(ctrl, '🔄 اقلبي المغناطيس الثاني', () => flip = !flip);
    comp = [W * .5, H * .2];
    const pos = e => { const r = cv.getBoundingClientRect(), p = e.touches ? e.touches[0] : e; return [(p.clientX - r.left) / (cv._k || 1), (p.clientY - r.top) / (cv._k || 1)]; };
    cv.onpointerdown = e => { const p = pos(e); if (Math.hypot(p[0] - comp[0], p[1] - comp[1]) < 40) drag = true; };
    cv.onpointermove = e => { if (drag) comp = pos(e); }; cv.onpointerup = () => drag = false;
    function poles() { const y = H / 2, a = [[W * .22, y, 1], [W * .42, y, -1]]; if (two) { const b = flip ? [[W * .6, y, -1], [W * .8, y, 1]] : [[W * .6, y, 1], [W * .8, y, -1]]; a.push(...b); } return a; }
    function B(px, py, P) { let bx = 0, by = 0; P.forEach(([X, Y, q]) => { const dx = px - X, dy = py - Y, r2 = dx * dx + dy * dy + 30, r3 = r2 * Math.sqrt(r2); bx += q * dx / r3; by += q * dy / r3; }); return [bx, by]; }
    return loop((dt, t) => {
      x.clearRect(0, 0, W, H); const P = poles();
      x.strokeStyle = 'rgba(147,197,253,.55)'; x.lineWidth = 1.5;
      P.filter(p => p[2] > 0).forEach(([X, Y]) => { for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; let px = X + Math.cos(a) * 12, py = Y + Math.sin(a) * 12; x.beginPath(); x.moveTo(px, py); for (let s = 0; s < 400; s++) { const [bx, by] = B(px, py, P), m = Math.hypot(bx, by) || 1; px += bx / m * 4; py += by / m * 4; x.lineTo(px, py); if (px < 0 || px > W || py < 0 || py > H || P.some(q => q[2] < 0 && Math.hypot(px - q[0], py - q[1]) < 10)) break; } x.stroke(); } });
      const bar = (x1, x2, nLeft) => { const y = H / 2; x.fillStyle = nLeft ? '#dc2626' : '#2563eb'; x.fillRect(Math.min(x1, x2) - 20, y - 22, Math.abs(x2 - x1) / 2 + 20, 44); x.fillStyle = nLeft ? '#2563eb' : '#dc2626'; x.fillRect((x1 + x2) / 2, y - 22, Math.abs(x2 - x1) / 2 + 20, 44); T(x, nLeft ? 'N' : 'S', Math.min(x1, x2), y, { f: '900 20px Cairo' }); T(x, nLeft ? 'S' : 'N', Math.max(x1, x2), y, { f: '900 20px Cairo' }); };
      bar(W * .22, W * .42, true); if (two) bar(W * .6, W * .8, !flip);
      const [bx, by] = B(comp[0], comp[1], P), ang = Math.atan2(by, bx); circ(x, comp[0], comp[1], 30, 'rgba(255,255,255,.9)', '#94a3b8', 3);
      x.save(); x.translate(comp[0], comp[1]); x.rotate(ang); x.fillStyle = '#dc2626'; x.beginPath(); x.moveTo(24, 0); x.lineTo(-2, -6); x.lineTo(-2, 6); x.fill(); x.fillStyle = '#334155'; x.beginPath(); x.moveTo(-24, 0); x.lineTo(2, -6); x.lineTo(2, 6); x.fill(); x.restore();
      if (two) T(x, flip ? '🤝 قطبان مختلفان متقابلان (S ↔ N): تجاذب' : '↔️ قطبان متشابهان متقابلان (S ↔ S): تنافر', W / 2, H * .9, { f: '800 17px Cairo', c: flip ? '#4ade80' : '#f87171' });
      T(x, 'اسحبي البوصلة 🧭 — تتجه إبرتها الحمراء مع خطوط المجال من N إلى S', W / 2, H * .07, { f: '800 15px Cairo', c: '#ffd36b' });
    });
  },
  electromag(cv, ctrl) {
    let n = 20, I = 2, core = true; const { x, W, H } = setup(cv);
    slider(ctrl, '🌀 عدد اللفات', 5, 50, n, 5, v => n = v);
    slider(ctrl, '⚡ شدة التيار', 0, 5, I, .5, v => I = v, v => AR(v) + ' أمبير');
    btn(ctrl, '🔩 قلب حديدي', b => { core = !core; b.classList.toggle('on', core); }, true);
    return loop((dt, t) => {
      x.clearRect(0, 0, W, H); const s = n * I * (core ? 3 : 1), clips = Math.min(12, Math.floor(s / 25));
      const cx = W / 2, top = H * .2, len = H * .38;
      if (s > 0) { x.strokeStyle = 'rgba(147,197,253,' + Math.min(.7, s / 400) + ')'; x.lineWidth = 2; for (let k = 1; k <= 4; k++) { x.beginPath(); x.ellipse(cx, top + len / 2, 40 + k * 26, len / 2 + k * 22, 0, 0, 7); x.stroke(); } }
      x.fillStyle = core ? '#9ca3af' : 'rgba(156,163,175,.25)'; x.fillRect(cx - 12, top - 20, 24, len + 30); circ(x, cx, top - 20, 16, core ? '#9ca3af' : 'rgba(156,163,175,.25)');
      const turns = Math.round(n / 2.5); x.strokeStyle = '#d97706'; x.lineWidth = 4; for (let i = 0; i < turns; i++) { const y = top + 10 + i * (len - 20) / turns; x.beginPath(); x.ellipse(cx, y, 22, 6, 0, 0, Math.PI); x.stroke(); }
      x.strokeStyle = '#d97706'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 22, top + 10); x.lineTo(W * .2, top + 10); x.lineTo(W * .2, H * .8); x.moveTo(cx + 22, top + len - 10); x.lineTo(W * .26, top + len - 10); x.lineTo(W * .26, H * .8); x.stroke();
      x.fillStyle = '#111'; x.fillRect(W * .17, H * .78, W * .12, 40); x.fillStyle = '#facc15'; x.fillRect(W * .175, H * .785, W * .05, 30);
      for (let i = 0; i < clips; i++) { const y = top + len + 18 + i * 16, sw = Math.sin(t * 2 + i) * 3; x.strokeStyle = '#cbd5e1'; x.lineWidth = 3; x.beginPath(); x.roundRect ? x.roundRect(cx - 9 + sw, y, 18, 14, 6) : x.rect(cx - 9 + sw, y, 18, 14); x.stroke(); }
      for (let i = clips; i < 12; i++) { x.strokeStyle = 'rgba(203,213,225,.6)'; x.lineWidth = 3; x.strokeRect(W * .62 + (i % 4) * 26, H * .82 - Math.floor(i / 4) * 12, 18, 10); }
      x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(W * .7, H * .2, W * .26, H * .36);
      T(x, 'قوة المغناطيس', W * .83, H * .26, { f: '800 15px Cairo' }); x.fillStyle = '#334155'; x.fillRect(W * .73, H * .33, W * .2, 18); x.fillStyle = '#4ade80'; x.fillRect(W * .73, H * .33, W * .2 * Math.min(1, s / 300), 18);
      T(x, 'المشابك المرفوعة: ' + AR(clips), W * .83, H * .44, { f: '900 18px Cairo', c: '#ffd36b' });
      T(x, I === 0 ? '⛔ لا تيار ← لا مغناطيسية' : 'لفات أكثر + تيار أكبر + قلب حديدي = مغناطيس أقوى', W / 2, H * .08, { f: '800 16px Cairo', c: I === 0 ? '#f87171' : '#ffd36b' });
    });
  }
};
go(0);
intro();
})();
