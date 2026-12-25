/* تجربة: الزخم والتصادمات — عربتان على مسار */
LAB.run({
  lesson: 'L07', title: 'مختبر الزخم والتصادمات', unit: 'الحركة والزخم', color: '#14b8a6',
  poster: 'الزخم', posterLines: ['الزخم = الكتلة × السرعة', 'خ = ك × ع  (كجم·م/ث)', 'الزخم الكلي محفوظ في التصادم'],
  zone: { x: 0, z: 0, r: 3 }, dragY: 1,
  cam: { pos: [0, 4.0, 7.4], target: [0, .5, 0] },
  steps: [
    ['A', 'ضعي العربة الزرقاء (١ كجم) في بداية المسار', 'العربة الزرقاء'],
    ['B', 'ضعي العربة الحمراء (١ كجم) في منتصف المسار', 'العربة الحمراء'],
    ['push', 'ادفعي العربة الزرقاء نحو الحمراء', 'ادفعي'],
    ['velcro', 'ألصقي الشريط اللاصق بين العربتين وأعيدي', 'الشريط اللاصق'],
    ['mass', 'ضعي ثقلاً (١ كجم) فوق الحمراء وأعيدي بلا لاصق', 'ثقل ١ كجم'],
  ],
  science: 'في كل تصادم بقي الزخم الكلي (الكتلة × السرعة) قبل التصادم مساوياً له بعده؛ هذا قانون حفظ الزخم. في التصادم المرن انتقل زخم الزرقاء إلى الحمراء، وفي التصادم اللاصق تحركتا معاً بنصف السرعة، ومع الكتلة الأكبر ارتدّت الزرقاء.',
  quiz: [
    ['عربة كتلتها ٢ كجم تتحرك بسرعة ٣ م/ث، ما زخمها؟', ['٦ كجم·م/ث', '٥ كجم·م/ث', '١٫٥ كجم·م/ث'], 0, 'خ = ك × ع = ٢ × ٣.'],
    ['في التصادم اللاصق بين عربتين متساويتين، سرعتهما بعد التصادم…', ['نصف سرعة العربة المتحركة', 'ضعفها', 'صفر'], 0, 'الزخم نفسه يتوزع على كتلة مضاعفة.'],
    ['ماذا يبقى ثابتاً في أي تصادم بلا قوى خارجية؟', ['الزخم الكلي', 'سرعة كل عربة', 'كتلة كل عربة فقط'], 0, 'قانون حفظ الزخم.'],
  ],
  build(L) {
    const { KIT, M, std, metal, phy, v3, e3, Lc, THREE } = L, st = L.state;
    const rail = M(new THREE.BoxGeometry(7.4, .08, .8), metal('#cbd5e1', { roughness: .35 })); rail.position.set(0, .04, 0); L.add(rail);
    [-.42, .42].forEach(z => { const s = M(new THREE.BoxGeometry(7.4, .14, .05), metal('#94a3b8')); s.position.set(0, .1, z); L.add(s); });
    [-3.75, 3.75].forEach(x => { const e = M(new THREE.BoxGeometry(.12, .35, .9), phy('#475569')); e.position.set(x, .2, 0); L.add(e); });
    const rl = KIT.ruler(7, 2); rl.position.set(0, .08, .62); L.add(rl);
    const cart = (c, t) => { const g = KIT.cart(c, { l: .8, w: .5 }); const p = L.plate(t, .5, .16, '#fff', c, 256); p.position.set(0, .2, .255); g.add(p); const bm = M(new THREE.CylinderGeometry(.08, .08, .06, 20), phy('#111')); bm.rotation.z = Math.PI / 2; bm.position.set(.43, .2, 0); g.add(bm); const bm2 = bm.clone(); bm2.position.x = -.43; g.add(bm2); return g; };
    L.addTool('A', cart('#2563eb', '١ كجم'), [-2.6, 0, 1.75], .3);
    L.addTool('B', cart('#dc2626', '١ كجم'), [2.6, 0, 1.75], -.3);
    const vel = new THREE.Group(); const strip = M(new THREE.BoxGeometry(.5, .04, .15), std('#111827', { roughness: 1 })); strip.position.y = .02; vel.add(strip); L.addTool('velcro', vel, [-1.2, 0, 1.9]);
    L.addTool('mass', KIT.mass(2, '#64748b'), [1.2, 0, 1.9]);
    st.arA = L.tag('', [0, 1, 0], { size: .3, w: 300 }); st.arB = L.tag('', [0, 1, 0], { size: .3, w: 300 }); st.arA.visible = st.arB.visible = false;
    st.mB = 1;
  },
  act: {
    async A(L, g) { L.SND.pick(); await L.tw(g, L.v3(-3.1, .6, 0), L.e3(0, 0, 0), .7); await L.tw(g, L.v3(-3.1, .08, 0), null, .3); L.SND.place(); L.say('العربة الزرقاء: الكتلة ١ كجم.', 'ok'); },
    async B(L, g) { L.SND.pick(); await L.tw(g, L.v3(.2, .6, 0), L.e3(0, 0, 0), .7); await L.tw(g, L.v3(.2, .08, 0), null, .3); L.SND.place(); L.say('العربة الحمراء ساكنة في المنتصف: زخمها صفر.', 'ok'); },
    async push(L) { await collide(L, 'مرن', 1, false); L.say('توقفت الزرقاء وانطلقت الحمراء بالسرعة نفسها: انتقل الزخم كاملاً.', 'ok'); },
    async velcro(L, g) {
      await back(L); L.SND.pick(); const A = L.tools.A; await L.tw(g, L.v3(A.position.x + .45, .6, 0), L.e3(0, 0, Math.PI / 2), .6); A.attach(g); await L.tw(g, L.v3(.43, .2, 0), null, .25); L.SND.snap();
      await collide(L, 'لاصق', 1, true); L.say('التصقت العربتان وتحركتا معاً بنصف السرعة؛ الزخم الكلي ما زال ٢ كجم·م/ث.', 'ok');
    },
    async mass(L, g) {
      const st = L.state; await back(L); const v = L.tools.velcro; L.root.attach(v); v.visible = false; L.SND.pick();
      const B = L.tools.B; await L.tw(g, L.v3(B.position.x, .9, 0), null, .6); B.attach(g); await L.tw(g, L.v3(0, .33, 0), null, .3); L.SND.clack(); st.mB = 2;
      await collide(L, 'مرن · الحمراء ٢ كجم', 2, false); L.say('مع الكتلة الأكبر ارتدّت الزرقاء للخلف، والزخم الكلي ما زال محفوظاً.', 'ok');
    },
  },
});
async function back(L) { const A = L.tools.A, B = L.tools.B; L.SND.roll(.6); L.state.arA.visible = L.state.arB.visible = false; await Promise.all([L.tw(A, L.v3(-3.1, .08, 0), null, .6), L.tw(B, L.v3(.2, .08, 0), null, .6)]); }
async function collide(L, name, mB, stick) {
  const st = L.state, A = L.tools.A, B = L.tools.B, v = 2, mA = 1, half = .4;
  let vA2, vB2; if (stick) { vA2 = vB2 = mA * v / (mA + mB); } else { vA2 = (mA - mB) / (mA + mB) * v; vB2 = 2 * mA / (mA + mB) * v; }
  const pBefore = mA * v, pAfter = mA * vA2 + mB * vB2, show = (a, b) => { st.arA.visible = st.arB.visible = true; st.arA.position.set(A.position.x, 1.05, 0); st.arB.position.set(B.position.x, 1.05, 0); st.arA.set('ع = ' + L.AR(a.toFixed(2)) + ' م/ث', 'rgba(37,99,235,.92)'); st.arB.set('ع = ' + L.AR(b.toFixed(2)) + ' م/ث', 'rgba(220,38,38,.92)'); };
  L.SND.whoosh(.3); L.SND.roll(1.2);
  const d1 = (B.position.x - half) - (A.position.x + half), t1 = d1 / (v * 2); // ٢ وحدة = ١ متر
  const xA = A.position.x; await L.twv(0, t1, t1, t => { A.position.x = xA + t * v * 2; spin(A, t * v); show(v, 0); L.gauge([['الزخم قبل', L.AR(pBefore.toFixed(1)) + ' كجم·م/ث'], ['الزمن', L.AR(t.toFixed(2)) + ' ث']]); }, 'lin');
  L.SND.clack(); const xa = A.position.x, xb = B.position.x, T = 1.6;
  await L.twv(0, T, T, t => { A.position.x = Math.max(-3.2, xa + t * vA2 * 2); B.position.x = Math.min(3.25, xb + t * vB2 * 2); spin(A, t * vA2); spin(B, t * vB2); show(vA2, vB2); L.gauge([['الزخم قبل', L.AR(pBefore.toFixed(1)) + ' كجم·م/ث'], ['الزخم بعد', L.AR(pAfter.toFixed(1)) + ' كجم·م/ث']]); }, 'lin');
  if (B.position.x >= 3.2) L.SND.thud();
  L.result('تصادم ' + name, 'قبل ' + L.AR(pBefore.toFixed(1)) + ' = بعد ' + L.AR(pAfter.toFixed(1)));
}
function spin(g, d) { g.userData.wheels.forEach(w => w.rotation.y = -d * 20); }
