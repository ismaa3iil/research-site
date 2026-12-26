/* Chapter 4 — The composite side: why every row is finite. Somer's theorem through the Euler equation; the rows
   through 8 by hand; the explicit bound against the real sizes. */
LP.chapter('04_finite', { title: 'The composite side: why every row is finite', kicker: 'Chapter 4' }, s => {
  const { C, util: U, g } = LP; const L3 = LP.L3, D = L3.D, G = L3.G;
  const keepT = () => ({ dur: .5, keep: s.titleMob });
  s.card({ hold: .4 });
  s.title('The composite side: why every row is finite');

  // ---------------------------------------------------------------- 4.1
  s.say('So every prime line is full. Now the composite lines. {@s}In nineteen eighty-nine Lawrence Somer proved that for each d, only finitely many composites have index d. {@i}Here is the main idea, and it fits on one screen.');
  const axis = L3.axis({ prism: .5 });
  const pins = [[4, '9', 0], [7, '15', 0], [7, '561', 1]].map(([d, l, lev]) => L3.pin(axis, d, l, { level: lev }));
  s.play(LP.create(axis, { dur: .9 }));
  s.play(LP.stagger(.3, pins.map(p => L3.drop(p, { dur: .8 }))));
  s.at('s');
  const som = LP.text('<b>Somer (1989):</b> each row holds only <bad>finitely many</bad> composites', { x: 960, y: 300, size: 50, bg: C.panel, pad: 22 });
  s.play(LP.fadeIn(som, { from: 'up' }));
  s.badge('PROVED', 'Somer 1989; paper A, Theorem B');
  s.at('i');
  s.play(LP.indicate(som, { color: C.bad, scale: 1.04 }));

  // ---------------------------------------------------------------- 4.2
  s.say('Suppose n is composite with period L equal to n minus one over d. {@c}Then L divides lambda, and lambda divides phi. {@j}So phi of n is some whole number j times L. {@e}That gives the Euler equation: d times phi of n equals j times n minus one.');
  s.clear(keepT());
  const nest = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha; const box = (w, h, col, lab, u, dy) => { if (u <= 0) return; ctx.globalAlpha = A * u; g.panel(ctx, -w / 2, -h / 2 + dy, w, h, { r: 22, fill: U.rgba(col, .1), stroke: col, width: 4 }); g.text(ctx, lab, -w / 2 + 24, -h / 2 + dy + 34, { size: 40, color: col, anchor: 'l', weight: 700 }); };
    box(620, 470, C.phi, '\u03c6(n)', U.clamp(p.k * 3 - 2), 0); box(440, 320, C.lam, '\u03bb(n)', U.clamp(p.k * 3 - 1), 40); box(250, 170, C.L, 'L', U.clamp(p.k * 3), 80); ctx.globalAlpha = A;
  }, { x: 470, y: 560, w: 640, h: 480, k: 0 });
  const t0 = LP.tex(String.raw`\cL{L} = \frac{\cbad{n}-1}{\cd{d}}`, { x: 1340, y: 270, size: 64 });
  const t1 = LP.tex(String.raw`\cL{L} \mid \lam(\cbad{n}) \mid \ph(\cbad{n})`, { x: 1340, y: 420, size: 64 });
  const t2 = LP.tex(String.raw`\ph(\cbad{n}) = j\,\cL{L}`, { x: 1340, y: 540, size: 64 });
  const eu = LP.tex(String.raw`\cd{d}\,\ph(\cbad{n}) = j\,(\cbad{n}-1)`, { x: 1340, y: 700, size: 76 });
  const jb = LP.tex(String.raw`1 \le j \le \cd{d}-1`, { x: 1340, y: 840, size: 54 });
  const jn = LP.text('<dim>because \u03c6(n) < n \u2212 1</dim>', { x: 1340, y: 910, size: 32 });
  s.play(LP.write(t0, { dur: 1 }));
  s.at('c'); s.play(nest.to({ k: 1 }, { dur: 1.6 }), LP.write(t1, { dur: 1.2 }));
  s.at('j'); s.play(LP.write(t2, { dur: 1 }));
  s.at('e'); s.play(LP.write(eu, { dur: 1.2 }), LP.create(LP.surround(eu, { pad: 20, color: C.d })).delay(1));
  s.play(LP.write(jb, { dur: .8 }), LP.fadeIn(jn).delay(.5));
  s.play(LP.create(LP.underline(jb, { color: C.d })));

  // ---------------------------------------------------------------- 4.3
  s.say('Divide by n. {@l}On the left, phi of n over n is a product over the primes of n: one minus one over p, for each. {@r}On the right, almost exactly j over d. {@t}So the primes must make the product hit a fraction with denominator d.');
  s.clear(keepT());
  const pf = LP.tex(String.raw`\frac{\ph(\cbad{n})}{\cbad{n}} = \prod_{p \mid \cbad{n}} \Bigl(1 - \frac{1}{p}\Bigr) \;\approx\; \frac{j}{\cd{d}}`, { x: 960, y: 270, size: 70 });
  s.play(LP.write(pf, { dur: .5 }));
  const cuts = [3, 11, 17]; const BW = 1300, BX = 310;
  const pbar = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, ox = 960, x0 = BX - ox; let v = 1; const n = cuts.length;
    ctx.strokeStyle = U.rgba(C.text, .35); ctx.lineWidth = 2; g.rrect(ctx, x0, -36, BW, 72, 12); ctx.stroke();
    const vals = [1]; for (const q of cuts) { v *= 1 - 1 / q; vals.push(v); }
    const k = U.clamp(p.k, 0, n), i = Math.floor(k), fr = k - i; const cur = i >= n ? vals[n] : U.lerp(vals[i], vals[i + 1], LP.ease.smooth(fr));
    ctx.fillStyle = C.phi; g.rrect(ctx, x0, -36, BW * cur * p._draw, 72, 12); ctx.fill();
    for (let m = 1; m <= Math.min(i, n); m++) { const x = x0 + BW * vals[m]; g.line(ctx, x, -50, x, 50, { color: C.text, width: 2 }); g.text(ctx, `\u00d7 ${cuts[m - 1] - 1}/${cuts[m - 1]}`, x + 8, -70 - (m % 2) * 40, { size: 32, color: C.text }); }
    if (p.tg > 0) { ctx.globalAlpha = A * p.tg; const x = x0 + BW * 4 / 7; g.line(ctx, x, -110, x, 110, { color: C.d, width: 4, dash: [10, 6] }); g.text(ctx, '<d>j/d = 4/7 = 0.5714</d>', x + 12, 110, { size: 34, anchor: 'l' }); }
    ctx.globalAlpha = A; g.text(ctx, `<b>${cur.toFixed(4)}</b>`, x0 + BW * cur * p._draw - 18, 0, { size: 40, anchor: 'r', color: C.bg0 });
  }, { x: 960, y: 620, w: 1400, h: 260, k: 0, tg: 0 });
  const n561 = LP.tex(String.raw`\cbad{561} = 3 \cdot 11 \cdot 17`, { x: 960, y: 440, size: 60 });
  s.at('l'); s.play(LP.write(n561, { dur: .8 }), LP.create(pbar, { dur: .8 }));
  s.play(pbar.to({ k: 3 }, { dur: 3.2 }));
  s.at('r'); s.play(pbar.to({ tg: 1 }, { dur: .8 }));
  s.at('t'); s.play(LP.indicate(pf, { color: C.d, scale: 1.04 }));

  // ---------------------------------------------------------------- 4.4
  s.say('Few primes can hit such a target. {@e}Each prime factor puts an even number, p minus one, into phi, {@l}but lambda keeps only their least common multiple. {@s}So two to the power s minus one divides j, and j is below d.');
  s.play(LP.fadeOut(pbar, pf, { dur: .45 }), n561.to({ y: 250 }, { dur: .6 }).delay(.45));
  const pm = [2, 10, 16].map((v, i) => LP.text(`<phi>${v}</phi>`, { x: 760 + i * 200, y: 380, size: 64, weight: 700 }));
  const pml = LP.text('p \u2212 1:', { x: 600, y: 380, size: 44, color: C.dim, anchor: 'r' });
  s.at('e'); s.play(LP.fadeIn(pml), LP.stagger(.25, pm.map(m => LP.fadeIn(m, { from: 'up' }))));
  const lc = LP.tex(String.raw`\ph = 2\cdot 10\cdot 16 = \cphi{320}, \qquad \lam = \operatorname{lcm}(2, 10, 16) = \clam{80}`, { x: 960, y: 510, size: 56 });
  s.at('l'); s.play(LP.write(lc, { dur: 1.4 }));
  const H = LP.tex(String.raw`H = \frac{\ph}{\lam} = \frac{320}{80} = 4 = 2^{s-1}`, { x: 960, y: 650, size: 58 });
  s.play(LP.write(H, { dur: 1.2 }));
  s.at('s');
  const sb = LP.tex(String.raw`2^{s-1} \mid j \le \cd{d} - 1 \quad\Longrightarrow\quad s \le 1 + \log_2(\cd{d}-1)`, { x: 960, y: 800, size: 60 });
  s.play(LP.write(sb, { dur: 1.4 }));
  s.badge('PROVED', 'Carlip, Jacobson, Somer');

  // ---------------------------------------------------------------- 4.4b
  s.say('So the number of distinct prime factors, s, is at most one plus log two of d minus one. {@a}Up to line eight, at most three primes; {@b}up to line sixty-four, at most six. The count of primes is bounded.');
  s.play(LP.fadeOut(pm, pml, lc, H, n561, { dur: .5 }), sb.to({ y: 270 }, { dur: .8 }));
  const rowsS = [[8, 3], [16, 4], [64, 6]].map(([d, sm], i) => { const y = 470 + i * 150; const t = LP.text(`<d>d \u2264 ${d}</d>  \u2192  s \u2264 ${sm}`, { x: 620, y, size: 52, anchor: 'r', weight: 600 }); const ds = U.range(sm).map(k => LP.dot({ x: 720 + k * 90, y, r: 32, color: C.phi, halo: .5 })); return [t, ds]; });
  s.at('a'); s.play(LP.fadeIn(rowsS[0][0], { from: 'left' }), LP.growIn(rowsS[0][1], { lag: .12 }));
  s.play(LP.fadeIn(rowsS[1][0], { from: 'left' }), LP.growIn(rowsS[1][1], { lag: .12 }));
  s.at('b'); s.play(LP.fadeIn(rowsS[2][0], { from: 'left' }), LP.growIn(rowsS[2][1], { lag: .12 }));

  // ---------------------------------------------------------------- 4.5
  s.say('With few factors, the smallest prime is trapped: if it were large, the product would stay too close to one to reach j over d. {@n}Then the next prime is trapped, {@f}and the last two come from factoring one number.');
  s.clear(keepT());
  // hand-placed search tree (LP.tree left edge stubs after shifting): levels at fixed y, labels on the left
  const LY = [300, 450, 600, 750];
  const TN = [[1290, 0, 'd, j, s', C.d, -1], [950, 1, 'p\u2081 = 3', C.n, 0], [1350, 1, 'p\u2081 = 5', C.n, 0], [1650, 1, 'p\u2081 = 7', C.n, 0],
    [830, 2, 'p\u2082 = 5', C.n, 1], [1070, 2, 'p\u2082 = 7', C.n, 1], [1350, 2, 'p\u2082 = 7', C.n, 2], [1650, 2, 'p\u2082 = 11', C.n, 3],
    [830, 3, 'pairs', C.phi, 4], [1070, 3, 'pairs', C.phi, 5], [1350, 3, 'pairs', C.phi, 6], [1650, 3, 'pairs', C.phi, 7]];
  const tr = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, R = 54;
    for (const [x, lv, , , par] of TN) { if (par < 0) continue; const u = U.clamp(p.k - lv + 1); if (u <= 0) continue; const [px, , , , ] = TN[par]; const x0 = px - 960, y0 = LY[lv - 1] - 540 + R, x1 = x - 960, y1 = LY[lv] - 540 - R;
      ctx.globalAlpha = A * .9; g.line(ctx, x0, y0, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, { color: U.rgba(C.text, .45), width: 3 }); }
    for (const [x, lv, lab, col] of TN) { const u = U.clamp((p.k - lv) * 2.5 + 1); if (u <= 0) continue; ctx.globalAlpha = A * U.clamp(u); ctx.beginPath(); ctx.arc(x - 960, LY[lv] - 540, R * LP.ease.outBack(U.clamp(u)), 0, 7); ctx.fillStyle = U.rgba(C.panel, .95); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.stroke(); g.text(ctx, lab, x - 960, LY[lv] - 540, { size: 30, weight: 700, color: col }); }
    ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1200, h: 560, k: -1 });
  const trl = [['class (d, j, s)', LY[0]], ['smallest prime p\u2081: a short window', LY[1]], ['next prime p\u2082: a short window', LY[2]], ['last two: factor pairs of one integer', LY[3]]].map(([t, y]) => LP.text(t, { x: 90, y, size: 32, anchor: 'l', color: C.dim }));
  s.add(tr);
  s.play(tr.to({ k: 1 }, { dur: 1.2 }), LP.fadeIn(trl[0], trl[1], { from: 'left', lag: .5, dur: .6 }));
  s.at('n'); s.play(tr.to({ k: 2 }, { dur: .8 }), LP.fadeIn(trl[2], { from: 'left', dur: .6 }));
  s.at('f'); s.play(tr.to({ k: 3 }, { dur: 1.2 }), LP.fadeIn(trl[3], { from: 'left' }));
  const pr42 = LP.tex(String.raw`(\Delta_r\, p_{s-1} - a_r)(\Delta_r\, p_s - a_r) = a_r(b_r - c) + b_r c`, { x: 960, y: 900, size: 52 });
  s.play(LP.write(pr42, { dur: 1.4 }));
  s.play(LP.indicate(pr42, { color: C.phi, scale: 1.03 }));
  s.badge('PROVED', 'paper A, Proposition 4.2');

  // ---------------------------------------------------------------- 4.6
  s.say('Let us run it by hand for d up to eight. {@o}With one prime, n is a prime power p to the k, {@f}and the equation forces p to the k minus one to divide j, at most seven. {@s}Only nine, twenty-five and forty-nine survive.');
  s.clear(keepT());
  const board = LP.rect({ x: 1560, y: 560, w: 560, h: 740, r: 20, fill: U.rgba(C.panel, .95), stroke: U.rgba(C.text, .2), width: 2 });
  const bt = LP.text('candidates  <d>(d, n)</d>', { x: 1560, y: 230, size: 38, weight: 700 });
  const entry = (i, d, n, fac) => LP.text(`<d>${d}</d>,  <bad>${n}</bad>`, { x: 1320, y: 300 + i * 62, size: 36, anchor: 'l' });
  const E1 = [[4, 9, '= 3\u00b2'], [6, 25, '= 5\u00b2'], [8, 9, '= 3\u00b2'], [8, 49, '= 7\u00b2']].map((q, i) => entry(i, ...q));
  const ph = LP.text('<b>one prime</b>', { x: 600, y: 230, size: 44, color: C.n });
  const e1 = LP.tex(String.raw`\cbad{n} = p^{k}: \qquad p^{k-1}\bigl((\cd{d}-j)\,p - \cd{d}\bigr) = -j`, { x: 600, y: 360, size: 54 });
  s.play(LP.fadeIn(board, bt, { lag: .2 }), LP.fadeIn(ph).delay(.3));
  s.at('o'); s.play(LP.write(e1, { dur: .9 }));
  s.at('f');
  const e1b = LP.tex(String.raw`p^{k-1} \mid j \le 7 \;\Longrightarrow\; p \in \{3, 5, 7\},\ k = 2`, { x: 600, y: 490, size: 54 });
  s.play(LP.write(e1b, { dur: 1.2 }));
  s.at('s');
  const chk = LP.tex(String.raw`\cd{4}\cdot 6 = 3\cdot 8, \qquad \cd{6}\cdot 20 = 5\cdot 24`, { x: 600, y: 640, size: 46 }), chk2 = LP.tex(String.raw`\cd{8}\cdot 6 = 6\cdot 8, \qquad \cd{8}\cdot 42 = 7\cdot 48`, { x: 600, y: 730, size: 46 });
  s.play(LP.stagger(.25, E1.map(m => LP.fadeIn(m, { from: 'left' }))), LP.write(chk, { dur: 1 }), LP.write(chk2, { dur: 1 }).delay(.8));

  // ---------------------------------------------------------------- 4.7
  s.say('With two primes p and q, the equation becomes a product of two factors equal to j squared, {@j}with j two, four or six. {@t}Three candidates appear: fifteen, sixty-five and ninety-one.');
  s.play(LP.fadeOut(e1, e1b, chk, chk2, { dur: .4 }), LP.retext(ph, '<b>two primes</b>'));
  const e2 = LP.tex(String.raw`\cbad{n} = pq: \qquad \bigl((\cd{d}-j)\,p - \cd{d}\bigr)\bigl((\cd{d}-j)\,q - \cd{d}\bigr) = j^{2}`, { x: 600, y: 360, size: 50 });
  s.play(LP.write(e2, { dur: 1.4 }));
  const pairs = [[4, [[1, 4], [2, 2]]], [16, [[1, 16], [2, 8], [4, 4]]], [36, [[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]]]];
  const hit = new Set(['16:2,8', '36:2,18']);
  const grid = []; pairs.forEach(([J, ps], r) => { grid.push(LP.text(`<b>${J}</b> =`, { x: 160, y: 500 + r * 90, size: 38, anchor: 'l', color: C.dim })); ps.forEach(([u, v], c) => grid.push(Object.assign(L3.chip(`${u}\u00b7${v}`, { x: 330 + c * 165, y: 500 + r * 90, size: 34 }), { _hit: hit.has(`${J}:${u},${v}`) }))); });
  s.at('j'); s.play(LP.stagger(.06, grid.map(m => LP.fadeIn(m, { dur: .3 }))));
  s.at('t');
  const E2 = [[7, 15, '= 3\u00b75'], [8, 65, '= 5\u00b713'], [5, 91, '= 7\u00b713']].map((q, i) => entry(4 + i, ...q));
  s.play(LP.stagger(.15, grid.filter(m => m._hit).map(m => LP.indicate(m, { color: C.bad, scale: 1.25 }))), LP.stagger(.3, E2.map(m => LP.fadeIn(m, { from: 'left' }))).delay(.4));
  s.play(LP.to(grid.filter(m => !m._hit), { opacity: .3 }, { dur: .5 }));

  // ---------------------------------------------------------------- 4.8
  s.say('With three primes, j must be four and n squarefree. {@w}The smallest prime lies in a tiny window, {@f}and factor pairs give three more: five hundred sixty-one, sixty-six hundred and one, and eighty-nine eleven.');
  s.play(LP.fadeOut(e2, grid, { dur: .4 }), LP.retext(ph, '<b>three primes</b>'));
  const w3 = LP.tex(String.raw`j = 4: \qquad \frac{\cd{d}}{\cd{d}-4} < p_1 < \frac{3\cd{d}}{\cd{d}-4}`, { x: 600, y: 360, size: 54 });
  s.play(LP.write(w3, { dur: 1.2 }));
  const nl = LP.numberLine({ x: 600, y: 560, len: 900, min: 0, max: 16, step: 1, labelStep: 2, size: 30 });
  const wins = [[5, 5, 15, [7, 11, 13]], [6, 3, 9, [5, 7]], [7, 7 / 3, 7, [3, 5]], [8, 2, 6, [3, 5]]];
  s.at('w'); s.play(LP.create(nl, { dur: .8 }));
  const brs = wins.map(([d, a, b, ps], i) => { const y = 640 + i * 62; const [xa] = nl.p(a), [xb] = nl.p(b); return [LP.line([xa, y], [xb, y], { color: C.d, width: 6 }), LP.text(`<d>d = ${d}</d>`, { x: xa - 20, y, size: 30, anchor: 'r' }), LP.text(`<n>${ps.join(', ')}</n>`, { x: xb + 20, y, size: 30, anchor: 'l' })]; });
  s.play(LP.stagger(.35, brs.map(b => LP.par(LP.create(b[0], { dur: .5 }), LP.fadeIn(b[1], b[2])))));
  s.at('f');
  const E3 = [[7, 561, '= 3\u00b711\u00b717'], [5, 6601, '= 7\u00b723\u00b741'], [5, 8911, '= 7\u00b719\u00b767']].map((q, i) => entry(7 + i, ...q));
  s.play(LP.stagger(.35, E3.map(m => LP.fadeIn(m, { from: 'left' }))));

  // ---------------------------------------------------------------- 4.8b
  s.say('Check one of them. {@p}For sixty-six hundred and one, phi is fifty-two hundred and eighty. {@f}Five times that is twenty-six thousand four hundred, which is exactly four times sixty-six hundred. {@h}The equation holds with d five and j four.');
  s.play(LP.fadeOut(w3, nl, brs.flat(), ph, { dur: .4 }), LP.indicate(E3[1], { color: C.bad }));
  const c1 = LP.tex(String.raw`\cbad{6601} = 7\cdot 23\cdot 41, \qquad \ph = 6\cdot 22\cdot 40 = \cphi{5280}`, { x: 620, y: 300, size: 50 });
  const c2 = LP.tex(String.raw`\pt{l}{\cd{5}\cdot \cphi{5280} = 26400} \;=\; \pt{r}{4\cdot 6600}`, { x: 620, y: 430, size: 62 });
  s.at('p'); s.play(LP.write(c1, { dur: 1.4 }));
  s.at('f'); s.play(LP.write(c2, { dur: 1.4 }));
  s.at('h');
  s.play(LP.indicate(c2.part('l'), { color: C.d, scale: 1.08 }), LP.indicate(c2.part('r'), { color: C.d, scale: 1.08 }).delay(.3));
  const pb2 = LP.custom((ctx, p) => { const W2 = 1000, x0 = -W2 / 2; ctx.strokeStyle = U.rgba(C.text, .35); ctx.lineWidth = 2; g.rrect(ctx, x0, -30, W2, 60, 10); ctx.stroke(); const v = (6 / 7) * (22 / 23) * (40 / 41); ctx.fillStyle = C.phi; g.rrect(ctx, x0, -30, W2 * v * p._draw, 60, 10); ctx.fill(); const xt = x0 + W2 * .8; g.line(ctx, xt, -70, xt, 70, { color: C.d, width: 4, dash: [10, 6] }); g.text(ctx, '<d>4/5</d>', xt, 100, { size: 34 }); g.text(ctx, `<phi>${v.toFixed(5)}</phi>`, x0 + W2 * v * p._draw - 10, -60, { size: 34, anchor: 'r' }); }, { x: 620, y: 640, w: 1040, h: 200 });
  s.play(LP.create(pb2, { dur: 1.2 }));

  // ---------------------------------------------------------------- 4.9
  s.say('The Euler equation is necessary, not sufficient. {@f}The final test asks whether n minus one over d really divides lambda. {@n}For ninety-one, eighteen does not divide twelve; {@o}for sixty-five and eighty-nine eleven the test fails too. Out they go.');
  s.play(LP.fadeOut(c1, c2, pb2, { dur: .4 }));
  const ft = LP.tex(String.raw`\frac{\cbad{n}-1}{\cd{d}} \;\mid\; \lam(\cbad{n})\ ?`, { x: 620, y: 330, size: 80 });
  s.at('f'); s.play(LP.write(ft, { dur: 1.2 }));
  const all = E1.concat(E2, E3); const ents = [[4, 9], [6, 25], [8, 9], [8, 49], [7, 15], [8, 65], [5, 91], [7, 561], [5, 6601], [5, 8911]];
  const verdict = ents.map(([d, n], i) => { const L = (n - 1) / d, lam = NT.lambda(n), ok = lam % L === 0; return { i, d, n, L, lam, ok, dl: NT.dLambda(n), m: LP.text(ok ? `<good>${L} | ${lam} \u2713</good>` : `<bad>${L} \u2224 ${lam} \u2717</bad>`, { x: 1820, y: 300 + i * 62, size: 32, anchor: 'r' }) }; });
  const fails = verdict.filter(v => !v.ok), passes = verdict.filter(v => v.ok);
  const showV = vs => LP.stagger(.25, vs.map(v => LP.fadeIn(v.m, { from: 'right', dist: 30, dur: .4 })));
  s.play(showV(passes.filter(v => v.n < 30 || v.n === 49)));
  s.at('n'); s.play(showV(fails.filter(v => v.n === 91)));
  s.at('o'); s.play(showV(fails.filter(v => v.n !== 91)), showV(passes.filter(v => v.n === 15 || v.n === 561 || v.n === 6601)).delay(.6));
  s.play(LP.par(...fails.map(v => LP.par(LP.to(all[v.i], { opacity: .35 }, { dur: .6 }), LP.retext(v.m, `<dim>index ${v.dl}</dim>`, { dur: .6 })))));

  // ---------------------------------------------------------------- 4.10
  s.say('What remains is the complete list for the first eight lines. {@e}Rows one, two and three are empty. {@m}Then nine, sixty-six hundred and one, twenty-five, fifteen and five hundred sixty-one, {@l}and finally forty-nine, with nine again, inherited.');
  s.clear(keepT());
  const G8 = { x0: 160, x1: 1760, y: 380 };
  const ax8 = L3.axis({ G: G8, dmax: 8, ticks: [1, 2, 3, 4, 5, 6, 7, 8] });
  const col = (d, i) => ({ x: ax8.Xat(d), y: 480 + i * 190 });
  const rowsM = { 4: [['9', 8, 2]], 5: [['6601', 11, 1320]], 6: [['25', 7, 4]], 7: [['15', 4, 2], ['561', 5, 80]], 8: [['9*', 10, 1], ['49', 19, 6]] };
  s.play(LP.create(ax8, { dur: .9 }));
  s.at('e');
  const dash = [1, 2, 3].map(d => LP.text('<dim>\u2014</dim>', { x: ax8.Xat(d), y: 500, size: 60 }));
  s.play(LP.stagger(.2, dash.map(m => LP.fadeIn(m, { from: 'up' }))));
  s.at('m');
  const cell = (d, [lab, b, o], i) => { const { x, y } = col(d, i); const hol = lab.endsWith('*'); const nm = lab.replace('*', ''); return [LP.text(`<bad><b>${lab}</b></bad>`, { x, y, size: 46 }), LP.text(`<base>b = ${b}</base>\n<L>L = ${o}</L>`, { x, y: y + 70, size: 30, align: 'center' })]; };
  const cells = {}; for (const d of [4, 5, 6, 7, 8]) cells[d] = rowsM[d].map((q, i) => cell(d, q, i));
  s.play(LP.stagger(.5, [4, 5, 6, 7].map(d => LP.stagger(.3, cells[d].map(c => LP.fadeIn(c, { from: 'up', lag: .15 }))))));
  s.at('l'); s.play(LP.stagger(.3, cells[8].map(c => LP.fadeIn(c, { from: 'up', lag: .15 }))));
  const wl = LP.text('under each member: a witness base <base>b</base> with period <L>L</L> and <d>d = (n \u2212 1)/L</d>', { x: 960, y: 920, size: 32, color: C.dim });
  s.play(LP.fadeIn(wl, { from: 'up' }));
  s.badge('PROVED', 'Somer 1989; paper A, Theorem 4.4');

  // ---------------------------------------------------------------- A4
  s.activity({
    id: 'euler-sieve', title: 'Run the Euler sieve',
    prompt: 'Pick an index <d>d</d>. Step through the sieve: the admissible classes, the windows, the candidates from the Euler equation, and the final test $\\frac{n-1}{d} \\mid \\lambda(n)$. <b>Which candidates for d = 9 survive the final test?</b>',
    controls: [
      { type: 'stepper', id: 'd', label: 'index <d>d</d>', min: 4, max: 12, value: 9 },
      { type: 'stepper', id: 'step', label: 'step', min: 1, max: 4, value: 1, fmt: v => ['', '1 classes', '2 windows', '3 candidates', '4 final test'][v] },
    ],
    demo: (dd, v) => {
      const r = L3.eulerSieve(v.d); const y0 = 120;
      dd.add(LP.text(`<d>d = ${v.d}</d>:   Euler equation  <d>${v.d}</d>\u00b7\u03c6(n) = j\u00b7(n \u2212 1),   1 \u2264 j \u2264 ${v.d - 1},   s \u2264 ${r.smax} primes,   2^(s\u22121) | j`, { x: 960, y: y0, size: 40 }));
      if (v.step >= 1) { const cl = r.classes.map(c => `(j ${c.j}, K ${c.K}, s ${c.s})`); dd.add(LP.para(`<b>${cl.length} classes</b> (j, repeated part K, number of primes s):  <dim>${cl.slice(0, 12).join('  ')}${cl.length > 12 ? '  \u2026' : ''}</dim>`, { x: 960, y: 270, size: 40, maxWidth: 1760 })); }
      if (v.step >= 2) { const s3 = []; for (let j = 4; j < v.d; j += 4) { const lo = v.d / (v.d - j), hi = 3 * v.d / (v.d - j); s3.push(`j = ${j}:  ${lo.toFixed(2)} < p\u2081 < ${hi.toFixed(2)}`); } dd.add(LP.text(`windows for the smallest prime (three primes):  <n>${s3.join('    ') || '\u2014'}</n>`, { x: 960, y: 440, size: 40 })); }
      if (v.step >= 3) { const cs = r.cands.map(c => `<bad>${L3.fmt(c.n)}</bad>`); dd.add(LP.para(`<b>${r.cands.length} candidates</b> solve the Euler equation:  ${cs.join(', ')}`, { x: 960, y: 580, size: 40, maxWidth: 1760 })); }
      if (v.step >= 4) { const ok = r.cands.filter(c => c.pass), no = r.cands.filter(c => !c.pass); dd.add(LP.para(`final test:  <good>${ok.map(c => `${L3.fmt(c.n)} \u2713`).join(', ') || 'none'}</good>    <dim>${no.slice(0, 5).map(c => `${L3.fmt(c.n)} \u2717 (index ${L3.fmt(c.dl)})`).join(', ')}${no.length > 5 ? ', \u2026' : ''}</dim>`, { x: 960, y: 760, size: 40, maxWidth: 1760 }));
        const row = L3.members.filter(m => m.d === v.d || m.inh.includes(v.d)).map(m => m.n); dd.add(LP.text(`row <d>E(${v.d})</d> of paper A\u2019s table:  <bad>${row.join(', ') || '\u2014'}</bad>   ${JSON.stringify(row.map(Number)) === JSON.stringify(ok.map(c => c.n)) ? '<good>identical</good>' : ''}`, { x: 960, y: 950, size: 42 })); }
    },
    readout: v => `step ${v.step} of 4 \u2014 press + to go on`,
    choices: ['only 30889', '30889, 88561 and 534061', '451 and 46657', 'none: row 9 is empty'], answer: 1,
    feedback: ['There are more: step to the final test.', 'Yes: all three are members of row 9, exactly as in the table.', 'Those solve the Euler equation but fail the final test.', 'Row 9 has three members.'],
    hold: 2,
  });

  // ---------------------------------------------------------------- 4.11
  s.say('The proof also gives an explicit bound. {@m}If M is the largest power of two below d, every member of row d is less than M plus one to the power two M, divided by M. {@e}For line seven that is ninety-seven thousand five hundred.');
  s.clear(keepT());
  const bf = LP.tex(String.raw`\cbad{n} \;\le\; \frac{(M+1)^{2M} - (M+1)^{M}}{M} \;<\; \frac{\cd{d}^{\,2M}}{M}`, { x: 960, y: 290, size: 72 });
  s.play(LP.write(bf, { dur: 1.6 }));
  s.badge('PROVED', 'paper A, Corollary 3.6 (Nielsen)');
  s.at('m'); s.play(LP.indicate(bf, { color: C.d, scale: 1.04, dur: 1.4 }));
  s.wait(1.5); s.play(LP.create(LP.surround(bf, { pad: 22, color: C.d }), { dur: 1.2 }));
  s.at('e');
  const ex8 = LP.tex(String.raw`\cd{d} = 5, \ldots, 8:\quad M = 4, \qquad \frac{5^{8} - 5^{4}}{4} = 97\,500`, { x: 960, y: 470, size: 58 });
  s.play(LP.write(ex8, { dur: 1.4 }));
  const nlb = LP.custom((ctx, p) => { const lx = v => -760 + Math.log10(v) / 5 * 1520; const A = ctx.globalAlpha; g.line(ctx, -760, 0, -760 + 1520 * p._draw, 0, { color: C.text, width: 3 }); for (let e = 0; e <= 5; e++) { g.line(ctx, lx(10 ** e), -10, lx(10 ** e), 10, { color: C.dim, width: 2 }); g.text(ctx, e === 0 ? '1' : '10' + U.sup(e), lx(10 ** e), 36, { size: 30, color: C.dim }); }
    ctx.globalAlpha = A * U.clamp(p._draw * 2 - 1); [9, 15, 25, 49, 561, 6601].forEach((n, i) => { g.dot(ctx, lx(n), 0, 12, C.bad, .6); g.text(ctx, String(n), lx(n), -30 - (i % 2) * 34, { size: 30, color: C.bad }); });
    const xb = lx(97500); g.line(ctx, xb, -70, xb, 30, { color: C.text, width: 4 }); g.text(ctx, 'bound 97 500', xb, -90, { size: 32, anchor: 'r', color: C.text }); ctx.globalAlpha = A; }, { x: 960, y: 740, w: 1600, h: 200 });
  s.play(LP.create(nlb, { dur: 1.4 }));

  // ---------------------------------------------------------------- 4.12
  s.say('How good is it? {@b}For rows thirty-three to sixty-four the bound has ninety-six digits. {@r}The largest real member has sixteen. {@u}The bound proves finiteness, but it is useless for searching; the search tree does the work.');
  s.clear(keepT());
  const blocks = [['4', 1.6, 1.0], ['5\u20138', 5.0, 3.8], ['9\u201316', 14.4, 6.1], ['17\u201332', 38.2, 10.6], ['33\u201364', 95.7, 15.1]];
  const bp = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, H0 = 560, x0 = -760, bw = 110, gap = 320; const ly = v => -v / 100 * H0;
    g.line(ctx, x0 - 40, 0, x0 + 5 * gap, 0, { color: C.dim, width: 3 }); g.line(ctx, x0 - 40, 0, x0 - 40, -H0 - 10, { color: C.dim, width: 3 });
    for (const v of [0, 20, 40, 60, 80, 100]) { g.text(ctx, String(v), x0 - 56, ly(v), { size: 30, color: C.dim, anchor: 'r' }); }
    g.text(ctx, 'digits (log\u2081\u2080 n)', x0 - 40, -H0 - 46, { size: 32, color: C.text, anchor: 'l' });
    blocks.forEach(([lab, bnd, act], i) => { const x = x0 + 60 + i * gap; const u1 = U.clamp(p.b * 5 - i), u2 = U.clamp(p.r * 5 - i);
      if (u1 > 0) { ctx.fillStyle = U.rgba(C.dim, .55); g.rrect(ctx, x, ly(bnd * u1), bw, -ly(bnd * u1), 6); ctx.fill(); ctx.globalAlpha = A * u1; g.text(ctx, bnd.toFixed(1), x + bw / 2, ly(bnd) - 26, { size: 30, color: C.dim }); ctx.globalAlpha = A; }
      if (u2 > 0) { ctx.fillStyle = C.bad; g.rrect(ctx, x + bw + 10, ly(act * u2), bw, -ly(act * u2), 6); ctx.fill(); ctx.globalAlpha = A * u2; g.text(ctx, `<bad>${act.toFixed(1)}</bad>`, x + bw * 1.5 + 10, ly(act) - 26, { size: 30 }); ctx.globalAlpha = A; }
      g.text(ctx, `<d>d = ${lab}</d>`, x + bw + 5, 40, { size: 32 }); });
    if (p.gp > 0) { ctx.globalAlpha = A * p.gp; const x = x0 + 60 + 4 * gap + bw * 2 + 40; g.line(ctx, x, ly(95.7), x, ly(15.1), { color: C.text, width: 3 }); g.text(ctx, '<b>80 orders\nof magnitude</b>', x + 20, ly(55), { size: 34, anchor: 'l' }); ctx.globalAlpha = A; }
  }, { x: 940, y: 820, w: 1700, h: 20, b: 0, r: 0, gp: 0 });
  const legb = LP.text('<dim>\u25a0 explicit bound</dim>     <bad>\u25a0 largest actual member</bad>', { x: 960, y: 190, size: 36 });
  s.add(bp); s.play(LP.fadeIn(legb));
  s.at('b'); s.play(bp.to({ b: 1 }, { dur: 2 }));
  s.at('r'); s.play(bp.to({ r: 1 }, { dur: 2 }));
  s.badge('COMPUTED', 'paper A, tabA_blocks');
  s.at('u'); s.play(bp.to({ gp: 1 }, { dur: .8 }));
});
