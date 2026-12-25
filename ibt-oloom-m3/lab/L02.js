/* تجربة: بناء نماذج الروابط — رابطة تساهمية (الماء) ورابطة أيونية (كلوريد الصوديوم) */
LAB.run({
  lesson: 'L02', title: 'مختبر ارتباط العناصر', unit: 'البناء الذري والروابط الكيميائية', color: '#a855f7',
  poster: 'أنواع الروابط', posterLines: ['تساهمية: مشاركة الإلكترونات', 'أيونية: انتقال الإلكترونات', 'H₂O  ·  NaCl'],
  zone: { x: 0, z: 0, r: 2.6 }, dragY: 1.6,
  steps: [
    ['O', 'ضعي ذرة الأكسجين (الحمراء) في منتصف اللوحة', 'ذرة الأكسجين O'],
    ['H', 'صِلي ذرة هيدروجين بالأكسجين', 'ذرة هيدروجين H'],
    ['H2', 'صِلي ذرة الهيدروجين الثانية', 'هيدروجين ثانية'],
    ['Cl', 'ضعي ذرة الكلور (الخضراء) على الجهة الأخرى', 'ذرة الكلور Cl'],
    ['Na', 'قرّبي ذرة الصوديوم من الكلور وراقبي الإلكترون', 'ذرة الصوديوم Na'],
  ],
  science: 'في جزيء الماء تتشارك ذرة الأكسجين مع كل ذرة هيدروجين بزوج من الإلكترونات فتتكون رابطتان تساهميتان. أما في كلوريد الصوديوم فينتقل إلكترون من الصوديوم إلى الكلور، فيصبح الصوديوم أيوناً موجباً Na⁺ والكلور أيوناً سالباً Cl⁻ ويتجاذبان برابطة أيونية.',
  quiz: [
    ['ماذا يحدث للإلكترونات في الرابطة التساهمية؟', ['تتشاركها الذرتان', 'تنتقل من ذرة لأخرى', 'تختفي'], 0, 'المشاركة في زوج إلكترونات هي أساس الرابطة التساهمية.'],
    ['بعد انتقال الإلكترون يصبح الصوديوم…', ['أيوناً موجباً Na⁺', 'أيوناً سالباً Na⁻', 'ذرة متعادلة'], 0, 'فقد إلكتروناً سالباً فأصبحت شحنته موجبة.'],
    ['كم رابطة تساهمية في جزيء الماء H₂O؟', ['اثنتان', 'واحدة', 'ثلاث'], 0, 'الأكسجين يرتبط بكل ذرة هيدروجين برابطة.'],
  ],
  build(L) {
    const { KIT, M, std, metal, phy, v3, e3, Lc, THREE } = L, st = L.state;
    const board = M(new THREE.BoxGeometry(6.4, .08, 2.8), phy('#fbfaff', { roughness: .4 })); board.position.y = .04; L.add(board);
    [['تساهمية', -1.6, '#7c3aed'], ['أيونية', 1.6, '#16a34a']].forEach(([t, x, c]) => { const p = L.plate('رابطة ' + t, 1.6, .38, '#ffffff', c, 384); p.rotation.x = -Math.PI / 2; p.position.set(x, .085, 1.1); L.add(p); });
    const div = M(new THREE.BoxGeometry(.04, .03, 2.6), std('#c4b5fd')); div.position.y = .09; L.add(div);
    const atom = (r, c, sym) => { const g = new THREE.Group(); const s = M(new THREE.SphereGeometry(r, 48, 32), phy(c, { roughness: .18 })); g.add(s); g.userData.r = r; g.userData.s = s; const tg = L.tag(sym, [0, r + .28, 0], { size: .3, w: 200 }); L.root.remove(tg); g.add(tg); g.userData.tag = tg; return g; };
    L.addTool('O', atom(.42, '#ef4444', 'O'), [-2.9, .42, -.9]);
    L.addTool('H', atom(.26, '#f8fafc', 'H'), [-2.9, .26, .2]);
    L.addTool('H2', atom(.26, '#f8fafc', 'H'), [-2.2, .26, 1.0]);
    L.addTool('Cl', atom(.46, '#22c55e', 'Cl'), [2.95, .46, -.8]);
    L.addTool('Na', atom(.5, '#a78bfa', 'Na'), [2.9, .5, .55]);
    // أغلفة الإلكترونات للصوديوم والكلور
    const eG = new THREE.SphereGeometry(.05, 12, 10), eM = new THREE.MeshStandardMaterial({ color: Lc('#38bdf8'), emissive: Lc('#38bdf8'), emissiveIntensity: 1.4, toneMapped: false });
    const shell = (g, n, R) => { const ring = M(new THREE.TorusGeometry(R, .008, 8, 90), std('#93c5fd', { transparent: true, opacity: .7 }), false); ring.rotation.x = Math.PI / 2; g.add(ring); const es = []; for (let i = 0; i < n; i++) { const e = new THREE.Mesh(eG, eM); g.add(e); es.push(e); } return { ring, es, R, a: 0 }; };
    st.naS = shell(L.tools.Na, 1, .78); st.clS = shell(L.tools.Cl, 7, .74);
    st.pairs = [];
    L.on((dt, T) => {
      for (const S of [st.naS, st.clS]) { if (!S) continue; S.a += dt * .8; S.es.forEach((e, i) => { if (e.userData.fly) return; const n = S.es.length, a = S.a + i * 6.283 / Math.max(n, 1); e.position.set(Math.cos(a) * S.R, 0, Math.sin(a) * S.R); }); }
      st.pairs.forEach(p => { const k = (Math.sin(T * 3 + p.ph) + 1) / 2; p.e.forEach((e, j) => { e.position.lerpVectors(p.a, p.b, .25 + k * .5); e.position.y += (j ? .07 : -.07); }); });
    });
  },
  act: {
    async O(L, g) { L.SND.pick(); await L.tw(g, L.v3(-1.6, .9, -.15), null, .7); await L.tw(g, L.v3(-1.6, .5, -.15), null, .3); L.SND.place(); L.say('الأكسجين له ٦ إلكترونات تكافؤ، ويحتاج إلكترونين ليستقر.', 'ok'); },
    async H(L, g) { await bond(L, g, -150); L.say('رابطة تساهمية! الأكسجين والهيدروجين يتشاركان زوجاً من الإلكترونات.', 'ok'); },
    async H2(L, g) { await bond(L, g, -30); L.state.w = L.tag('H₂O  جزيء الماء', [-1.6, 1.45, -.15], { size: .38, bg: 'rgba(124,58,237,.92)' }); L.SND.ding(); L.say('تكوّن جزيء الماء H₂O بشكل منحنٍ (زاوية ١٠٤٫٥°) ويحوي رابطتين تساهميتين.', 'ok'); },
    async Cl(L, g) { L.SND.pick(); await L.tw(g, L.v3(2.3, 1, -.15), null, .7); await L.tw(g, L.v3(2.3, .55, -.15), null, .3); L.SND.place(); L.say('الكلور له ٧ إلكترونات في غلافه الخارجي ويحتاج إلكتروناً واحداً.', 'ok'); },
    async Na(L, g) {
      const st = L.state, cl = L.tools.Cl; L.SND.pick(); await L.tw(g, L.v3(.95, 1, -.15), null, .7); await L.tw(g, L.v3(.95, .6, -.15), null, .3); L.SND.place(); await L.wait(400);
      const e = st.naS.es[0]; e.userData.fly = 1; const from = e.getWorldPosition(new L.THREE.Vector3()); L.root.attach(e); L.SND.whoosh(.5);
      const to = L.v3(cl.position.x - .74, cl.position.y, cl.position.z); await L.twv(0, 1, .9, k => { e.position.lerpVectors(from, to, k); e.position.y += Math.sin(k * Math.PI) * .5; });
      cl.attach(e); e.userData.fly = 0; st.clS.es.push(e); st.naS.ring.visible = false; st.naS.es = []; L.SND.zap();
      g.userData.tag.set('Na⁺', 'rgba(124,58,237,.95)'); cl.userData.tag.set('Cl⁻', 'rgba(22,163,74,.95)'); await L.tw(g.userData.s, null, null, .01); g.userData.s.scale.setScalar(.8); cl.userData.s.scale.setScalar(1.15);
      await L.wait(500); await L.tw(g, L.v3(cl.position.x - .95, .6, -.15), null, .5); L.SND.clack();
      L.tag('NaCl  كلوريد الصوديوم', [1.85, 1.55, -.15], { size: .38, bg: 'rgba(22,163,74,.92)' });
      L.say('انتقل إلكترون من الصوديوم إلى الكلور: Na⁺ موجب و Cl⁻ سالب فتجاذبا برابطة أيونية!', 'ok');
    },
  },
});
async function bond(L, g, deg) {
  const O = L.tools.O, a = deg * Math.PI / 180, d = .62, st = L.state, THREE = L.THREE; L.SND.pick();
  const p = L.v3(O.position.x + Math.cos(a) * d, O.position.y, O.position.z - Math.sin(a) * d);
  await L.tw(g, L.v3(p.x, p.y + .6, p.z), null, .7); await L.tw(g, p, null, .3); L.SND.clack();
  const stick = L.M(new THREE.CylinderGeometry(.06, .06, d, 16), L.phy('#e5e7eb'), true); stick.position.lerpVectors(O.position, p, .5); stick.lookAt(p); stick.rotateX(Math.PI / 2); L.add(stick);
  const em = new THREE.MeshStandardMaterial({ color: L.Lc('#38bdf8'), emissive: L.Lc('#38bdf8'), emissiveIntensity: 1.4, toneMapped: false });
  const e = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 10), em); L.add(m); return m; });
  st.pairs.push({ a: O.position.clone().setY(O.position.y + .12), b: p.clone().setY(p.y + .12), e, ph: Math.random() * 6 });
}
