/* تجربة: المجال المغناطيسي — برادة الحديد والبوصلة والتجاذب والتنافر */
LAB.run({
  lesson: 'L12', title: 'مختبر المغناطيس', unit: 'المغناطيسية', color: '#dc2626',
  poster: 'المغناطيس', posterLines: ['له قطبان: شمالي (ش) وجنوبي (ج)', 'الأقطاب المتشابهة تتنافر', 'والمختلفة تتجاذب'],
  zone: { x: 0, z: 0, r: 2.4 }, dragY: 1.3,
  cam: { pos: [0, 5.4, 6.2], target: [0, .2, 0] },
  steps: [
    ['magnet', 'ضعي المغناطيس على الطاولة', 'المغناطيس'],
    ['sheet', 'ضعي اللوح الشفاف فوق المغناطيس', 'اللوح الشفاف'],
    ['filings', 'انثري برادة الحديد على اللوح ثم انقري عليه', 'برادة الحديد'],
    ['compass', 'حرّكي البوصلة حول المغناطيس وراقبي الإبرة', 'البوصلة'],
    ['repel', 'قرّبي مغناطيساً ثانياً: قطب شمالي مقابل شمالي', 'مغناطيس ثانٍ'],
    ['flip', 'اقلبي المغناطيس الثاني وقرّبيه مرة أخرى', 'اقلبي المغناطيس'],
  ],
  science: 'انتظمت برادة الحديد في خطوط تخرج من القطب الشمالي وتدخل في الجنوبي، وتتزاحم عند القطبين حيث المجال أقوى. إبرة البوصلة مغناطيس صغير يتجه مع خطوط المجال. الأقطاب المتشابهة تتنافر والمختلفة تتجاذب.',
  quiz: [
    ['أين يكون المجال المغناطيسي أقوى؟', ['عند القطبين', 'في منتصف المغناطيس', 'بعيداً عنه'], 0, 'هناك تتزاحم خطوط المجال وبرادة الحديد.'],
    ['ماذا يحدث عند تقريب قطبين شماليين؟', ['يتنافران', 'يتجاذبان', 'لا يحدث شيء'], 0, 'الأقطاب المتشابهة تتنافر.'],
    ['إبرة البوصلة تتجه…', ['مع اتجاه خطوط المجال المغناطيسي', 'عكس الجاذبية', 'نحو أقرب جسم'], 0, 'لأنها مغناطيس صغير حر الحركة.'],
  ],
  build(L) {
    const { KIT, M, std, metal, phy, v3, e3, Lc, THREE } = L, st = L.state;
    st.len = 1.4; st.N = v3(.6, 0, 0); st.S = v3(-.6, 0, 0);
    L.addTool('magnet', KIT.magnet(st.len), [-2.6, 0, 1.6], .2);
    const sh = new THREE.Group(); const glassP = M(new THREE.BoxGeometry(3.6, .03, 2.4), L.glass({ opacity: .35, transmission: .6, color: Lc('#f8fafc') }), false); glassP.position.y = .015; sh.add(glassP);
    const fr = M(new THREE.BoxGeometry(3.6, .035, 2.4), std('#f1f5f9', { transparent: true, opacity: .25 }), false); fr.position.y = .015; sh.add(fr);
    L.addTool('sheet', sh, [2.4, 0, 1.8], 0); sh.scale.setScalar(.35); sh.userData.home = sh.position.clone();
    const sb = new THREE.Group(); const can = M(new THREE.CylinderGeometry(.2, .2, .5, 32), phy('#475569')); can.position.y = .25; sb.add(can); const cap = M(new THREE.CylinderGeometry(.21, .21, .06, 32), metal('#cbd5e1')); cap.position.y = .53; sb.add(cap);
    sb.add(L.wrapLabel(.205, .2, .25, L.label('برادة حديد', '#ffffff', '#334155'))); L.addTool('filings', sb, [2.95, 0, -.4]);
    L.addTool('compass', KIT.compass(), [-2.9, 0, -.3]);
    const m2 = KIT.magnet(1.1); L.addTool('repel', m2, [2.9, 0, .7], Math.PI); st.m2 = m2;
    // برادة الحديد (أعواد صغيرة)
    st.F = 1600; const fg = new THREE.BoxGeometry(.05, .008, .012), fm = std('#2b2d31', { metalness: .7, roughness: .45 });
    st.fil = new THREE.InstancedMesh(fg, fm, st.F); st.fil.count = 0; L.add(st.fil);
    st.cur = []; st.tgt = [];
    const B = (x, z) => { let bx = 0, bz = 0; for (const [p, q] of [[st.N, 1], [st.S, -1]]) { const dx = x - p.x, dz = z - p.z, r2 = dx * dx + dz * dz + .004, r3 = r2 * Math.sqrt(r2); bx += q * dx / r3; bz += q * dz / r3; } return [bx, bz]; };
    st.B = B;
    // مواقع نهائية على خطوط المجال
    for (let i = 0; i < st.F; i++) {
      let x, z; if (i < st.F * .7) { const a = Math.random() * Math.PI * 2, r0 = .06; x = st.N.x + Math.cos(a) * r0; z = st.N.z + Math.sin(a) * r0; const steps = 4 + Math.random() * 110 | 0; for (let s = 0; s < steps; s++) { const [bx, bz] = B(x, z), m = Math.hypot(bx, bz) || 1; x += bx / m * .025; z += bz / m * .025; if (Math.hypot(x - st.S.x, z - st.S.z) < .07) break; } }
      else { x = (Math.random() - .5) * 3.3; z = (Math.random() - .5) * 2.2; }
      x = Math.max(-1.75, Math.min(1.75, x)); z = Math.max(-1.15, Math.min(1.15, z));
      const [bx, bz] = B(x, z); st.tgt.push({ x: x + (Math.random() - .5) * .03, z: z + (Math.random() - .5) * .03, a: -Math.atan2(bz, bx) });
      st.cur.push({ x: (Math.random() - .5) * 3.2, z: (Math.random() - .5) * 2.1, a: Math.random() * 6.28, y: 2 + Math.random() * .8, vy: 0 });
    }
    const o = new THREE.Object3D(); st.k = 0; st.Y = .2;
    st.drawF = () => { for (let i = 0; i < st.fil.count; i++) { const c = st.cur[i], t = st.tgt[i], k = st.k; o.position.set(c.x + (t.x - c.x) * k, c.y, c.z + (t.z - c.z) * k); let da = t.a - c.a; da = Math.atan2(Math.sin(da), Math.cos(da)); o.rotation.set(0, c.a + da * k, 0); o.updateMatrix(); st.fil.setMatrixAt(i, o.matrix); } st.fil.instanceMatrix.needsUpdate = true; };
    st.falling = false;
    L.on(dt => { if (!st.falling) return; let any = false; for (let i = 0; i < st.fil.count; i++) { const c = st.cur[i]; if (c.y > st.Y) { c.vy -= 9 * dt; c.y = Math.max(st.Y, c.y + c.vy * dt); any = true; } } st.drawF(); if (!any) st.falling = false; });
    st.needle = (cp) => { const [bx, bz] = B(cp.position.x, cp.position.z); return -Math.atan2(bz, bx); };
  },
  act: {
    async magnet(L, g) { L.SND.pick(); await L.tw(g, L.v3(0, .6, 0), L.e3(0, 0, 0), .7); await L.tw(g, L.v3(0, 0, 0), null, .3); L.SND.thud(); L.say('القطب الشمالي (ش) باللون الأحمر، والجنوبي (ج) بالأزرق.', 'ok'); },
    async sheet(L, g) { L.SND.pick(); await L.twv(.35, 1, .6, s => g.scale.setScalar(s)); await L.tw(g, L.v3(0, .6, 0), null, .5); await L.tw(g, L.v3(0, .2, 0), null, .3); L.SND.clink(); L.say('اللوح الشفاف يفصل البرادة عن المغناطيس.', 'ok'); },
    async filings(L, g) {
      const st = L.state; L.SND.pick(); await L.tw(g, L.v3(-.6, 1.9, 0), L.e3(0, 0, 2.3), .7); L.SND.sprinkle(1.8);
      await L.twv(-.9, .9, 1.6, x => { g.position.x = x; const n = Math.min(st.F, Math.floor(((x + .9) / 1.8) * st.F)); st.fil.count = n; st.falling = true; }, 'lin');
      st.fil.count = st.F; st.falling = true; await L.home(g); L.SND.place(); await L.wait(800);
      for (let i = 0; i < 4; i++) { L.SND.tick(); L.SND.clink(); await L.twv(st.k, Math.min(1, st.k + .25), .3, v => { st.k = v; st.drawF(); }); L.tools.sheet.position.y = .21; await L.wait(80); L.tools.sheet.position.y = .2; }
      L.say('انتظمت البرادة في خطوط المجال المغناطيسي، وتتزاحم عند القطبين!', 'ok');
    },
    async compass(L, g) {
      const st = L.state, nd = g.userData.needle; L.SND.pick(); const R = 1.05, ry = .22; let last = 0;
      await L.tw(g, L.v3(R, .7, 0), null, .5); await L.tw(g, L.v3(R, ry, 0), null, .25);
      await L.twv(0, Math.PI * 2, 4.5, a => { g.position.set(Math.cos(a) * R, ry, -Math.sin(a) * R * .8); nd.rotation.y = st.needle(g) - g.rotation.y; if (a - last > .35) { L.SND.tick(); last = a; } }, 'lin');
      L.say('الإبرة تدور مع خطوط المجال: تشير بعيداً عن القطب الشمالي ونحو الجنوبي.', 'ok');
    },
    async repel(L, g) {
      const st = L.state, sh = L.tools.sheet; L.SND.whoosh(.6); await L.twv(1, 0, .6, k => { sh.scale.setScalar(Math.max(.01, k)); st.fil.scale.setScalar(Math.max(.01, k)); sh.position.y = .2 + (1 - k) * .8; st.fil.position.y = (1 - k) * .8; }); sh.visible = st.fil.visible = false;
      L.SND.pick(); await L.tw(g, L.v3(2.6, .5, 0), L.e3(0, Math.PI, 0), .6); await L.tw(g, L.v3(2.6, .0, 0), null, .25);
      await L.tw(g, L.v3(1.55, .0, 0), null, .7); L.SND.whoosh(.4); await L.tw(g, L.v3(2.7, .0, 0), L.e3(0, Math.PI + .0, 0), .45); L.SND.thud();
      L.result('شمالي ↔ شمالي', 'تنافر ✖'); L.say('تنافرا! القطبان الشماليان متشابهان فدفع كل منهما الآخر.', 'bad');
    },
    async flip(L) {
      const g = L.state.m2; L.SND.pick(); await L.tw(g, L.v3(2.6, .8, 0), L.e3(0, Math.PI + .0, 0), .4); await L.tw(g, L.v3(2.6, .8, 0), L.e3(0, 0, 0), .6); await L.tw(g, L.v3(2.6, .0, 0), null, .25);
      await L.tw(g, L.v3(1.9, .0, 0), null, .6); await L.tw(g, L.v3(1.27, .0, 0), null, .18, 'lin'); L.SND.clack(); L.SND.clinkMetal();
      L.result('جنوبي ↔ شمالي', 'تجاذب ✔'); L.say('تجاذبا والتصقا! القطب الجنوبي يجذب القطب الشمالي.', 'ok');
    },
  },
});
