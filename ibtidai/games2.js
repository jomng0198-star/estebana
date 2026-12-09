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

/* ١) جزيرة الصناديق — صناديق مرقّمة في الغابة (١٢ صندوقاً) */
ADV.crates = { icon: '📦', name: 'جزيرة الصناديق', desc: 'اختاري صندوقاً وأجيبي لتكسبي الفاكهة', sky: 0x9fd6ff, start(c) {
  const R = c.root; R.add(ground(0x4f8f3a)); c.cam.position.set(0, 4.2, 10.5); c.cam.lookAt(0, 2, 0);
  const ruin = new (T().Group)(); [[-5.5, 0], [5.5, 0]].forEach(p => { for (let i = 0; i < 4; i++) ruin.add(at(box(1.6, .9, 1.2, 0x7d8a7a), p[0], .45 + i * .9, -4)); }); ruin.add(at(box(12.6, .9, 1.2, 0x6e7b6b), 0, 3.95, -4)); R.add(ruin);
  for (let i = 0; i < 12; i++) R.add(at(i % 3 ? tree(0x2f8f46, 1 + Math.random() * .5) : palm(4), (i % 2 ? 1 : -1) * (7 + Math.random() * 6), 0, -9 + Math.random() * 10));
  R.add(at(box(9, .3, 4.5, 0x9c6b3c), 0, .15, 0));
  const hero = at(HERO.fox(), -5.3, 0, 1.5); hero.rotation.y = .5; R.add(hero); c.anim(t => { hero.position.y = Math.abs(Math.sin(t * 3)) * .12; hero.userData.arms[1].rotation.z = .6 + Math.sin(t * 4) * .4; });
  const crates = []; let opened = 0; const qs = c.questions(12);
  for (let i = 0; i < 12; i++) { const m = crateMesh(i + 1); at(m, -2.55 + (i % 4) * 1.7, 1.0 + Math.floor(i / 4) * 1.5, 0); m.userData = { i, ph: i }; R.add(m); crates.push(m); c.pick(m); }
  c.anim(t => crates.forEach(m => { if (!m.userData.done) m.rotation.y = Math.sin(t * 1.5 + m.userData.ph) * .12; }));
  c.onPick = m => { if (m.userData.done) return; c.lock(); c.ask(qs[m.userData.i], ok => { m.userData.done = true;
    if (ok) { c.boom(m.position, 0xffb703); const mango = at(sph(.35, 0xffa62b), m.position.x, m.position.y, m.position.z); R.add(mango); m.visible = false; c.tween(mango.position, { y: 6 }, 900, () => R.remove(mango)); }
    else { m.material = M(0x8a3324); }
    opened++; if (opened >= 12) c.finish('أحسنتم عملاً! 🎉 نراكم في الدرس القادم'); else c.unlock(); }); };
  c.intro('🦊 هيا بنا للإجابة على الأسئلة! يوجد ١٢ صندوقاً — اضغطي أي صندوق');
} };

/* ٢) رحلة الكنز — دب قرصان يعبر السفينة والغابة والثلج والشاطئ حتى الكنز */
ADV.treasure = { icon: '🏴‍☠️', name: 'رحلة الكنز', desc: 'ساعدي الدب القرصان في الوصول إلى الكنز', sky: 0x8fd3ff, start(c) {
  const scenes = ['sea', 'jungle', 'snow', 'beach', 'sea2', 'jungle2']; const qs = c.questions(6); let k = 0; const hero = HERO.bear(); let world = null, snowP = null;
  const build = name => {
    if (world) c.root.remove(world); world = new (T().Group)(); c.root.add(world); c.setSky({ sea: 0x8fd3ff, sea2: 0x8fd3ff, jungle: 0xa6e3a1, jungle2: 0xa6e3a1, snow: 0xdcefff, beach: 0x9fe0ff }[name]);
    if (name.startsWith('sea')) { const w = water(0x1fa2d6); world.add(w); c.anim(t => waveIt(w, t), world);
      const deck = at(box(8, .4, 5, 0x8b5a2b), 0, .2, 1); const mast = at(cyl(.15, .2, 6, 0x6b4226), 2.6, 3, -.5); const sail = at(mesh(new (T().PlaneGeometry)(3, 3.5), 0xd62828, { side: 2 }), 1, 3.6, -.5); const rail = at(box(8, .5, .15, 0x6b4226), 0, .65, -1.4); world.add(deck, mast, sail, rail);
      for (let i = 0; i < 5; i++) world.add(at(palm(2.5), -14 + i * 7, .1, -18)); }
    else if (name.startsWith('jungle')) { world.add(ground(0x3f8f3a)); for (let i = 0; i < 22; i++) world.add(at(i % 3 ? tree(0x2e8b57, 1.2 + Math.random() * .6) : palm(4.5), (Math.random() - .5) * 26, 0, -4 - Math.random() * 14));
      const parrot = new (T().Group)(); parrot.add(at(sph(.35, 0xe63946), 0, 0, 0), at(sph(.25, 0xe63946), 0, .45, .05), at(cone(.08, .25, 0xffd166), 0, .42, .32), at(sph(.2, 0x3a86ff), 0, -.1, -.3)); at(parrot, 3.5, 3.6, -1); world.add(parrot); c.anim(t => parrot.rotation.y = Math.sin(t) * .5, world); }
    else if (name === 'snow') { world.add(ground(0xf6fbff)); for (let i = 0; i < 18; i++) world.add(at(pine(true), (Math.random() - .5) * 26, 0, -4 - Math.random() * 14));
      snowP = stars(600, 20); snowP.material.size = .09; world.add(snowP); c.anim(t => { const p = snowP.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - .03; if (y < 0) y = 12; p.setY(i, y); } p.needsUpdate = true; }, world);
      snowP.geometry.attributes.position.array.forEach((v, i, a) => { if (i % 3 === 1) a[i] = Math.random() * 12; }); }
    else { world.add(ground(0xf3dfa2)); const w = at(water(0x1fb5d6, 80, 20), 0, .02, -16); world.add(w); c.anim(t => waveIt(w, t), world); for (let i = 0; i < 7; i++) world.add(at(palm(3.5 + Math.random()), (Math.random() - .5) * 22, 0, -3 - Math.random() * 6));
      world.add(at(sph(.5, 0xff7f50), -4, .3, 1), at(sph(.4, 0xffd166), 4.5, .25, 2)); }
    hero.position.set(0, name.startsWith('sea') ? .4 : 0, 2); world.add(hero);
  };
  c.cam.position.set(0, 3.2, 9); c.cam.lookAt(0, 1.8, 0);
  c.anim(t => { hero.rotation.y = Math.sin(t * .8) * .25; hero.userData.arms[0].rotation.z = -.5 - Math.sin(t * 3) * .3; });
  const next = () => {
    if (k >= scenes.length) { // الكنز
      if (world) c.root.remove(world); world = new (T().Group)(); c.root.add(world); c.setSky(0xbdf0c5); world.add(ground(0x7ccf6a)); for (let i = 0; i < 10; i++) world.add(at(tree(0x2e8b57, 1.3), (Math.random() - .5) * 24, 0, -5 - Math.random() * 10));
      const ch = chest(); at(ch, 0, 0, 0); world.add(ch); hero.position.set(0, 1.1, 0); world.add(hero); c.tween(ch.userData.lid.rotation, { x: -1.9 }, 1200, () => { ch.userData.gold.visible = true; c.boom(new (T().Vector3)(0, 1.5, 0), 0xffd700, 70); });
      return c.finish('🏆 وجدتم الكنز! أحسنتم يا أبطال');
    }
    build(scenes[k]); c.fade();
    c.ask(qs[k], ok => { if (ok) { c.tween(hero.position, { z: -4 }, 900, () => { k++; next(); }); } else { k++; setTimeout(next, 900); } });
  };
  c.intro('🐻 لنساعد صديقنا الدب في إيجاد الكنز! هل أنتم مستعدون؟', next);
} };

