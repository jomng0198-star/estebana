/* تجربة: القانون الثاني لنيوتن — عربة يسحبها ثقل معلّق عبر بكرة */
LAB.run({
  lesson: 'L08', title: 'مختبر قوانين نيوتن', unit: 'القوة وقوانين نيوتن', color: '#6366f1',
  poster: 'القانون الثاني لنيوتن', posterLines: ['القوة = الكتلة × التسارع', 'ق = ك × ت', 'ت = ق ÷ ك'],
  zone: { x: 0, z: 0, r: 3.4 }, dragY: 3.4,
  cam: { pos: [0, 4.9, 8.6], target: [0, 1.6, 0] },
  steps: [
    ['cart', 'ضعي العربة (١ كجم) على المسار', 'العربة'],
    ['string', 'اربطي الخيط بالعربة ومرّريه فوق البكرة', 'الخيط'],
    ['hang', 'علّقي ثقلاً صغيراً (٠٫١ كجم) وأفلتي العربة', 'ثقل ٠٫١ كجم'],
    ['load', 'ضعي ثقلاً (١ كجم) فوق العربة وأعيدي', 'ثقل ١ كجم'],
    ['more', 'ضاعفي الثقل المعلّق (٠٫٢ كجم) وأعيدي', 'ثقل إضافي'],
  ],
  science: 'العربة الساكنة بقيت ساكنة حتى أثّرت فيها قوة (القانون الأول: القصور الذاتي). وعند سحبها تسارعت، فلما زادت كتلتها قلّ تسارعها، ولما زادت القوة زاد التسارع: التسارع = القوة ÷ الكتلة (القانون الثاني).',
  quiz: [
    ['قوة ١٠ نيوتن على كتلة ٢ كجم، ما التسارع؟', ['٥ م/ث²', '٢٠ م/ث²', '١٢ م/ث²'], 0, 'ت = ق ÷ ك = ١٠ ÷ ٢.'],
    ['ماذا حدث لتسارع العربة عند زيادة كتلتها؟', ['قلّ', 'زاد', 'بقي كما هو'], 0, 'التسارع يتناسب عكسياً مع الكتلة.'],
    ['ميل الجسم لمقاومة تغيير حالته الحركية يسمى…', ['القصور الذاتي', 'الاحتكاك', 'الزخم'], 0, 'وهو أساس القانون الأول لنيوتن.'],
  ],
  build(L) {
    const { KIT, M, std, metal, phy, v3, e3, Lc, THREE } = L, st = L.state;
    st.Y = 2.9; st.x0 = -.45; st.xEnd = 1.95; st.px = 3.05;
    const tr = M(new THREE.BoxGeometry(6.2, .1, .8), std('#cbd5e1', { metalness: .4, roughness: .35 })); tr.position.set(0, st.Y - .05, 0); L.add(tr);
    [-2.7, 2.7].forEach(x => { const l = M(new THREE.BoxGeometry(.12, st.Y - .1, .5), phy('#475569')); l.position.set(x, (st.Y - .1) / 2, 0); L.add(l); });
    const rl = KIT.ruler(5.6, 2); rl.position.set(-.1, st.Y + .005, .45); L.add(rl);
    // البكرة
    const clamp = M(new THREE.BoxGeometry(.2, .3, .3), metal('#64748b')); clamp.position.set(3.0, st.Y - .05, 0); L.add(clamp);
    const pul = M(new THREE.TorusGeometry(.14, .04, 12, 32), phy('#111827')); pul.position.set(st.px, st.Y + .12, 0); L.add(pul); st.pul = pul;
    const hub = M(new THREE.CylinderGeometry(.05, .05, .1, 16), metal()); hub.rotation.x = Math.PI / 2; hub.position.copy(pul.position); L.add(hub);
    const stop = M(new THREE.BoxGeometry(.1, .3, .7), phy('#ef4444')); stop.position.set(2.42, st.Y + .15, 0); L.add(stop);
    const c = KIT.cart('#6366f1', { l: .8, w: .5 }); const hk = M(new THREE.TorusGeometry(.05, .015, 8, 16), metal()); hk.position.set(.43, .22, 0); hk.rotation.y = Math.PI / 2; c.add(hk);
    L.addTool('cart', c, [-2.6, 0, 1.75], .3);
    const sp = new THREE.Group(); const coil = M(new THREE.TorusGeometry(.14, .06, 12, 32), std('#f5f5f4', { roughness: .9 })); coil.rotation.x = Math.PI / 2; coil.position.y = .06; sp.add(coil); L.addTool('string', sp, [1.4, 0, 1.9]);
    L.addTool('hang', KIT.mass(1, '#a16207'), [2.6, 0, 1.6]);
    L.addTool('load', KIT.mass(3, '#64748b'), [-1.2, 0, 1.9]);
    L.addTool('more', KIT.mass(1, '#a16207'), [3.2, 0, .9]);
    st.M = 1; st.m = 0;
    const sm = new THREE.LineBasicMaterial({ color: 0xf8fafc }); st.sg = new THREE.BufferGeometry().setFromPoints([v3(0, 0, 0), v3(0, 0, 0), v3(0, 0, 0)]); st.line = new THREE.Line(st.sg, sm); st.line.visible = false; L.add(st.line);
    const tube = M(new THREE.CylinderGeometry(.012, .012, 1, 6), std('#f8fafc'), false); tube.visible = false; L.add(tube); st.tube1 = tube; const t2 = tube.clone(); L.add(t2); st.tube2 = t2;
    st.hangers = [];
    st.sync = () => { // الخيط: من العربة إلى البكرة ثم إلى الأثقال
      const c = L.tools.cart, a = v3(c.position.x + .45, st.Y + .22, 0), p = v3(st.px - .0, st.Y + .26, 0), q = v3(st.px + .16, st.Y + .12, 0), bot = v3(st.px + .16, st.hy + .2, 0);
      place(st.tube1, a, p); place(st.tube2, q, bot); st.hangers.forEach((h, i) => h.position.set(st.px + .16, st.hy - i * (h.userData.h + .02), 0));
    };
    function place(m, a, b) { m.visible = true; m.position.lerpVectors(a, b, .5); m.scale.y = a.distanceTo(b); m.lookAt(b); m.rotateX(Math.PI / 2); }
    st.hy = st.Y - .45;
    L.gauge([['القوة المحصلة', '٠ نيوتن'], ['التسارع', '٠ م/ث²']]);
  },
  act: {
    async cart(L, g) { const st = L.state; L.SND.pick(); await L.tw(g, L.v3(st.x0, st.Y + .6, 0), L.e3(0, 0, 0), .7); await L.tw(g, L.v3(st.x0, st.Y, 0), null, .3); L.SND.place(); L.say('العربة ساكنة… وستبقى ساكنة ما لم تؤثر فيها قوة محصلة (القانون الأول).', 'ok'); },
    async string(L, g) { const st = L.state; L.SND.pick(); await L.tw(g, L.v3(st.px, st.Y + .5, .3), null, .7); g.visible = false; st.sync(); L.SND.snap(); L.say('الخيط مربوط ومارّ فوق البكرة.', 'ok'); },
    async hang(L, g) { const st = L.state; await hook(L, g); st.m = .1; await run(L); L.say('القوة = ٠٫١ × ٩٫٨ ≈ ٠٫٩٨ نيوتن، فتسارعت العربة.', 'ok'); },
    async load(L, g) { const st = L.state; await reset(L); const c = L.tools.cart; L.SND.pick(); await L.tw(g, L.v3(c.position.x, st.Y + 1, 0), null, .6); c.attach(g); await L.tw(g, L.v3(0, .33, 0), null, .3); L.SND.clack(); st.M = 2; await run(L); L.say('الكتلة تضاعفت والقوة نفسها: قلّ التسارع إلى النصف تقريباً.', 'ok'); },
    async more(L, g) { const st = L.state; await reset(L); await hook(L, g); st.m = .2; await run(L); L.say('ضاعفنا القوة: عاد التسارع ليزداد. ت = ق ÷ ك.', 'ok'); },
  },
});
async function hook(L, g) { const st = L.state; L.SND.pick(); await L.tw(g, L.v3(st.px + .16, st.hy + .5, 0), null, .6); st.hangers.push(g); st.sync(); L.SND.clinkMetal(); await L.wait(200); }
async function reset(L) { const st = L.state, c = L.tools.cart; L.SND.roll(.7); const x0 = c.position.x, h0 = st.hy; await L.twv(0, 1, .8, k => { c.position.x = x0 + (st.x0 - x0) * k; st.hy = h0 + (st.Y - .45 - h0) * k; st.sync(); }); }
async function run(L) {
  const st = L.state, c = L.tools.cart, F = st.m * 9.8, a = F / (st.M + st.m), dist = (st.xEnd - st.x0) / 2, T = Math.sqrt(2 * dist / a), x0 = c.position.x, h0 = st.hy;
  L.SND.roll(T + .2); let lastS = 0;
  await L.twv(0, T, T, t => { const s = .5 * a * t * t * 2; c.position.x = x0 + s; st.hy = h0 - s; st.sync(); c.userData.wheels.forEach(w => w.rotation.y = -s * 10); st.pul.rotation.z = -s * 7;
    L.gauge([['القوة', L.AR(F.toFixed(2)) + ' نيوتن'], ['الكتلة الكلية', L.AR((st.M + st.m).toFixed(1)) + ' كجم'], ['التسارع', L.AR(a.toFixed(2)) + ' م/ث²'], ['الزمن', L.AR(t.toFixed(2)) + ' ث']]); }, 'lin');
  L.SND.thud(); L.result('ق ' + L.AR(F.toFixed(2)) + ' ن · ك ' + L.AR(st.M + st.m) + ' كجم', 'ت = ' + L.AR(a.toFixed(2)) + ' م/ث²');
}
