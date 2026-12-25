/* مختبر العلوم ثلاثي الأبعاد — العلوم · الصف الثالث المتوسط
   محرّك مشترك: مشهد المختبر، الأدوات (سحب أو ضغط)، الخطوات، الحركة، الجسيمات، أصوات التفاعل، الأسئلة */
(function () {
'use strict';
const $ = s => document.querySelector(s);
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/\./g, '٫');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ================= أصوات التفاعل (تُولَّد بالمتصفح — بلا ملفات) ================= */
const SND = (() => {
  let ac = null, muted = false; try { muted = localStorage.getItem('lab-mute') === '1'; } catch (e) { }
  const A = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; };
  const out = () => A() && ac.destination;
  function tone(f, dur, o) {
    o = o || {}; if (muted) return; const a = A(); if (!a) return;
    try {
      const t = a.currentTime + (o.at || 0), os = a.createOscillator(), g = a.createGain();
      os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t); if (o.f2) os.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.vol || .15, t + (o.att || .006)); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
      os.connect(g); g.connect(out()); os.start(t); os.stop(t + dur + .05);
    } catch (e) { }
  }
  function noise(dur, o) {
    o = o || {}; if (muted) return; const a = A(); if (!a) return;
    try {
      const t = a.currentTime + (o.at || 0), n = Math.max(1, a.sampleRate * dur | 0), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0), sh = o.shape == null ? 1.5 : o.shape;
      for (let i = 0; i < n; i++) { const env = sh ? Math.pow(1 - i / n, sh) : Math.min(1, i / (n * .08), (n - i) / (n * .15)); d[i] = (Math.random() * 2 - 1) * env * (o.crackle ? (Math.random() < o.crackle ? 1 : .25) : 1); }
      const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = o.type || 'highpass'; f.frequency.setValueAtTime(o.f || 2000, t); f.Q.value = o.q || 1;
      if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
      if (o.lfo) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = o.lfo; lg.gain.value = (o.f || 2000) * .5; l.connect(lg); lg.connect(f.frequency); l.start(t); l.stop(t + dur); }
      const g = a.createGain(); g.gain.value = o.vol || .2; s.connect(f); f.connect(g); g.connect(out()); s.start(t);
    } catch (e) { }
  }
  const S = {
    get muted() { return muted; },
    toggle() { muted = !muted; try { localStorage.setItem('lab-mute', muted ? '1' : '0'); } catch (e) { } if (muted) S.hum(0); return muted; },
    unlock() { A(); },
    tone, noise,
    click() { tone(1700, .05, { type: 'square', vol: .05 }); },
    pick() { tone(520, .13, { vol: .1, f2: 820 }); },
    place() { tone(150, .2, { type: 'triangle', vol: .22, f2: 75 }); noise(.07, { vol: .07, type: 'lowpass', f: 900 }); },
    clink() { tone(2600, .55, { vol: .05 }); tone(3920, .4, { vol: .03, at: .01 }); },
    pour(s) { noise(s || 1.2, { vol: .14, type: 'bandpass', f: 700, q: .9, shape: 0, lfo: 9 }); },
    drip() { tone(900, .09, { vol: .08, f2: 1900 }); },
    sprinkle(s) { noise(s || .6, { vol: .09, type: 'highpass', f: 4500, shape: 0, crackle: .25 }); },
    fizz(s, v) { noise(s || 2, { vol: v || .18, type: 'highpass', f: 2600, crackle: .3 }); },
    bubble() { tone(280 + Math.random() * 500, .08, { vol: .06, f2: 900 + Math.random() * 700 }); },
    stir(s) { noise(s || 1, { vol: .06, type: 'bandpass', f: 1600, q: 3, shape: 0, lfo: 3 }); },
    ding() { tone(880, .5, { vol: .13 }); tone(1320, .6, { vol: .09, at: .1 }); },
    buzz() { tone(150, .28, { type: 'sawtooth', vol: .07, f2: 105 }); },
    clack() { noise(.06, { vol: .35, type: 'bandpass', f: 2100, q: 2 }); tone(700, .09, { type: 'triangle', vol: .14 }); },
    thud() { tone(95, .25, { type: 'sine', vol: .3, f2: 50 }); noise(.1, { vol: .1, type: 'lowpass', f: 600 }); },
    whoosh(s) { noise(s || .6, { vol: .2, type: 'bandpass', f: 380, f2: 2600, q: 1.2, shape: 0 }); },
    roll(s) { noise(s || 1, { vol: .07, type: 'lowpass', f: 260, shape: 0, lfo: 14 }); },
    snap() { tone(1250, .04, { type: 'square', vol: .09 }); noise(.05, { vol: .18, type: 'highpass', f: 3000 }); },
    tick() { tone(2100, .025, { type: 'square', vol: .035 }); },
    pop() { noise(.14, { vol: .5, type: 'lowpass', f: 1500 }); tone(210, .1, { vol: .2, f2: 60 }); },
    zap() { noise(.12, { vol: .12, type: 'highpass', f: 3500, crackle: .5 }); tone(1800, .08, { type: 'sawtooth', vol: .04, f2: 400 }); },
    clinkMetal() { tone(3300, .2, { vol: .05 }); tone(5100, .15, { vol: .025 }); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .38, { vol: .11, at: i * .11, type: 'triangle' })); },
    clap(sec) { sec = sec || 1.4; for (let i = 0; i < sec * 22; i++) noise(.05, { vol: .25 * Math.random() + .1, type: 'bandpass', f: 1200 + Math.random() * 1500, q: .8, at: Math.random() * sec }); },
    _hum: null,
    hum(level) { /* طنين كهربائي خفيف أثناء مرور التيار */
      const a = A(); if (!a) return;
      try {
        if (!S._hum) { const o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 100; o2.type = 'sine'; o2.frequency.value = 200; f.type = 'lowpass'; f.frequency.value = 400; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(a.destination); o.start(); o2.start(); S._hum = g; }
        S._hum.gain.setTargetAtTime(muted ? 0 : Math.max(0, Math.min(1, level || 0)) * .035, a.currentTime, .08);
      } catch (e) { }
    }
  };
  return S;
})();

