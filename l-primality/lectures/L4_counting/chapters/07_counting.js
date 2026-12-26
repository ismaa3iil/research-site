/* Chapter 7 (beats 7.1-7.3): the counting bound for E(d). */
LP.chapter('07_counting', { title: 'Counting everything: the bound for e(d)', subtitle: 'any number of prime factors', kicker: 'Chapter 7' }, s => {
  const { C, util: U } = LP; const L4 = LP.L4, g = LP.g, D = L4.D;
  s.card({ hold: .5 });
  const Mof = d => 2 ** Math.floor(Math.log2(d - 1));
  // ---------------------------------------------------------------- 7.1 the bound
  s.title('All members of a line together');
  const fb = LP.tex(String.raw`\log e(\cd{d}) \;\le\; \frac{\pt{M}{M}}{2}\Bigl(\log \cd{d} + \log\log \cd{d} + O(1)\Bigr)`, { x: 960, y: 290, size: 76 });
  const mdef = LP.text('<lam>M</lam> = the largest power of 2 below <d>d</d>', { x: 960, y: 430, size: 40 });
  const stair = LP.custom((ctx, p) => {
    const W = 1400, H = 300, x0 = -W / 2, X = d => x0 + (d - 4) / 124 * W, Y = m => H / 2 - m / 64 * H, A = ctx.globalAlpha;
    g.line(ctx, x0, H / 2, x0 + W * p._draw, H / 2, { color: C.dim, width: 3 });
    for (const d of [4, 9, 17, 33, 65, 128]) { g.line(ctx, X(d), H / 2 - 6, X(d), H / 2 + 6, { color: C.dim, width: 2 }); g.text(ctx, String(d), X(d), H / 2 + 32, { size: 28, color: C.d }); }
    ctx.beginPath(); let first = true; for (let d = 4; d <= 4 + 124 * p.k; d += .25) { const m = Mof(Math.floor(d)); const x = X(d), y = Y(m); if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y); } ctx.strokeStyle = C.lam; ctx.lineWidth = 5; ctx.stroke();
    for (const [d, m] of [[9, 8], [17, 16], [33, 32], [65, 64]]) if (p.k * 124 + 4 >= d) g.text(ctx, `<lam>M = ${m}</lam>`, X(d) + 8, Y(m) - 24, { size: 28, anchor: 'l' });
    g.text(ctx, '<d>d</d>', x0 + W + 20, H / 2, { size: 32, anchor: 'l' }); ctx.globalAlpha = A;
  }, { x: 960, y: 720, w: 1500, h: 380, k: 0 });
  s.say('All members of a line together, any number of prime factors. {@weak}The size bound alone gives a weak count. {@b}Paper B and the toolbox do better: {@f}the logarithm of e of d is at most about d over two, times log d plus log log d, plus a constant.');
  s.play(LP.create(stair, { dur: .8 }));
  s.play(stair.to({ k: 1 }, { dur: 3, ease: 'linear' }), LP.fadeIn(mdef));
  s.play(LP.write(fb, { dur: 1.8 }), { at: 'b' });
  s.play(LP.indicate(fb, { color: C.d, scale: 1.04 }), { at: 'f' });
  s.play(LP.indicate(fb.part('M'), { color: C.lam, scale: 1.4 }));
  s.badge('PROVED', 'paper B, Thm 1.6a; toolbox');
  s.clear();
  // ---------------------------------------------------------------- 7.2 the idea: prefixes square at every step
  s.title('The idea: walk through the primes, smallest first');
  const levels = [['p\u2081 < s\u00b7d', 1], ['p\u2082 < s\u00b7d\u00b7p\u2081', 3], ['p\u2083 < s\u00b7d\u00b7Q\u2082', 7], ['Q\u2096 < s\u00b7d\u00b7Q\u2096\u208b\u2081\u00b2', 15]];
  const tree = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha; const rows = levels.length; const top = -p.h / 2 + 40, dy = 150;
    for (let r = 0; r < rows; r++) { const v = U.clamp(p.k * rows - r); if (v <= 0) continue; const y = top + r * dy; const n = Math.min(64, 2 ** levels[r][1]); const w = Math.min(820, 30 * 2 ** (r * 1.25)); ctx.globalAlpha = A * v;
      for (let i = 0; i < Math.min(n, 48); i++) { const x = -w / 2 + (Math.min(n, 48) > 1 ? i * w / (Math.min(n, 48) - 1) : w / 2); if (r) { const pi = Math.floor(i / Math.max(1, Math.min(48, n) / Math.min(48, 2 ** levels[r - 1][1]))); const pw = Math.min(820, 30 * 2 ** ((r - 1) * 1.25)); const pn = Math.min(48, 2 ** levels[r - 1][1]); const px = -pw / 2 + (pn > 1 ? Math.min(pi, pn - 1) * pw / (pn - 1) : pw / 2); g.line(ctx, px - 200, y - dy + 14, x - 200, y - 14, { color: U.rgba(C.n, .25), width: 1.5 }); } g.dot(ctx, x - 200, y, 6, C.n); }
      g.text(ctx, levels[r][0], -720, y, { size: 34, anchor: 'l', color: C.n }); g.text(ctx, ['log Q\u2081 \u2248 <lam>1</lam> \u00d7 log(sd)', 'log Q\u2082 \u2248 <lam>3</lam> \u00d7 log(sd)', 'log Q\u2083 \u2248 <lam>7</lam> \u00d7 log(sd)', 'log Q\u2096 \u2248 <lam>2\u1d4f \u2212 1</lam> \u00d7 log(sd)'][r], 720, y, { size: 34, anchor: 'r' }); }
    ctx.globalAlpha = A * p.dom; const y = top + rows * dy - 10; g.panel(ctx, -320, y - 34, 240, 68, { r: 10, fill: C.panel2, stroke: C.n }); g.line(ctx, -200, y - 28, -200, y + 28, { color: C.n, width: 3 }); g.dot(ctx, -260, y, 9, C.n); g.dot(ctx, -140, y, 9, C.n); g.text(ctx, 'last two primes: a divisor pair of <n>T</n>', -40, y, { size: 32, anchor: 'l' });
    ctx.globalAlpha = A;
  }, { x: 960, y: 560, w: 1700, h: 760, k: 0, dom: 0 });
  const exT = LP.tex(String.raw`\text{exponent } 2^{s-2},\qquad 2^{s-1} \le \cd{d}-1 \;\Longrightarrow\; \text{about } \frac{\cd{d}}{2}`, { x: 960, y: 960, size: 50 });
  s.say('The idea: walk through the primes from smallest to largest. {@each}Each new prime is bounded by roughly d times the product of those before, {@sq}so the possible prefixes square at every step. {@last}The last two primes cost almost nothing: they come from a divisor pair.');
  s.play(tree.to({ k: .25 }, { dur: 1.6 }), LP.fadeIn(tree));
  s.play(tree.to({ k: 1 }, { dur: 3.2, ease: 'linear' }), { at: 'sq', offset: -.8 });
  s.play(tree.to({ dom: 1 }, { dur: .8 }), { at: 'last' });
  s.play(LP.write(exT, { dur: 1.4 }));
  s.clear();
  // ---------------------------------------------------------------- 7.3 compare with the truth
  s.title('Bound versus truth, d \u2264 128   (in decimal digits)');
  const ax = LP.axes({ x: 880, y: 580, w: 1260, h: 580, xr: [4, 128], yr: [0, 100], xstep: 16, ystep: 20, xlabel: 'd', ylabel: 'decimal digits', size: 30 });
  const e = D.row_sizes.e_through_128;
  const cnt = d => Mof(d) / 2 * (Math.log(d) + Math.log(Math.log(d))) / Math.LN10, sz = d => 2 * Mof(d) * Math.log(Mof(d) + 1) / Math.LN10;
  const stp = f => { const o = []; for (let d = 4; d <= 128; d++) { o.push([d - .5, f(d)]); o.push([d + .5, f(d)]); } return o; };
  const ann = LP.text('<bad>e(61) = 12</bad>: the truth hugs the floor', { x: 1300, y: 760, size: 32 });
  const l61 = LP.text('<lam>10\u00b3\u2078\u2027\u2074</lam> at d = 61', { x: ax.p(61, 38.4)[0] - 20, y: ax.p(61, 38.4)[1] - 40, size: 32, anchor: 'r' });
  const l97 = LP.text('<dim>size bound: 97.2 digits</dim>', { x: ax.p(61, 97.2)[0] - 20, y: ax.p(61, 97.2)[1] + 34, size: 30, anchor: 'r' });
  const x4 = LP.text('<n>\u00d7 4</n>', { x: ax.p(64, 68)[0] + 30, y: ax.p(64, 68)[1], size: 48, weight: 700, anchor: 'l' });
  s.say('Compare with the truth. {@r61}Row sixty-one has twelve members. {@bd}The bound, ignoring its constant, allows about ten to the thirty-eighth. {@gen}Enormously generous, yet the bound has an exponent four times smaller than the size bound, {@four}and that factor four will matter in a minute.');
  s.play(LP.create(ax, { dur: .8 }));
  const dots = ax.scatter(e.map((v, i) => [i + 1, v > 0 ? Math.log10(v) : 0, v > 0 ? C.bad : C.faint, 6]).filter(q => q[0] >= 4), {});
  const pink = ax.series(stp(cnt), { color: C.lam, width: 5 });
  const dim = ax.series(stp(sz), { color: C.dim, width: 4, dash: [10, 8] });
  s.remove(dots, pink, dim);
  const arr = LP.arrow(ax.p(64, 95), ax.p(64, 40), { color: C.n, width: 4 });
  s.play(LP.create(dots, { dur: 1.5 }), LP.fadeIn(ann).delay(.6), { at: 'r61' });
  s.play(LP.create(pink, { dur: 1.8 }), LP.fadeIn(l61).delay(1.4), { at: 'bd' });
  s.play(LP.create(dim, { dur: 1.6 }), LP.fadeIn(l97).delay(1.2), { at: 'gen' });
  s.play(LP.create(arr, { dur: .6 }), LP.fadeIn(x4, { scale: .5 }), { at: 'four' });
  s.badge('PROVED', 'bounds; e(d): paper A, C');
});
