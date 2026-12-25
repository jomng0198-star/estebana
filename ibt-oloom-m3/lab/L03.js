/* تجربة: قانون حفظ الكتلة — الخل وبيكربونات الصوديوم في دورق مغلق ببالون */
LAB.run({
  lesson: 'L03', title: 'مختبر حفظ الكتلة', unit: 'التفاعلات الكيميائية', color: '#22c55e',
  poster: 'المعادلة الكيميائية', posterLines: ['NaHCO₃ + CH₃COOH →', 'CH₃COONa + H₂O + CO₂', 'كتلة المتفاعلات = كتلة النواتج'],
  zone: { x: 0, z: 0, r: 2.2 },
  steps: [
    ['goggles', 'البسي النظارة الواقية', 'النظارة الواقية'],
    ['flask', 'ضعي الدورق الذي فيه الخل على الميزان', 'دورق الخل'],
    ['balloon', 'ركّبي البالون (وفيه بيكربونات الصوديوم) على فوهة الدورق', 'البالون'],
    ['lift', 'ارفعي البالون ليسقط المسحوق في الخل', 'ارفعي البالون'],
    ['open', 'انزعي البالون واتركي الغاز يخرج وراقبي الميزان', 'انزعي البالون'],
  ],
  science: 'في النظام المغلق بقيت قراءة الميزان كما هي قبل التفاعل وبعده: الذرات لا تفنى ولا تُستحدث بل يُعاد ترتيبها (قانون حفظ الكتلة). وعندما فتحنا النظام خرج غاز ثاني أكسيد الكربون فنقصت القراءة، لأن جزءاً من النواتج غادر الدورق.',
  quiz: [
    ['لماذا لم تتغير قراءة الميزان والبالون مُركّب؟', ['لأن النظام مغلق فلم يخرج شيء', 'لأن التفاعل لم يحدث', 'لأن الغاز ليس له كتلة'], 0, 'كل النواتج بقيت داخل الدورق والبالون.'],
    ['ما الغاز الذي نفخ البالون؟', ['ثاني أكسيد الكربون', 'الأكسجين', 'الهيدروجين'], 0, 'تفاعل حمض الخليك مع البيكربونات يطلق CO₂.'],
    ['في المعادلة الموزونة يكون عدد ذرات كل عنصر…', ['متساوياً في الطرفين', 'أكبر في النواتج', 'أكبر في المتفاعلات'], 0, 'وزن المعادلة تطبيق لقانون حفظ الكتلة.'],
  ],
  build(L) {
    const { KIT, M, std, metal, phy, v3, e3, Lc, THREE } = L, st = L.state;
    const sc = KIT.scale(); sc.position.set(0, 0, .2); L.add(sc); st.sc = sc; st.m = 0; st.show = () => sc.userData.screen.set(st.m.toFixed(1) + ' g');
    L.addTool('goggles', KIT.goggles(), [-3.0, .12, 1.5], .3); L.tools.goggles.rotation.x = -1.25;
    L.addTool('flask', KIT.flask({ c: '#f5e7b0', lv: .4, label: 'خل' }), [-2.4, 0, -.5], .3);
    // البالون
    const b = new THREE.Group(), bm = phy('#ff7a18', { roughness: .35, clearcoat: .6 });
    const neck = M(new THREE.CylinderGeometry(.14, .16, .22, 24, 1, true), bm); neck.position.y = .11; b.add(neck);
    const bag = new THREE.Group(); bag.position.y = .2; b.add(bag);
    const ball = M(new THREE.SphereGeometry(.3, 40, 28), bm); ball.position.set(0, .22, 0); ball.scale.set(.75, 1.05, .75); bag.add(ball);
    const pw = M(new THREE.SphereGeometry(.18, 20, 14), std('#ffffff', { roughness: 1 }), false); pw.position.set(0, .2, 0); pw.scale.y = .6; bag.add(pw);
    bag.rotation.z = 1.7; b.userData.bag = bag; b.userData.ball = ball; b.userData.pw = pw;
    L.addTool('balloon', b, [2.4, .3, -.4], 0); b.rotation.z = 0;
    const sp = L.plate('بيكربونات', .7, .2, '#fff', '#ea580c', 256); sp.position.set(2.4, .05, .15); sp.rotation.x = -Math.PI / 2; L.add(sp);
    st.show();
    L.gauge([['قراءة الميزان', '٠٫٠ جم']]);
  },
  act: {
    goggles: (L, g) => L.goggles(g),
    async flask(L, g) {
      const st = L.state; L.SND.pick(); await L.tw(g, L.v3(0, 1.1, .1), L.e3(0, 0, 0), .8); await L.tw(g, L.v3(0, .275, .1), null, .35); L.SND.clink(); L.SND.place();
      await count(L, 0, 182.4); L.say('كتلة الدورق والخل = ١٨٢٫٤ جم.', 'ok');
    },
    async balloon(L, g) {
      const st = L.state, f = L.tools.flask; L.SND.pick(); await L.tw(g, L.v3(0, 2.2, .1), L.e3(0, 0, 0), .8); await L.tw(g, L.v3(0, 1.58, .1), null, .4); L.SND.snap();
      f.attach(g); await count(L, 182.4, 188.6); L.result('قبل التفاعل (مغلق)', L.AR('188.6') + ' جم'); L.say('الكتلة الكلية قبل التفاعل = ١٨٨٫٦ جم (الدورق + الخل + البالون + المسحوق).', 'ok');
    },
    async lift(L) {
      const st = L.state, b = L.tools.balloon, bag = b.userData.bag; L.SND.pick();
      await L.tw(bag, null, L.e3(0, 0, 0), .7); L.SND.sprinkle(.6); b.userData.pw.visible = false;
      const f = L.tools.flask, top = f.position.y + 1.3; for (let k = 0; k < 40; k++) L.emit({ x: (Math.random() - .5) * .1, y: top, z: .1 + (Math.random() - .5) * .1, vy: -.5, s: .4, c: '#ffffff', lo: f.position.y + .4, g: 6, life: 3 });
      await L.wait(600); L.SND.fizz(4, .22);
      const surf = f.position.y + f.userData.surf; let t0 = performance.now();
      const fizz = setInterval(() => { for (let i = 0; i < 6; i++) L.emit({ x: (Math.random() - .5) * .6, y: f.position.y + .08, z: .1 + (Math.random() - .5) * .6, vy: .5, k: 1, hi: surf + .05 + Math.random() * .1, s: .25 + Math.random() * .35, c: '#fff8e6', life: 3 }); if (Math.random() < .4) L.SND.bubble(); }, 60);
      f.userData.lq.material.color.set(0xfff1d6);
      await L.twv(1, 2.3, 3.2, s => { b.userData.ball.scale.set(.75 * s, 1.05 * s, .75 * s); b.userData.ball.position.y = .22 + (s - 1) * .25; });
      clearInterval(fizz); L.result('بعد التفاعل (مغلق)', L.AR('188.6') + ' جم');
      L.say('انتفخ البالون بغاز ثاني أكسيد الكربون… لكن الميزان ما زال ١٨٨٫٦ جم! الكتلة محفوظة.', 'ok');
    },
    async open(L) {
      const st = L.state, b = L.tools.balloon, f = L.tools.flask; L.SND.pick(); L.root.attach(b);
      await L.tw(b, L.v3(.9, 2.3, .1), L.e3(0, 0, -.6), .6); L.SND.whoosh(1.4);
      const gas = setInterval(() => { for (let i = 0; i < 3; i++) L.emit({ x: (Math.random() - .5) * .15, y: 1.65, z: .1, vx: (Math.random() - .5) * .4, vy: .6 + Math.random() * .4, vz: (Math.random() - .5) * .3, k: 2, s: .5, c: '#e2e8f0', life: 1.4 }); }, 50);
      await Promise.all([L.twv(2.3, .4, 1.2, s => { b.userData.ball.scale.set(.75 * s, 1.05 * s, .75 * s); b.userData.ball.position.y = .22 + (s - 1) * .25; }), L.tw(b, L.v3(2.4, .3, -.4), L.e3(0, 0, 0), 1.3)]);
      L.SND.place(); await count(L, 188.6, 180.9, 2); clearInterval(gas);
      L.result('بعد فتح النظام', L.AR('180.9') + ' جم'); L.say('نقصت القراءة إلى ١٨٠٫٩ جم لأن غاز CO₂ خرج من النظام المفتوح.', 'bad');
    },
  },
});
async function count(L, a, b, d) {
  const st = L.state; await L.twv(a, b, d || .9, v => { st.m = v; st.show(); L.gauge([['قراءة الميزان', L.AR(v.toFixed(1)) + ' جم']]); });
  st.m = b; st.show(); L.gauge([['قراءة الميزان', L.AR(b.toFixed(1)) + ' جم']]); L.SND.tick();
}
