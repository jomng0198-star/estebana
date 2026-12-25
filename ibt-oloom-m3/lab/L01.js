/* تجربة: التوصيل الكهربائي لمحلول الملح (أيوني) ومحلول السكر (تساهمي) */
LAB.run({
  lesson: 'L01', title: 'مختبر اتحاد الذرات', unit: 'البناء الذري والروابط الكيميائية', color: '#ff7a18',
  poster: 'الأيونات', posterLines: ['الملح NaCl: أيونات Na⁺ و Cl⁻', 'السكر: جزيئات بلا شحنة', 'الأيونات الحرة توصل الكهرباء'],
  zone: { x: 0, z: 0, r: 2.3 },
  steps: [
    ['goggles', 'البسي النظارة الواقية', 'النظارة الواقية'],
    ['salt', 'أضيفي ملعقة ملح الطعام إلى الكأس الأولى', 'ملعقة الملح'],
    ['sugar', 'أضيفي ملعقة سكر إلى الكأس الثانية', 'ملعقة السكر'],
    ['rod', 'حرّكي المحلولين حتى يذوب المسحوق', 'ساق التحريك'],
    ['tester', 'اغمسي جهاز فحص التوصيل في محلول الملح', 'جهاز التوصيل'],
    ['tester2', 'انقلي الجهاز إلى محلول السكر وقارني', 'انقلي الجهاز'],
  ],
  science: 'عندما يذوب ملح الطعام (مركب أيوني) تنفصل أيونات الصوديوم الموجبة وأيونات الكلور السالبة وتتحرك بحرية فتوصل الكهرباء. أما السكر فمركب تساهمي يذوب على شكل جزيئات متعادلة لا تحمل شحنة، لذلك لا يضيء المصباح.',
  quiz: [
    ['لماذا أضاء المصباح في محلول الملح؟', ['لوجود أيونات حرة الحركة', 'لأن الماء معدن', 'لأن الملح يحترق'], 0, 'الأيونات الموجبة والسالبة تنقل الشحنات في المحلول.'],
    ['ما نوع الرابطة في ملح الطعام NaCl؟', ['أيونية', 'تساهمية', 'فلزية'], 0, 'الصوديوم يفقد إلكتروناً والكلور يكسبه فيتجاذبان.'],
    ['محلول السكر لا يوصل الكهرباء لأن السكر…', ['مركب تساهمي جزيئاته متعادلة', 'لا يذوب في الماء', 'يحتوي على أيونات كثيرة'], 0, 'جزيئات السكر لا تتفكك إلى أيونات.'],
  ],
  build(L) {
    const { KIT, M, std, metal, phy, v3, e3, Lc, THREE } = L, st = L.state;
    const A = KIT.beaker({ c: '#b0d8ff', lv: .62, label: 'ماء + ملح', lc: '#1d4ed8' }); A.position.set(-1.05, 0, 0); L.add(A);
    const B = KIT.beaker({ c: '#b0d8ff', lv: .62, label: 'ماء + سكر', lc: '#b45309' }); B.position.set(1.05, 0, 0); L.add(B);
    st.A = A; st.B = B;
    L.addTool('goggles', KIT.goggles(), [-3.0, .12, 1.5], .3); L.tools.goggles.rotation.x = -1.25;
    const sj = KIT.jar('#2563eb', 'ملح الطعام'); sj.position.set(-2.75, 0, -.6); sj.rotation.y = .4; L.add(sj);
    const gj = KIT.jar('#d97706', 'سكر'); gj.position.set(2.75, 0, -.6); gj.rotation.y = -.4; L.add(gj);
    L.addTool('salt', KIT.spoon(), [-2.55, .02, .55], -.4);
    L.addTool('sugar', KIT.spoon(), [2.4, .02, .65], 3.4);
    L.addTool('rod', KIT.rod(), [0, .03, 1.5], 0); L.tools.rod.rotation.z = Math.PI / 2;
    L.tools.rod.userData.hr = L.tools.rod.rotation.clone();
    // جهاز فحص التوصيل
    const t = new THREE.Group();
    const bar = M(new THREE.BoxGeometry(.9, .12, .2), phy('#3b3b4a', { roughness: .35 })); bar.position.y = 1.55; t.add(bar);
    const pack = M(new THREE.BoxGeometry(.5, .32, .3), phy('#f59e0b', { roughness: .3 })); pack.position.set(0, 1.78, 0); t.add(pack);
    const pl = L.plate('+ −', .3, .14, '#111', '#fff', 128); pl.position.set(0, 1.8, .155); t.add(pl);
    const bulb = KIT.bulb(); bulb.scale.setScalar(.75); bulb.position.set(0, 1.93, 0); t.add(bulb);
    [-.28, .28].forEach(x => { const r = M(new THREE.CylinderGeometry(.035, .035, 1.25, 16), std('#2b2b2b', { roughness: .8 })); r.position.set(x, .9, 0); t.add(r); });
    L.addTool('tester', t, [2.95, -.05, 1.1], -.4); st.bulb = bulb;
    st.ions = []; const ig = new THREE.SphereGeometry(.055, 16, 12);
    for (let i = 0; i < 26; i++) { const pos = i % 2 === 0; const m = M(ig, phy(pos ? '#a855f7' : '#22c55e', { emissive: Lc(pos ? '#a855f7' : '#22c55e'), emissiveIntensity: .35 }), false); m.visible = false; A.add(m); st.ions.push({ m, pos, a: Math.random() * 6.28, r: .1 + Math.random() * .25, y: .1 + Math.random() * .5, s: .5 + Math.random() }); }
    st.mol = []; const mg = new THREE.SphereGeometry(.05, 12, 10);
    for (let i = 0; i < 14; i++) { const g = new THREE.Group(); [[0, 0], [.07, .03], [-.06, .04], [.02, -.07]].forEach(([x, y], j) => { const m = new THREE.Mesh(mg, std(j ? '#ffffff' : '#9ca3af')); m.position.set(x, y, 0); m.scale.setScalar(j ? .7 : 1); g.add(m); }); g.visible = false; B.add(g); st.mol.push({ g, a: Math.random() * 6.28, r: .1 + Math.random() * .25, y: .1 + Math.random() * .5, s: .3 + Math.random() * .4 }); }
    st.tagA = L.tag('Na⁺  Cl⁻ أيونات', [-1.05, 1.6, .2], { size: .36, bg: 'rgba(126,34,206,.9)' }); st.tagA.visible = false;
    st.tagB = L.tag('جزيئات سكر متعادلة', [1.05, 1.6, .2], { size: .36, bg: 'rgba(180,83,9,.9)' }); st.tagB.visible = false;
    st.field = 0;
    L.on((dt, T) => {
      st.ions.forEach(o => { if (!o.m.visible) return; o.a += dt * o.s * .6; let x = Math.cos(o.a) * o.r, z = Math.sin(o.a) * o.r; if (st.field) { const tx = o.pos ? -.28 : .28; x += (tx - x) * .55 * st.field; } o.m.position.set(x, o.y + Math.sin(T * 2 + o.a) * .03, z); });
      st.mol.forEach(o => { if (!o.g.visible) return; o.a += dt * o.s * .5; o.g.position.set(Math.cos(o.a) * o.r, o.y + Math.sin(T + o.a) * .03, Math.sin(o.a) * o.r); o.g.rotation.y += dt; });
    });
  },
  act: {
    goggles: (L, g) => L.goggles(g),
    async salt(L, g) { await scoop(L, g, L.state.A, -2.75, '#ffffff'); L.say('أضفتِ ملح الطعام (كلوريد الصوديوم NaCl). بلّوراته بيضاء مكعبة.', 'ok'); },
    async sugar(L, g) { await scoop(L, g, L.state.B, 2.75, '#fffbe8'); L.say('أضفتِ السكر. لاحظي أن الشكلين متشابهان… فهل يختلفان في التوصيل؟', 'ok'); },
    async rod(L, g) {
      const st = L.state; L.SND.pick();
      for (const B of [st.A, st.B]) {
        await L.tw(g, L.v3(B.position.x, 1.05, 0), L.e3(0, 0, .12), .6); L.SND.stir(1.4); L.SND.clink();
        const c = g.position.clone(); await L.twv(0, 6.28 * 3, 1.4, a => { g.position.set(c.x + Math.cos(a) * .18, c.y, Math.sin(a) * .18); });
        (B === st.A ? st.ions.forEach(o => o.m.visible = true) : st.mol.forEach(o => o.g.visible = true)); B.userData.color('#c4e2ff', .45);
      }
      await L.home(g); L.SND.place(); st.tagA.visible = st.tagB.visible = true;
      L.say('ذاب المسحوقان. في الكأس الأولى انفصلت الأيونات، وفي الثانية انتشرت جزيئات السكر.', 'ok');
    },
    async tester(L, g) {
      const st = L.state; L.SND.pick(); await L.tw(g, L.v3(-1.05, .9, 0), L.e3(0, 0, 0), .8); await L.tw(g, L.v3(-1.05, -.2, 0), null, .6); L.SND.clink();
      await L.wait(300); L.SND.zap(); st.bulb.userData.on(1); L.SND.hum(.8); st.field = 1;
      st.bub = setInterval(() => { for (let s of [-.28, .28]) L.emit({ x: -1.05 + s + (Math.random() - .5) * .05, y: .1 + Math.random() * .4, z: (Math.random() - .5) * .05, vy: .4, k: 1, hi: st.A.userData.surf, s: .25 + Math.random() * .2, c: '#ffffff', life: 3 }); if (Math.random() < .3) L.SND.bubble(); }, 90);
      L.gauge([['محلول الملح', 'يوصل ✔'], ['المصباح', 'مضيء']]); L.result('محلول الملح', 'يضيء ✔');
      L.say('أضاء المصباح! الأيونات الموجبة تتجه نحو القطب السالب، والسالبة نحو القطب الموجب.', 'ok');
    },
    async tester2(L) { const g = L.tools.tester;
      const st = L.state; clearInterval(st.bub); st.field = 0; st.bulb.userData.on(0); L.SND.hum(0); L.SND.pick();
      await L.tw(g, L.v3(-1.05, 1.0, 0), null, .5); await L.tw(g, L.v3(1.05, 1.0, 0), null, .7); await L.tw(g, L.v3(1.05, -.2, 0), null, .6); L.SND.clink();
      await L.wait(600); L.SND.buzz();
      L.gauge([['محلول الملح', 'يوصل ✔'], ['محلول السكر', 'لا يوصل ✖']]); L.result('محلول السكر', 'لا يضيء ✖');
      L.say('لم يضئ المصباح! جزيئات السكر متعادلة ولا توجد أيونات تنقل الشحنة.', 'bad');
    },
  },
});
async function scoop(L, g, B, jx, col) {
  const pw = g.getObjectByName('pw'); L.SND.pick();
  await L.tw(g, L.v3(jx + .1, 1.2, -.6), L.e3(0, 0, -.5), .6); await L.tw(g, L.v3(jx + .05, .75, -.6), L.e3(0, 0, -.8), .35); pw.material.color.set(col); pw.visible = true; L.SND.sprinkle(.3);
  await L.tw(g, L.v3(jx + .1, 1.3, -.6), L.e3(0, 0, 0), .35);
  await L.tw(g, L.v3(B.position.x + .1, 1.55, 0), L.e3(0, .2, 0), .8); await L.tw(g, null, L.e3(0, .2, -1.6), .45); pw.visible = false; L.SND.sprinkle(.8);
  for (let k = 0; k < 45; k++) L.emit({ x: B.position.x + (Math.random() - .5) * .14, y: 1.45, z: (Math.random() - .5) * .14, vx: (Math.random() - .5) * .3, vy: -.4, s: .35 + Math.random() * .25, c: col, lo: .06, g: 5, life: 4 });
  await L.wait(500); await L.home(g); L.SND.place();
}
