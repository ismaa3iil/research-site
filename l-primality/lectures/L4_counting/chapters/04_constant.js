/* Chapter 4 (beats 4.1-4.10, activities A2, A3): the conjectured constant 105 zeta(3) / (8 pi^2). */
LP.chapter('04_constant', { title: 'The constant 105 \u03b6(3) / (8\u03c0\u00b2)', subtitle: 'local factors, a triangle, and a slow approach', kicker: 'Chapter 4' }, s => {
  const { C, util: U } = LP; const L4 = LP.L4, g = LP.g, D = L4.D; const TP = D.two_primes;
  s.card({ hold: .5 });
  // ---------------------------------------------------------------- 4.1 the constant
  s.title('Which slope?');
  const c1 = LP.tex(String.raw`C_2 \;=\; \frac{\zeta(2)^2\,\zeta(3)}{2\,\zeta(6)}`, { x: 960, y: 330, size: 92 });
  const c2 = LP.tex(String.raw`C_2 \;=\; \pt{g}{\cgood{\frac{\zeta(2)}{2}}} \cdot \pt{v}{\cphi{\frac{\zeta(2)\,\zeta(3)}{\zeta(6)}}}`, { x: 960, y: 330, size: 92 });
  const c3 = LP.tex(String.raw`= \frac{105\,\zeta(3)}{8\pi^2} = \cn{1.598544\ldots}`, { x: 960, y: 590, size: 84 });
  const tg = LP.surround(c2.part('g'), { color: C.L, pad: 14 }), tv = LP.surround(c2.part('v'), { color: C.phi, pad: 14 });
  s.say('Linear, but with which slope? {@c}Paper B conjectures one exact constant: zeta of two squared, times zeta of three, over twice zeta of six. {@eq}That equals one hundred and five times zeta of three, over eight pi squared: {@num}about one point five nine eight five.');
  s.play(LP.write(c1, { dur: 1.6 }), { at: 'c', offset: -1.6 });
  s.play(LP.morph(c1, c2, { dur: 1.2 }));
  s.play(LP.create(tg, tv, { lag: .3, dur: .6 }));
  s.play(LP.write(c3, { dur: 1.4 }), { at: 'eq' });
  s.play(LP.indicate(c3, { color: C.n, scale: 1.06 }), { at: 'num' });
  s.badge('CONJECTURE', 'paper B, Conj. 1.3');
  s.clear();
  // ---------------------------------------------------------------- 4.2 the cube of residues mod 3
  s.title('One small prime at a time');
  const dies = (l, h, u, v) => (h * u + 1) % l === 0 || (h * v + 1) % l === 0 || (u % l === 0 && v % l === 0);
  const cube = (l, o) => LP.custom((ctx, p, t) => {
    const A = ctx.globalAlpha, S = p.S, a = p.rot + .35 * t * p.spin, ca = Math.cos(a), sa = Math.sin(a), tilt = .5;
    const pts = []; for (let h = 0; h < l; h++) for (let u = 0; u < l; u++) for (let v = 0; v < l; v++) { const X = (u - (l - 1) / 2) * S, Z = (v - (l - 1) / 2) * S, Y = (h - (l - 1) / 2) * S; const x = X * ca - Z * sa, z = X * sa + Z * ca; pts.push({ h, u, v, x, y: -Y * .95 + z * tilt * .5, z, dead: dies(l, h, u, v) }); }
    pts.sort((q, r) => q.z - r.z);
    for (const q of pts) for (const r2 of pts) { if (p.lat <= 0 || q.dead || r2.dead) continue; const dd = Math.abs(q.h - r2.h) + Math.abs(q.u - r2.u) + Math.abs(q.v - r2.v); if (dd !== 1 || q.z > r2.z) continue; ctx.globalAlpha = A * .35 * p.lat * (1 - p.kill * .3); g.line(ctx, q.x, q.y, r2.x, r2.y, { color: C.n, width: 2 }); }
    for (const q of pts) { const k = q.dead ? p.kill : 0; ctx.globalAlpha = A * (1 - .85 * k) * U.clamp(p._draw * 1.5); const r = p.r * (1 + q.z / (S * l * 2.2)); g.dot(ctx, q.x, q.y + k * 120, r, q.dead && p.kill > 0 ? U.mix(C.n, C.bad, U.clamp(p.kill * 3)) : C.n, q.dead ? 0 : .5 * p.kill); }
    ctx.globalAlpha = A * U.clamp(p._draw * 2 - 1); const L0 = (l - 1) / 2 * S + 60; g.text(ctx, '<d>u</d>', L0 * ca + 30, L0 * .25 * sa + 30, { size: 34 }); g.text(ctx, '<d>h</d>', -L0 - 40, -L0, { size: 34 }); g.text(ctx, '<d>v</d>', -L0 * sa - 40, L0 * ca * .25 + 40, { size: 34 });
    ctx.globalAlpha = A;
  }, Object.assign({ x: 620, y: 560, w: 600, h: 600, S: 170, r: 24, rot: .6, spin: .5, kill: 0, lat: 1, live: true }, o));
  const cb = cube(3, {});
  const surv = l => { let k = 0; for (let h = 0; h < l; h++) for (let u = 0; u < l; u++) for (let v = 0; v < l; v++) if (!dies(l, h, u, v)) k++; return k; };
  const kc = LP.counter({ x: 1450, y: 520, value: 27, size: 120, color: C.n }); const kl = LP.text('of 27 classes survive', { x: 1450, y: 630, size: 38, color: C.dim });
  const rules = LP.text('a class dies if  <bad>3 | hu + 1</bad>,  or  <bad>3 | hv + 1</bad>,\nor  <bad>3 | u and 3 | v</bad>', { x: 1450, y: 820, size: 34 });
  s.say('Where does each factor come from? {@rand}Think of a triple h, u, v as random, and check divisibility by one small prime ell at a time. {@ask}For each ell we ask: how many of the ell cubed residue classes survive?');
  s.play(LP.create(cb, { dur: 1.5 }), { at: 'rand' });
  s.play(LP.fadeIn(rules, { from: 'right' }), LP.fadeIn(kc, kl), { at: 'ask' });
  s.play(cb.to({ kill: 1 }, { dur: 2 }), LP.count(kc, surv(3), { dur: 2 }));
  // ---------------------------------------------------------------- 4.3 the local factor
  const lf = LP.tex(String.raw`\frac{(\ell-1)(\ell^2-\ell+1)}{\ell^3}\Bigl(1-\frac1\ell\Bigr)^{-2} \;=\; 1+\frac{1}{\ell(\ell-1)}`, { x: 1300, y: 260, size: 58 });
  const rowsT = [2, 3, 5, 7].map(l => { const sv = surv(l); return [String(l), String(sv), (sv / l ** 3 / (1 - 1 / l) ** 2).toFixed(4).replace(/0+$/, '').replace(/\.$/, '')]; });
  const tab = LP.table({ rows: [['\u2113', 'survivors', 'factor']].concat(rowsT), x: 1380, y: 640, colW: [110, 200, 200], rowH: 66, size: 38, colColors: [C.n, C.text, C.phi] });
  s.say('The survivors number {@sv}ell minus one, times ell squared minus ell plus one. {@two}Two random integers both escape ell with chance one minus one over ell, squared. {@div}Divide, and each prime contributes one plus one over ell times ell minus one.');
  s.play(LP.fadeOut(kc, kl, rules, { dur: .4 }), cb.to({ x: 420, S: 130, r: 20 }, { dur: 1 }));
  s.play(LP.write(lf, { dur: 2 }), { at: 'two', offset: -1.5 });
  s.play(tab.reveal({ lag: .25 }), { at: 'div' });
  s.badge('HEURISTIC', 'local counts exact: c03');
  // ---------------------------------------------------------------- A2 local factor lab
  L4.act(s, {
    id: 'local-factor-lab', title: 'Local factor lab',
    prompt: 'Pick a prime <n>\u2113</n> and a slice <d>h</d> \u2261 const (mod \u2113) of the cube; the grid shows the classes (<d>u</d>, <d>v</d>). <b>In the slice h \u2261 0, which classes die?</b>',
    controls: [
      { type: 'buttons', id: 'l', label: 'prime <n>\u2113</n>', options: [2, 3, 5, 7], value: 3 },
      { type: 'stepper', id: 'h', label: 'slice <d>h</d> mod \u2113', min: 0, max: 6, value: 0 },
      { type: 'toggle', id: 'show', label: 'show the dead classes', value: false, names: ['hidden', 'shown'] },
    ],
    demo: (dm, v) => {
      const l = v.l, h = v.h % l;
      const grid = LP.custom((ctx, p) => {
        const S = Math.min(110, 640 / l), x0 = -(l - 1) * S / 2, y0 = -(l - 1) * S / 2;
        for (let u = 0; u < l; u++) for (let w = 0; w < l; w++) { const dead = dies(l, h, u, w); const x = x0 + u * S, y = y0 + (l - 1 - w) * S; g.panel(ctx, x - S * .44, y - S * .44, S * .88, S * .88, { r: 10, fill: v.show && dead ? U.rgba(C.bad, .35) : U.rgba(C.n, .14), stroke: v.show && dead ? C.bad : U.rgba(C.n, .5) }); g.text(ctx, `${u},${w}`, x, y, { size: Math.min(34, S * .3), color: v.show && dead ? C.bad : C.n }); }
        g.text(ctx, '<d>u</d> \u2192', 0, (l + 1) * S / 2 + 20, { size: 51 }); g.text(ctx, '<d>v</d> \u2191', x0 - S * .9, 0, { size: 51, anchor: 'r' });
      }, { x: 700, y: 540, w: 800, h: 800 });
      let tot = 0; for (let hh = 0; hh < l; hh++) for (let u = 0; u < l; u++) for (let w = 0; w < l; w++) if (!dies(l, hh, u, w)) tot++;
      let prod = 1; for (const q of [2, 3, 5, 7]) { if (q > l) break; prod *= 1 + 1 / (q * (q - 1)); }
      let sl = 0; for (let u = 0; u < l; u++) for (let w = 0; w < l; w++) if (!dies(l, h, u, w)) sl++;
      dm.add(grid);
      dm.add(LP.text(`slice h \u2261 ${h}: <n>${sl}</n> of ${l * l} survive`, { x: 1480, y: 340, size: 60 }));
      dm.add(LP.text(v.show ? `whole cube: <n>${tot}</n> of ${l ** 3} = (\u2113 \u2212 1)(\u2113\u00b2 \u2212 \u2113 + 1)` : 'whole cube: press <i>shown</i>', { x: 1480, y: 450, size: 54 }));
      dm.add(LP.text(`Euler product over \u2113 \u2264 ${l}: <phi>${prod.toFixed(4)}</phi>`, { x: 1480, y: 560, size: 54 }));
      dm.add(LP.text('over all primes: <phi>1.943596\u2026</phi>', { x: 1480, y: 650, size: 54, color: C.dim }));
    },
    readout: v => v.h >= v.l ? `<dim>slice ${v.h} is the same as slice ${v.h % v.l}, since h is taken mod \u2113</dim>` : '',
    choices: ['only (u, v) = (0, 0)', 'every class with u \u2261 0 or v \u2261 0', 'none', 'the diagonal u = v'],
    answer: 0,
    feedback: ['Yes: with h \u2261 0, hu + 1 \u2261 1 and hv + 1 \u2261 1 never vanish, so only the gcd condition kills (0, 0). In every other slice u and v must each avoid one non-zero class.', 'Look again: hu + 1 \u2261 1 when h \u2261 0.', 'One class does die: u \u2261 v \u2261 0 makes gcd(u, v) divisible by \u2113.', 'The diagonal has nothing special here.'],
    hold: 1.5,
  });
  s.clear();
  // ---------------------------------------------------------------- 4.4 the Euler product: Titchmarsh's constant
  s.title('Multiply over all primes');
  const P = NT.primesUpTo(100000); const run = []; let pr = 1; for (const l of P) { pr *= 1 + 1 / (l * (l - 1)); run.push(pr); }
  const axE = LP.axes({ x: 800, y: 560, w: 1160, h: 480, xr: [2, 1e5], yr: [1.4, 2], xlog: true, ystep: .1, yfmt: v => v.toFixed(1), xlabel: 'primes \u2113 up to', ylabel: 'running product', size: 30 });
  const firsts = [[2, 1.5], [3, 1.75], [5, 1.8375], [7, 1.8813]].map(([l, v]) => LP.text(v.toFixed(4).replace(/0+$/, ''), { x: axE.p(l, v)[0] + 8, y: axE.p(l, v)[1] - 30, size: 28, color: C.phi }));
  const val = LP.tex(String.raw`\frac{\zeta(2)\,\zeta(3)}{\zeta(6)} = \cphi{1.943596\ldots}`, { x: 1530, y: 300, size: 54 });
  const tn = LP.note('$\\sum_{p \\le x} \\tau(p-1) \\sim \\frac{\\zeta(2)\\zeta(3)}{\\zeta(6)}\\, x$\nsmall index: <n>p</n> \u2212 1 and <n>q</n> \u2212 1 share a large divisor', { x: 1530, y: 610, w: 640, title: 'Titchmarsh divisor problem', color: C.phi, size: 32 });
  s.say('Multiply over all primes {@z}and you get zeta of two, times zeta of three, over zeta of six, about one point nine four three six. {@t}It is the constant of Titchmarsh\u2019s divisor problem, because small index means that p minus one and q minus one share a large divisor.');
  s.play(LP.create(axE, { dur: .7 }));
  const eser = axE.series(P.map((l, i) => [l, run[i]]).filter((q, i) => i < 60 || i % 40 === 0), { color: C.phi, width: 4 });
  const lim = axE.plot(() => TP.titchmarsh, { color: C.phi, width: 2, dash: [10, 8] });
  s.remove(eser, lim);
  s.play(LP.create(eser, { dur: 2 }), LP.fadeIn(firsts, { lag: .25 }));
  s.play(LP.create(lim, { dur: .6 }), LP.write(val, { dur: 1 }), { at: 'z' });
  s.play(LP.indicate(val, { color: C.phi, scale: 1.06 }));
  s.play(LP.create(tn, { dur: .9 }), { at: 't' });
  s.badge('LITERATURE', 'Titchmarsh divisor problem');
  s.clear();
  // ---------------------------------------------------------------- 4.5 the triangle of exponents
  s.title('The second factor: a triangle');
  const SQ = { x: 560, y: 560, S: 600 };
  const tri = LP.custom((ctx, p) => {
    const S = SQ.S, x0 = -S / 2, y0 = S / 2, A = ctx.globalAlpha; const X = a => x0 + a * S, Y = b => y0 - b * S;
    g.line(ctx, x0, y0, x0 + S * p._draw, y0, { color: C.dim, width: 3 }); g.line(ctx, x0, y0, x0, y0 - S * p._draw, { color: C.dim, width: 3 });
    ctx.strokeStyle = U.rgba(C.dim, .6); ctx.lineWidth = 2; ctx.strokeRect(x0, y0 - S, S * p._draw, S * p._draw);
    g.text(ctx, '\u03b1   <dim>(u = D\u1d45)</dim>', X(.5), y0 + 50, { size: 32 }); g.text(ctx, '\u03b2', x0 - 40, Y(.5), { size: 36 }); g.text(ctx, '0', x0 - 20, y0 + 26, { size: 28, color: C.dim }); g.text(ctx, '1', X(1), y0 + 26, { size: 28, color: C.dim }); g.text(ctx, '1', x0 - 24, Y(1), { size: 28, color: C.dim });
    if (p.fill > 0) { const N = 60; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = (i + .5) / N, b = (j + .5) / N; if (!(a < b && a + b < 1)) continue; if (b > p.fill) continue; const f = 1 / ((1 - a) * (1 - b)); ctx.fillStyle = U.mix(U.rgba(C.L, .35), C.n, U.clamp((f - 1) / 3)); ctx.fillRect(X(i / N), Y((j + 1) / N), S / N + .5, S / N + .5); } }
    ctx.globalAlpha = A * U.clamp(p.fill * 2); g.line(ctx, X(0), Y(0), X(.5), Y(.5), { color: C.L, width: 3 }); g.line(ctx, X(.5), Y(.5), X(0), Y(1), { color: C.L, width: 3 });
    g.text(ctx, '<L>\u03b1 < \u03b2</L>', X(.33), Y(.2), { size: 30 }); g.text(ctx, '<L>\u03b1 + \u03b2 < 1</L>', X(.42), Y(.78), { size: 30, anchor: 'l' }); ctx.globalAlpha = A;
  }, { x: SQ.x, y: SQ.y, w: SQ.S + 120, h: SQ.S + 120, fill: 0 });
  const wt = LP.text('each prime of size $D^{\\alpha}$ weighs $1/\\log p$: the integrand is $\\frac{1}{(1-\\alpha)(1-\\beta)}$', { x: 1390, y: 330, size: 34, maxWidth: 820 });
  const it = LP.tex(String.raw`\iint \frac{d\alpha\,d\beta}{(1-\alpha)(1-\beta)} = \frac{\pi^2}{12} = \cgood{\frac{\zeta(2)}{2}} = 0.822467\ldots`, { x: 1340, y: 560, size: 54 });
  const gtile = LP.tex(String.raw`\cgood{\frac{\zeta(2)}{2}}`, { x: 1340, y: 800, size: 80 }); const gfr = LP.surround(gtile, { color: C.L, pad: 16 });
  s.say('The second factor is pure geometry. {@w}Each prime is worth one over its logarithm, {@tri}and the condition index at most D becomes a triangle of exponents. {@int}Integrating over that triangle gives pi squared over twelve, which is zeta of two over two.');
  s.play(LP.create(tri, { dur: 1 }));
  s.play(LP.fadeIn(wt), { at: 'w' });
  s.play(tri.to({ fill: 1 }, { dur: 2.2 }), { at: 'tri' });
  s.play(LP.write(it, { dur: 1.8 }), { at: 'int' });
  s.play(LP.fadeIn(gtile, { scale: .6 }), LP.create(gfr, { dur: .6 }), LP.indicate(gtile, { color: C.L }).delay(.5));
  s.clear();
  // ---------------------------------------------------------------- 4.6 fuse the tiles
  s.title('The heuristic constant');
  const tV = LP.tex(String.raw`\cphi{1.9436}`, { x: 520, y: 450, size: 96 }), tG = LP.tex(String.raw`\cgood{0.8225}`, { x: 1400, y: 450, size: 96 });
  const fV = LP.surround(tV, { color: C.phi, pad: 22 }), fG = LP.surround(tG, { color: C.L, pad: 22 });
  const res = LP.tex(String.raw`\cn{1.5985}`, { x: 960, y: 450, size: 130 });
  const chips = ['twin-prime type problem (small u, v)', 'moduli beyond Bombieri\u2013Vinogradov (large v)'].map(t => LP.text(t, { size: 32, color: C.bad, bg: U.rgba(C.bad, .12), bgStroke: U.rgba(C.bad, .7), pad: 14 }));
  const orbit = LP.tracker(0); chips.forEach((c, i) => c.bind({ x: t => 960 + 560 * Math.cos(orbit.at(t).v + i * Math.PI), y: t => 560 + 220 * Math.sin(orbit.at(t).v + i * Math.PI) }));
  s.say('Multiply the two factors: {@m}one point nine four three six times zero point eight two two five {@r}gives one point five nine eight five. {@h}It is a heuristic, not a proof: it needs twin-prime-type asymptotics and primes in progressions far beyond present reach.');
  s.play(LP.fadeIn(tV, tG, { lag: .2 }), LP.create(fV, fG, { dur: .6 }));
  s.play(LP.shift([tV, fV], 300, 0, { dur: 1 }), LP.shift([tG, fG], -300, 0, { dur: 1 }), { at: 'm' });
  s.play(LP.fadeOut(tV, tG, fV, fG, { dur: .4 }), LP.fadeIn(res, { scale: .3 }), { at: 'r' });
  s.play(LP.fadeIn(chips, { lag: .3 }), orbit.to({ v: Math.PI * 1.6 }, { dur: 9, ease: 'linear' }), { at: 'h' });
  s.badge('HEURISTIC', 'paper B, \u00a75.1');
  s.clear();
  // ---------------------------------------------------------------- 4.7 / A3 predict
  s.title('How close is the data?');
  const C2 = TP.C2;
  const axR = LP.axes({ x: 860, y: 560, w: 1250, h: 560, xr: [10, 1e10], yr: [0, 1.8], xlog: true, ystep: .2, yfmt: v => v.toFixed(1), xfmt: v => { const e = Math.round(Math.log10(v)); return (e <= 10 ? e % 2 === 0 : e % 10 === 0) ? '10' + U.sup(e) : ''; }, xlabel: 'D', ylabel: 'N\u2082*(D) / D', size: 30 });
  const tgt = axR.plot(() => C2, { color: C.d, width: 3, dash: [12, 8] });
  const tl = LP.text('<d>1.5985</d>', { x: axR.p(1e10, C2)[0] + 20, y: axR.p(1e10, C2)[1], size: 34, anchor: 'l' });
  const qm = LP.text('?', { x: axR.p(1e9, 1.2)[0], y: axR.p(1e9, 1.2)[1], size: 90, weight: 700, color: C.n });
  s.say('Pause and predict. The exact count has been pushed to an index of one billion. {@q}At that height, how close is N two star of D over D to one point five nine eight five? Within one percent, five percent, or further?');
  s.play(LP.create(axR, { dur: .8 }), LP.create(tgt, { dur: .8 }), LP.fadeIn(tl));
  s.play(LP.growIn(qm), { at: 'q' });
  s.play(LP.shift(qm, 0, -40, { dur: 1.5, ease: 'thereBack' }));
  s.play(LP.wiggle(qm, { dur: 1.2 }), LP.indicate(tgt, { color: C.d, scale: 1, dur: 1.2 }).delay(1.2), LP.indicate(tl, { color: C.d, scale: 1.25, dur: 1.2 }).delay(1.2));
  s.predict({ question: 'At D = 10\u2079, how close is N\u2082*(D)/D to 1.5985?', choices: ['within 1 %', 'within 5 %', 'further'], answer: 2, think: 3,
    feedback: ['Not that close: the approach is slow.', 'Still too optimistic.', 'Yes: 1.4075, about 12 % short.'] });
  // ---------------------------------------------------------------- 4.8 the slow approach
  const pts = TP.curve_exact_this_script.filter(q => q[0] >= 10).map(q => [q[0], q[1] / q[0]]);
  const curve = axR.series(pts, { color: C.n, width: 4 });
  const big = TP.paper_B_points.map(([x, n]) => [x, n / x]);
  const pdots = axR.scatter(big.map(q => [q[0], q[1], C.n, q[0] === 1e9 ? 12 : 8]), {});
  s.remove(curve, pdots);
  const labs = [[1e4, '1.1343'], [1e6, '1.3005'], [1e9, '1.4075']].map(([x, t]) => { const y = big.find(q => q[0] === x)[1]; const [X, Y] = axR.p(x, y); return LP.text(`<n>${t}</n>`, { x: X, y: Y + 44, size: 32 }); });
  const axG = LP.axes({ x: 1560, y: 830, w: 420, h: 170, xr: [1e3, 1e9], yr: [2, 3], xlog: true, ystep: .5, yfmt: v => v.toFixed(1), ylabel: '(1 \u2212 N\u2082*/(C\u2082D)) \u00b7 log D', size: 28, grid: false });
  const gp = axG.series(big.filter(q => q[0] >= 1e3).map(([x, r]) => [x, (1 - r / C2) * Math.log(x)]), { color: C.d, width: 4 });
  const gd = axG.scatter(big.filter(q => q[0] >= 1e3).map(([x, r]) => [x, (1 - r / C2) * Math.log(x), C.d, 7]), {});
  s.say('Further. {@one}At one billion the ratio is only one point four zero seven five, twelve percent short. {@creep}Watch it creep: one point one three at ten thousand, one point three at a million. {@gap}The gap shrinks like one over the logarithm of D.');
  s.play(LP.fadeOut(qm, { dur: .3 }), LP.create(pdots, { dur: .8 }), { at: 'one', offset: -.5 });
  s.play(LP.fadeIn(labs[2]), LP.indicate(labs[2], { color: C.n }));
  s.play(LP.create(curve, { dur: 3 }), LP.fadeIn(labs[0], labs[1], { lag: 1.2 }), { at: 'creep' });
  s.play(LP.create(axG, { dur: .5 }), LP.create(gp, gd, { dur: 1.2 }), { at: 'gap' });
  s.badge('COMPUTED', 'paper B to 10\u2079; c03 to 10\u2078');
  // ---------------------------------------------------------------- 4.9 extrapolation
  const ext = 1e40;
  const f1 = axR.plot(x => 1.6223 - 4.436 / Math.log(x), { color: U.rgba(C.base, .8), width: 3, x0: 1e6 });
  const f2 = axR.plot(x => 1.5886 - 3.295 / Math.log(x) - 9.501 / Math.log(x) ** 2, { color: U.rgba(C.phi, .9), width: 3, x0: 1e6 });
  s.remove(f1, f2);
  const a1 = LP.text('<base>limit 1.622</base>  (one correction term)', { x: 1260, y: 230, size: 32, anchor: 'l' }), a2 = LP.text('<phi>limit 1.589</phi>  (two correction terms)', { x: 1260, y: 280, size: 32, anchor: 'l' });
  s.say('Fitting the data with a one over log D correction {@a}gives a limit of about one point six two; with two correction terms, {@b}about one point five nine. {@c}The conjectured constant sits right between them. Consistent, but the data cannot pin it down better than two percent.');
  s.play(LP.fadeOut(axG, gp, gd, ...labs, { dur: .4 }), axR.to({ xr: [10, ext] }, { dur: 1.6 }));
  s.play(LP.create(f1, { dur: 1.2 }), LP.fadeIn(a1), { at: 'a' });
  s.play(LP.create(f2, { dur: 1.2 }), LP.fadeIn(a2), { at: 'b' });
  s.play(LP.indicate(tl, { color: C.d, scale: 1.3 }), LP.indicate(tgt, { color: C.d, scale: 1 }), { at: 'c' });
  s.badge('COMPUTED', 'fits by paper B, 10 points 10\u2076 \u2026 10\u2079');
  s.clear();
  // ---------------------------------------------------------------- 4.10 empty rows, odd and even rows
  s.title('Rows with d between 10\u2077 and 10\u2078');
  const shares = [25.6, 34.2, 23.6, 11.2, 4.0, 1.5];
  const hb = LP.barChart({ x: 640, y: 560, w: 760, h: 440, data: shares.map((v, i) => ({ label: i < 5 ? String(i) : '\u2265 5', value: v, color: i === 0 ? C.dim : C.d })), fmt: v => v.toFixed(1) + ' %', size: 32 });
  const hbl = LP.text('share of rows with g\u2082*(d) = 0, 1, 2, \u2026', { x: 640, y: 880, size: 32, color: C.dim });
  const oe = LP.barChart({ x: 1440, y: 430, w: 440, h: 260, data: [{ label: 'odd d', value: 1.746, color: C.d }, { label: 'even d', value: 1.018, color: U.rgba(C.d, .55) }], fmt: v => v.toFixed(3), size: 32 });
  const oel = LP.text('mean number of members', { x: 1440, y: 250, size: 30, color: C.dim });
  const pie = LP.custom((ctx, p) => { const R = 110, A = ctx.globalAlpha; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fillStyle = U.rgba(C.d, .25); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * .368 * p._draw); ctx.closePath(); ctx.fillStyle = C.d; ctx.fill(); ctx.globalAlpha = A * p.model; ctx.setLineDash([8, 6]); ctx.strokeStyle = C.text; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); const a = -Math.PI / 2 + 2 * Math.PI / 3; ctx.lineTo(Math.cos(a) * (R + 20), Math.sin(a) * (R + 20)); ctx.stroke(); ctx.setLineDash([]); g.text(ctx, 'model: 1/3', Math.cos(a) * (R + 30) - 10, Math.sin(a) * (R + 30) + 26, { size: 28, anchor: 'r' }); ctx.globalAlpha = A; g.text(ctx, '<d>even rows: 36.8 %</d>', 0, R + 46, { size: 32 }); }, { x: 1440, y: 790, w: 300, h: 300, model: 0 });
  s.say('About a quarter of all rows contain no product of two primes at all, {@oe}and odd rows are fuller than even ones, because an even index needs u and v both odd. {@mod}The model predicts the even rows get a third in the limit; so far, almost thirty-seven percent.');
  s.play(LP.create(hb, { dur: 1.6 }), LP.fadeIn(hbl));
  s.play(LP.indicate(hb, { color: C.dim, scale: 1.02 }));
  s.play(LP.create(oe, { dur: 1 }), LP.fadeIn(oel), { at: 'oe' });
  s.play(LP.create(pie, { dur: 1.2 }), { at: 'mod' });
  s.play(pie.to({ model: 1 }, { dur: .8 }));
  s.badge('COMPUTED', 'c03; the 1/3 limit is HEURISTIC');
});
