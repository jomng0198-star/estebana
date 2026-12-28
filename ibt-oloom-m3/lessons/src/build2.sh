#!/bin/sh
# يبني player2.js: الرأس الجديد + المحاكاة من player.js (مع رسم بعرض أدنى ٥٦٠ يُصغَّر على الجوال)
cd "$(dirname "$0")/.."
python3 - <<'PY'
src = open('player.js', encoding='utf-8').read().split('\n')
sims = '\n'.join(src[121:430])
old_setup = sims[sims.index('function setup(cv) {'):sims.index('function loop(')]
new_setup = '''function setup(cv) {
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.max(300, r.width), h = Math.max(200, r.height);
  const k = w < 560 ? w / 560 : 1; cv._k = k;
  cv.width = w * d; cv.height = h * d;
  const x = cv.getContext('2d'); x.setTransform(d * k, 0, 0, d * k, 0, 0); return { x, W: w / k, H: h / k };
}
'''
sims = sims.replace(old_setup, new_setup)
sims = sims.replace('mx = e.clientX - r.left, my = e.clientY - r.top', 'mx = (e.clientX - r.left) / (cv._k || 1), my = (e.clientY - r.top) / (cv._k || 1)')
sims = sims.replace('[p.clientX - r.left, p.clientY - r.top]', '[(p.clientX - r.left) / (cv._k || 1), (p.clientY - r.top) / (cv._k || 1)]')
assert sims.count('cv._k || 1') == 4, 'pointer patch'
open('player2.js', 'w', encoding='utf-8').write(open('src/head2.js', encoding='utf-8').read() + sims + '\ngo(0);\nintro();\n})();\n')
PY
