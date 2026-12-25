/* تجربة: قياس السرعة — سيارة لعبة على مسار مدرّج وساعة إيقاف ومنحنى المسافة-الزمن */
const U = 2; // كل وحدتين في المشهد = متر واحد
LAB.run({
  lesson: 'L05', title: 'مختبر الحركة والسرعة', unit: 'الحركة والزخم', color: '#0ea5e9',
  poster: 'السرعة المتوسطة', posterLines: ['السرعة = المسافة ÷ الزمن', 'ع = ف ÷ ز', 'الوحدة: متر/ثانية'],
  zone: { x: -2.2, z: .4, r: 1.6 }, dragY: 1,
  cam: { pos: [0, 4.4, 7.2], target: [0, .6, 0] },
  steps: [
    ['car', 'ضعي السيارة الزرقاء عند خط البداية', 'السيارة الزرقاء'],
    ['wind', 'اسحبي السيارة للخلف لتعبئة النابض', 'عبّئي النابض'],
    ['go', 'أفلتي السيارة وشغّلي ساعة الإيقاف', 'انطلقي!'],
    ['graph', 'ارسمي منحنى المسافة – الزمن', 'ارسمي المنحنى'],
    ['fast', 'جرّبي السيارة الحمراء الأسرع وقارني', 'السيارة الحمراء'],
  ],
  science: 'قطعت السيارة الزرقاء مسافات متساوية في أزمنة متساوية، فحركتها منتظمة وسرعتها = المسافة ÷ الزمن = ٢ م ÷ ٤ ث = ٠٫٥ م/ث. السيارة الحمراء أسرع (١ م/ث) فخطها على منحنى المسافة–الزمن أشد ميلاً؛ الميل يمثل السرعة.',
  quiz: [
    ['قطعت سيارة ٢ متر في ٤ ثوانٍ، ما سرعتها؟', ['٠٫٥ م/ث', '٨ م/ث', '٢ م/ث'], 0, 'ع = ف ÷ ز = ٢ ÷ ٤.'],
    ['ماذا يمثل ميل منحنى المسافة–الزمن؟', ['السرعة', 'التسارع', 'الكتلة'], 0, 'كلما زاد الميل زادت السرعة.'],
    ['الخط المستقيم المائل في منحنى المسافة–الزمن يعني…', ['سرعة ثابتة', 'جسماً ساكناً', 'تسارعاً متزايداً'], 0, 'مسافات متساوية في أزمنة متساوية.'],
  ],
  build(L) {
    const { KIT, M, std, metal, phy, v3, e3, Lc, THREE } = L, st = L.state;
    const X0 = -2.2; st.X0 = X0;
    const track = M(new THREE.BoxGeometry(4.9, .06, .9), std('#334155', { roughness: .8 })); track.position.set(X0 + 2.15, .03, .4); L.add(track);
    for (let i = 0; i < 24; i++) { const d = M(new THREE.BoxGeometry(.1, .005, .03), std('#ffffff'), false); d.position.set(X0 + .1 + i * .2, .065, .4); L.add(d); }
    const rl = KIT.ruler(4.2, U); rl.position.set(X0 + 2.1, 0, 1.0); L.add(rl);
    for (let i = 0; i <= 4; i++) { const x = X0 + i * U / 2 * 1; const g = M(new THREE.BoxGeometry(.04, .5, .04), phy(i === 0 ? '#22c55e' : i === 4 ? '#ef4444' : '#f59e0b'), true); g.position.set(x + i * 0, .25, -.1); L.add(g); const t = L.tag(L.AR(i * .5) + ' م', [x, .65, -.1], { size: .24, w: 180 }); }
    const fl = M(new THREE.PlaneGeometry(.05, .88), std('#22c55e'), false); fl.rotation.x = -Math.PI / 2; fl.position.set(X0, .07, .4); L.add(fl);
    const car = (c) => { const g = KIT.cart(c, { l: .55, w: .34 }); const cab = M(new THREE.BoxGeometry(.28, .14, .3), L.glass({ opacity: .6, color: L.Lc('#bfe7ff') })); cab.position.set(-.04, .39, 0); g.add(cab); g.scale.setScalar(.9); return g; };
    L.addTool('car', car('#2563eb'), [-2.6, 0, 1.75], .3);
    L.addTool('fast', car('#dc2626'), [2.6, 0, 1.75], -.3);
    // لوحة المنحنى
    const gb = new THREE.Group(); const fr = M(new THREE.BoxGeometry(2.3, 1.7, .06), phy('#ffffff', { roughness: .4 })); gb.add(fr);
    const tex = L.canvasTex(600, 440, () => { }); const face = M(new THREE.PlaneGeometry(2.2, 1.6), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), false); face.position.z = .035; gb.add(face);
    const leg = M(new THREE.CylinderGeometry(.03, .03, 1.2, 8), metal()); leg.position.set(0, -1.3, -.05); gb.add(leg);
    gb.position.set(2.75, 2.0, -1.6); gb.rotation.y = -.35; L.add(gb); st.tex = tex; st.series = [];
    st.draw = () => {
      const x = tex.userData.x, w = 600, h = 440, ox = 70, oy = 380, sx = 120, sy = 150; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#e5e7eb'; x.lineWidth = 1; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(ox + i * sx, oy); x.lineTo(ox + i * sx, 40); x.stroke(); } for (let j = 0; j <= 2; j++) { x.beginPath(); x.moveTo(ox, oy - j * sy); x.lineTo(w - 20, oy - j * sy); x.stroke(); }
      x.strokeStyle = '#111'; x.lineWidth = 3; x.beginPath(); x.moveTo(ox, 30); x.lineTo(ox, oy); x.lineTo(w - 15, oy); x.stroke();
      x.fillStyle = '#111'; x.font = '700 22px Tahoma'; x.textAlign = 'center'; for (let i = 0; i <= 4; i++) x.fillText(L.AR(i), ox + i * sx, oy + 26); for (let j = 0; j <= 2; j++) x.fillText(L.AR(j), ox - 22, oy - j * sy + 7);
      x.font = '800 24px "Baloo Bhaijaan 2",Tahoma'; x.fillText('الزمن (ث)', w - 80, h - 8); x.save(); x.translate(22, 150); x.rotate(-Math.PI / 2); x.fillText('المسافة (م)', 0, 0); x.restore();
      st.series.forEach(s => { x.strokeStyle = s.c; x.fillStyle = s.c; x.lineWidth = 5; x.beginPath(); s.pts.forEach(([t, d], i) => { const X = ox + t * sx, Y = oy - d * sy; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.stroke(); s.pts.forEach(([t, d]) => { x.beginPath(); x.arc(ox + t * sx, oy - d * sy, 7, 0, 7); x.fill(); }); });
      tex.needsUpdate = true;
    };
    st.draw(); st.watch = 0; L.gauge([['ساعة الإيقاف', '٠٫٠ ث'], ['المسافة', '٠ م']]);
  },
  act: {
    async car(L, g) { L.SND.pick(); await L.tw(g, L.v3(L.state.X0 - .3, .6, .4), L.e3(0, 0, 0), .7); await L.tw(g, L.v3(L.state.X0 - .3, .06, .4), null, .3); L.SND.place(); L.say('السيارة عند خط البداية (٠ م).', 'ok'); },
    async wind(L) { const g = L.tools.car; for (let i = 0; i < 6; i++) { L.SND.tick(); await L.tw(g, L.v3(L.state.X0 - .3 - .05 * (i + 1), .06, .4), null, .12); } L.say('النابض جاهز! السيارة ستتحرك بسرعة ثابتة تقريباً.', 'ok'); },
    async go(L) { await drive(L, L.tools.car, .5, '#2563eb', 'السيارة الزرقاء'); L.say('٢ متر في ٤ ثوانٍ ← السرعة = ٢ ÷ ٤ = ٠٫٥ م/ث.', 'ok'); },
    async graph(L) { const st = L.state; L.SND.pick(); st.series.push({ c: '#2563eb', pts: [] }); for (let t = 0; t <= 4; t++) { st.series[0].pts.push([t, t * .5]); st.draw(); L.SND.tick(); await L.wait(350); } L.SND.ding(); L.say('خط مستقيم مائل = سرعة ثابتة. الميل = ٠٫٥ م/ث.', 'ok'); },
    async fast(L, g) {
      const st = L.state; L.SND.pick(); const car = L.tools.car; L.tw(car, L.v3(car.position.x, .06, -.9), null, .6);
      await L.tw(g, L.v3(st.X0 - .3, .6, .4), L.e3(0, 0, 0), .7); await L.tw(g, L.v3(st.X0 - .3, .06, .4), null, .3); L.SND.place(); await L.wait(300);
      await drive(L, g, 1, '#dc2626', 'السيارة الحمراء'); st.series.push({ c: '#dc2626', pts: [] }); for (let t = 0; t <= 2; t++) { st.series[1].pts.push([t, t]); st.draw(); L.SND.tick(); await L.wait(300); }
      L.say('الحمراء قطعت ٢ م في ثانيتين: ١ م/ث. خطها أشد ميلاً لأنها أسرع.', 'ok');
    },
  },
});
async function drive(L, g, v, col, name) {
  const st = L.state, X0 = st.X0, T = 2 / v; L.SND.whoosh(.3); L.SND.roll(T);
  let marks = 0; await L.twv(0, T, T, t => {
    g.position.x = X0 - .3 + t * v * U; g.userData.wheels.forEach(w => w.rotation.y = -t * v * 20);
    const d = Math.min(2, t * v); L.gauge([['ساعة الإيقاف', L.AR(t.toFixed(1)) + ' ث'], ['المسافة', L.AR(d.toFixed(2)) + ' م']]);
    const m = Math.floor(d / .5 + 1e-6); if (m > marks) { marks = m; L.SND.tick(); L.result(name + ' · ' + L.AR(m * .5) + ' م', L.AR((m * .5 / v).toFixed(1)) + ' ث'); }
  }, 'lin');
  L.SND.thud(); L.gauge([['ساعة الإيقاف', L.AR(T.toFixed(1)) + ' ث'], ['السرعة', L.AR(v.toFixed(1)) + ' م/ث']]);
}
