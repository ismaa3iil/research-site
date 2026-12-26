/* Chapter 5 (beats 5.1-5.3): three prime factors, the strata to 16384, the Euler equation as a search tree. */
LP.chapter('05_three_primes', { title: 'Three primes and beyond', subtitle: 'the rows fill up faster', kicker: 'Chapter 5' }, s => {
  const { C, util: U } = LP; const L4 = LP.L4, g = LP.g, D = L4.D, S = D.strata;
  s.card({ hold: .5 });
  // ---------------------------------------------------------------- 5.1 the four strata
  s.title('Members with index at most D, by number of prime factors');
  const ax = LP.axes({ x: 820, y: 580, w: 1180, h: 600, xr: [64, 16384], yr: [10, 1e6], xlog: true, ylog: true, xlabel: 'D', ylabel: 'count', size: 30 });
  const idx = S.D.map((x, i) => i).filter(i => S.D[i] >= 64);
  const ser = (key, f) => idx.map(i => [S.D[i], f ? f(i) : S[key][i]]);
  const curves = [
    ['N3', C.bad, 'N\u2083: three primes', 280260],
    ['N2star', C.d, 'N\u2082*: two primes', 18873],
    ['N2nonsf', C.dim, 'N\u2082 \u2212 N\u2082*: p\u1d43q\u1d47', 4901],
    ['N1', C.n, 'N\u2081: prime powers', 1946]];
  const labs = curves.map(([k, c, t, v]) => { const [X, Y] = ax.p(16384, v); return LP.text(`${t}   <b>${L4.group(v)}</b>`, { x: X + 24, y: Y, size: 30, color: c, anchor: 'l' }); });
  s.say('With three prime factors the rows fill up faster. {@srch}Every row up to sixteen thousand three hundred and eighty-four was searched completely, by two programs. {@dw}Three-prime members soon dwarf the rest: two hundred and eighty thousand, against nineteen thousand products of two primes.');
  s.play(LP.create(ax, { dur: .8 }));
  const ms = curves.map(([k, c]) => ax.series(ser(k), { color: c, width: 5 }));
  s.remove(...ms);
  s.play(LP.create(ms[3], { dur: 1.2 }), LP.fadeIn(labs[3]), LP.create(ms[2], { dur: 1.2 }).delay(.6), LP.fadeIn(labs[2]).delay(.6), { at: 'srch' });
  s.play(LP.create(ms[1], { dur: 1.4 }), LP.fadeIn(labs[1]));
  s.play(LP.create(ms[0], { dur: 1.8 }), LP.fadeIn(labs[0]).delay(1), { at: 'dw' });
  s.play(LP.indicate(labs[0], { color: C.bad, scale: 1.12 }));
  s.badge('COMPUTED', 'two programs, identical for d \u2264 2048');
  s.clear();
  // ---------------------------------------------------------------- 5.2 how fast? N3 / (D log^2 D)
  s.title('How fast does the three-prime count grow?');
  const ax2 = LP.axes({ x: 740, y: 580, w: 1020, h: 560, xr: [64, 1e6], yr: [0, .3], xlog: true, ystep: .05, xlabel: 'D', ylabel: 'N\u2083(D) / (D log\u00b2 D)', size: 30 });
  const q = LP.text('?', { x: ax2.p(3e5, .23)[0], y: ax2.p(3e5, .23)[1] - 40, size: 90, weight: 700, color: C.bad });
  const pts = [[64, '0.124'], [128, '0.146'], [512, '0.159'], [2048, '0.175'], [16384, '0.182']].map(([x, t]) => { const i = S.D.indexOf(x); const [X, Y] = ax2.p(x, S.N3_over_Dlog2D[i]); return LP.text(t, { x: X, y: Y + 40, size: 30, color: C.bad }); });
  const inset = LP.note('proved:  $N_3(D) \\le D^{2+o(1)}$\nthe true order is unknown', { x: 1540, y: 820, w: 520, title: 'what we can prove', color: C.bad, size: 32 });
  s.say('How fast? {@div}Divide by D times the square of log D. {@cr}The ratio creeps from zero point one four six at one hundred and twenty-eight to zero point one eight two. {@nk}Nobody knows the true order: proving even D squared is all we can do today.');
  s.play(LP.create(ax2, { dur: .8 }), { at: 'div', offset: -.4 });
  const rat = ax2.series(ser('N3_over_Dlog2D'), { color: C.bad, width: 5 });
  const qd = ax2.plot(x => .182 + .012 * Math.log(x / 16384), { color: U.rgba(C.bad, .5), width: 3, dash: [10, 10], x0: 16384 });
  s.remove(rat, qd);
  s.play(LP.create(rat, { dur: 3 }), LP.fadeIn(pts, { lag: .6 }), { at: 'cr', offset: -.5 });
  s.badge('COMPUTED', 'c04, from the complete rows');
  s.play(LP.create(qd, { dur: 1.2 }), LP.fadeIn(q), LP.create(inset, { dur: .8 }), { at: 'nk' });
  s.badge('OPEN', 'the order of N\u2083(D)');
  s.clear();
  // ---------------------------------------------------------------- 5.3 the Euler equation as a search tree
  s.title('Why one row can be bounded');
  const eu = LP.tex(String.raw`\cd{d}\,\ph(\cn{n}) = j\,(\cn{n}-1),\qquad 1 \le j \le \cd{d}-1`, { x: 960, y: 220, size: 70 });
  const tr = LP.tree({ label: 'row d', color: C.d, children: [{ label: 'j = 1' }, { label: 'j = 2', children: [{ label: 'p\u2081 = 3' }, { label: 'p\u2081 = 5', children: [{ label: 'T', color: C.n }] }, { label: 'p\u2081 = 7' }] }, { label: '\u2026' }, { label: 'j = d\u22121' }] }, { x: 560, y: 400, dx: 165, dy: 150, r: 48, size: 28 });
  const leaf = LP.tex(String.raw`T = (\Delta p_{s-1} - a)(\Delta p_s - a)`, { x: 1450, y: 560, size: 50 });
  const dom = LP.custom((ctx, p) => { const A = ctx.globalAlpha; for (let i = 0; i < 8; i++) { const v = U.clamp(p.k * 9 - i); if (v <= 0) continue; ctx.globalAlpha = A * v; const x = -280 + (i % 4) * 150, y = -40 + Math.floor(i / 4) * 90 + (1 - v) * 30; g.panel(ctx, x - 60, y - 30, 120, 60, { r: 8, fill: C.panel2, stroke: C.n }); g.line(ctx, x, y - 24, x, y + 24, { color: C.n, width: 2 }); g.dot(ctx, x - 30, y, 7, C.n); g.dot(ctx, x + 30, y, 7, C.n); } ctx.globalAlpha = A; }, { x: 1450, y: 720, w: 640, h: 220, k: 0 });
  const dl = LP.text('divisor pairs of <n>T</n> give the last two primes', { x: 1450, y: 860, size: 30, color: C.dim });
  const bnd = LP.tex(String.raw`e_2(\cd{d}),\ e_3(\cd{d}) \;\le\; \cd{d}\cdot \exp\!\Bigl(C\,\frac{\log \cd{d}}{\log\log \cd{d}}\Bigr)`, { x: 960, y: 960, size: 54 });
  const rec = LP.text('record: <bad>g\u2083(8641) = 158</bad>', { x: 1560, y: 380, size: 40, weight: 700 });
  s.say('The reason we can bound one row is the Euler equation: {@eq}d times phi of n equals j times n minus one, with j smaller than d. {@fix}Fix j and the small primes, {@two}and the last two primes come from factoring one number into two pieces.');
  s.play(LP.write(eu, { dur: 2.4 }));
  s.play(tr.grow({ per: .45 }), { at: 'fix' });
  s.play(LP.write(leaf, { dur: 1 }), dom.to({ k: 1 }, { dur: 1.6 }), LP.fadeIn(dom), LP.fadeIn(dl).delay(.8), { at: 'two' });
  s.play(LP.write(bnd, { dur: 1.4 }), LP.fadeIn(rec, { from: 'right' }).delay(.8));
  s.play(LP.indicate(rec, { color: C.bad, scale: 1.12 }));
  s.badge('PROVED', 'paper B, Thm 1.4');
});
