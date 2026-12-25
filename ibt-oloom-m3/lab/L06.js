/* تجربة: التسارع — كرة تتدحرج على منحدر مع صور متتابعة كل ربع ثانية */
LAB.run({
  lesson: 'L06', title: 'مختبر التسارع', unit: 'الحركة والزخم', color: '#f59e0b',
  poster: 'التسارع', posterLines: ['ت = (ع٢ − ع١) ÷ ز', 'الوحدة: م/ث²', 'تغيّر السرعة في وحدة الزمن'],
  zone: { x: 0, z: 0, r: 2.6 }, dragY: 1.4,
  cam: { pos: [0, 4.2, 7.4], target: [0, .9, 0] },
  steps: [
    ['ramp', 'ضعي لوح المنحدر على الطاولة', 'لوح المنحدر'],
    ['blocks', 'ارفعي طرف المنحدر بالمكعبات', 'المكعبات'],
    ['ball', 'ضعي الكرة أعلى المنحدر', 'الكرة'],
    ['go', 'أفلتي الكرة وراقبي المسافات بين الصور', 'أفلتي الكرة'],
    ['steep', 'زيدي ميل المنحدر وأعيدي التجربة', 'ميل أكبر'],
  ],
  science: 'المسافة بين صور الكرة المتتالية تزداد في الأزمنة المتساوية؛ أي أن سرعتها تزداد بانتظام، وهذا هو التسارع. وكلما زاد ميل المنحدر زاد التسارع ووصلت الكرة أسرع.',
  quiz: [
    ['ماذا تدل زيادة المسافات بين صور الكرة؟', ['أن سرعتها تزداد (تتسارع)', 'أن سرعتها ثابتة', 'أنها تتباطأ'], 0, 'مسافات أكبر في الزمن نفسه = سرعة أكبر.'],
    ['زادت سرعة كرة من ٠ إلى ٢ م/ث في ثانيتين، ما تسارعها؟', ['١ م/ث²', '٤ م/ث²', '٢ م/ث²'], 0, 'ت = (٢ − ٠) ÷ ٢ = ١ م/ث².'],
    ['ماذا يحدث للتسارع عند زيادة ميل المنحدر؟', ['يزداد', 'يقل', 'لا يتغير'], 0, 'مركّبة الجاذبية على المنحدر تكبر.'],
  ],
  build(L) {
    const { KIT, M, std, metal, phy, v3, e3, Lc, THREE } = L, st = L.state;
    st.len = 4.2; st.ang = 0; st.X = -2.1;
    const rp = new THREE.Group(); const board = M(new THREE.BoxGeometry(st.len, .08, .7), std('#c08a52', { roughness: .7 })); board.position.x = st.len / 2; rp.add(board);
    [-.33, .33].forEach(z => { const r = M(new THREE.BoxGeometry(st.len, .1, .04), std('#8b5a2b')); r.position.set(st.len / 2, .08, z); rp.add(r); });
    const tex = L.canvasTex(1024, 64, (x, w, h) => { x.fillStyle = '#e8c48f'; x.fillRect(0, 0, w, h); x.fillStyle = '#3b2a1a'; x.font = '700 22px Tahoma'; for (let i = 0; i <= 40; i++) { const X = i * w / 40; x.fillRect(X, 0, 2, i % 5 ? 14 : 28); if (!(i % 10)) x.fillText(String(i / 20), X + 4, 52); } });
    const scl = M(new THREE.PlaneGeometry(st.len, .16), new THREE.MeshStandardMaterial({ map: tex }), false); scl.rotation.x = -Math.PI / 2; scl.position.set(st.len / 2, .045, .24); rp.add(scl);
    st.rampG = rp; L.addTool('ramp', rp, [-2.4, .05, 1.9], 0); rp.userData.hr = rp.rotation.clone();
    const bl = new THREE.Group(); st.blocks = [];
    for (let i = 0; i < 4; i++) { const b = M(new THREE.BoxGeometry(.4, .2, .4), phy(['#ef4444', '#3b82f6', '#22c55e', '#f59e0b'][i], { roughness: .4 })); b.position.set((i % 2) * .45, .1 + Math.floor(i / 2) * 0, Math.floor(i / 2) * .45); bl.add(b); st.blocks.push(b); }
    L.addTool('blocks', bl, [2.4, 0, 1.4], .3);
    const ball = KIT.ball(.13, '#d1d5db'); const bg = new THREE.Group(); bg.add(ball); ball.position.y = .13; L.addTool('ball', bg, [2.9, 0, -.3]); st.ball = bg;
    const stop = M(new THREE.BoxGeometry(.12, .35, .9), phy('#6b7280')); stop.position.set(3.1, .175, 0); L.add(stop);
    st.ghosts = [];
    L.gauge([['زاوية الميل', '٠°']]);
  },
  act: {
    async ramp(L, g) { L.SND.pick(); await L.tw(g, L.v3(L.state.X, .6, 0), L.e3(0, 0, 0), .7); await L.tw(g, L.v3(L.state.X, .05, 0), null, .3); L.SND.thud(); L.say('المنحدر أفقي الآن؛ لو وضعنا الكرة عليه لن تتحرك.', 'ok'); },
    async blocks(L, g) {
      const st = L.state; L.SND.pick(); await L.tw(g, L.v3(st.X + .2, .6, -.1), L.e3(0, 0, 0), .6);
      const keep = [st.blocks[0], st.blocks[1]]; for (let i = 0; i < 2; i++) { const b = keep[i]; L.root.attach(b); await L.tw(b, L.v3(st.X + .2, .1 + i * .2, 0), L.e3(0, 0, 0), .35); L.SND.clack(); }
      L.home(g); await setAngle(L, 2); L.say('ارتفع طرف المنحدر بمكعبين — زاوية الميل نحو ٦°.', 'ok');
    },
    async ball(L, g) { const st = L.state; L.SND.pick(); const p = topPt(L); await L.tw(g, L.v3(p.x, p.y + .6, 0), null, .7); await L.tw(g, p, null, .3); L.SND.clinkMetal(); L.say('الكرة في أعلى المنحدر وسرعتها الابتدائية صفر.', 'ok'); },
    async go(L) { await roll(L); L.say('لاحظي: المسافة بين الصور تكبر في كل ربع ثانية… الكرة تتسارع!', 'ok'); },
    async steep(L) {
      const st = L.state, keep = [st.blocks[2], st.blocks[3]]; st.ghosts.forEach(m => L.root.remove(m)); st.ghosts = [];
      await L.tw(st.ball, L.v3(2.9, 0, -.3), null, .6);
      for (let i = 0; i < 2; i++) { const b = keep[i]; L.root.attach(b); await L.tw(b, L.v3(st.X + .2, .5 + i * .2, 0), L.e3(0, 0, 0), .35); L.SND.clack(); }
      await setAngle(L, 4); const p = topPt(L); await L.tw(st.ball, L.v3(p.x, p.y + .5, 0), null, .5); await L.tw(st.ball, p, null, .25); await L.wait(250);
      await roll(L); L.say('بميل أكبر وصلت الكرة أسرع وكانت الفواصل أكبر: تسارع أكبر.', 'ok');
    },
  },
});
function topPt(L) { const st = L.state; st.rampG.updateMatrixWorld(); return L.v3(.2, .04, 0).applyMatrix4(st.rampG.matrixWorld); }
async function setAngle(L, n) { const st = L.state, h = .2 * n + .0, a = Math.asin(Math.min(.5, h / (st.len - .2))); L.SND.place(); await L.twv(st.ang, a, .6, v => { st.ang = v; st.rampG.rotation.z = -v; st.rampG.position.set(st.X, .05 + Math.sin(v) * st.len, 0); }); st.rampG.rotation.z = -a; L.gauge([['زاوية الميل', L.AR(Math.round(a * 180 / Math.PI)) + '°']]); }
async function roll(L) {
  const name = 'ميل ' + L.AR(Math.round(L.state.ang * 180 / Math.PI)) + '°';
  const st = L.state, a = st.ang, acc = 9.8 * Math.sin(a) * 5 / 7, Lm = (st.len - .3) / 2, T = Math.sqrt(2 * Lm / acc), b = st.ball, p0 = topPt(L);
  // نقطة البداية في الأعلى (الطرف المرتفع على يسار المشهد)
  st.rampG.updateMatrixWorld(); const hiEnd = L.v3(.2, .04, 0).applyMatrix4(st.rampG.matrixWorld), loEnd = L.v3(st.len - .12, .04, 0).applyMatrix4(st.rampG.matrixWorld);
  b.position.copy(hiEnd); L.SND.roll(T + .4); let shot = 0; const dirv = loEnd.clone().sub(hiEnd).normalize();
  await L.twv(0, T, T, t => {
    const s = .5 * acc * t * t * 2; b.position.copy(hiEnd).addScaledVector(dirv, Math.min(s, hiEnd.distanceTo(loEnd))); b.children[0].rotation.z = -s / .13;
    const v = acc * t; L.gauge([['الزمن', L.AR(t.toFixed(2)) + ' ث'], ['السرعة', L.AR(v.toFixed(2)) + ' م/ث'], ['التسارع', L.AR(acc.toFixed(2)) + ' م/ث²']]);
    while (shot * .25 <= t) { const gh = L.M(new L.THREE.SphereGeometry(.13, 24, 16), L.phy('#f59e0b', { transparent: true, opacity: .45 }), false); gh.position.copy(b.position).y += .13; L.add(gh); st.ghosts.push(gh); if (shot) L.result(name + ' · ' + L.AR((shot * .25).toFixed(2)) + ' ث', L.AR((acc * shot * .25).toFixed(2)) + ' م/ث'); shot++; L.SND.tick(); }
  }, 'lin');
  const vEnd = acc * T; await L.tw(b, L.v3(2.9, .0, 0), null, Math.max(.25, (2.9 - b.position.x) / 2 / vEnd), 'lin'); L.SND.thud();
  L.result(name + ' · التسارع', L.AR(acc.toFixed(2)) + ' م/ث²');
}
