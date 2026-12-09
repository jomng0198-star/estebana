/* ألعاب المغامرات ثلاثية الأبعاد — شخصيات ومشاهد أصلية مرسومة بالكود (three.js)
   كل لعبة: start(ctx) — ctx يوفّر المشهد والكاميرا والأسئلة ودوال الفوز والخسارة */
(function () {
'use strict';
const T = () => window.THREE;
const M = (c, o) => new (T().MeshStandardMaterial)(Object.assign({ color: c, roughness: .55 }, o || {}));
const mesh = (g, c, o) => new (T().Mesh)(g, M(c, o));
const sph = (r, c, o) => mesh(new (T().SphereGeometry)(r, 22, 16), c, o);
const box = (w, h, d, c, o) => mesh(new (T().BoxGeometry)(w, h, d), c, o);
const cyl = (a, b, h, c, n, o) => mesh(new (T().CylinderGeometry)(a, b, h, n || 18), c, o);
const cone = (r, h, c, n) => mesh(new (T().ConeGeometry)(r, h, n || 18), c);
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
function textTex(t, opt) {
  opt = opt || {}; const c = document.createElement('canvas'); c.width = opt.w || 256; c.height = opt.h || 256; const x = c.getContext('2d');
  if (opt.bg) { x.fillStyle = opt.bg; x.fillRect(0, 0, c.width, c.height); }
  if (opt.wood) { const g = x.createLinearGradient(0, 0, 0, c.height); g.addColorStop(0, '#b8793e'); g.addColorStop(1, '#8a5528'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    x.strokeStyle = 'rgba(60,30,10,.45)'; x.lineWidth = 6; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(0, i * c.height / 4); x.lineTo(c.width, i * c.height / 4); x.stroke(); } x.lineWidth = 14; x.strokeRect(0, 0, c.width, c.height); }
  x.fillStyle = opt.color || '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
  let fs = opt.fs || 120; x.font = '900 ' + fs + 'px Tajawal, sans-serif'; while (x.measureText(t).width > c.width * .82 && fs > 18) { fs -= 4; x.font = '900 ' + fs + 'px Tajawal, sans-serif'; }
  if (opt.stroke) { x.lineWidth = 10; x.strokeStyle = opt.stroke; x.strokeText(t, c.width / 2, c.height / 2 + 6); }
  x.fillText(t, c.width / 2, c.height / 2 + 6); return new (T().CanvasTexture)(c);
}
const eyes = (g, y, z, s, sp) => { [-1, 1].forEach(k => { const w = at(sph(.11 * s, 0xffffff), k * sp, y, z); const p = at(sph(.06 * s, 0x111111), k * sp, y, z + .08 * s); g.add(w, p); }); };

/* ---------- الشخصيات ---------- */
const HERO = {
  bear() { // دب قرصان
    const g = new (T().Group)();
    const body = at(cyl(.55, .65, 1.1, 0x2b5fb3), 0, .95, 0); const str = at(cyl(.56, .66, .18, 0xffffff), 0, 1.05, 0); const str2 = at(cyl(.56, .66, .18, 0xffffff), 0, .75, 0);
    const head = at(sph(.62, 0xb7793f), 0, 1.95, 0); const snout = at(sph(.28, 0xe8c39a), 0, 1.82, .5); const nose = at(sph(.09, 0x3a2414), 0, 1.9, .76);
    const e1 = at(sph(.2, 0xb7793f), -.46, 2.42, 0), e2 = at(sph(.2, 0xb7793f), .46, 2.42, 0);
    const hat = at(cyl(.62, .7, .32, 0xd62828), 0, 2.5, 0); const brim = at(cyl(.95, .95, .06, 0xd62828), 0, 2.36, 0); const band = at(cyl(.63, .71, .08, 0xffd166), 0, 2.4, 0);
    const skull = at(sph(.13, 0xffffff), 0, 2.52, .62);
    const legs = [-1, 1].map(k => at(cyl(.17, .17, .45, 0xb7793f), k * .26, .22, 0)); const arms = [-1, 1].map(k => { const a = at(cyl(.13, .13, .6, 0xb7793f), k * .68, 1.15, 0); a.rotation.z = k * .5; return a; });
    g.add(body, str, str2, head, snout, nose, e1, e2, hat, brim, band, skull, ...legs, ...arms); eyes(g, 2.05, .52, 1, .2); g.userData.arms = arms; return g;
  },
  squirrel() { // سنجوب مستكشف
    const g = new (T().Group)(); const fur = 0xd2691e;
    const body = at(sph(.55, fur), 0, .85, 0); body.scale.y = 1.2; const vest = at(cyl(.5, .58, .7, 0x5b7f3a), 0, .9, .05);
    const belly = at(sph(.33, 0xf3d9b1), 0, .85, .38); const head = at(sph(.5, fur), 0, 1.75, 0); const cheek = at(sph(.24, 0xf3d9b1), 0, 1.62, .38);
    const ears = [-1, 1].map(k => at(cone(.14, .34, fur), k * .3, 2.2, 0)); const nose = at(sph(.07, 0x3a2414), 0, 1.72, .6);
    const hat = at(cyl(.42, .48, .3, 0xd8c690), 0, 2.2, 0); const brim = at(cyl(.8, .8, .05, 0xd8c690), 0, 2.07, 0); const band = at(cyl(.43, .49, .07, 0x8b5a2b), 0, 2.12, 0);
    const scarf = at(new (T().Mesh)(new (T().TorusGeometry)(.36, .08, 8, 20), M(0xd62828)), 0, 1.32, 0); scarf.rotation.x = Math.PI / 2;
    const tail = new (T().Group)(); for (let i = 0; i < 7; i++) { const s = at(sph(.32 - i * .015, fur), 0, .5 + Math.sin(i / 6 * Math.PI) * 1.2 + i * .12, -.5 - Math.cos(i / 6 * Math.PI * .9) * .5 + .4); tail.add(s); }
    const glass = at(new (T().Mesh)(new (T().TorusGeometry)(.17, .04, 8, 20), M(0x8b5a2b)), .55, 1.2, .35); const lens = at(cyl(.15, .15, .02, 0xbfe9ff, 18, { transparent: true, opacity: .7 }), .55, 1.2, .35); lens.rotation.x = Math.PI / 2;
    g.add(body, vest, belly, head, cheek, ...ears, nose, hat, brim, band, scarf, tail, glass, lens); eyes(g, 1.85, .42, 1, .17); g.userData.tail = tail; return g;
  },
  fox() { // ثعلب مستكشف الغابة
    const g = new (T().Group)(); const o = 0xf07b1d;
    const legs = [-1, 1].map(k => at(cyl(.17, .19, .7, 0x2f5aa8), k * .24, .35, 0)); const body = at(cyl(.42, .5, .9, 0xffffff), 0, 1.15, 0);
    const head = at(sph(.55, o), 0, 1.95, 0); const muzzle = at(cone(.28, .6, 0xfff2e0), 0, 1.85, .55); muzzle.rotation.x = Math.PI / 2; const nose = at(sph(.08, 0x222222), 0, 1.85, .86);
    const ears = [-1, 1].map(k => { const e = at(cone(.2, .55, o), k * .34, 2.5, 0); e.rotation.z = -k * .25; return e; });
    const tail = at(cone(.3, 1.2, o), 0, .9, -.6); tail.rotation.x = -1.1; const tip = at(sph(.2, 0xffffff), 0, .6, -1.15);
    const arms = [-1, 1].map(k => { const a = at(cyl(.12, .12, .65, o), k * .55, 1.25, 0); a.rotation.z = k * .6; return a; });
    g.add(...legs, body, head, muzzle, nose, ...ears, tail, tip, ...arms); eyes(g, 2.05, .45, 1, .2); g.userData.arms = arms; return g;
  },
  frog() {
    const g = new (T().Group)(); const gr = 0x4caf50;
    const body = at(sph(.6, gr), 0, .6, 0); body.scale.set(1.1, .85, 1); const belly = at(sph(.42, 0xd4f5a8), 0, .55, .3);
    const ey = [-1, 1].map(k => at(sph(.24, gr), k * .3, 1.08, .15)); const legs = [-1, 1].map(k => { const l = at(sph(.28, gr), k * .55, .25, .1); l.scale.set(1, .6, 1.4); return l; });
    const mouth = at(new (T().Mesh)(new (T().TorusGeometry)(.25, .03, 6, 20, Math.PI), M(0x1b5e20)), 0, .78, .5); mouth.rotation.z = Math.PI;
    const crown = at(cyl(.22, .26, .2, 0xffd166), 0, 1.18, -.05);
    g.add(body, belly, ...ey, ...legs, mouth, crown); eyes(g, 1.12, .32, 1, .3); return g;
  },
  rocket(kids) {
    const g = new (T().Group)(); const b = at(cyl(.7, .8, 3.2, 0xf5f5f5, 24), 0, 2, 0); const nose = at(cone(.7, 1.3, 0xd62828, 24), 0, 4.25, 0);
    const fins = [0, 1, 2].map(i => { const f = box(.08, 1, .9, 0xd62828); f.position.set(Math.cos(i * 2.09) * .8, .7, Math.sin(i * 2.09) * .8); f.rotation.y = -i * 2.09; return f; });
    const win = [0, 1, 2].map(i => { const w = at(cyl(.24, .24, .1, 0x7fd1ff, 18, { emissive: 0x1d4e89, emissiveIntensity: .5 }), 0, 2.9 - i * .65, .72); w.rotation.x = Math.PI / 2; return w; });
    if (kids) [0, 1, 2].forEach(i => { const f = at(sph(.15, [0xf5c9a5, 0xe0ac7e, 0xf1c27d][i]), 0, 2.9 - i * .65, .78); g.add(f); });
    const flame = at(cone(.5, 1.4, 0xff9f1c), 0, -.5, 0); flame.rotation.x = Math.PI; flame.material.emissive = new (T().Color)(0xff6b00); flame.material.emissiveIntensity = 1;
    g.add(b, nose, ...fins, ...win, flame); g.userData.flame = flame; return g;
  }
};

/* ---------- عناصر المشاهد ---------- */
function palm(h) { const g = new (T().Group)(); for (let i = 0; i < 6; i++) { const s = at(cyl(.16 - i * .01, .18 - i * .01, h / 6, 0x8b5a2b), Math.sin(i * .3) * .15, i * h / 6 + h / 12, 0); g.add(s); }
  for (let i = 0; i < 7; i++) { const l = at(box(.25, .05, 1.8, 0x2e9e4f), 0, h, 0); l.rotation.y = i / 7 * Math.PI * 2; l.rotation.x = .5; l.translateZ(.7); g.add(l); } return g; }
function tree(c, s) { s = s || 1; const g = new (T().Group)(); g.add(at(cyl(.2 * s, .28 * s, 1.4 * s, 0x7a4a24), 0, .7 * s, 0)); [[0, 2, 0, 1], [-.6, 1.7, .2, .75], [.6, 1.75, -.1, .8], [0, 2.5, -.2, .7]].forEach(p => g.add(at(sph(p[3] * s, c || 0x3fa34d), p[0] * s, p[1] * s, p[2] * s))); return g; }
function pine(snow) { const g = new (T().Group)(); g.add(at(cyl(.15, .2, .8, 0x6b4226), 0, .4, 0)); for (let i = 0; i < 3; i++) { g.add(at(cone(1 - i * .25, 1.1, 0x2d6a4f, 8), 0, 1.1 + i * .6, 0)); if (snow) g.add(at(cone(.55 - i * .14, .5, 0xffffff, 8), 0, 1.5 + i * .6, 0)); } return g; }
function ground(c, r) { const m = mesh(new (T().CircleGeometry)(r || 40, 40), c); m.rotation.x = -Math.PI / 2; return m; }
function water(c, w, d) { const m = mesh(new (T().PlaneGeometry)(w || 80, d || 40, 30, 15), c || 0x2bb3d6, { roughness: .15, metalness: .2, transparent: true, opacity: .92 }); m.rotation.x = -Math.PI / 2; m.userData.wave = true; return m; }
function waveIt(m, t) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * .5 + t * 2) * .12 + Math.cos(p.getY(i) * .6 + t * 1.6) * .1); p.needsUpdate = true; }
function crateMesh(n) { const tx = textTex(String(n), { wood: true, color: '#fff3c4', stroke: '#5a3410', fs: 130 }); return new (T().Mesh)(new (T().BoxGeometry)(1.3, 1.3, 1.3), new (T().MeshStandardMaterial)({ map: tx, roughness: .8 })); }
function chest() { const g = new (T().Group)(); const b = at(box(2, 1.1, 1.3, 0x8b5a2b), 0, .55, 0); const lid = new (T().Group)(); const l = at(box(2, .5, 1.3, 0x7a4a24), 0, .25, .65); lid.add(l); lid.position.set(0, 1.1, -.65);
  const bands = [-.7, .7].map(x => at(box(.12, 1.12, 1.34, 0xffd166), x, .56, 0)); const lock = at(box(.3, .35, .1, 0xffd166), 0, .9, .68);
  const gold = new (T().Group)(); for (let i = 0; i < 14; i++) gold.add(at(cyl(.14, .14, .05, 0xffd700, 14, { metalness: .8, roughness: .2 }), (Math.random() - .5) * 1.4, 1 + Math.random() * .2, (Math.random() - .5) * .8));
  gold.visible = false; g.add(b, lid, ...bands, lock, gold); g.userData = { lid, gold }; return g; }
