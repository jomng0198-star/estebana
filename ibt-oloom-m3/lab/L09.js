/* تجربة: القانون الثالث لنيوتن — صاروخ البالون على خيط */
LAB.run({
  lesson: 'L09', title: 'مختبر صاروخ البالون', unit: 'القوة وقوانين نيوتن', color: '#ec4899',
  poster: 'القانون الثالث لنيوتن', posterLines: ['لكل فعل رد فعل', 'مساوٍ له في المقدار', 'ومعاكس له في الاتجاه'],
  zone: { x: 0, z: 0, r: 3.4 }, dragY: 1.6,
  cam: { pos: [0, 3.9, 7.6], target: [0, 1.3, 0] },
  steps: [
    ['string', 'شدّي الخيط بين الحاملين', 'الخيط'],
    ['straw', 'مرّري الشفّاطة في الخيط', 'الشفّاطة'],
    ['blow', 'انفخي البالون وأمسكي فوهته', 'انفخي البالون'],
    ['tape', 'ألصقي البالون بالشفّاطة', 'الشريط اللاصق'],
    ['go', 'أفلتي فوهة البالون!', 'أفلتي!'],
  ],
  science: 'دفع البالونُ الهواءَ إلى الخلف (الفعل)، فدفع الهواءُ البالونَ إلى الأمام بقوة مساوية في المقدار ومعاكسة في الاتجاه (رد الفعل). القوتان تؤثران في جسمين مختلفين لذلك لا تلغي إحداهما الأخرى — وهكذا تنطلق الصواريخ.',
  quiz: [
    ['ما رد فعل اندفاع الهواء من البالون إلى الخلف؟', ['اندفاع البالون إلى الأمام', 'سقوط البالون', 'توقف الهواء'], 0, 'قوتا الفعل ورد الفعل متعاكستان في الاتجاه.'],
    ['قوتا الفعل ورد الفعل…', ['متساويتان مقداراً ومتعاكستان اتجاهاً', 'مختلفتان مقداراً', 'في الاتجاه نفسه'], 0, 'هذا نص القانون الثالث لنيوتن.'],
    ['لماذا لا تلغي قوتا الفعل ورد الفعل إحداهما الأخرى؟', ['لأنهما تؤثران في جسمين مختلفين', 'لأن إحداهما أكبر', 'لأنهما في الاتجاه نفسه'], 0, 'الهواء جسم والبالون جسم آخر.'],
  ],
  build(L) {
    const { KIT, M, std, metal, phy, v3, e3, Lc, THREE } = L, st = L.state;
    st.Y = 1.7; st.xa = -3.2; st.xb = 3.2;
    [st.xa, st.xb].forEach(x => { const b = M(new THREE.CylinderGeometry(.3, .34, .08, 32), phy('#334155')); b.position.set(x, .04, 0); L.add(b); const p = M(new THREE.CylinderGeometry(.04, .04, st.Y + .1, 16), metal()); p.position.set(x, (st.Y + .1) / 2, 0); L.add(p); const k = M(new THREE.SphereGeometry(.07, 16, 12), phy('#ec4899')); k.position.set(x, st.Y, 0); L.add(k); });
    const sg = new THREE.Group(); const coil = M(new THREE.TorusGeometry(.13, .05, 12, 32), std('#fef3c7', { roughness: .9 })); coil.rotation.x = Math.PI / 2; coil.position.y = .05; sg.add(coil); L.addTool('string', sg, [-1.6, 0, 1.8]);
    const line = M(new THREE.CylinderGeometry(.008, .008, st.xb - st.xa, 6), std('#fef3c7'), false); line.rotation.z = Math.PI / 2; line.position.set(0, st.Y, 0); line.visible = false; L.add(line); st.line = line;
    const straw = new THREE.Group(); const sm = M(new THREE.CylinderGeometry(.05, .05, .7, 20, 1, true), phy('#22d3ee', { side: THREE.DoubleSide })); sm.rotation.z = Math.PI / 2; straw.add(sm); L.addTool('straw', straw, [-.2, .05, 1.9]);
    // البالون
    const b = new THREE.Group(), bm = phy('#ec4899', { roughness: .3, clearcoat: .8 });
    const body = M(new THREE.SphereGeometry(.3, 40, 28), bm); body.scale.set(1.25, .8, .8); b.add(body);
    const nz = M(new THREE.CylinderGeometry(.05, .08, .16, 16), bm); nz.rotation.z = Math.PI / 2; nz.position.x = -.42; b.add(nz); b.userData.body = body; b.userData.nz = nz;
    b.scale.setScalar(.35); L.addTool('blow', b, [1.2, .15, 1.8]); st.bal = b;
    const tp = new THREE.Group(); const roll = M(new THREE.TorusGeometry(.12, .05, 12, 30), phy('#e5e7eb', { roughness: .5 })); roll.rotation.x = Math.PI / 2; roll.position.y = .05; tp.add(roll); L.addTool('tape', tp, [2.6, 0, 1.6]);
    st.tags = [L.tag('', [0, 0, 0], { size: .3, w: 360, bg: 'rgba(219,39,119,.92)' }), L.tag('', [0, 0, 0], { size: .3, w: 360, bg: 'rgba(37,99,235,.92)' })]; st.tags.forEach(t => t.visible = false);
    st.size = 1;
  },
  act: {
    async string(L, g) { const st = L.state; L.SND.pick(); await L.tw(g, L.v3(st.xa, st.Y, 0), null, .6); L.SND.snap(); st.line.visible = true; st.line.scale.y = .01; await L.twv(.01, 1, .7, v => { st.line.scale.y = v; st.line.position.x = st.xa + (st.xb - st.xa) * v / 2; }); g.visible = false; L.SND.snap(); L.say('الخيط مشدود أفقياً بين الحاملين.', 'ok'); },
    async straw(L, g) { const st = L.state; L.SND.pick(); await L.tw(g, L.v3(st.xa + .6, st.Y + .4, 0), L.e3(0, 0, 0), .7); await L.tw(g, L.v3(st.xa + .6, st.Y, 0), null, .3); L.SND.tick(); L.say('الشفّاطة تنزلق على الخيط بسهولة.', 'ok'); },
    async blow(L, g) { const st = L.state; L.SND.pick(); await L.tw(g, L.v3(-1.2, 1.1, .9), null, .6); for (let i = 0; i < 3; i++) { L.SND.whoosh(.55); await L.twv(.35 + i * .22, .57 + i * .22, .55, s => g.scale.setScalar(s)); await L.wait(150); } L.say('البالون منتفخ والهواء داخله مضغوط.', 'ok'); },
    async tape(L, g) { const st = L.state, b = st.bal; L.SND.pick(); await L.tw(b, L.v3(st.xa + .65, st.Y - .25, 0), L.e3(0, 0, 0), .7); await L.tw(g, L.v3(st.xa + .65, st.Y + .1, 0), null, .5); L.SND.snap(); g.visible = false; L.tools.straw.attach(b); L.say('البالون مثبّت بالشفّاطة وفوهته للخلف.', 'ok'); },
    async go(L) {
      const st = L.state, s = L.tools.straw, b = st.bal, x0 = s.position.x, D = st.xb - .5 - x0, T = 1.6; L.SND.whoosh(T); L.SND.noise(T, { vol: .18, type: 'bandpass', f: 900, q: .7, shape: .6 });
      st.tags[0].visible = st.tags[1].visible = true;
      await L.twv(0, 1, T, k => {
        const p = 1 - (1 - k) * (1 - k); s.position.x = x0 + D * p; b.scale.setScalar(1.01 - .55 * k);
        const nx = s.position.x - .5; for (let i = 0; i < 3; i++) L.emit({ x: nx, y: st.Y - .25 + (Math.random() - .5) * .05, z: (Math.random() - .5) * .05, vx: -2.5 - Math.random() * 1.5, vy: (Math.random() - .5) * .4, vz: (Math.random() - .5) * .4, k: 2, s: .35, c: '#f9a8d4', life: .5 });
        st.tags[0].position.set(Math.max(nx - .6, -2.2), st.Y + .35, 0); st.tags[0].set('← الفعل: الهواء للخلف');
        st.tags[1].position.set(Math.min(s.position.x + .6, 2.2), st.Y + .65, 0); st.tags[1].set('رد الفعل: البالون للأمام →');
        L.gauge([['السرعة', L.AR((D / T * 2 * (1 - k) / 2).toFixed(2)) + ' م/ث']]);
      }, 'lin');
      L.SND.thud(); L.result('المسافة', L.AR((D / 2).toFixed(1)) + ' م'); L.result('زمن الرحلة', L.AR(T.toFixed(1)) + ' ث');
      L.say('انطلق البالون! الهواء اندفع للخلف فاندفع البالون للأمام: لكل فعل رد فعل.', 'ok');
    },
  },
});
