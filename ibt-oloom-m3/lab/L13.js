/* تجربة: المغناطيس الكهربائي — مسمار حديد وسلك ملفوف وبطارية ومشابك ورق */
LAB.run({
  lesson: 'L13', title: 'مختبر المغناطيس الكهربائي', unit: 'المغناطيسية', color: '#2563eb',
  poster: 'المغناطيس الكهربائي', posterLines: ['تيار كهربائي في ملف حول حديد', 'يزداد بزيادة عدد اللفات', 'ويزداد بزيادة شدة التيار'],
  zone: { x: 0, z: 0, r: 2.6 }, dragY: 1.4,
  cam: { pos: [0, 4.4, 6.8], target: [0, .7, 0] },
  steps: [
    ['nail', 'ضعي المسمار الحديدي على الحامل', 'المسمار الحديدي'],
    ['coil', 'لفّي السلك حول المسمار (١٠ لفات)', 'السلك النحاسي'],
    ['bat', 'صِلي طرفي السلك بالبطارية', 'البطارية'],
    ['clips', 'أنزلي المسمار فوق مشابك الورق ثم ارفعيه', 'اختبري المشابك'],
    ['more', 'زيدي اللفات إلى ٢٠ لفة وأعيدي الاختبار', 'لفات أكثر'],
    ['off', 'افصلي البطارية وراقبي المشابك', 'افصلي التيار'],
  ],
  science: 'عندما يسري التيار في الملف يتولد حوله مجال مغناطيسي، ويتمغنط المسمار الحديدي فيجذب المشابك. وبزيادة عدد اللفات قوي المغناطيس الكهربائي فرفع مشابك أكثر، وعند فصل التيار زال المغناطيس وسقطت المشابك.',
  quiz: [
    ['كيف نزيد قوة المغناطيس الكهربائي؟', ['بزيادة عدد اللفات أو التيار', 'بإزالة المسمار', 'بقطع التيار'], 0, 'لفات أكثر وتيار أكبر = مجال أقوى.'],
    ['ماذا حدث للمشابك عند فصل البطارية؟', ['سقطت', 'التصقت أكثر', 'تنافرت'], 0, 'يزول المجال بزوال التيار.'],
    ['من أين ينشأ المجال المغناطيسي هنا؟', ['من التيار الكهربائي المار في السلك', 'من المشابك', 'من الحامل الخشبي'], 0, 'كل تيار كهربائي يولّد مجالاً مغناطيسياً.'],
  ],
  build(L) {
    const { KIT, M, std, metal, phy, v3, e3, Lc, THREE } = L, st = L.state;
    // حامل
    const base = M(new THREE.BoxGeometry(1.0, .1, .8), std('#7a5a3a', { roughness: .7 })); base.position.set(-1.2, .05, -.2); L.add(base);
    const post = M(new THREE.CylinderGeometry(.05, .05, 2.1, 12), metal()); post.position.set(-1.45, 1.1, -.2); L.add(post);
    const arm = new THREE.Group(); arm.position.set(-1.45, 1.9, -.2); L.add(arm); st.arm = arm;
    const rod = M(new THREE.CylinderGeometry(.035, .035, 1.25, 12), metal()); rod.rotation.z = Math.PI / 2; rod.position.x = .62; arm.add(rod);
    const clamp = M(new THREE.BoxGeometry(.16, .16, .16), metal('#64748b')); clamp.position.x = 1.25; arm.add(clamp);
    // المسمار
    const nail = new THREE.Group(); const sh = M(new THREE.CylinderGeometry(.06, .06, 1.2, 20), metal('#9ca3af', { roughness: .3 })); sh.position.y = -.6; nail.add(sh);
    const tip = M(new THREE.ConeGeometry(.06, .18, 20), metal('#9ca3af', { roughness: .3 })); tip.rotation.x = Math.PI; tip.position.y = -1.29; nail.add(tip);
    const head = M(new THREE.CylinderGeometry(.14, .14, .04, 24), metal('#9ca3af', { roughness: .3 })); head.position.y = .02; nail.add(head);
    L.addTool('nail', nail, [2.6, .07, 1.5], 0); nail.rotation.z = Math.PI / 2; nail.userData.hr = nail.rotation.clone();
    const spool = new THREE.Group(); const sp = M(new THREE.CylinderGeometry(.22, .22, .3, 32), phy('#b45309', { metalness: .6, roughness: .3 })); sp.position.y = .15; spool.add(sp); [0, .3].forEach(y => { const r = M(new THREE.CylinderGeometry(.3, .3, .03, 32), std('#e5e7eb')); r.position.y = y; spool.add(r); });
    L.addTool('coil', spool, [2.9, 0, .3]);
    const bat = KIT.battery({ text: '٣ فولت', len: 1.0, r: .22 }); L.addTool('bat', bat, [-2.9, 0, 1.6], .2);
    // المشابك
    st.clips = []; const cm = metal('#cbd5e1', { roughness: .25 });
    const clipGeo = (() => { const pts = [[-.06, 0], [.06, 0], [.08, .03], [.06, .06], [-.05, .06], [-.07, .045], [-.05, .03], [.04, .03]].map(([x, z]) => new THREE.Vector3(x, 0, z)); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .008, 6, false); })();
    for (let i = 0; i < 16; i++) { const c = M(clipGeo, cm); c.scale.setScalar(1.6); c.position.set(-.1 + (Math.random() - .5) * .55, .05 + i * .002, .35 + (Math.random() - .5) * .45); c.rotation.y = Math.random() * 6.28; L.add(c); st.clips.push(c); }
    const dish = M(new THREE.CylinderGeometry(.45, .4, .04, 40), phy('#fde68a', { roughness: .4 })); dish.position.set(-.1, .02, .35); L.add(dish); st.dish = dish;
    const jack = M(new THREE.BoxGeometry(.5, .02, .5), metal('#94a3b8')); jack.position.set(-.1, .0, .35); L.add(jack);
    st.turns = 0; st.on = false; st.held = [];
    st.mkLeads = () => { const nl = L.tools.nail; nl.updateMatrixWorld(true); const s1 = v3(0, -.28, .07).applyMatrix4(nl.matrixWorld), s2 = v3(0, 1.83 - (.45 + st.turns * .025) - 1.98, .07).applyMatrix4(nl.matrixWorld);
      (st.leads || []).forEach(m => { L.root.remove(m); m.geometry.dispose(); }); st.leads = [L.wire([s1, [-.6, 1.2, .6], [-.68, .22, .7]], '#b45309', .02), L.wire([s2, [-1.2, .8, .6], [-1.74, .22, .7]], '#b45309', .02)]; if (st.cut) st.leads[0].visible = false; };
    L.on(() => { if (st.live) st.mkLeads(); });
    L.gauge([['عدد اللفات', '٠'], ['التيار', 'مفصول']]);
  },
  act: {
    async nail(L, g) { const st = L.state; L.SND.pick(); await L.tw(g, L.v3(-.2, 2.3, -.2), L.e3(0, 0, 0), .8); await L.tw(g, L.v3(-.2, 1.98, -.2), null, .3); st.arm.attach(g); L.SND.clinkMetal(); L.say('المسمار مثبّت بالحامل، ولا يجذب المشابك وحده.', 'ok'); },
    async coil(L, g) { await wind(L, g, 10); L.say('لففنا ١٠ لفات من السلك النحاسي المعزول حول المسمار.', 'ok'); },
    async bat(L, g) {
      const st = L.state; L.SND.pick(); await L.tw(g, L.v3(-1.2, .3, .7), L.e3(0, 0, 0), .7); await L.tw(g, L.v3(-1.2, .0, .7), null, .3); L.SND.place();
      st.mkLeads();
      st.on = true; L.SND.zap(); L.SND.hum(.4); L.gauge([['عدد اللفات', L.AR(st.turns)], ['التيار', 'يسري ✔']]); L.say('يسري التيار في الملف… المسمار أصبح مغناطيساً كهربائياً!', 'ok');
    },
    async clips(L) { await test(L); },
    async more(L) { const st = L.state; await drop(L); await wind(L, L.tools.coil, 20); await test(L); },
    async off(L) { const st = L.state; L.SND.snap(); st.cut = true; st.leads[0].visible = false; st.on = false; L.SND.hum(0); L.gauge([['عدد اللفات', L.AR(st.turns)], ['التيار', 'مفصول']]); await L.wait(200); await drop(L); L.say('زال المغناطيس بزوال التيار فسقطت المشابك.', 'ok'); },
  },
});
async function wind(L, g, n) {
  const st = L.state, THREE = L.THREE; L.SND.pick(); await L.tw(g, L.v3(.5, 1.4, -.2), null, .6);
  if (st.coil) st.coil.parent.remove(st.coil);
  const pts = [], L0 = 1.0, top = 1.83; for (let i = 0; i <= n * 24; i++) { const a = i / 24 * Math.PI * 2; pts.push(new THREE.Vector3(-.2 + Math.cos(a) * .085, top - L0 * (i / (n * 24)) * (.45 + n * .025), -.2 + Math.sin(a) * .085)); }
  const m = L.M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 24, .022, 8, false), L.phy('#c2410c', { metalness: .6, roughness: .3 })); L.add(m); st.coil = m; const cnt = m.geometry.index.count; m.geometry.setDrawRange(0, 0);
  L.SND.stir(1.6); let last = 0; await L.twv(0, cnt, 1.6, v => { m.geometry.setDrawRange(0, Math.floor(v / 6) * 6); const t = Math.floor(v / cnt * n); if (t > last) { last = t; L.SND.tick(); } g.rotation.y += .3; }, 'lin');
  L.tools.nail.attach(m); await L.home(g); st.turns = n; L.gauge([['عدد اللفات', L.AR(n)], ['التيار', st.on ? 'يسري ✔' : 'مفصول']]);
  if (st.leads) st.mkLeads();
}
async function test(L) {
  const st = L.state, n = st.on ? Math.round(st.turns * .33) : 0, take = st.clips.slice(0, n), rest = st.clips.slice(n), D = st.dish;
  // نقرّب المسمار من المشابك: يميل الحامل والمسمار نحو الطبق ثم يعود
  const nail = L.tools.nail, tipW = () => L.v3(0, -1.38, 0).applyMatrix4(nail.matrixWorld);
  st.live = true; L.SND.pick(); await L.tw(st.arm, L.v3(-1.45, 1.42, .35), null, .9); st.arm.updateMatrixWorld(true); L.SND.clinkMetal();
  const tp = tipW(); take.forEach((c, i) => { c.userData.off = L.v3((Math.random() - .5) * .12, -.04 - i * .04, (Math.random() - .5) * .12); });
  await Promise.all(take.map((c, i) => L.wait(i * 60).then(() => { L.SND.clinkMetal(); return L.tw(c, tp.clone().add(c.userData.off), L.e3(Math.random(), Math.random(), 1.3), .25); })));
  take.forEach(c => nail.attach(c)); st.held = take;
  await L.tw(st.arm, L.v3(-1.45, 1.9, -.2), null, .9); st.live = false; st.mkLeads();
  L.result(L.AR(st.turns) + (st.turns <= 10 ? ' لفات' : ' لفة'), L.AR(n) + ' مشابك'); L.gauge([['عدد اللفات', L.AR(st.turns)], ['المشابك المرفوعة', L.AR(n)]]);
  L.say('رفع المغناطيس الكهربائي ' + L.AR(n) + ' مشابك بـ ' + L.AR(st.turns) + (st.turns <= 10 ? ' لفات.' : ' لفة.'), 'ok');
}
async function drop(L) {
  const st = L.state; for (const c of st.held) { L.root.attach(c); }
  await Promise.all(st.held.map((c, i) => L.tw(c, L.v3(-.1 + (Math.random() - .5) * .55, .05 + i * .003, .35 + (Math.random() - .5) * .45), L.e3(0, Math.random() * 6, 0), .45 + Math.random() * .2)));
  if (st.held.length) { L.SND.clinkMetal(); L.SND.clink(); } st.held = [];
}