function keyMesh(c) { const g = new (T().Group)(); const ring = new (T().Mesh)(new (T().TorusGeometry)(.22, .07, 8, 20), M(c, { metalness: .6, roughness: .25, emissive: c, emissiveIntensity: .3 })); const sh = at(box(.08, .8, .08, c, { metalness: .6, roughness: .25 }), 0, -.6, 0);
  const t1 = at(box(.25, .08, .08, c), .12, -.85, 0), t2 = at(box(.18, .08, .08, c), .1, -.7, 0); g.add(ring, sh, t1, t2); return g; }
function stars(n, r) { const g = new (T().BufferGeometry)(), a = []; for (let i = 0; i < n; i++) { const v = new (T().Vector3)().randomDirection ? new (T().Vector3)().randomDirection().multiplyScalar(r * (.6 + Math.random() * .4)) : new (T().Vector3)((Math.random() - .5) * r, (Math.random() - .5) * r, -Math.random() * r); a.push(v.x, v.y, v.z); }
  g.setAttribute('position', new (T().Float32BufferAttribute)(a, 3)); return new (T().Points)(g, new (T().PointsMaterial)({ color: 0xffffff, size: .12 })); }

/* ---------- الألعاب ---------- */
const ADV = {};

const ART = '../ibtidai/art/';

