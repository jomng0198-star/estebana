/* تجربة: أثر درجة الحرارة ومساحة السطح في سرعة التفاعل — الأقراص الفوّارة */
LAB.run({
  lesson: 'L04', title: 'مختبر سرعة التفاعل', unit: 'التفاعلات الكيميائية', color: '#ef4444',
  poster: 'سرعة التفاعل', posterLines: ['ترتفع بزيادة درجة الحرارة', 'وبزيادة مساحة السطح', 'وبزيادة التركيز والمحفّز'],
  zone: { x: 0, z: 0, r: 2.4 },
  steps: [
    ['goggles', 'البسي النظارة الواقية', 'النظارة الواقية'],
    ['hot', 'اسكبي الماء الساخن في الكأس الأولى', 'إبريق الماء الساخن'],
    ['cold', 'اسكبي الماء البارد في الكأس الثانية', 'دورق الماء البارد'],
    ['tabs', 'أسقطي قرصاً فوّاراً في كل كأس في اللحظة نفسها', 'الأقراص الفوّارة'],
    ['powder', 'أضيفي قرصاً مطحوناً إلى ماء بارد جديد وقارني', 'القرص المطحون'],
  ],
  science: 'ذاب القرص في الماء الساخن أسرع بكثير؛ لأن الجسيمات تتحرك أسرع فتزداد التصادمات وطاقتها. وذاب المسحوق أسرع من القرص الكامل في الماء البارد نفسه لأن مساحة السطح المعرّضة للتفاعل أكبر.',
  quiz: [
    ['لماذا يكون التفاعل أسرع في الماء الساخن؟', ['تزداد سرعة الجسيمات وتصادماتها', 'لأن الماء الساخن أثقل', 'لأن القرص يصبح أكبر'], 0, 'الحرارة تزيد الطاقة الحركية فتكثر التصادمات الفعّالة.'],
    ['طحن القرص يسرّع التفاعل لأنه…', ['يزيد مساحة السطح', 'يرفع درجة الحرارة', 'يقلل التركيز'], 0, 'مساحة سطح أكبر = جسيمات أكثر معرّضة للتصادم.'],
    ['أي مما يلي يبطئ التفاعل؟', ['تبريد المواد', 'إضافة محفّز', 'زيادة التركيز'], 0, 'خفض درجة الحرارة يقلل سرعة الجسيمات.'],
  ],
  build(L) {
    const { KIT, M, std, metal, phy, v3, e3, Lc, THREE } = L, st = L.state;
    const mk = (x, lab, c) => { const b = KIT.beaker({ c: '#b0d8ff', lv: .02, label: lab, lc: c }); b.position.set(x, 0, 0); L.add(b); return b; };
    st.A = mk(-1.25, 'ساخن', '#dc2626'); st.B = mk(0, 'بارد', '#2563eb'); st.C = mk(1.25, 'بارد', '#2563eb');
    const thermo = (b) => { const g = new THREE.Group(); const t = M(new THREE.CylinderGeometry(.03, .03, 1.5, 12), L.glass({ opacity: .5 }), false); t.position.y = .75; g.add(t); const bulb = M(new THREE.SphereGeometry(.05, 16, 12), phy('#e11d48')); g.add(bulb); const col = M(new THREE.CylinderGeometry(.014, .014, 1, 8), phy('#e11d48'), false); col.position.y = .5; col.scale.y = .2; g.add(col); g.position.set(b.position.x + .24, .1, -.15); g.rotation.z = -.12; L.add(g); g.userData.col = col; g.visible = false; return g; };
    st.tA = thermo(st.A); st.tB = thermo(st.B); st.tC = thermo(st.C);
    st.setT = (th, c) => { const s = .05 + c / 100 * .95; th.userData.col.scale.y = s; th.userData.col.position.y = s / 2; th.visible = true; };
    L.addTool('goggles', KIT.goggles(), [-3.0, .12, 1.5], .3); L.tools.goggles.rotation.x = -1.25;
    // الإبريق
    const k = new THREE.Group(); const body = M(new THREE.LatheGeometry([V(0, 0), V(.42, 0), V(.46, .1), V(.46, .7), V(.36, .9), V(.12, .95), V(0, .95)], 48), metal('#e5e7eb', { roughness: .25 })); k.add(body);
    const sp = M(new THREE.CylinderGeometry(.05, .08, .55, 16), metal('#e5e7eb', { roughness: .25 })); sp.position.set(-.55, .62, 0); sp.rotation.z = .9; k.add(sp);
    const hd = M(new THREE.TorusGeometry(.25, .05, 12, 32, Math.PI), phy('#111827')); hd.position.set(.42, .5, 0); hd.rotation.z = -Math.PI / 2; k.add(hd);
    const kl = L.plate('ماء ساخن', .5, .18, '#fff', '#dc2626', 256); kl.position.set(0, .45, .47); k.add(kl);
    L.addTool('hot', k, [-2.85, 0, -.6], .2);
    L.addTool('cold', KIT.beaker({ c: '#bfe0ff', lv: .75, label: 'ماء بارد', lc: '#2563eb', r: .36, h: .95 }), [2.85, 0, -.55], 0);
    // الأقراص
    const tg = new THREE.Group(); const plateM = M(new THREE.CylinderGeometry(.5, .5, .04, 40), phy('#ffffff')); plateM.position.y = .02; tg.add(plateM);
    st.tabs = [-.2, .2].map(x => { const t = M(new THREE.CylinderGeometry(.13, .13, .05, 32), std('#fff7ed', { roughness: .9 })); t.position.set(x, .07, 0); tg.add(t); return t; });
    L.addTool('tabs', tg, [0, 0, 1.55], 0);
    const pg = new THREE.Group(); const dish = M(new THREE.CylinderGeometry(.35, .28, .1, 32), phy('#fde68a')); dish.position.y = .05; pg.add(dish); const pile = M(new THREE.SphereGeometry(.22, 24, 12, 0, 6.3, 0, 1.4), std('#fff7ed', { roughness: 1 })); pile.scale.y = .4; pile.position.y = .1; pg.add(pile); pg.userData.pile = pile;
    L.addTool('powder', pg, [1.9, 0, 1.45], 0);
    st.clock = 0; st.run = null;
    L.on(dt => {
      if (st.hot) for (let i = 0; i < 2; i++) if (Math.random() < .5) L.emit({ x: -1.25 + (Math.random() - .5) * .5, y: 1.0, z: (Math.random() - .5) * .5, vy: .35 + Math.random() * .2, vx: (Math.random() - .5) * .1, k: 2, s: .55, c: '#ffffff', life: 1.6 });
      if (!st.run) return; st.clock += dt; let live = 0;
      st.run.forEach(r => {
        if (r.done) return; live++; r.left -= dt / r.dur; const s = Math.max(0, r.left);
        r.m.scale.set(.25 + s * .75, s, .25 + s * .75);
        const n = r.rate * dt * (.4 + s); for (let i = 0; i < n; i++) L.emit({ x: r.b.position.x + (Math.random() - .5) * .22, y: .09, z: (Math.random() - .5) * .22, vy: .5, k: 1, hi: r.b.userData.surf, s: .2 + Math.random() * .3, c: '#ffffff', life: 3 });
        if (Math.random() < r.rate / 300) L.SND.bubble();
        if (s <= 0) { r.done = true; r.m.visible = false; L.SND.ding(); const sec = Math.round(st.clock * 8); L.result(r.name, L.AR(sec) + ' ثانية'); r.sec = sec; }
      });
      L.gauge(st.run.map(r => [r.name, r.done ? L.AR(r.sec) + ' ث ✔' : L.AR(Math.round(st.clock * 8)) + ' ث']));
      if (!live) { st.run = null; st.res && st.res(); }
    });
  },
  act: {
    goggles: (L, g) => L.goggles(g),
    async hot(L, g) { const st = L.state; await L.pour(g, st.A.position, { c: '#f1f7ff', n: 50, sec: 1.4, each: f => st.A.userData.level(.02 + f * .6) }); st.hot = true; st.setT(st.tA, 60); L.result('الماء الساخن', L.AR(60) + '°س'); L.say('الماء الساخن ٦٠°س — لاحظي البخار المتصاعد.', 'ok'); },
    async cold(L, g) {
      const st = L.state; g.userData.level(.75);
      await L.pour(g, st.B.position, { c: '#cfe6ff', n: 50, sec: 1.4, amount: .45, each: f => st.B.userData.level(.02 + f * .6) });
      ice(L, st.B); st.setT(st.tB, 10); L.result('الماء البارد', L.AR(10) + '°س'); L.say('الماء البارد ١٠°س مع مكعبات الثلج.', 'ok');
    },
    async tabs(L, g) {
      const st = L.state; L.SND.pick(); await L.tw(g, L.v3(-.62, 1.6, 0), L.e3(0, 0, 0), .7);
      const ms = st.tabs.map((t, i) => { const b = [st.A, st.B][i]; L.root.attach(t); return { t, b }; });
      L.SND.drip(); await Promise.all(ms.map(({ t, b }) => L.tw(t, L.v3(b.position.x, .1, 0), L.e3(.3, 0, .2), .5)));
      L.SND.fizz(2.5, .25); L.home(g);
      await race(L, [{ m: st.tabs[0], b: st.A, dur: 3.2, rate: 260, name: 'قرص في ماء ساخن' }, { m: st.tabs[1], b: st.B, dur: 9.5, rate: 70, name: 'قرص في ماء بارد' }]);
      L.say('ذاب القرص في الماء الساخن أسرع بنحو ثلاث مرات!', 'ok');
    },
    async powder(L, g) {
      const st = L.state, c = L.tools.cold; c.userData.level(.4);
      await L.pour(c, st.C.position, { c: '#cfe6ff', n: 40, sec: 1.1, amount: .9, each: f => st.C.userData.level(.02 + f * .6) }); ice(L, st.C); st.setT(st.tC, 10);
      L.SND.pick(); await L.tw(g, L.v3(st.C.position.x + .2, 1.5, 0), L.e3(0, 0, 1.2), .8); L.SND.sprinkle(.7);
      for (let k = 0; k < 60; k++) L.emit({ x: st.C.position.x + (Math.random() - .5) * .2, y: 1.35, z: (Math.random() - .5) * .2, vy: -.3, s: .25, c: '#fff7ed', lo: .1, g: 6, life: 3 });
      g.userData.pile.visible = false; await L.home(g); L.SND.place();
      const pm = L.M(new L.THREE.CylinderGeometry(.22, .22, .02, 24), L.std('#fff7ed', { roughness: 1 }), false); pm.position.set(st.C.position.x, .06, 0); L.add(pm);
      L.SND.fizz(1.6, .25); await race(L, [{ m: pm, b: st.C, dur: 3.6, rate: 320, name: 'مسحوق في ماء بارد' }]);
      L.say('المسحوق ذاب أسرع من القرص الكامل في الماء البارد نفسه؛ مساحة السطح أكبر.', 'ok');
    },
  },
});
function V(a, b) { return new THREE.Vector2(a, b); }
function race(L, runs) { const st = L.state; st.clock = 0; runs.forEach(r => r.left = 1); return new Promise(res => { st.res = res; st.run = runs; }); }
function ice(L, b) { for (let i = 0; i < 3; i++) { const c = L.M(new L.THREE.BoxGeometry(.16, .14, .16), L.phy('#eaf6ff', { transparent: true, opacity: .7, roughness: .05 }), false); c.position.set(b.position.x + (i - 1) * .16, b.userData.surf - .03, (i % 2 ? .1 : -.08)); c.rotation.set(Math.random(), Math.random(), 0); L.add(c); } L.SND.clink(); }
