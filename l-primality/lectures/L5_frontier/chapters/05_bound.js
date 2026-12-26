/* Chapter 5 — Searching below a bound (B5.1 - B5.14, predict 2, activities A6, A7) */
LP.chapter('05_bound', { title: 'Searching below a bound', subtitle: 'the cofactor congruence, three programs, and the road to 10\u00b2\u2078', kicker: 'Chapter 5' }, s => {
  const { C, util: U } = LP; const L5 = LP.L5; const J = L5.J, GAP = L5.GAP;
  s.card({ hold: .6 });
  const F = x => U.fmt(x);

  // B5.1 — 29 classes resisted; the cut m p^t <= X
  s.title('29 classes resisted the complete search');
  const wall = U.range(29).map(i => { const r = Math.floor(i / 5), c = i % 5; return LP.rect({ x: 220 + c * 130, y: 260 + r * 90, w: 110, h: 64, r: 12, fill: '#16203a', stroke: C.d, width: 3 }); });
  const wq = wall.map(w => LP.text('<d>?</d>', { x: w.props.x, y: w.props.y, size: 36, weight: 700 }));
  const sk = LP.custom((ctx, p) => { const lv = [[0, -250]]; const pts = []; const rnd = U.rng(7); const draw = (x, y, depth, w) => { if (depth > 5) return; const k = depth < 2 ? 3 : 2; for (let i = 0; i < k; i++) { const nx = x + (i - (k - 1) / 2) * w, ny = y + 95; const clipped = ny < p.ceil; ctx.globalAlpha = clipped ? .18 : .8; LP.g.line(ctx, x, y, nx, ny, { color: clipped ? C.bad : C.dim, width: 2.5 }); LP.g.dot(ctx, nx, ny, 6, clipped ? C.bad : C.n); draw(nx, ny, depth + 1, w * .5); } }; ctx.globalAlpha = 1; LP.g.dot(ctx, 0, -250, 10, C.text); draw(0, -250, 0, 230); ctx.globalAlpha = 1; LP.g.line(ctx, -420, p.ceil - 300, 420, p.ceil - 300, { color: C.text, width: 3, dash: [12, 8] }); }, { x: 1420, y: 600, w: 860, h: 640, ceil: 700 });
  // the line is drawn at local y = ceil - 300; branches with local y > ceil - 300 are clipped (deeper = larger product)
  const skFn = (ctx, p) => { const top = -260; const line = p.ceil; const draw = (x, y, depth, w) => { if (depth > 4) return; const k = depth < 2 ? 3 : 2; for (let i = 0; i < k; i++) { const nx = x + (i - (k - 1) / 2) * w, ny = y + 110; const cut = ny > line; ctx.globalAlpha = (cut ? .2 : .85) * p._draw; LP.g.line(ctx, x, y, nx, ny, { color: cut ? C.bad : C.dim, width: 2.5 }); LP.g.dot(ctx, nx, ny, 6, cut ? C.bad : C.n); if (!cut) draw(nx, ny, depth + 1, w * .5); } }; LP.g.dot(ctx, 0, top, 10, C.text); draw(0, top, 0, 240); ctx.globalAlpha = 1; LP.g.line(ctx, -430, line, 430, line, { color: C.text, width: 3, dash: [12, 8] }); LP.g.text(ctx, 'X', 455, line, { size: 40, weight: 700 }); };
  sk.fn = skFn; sk.set({ ceil: 330 });
  const fX = LP.tex(String.raw`m\,\cn{p}^{\,t} \le X`, { x: 1420, y: 920, size: 60 });
  s.say('Even so, twenty-nine classes resisted. {@b}If we cannot search them to the end, we can still ask: is there any member below a bound X? {@m}A prefix with product m can then take a prime p only if m times p to the t is at most X.');
  s.play(LP.stagger(.04, ...wall.map((w, i) => LP.par(LP.create(w, { dur: .3 }), LP.fadeIn(wq[i], { dur: .2 })))));
  s.at('b');
  s.play(LP.create(sk, { dur: 1 }));
  s.play(sk.to({ ceil: 130 }, { dur: 2.2 }));
  s.at('m');
  s.play(LP.write(fX, { dur: .9 }), sk.to({ ceil: 60 }, { dur: 1.2 }));

  // B5.2 — the cost, and the idea
  s.say('That cut makes every class finite in practice, {@c}but the cost still more than triples with each factor of ten in X. {@b}The breakthrough was to read the Euler equation differently: not as an equation for primes, but as a congruence for the whole cofactor.');
  s.play(LP.fadeOut(wall, wq, sk, fX, s.titleMob, { dur: .5 }));
  s.title('Plain recursion with the size cut (second program)');
  const bc = LP.barChart({ x: 700, y: 560, w: 760, h: 420, size: 32, data: [{ label: 'X = 10\u00b2\u2070', value: 34.4, color: C.base }, { label: '10\u00b2\u00b9', value: 112.9, color: C.base }, { label: '10\u00b2\u00b2', value: 394.4, color: C.base }], fmt: v => v < 200 ? Math.round(v) + ' min' : (v / 60).toFixed(1) + ' h' });
  s.play(LP.create(bc, { dur: 1.4 }));
  const r1 = LP.text('\u00d73.3', { x: 572, y: 590, size: 36, color: C.d, weight: 700 }), r2 = LP.text('\u00d73.5', { x: 826, y: 490, size: 36, color: C.d, weight: 700 });
  s.at('c');
  s.play(LP.fadeIn(r1, r2, { lag: .3, from: 'down' }));
  const fc = LP.tex(String.raw`\cd{d}\,\ph(m)\,\ph(\pt{R}{\cn{R}}) = \cj{j}\,(m\pt{R2}{\cn{R}} - 1)`, { x: 1450, y: 560, size: 56 });
  s.at('b');
  s.play(LP.write(fc, { dur: 1.2 }));
  const bR = LP.surround(fc.part('R'), { color: C.n, pad: 8 }), bR2 = LP.surround(fc.part('R2'), { color: C.n, pad: 8 });
  const cof = LP.text('<n>R</n> = the whole cofactor', { x: 1450, y: 680, size: 38 });
  s.play(LP.create(bR, bR2, { dur: .5 }), LP.fadeIn(cof, { from: 'up' }));

  // B5.3 — the congruence n = 1 mod M
  s.say('Take the prefix eleven, seventeen, one hundred seven of our five-prime member. {@m}Its product m is twenty thousand and nine; the cofactor R is unknown. {@M}But the Euler equation forces n to be one, modulo a number M we can compute: here, eighty thousand five hundred sixty.');
  s.play(LP.fadeOut(bc, r1, r2, fc, bR, bR2, cof, s.titleMob, { dur: .5 }));
  s.title('Class (<d>76</d>, <phi>64</phi>, 1, <n>5</n>), prefix <n>11 \u00b7 17 \u00b7 107</n>');
  const barM = LP.rect({ x: 560, y: 260, w: 640, h: 80, r: 10, fill: U.rgba(C.n, .3), stroke: C.n, width: 3 });
  const barR = LP.custom((ctx, p) => { const w = p.w, h = p.h; ctx.save(); LP.g.rrect(ctx, -w / 2, -h / 2, w, h, 10); ctx.clip(); ctx.globalAlpha *= p._draw; ctx.fillStyle = U.rgba(C.n, .3 * p.solid); ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = U.rgba(C.n, .5 * (1 - p.solid)); ctx.lineWidth = 3; for (let x = -w / 2 - h; x < w / 2; x += 22) { ctx.beginPath(); ctx.moveTo(x, h / 2); ctx.lineTo(x + h, -h / 2); ctx.stroke(); } ctx.restore(); LP.g.rrect(ctx, -w / 2, -h / 2, w, h, 10); ctx.strokeStyle = C.n; ctx.lineWidth = 3; ctx.stroke(); }, { x: 1280, y: 260, w: 800, h: 80, solid: 0 });
  const tm = LP.text('<n>m = 11 \u00b7 17 \u00b7 107 = 20\u2009009</n>', { x: 560, y: 260, size: 38, weight: 600 });
  const tR = LP.text('<n>R = ?</n>', { x: 1280, y: 260, size: 40, weight: 700 });
  s.play(LP.create(barM, { dur: .6 }), LP.create(barR, { dur: .6 }).delay(.2));
  s.at('m');
  s.play(LP.fadeIn(tm), LP.fadeIn(tR).delay(.3));
  const fm = [String.raw`M_1 = \frac{a}{\gcd(a,\cj{j})} = 20\,140, \qquad a = 1\,288\,960`,
    String.raw`M_2 = \frac{\cd{d}\,\lam(m)}{\gcd(\cd{d}\,\lam(m),\,k^*)} = 80\,560, \qquad \lam(m) = 4240,\ k^* = \tfrac{64}{16} = 4`,
    String.raw`M = \operatorname{lcm}(M_1, M_2) = 80\,560`].map((src, i) => LP.tex(src, { x: 960, y: 430 + i * 130, size: 46 }));
  s.at('M');
  s.play(LP.stagger(.9, ...fm.map(f => LP.write(f, { dur: 1 }))));
  const fn1 = LP.tex(String.raw`\cn{n} \equiv 1 \pmod{M}`, { x: 960, y: 860, size: 72 });
  const srd = LP.surround(fn1, { color: C.L, pad: 18 });
  s.play(LP.write(fn1, { dur: .8 }), LP.create(srd).delay(.6));
  s.badge('PROVED', 'paper C, Prop. 4.1');

  // B5.4 — the haystack shrinks
  s.say('So R must be the inverse of m, modulo M: {@r}seventy-six thousand four hundred nine, plus a multiple of eighty thousand five hundred sixty. {@h}Below ten to the tenth, that leaves six candidates, instead of a quarter of a million odd numbers.');
  s.play(LP.fadeOut(...fm, fn1, srd, { dur: .5 }));
  const fr = LP.tex(String.raw`\cn{R} \equiv m^{-1} \pmod{M}, \qquad R_0 = 76\,409`, { x: 960, y: 440, size: 60 });
  s.play(LP.write(fr, { dur: 1 }));
  const NL = LP.numberLine({ x: 960, y: 700, len: 1500, min: 0, max: 499775, step: 100000, size: 30, fmt: v => F(v) });
  const cand = [76409, 156969, 237529, 318089, 398649, 479209];
  const haze = LP.custom((ctx, p) => { const rnd = U.rng(3); for (let i = 0; i < 1400; i++) { const x = -750 + 1500 * rnd(), y = -60 + 50 * rnd(); ctx.globalAlpha = .45 * p.v * p._draw; ctx.fillStyle = C.dim; ctx.fillRect(x, y, 2, 6); } }, { x: 960, y: 700, w: 1500, h: 140, v: 1 });
  const cnt = LP.counter({ x: 960, y: 870, value: 249887, size: 56, color: C.text, suffix: ' candidates' });
  s.at('r');
  s.play(LP.create(NL, { dur: .8 }), LP.create(haze, { dur: .8 }), LP.fadeIn(cnt));
  const ticks = cand.map(v => LP.dot({ x: NL.p(v)[0], y: 660, r: 12, color: C.n, halo: .8 }));
  s.at('h');
  s.play(haze.to({ v: 0 }, { dur: 2 }), LP.count(cnt, 6, { dur: 2, ease: 'out' }), LP.growIn(ticks, { lag: .15 }).delay(.6));
  const xlab = LP.text('R \u2264 X/m = 499\u2009775,   X = 10\u00b9\u2070', { x: 1500, y: 800, size: 32, color: C.dim });
  s.play(LP.fadeIn(xlab));
  s.badge('COMPUTED', 'checks/c4');

  // B5.5 — each candidate carries its phi
  s.say('Better still, each candidate arrives with its own phi. {@t}The third candidate is two hundred thirty-seven thousand five hundred twenty-nine, and the equation hands us its phi. {@s}If R is a product of two primes, x and y, then x plus y equals R minus phi plus one.');
  s.play(LP.fadeOut(fr, cnt, xlab, { dur: .4 }));
  const t3 = ticks[2];
  const t3l = LP.text('<n>R = 237\u2009529</n>', { x: NL.p(237529)[0], y: 590, size: 40, weight: 700 });
  s.at('t');
  s.play(LP.to(t3, { r: 20, glow: 20, y: 640 }, { dur: .6 }), LP.fadeIn(t3l, { from: 'down' }), LP.to(ticks.filter((_, i) => i !== 2), { opacity: .3 }, { dur: .5 }));
  const fphi = LP.tex(String.raw`\ph(\cn{R}) = \frac{b\,\cn{R} - \cj{j}}{a} = \frac{1\,280\,576 \cdot 237\,529 - 64}{1\,288\,960} = \cphi{235\,984}`, { x: 960, y: 450, size: 46 });
  s.play(LP.write(fphi, { dur: 1.6 }));
  const fs = LP.tex(String.raw`x + y = \cn{R} - \ph(\cn{R}) + 1 = 1546, \qquad x\,y = \cn{R}`, { x: 960, y: 850, size: 54 });
  s.at('s');
  s.play(LP.write(fs, { dur: 1.2 }));

  // B5.6 — the quadratic
  s.say('That is fifteen hundred forty-six. {@q}A quadratic with that sum and product R has discriminant twelve hundred squared, {@r}and roots one hundred seventy-three and one thousand three hundred seventy-three. {@m}The member reappears, without trying a single prime.');
  s.play(LP.fadeOut(fphi, NL, ticks, t3l, haze, { dur: .4 }), LP.to(fs, { y: 420, scale: .9 }, { dur: .6 }));
  const fq = LP.tex(String.raw`z^2 - 1546\,z + 237\,529 = 0`, { x: 700, y: 560, size: 56 });
  const fd = LP.tex(String.raw`1546^2 - 4 \cdot 237\,529 = 1\,440\,000 = 1200^2`, { x: 700, y: 700, size: 50 });
  s.at('q');
  s.play(LP.write(fq, { dur: .9 }), LP.write(fd, { dur: 1.2 }).delay(.6));
  const sq = LP.grid({ rows: 12, cols: 12, cell: 22, gap: 2, x: 1500, y: 640, fill: () => U.rgba(C.L, .5) });
  const sqL = LP.text('1200 \u00d7 1200', { x: 1500, y: 800, size: 34, color: C.L });
  s.play(LP.create(sq, { dur: 1 }), LP.fadeIn(sqL));
  const roots = [['173', 1120], ['1373', 1440]].map(([t, x]) => LP.dot({ x: 700, y: 820, r: 28, color: C.n, halo: 1, label: t, labelSize: 40, labelDir: 'down' }));
  s.at('r');
  s.play(LP.growIn(roots, { lag: .2 }), LP.shift(roots[0], -120, 0), LP.shift(roots[1], 120, 0));
  s.at('m');
  s.play(LP.moveTo(roots[0], 1130, 260, { dur: 1 }), LP.moveTo(roots[1], 1430, 260, { dur: 1 }), LP.fadeOut(tR, { dur: .4 }), barR.to({ solid: 1 }, { dur: .8 }).delay(.6));
  const full = LP.text('<n>n = 11 \u00b7 17 \u00b7 107 \u00b7 173 \u00b7 1373 = 4\u2009752\u2009717\u2009761</n>', { x: 960, y: 960, size: 42, weight: 600 });
  s.play(LP.fadeIn(full, { from: 'down' }));

  // B5.7 — the size bound by concavity
  s.say('A size bound sharpens the cut. {@c}By concavity, a cofactor of t primes must be roughly t to the t times larger than the old rule allowed. {@h}Here the square root of R must exceed three hundred seven, instead of one hundred fifty-four.');
  s.play(LP.fadeOut(fs, fq, fd, sq, sqL, roots, full, barM, barR, tm, { dur: .5 }));
  s.title('A sharper floor for the cofactor');
  const fj = LP.tex(String.raw`\prod_{i \le t} \Bigl(1 - \frac{1}{x_i}\Bigr) \;\le\; \bigl(1 - \cn{R}^{-1/t}\bigr)^{t}`, { x: 560, y: 300, size: 54 });
  const ax = LP.axes({ x: 560, y: 640, w: 700, h: 360, xr: [0, 4], yr: [-3, 0], xstep: 1, ystep: 1, xlabel: 'u', ylabel: 'log(1 \u2212 e\u207b\u1d58)', size: 28 });
  const cv = ax.plot(u => Math.log(1 - Math.exp(-u)), { color: C.L, width: 4, x0: .06 });
  const ch = ax.series([[.5, Math.log(1 - Math.exp(-.5))], [3, Math.log(1 - Math.exp(-3))]], { color: C.d, width: 3, dash: [10, 6] });
  s.play(LP.write(fj, { dur: 1.3 }));
  s.at('c');
  s.play(LP.create(ax, { dur: .7 }), LP.create(cv, { dur: 1.2 }).delay(.3), LP.create(ch, { dur: .6 }).delay(1.3));
  const nl2 = LP.numberLine({ x: 1420, y: 640, len: 700, min: 100, max: 550, step: 50, labelStep: 100, size: 30 });
  const mk = (v, col, lab, dy) => [LP.dot({ x: nl2.p(v)[0], y: 640, r: 12, color: col, halo: .6 }), LP.text(lab, { x: nl2.p(v)[0], y: 640 + dy, size: 32, color: col })];
  const o1 = mk(153.7, C.dim, 'old 153.7', -50), o2 = mk(307.0, C.L, 'new 307.0', -50), o3 = mk(487.4, C.n, 'true 487.4', -50);
  const sl = LP.text('<n>\u221aR</n>', { x: 1420, y: 520, size: 44 });
  s.at('h');
  s.play(LP.create(nl2, { dur: .7 }), LP.fadeIn(sl), LP.growIn(o1[0]).delay(.4), LP.fadeIn(o1[1]).delay(.4));
  s.play(LP.growIn(o2[0]), LP.fadeIn(o2[1]), LP.growIn(o3[0]).delay(.6), LP.fadeIn(o3[1]).delay(.6));
  const arrow = LP.arrow([nl2.p(153.7)[0], 700], [nl2.p(307)[0], 700], { color: C.L });
  s.play(LP.create(arrow));
  s.badge('PROVED', 'paper C, Lemma 4.2, Cor. 4.3');

  // B5.8 — compiled code and parallel jobs
  s.say('With three primes still to come, the program loops over the smallest of them {@c}and solves two linear congruences at once, in compiled code. {@j}Each class is split into jobs by its smallest prime, and the jobs run in parallel.');
  s.play(LP.fadeOut(fj, ax, nl2, o1, o2, o3, sl, arrow, s.titleMob, { dur: .5 }));
  s.title('Three primes to go: loop over the smallest');
  const pre = LP.text('<n>prefix m</n>  \u00b7', { x: 480, y: 280, size: 44, anchor: 'r' });
  const slots = U.range(3).map(i => LP.rect({ x: 580 + i * 150, y: 280, w: 120, h: 80, r: 12, fill: '#16203a', stroke: C.n, width: 3 }));
  const wTr = LP.tracker(0);
  const wl = LP.counter({ x: 580, y: 280, size: 36, color: C.n, value: 0 });
  const PR = [113, 127, 131, 137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191];
  wl.bind({ value: t => PR[Math.min(PR.length - 1, Math.floor(wTr.at(t).v))] });
  const cg = [LP.text('<n>w</n> | <n>R</n>', { x: 1300, y: 230, size: 42 }), LP.text('(<n>w</n> \u2212 1) | <phi>\u03c6(R)</phi>', { x: 1300, y: 330, size: 42 })];
  const one = LP.text('one residue class for the multiplier <n>k</n> of <n>w</n>', { x: 1200, y: 420, size: 38, color: C.L });
  s.play(LP.fadeIn(pre), LP.create(slots, { lag: .1, dur: .4 }), LP.fadeIn(wl).delay(.4));
  s.play(wTr.to({ v: 13.9 }, { dur: 3, ease: 'linear' }));
  s.at('c');
  s.play(LP.fadeIn(cg, { lag: .3 }));
  s.play(LP.to(cg[0], { y: 300, opacity: 0 }, { dur: .7 }), LP.to(cg[1], { y: 300, opacity: 0 }, { dur: .7 }), LP.fadeIn(one).delay(.5));
  const lanes = U.range(6).map(i => LP.progress({ x: 1040, y: 520 + i * 70, w: 900, h: 30, value: 0, fill: [C.n, C.d, C.base, C.L, C.lam, C.phi][i], label: `job ${i + 1}`, size: 30 }));
  s.at('j');
  s.play(LP.fadeIn(lanes, { lag: .08 }));
  s.play(...lanes.map((l, i) => l.to({ value: [.9, .55, 1, .7, .4, .8][i] }, { dur: 2.4, ease: 'inOut' })));

  // B5.9 — PAUSE AND PREDICT 2
  s.say('Pause and predict. {@p}Below ten to the twenty-second, the plain search with the size cut took six point six hours for the twenty-nine classes. {@q}How long did the cofactor method need, for the same classes and the same bound?');
  s.play(LP.fadeOut(pre, slots, wl, one, lanes, s.titleMob, { dur: .5 }));
  s.title('Processor time for the 29 classes');
  const tax = LP.axes({ x: 960, y: 580, w: 1400, h: 520, xr: [0, 8.2], yr: [1, 6000], ylog: true, xlabel: '', ylabel: 'minutes', size: 30, xfmt: () => '', ticks: true, xstep: 10 });
  const cats = [[1, 394.4, C.base, 'plain 10\u00b2\u00b2', '6.6 h'], [2, 4.0, C.L, 'cofactor 10\u00b2\u00b2', '4 min'], [3, 21.1, C.L, '10\u00b2\u2074', '21 min'], [4, 97.1, C.L, '10\u00b2\u2076', '97 min'], [5, 460, C.L, '10\u00b2\u2078', '7.7 h'], [6.6, 1225.3, U.rgba(C.lam, .55), 'third 10\u00b2\u2070', '20.4 h'], [7.6, 3301.9, U.rgba(C.lam, .55), 'third 10\u00b2\u00b9', '55.0 h']];
  const tb = cats.map(([x, v, c]) => L5.axBar(tax, x, v, { color: c }));
  const tl = cats.map(([x, v, c, l, vt]) => { const [px, py] = tax.p(x, 1); const [qx, qy] = tax.p(x, v); return [LP.text(l, { x: px, y: py + 40, size: 28, color: C.dim }), LP.text(vt, { x: qx, y: qy - 26, size: 32, weight: 700, color: typeof c === 'string' && c.startsWith('#') ? c : C.lam })]; });
  const ghost = LP.custom((ctx, p) => { const [x0, y0] = tax.p(1.7, 1), [x1, y1] = tax.p(2.3, 394.4); ctx.setLineDash([10, 8]); ctx.strokeStyle = C.L; ctx.lineWidth = 3; ctx.globalAlpha *= p._draw; ctx.strokeRect(x0 - p.x, y1 - p.y, x1 - x0, y0 - y1); ctx.setLineDash([]); LP.g.text(ctx, '?', (x0 + x1) / 2 - p.x, (y0 + y1) / 2 - p.y, { size: 64, weight: 700, color: C.L }); }, { x: 960, y: 540, w: 10, h: 10 });
  s.at('p');
  s.play(LP.create(tax, { dur: .7 }), LP.create(tb[0], { dur: .8 }).delay(.3), LP.fadeIn(...tl[0]).delay(.8));
  s.at('q');
  s.play(LP.create(ghost, { dur: .6 }), LP.fadeIn(tl[1][0]));
  s.predict({ question: 'Plain search below 10\u00b2\u00b2: 6.6 hours. The cofactor method, same 29 classes, same bound?', choices: ['about 3 hours', 'about 1 hour', 'about 4 minutes', 'about 4 seconds'], answer: 2, think: 4,
    feedback: ['Much faster than that.', 'Still too slow a guess.', 'Yes: 239 seconds, about 99 times faster.', 'Not quite that fast: about 4 minutes.'] });

  // B5.10 — the answer, and the runs to 10^28
  s.say('Four minutes: about a hundred times faster. {@t}That speed carried the search to ten to the twenty-eighth, in seven point seven hours. {@n}No member was found. {@g}Still, the cost grows about five times for every factor of one hundred in X.');
  const x99 = LP.text('<good>\u00d7 99 faster</good>', { x: tax.p(1.7, 1800)[0], y: tax.p(1.7, 1800)[1], size: 40, weight: 700 });
  s.play(LP.fadeOut(ghost, { dur: .3 }), LP.create(tb[1], { dur: .8 }), LP.fadeIn(tl[1][1]).delay(.6), LP.fadeIn(x99, { scale: .6 }).delay(.6));
  s.at('t');
  s.play(LP.stagger(.4, ...[2, 3, 4].map(i => LP.par(LP.create(tb[i], { dur: .7 }), LP.fadeIn(...tl[i]).delay(.4)))));
  const zero = LP.text('members found: <n>0</n>  in every run', { x: 960, y: 230, size: 40, weight: 600 });
  s.at('n');
  s.play(LP.fadeIn(zero, { from: 'up' }), LP.stagger(.25, ...[5, 6].map(i => LP.par(LP.create(tb[i], { dur: .6 }), LP.fadeIn(...tl[i]).delay(.3)))));
  const gr = [['\u00d75.3', 2.5, 60], ['\u00d74.6', 3.5, 260], ['\u00d74.7', 4.5, 1100]].map(([t, x, y]) => LP.text(t, { x: tax.p(x, y)[0], y: tax.p(x, y)[1], size: 34, color: C.d, weight: 700 }));
  s.at('g');
  s.play(LP.fadeIn(gr, { lag: .3, from: 'down' }));
  s.badge('COMPUTED', 'paper C, Table of runs');

  // B5.11 — three programs
  s.say('Can we trust this? {@t}The exhaustive class searches were made by three programs. {@s}The third was written from the statement of the recursion alone, and shares no code with the others. {@w}Wherever two programs completed a class, their lists of members are identical.');
  s.play(LP.fadeOut(tax, ...tb, ...tl.flat(), x99, zero, gr, s.titleMob, { dur: .5 }));
  s.title('Three programs');
  // the engine draws console titles at 22 px; draw our own 28 px titles in the header bar instead
  const cTitles = ['first (C++)', 'second (Python)', 'third (statement only)'];
  const cons = cTitles.map((t, i) => LP.console({ x: 340 + i * 620, y: 330, w: 560, h: 240, title: '', size: 28 }));
  const ctl = cTitles.map((t, i) => LP.text(t, { x: 340 + i * 620 + 30, y: 232, size: 28, color: C.dim, font: 'mono' }));
  s.at('t');
  s.play(LP.stagger(.2, ...cons.map((c, i) => LP.fadeIn(c, ctl[i], { from: 'up' }))));
  s.play(cons[0].cmd('search (d, j, K, s)'), cons[1].cmd('search (d, j, K, s)'), cons[2].cmd('search (d, j, K, s)'));
  const sep = [LP.line([960 - 310, 220], [960 - 310, 440], { color: C.bad, width: 4, dash: [10, 8] }), LP.line([960 + 310, 220], [960 + 310, 440], { color: C.bad, width: 4, dash: [10, 8] })];
  const nsc = LP.text('<bad>no shared code</bad>', { x: 1270, y: 480, size: 32 });
  s.at('s');
  s.play(LP.create(sep[1], { dur: .5 }), LP.fadeIn(nsc));
  const grid = LP.grid({ rows: 58, cols: 215, cell: 6, gap: 1, x: 960, y: 760, k: 0, fill: (i, j, k) => { const idx = i * 215 + j; if (idx >= 12438) return null; return idx < k * 12438 ? (idx < 12409 ? C.L : C.d) : '#1e2b47'; } });
  const gc = LP.counter({ x: 960, y: 1010, value: 0, size: 40, color: C.L, prefix: 'complete in both second and third: ', suffix: ' \u2014 identical lists' });
  s.at('w');
  s.play(LP.create(grid, { dur: .6 }), LP.fadeIn(gc));
  s.play(grid.to({ k: 1 }, { dur: 3, ease: 'linear' }), LP.count(gc, 12409, { dur: 3, ease: 'linear' }));
  s.badge('COMPUTED', '12\u2009438 classes');

  // B5.12 — how primes are known
  s.say('They differ in how they know a number is prime. {@s}The second program is exact below two to the sixty-fourth, and above that trusts the {s:Baillie-PSW|Baillie P S W} test. {@t}The third proves every prime: by a table, by the strong test to thirteen bases, or by Lucas certificates.');
  s.play(LP.fadeOut(cons, ctl, sep, nsc, grid, gc, s.titleMob, { dur: .5 }));
  s.title('How a prime factor is known to be prime');
  const lx = v => 360 + v / 30 * 1400;
  const lane = (y, segs) => segs.map(([a, b, col, txt, hatch]) => { const r = LP.rect({ x: (lx(a) + lx(b)) / 2, y, w: lx(b) - lx(a) - 6, h: 60, r: 8, fill: U.rgba(col, hatch ? .12 : .35), stroke: col, width: 2, dash: hatch ? [8, 6] : null }); const t = LP.text(txt, { x: (lx(a) + lx(b)) / 2, y, size: 28, color: C.text }); return [r, t]; });
  const L2 = lane(360, [[0, 19.27, C.L, 'exact < 2\u2076\u2074'], [19.27, 30, C.dim, 'Baillie\u2013PSW: probable', true]]);
  const L3 = lane(560, [[0, 7.2, C.L, 'table < 2\u00b2\u2074'], [7.2, 24.5, C.L, 'strong test, 13 bases, < \u03c8\u2081\u2083 \u2248 3.3\u00b710\u00b2\u2074'], [24.5, 30, C.base, 'Lucas above']]);
  const ln = [LP.text('second', { x: 320, y: 360, size: 34, anchor: 'r', weight: 600 }), LP.text('third', { x: 320, y: 560, size: 34, anchor: 'r', weight: 600 })];
  const scl = [0, 10, 20, 30].map(e => LP.text(e ? `10${U.sup(e)}` : '1', { x: lx(e), y: 680, size: 30, color: C.dim }));
  s.badge('LITERATURE', '\u03c8\u2081\u2083 bound: Sorenson\u2013Webster');
  s.play(LP.fadeIn(...scl, { lag: .05 }), LP.fadeIn(ln[0], ln[1], { from: 'left', lag: .3 }).delay(.3));
  s.at('s');
  s.play(LP.indicate(ln[0], { color: C.L, scale: 1.1 }), LP.stagger(.5, ...L2.map(([r, t]) => LP.par(LP.create(r, { dur: .6 }), LP.fadeIn(t)))));
  s.at('t');
  s.play(LP.indicate(ln[1], { color: C.L, scale: 1.1 }), LP.stagger(.5, ...L3.map(([r, t]) => LP.par(LP.create(r, { dur: .6 }), LP.fadeIn(t)))));
  // the marker stops at the lane edges so that it never crosses the lane labels
  const pin = [[290, 326], [394, 526], [594, 630]].map(([a, b]) => LP.line([lx(15.69), a], [lx(15.69), b], { color: C.n, width: 4 }));
  const pinT = LP.text('<n>largest prime factor of any member: 4\u2009932\u2009845\u2009719\u2009603\u2009433 (16 digits)</n>', { x: lx(15.69), y: 800, size: 34 });
  s.play(LP.create(pin), LP.fadeIn(pinT, { from: 'down' }));

  // B5.13 — a Lucas certificate
  s.say('A Lucas certificate is a proof you can check by hand. {@q}For q equal to one thousand three hundred seventy-three, q minus one is four times seven cubed. {@w}Two to the q minus one is one; its half and seventh powers are not. {@p}So q is prime.');
  s.play(LP.fadeOut(...L2.flat(), ...L3.flat(), ...ln, ...scl, pin, pinT, s.titleMob, { dur: .5 }));
  s.title('A Lucas certificate for <n>q = 1373</n>');
  const q = 1373; const dlog = new Array(q).fill(-1); { let x = 1; for (let k = 0; k < q - 1; k++) { dlog[x] = k; x = x * 2 % q; } }
  const ring = LP.custom((ctx, p) => { const R = 300; for (let r = 1; r < q; r++) { const a = -Math.PI / 2 + 2 * Math.PI * r / q; const lit = dlog[r] >= 0 && dlog[r] < p.u * (q - 1); LP.g.dot(ctx, R * Math.cos(a), R * Math.sin(a), lit ? 3.2 : 2, lit ? C.L : '#2a3a5c'); } LP.g.text(ctx, `${Math.round(p.u * (q - 1))} powers of 2`, 0, 0, { size: 36, color: C.L }); }, { x: 1440, y: 590, w: 640, h: 640, u: 0 });
  const certL = [ '<n>q \u2212 1 = 1372 = 2\u00b2 \u00b7 7\u00b3</n>', '2\u00b9\u00b3\u2077\u00b2 \u2261 1 (mod 1373)   <good>\u2713</good>', '2\u2076\u2078\u2076 \u2261 1372 \u2261 \u22121,  not 1   <good>\u2713</good>', '2\u00b9\u2079\u2076 \u2261 333,  not 1   <good>\u2713</good>', '<good>ord(2) = 1372 = q \u2212 1  \u21d2  q prime</good>'].map((t, i) => LP.text(t, { x: 140, y: 300 + i * 110, size: 42, anchor: 'l' }));
  s.at('q');
  s.play(LP.write(certL[0], { dur: .8 }), LP.create(ring, { dur: .5 }));
  s.at('w');
  s.play(LP.write(certL[1], { dur: .6 }), ring.to({ u: .5 }, { dur: 2, ease: 'linear' }));
  s.play(LP.write(certL[2], { dur: .6 }), LP.write(certL[3], { dur: .6 }).delay(.7), ring.to({ u: 1 }, { dur: 2, ease: 'linear' }));
  s.at('p');
  s.play(LP.write(certL[4], { dur: .8 }), LP.indicate(ring, { color: C.L, scale: 1.04 }));
  s.badge('PROVED', 'Lucas; checks/c5');

  s.activity({
    id: 'haystack', title: 'Shrink the haystack',
    prompt: 'Class (<d>76</d>, <phi>64</phi>, 1, <n>5</n>). Choose a prefix and a bound <i>X</i>. The congruence n \u2261 1 (mod M) leaves only the cofactors R \u2261 m\u207b\u00b9 (mod M). For the three-prime prefix, each candidate gives \u03c6(R) and a quadratic for its two primes.',
    controls: [{ type: 'buttons', id: 'p', label: 'prefix', options: ['11', '11\u00b717', '11\u00b717\u00b7107'], value: '11\u00b717\u00b7107' }, { type: 'buttons', id: 'X', label: 'X', options: [10, 12, 14], names: ['10\u00b9\u2070', '10\u00b9\u00b2', '10\u00b9\u2074'], value: 10 }],
    demo: (dd, v) => {
      const pr = v.p.split('\u00b7').map(BigInt); const d = 76n, j = 64n, kst = 4n; const m = pr.reduce((a, b) => a * b, 1n);
      const phm = pr.reduce((a, b) => a * (b - 1n), 1n); const lam = BigInt(NT.lambda(m)); const a = d * phm, b = j * m;
      const g = (x, y) => { while (y) [x, y] = [y, x % y]; return x; };
      const M1 = a / g(a, j), M2 = d * lam / g(d * lam, kst), M = M1 / g(M1, M2) * M2; const R0 = BigInt(NT.modinv(m, M));
      const lim = 10n ** BigInt(v.X) / m; const nc = R0 > lim ? 0n : (lim - R0) / M + 1n;
      const L = [`m = ${F(m)},  a = ${F(a)},  b = ${F(b)}`, `M\u2081 = ${F(M1)},  M\u2082 = ${F(M2)},  M = ${F(M)}`, `R\u2080 = ${F(R0)}`, `odd R \u2264 X/m: ${F(lim / 2n)}   \u2192   in the class mod M: <n>${F(nc)}</n>`];
      L.forEach((t, i) => dd.add(LP.text(t, { x: 80, y: 90 + i * 86, size: 56, anchor: 'l' })));
      if (pr.length === 3) { let k = R0, i = 0; while (k <= lim && i < 5) { const num = b * k - j; let line; if (num % a !== 0n) line = `R = ${F(k)}: \u03c6 not an integer`; else { const ph = num / a, S = k - ph + 1n, D = S * S - 4n * k; const r = D >= 0n ? BigInt(NT.isqrt(D)) : -1n; line = r >= 0n && r * r === D ? `<n>R = ${F(k)}: \u03c6 = ${F(ph)}, roots ${F((S - r) / 2n)} and ${F((S + r) / 2n)}  \u2190 member!</n>` : `R = ${F(k)}: \u03c6 = ${F(ph)}, no integer roots`; } dd.add(LP.text(line, { x: 80, y: 476 + i * 84, size: 50, anchor: 'l', color: C.text, maxWidth: 1800 })); k += M; i++; } }
      else dd.add(LP.text('<dim>with more than two primes to come, the program loops over the smallest of them (B5.8)</dim>', { x: 80, y: 520, size: 44, anchor: 'l', maxWidth: 1800 }));
    },
    demoHeight: 500,
    readout: v => 'the congruence divides the work by about M/2',
    hold: 2,
  });
  s.activity({
    id: 'certificate', title: 'Write a certificate',
    prompt: 'q = 1373, q \u2212 1 = 2\u00b2 \u00b7 7\u00b3. A witness w proves q prime if w\u00b9\u00b3\u2077\u00b2 \u2261 1 but w\u2076\u2078\u2076 \u2262 1 and w\u00b9\u2079\u2076 \u2262 1 (mod q). Which witnesses between 2 and 9 work?',
    controls: [{ type: 'stepper', id: 'w', label: 'witness w', min: 2, max: 9, value: 2 }],
    demoHeight: 480,
    demo: (dd, v) => { const q = 1373; const pw = e => NT.modpow(v.w, e, q); const a = pw(1372), b = pw(686), c = pw(196); const ok = a === 1 && b !== 1 && c !== 1;
      [[`${v.w}\u00b9\u00b3\u2077\u00b2 mod 1373 = ${a}`, a === 1], [`${v.w}\u2076\u2078\u2076 mod 1373 = ${b}`, b !== 1], [`${v.w}\u00b9\u2079\u2076 mod 1373 = ${c}`, c !== 1]].forEach(([t, g], i) => dd.add(LP.text(`${t}   ${g ? '<good>\u2713</good>' : '<bad>\u2717</bad>'}`, { x: 960, y: 190 + i * 170, size: 84 })));
      dd.add(LP.text(ok ? '<good>w works: ord(w) = 1372, so 1373 is prime</good>' : '<bad>w fails: its order is a proper divisor of 1372</bad>', { x: 960, y: 760, size: 64, weight: 600, maxWidth: 1800 })); },
    check: { label: 'how many of 2..9 work?', answer: 4, right: 'Yes: 2, 3, 5, 8 work; 4, 6, 7, 9 fail because their 686th power is 1.', wrong: 'Step through w = 2..9 and count the ticks.' },
    reveal: 'Bonus: 4\u2009932\u2009845\u2009719\u2009603\u2009433 has q \u2212 1 = 2\u00b3 \u00b7 353 \u00b7 528\u2009127 \u00b7 3\u2009307\u2009459, and the witness 3 certifies it (checks/c5).',
    hold: 1.5,
  });

  // B5.14 — the honest ledger
  s.say('Here is the honest ledger. {@a}Below ten to the twenty-first, three programs agree: no member. {@b}Below ten to the twenty-second, two programs. {@c}Up to ten to the twenty-eighth, one program, validated: it finds every known member again, and misses one exactly when the bound sits just below it.');
  s.play(LP.fadeOut(ring, ...certL, s.titleMob, { dur: .5 }));
  s.title('How far, and by how many programs');
  const yv = e => 900 - (e - 20) / 8 * 680;
  const tube = LP.rect({ x: 520, y: (yv(20) + yv(28)) / 2, w: 70, h: yv(20) - yv(28), r: 35, fill: '#16203a', stroke: C.dim, width: 3 });
  const lv = [[20, 21, 3], [21, 22, 2], [22, 28, 1]].map(([a, b, k]) => LP.rect({ x: 520, y: (yv(a) + yv(b)) / 2 - (a === 20 ? 9 : 0), w: 18 + 12 * k, h: yv(a) - yv(b) - (a === 20 ? 22 : 4), r: 8, fill: U.rgba(C.L, .25 + .2 * k), stroke: null }));
  const tk = [20, 21, 22, 24, 26, 28].map(e => LP.text(`10${U.sup(e)}`, { x: 440, y: yv(e), size: 32, anchor: 'r', color: C.dim }));
  const lt = [['<good>3 programs</good>', 20.5], ['<good>2 programs</good>', 21.5], ['<good>1 program, validated</good>', 25]].map(([t, e]) => LP.text(t, { x: 620, y: yv(e), size: 38, anchor: 'l', weight: 600 }));
  const seal = LP.note('21 test classes \u00b7 777 known members found again \u00b7 1\u2009479 searches with the bound at, below and above a member', { x: 1420, y: 330, w: 740, title: 'validated', color: C.L });
  s.play(LP.create(tube, { dur: .6 }), LP.fadeIn(...tk, { lag: .05 }));
  s.at('a');
  s.play(LP.growIn(lv[0]), LP.fadeIn(lt[0], { from: 'left' }));
  s.at('b');
  s.play(LP.growIn(lv[1]), LP.fadeIn(lt[1], { from: 'left' }));
  s.at('c');
  s.play(LP.fadeIn(lv[2], { from: 'down', dur: 1 }), LP.fadeIn(lt[2], { from: 'left' }));
  s.play(LP.create(seal, { dur: 1 }));
  s.badge('COMPUTED', '3 / 2 / 1 programs');
});