/* ١) جزيرة الصناديق — ثعلب الغابة و١٢ صندوقاً خشبياً (مشهد مرسوم) */
ADV.crates = { icon: '📦', name: 'جزيرة الصناديق', desc: 'اختاري صندوقاً وأجيبي لتكسبي الفاكهة', dom: true, start(c) {
  c.setBg(ART + 'fox.jpg'); c.sparkle(26);
  const qs = c.questions(12); let opened = 0;
  c.ui.innerHTML = '<div class="as-title">🦊 لعبة الصناديق</div><div class="crates">' + Array.from({ length: 12 }, (_, i) => '<button class="crate" data-i="' + i + '">' + (i + 1).toLocaleString('ar-EG') + '</button>').join('') + '</div>';
  c.ui.querySelectorAll('.crate').forEach(b => b.onclick = () => {
    if (c.locked || b.disabled) return; c.lock();
    c.ask(qs[+b.dataset.i], ok => { b.disabled = true;
      if (ok) { b.classList.add('ok'); const r = b.getBoundingClientRect(); const f = document.createElement('div'); f.className = 'fruit'; f.textContent = ['🥭', '🍌', '🍍', '🍓', '🍒'][opened % 5]; f.style.left = r.left + r.width / 2 - 23 + 'px'; f.style.top = r.top + 'px'; document.body.appendChild(f); setTimeout(() => f.remove(), 1300); }
      else b.classList.add('no');
      opened++; if (opened >= 12) c.finish('أحسنتم عملاً! 🎉 نراكم في الدرس القادم'); else c.unlock(); });
  });
  c.intro('🦊 هيا بنا للإجابة على الأسئلة! يوجد ١٢ صندوقاً… اختاري أي صندوق لتبدئي');
} };