/* ================= الواجهة ================= */
const EMB = /[?&]embed=1/.test(location.search) || (function () { try { return window.self !== window.top; } catch (e) { return true; } })();
const toApp = m => { try { window.parent.postMessage(m, location.origin); } catch (e) { } };
function shell(cfg) {
  const back = cfg.lesson ? '<a href="../lessons/' + cfg.lesson + '.html">↩ عرض الدرس</a>' : '';
  document.body.innerHTML =
    '<div class="top"><div class="g"><a href="../">🏠 المنصة</a><a href="./">🧪 المختبر</a>' + back + '</div><button id="mute" type="button" aria-label="الأصوات">' + (SND.muted ? '🔇' : '🔊') + '</button></div>'
    + '<header><h1>' + esc(cfg.title) + '</h1><p>العلوم · الثالث المتوسط · ' + esc(cfg.unit || '') + ' — ' + esc(cfg.how || 'اسحبي الأداة إلى مكانها، أو اضغطي عليها.') + '</p></header>'
    + '<main><section><div id="stage"><canvas id="cv"></canvas><div id="tip"><span id="tipT"></span></div><div id="gauge"></div><div id="load">جارٍ تجهيز المختبر…</div></div><div id="tools"></div><div class="card hide" id="sci" style="margin-top:14px"><h2>🔬 ماذا تعلّمنا؟</h2><div class="sci-t" id="sciT"></div><div id="qz"></div></div></section>'
    + '<aside><div class="card"><h2>خطوات التجربة</h2><ol id="steps"></ol></div>'
    + '<div class="card"><div id="msg">أهلًا بك في المختبر! اتبعي الخطوات بالترتيب.</div><div class="row"><button id="again" type="button">أعيدي التجربة</button><button id="view" type="button">إعادة زاوية الكاميرا</button></div></div>'
    + '<div class="card hide" id="ctlC"><h2>🎛️ غيّري وجرّبي</h2><div id="ctl"></div></div>'
    + '<div class="card hide" id="resC"><h2>📋 جدول القراءات</h2><div id="res"></div></div>'
    + '</aside></main>'
    + '<footer>تصميم وإعداد المعلمة نوره القحطاني — منصة الداعم التعليمي</footer>';
  document.title = cfg.title + ' — مختبر العلوم · الثالث المتوسط';
  if (EMB) { document.body.classList.add('emb'); const g = document.querySelector('.top .g'); g.innerHTML = cfg.lesson ? '<button type="button" id="toLesson">🖥️ عرض الدرس</button>' : ''; const tl = document.getElementById('toLesson'); if (tl) tl.onclick = () => toApp({ openLesson: cfg.lesson }); }
  $('#mute').onclick = () => { const m = SND.toggle(); $('#mute').textContent = m ? '🔇' : '🔊'; };
}

/* ================= التشغيل ================= */
window.LAB = { SND, AR, wait, run };

