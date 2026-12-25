/* تجربة: دوائر التوالي والتوازي */
LAB.run({
  lesson: 'L11', title: 'مختبر التوالي والتوازي', unit: 'الكهرباء', color: '#f97316',
  poster: 'الدوائر الكهربائية', posterLines: ['التوالي: مسار واحد للتيار', 'التوازي: أكثر من مسار', 'منازلنا موصولة على التوازي'],
  zone: { x: 0, z: 0, r: 2.6 }, dragY: 1.2,
  cam: { pos: [0, 5.2, 6.8], target: [0, .3, -.1] },
  steps: [
    ['series', 'ركّبي المصباحين على التوالي', 'مصباحان (توالٍ)'],
    ['sw', 'أغلقي المفتاح وراقبي شدة الإضاءة', 'المفتاح'],
    ['out', 'انزعي أحد المصباحين', 'انزعي مصباحاً (توالٍ)'],
    ['parallel', 'أعيدي التوصيل على التوازي', 'وصّلي على التوازي'],
    ['out2', 'انزعي أحد المصباحين مرة أخرى', 'انزعي مصباحاً (توازٍ)'],
  ],
  science: 'في دائرة التوالي يمر التيار في مسار واحد ويتقاسم المصباحان الجهد فيضيئان بخفوت، وإذا انقطع أحدهما انطفأ الآخر. في دائرة التوازي لكل مصباح مسار مستقل وجهد البطارية كاملاً، فيضيئان بقوة ويبقى أحدهما مضيئاً إذا نُزع الآخر.',
  quiz: [
    ['ماذا حدث في التوالي عند نزع مصباح؟', ['انطفأ المصباح الآخر', 'زادت إضاءة الآخر', 'لم يتغير شيء'], 0, 'انقطع المسار الوحيد للتيار.'],
    ['لماذا توصل أجهزة المنزل على التوازي؟', ['ليعمل كل جهاز مستقلاً بالجهد الكامل', 'لتقليل عدد الأسلاك فقط', 'لأن التوالي أكثر أماناً'], 0, 'تعطل جهاز لا يوقف بقية الأجهزة.'],
    ['أين يكون المصباحان أشد إضاءة؟', ['في التوازي', 'في التوالي', 'متساويان'], 0, 'كل مصباح يأخذ جهد البطارية كاملاً.'],
  ],
  build(L) {
    const { KIT, M, std, metal, phy, v3, e3, Lc, THREE } = L, st = L.state;
    const board = M(new THREE.BoxGeometry(5.2, .1, 3.0), std('#b88a5a', { roughness: .75 })); board.position.y = .05; L.add(board);
    const bh = M(new THREE.BoxGeometry(1.4, .1, .55), phy('#2f2f3a')); bh.position.set(-1.8, .15, .9); L.add(bh);
    const bat = KIT.battery({ text: '٣ فولت' }); bat.position.set(-1.8, .2, .9); L.add(bat);
    const sw = L.addTool('sw', KIT.knife(), [-1.8, .1, -.8], 0, { drag: false });
    const am = KIT.meter({ name: 'أميتر', text: '0.00 A' }); am.position.set(2.1, .1, 1.0); am.rotation.y = -.35; L.add(am); st.am = am;
    st.b1 = KIT.bulb(); st.b2 = KIT.bulb(); L.add(st.b1); L.add(st.b2); st.b1.visible = st.b2.visible = false;
    const kitG = new THREE.Group(); [-.25, .25].forEach(x => { const b = KIT.bulb(); b.scale.setScalar(.7); b.position.x = x; kitG.add(b); }); L.addTool('series', kitG, [3.0, 0, -.3]);
    // مسارات
    st.S = [[[-1.15, .3, .9], [.4, .2, 1.25], [1.95, .25, 1.08]], [[2.25, .25, 1.0], [2.35, .2, .2], [1.22, .26, -.42]], [[.78, .26, -.42], [.5, .2, -.6], [.22, .26, -.42]], [[-.22, .26, -.42], [-.8, .2, -.6], [-1.36, .2, -.8]], [[-2.25, .2, -.8], [-2.6, .2, 0], [-2.38, .3, .9]]];
    st.mode = null; st.closed = false; st.w = [];
    st.apply = (log) => {
      let I = 0, v1 = 0, v2 = 0; const in1 = st.b1.visible, in2 = st.b2.visible;
      if (st.closed && st.mode === 's') { if (in1 && in2) { I = 3 / 20; v1 = v2 = .35; } }
      if (st.closed && st.mode === 'p') { const n = (in1 ? 1 : 0) + (in2 ? 1 : 0); I = n * 3 / 10; v1 = in1 ? 1 : 0; v2 = in2 ? 1 : 0; }
      st.b1.userData.on(v1); st.b2.userData.on(v2); am.userData.set(I.toFixed(2) + ' A'); L.SND.hum(I ? .5 + I : 0);
      L.gauge([['نوع التوصيل', st.mode === 'p' ? 'توازٍ' : 'توالٍ'], ['التيار الكلي', L.AR(I.toFixed(2)) + ' أمبير']]);
      if (log) L.result(log, L.AR(I.toFixed(2)) + ' أ');
    };
    st.wire = async (paths) => { for (const m of st.w) L.root.remove(m); st.w = []; for (const p of paths) { const m = L.wire(p, '#e5392b'); const n = m.geometry.index.count; m.geometry.setDrawRange(0, 0); await L.twv(0, n, .3, v => m.geometry.setDrawRange(0, Math.floor(v / 6) * 6)); L.SND.snap(); st.w.push(m); } };
    L.gauge([['التيار الكلي', '—']]);
  },
  act: {
    async series(L, g) {
      const st = L.state; L.SND.pick(); await L.tw(g, L.v3(.5, .9, -.42), null, .6); g.visible = false;
      st.b1.position.set(0, .1, -.42); st.b2.position.set(1.0, .1, -.42); st.b1.visible = st.b2.visible = true; L.SND.place(); st.mode = 's';
      await st.wire(st.S); L.say('المصباحان على التوالي: مسار واحد يمر عبرهما معاً.', 'ok');
    },
    async sw(L, g) { const st = L.state; L.SND.snap(); await g.userData.set(true); st.closed = true; st.apply('توالٍ · مصباحان'); L.SND.zap(); L.say('أضاء المصباحان لكن بخفوت؛ يتقاسمان جهد البطارية.', 'ok'); },
    async out(L) { const st = L.state; L.SND.pick(); await L.tw(st.b2, L.v3(1.0, .9, -.42), null, .5); st.b2.visible = false; st.apply('توالٍ · مصباح منزوع'); L.SND.buzz(); L.say('انطفأ المصباح الآخر! انقطع المسار الوحيد للتيار.', 'bad'); },
    async parallel(L) {
      const st = L.state; L.SND.snap(); await L.tools.sw.userData.set(false); st.closed = false; st.apply();
      st.b1.position.set(-.5, .1, -.72); st.b2.position.set(1.0, .1, -.72); st.b2.visible = true; L.SND.place(); st.mode = 'p';
      await st.wire(par(L)); await L.tools.sw.userData.set(true); L.SND.snap(); st.closed = true; st.apply('توازٍ · مصباحان'); L.SND.zap();
      L.say('على التوازي: لكل مصباح مسار مستقل، فأضاءا بقوة وتضاعف التيار الكلي.', 'ok');
    },
    async out2(L) { const st = L.state; L.SND.pick(); await L.tw(st.b2, L.v3(1.0, .9, -.72), null, .5); st.b2.visible = false; st.apply('توازٍ · مصباح منزوع'); L.SND.ding(); L.say('بقي المصباح الأول مضيئاً! مساره لم ينقطع.', 'ok'); },
  },
});
function par(L) { // دائرة توازٍ: فرعان مستقلان بين خطين رئيسيين
  const y = .2;
  return [
    [[-1.15, .3, .9], [.4, y, 1.25], [1.95, .25, 1.08]],
    [[2.25, .25, 1.0], [2.35, y, .2], [2.3, y, -1.25]],
    [[2.3, y, -1.25], [1.6, y, -1.2], [1.22, .26, -.72]],
    [[2.3, y, -1.25], [.4, y, -1.35], [.1, y, -1.15], [-.28, .26, -.72]],
    [[.78, .26, -.72], [.6, y, -.3], [-.95, y, -.25]],
    [[-.72, .26, -.72], [-.95, y, -.45], [-.95, y, -.25]],
    [[-.95, y, -.25], [-1.2, y, -.55], [-1.36, .2, -.8]],
    [[-2.25, .2, -.8], [-2.6, y, 0], [-2.38, .3, .9]],
  ];
}