/* ٢) رحلة الكنز — الدب القرصان من السفينة إلى الغابة ثم الثلج حتى الكنز (مشاهد مرسومة) */
ADV.treasure = { icon: '🏴‍☠️', name: 'رحلة الكنز', desc: 'ساعدي الدب القرصان في الوصول إلى الكنز', dom: true, start(c) {
  const SC = [['bear_ship.jpg', '⛵ على متن السفينة'], ['bear_jungle.jpg', '🌴 في الغابة الاستوائية'], ['bear_snow.jpg', '❄️ في الجبال الثلجية'], ['bear_beach.jpg', '🏖️ على شاطئ الجزيرة'], ['bear_jungle.jpg', '🦜 عبر الغابة من جديد'], ['bear_beach.jpg', '🏝️ قرب مكان الكنز']];
  const qs = c.questions(SC.length); let k = 0;
  c.setBg(ART + 'bear_ship.jpg'); c.sparkle(20);
  const next = () => {
    if (k >= SC.length) { c.setBg(ART + 'bear_beach.jpg'); c.ui.innerHTML = '<div class="as-title">🏆 وجدنا الكنز!</div><div class="chest-big">💰</div>'; c.confetti(150); return c.finish('🏆 وجدتم الكنز! أحسنتم يا أبطال'); }
    c.setBg(ART + SC[k][0]); c.ui.innerHTML = '<div class="as-title">' + SC[k][1] + ' — ' + (k + 1).toLocaleString('ar-EG') + '/' + SC.length.toLocaleString('ar-EG') + '</div>';
    setTimeout(() => c.ask(qs[k], ok => { k++; if (ok) { c.ui.insertAdjacentHTML('beforeend', '<div class="travel">👣 هيا ننطلق للمرحلة التالية…</div>'); setTimeout(next, 1300); } else setTimeout(next, 700); }), 900);
  };
  c.intro('🐻 لنساعد صديقنا الدب القرصان في إيجاد الكنز! هل أنتم مستعدون؟', next);
} };