/* ٣) مغامرة المفاتيح — سنجوب مستكشف يجمع المفاتيح لفتح بيت الشجرة */
ADV.keys = { icon: '🗝️', name: 'مغامرة المفاتيح', desc: 'اجمعي المفاتيح الملونة مع السنجوب المستكشف', sky: 0xc9f0b8, start(c) {
  const R = c.root; R.add(ground(0x5aa53f)); c.cam.position.set(0, 3, 9.5); c.cam.lookAt(0, 2, 0);
  for (let i = 0; i < 26; i++) R.add(at(tree([0x2e8b57, 0x3fa34d, 0x6abf4b][i % 3], 1.2 + Math.random() * .9), (Math.random() - .5) * 30, 0, -3 - Math.random() * 16));
  for (let i = 0; i < 30; i++) R.add(at(sph(.12, [0xff5d8f, 0xffd166, 0x9b5de5, 0xffffff][i % 4]), (Math.random() - .5) * 14, .1, Math.random() * 4 - 1));
  const th = new (T().Group)(); th.add(at(cyl(.6, .8, 5, 0x7a4a24), 0, 2.5, 0), at(box(3, 1.8, 2, 0xa0612f), 0, 4.8, 0), at(cone(2.2, 1.6, 0xb5462e, 4), 0, 6.5, 0)); const door = at(box(.7, 1.1, .1, 0x5a3410), 0, 4.6, 1.02); th.add(door);
  for (let i = 0; i < 5; i++) th.add(at(sph(1.1, 0x3fa34d), Math.cos(i) * 1.6, 6.8 + Math.sin(i) * .5, -.6)); at(th, 4.5, 0, -3); R.add(th);
  const hero = at(HERO.squirrel(), -1.2, 0, 1.6); R.add(hero); c.anim(t => { hero.userData.tail.rotation.x = Math.sin(t * 2) * .15; hero.position.y = Math.abs(Math.sin(t * 2.5)) * .08; });
  const COL = [0xff4d6d, 0x38b000, 0xffbe0b, 0x3a86ff, 0x9b5de5]; const got = []; const qs = c.questions(5); let k = 0;
  const step = () => { if (k >= 5) { c.tween(door.rotation, { y: -1.6 }, 1000); c.boom(new (T().Vector3)(4.5, 4.6, -2), 0xffd166, 60); return c.finish('🗝️ فتحتم بيت الشجرة بكل المفاتيح! أحسنتم'); }
    c.ask(qs[k], ok => { if (ok) { const key = keyMesh(COL[k]); at(key, -1.2, 2.5, 2); R.add(key); c.tween(key.position, { x: -5 + got.length * .9, y: 5.2, z: 0 }, 900); got.push(key); c.anim(t => key.rotation.y = t * 2); } k++; setTimeout(step, 1000); }); };
  c.intro('🐿️ ساعدي السنجوب المستكشف في جمع ٥ مفاتيح ملونة لفتح بيت الشجرة!', step);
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
  c.intro('🚀 مهمتنا اليوم: زيارة الكواكب! استعدي للإطلاق… ٣، ٢، ١', () => { c.say('ثلاثة، اثنان، واحد، انطلاق!'); c.boom(new (T().Vector3)(0, .2, 0), 0xff9f1c, 60);
    c.tween(rocket.position, { y: 14 }, 2200, toSpace); c.tween(c.cam.position, { y: 7 }, 2200); });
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