function run(cfg) {
  shell(cfg);
  const STEPS = cfg.steps; // [key, text, toolName]
  let step = 0, busy = false;
  const say = (t, c) => { const m = $('#msg'); m.textContent = t; m.className = c || ''; };
  const keys = []; STEPS.forEach(s => { if (!keys.includes(s[0])) keys.push(s[0]); });
  const NAME = {}; STEPS.forEach(s => { NAME[s[0]] = NAME[s[0]] || s[2] || s[1]; });
  function ui() {
    $('#steps').innerHTML = STEPS.map(([k, t], i) => '<li class="' + (i < step ? 'done' : i === step ? 'now' : '') + '"><b>' + (i < step ? '✓' : AR(i + 1)) + '</b>' + esc(t) + '</li>').join('');
    const cur = step < STEPS.length ? STEPS[step][0] : null;
    $('#tools').innerHTML = keys.map(k => { const last = STEPS.map(s => s[0]).lastIndexOf(k); return '<button type="button" data-k="' + k + '" class="' + (k === cur ? 'now' : last < step ? 'did' : '') + '">' + esc(NAME[k]) + '</button>'; }).join('');
    $('#tools').querySelectorAll('button').forEach(b => b.onclick = () => { SND.unlock(); use(b.dataset.k); });
    $('#tipT').textContent = step < STEPS.length ? STEPS[step][1] : (cfg.doneTip || 'أحسنتِ! غيّري المتغيرات وجرّبي من جديد، أو دوّري المشهد.');
  }
  ui();
  if (!window.THREE || !THREE.OrbitControls) { $('#load').textContent = 'تعذّر تحميل المختبر. تأكدي من الاتصال بالإنترنت ثم أعيدي فتح الصفحة.'; return; }

  /* ---------- المشهد ---------- */
  const cv = $('#cv'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .96;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const S = new THREE.Scene(), pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(new THREE.RoomEnvironment(), .04).texture;
  const cam = cfg.cam || {}, HOME = new THREE.Vector3(...(cam.pos || [0, 4.7, 7.6])), TGT = new THREE.Vector3(...(cam.target || [0, .9, 0]));
  const C = new THREE.PerspectiveCamera(cam.fov || 38, 1, .05, 100); C.position.copy(HOME);
  const O = new THREE.OrbitControls(C, cv); O.target.copy(TGT); O.enableDamping = true; O.enablePan = false; O.minDistance = cam.min || 3; O.maxDistance = cam.max || 13; O.maxPolarAngle = Math.PI * .47;
  const Lc = h => new THREE.Color(h).convertSRGBToLinear();
  const std = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: Lc(c), roughness: .5, metalness: 0 }, o || {}));
  const phy = (c, o) => new THREE.MeshPhysicalMaterial(Object.assign({ color: Lc(c), roughness: .3, metalness: 0, clearcoat: 1, clearcoatRoughness: .08 }, o || {}));
  const metal = (c, o) => std(c || '#d9dde6', Object.assign({ metalness: 1, roughness: .2 }, o || {}));
  const glass = o => new THREE.MeshPhysicalMaterial(Object.assign({ color: Lc('#d6e8ff'), roughness: .04, metalness: 0, clearcoat: 1, clearcoatRoughness: .02, transmission: .78, transparent: true, opacity: 1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6 }, o || {}));
  const liquid = (c, o) => phy(c, Object.assign({ transparent: true, opacity: .55, roughness: .02, depthWrite: false }, o || {}));
  function M(g, m, cast = true) { const x = new THREE.Mesh(g, m); x.castShadow = cast; x.receiveShadow = true; return x; }
  const V2 = (a, b) => new THREE.Vector2(a, b), v3 = (x, y, z) => new THREE.Vector3(x, y, z), e3 = (x, y, z) => new THREE.Euler(x, y, z);

  S.add(new THREE.HemisphereLight(0xffffff, 0xb9a8ff, .35));
  const key = new THREE.DirectionalLight(0xfff4e8, 1.55); key.position.set(4, 8, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 4; key.shadow.bias = -.0004;
  const kc = key.shadow.camera; kc.left = kc.bottom = -7; kc.right = kc.top = 7; S.add(key);
  const rim = new THREE.DirectionalLight(0xb9c8ff, .55); rim.position.set(-6, 4, -4); S.add(rim);

  /* ---------- الغرفة ---------- */
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; t.userData = { c, x }; return t; }
  const FONT = s => '800 ' + s + 'px "Baloo Bhaijaan 2",Tahoma';
  function label(t, bg, fg, w = 512, h = 200) {
    return canvasTex(w, h, (x) => {
      x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg; x.lineWidth = 8; x.strokeRect(14, 14, w - 28, h - 28); x.fillStyle = fg; x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
      let s = Math.round(h * .42); x.font = FONT(s); while (x.measureText(t).width > w - 60 && s > 18) { s -= 4; x.font = FONT(s); } x.fillText(t, w / 2, h / 2 + 4);
    });
  }
  function wrapLabel(r, h, y, tex, arc = Math.PI * .9) { const m = M(new THREE.CylinderGeometry(r, r, h, 48, 1, true, -arc / 2, arc), new THREE.MeshStandardMaterial({ map: tex, roughness: .45, transparent: true }), false); m.position.y = y; return m; }
  function plate(t, w, h, bg, fg, pw = 512) { const tex = label(t, bg || '#ffffff', fg || '#241a4a', pw, Math.round(pw * h / w)); return M(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .5, transparent: true }), false); }

  const wall = M(new THREE.PlaneGeometry(34, 16), std('#ddd5fb', { roughness: .9 }), false); wall.position.set(0, 5, -3.4); S.add(wall);
  const BW = cfg.bench && cfg.bench.w || 11, BD = cfg.bench && cfg.bench.d || 5.4;
  const bench = M(new THREE.BoxGeometry(BW, .35, BD), phy('#e4def6', { roughness: .28 })); bench.position.set(0, -.175, 0); S.add(bench);
  const edge = M(new THREE.BoxGeometry(BW + .02, .12, BD + .02), std('#7d6bd6', { roughness: .4 })); edge.position.y = -.32; S.add(edge);
  const cab = M(new THREE.BoxGeometry(BW - .4, 3, BD - .4), std('#d9d1ff', { roughness: .6 })); cab.position.y = -1.9; S.add(cab);
  const shelf = M(new THREE.BoxGeometry(6.4, .12, .7), std('#ffffff', { roughness: .4 })); shelf.position.set(0, 3.6, -3.05); S.add(shelf);
  [[-2.5, '#a98bff', .35], [-1.5, '#6fd0ff', .28], [1.6, '#ff8fc0', .3], [2.6, '#8be0b0', .25]].forEach(([x, c, r]) => {
    const f = M(new THREE.LatheGeometry([V2(0, 0), V2(r, 0), V2(r, .1), V2(r * .9, r * 1.3), V2(.09, r * 2), V2(.09, r * 2.8), V2(.11, r * 2.85)], 40), glass({ opacity: .35 })); f.position.set(x, 3.66, -3); S.add(f);
    const l = M(new THREE.LatheGeometry([V2(0, 0), V2(r * .92, 0), V2(r * .92, .08), V2(r * .82, r * 1.1), V2(0, r * 1.1)], 40), phy(c, { transparent: true, opacity: .85, roughness: .1 })); l.position.set(x, 3.67, -3); S.add(l);
  });
  const deco = new THREE.Group(); deco.add(M(new THREE.SphereGeometry(.16, 32, 24), phy('#7d5cff')));
  for (let i = 0; i < 3; i++) { const t = M(new THREE.TorusGeometry(.42, .012, 12, 80), phy('#b6a3ff')); t.rotation.set(i * 1.05, i * .6, 0); deco.add(t); }
  deco.position.set(.25, 4.15, -3); S.add(deco);
  // لوحة على الجدار
  const poster = M(new THREE.PlaneGeometry(2.3, 1.45), new THREE.MeshStandardMaterial({ roughness: .6, map: canvasTex(640, 404, (x, w, h) => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = cfg.color || '#6c4cf5'; x.fillRect(0, 0, w, 70);
    x.fillStyle = '#fff'; x.font = FONT(38); x.textAlign = 'center'; x.direction = 'rtl'; x.fillText(cfg.poster || cfg.title, w / 2, 50);
    x.fillStyle = '#241a4a'; x.font = FONT(30); (cfg.posterLines || []).forEach((l, i) => x.fillText(l, w / 2, 130 + i * 62));
    x.strokeStyle = cfg.color || '#6c4cf5'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10);
  }) }), false); poster.position.set(-3.7, 1.55, -3.38); S.add(poster);
  const safety = M(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshStandardMaterial({ roughness: .6, map: canvasTex(300, 300, (x, w, h) => {
    x.fillStyle = '#ffd400'; x.beginPath(); x.moveTo(w / 2, 20); x.lineTo(w - 20, h - 30); x.lineTo(20, h - 30); x.closePath(); x.fill(); x.lineWidth = 14; x.strokeStyle = '#222'; x.stroke();
    x.fillStyle = '#222'; x.font = FONT(130); x.textAlign = 'center'; x.fillText('!', w / 2, h - 70);
  }) }), false); safety.material.transparent = true; safety.position.set(3.9, 1.5, -3.38); safety.scale.setScalar(.8); S.add(safety);

  /* ---------- جذر التجربة ---------- */
  let root = new THREE.Group(); S.add(root);
  const tools = {}, pick = [], upd = [], TW = [];
  let state = {};

  /* ---------- الحركة ---------- */
  const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  function tw(o, p, r, dur, fn) { return new Promise(res => TW.push({ o, fp: o.position.clone(), fr: o.rotation.clone(), p, r, dur: dur || .6, t: 0, res, fn, e: fn === 'lin' ? (t => t) : ease })); }
  function twv(from, to, dur, set, e) { return new Promise(res => TW.push({ v: true, from, to, dur, t: 0, res, set, e: e === 'lin' ? (t => t) : typeof e === 'function' ? e : ease })); }
  function stepT(dt) {
    for (let i = TW.length - 1; i >= 0; i--) {
      const w = TW[i]; w.t += dt; const k = w.e(Math.min(1, w.t / w.dur));
      if (w.v) w.set(w.from + (w.to - w.from) * k);
      else { if (w.p) w.o.position.lerpVectors(w.fp, w.p, k); if (w.r) w.o.rotation.set(w.fr.x + (w.r.x - w.fr.x) * k, w.fr.y + (w.r.y - w.fr.y) * k, w.fr.z + (w.r.z - w.fr.z) * k); }
      if (w.t >= w.dur) { TW.splice(i, 1); w.res(); }
    }
  }
  const home = (g, d) => tw(g, g.userData.home.clone(), g.userData.hr.clone(), d || .7);

  /* ---------- الجسيمات ---------- */
  const PN = 3200, pgeo = new THREE.IcosahedronGeometry(.05, 1), pmat = new THREE.MeshPhysicalMaterial({ roughness: .3, metalness: 0, clearcoat: .6, clearcoatRoughness: .25, envMapIntensity: .6, transparent: true, opacity: .95 });
  const PI = new THREE.InstancedMesh(pgeo, pmat, PN); PI.castShadow = false; PI.instanceMatrix.setUsage(THREE.DynamicDrawUsage); S.add(PI);
  const P = { x: new Float32Array(PN), y: new Float32Array(PN), z: new Float32Array(PN), vx: new Float32Array(PN), vy: new Float32Array(PN), vz: new Float32Array(PN), s: new Float32Array(PN), life: new Float32Array(PN), age: new Float32Array(PN), lo: new Float32Array(PN), hi: new Float32Array(PN), g: new Float32Array(PN), on: new Uint8Array(PN), k: new Uint8Array(PN) };
  const dO = new THREE.Object3D(), tc = new THREE.Color(); let pi = 0;
  for (let i = 0; i < PN; i++) { dO.scale.setScalar(0); dO.updateMatrix(); PI.setMatrixAt(i, dO.matrix); PI.setColorAt(i, tc.set(0xffffff)); }
  /* k: 0 قطرة تسقط حتى lo — 1 فقاعة تصعد حتى hi — 2 دخان/بخار يصعد ويكبر — 3 شرارة */
  function emit(o) {
    const i = pi; pi = (pi + 1) % PN; P.x[i] = o.x; P.y[i] = o.y; P.z[i] = o.z; P.vx[i] = o.vx || 0; P.vy[i] = o.vy || 0; P.vz[i] = o.vz || 0; P.s[i] = o.s || .6; P.life[i] = o.life || 3; P.age[i] = 0;
    P.lo[i] = o.lo == null ? -1 : o.lo; P.hi[i] = o.hi == null ? 99 : o.hi; P.g[i] = o.g == null ? 9 : o.g; P.k[i] = o.k || 0; P.on[i] = 1; PI.setColorAt(i, tc.copy(o.c && o.c.isColor ? o.c : Lc(o.c || '#ffffff')));
  }
  function stepP(dt) {
    for (let i = 0; i < PN; i++) {
      if (!P.on[i]) continue; P.age[i] += dt; const k = P.k[i]; let sc = P.s[i];
      if (k === 0) { P.vy[i] -= P.g[i] * dt; }
      else if (k === 1) { P.vy[i] += (0.6 - P.vy[i]) * dt * 3; P.vx[i] += (Math.random() - .5) * dt * .8; P.vz[i] += (Math.random() - .5) * dt * .8; if (P.y[i] >= P.hi[i]) P.on[i] = 0; }
      else if (k === 2) { sc *= 1 + P.age[i] * .8; }
      else if (k === 3) { P.vy[i] -= P.g[i] * dt; }
      P.x[i] += P.vx[i] * dt; P.y[i] += P.vy[i] * dt; P.z[i] += P.vz[i] * dt;
      if ((k === 0 || k === 3) && P.y[i] < P.lo[i]) P.on[i] = 0;
      if (P.age[i] > P.life[i]) P.on[i] = 0;
      const fade = k === 2 || k === 3 ? Math.max(0, 1 - P.age[i] / P.life[i]) : 1;
      dO.position.set(P.x[i], P.y[i], P.z[i]); dO.scale.setScalar(P.on[i] ? sc * fade : 0); dO.updateMatrix(); PI.setMatrixAt(i, dO.matrix);
    }
    PI.instanceMatrix.needsUpdate = true; if (PI.instanceColor) PI.instanceColor.needsUpdate = true;
  }

  /* ---------- أدوات جاهزة ---------- */
  function addTool(k, g, pos, ry = 0, opt) {
    g.position.set(...pos); g.rotation.y = ry; g.userData = Object.assign(g.userData || {}, { k, home: g.position.clone(), hr: g.rotation.clone(), drag: !(opt && opt.drag === false) });
    g.traverse(o => { if (o.isMesh) { o.userData.tool = k; pick.push(o); } }); root.add(g); tools[k] = g; return g;
  }
  function tag(text, pos, o) { /* لافتة عائمة تواجه الكاميرا */
    o = o || {}; const w = o.w || 256, h = o.h || 110;
    const tex = canvasTex(w, h, () => { }); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: o.depthTest !== false }));
    sp.scale.set((o.size || .55) * w / h, o.size || .55, 1); sp.position.set(...pos); sp.renderOrder = 5;
    sp.set = (t, bg, fg) => { const x = tex.userData.x; x.clearRect(0, 0, w, h); x.fillStyle = bg || o.bg || 'rgba(36,26,74,.88)'; const r = h / 2.2; x.beginPath(); x.moveTo(r, 4); x.arcTo(w - 4, 4, w - 4, h - 4, r); x.arcTo(w - 4, h - 4, 4, h - 4, r); x.arcTo(4, h - 4, 4, 4, r); x.arcTo(4, 4, w - 4, 4, r); x.fill(); x.fillStyle = fg || o.fg || '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; let s = h * .5; x.font = FONT(s); while (x.measureText(t).width > w - 24 && s > 14) { s -= 3; x.font = FONT(s); } x.fillText(t, w / 2, h / 2 + 3); tex.needsUpdate = true; };
    sp.set(text); root.add(sp); return sp;
  }
  function screen(w, h, o) { /* شاشة رقمية قابلة للتحديث */
    o = o || {}; const pw = 320, ph = Math.round(pw * h / w); const tex = canvasTex(pw, ph, () => { });
    const m = M(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), false);
    m.set = (t, col) => { const x = tex.userData.x; x.fillStyle = o.bg || '#0e2a1e'; x.fillRect(0, 0, pw, ph); x.fillStyle = col || o.fg || '#7dffb0'; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = ph * .62; x.font = '700 ' + s + 'px "Courier New",monospace'; while (x.measureText(t).width > pw - 20 && s > 12) { s -= 3; x.font = '700 ' + s + 'px "Courier New",monospace'; } x.fillText(t, pw / 2, ph / 2 + 2); tex.needsUpdate = true; };
    m.set(o.text || ''); return m;
  }
  function wire(pts, col, r) { const c = new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : v3(...p))); const m = M(new THREE.TubeGeometry(c, Math.max(24, pts.length * 14), r || .028, 10, false), phy(col || '#e5392b', { roughness: .35 })); root.add(m); return m; }

  const KIT = {
    goggles() {
      const g = new THREE.Group(), fm = phy('#6c4cf5', { roughness: .3 });
      [-.26, .26].forEach(x => { const f = M(new THREE.TorusGeometry(.2, .045, 16, 48), fm); f.position.x = x; g.add(f); const l = M(new THREE.CircleGeometry(.19, 40), glass({ opacity: .35, color: Lc('#bfe7ff') }), false); l.position.x = x; g.add(l); });
      const br = M(new THREE.TorusGeometry(.08, .035, 12, 24, Math.PI), fm); br.position.y = .02; g.add(br);
      const st = M(new THREE.CylinderGeometry(.03, .03, .9, 10), std('#2f2a44')); st.rotation.z = Math.PI / 2; st.position.set(0, 0, -.35); g.add(st);
      g.rotation.x = -1.3; return g;
    },
    beaker(o) {
      o = o || {}; const r = o.r || .42, h = o.h || 1.1, g = new THREE.Group();
      g.add(M(new THREE.LatheGeometry([V2(0, 0), V2(r, 0), V2(r + .02, .03), V2(r + .02, h), V2(r + .08, h + .05), V2(r + .05, h + .07), V2(r - .01, h + .01), V2(r - .01, .03), V2(0, .03)], 64), glass({ opacity: .3 }), false));
      const rimM = phy('#f4f8ff', { transparent: true, opacity: .75, roughness: .1 }); const rimT = M(new THREE.TorusGeometry(r + .05, .022, 10, 64), rimM, false); rimT.rotation.x = Math.PI / 2; rimT.position.y = h + .05; g.add(rimT);
      const bs = M(new THREE.CylinderGeometry(r + .02, r + .02, .035, 64), phy('#eaf2ff', { transparent: true, opacity: .7 }), false); bs.position.y = .017; g.add(bs);
      const lm = liquid(o.c || '#cfe8ff', { opacity: o.op || .4 }), tm = liquid(o.c || '#cfe8ff', { opacity: (o.op || .4) + .1 });
      const lq = M(new THREE.CylinderGeometry(r - .025, r - .025, 1, 48), lm, false), top = M(new THREE.CircleGeometry(r - .025, 48), tm, false); top.rotation.x = -Math.PI / 2; g.add(lq, top);
      const H = h * .92; g.userData.level = f => { f = Math.max(.001, f); lq.scale.y = H * f; lq.position.y = .035 + H * f / 2; top.position.y = .036 + H * f; lq.visible = top.visible = f > .01; g.userData.lv = f; g.userData.surf = .036 + H * f; };
      g.userData.color = (c, op) => { const cc = c.isColor ? c : Lc(c); lm.color.copy(cc); tm.color.copy(cc); if (op != null) { lm.opacity = op; tm.opacity = op + .1; } };
      g.userData.lm = lm; g.userData.level(o.lv == null ? .6 : o.lv);
      // تدريج
      const tex = canvasTex(128, 512, (x) => { x.strokeStyle = '#fff'; x.fillStyle = '#fff'; x.font = '700 26px Tahoma'; for (let i = 0; i <= 10; i++) { const y = 490 - i * 44; x.lineWidth = i % 2 ? 3 : 5; x.beginPath(); x.moveTo(8, y); x.lineTo(i % 2 ? 40 : 60, y); x.stroke(); if (!(i % 2) && i) x.fillText(i * 25 + '', 66, y + 9); } });
      const gm = M(new THREE.CylinderGeometry(r + .022, r + .022, h * .92, 32, 1, true, -1.45, .5), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }), false); gm.position.y = h * .48; g.add(gm);
      if (o.label) { const d = plate(o.label, r * 1.2, r * .55, '#ffffff', o.lc || '#241a4a', 256); d.position.set(0, h * .55, r + .025); g.add(d); }
      return g;
    },
    flask(o) {
      o = o || {}; const g = new THREE.Group();
      g.add(M(new THREE.LatheGeometry([V2(0, 0), V2(.5, 0), V2(.52, .04), V2(.48, .2), V2(.16, .9), V2(.14, 1.25), V2(.18, 1.29), V2(.16, 1.31), V2(.12, 1.27), V2(.12, .92), V2(.44, .2), V2(.47, .05), V2(0, .03)], 64), glass({ opacity: .3 }), false));
      const fr = M(new THREE.TorusGeometry(.15, .018, 10, 40), phy('#eef5ff', { transparent: true, opacity: .8 }), false); fr.rotation.x = Math.PI / 2; fr.position.y = 1.3; g.add(fr);
      const fb = M(new THREE.TorusGeometry(.49, .02, 10, 64), phy('#eef5ff', { transparent: true, opacity: .7 }), false); fb.rotation.x = Math.PI / 2; fb.position.y = .03; g.add(fb);
      const hl = o.lv == null ? .38 : o.lv, rt = .47 - (.47 - .13) * (hl / .87);
      const lq = M(new THREE.CylinderGeometry(rt, .46, hl, 48), liquid(o.c || '#f5e7b0', { opacity: .45 }), false); lq.position.y = .035 + hl / 2; g.add(lq); g.userData.lq = lq; g.userData.surf = .035 + hl;
      if (o.label) { const d = plate(o.label, .5, .22, '#fff', o.lc || '#7a5a00', 256); d.position.set(0, .32, .41); d.rotation.x = -.33; g.add(d); }
      return g;
    },
    bottle(c, text, lc) {
      const g = new THREE.Group();
      g.add(M(new THREE.LatheGeometry([V2(0, 0), V2(.24, 0), V2(.27, .05), V2(.27, .7), V2(.2, .85), V2(.08, .95), V2(.08, 1.05), V2(0, 1.05)], 48), phy(c, { transparent: true, opacity: .8, roughness: .08 })));
      const cap = M(new THREE.CylinderGeometry(.09, .09, .16, 24), phy('#ffffff')); cap.position.y = 1.12; g.add(cap);
      g.add(wrapLabel(.275, .32, .42, label(text, '#ffffff', lc || '#241a4a'))); return g;
    },
    jar(c, text, lc) {
      const g = new THREE.Group(); g.add(M(new THREE.CylinderGeometry(.34, .34, .62, 48), phy('#ffffff', { roughness: .35 })).translateY(.31));
      const lid = M(new THREE.CylinderGeometry(.36, .36, .12, 48), phy(c, { roughness: .3 })); lid.position.y = .68; g.add(lid); g.userData.lid = lid;
      g.add(wrapLabel(.345, .34, .32, label(text, '#ffffff', lc || c))); return g;
    },
    spoon() {
      const g = new THREE.Group(), mt = metal(); const h = M(new THREE.BoxGeometry(.9, .03, .07), mt); h.position.x = .5; g.add(h);
      const b = M(new THREE.SphereGeometry(.14, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mt); b.scale.y = .5; b.position.set(0, .07, 0); g.add(b);
      const pw = M(new THREE.SphereGeometry(.12, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std('#ffffff', { roughness: 1 }), false); pw.scale.y = .6; pw.position.y = .07; pw.visible = false; pw.name = 'pw'; g.add(pw); return g;
    },
    rod() { const g = new THREE.Group(); const r = M(new THREE.CylinderGeometry(.035, .035, 1.5, 16), phy('#d6ecff', { transparent: true, opacity: .85, roughness: .05 })); r.position.y = .75; g.add(r); return g; },
    battery(o) {
      o = o || {}; const g = new THREE.Group(), L = o.len || 1.1, r = o.r || .2;
      const body = M(new THREE.CylinderGeometry(r, r, L * .82, 40), phy('#1d1d27', { roughness: .35 })); body.rotation.z = Math.PI / 2; body.position.x = -L * .09; g.add(body);
      const band = M(new THREE.CylinderGeometry(r + .002, r + .002, L * .18, 40), phy('#d48a1c', { metalness: .6, roughness: .3 })); band.rotation.z = Math.PI / 2; band.position.x = L * .41; g.add(band);
      const nub = M(new THREE.CylinderGeometry(r * .32, r * .32, .06, 24), metal()); nub.rotation.z = Math.PI / 2; nub.position.x = L * .53; g.add(nub);
      const neg = M(new THREE.CylinderGeometry(r * .7, r * .7, .02, 24), metal()); neg.rotation.z = Math.PI / 2; neg.position.x = -L * .505; g.add(neg);
      const lt = label(o.text || '١٫٥ فولت', '#1d1d27', '#ffcf3a', 512, 160); const lb = M(new THREE.CylinderGeometry(r + .003, r + .003, L * .5, 40, 1, true, -1.1, 2.2), new THREE.MeshStandardMaterial({ map: lt, transparent: true, roughness: .4 }), false); lb.rotation.z = Math.PI / 2; lb.rotation.y = 0; lb.position.x = -L * .05; g.add(lb);
      g.userData.pos = v3(L * .56, 0, 0); g.userData.neg = v3(-L * .52, 0, 0); g.position.y = r; return g;
    },
    holder(w, d) { const b = M(new THREE.BoxGeometry(w, .08, d), std('#7a5a3a', { roughness: .7 })); b.position.y = .04; return b; },
    bulb() {
      const g = new THREE.Group();
      const base = M(new THREE.CylinderGeometry(.26, .3, .14, 32), phy('#2b2b38')); base.position.y = .07; g.add(base);
      const sock = M(new THREE.CylinderGeometry(.13, .13, .2, 24), metal('#c9c9c9', { roughness: .35 })); sock.position.y = .24; g.add(sock);
      for (let i = 0; i < 4; i++) { const ring = M(new THREE.TorusGeometry(.13, .012, 8, 24), metal()); ring.rotation.x = Math.PI / 2; ring.position.y = .17 + i * .045; g.add(ring); }
      const gm = new THREE.MeshPhysicalMaterial({ color: Lc('#ffffff'), roughness: .05, transmission: .85, transparent: true, opacity: 1, clearcoat: 1, depthWrite: false, emissive: Lc('#ffd27a'), emissiveIntensity: 0 });
      const gl = M(new THREE.SphereGeometry(.26, 40, 28), gm, false); gl.position.y = .55; gl.scale.y = 1.15; g.add(gl);
      const fm = new THREE.MeshStandardMaterial({ color: Lc('#5b4a3a'), emissive: Lc('#ffb24a'), emissiveIntensity: 0, toneMapped: false });
      const fil = M(new THREE.TorusGeometry(.07, .008, 6, 24, Math.PI), fm, false); fil.position.y = .55; g.add(fil);
      [-.07, .07].forEach(x => { const p = M(new THREE.CylinderGeometry(.006, .006, .22, 6), metal()); p.position.set(x, .45, 0); g.add(p); });
      const L = new THREE.PointLight(0xffc46b, 0, 5, 2); L.position.y = .6; g.add(L);
      g.userData.on = v => { v = Math.max(0, v); fm.emissiveIntensity = v * 3.2; fm.color.set(v > .05 ? 0xffe0a0 : 0x5b4a3a); gm.emissiveIntensity = v * .9; L.intensity = v * 2.2; };
      g.userData.on(0); g.userData.t1 = v3(-.25, .04, 0); g.userData.t2 = v3(.25, .04, 0);
      [-.22, .22].forEach(x => { const s = M(new THREE.CylinderGeometry(.03, .03, .08, 12), metal('#d4a017')); s.position.set(x, .16, .18); g.add(s); });
      return g;
    },
    knife() { /* مفتاح كهربائي */
      const g = new THREE.Group(); const b = M(new THREE.BoxGeometry(.9, .08, .4), std('#7a5a3a', { roughness: .7 })); b.position.y = .04; g.add(b);
      [-.3, .32].forEach(x => { const p = M(new THREE.BoxGeometry(.08, .2, .12), metal('#d4a017')); p.position.set(x, .18, 0); g.add(p); });
      const piv = new THREE.Group(); piv.position.set(-.3, .25, 0); const lever = M(new THREE.BoxGeometry(.7, .03, .08), metal('#e5c24a')); lever.position.x = .35; piv.add(lever);
      const hd = M(new THREE.CylinderGeometry(.05, .05, .2, 16), phy('#e11d48')); hd.position.set(.68, .08, 0); piv.add(hd); g.add(piv); piv.rotation.z = .9;
      g.userData.piv = piv; g.userData.set = (on, d) => tw(piv, null, e3(0, 0, on ? 0 : .9), d || .35); g.userData.t1 = v3(-.42, .06, 0); g.userData.t2 = v3(.44, .06, 0); return g;
    },
    meter(o) { /* جهاز قياس رقمي */
      o = o || {}; const g = new THREE.Group(); const b = M(new THREE.BoxGeometry(.7, .95, .2), phy(o.c || '#f5c518', { roughness: .35 })); b.position.y = .5; b.rotation.x = -.25; g.add(b);
      const s = screen(.52, .26, { text: o.text || '0.00' }); s.position.set(0, .7, .11); s.rotation.x = -.25; g.add(s); g.userData.screen = s;
      const nm = plate(o.name || 'أميتر', .5, .16, '#222', '#fff', 256); nm.position.set(0, .38, .17); nm.rotation.x = -.25; g.add(nm);
      [[-.15, '#222'], [.15, '#d61f1f']].forEach(([x, c]) => { const t = M(new THREE.CylinderGeometry(.04, .04, .08, 16), phy(c)); t.position.set(x, .12, .12); t.rotation.x = Math.PI / 2 - .25; g.add(t); });
      g.userData.set = t => s.set(t); return g;
    },
    scale() { /* ميزان رقمي */
      const g = new THREE.Group(); const b = M(new THREE.BoxGeometry(1.5, .22, 1.3), phy('#e9eef6', { roughness: .3 })); b.position.y = .11; g.add(b);
      const p = M(new THREE.CylinderGeometry(.55, .55, .05, 48), metal('#cfd6e0', { roughness: .25 })); p.position.set(0, .25, -.1); g.add(p);
      const s = screen(.6, .2, { text: '0.0 g' }); s.position.set(0, .2, .655); g.add(s); g.userData.screen = s; g.userData.top = .275; return g;
    },
    cart(c, o) {
      o = o || {}; const g = new THREE.Group(), L = o.l || .9, W = o.w || .5;
      const b = M(new THREE.BoxGeometry(L, .2, W), phy(c, { roughness: .25 })); b.position.y = .2; g.add(b);
      const tp = M(new THREE.BoxGeometry(L * .9, .03, W * .9), std('#ffffff', { roughness: .6 })); tp.position.y = .315; g.add(tp);
      const wh = []; [[-L * .32, W / 2], [L * .32, W / 2], [-L * .32, -W / 2], [L * .32, -W / 2]].forEach(([x, z]) => { const w = M(new THREE.CylinderGeometry(.1, .1, .06, 24), phy('#222')); w.rotation.x = Math.PI / 2; w.position.set(x, .1, z); g.add(w); wh.push(w); const hb = M(new THREE.CylinderGeometry(.04, .04, .07, 12), metal()); hb.rotation.x = Math.PI / 2; hb.position.set(x, .1, z); g.add(hb); });
      g.userData.wheels = wh; g.userData.L = L; return g;
    },
    mass(kg, c) { const g = new THREE.Group(); const h = .12 + kg * .06; const m = M(new THREE.CylinderGeometry(.16, .16, h, 32), metal(c || '#9aa3ae', { roughness: .3 })); m.position.y = h / 2; g.add(m); const hk = M(new THREE.TorusGeometry(.05, .012, 8, 16), metal()); hk.position.y = h + .05; g.add(hk); g.userData.h = h; return g; },
    magnet(len) {
      len = len || 1.4; const g = new THREE.Group(), h = .2, d = .3;
      const n = M(new THREE.BoxGeometry(len / 2, h, d), phy('#e02b2b', { roughness: .3 })); n.position.set(len / 4, h / 2, 0); g.add(n);
      const s = M(new THREE.BoxGeometry(len / 2, h, d), phy('#2b5be0', { roughness: .3 })); s.position.set(-len / 4, h / 2, 0); g.add(s);
      [['ش', len * .38], ['ج', -len * .38]].forEach(([t, x]) => { const p = plate(t, .2, .2, x > 0 ? '#e02b2b' : '#2b5be0', '#fff', 128); p.rotation.x = -Math.PI / 2; p.position.set(x, h + .002, 0); g.add(p); });
      g.userData.len = len; return g;
    },
    compass() {
      const g = new THREE.Group(); const b = M(new THREE.CylinderGeometry(.24, .26, .08, 40), phy('#f1f1f1')); b.position.y = .04; g.add(b);
      const face = M(new THREE.CircleGeometry(.22, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (x, w) => { x.fillStyle = '#fffdf3'; x.fillRect(0, 0, w, w); x.strokeStyle = '#333'; for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18; x.lineWidth = i % 9 ? 2 : 5; x.beginPath(); x.moveTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); x.lineTo(128 + Math.cos(a) * (i % 9 ? 98 : 88), 128 + Math.sin(a) * (i % 9 ? 98 : 88)); x.stroke(); } }) }), false);
      face.rotation.x = -Math.PI / 2; face.position.y = .081; g.add(face);
      const nd = new THREE.Group(); const a = M(new THREE.ConeGeometry(.035, .18, 12), phy('#e02b2b')); a.rotation.z = -Math.PI / 2; a.position.x = .09; nd.add(a); const c = M(new THREE.ConeGeometry(.035, .18, 12), phy('#f2f2f2')); c.rotation.z = Math.PI / 2; c.position.x = -.09; nd.add(c);
      nd.position.y = .1; g.add(nd); g.userData.needle = nd;
      const gl = M(new THREE.CylinderGeometry(.23, .23, .05, 40), glass({ opacity: .2 }), false); gl.position.y = .12; g.add(gl); return g;
    },
    ball(r, c) { return M(new THREE.SphereGeometry(r || .15, 40, 28), metal(c || '#cfd6e0', { roughness: .15 })); },
    ruler(len, div) { div = div || 1; const tex = canvasTex(1024, 64, (x, w, h) => { x.fillStyle = '#ffe08a'; x.fillRect(0, 0, w, h); x.fillStyle = '#333'; x.font = '700 20px Tahoma'; for (let i = 0; i <= 100; i++) { const X = 8 + i * (w - 16) / 100; x.fillRect(X, 0, 2, i % 10 ? (i % 5 ? 14 : 22) : 30); if (!(i % 10)) x.fillText(String(+(i / 10 * len / div).toFixed(1)), X + 3, 52); } }); const m = M(new THREE.BoxGeometry(len, .02, .22), [std('#e6c35c'), std('#e6c35c'), new THREE.MeshStandardMaterial({ map: tex, roughness: .5 }), std('#e6c35c'), std('#e6c35c'), std('#e6c35c')]); m.position.y = .01; return m; },
  };

  /* ---------- لوحات القراءة والتحكم ---------- */
  function gauge(list) { $('#gauge').innerHTML = (list || []).map(([a, b]) => '<div>' + esc(a) + ': <b>' + esc(b) + '</b></div>').join(''); }
  const rows = [];
  function result(a, b) { rows.push([a, b]); $('#resC').classList.remove('hide'); $('#res').innerHTML = rows.map(([x, y]) => '<div><span>' + esc(x) + '</span><b>' + esc(y) + '</b></div>').join(''); }
  function clearResults() { rows.length = 0; $('#res').innerHTML = ''; $('#resC').classList.add('hide'); }
  function control(o) { /* شريط تمرير أو أزرار اختيار */
    $('#ctlC').classList.remove('hide'); const box = document.createElement('div'); $('#ctl').appendChild(box);
    if (o.options) {
      box.innerHTML = '<label>' + esc(o.label) + '</label><div class="seg">' + o.options.map((t, i) => '<button type="button" data-i="' + i + '" class="' + (i === (o.value || 0) ? 'on' : '') + '">' + esc(t) + '</button>').join('') + '</div>';
      box.querySelectorAll('button').forEach(b => b.onclick = () => { if (busy) return; SND.click(); box.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); o.on(+b.dataset.i); });
    } else {
      const fmt = o.fmt || (v => AR(v)); box.innerHTML = '<label>' + esc(o.label) + ' <span>' + fmt(o.value) + '</span></label><input type="range" min="' + o.min + '" max="' + o.max + '" step="' + (o.step || 1) + '" value="' + o.value + '">';
      const inp = box.querySelector('input'), sp = box.querySelector('span'); let lt = 0;
      inp.oninput = () => { if (busy) { inp.value = o.cur; return; } const v = +inp.value; o.cur = v; sp.textContent = fmt(v); const n = performance.now(); if (n - lt > 60) { SND.tick(); lt = n; } o.on(v); };
      o.cur = o.value;
    }
    return box;
  }

  /* ---------- واجهة التجربة ---------- */
  const api = {
    THREE, S, C, O, R, Lc, std, phy, metal, glass, liquid, M, V2, v3, e3, label, plate, wrapLabel, canvasTex, KIT, tools, tag, screen, wire,
    tw, twv, home, wait, emit, say, gauge, result, control, SND, AR, addTool,
    get root() { return root; }, get state() { return state; }, get step() { return step; },
    add(o) { root.add(o); return o; },
    on(fn) { upd.push(fn); },
    goggles(g) { return (async () => { SND.pick(); await tw(g, v3(C.position.x * .6, C.position.y * .6 + .5, C.position.z * .6), e3(0, 0, 0), .9); g.visible = false; SND.ding(); say('ممتاز! النظارة الواقية تحمي عينيك أثناء التجربة.', 'ok'); })(); },
    pour(g, to, o) { /* إمالة وعاء فوق نقطة وسكب سائل */
      o = o || {}; return (async () => {
        SND.pick(); const tp = to.clone(); await tw(g, v3(tp.x + (o.dx == null ? .55 : o.dx), tp.y + (o.dy || 1.25), tp.z), e3(0, 0, o.tilt || 1.15), .8);
        SND.pour(o.sec || 1.4); const N = o.n || 60, lq = g.userData.level ? g.userData : null, from = lq ? lq.lv : 0;
        for (let k = 0; k < N; k++) { emit({ x: tp.x + (o.sx || .12) + (Math.random() - .5) * .06, y: tp.y + (o.sy || 1.05), z: tp.z + (Math.random() - .5) * .06, vx: -.35, vy: -.3, s: .45, c: o.c || '#cfe8ff', lo: o.lo == null ? tp.y : o.lo }); if (lq) lq.level(from * (1 - (k + 1) / N * (o.amount || .85))); if (o.each) o.each(k / N); await wait((o.sec || 1.4) * 1000 / N); }
        await tw(g, null, e3(0, 0, .25), .35); await home(g); SND.place();
      })();
    },
  };

  /* ---------- الاستخدام والسحب ---------- */
  async function use(k) {
    if (busy) return;
    if (step >= STEPS.length) { if (cfg.free && cfg.free[k]) { busy = true; O.enabled = false; try { await cfg.free[k](api, tools[k]); } finally { busy = false; O.enabled = true; } return; } SND.buzz(); return say('انتهت التجربة! اضغطي «أعيدي التجربة» لتجربتها مرة أخرى.'); }
    const want = STEPS[step][0];
    if (k !== want) { SND.buzz(); if (tools[k] && tools[k].userData.home) home(tools[k], .4); return say('ليس الآن. الخطوة الحالية: ' + STEPS[step][1], 'bad'); }
    busy = true; O.enabled = false; let ok = true;
    try { const r = await cfg.act[k](api, tools[k], step); if (r === false) ok = false; } catch (e) { console.error(e); } finally { busy = false; O.enabled = true; }
    if (!ok) return;
    step++; ui();
    if (step >= STEPS.length) {
      setTimeout(() => { SND.win(); setTimeout(() => SND.clap(1.6), 500); $('#sci').classList.remove('hide'); $('#sciT').textContent = cfg.science || ''; quiz(); if (innerWidth <= 900) setTimeout(() => $('#sci').scrollIntoView({ behavior: 'smooth', block: 'start' }), 400); }, cfg.endDelay || 1800);
    }
  }
  const rc = new THREE.Raycaster(), nd = new THREE.Vector2(), DY = cfg.dragY || 2.1, plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -DY), hit = new THREE.Vector3(); let drag = null, down = null;
  function ndc(e) { const b = cv.getBoundingClientRect(); nd.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); rc.setFromCamera(nd, C); }
  function toolAt(e) { ndc(e); const h = rc.intersectObjects(pick.filter(m => m.visible), false); return h.length ? h[0].object.userData.tool : null; }
  const Z = cfg.zone || { x: 0, z: 0, r: 1.4 };
  cv.addEventListener('pointerdown', e => { SND.unlock(); if (busy) return; const k = toolAt(e); down = { x: e.clientX, y: e.clientY, k }; if (k && tools[k] && tools[k].userData.drag) { O.enabled = false; drag = { k, g: tools[k], moved: 0 }; } });
  cv.addEventListener('pointermove', e => {
    if (drag) { const dd = Math.hypot(e.clientX - down.x, e.clientY - down.y); if (dd > 8) { if (!drag.moved) SND.pick(); drag.moved = 1; ndc(e); if (rc.ray.intersectPlane(plane, hit)) drag.g.position.lerp(v3(Math.max(-4.5, Math.min(4.5, hit.x)), DY, Math.max(-2.2, Math.min(2.4, hit.z))), .5); } }
    else if (!busy && e.pointerType === 'mouse') cv.style.cursor = toolAt(e) ? 'grab' : 'default';
  });
  window.addEventListener('pointerup', e => {
    if (!down) return; const k = down.k, dd = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    if (drag && drag.moved) { const g = drag.g, r = Math.hypot(g.position.x - Z.x, g.position.z - Z.z); drag = null; O.enabled = true; if (r < Z.r) use(k); else { home(g); SND.place(); say(cfg.farMsg || 'قرّبي الأداة أكثر من مكان التجربة ثم اتركيها.'); } }
    else { drag = null; O.enabled = true; if (k && dd < 8) use(k); }
    down = null;
  });

  /* ---------- الأسئلة ---------- */
  function quiz() {
    const Q = cfg.quiz || [];
    const mix = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    $('#qz').innerHTML = Q.map((q, n) => '<div class="q" data-n="' + n + '"><p>' + AR(n + 1) + '. ' + esc(q[0]) + '</p>' + mix(q[1].map((o, j) => [o, j])).map(([o, j]) => '<button type="button" data-j="' + j + '">' + esc(o) + '</button>').join('') + '<div class="fb"></div></div>').join('');
    $('#qz').querySelectorAll('.q').forEach(el => {
      const q = Q[+el.dataset.n]; el.querySelectorAll('button').forEach(b => b.onclick = () => {
        if (el.dataset.ok) return; if (+b.dataset.j === q[2]) { b.className = 'r'; el.dataset.ok = 1; el.querySelector('.fb').textContent = 'صحيح! ' + q[3]; SND.ding(); }
        else { b.className = 'w'; el.querySelector('.fb').textContent = 'حاولي مرة أخرى. ' + q[3]; SND.buzz(); }
      });
    });
  }

  /* ---------- بناء/إعادة ---------- */
  function build() {
    S.remove(root); root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); root = new THREE.Group(); S.add(root);
    for (const k in tools) delete tools[k]; pick.length = 0; upd.length = 0; TW.length = 0; P.on.fill(0); state = {}; gauge([]); clearResults();
    $('#ctl').innerHTML = ''; $('#ctlC').classList.add('hide'); SND.hum(0);
    cfg.build(api); if (cfg.controls) cfg.controls(api);
  }
  function reset() { if (busy) return; SND.click(); step = 0; build(); $('#sci').classList.add('hide'); ui(); say('جاهزة من جديد! اتبعي الخطوات بالترتيب.'); }
  $('#again').onclick = reset; $('#view').onclick = () => { SND.click(); C.position.copy(HOME); O.target.copy(TGT); };

  /* ---------- الحجم والحلقة ---------- */
  function size() { const w = $('#stage').clientWidth, h = Math.round(Math.max(320, Math.min(w * (innerWidth < 600 ? 1.0 : .66), 640))); R.setSize(w, h, false); cv.style.height = h + 'px'; C.aspect = w / h; const f0 = (cam.fov || 38) * Math.PI / 180, k = Math.min(Math.max(1, 1.75 / C.aspect), 2.3); C.fov = 2 * Math.atan(Math.tan(f0 / 2) * k) * 180 / Math.PI; C.updateProjectionMatrix(); }
  new ResizeObserver(size).observe($('#stage')); size();
  let last = performance.now();
  function loop(t) {
    const dt = Math.min((t - last) / 1000, .05); last = t; stepT(dt);
    for (const f of upd) f(dt, t / 1000);
    stepP(dt); deco.rotation.y += dt * .6; deco.rotation.x += dt * .25; O.update(); R.render(S, C); requestAnimationFrame(loop);
  }
  const go = () => { build(); $('#load').remove(); requestAnimationFrame(loop); window.__lab = { api, use: k => use(k), get step() { return step; }, reset }; };
  Promise.race([document.fonts ? document.fonts.load('800 60px "Baloo Bhaijaan 2"') : Promise.resolve(), wait(1500)]).then(go, go);
}
})();