/* ٣) مغامرة المفاتيح — السنجوب المستكشف يجمع ٥ مفاتيح (مشهد مرسوم) */
ADV.keys = { icon: '🗝️', name: 'مغامرة المفاتيح', desc: 'اجمعي المفاتيح الملونة مع السنجوب المستكشف', dom: true, start(c) {
  c.setBg(ART + 'squirrel.jpg'); c.sparkle(34);
  const COL = ['#ff4d6d', '#38b000', '#ffbe0b', '#3a86ff', '#9b5de5'], qs = c.questions(5); let k = 0, got = 0;
  c.ui.innerHTML = '<div class="as-title">🐿️ رحلة سنجوب المستكشف</div><div class="keybar">' + COL.map(col => '<span style="color:' + col + '">🗝️</span>').join('') + '</div>';
  const slots = c.ui.querySelectorAll('.keybar span');
  const step = () => {
    if (k >= 5) { c.ui.insertAdjacentHTML('beforeend', '<div class="travel">🏡 انفتح باب بيت الشجرة!</div>'); c.confetti(120); return c.finish('🗝️ جمعتم المفاتيح وفتحتم بيت الشجرة! أحسنتم'); }
    c.ask(qs[k], ok => { if (ok) { const sl = slots[got]; const f = document.createElement('div'); f.className = 'flykey'; f.textContent = '🗝️'; f.style.left = '45%'; f.style.top = '45%'; c.ui.appendChild(f);
        requestAnimationFrame(() => { const r = sl.getBoundingClientRect(), R = c.ui.getBoundingClientRect(); f.style.left = (r.left - R.left) + 'px'; f.style.top = (r.top - R.top) + 'px'; f.style.fontSize = '34px'; });
        setTimeout(() => { f.remove(); sl.classList.add('got'); }, 1000); got++; }
      k++; setTimeout(step, 1100); });
  };
  c.intro('🐿️ ساعدي السنجوب المستكشف في جمع المفاتيح الملونة لفتح بيت الشجرة!', step);
} };

