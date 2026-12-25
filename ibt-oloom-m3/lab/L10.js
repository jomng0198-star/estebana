/* تجربة: الدائرة الكهربائية البسيطة وقانون أوم */
LAB.run({
  lesson: 'L10', title: 'مختبر الدائرة الكهربائية', unit: 'التيار الكهربائي', color: '#eab308',
  poster: 'قانون أوم', posterLines: ['التيار = الجهد ÷ المقاومة', 'ت = جـ ÷ م', 'الأمبير · الفولت · الأوم'],
  zone: { x: 0, z: 0, r: 2.2 }, dragY: 1.2,
  cam: { pos: [0, 5.2, 7.0], target: [0, .35, -.1] },
  steps: [
    ['bat', 'ضعي البطارية في الحامل', 'البطارية'],
    ['bulb', 'ثبّتي المصباح على اللوحة', 'المصباح'],
    ['wires', 'صِلي الأسلاك لتكتمل الدائرة', 'الأسلاك'],
    ['sw', 'أغلقي المفتاح وراقبي المصباح والأميتر', 'المفتاح'],
    ['bat2', 'أضيفي بطارية ثانية وقارني', 'بطارية ثانية'],
  ],
  science: 'التيار الكهربائي هو تدفق الشحنات في مسار مغلق. عند زيادة الجهد (عدد البطاريات) يزداد التيار ويزداد توهج المصباح، وعند زيادة المقاومة يقل التيار: التيار = الجهد ÷ المقاومة (قانون أوم).',
  quiz: [
    ['متى يمر التيار الكهربائي في الدائرة؟', ['عندما تكون الدائرة مغلقة', 'عندما يكون المفتاح مفتوحاً', 'عند فصل سلك واحد'], 0, 'يحتاج التيار إلى مسار مغلق ليتدفق.'],
    ['بطاريتان (٣ فولت) ومقاومة ١٠ أوم، كم التيار؟', ['٠٫٣ أمبير', '٣٠ أمبير', '٠٫٠٣ أمبير'], 0, 'ت = جـ ÷ م = ٣ ÷ ١٠ = ٠٫٣ أمبير.'],
    ['بأي جهاز نقيس شدة التيار؟', ['الأميتر', 'الفولتميتر', 'البوصلة'], 0, 'الأميتر يُوصل على التوالي ويقيس التيار بالأمبير.'],
  ],
  build(L) {
    const { KIT, M, std, metal, phy, v3, e3, Lc, THREE } = L, st = L.state;
    st.n = 1; st.R = 5; st.closed = false; st.ready = false;
    const board = M(new THREE.BoxGeometry(4.8, .1, 2.9), std('#b88a5a', { roughness: .75 })); board.position.y = .05; L.add(board);
    const grain = L.plate('لوحة الدائرة', 1.3, .3, '#8a5a2b', '#ffe9c7', 256); grain.rotation.x = -Math.PI / 2; grain.position.set(0, .102, 1.25); L.add(grain);
    // حامل البطاريات
    const hold = M(new THREE.BoxGeometry(2.6, .1, .55), phy('#2f2f3a', { roughness: .4 })); hold.position.set(-1.0, .15, .75); L.add(hold);
    [-2.25, .25].forEach(x => { const c = M(new THREE.BoxGeometry(.06, .35, .4), metal('#d4a017')); c.position.set(x, .3, .75); L.add(c); });
    const strip = M(new THREE.BoxGeometry(1.1, .04, .12), metal('#d18a2c', { roughness: .3 })); strip.position.set(-.38, .24, .75); L.add(strip); st.strip = strip;
    // الأدوات
    L.addTool('bat', KIT.battery(), [-3.0, 0, 1.75], .3);
    L.addTool('bat2', KIT.battery(), [-3.1, 0, .95], .2);
    L.addTool('bulb', KIT.bulb(), [3.0, 0, 1.55], 0);
    const sw = L.addTool('sw', KIT.knife(), [-1.25, .1, -.65], 0, { drag: false });
    const am = KIT.meter({ name: 'أميتر', text: '0.00 A' }); am.position.set(1.65, .1, .85); am.rotation.y = -.25; L.add(am); st.am = am;
    const wt = new THREE.Group(); [0, 1, 2].forEach(i => { const c = L.wire([[-.25 + i * .1, .03, -.2], [-.1 + i * .12, .25, 0], [.1 + i * .1, .03, .2]], ['#e5392b', '#222', '#2563eb'][i], .03); L.root.remove(c); wt.add(c); });
    L.addTool('wires', wt, [3.1, 0, .35]);
    // مسارات الأسلاك
    const P = {
      w1: [[.3, .28, .75], [.7, .2, 1.05], [1.45, .25, 1.0]],
      w2: [[1.8, .25, .95], [2.15, .16, .3], [1.46, .25, -.42]],
      w3: [[1.0, .25, -.42], [.1, .16, -.5], [-.8, .2, -.65]],
      w4: [[-1.68, .2, -.65], [-2.45, .16, 0], [-2.3, .3, .75]],
    };
    st.P = P; st.wires = [];
    // إلكترونات
    const path = new THREE.CatmullRomCurve3([[-2.3, .34, .75], [-2.45, .2, 0], [-1.68, .24, -.65], [-.8, .24, -.65], [.1, .2, -.5], [1.0, .29, -.42], [1.46, .29, -.42], [2.15, .2, .3], [1.8, .29, .95], [1.45, .29, 1.0], [.7, .24, 1.05], [.3, .32, .75]].map(p => v3(...p)));
    const eg = new THREE.SphereGeometry(.035, 12, 8), em = new THREE.MeshStandardMaterial({ color: Lc('#38bdf8'), emissive: Lc('#38bdf8'), emissiveIntensity: 1.6, toneMapped: false });
    const es = []; for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(eg, em); m.visible = false; L.add(m); es.push({ m, u: i / 46 }); }
    st.lbl = L.tag('−  إلكترونات', [-2.6, .75, .2], { size: .32, bg: 'rgba(14,116,144,.9)' }); st.lbl.visible = false;
    st.I = () => st.closed && st.ready ? 1.5 * st.n / st.R : 0;
    st.apply = (log) => {
      const I = st.I(), b = L.tools.bulb; b.userData.on(Math.min(1.4, I / .3 * .55));
      am.userData.set(I.toFixed(2) + ' A'); L.SND.hum(I ? .4 + I : 0); st.lbl.visible = I > 0;
      L.gauge([['الجهد', L.AR((1.5 * st.n).toFixed(1)) + ' فولت'], ['المقاومة', L.AR(st.R) + ' أوم'], ['التيار', L.AR(I.toFixed(2)) + ' أمبير']]);
      if (log) L.result(L.AR((1.5 * st.n).toFixed(1)) + ' ف ÷ ' + L.AR(st.R) + ' أوم', L.AR(I.toFixed(2)) + ' أ');
    };
    L.on(dt => { const I = st.I(); es.forEach(e => { e.m.visible = I > 0; if (I) { e.u = (e.u + dt * I * .25) % 1; e.m.position.copy(path.getPointAt(e.u)); } }); });
    L.gauge([['الجهد', '—'], ['التيار', '—']]);
  },
  act: {
    async bat(L, g) { L.SND.pick(); await L.tw(g, L.v3(-1.5, .9, .75), L.e3(0, 0, 0), .7); await L.tw(g, L.v3(-1.5, .2, .75), null, .35); L.SND.clack(); L.say('البطارية مصدر الجهد الكهربائي: ١٫٥ فولت.', 'ok'); },
    async bulb(L, g) { L.SND.pick(); await L.tw(g, L.v3(1.22, 1, -.42), L.e3(0, 0, 0), .8); await L.tw(g, L.v3(1.22, .1, -.42), null, .35); L.SND.place(); L.say('المصباح هو المقاومة في دائرتنا؛ يحوّل الطاقة الكهربائية إلى ضوء وحرارة.', 'ok'); },
    async wires(L, g) {
      const st = L.state; g.visible = false; L.SND.pick();
      for (const k of ['w1', 'w2', 'w3', 'w4']) {
        const col = k === 'w4' ? '#222' : '#e5392b', m = L.wire(st.P[k], col); const n = m.geometry.index.count; m.geometry.setDrawRange(0, 0);
        await L.twv(0, n, .45, v => m.geometry.setDrawRange(0, Math.floor(v / 6) * 6)); L.SND.snap(); st.wires.push(m);
      }
      st.ready = true; L.say('اكتملت التوصيلات، لكن المفتاح ما زال مفتوحاً… الدائرة مفتوحة فلا يمر تيار.', 'ok');
    },
    async sw(L, g) { const st = L.state; L.SND.snap(); await g.userData.set(true); st.closed = true; st.apply(true); L.SND.zap(); L.say('أُغلقت الدائرة! تتدفق الإلكترونات فيضيء المصباح ويقرأ الأميتر ٠٫٣٠ أمبير.', 'ok'); },
    async bat2(L, g) { const st = L.state; L.SND.pick(); await L.tw(g, L.v3(-.36, .9, .75), L.e3(0, 0, 0), .7); st.strip.visible = false; await L.tw(g, L.v3(-.36, .2, .75), null, .35); L.SND.clack(); st.n = 2; st.apply(true); L.say('بطاريتان = ٣ فولت. تضاعف التيار إلى ٠٫٦٠ أمبير وازداد توهج المصباح.', 'ok'); },
  },
  controls(L) {
    const st = L.state;
    L.control({ label: 'المفتاح', options: ['مفتوح', 'مغلق'], value: 0, on: async i => { if (!st.ready) return L.say('أكملي خطوات التوصيل أولاً.', 'bad'); L.SND.snap(); await L.tools.sw.userData.set(!!i); st.closed = !!i; st.apply(!!i); } });
    L.control({ label: 'مقاومة المصباح', options: ['٥ أوم', '١٠ أوم'], value: 0, on: i => { st.R = i ? 10 : 5; st.apply(st.closed && st.ready); } });
  },
});