/* ٤) مهمة الفضاء — إطلاق الصاروخ ثم الكواكب ثم العودة للأرض */
ADV.space = { icon: '🚀', name: 'مهمة الفضاء', desc: 'انطلقي بالصاروخ وزوري الكواكب', sky: 0x070b24, start(c) {
  const R = c.root; c.setSky(0x9fd6ff); const pad = new (T().Group)(); pad.add(ground(0x9aa5b1), at(box(3, .4, 3, 0x555b66), 0, .2, 0), at(box(.4, 7, .4, 0xff8c42), -2, 3.5, 0)); R.add(pad);
  const rocket = HERO.rocket(true); at(rocket, 0, .5, 0); R.add(rocket); c.cam.position.set(0, 3.5, 12); c.cam.lookAt(0, 3, 0);
  c.anim(t => { rocket.userData.flame.scale.y = 1 + Math.sin(t * 30) * .25; });
  const space = new (T().Group)(); const st = stars(1200, 60); space.add(st);
  const PL = [[0xff6b6b, 'المريخ'], [0x4dabf7, 'الكوكب الأزرق'], [0xffd43b, 'كوكب النجوم'], [0x9b5de5, 'المجرة السحرية'], [0x51cf66, 'الكوكب الأخضر']];
  const planets = PL.map((p, i) => { const g = new (T().Group)(); const s = sph(1 + (i % 2) * .3, p[0], { roughness: .7 }); g.add(s); if (i % 2 === 0) { const r = new (T().Mesh)(new (T().TorusGeometry)(1.7, .08, 8, 40), M(0xffe8a3)); r.rotation.x = 1.2; g.add(r); }
    const lb = new (T().Sprite)(new (T().SpriteMaterial)({ map: textTex(p[1], { w: 512, h: 128, color: '#fff', stroke: '#1b1464', fs: 70 }), transparent: true })); lb.scale.set(3.2, .8, 1); lb.position.y = -1.9; g.add(lb);
    at(g, -6 + i * 3, (i % 2 ? 1.6 : -1.2), -3); g.userData = { i }; space.add(g); return g; });
  let done = 0; const qs = c.questions(5);
  const toSpace = () => { R.remove(pad); c.setSky(0x070b24); c.fade(); R.add(space); rocket.scale.setScalar(.35); at(rocket, 6.5, -2.6, 2); rocket.rotation.z = .5; c.cam.position.set(0, 0, 12); c.cam.lookAt(0, 0, 0);
    planets.forEach(p => c.pick(p)); c.anim(t => { st.rotation.y = t * .02; planets.forEach((p, i) => p.children[0].rotation.y = t * (.3 + i * .1)); });
    c.say('اختاري كوكباً لتبدأ المهمة'); c.unlock(); };
  c.onPick = p => { while (p.parent && p.parent !== space) p = p.parent; if (p.userData.done) return; c.lock();
    c.tween(rocket.position, { x: p.position.x + 1.2, y: p.position.y + .4 }, 800);
    c.ask(qs[p.userData.i], ok => { p.userData.done = true; if (ok) { const f = at(cyl(.03, .03, 1, 0xffffff), 0, 1.4, 0); const fl = at(box(.5, .3, .02, 0xffd166), .25, 1.75, 0); p.add(f, fl); c.boom(p.position, 0xffd166); } else p.children[0].material = M(0x555555);
      done++; if (done >= planets.length) { // العودة للأرض
        setTimeout(() => { R.remove(space); c.setSky(0x9fd6ff); c.fade(); const cl = new (T().Group)(); for (let i = 0; i < 14; i++) cl.add(at(sph(1 + Math.random(), 0xffffff), (Math.random() - .5) * 18, (Math.random() - .5) * 8, -4 - Math.random() * 6)); R.add(cl);
          rocket.scale.setScalar(.8); rocket.rotation.z = Math.PI * .5; at(rocket, -9, 0, 0); c.tween(rocket.position, { x: 9 }, 2600); c.finish('🌍 عادت المركبة إلى الأرض بنجاح! مهمة رائعة'); }, 900);
      } else c.unlock(); }); };
  const ov = document.createElement('div'); ov.id = 'advStage'; ov.innerHTML = '<div class="as-bg"><div class="as-img in" style="background-image:url(' + ART + 'rocket.jpg)"></div></div><div class="as-ui"><div class="as-title">🚀 مهمة الفضاء</div></div>'; document.querySelector('#game').insertBefore(ov, document.querySelector('#gQ'));
  c.intro('🚀 مهمتنا اليوم: زيارة الكواكب! استعدي للإطلاق… ٣، ٢، ١', () => { c.say('ثلاثة، اثنان، واحد، انطلاق!');
    const im = ov.querySelector('.as-img'); im.classList.remove('in'); void im.offsetWidth; im.classList.add('launch', 'in');
    setTimeout(() => { ov.remove(); toSpace(); }, 3200); });
} };

/* ٥) قفز البراميل — ضفدع يقفز على برميل الإجابة الصحيحة لعبور النهر */
ADV.river = { icon: '🐸', name: 'قفز البراميل', desc: 'اقفزي على برميل الإجابة الصحيحة لعبور النهر', sky: 0x9fe3ff, start(c) {
  const R = c.root; const w = at(water(0x22c1a6, 80, 60), 0, 0, -6); R.add(w); c.anim(t => waveIt(w, t));
  R.add(at(box(40, .8, 6, 0x5aa53f), 0, .2, 8)); R.add(at(box(40, .8, 8, 0x5aa53f), 0, .2, -26)); for (let i = 0; i < 11; i++) R.add(at(i % 2 ? palm(3.5) : tree(0x2e8b57, 1.3), -20 + i * 4, .6, -25));
  const dock = at(box(3, .3, 2, 0x8b5a2b), 0, .9, 4); R.add(dock);
  const frog = HERO.frog(); at(frog, 0, 1.05, 4); R.add(frog); c.cam.position.set(0, 7.5, 12.5); c.cam.lookAt(0, 0, -2);
  c.anim(t => { frog.scale.y = 1 + Math.sin(t * 4) * .04; });
  const qs = c.questions(5); let row = 0, barrels = [];
  const makeRow = () => { barrels.forEach(b => R.remove(b)); barrels = [];
    if (row >= 5) { c.tween(frog.position, { z: -21, y: .9 }, 900); return c.finish('🐸 عبر الضفدع النهر بسلام! أحسنتِ'); }
    const it = qs[row], correct = it[1][it[2]], opts = c.shuffle(it[1].slice(0, Math.min(3, it[1].length)).concat(it[1].length > 3 && !it[1].slice(0, 3).includes(correct) ? [correct] : []));
    const z = frog.position.z - 6; c.showQ(it[0]);
    opts.forEach((o, i) => { const b = new (T().Group)(); const body = cyl(.75, .75, 1.3, 0x9c5b2e, 20); const ring1 = at(cyl(.78, .78, .1, 0x444444), 0, .45, 0), ring2 = at(cyl(.78, .78, .1, 0x444444), 0, -.45, 0);
      const lb = at(new (T().Mesh)(new (T().PlaneGeometry)(1.3, .65), new (T().MeshBasicMaterial)({ map: textTex(o, { w: 256, h: 128, bg: '#c1121f', color: '#fff', fs: 60 }) })), 0, 0, .78);
      b.add(body, ring1, ring2, lb); at(b, (i - (opts.length - 1) / 2) * 2.8, .4, z); b.scale.setScalar(1.15); b.userData = { ok: o === correct, ph: i }; R.add(b); barrels.push(b); c.pick(b); });
    c.anim(t => barrels.forEach(b => { b.position.y = .35 + Math.sin(t * 2 + b.userData.ph) * .12; b.rotation.z = Math.sin(t * 1.5 + b.userData.ph) * .06; }));
    c.unlock(); };
  c.onPick = b => { while (b.parent && !barrels.includes(b)) b = b.parent; if (!barrels.includes(b)) return; c.lock();
    const from = frog.position.clone(), to = new (T().Vector3)(b.position.x, 1.25, b.position.z);
    c.jump(frog, from, to, 700, () => {
      if (b.userData.ok) { c.right(); row++; c.tween(c.cam.position, { z: c.cam.position.z - 6 }, 600); setTimeout(makeRow, 1100); }
      else { c.boom(to, 0x22c1a6, 30); c.tween(frog.position, { y: -1.5 }, 500, () => { at(frog, from.x, from.y, from.z); c.wrong(); if (c.alive()) c.unlock(); }); }
    }); };
  c.intro('🐸 اختاري الإجابات الصحيحة لكي لا يسقط الضفدع في النهر!', makeRow);
} };

window.ADVENTURES = ADV;
window.ADV_HELPERS = { textTex };
})();
