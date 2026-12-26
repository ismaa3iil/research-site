/* Chapter 2 — Why the far rows are harder (B2.1 - B2.9, predict 1, activity A2) */
LP.chapter('02_harder', { title: 'Why the far rows are harder', subtitle: 'seven primes, a 231-digit bound, and the Euler equation', kicker: 'Chapter 2' }, s => {
  const { C, util: U } = LP; const L5 = LP.L5; const J = L5.J;
  s.card({ hold: .6 });

  // B2.1 — the staircase S(d)
  s.title('How many primes can a member of row d have?');
  const ax = LP.axes({ x: 980, y: 590, w: 1380, h: 560, xr: [2, 130], yr: [0, 8], xstep: 16, ystep: 1, xlabel: 'row d', ylabel: 'distinct primes s', size: 30 });
  const S = d => 1 + Math.floor(Math.log2(d - 1));
  const pts = []; for (let d = 2; d <= 130; d++) { if (d > 2 && S(d) !== S(d - 1)) pts.push([d, S(d - 1)]); pts.push([d, S(d)]); }
  const stair = ax.series(pts, { color: C.n, width: 5 });
  const fS = LP.tex(String.raw`S(\cd{d}) = 1 + \bigl\lfloor \log_2(\cd{d}-1) \bigr\rfloor`, { x: 700, y: 200, size: 60 });
  s.say('Why did the map stop at sixty-four? {@s}A member of row d has at most one plus the floor of log base two of d minus one distinct prime factors. {@b}For d from sixty-five to one hundred twenty-eight, that is seven.');
  s.play(LP.create(ax, { dur: .9 }));
  s.at('s');
  s.play(LP.write(fS, { dur: 1.4 }), LP.create(stair, { dur: 3.2 }).delay(.3));
  const [bx0, by0] = ax.p(65, 8), [bx1, by1] = ax.p(128, 0);
  const band = LP.rect({ x: (bx0 + bx1) / 2, y: (by0 + by1) / 2, w: bx1 - bx0, h: by1 - by0, r: 0, fill: U.rgba(C.d, .15), stroke: null });
  const [sx0, sy] = ax.p(65, 7), [sx1] = ax.p(128, 7);
  const step7 = LP.line([sx0, sy], [sx1, sy], { color: C.n, width: 9, glow: 18 });
  const seven = LP.text('<n>7</n>', { x: (sx0 + sx1) / 2, y: sy - 46, size: 56, weight: 700 });
  const sle = LP.tex(String.raw`\cn{s} \le S(\cd{d})`, { x: 1480, y: 200, size: 56 });
  s.at('b');
  s.play(LP.fadeIn(band, { dur: .6 }), LP.create(step7, { dur: .8 }), LP.growIn(seven).delay(.5), LP.write(sle).delay(.6));
  s.badge('PROVED', 'Carlip, Jacobson, Somer');
  s.play(LP.indicate(seven, { color: C.n, scale: 1.4 }));

  // B2.2 — the 231-digit bound
  s.say('And the size bound that makes each row finite has two hundred thirty-one digits here. {@n}No computer can test numbers one at a time up to that. {@p}So we search through prime factors instead, never through n itself.');
  s.play(LP.fadeOut(ax, band, step7, seven, sle, fS, { dur: .5 }));
  s.title('The row bound for rows 65 to 128');
  const fB = LP.tex(String.raw`\cn{n} \;<\; \dfrac{(M+1)^{2M}-(M+1)^{M}}{M}, \qquad M = 64`, { x: 960, y: 230, size: 64 });
  const big = ((65n ** 128n) - (65n ** 64n)) / 64n; const digs = big.toString();
  const PER = 47, cw = LP.textWidth('0', 34, { font: 'mono' });
  const block = LP.custom((ctx, p) => { const n = Math.floor(p.k); for (let i = 0; i < n && i < digs.length; i++) { const r = Math.floor(i / PER), c = i % PER; const hl = i < 29 && p.hl > 0; LP.g.text(ctx, digs[i], -p.w / 2 + (c + .5) * cw, -p.h / 2 + 24 + r * 52, { size: 34, font: 'mono', color: hl ? U.mix(C.dim, C.n, p.hl) : C.dim }); } }, { x: 960, y: 560, w: PER * cw, h: 5 * 52, k: 0, hl: 0 });
  const nd = LP.counter({ x: 1720, y: 400, value: 0, size: 48, color: C.text, anchor: 'r', suffix: ' digits' });
  s.play(LP.write(fB, { dur: 1.2 }), LP.fadeIn(nd));
  s.badge('PROVED', 'row bound: paper A, Thm 1.4');
  s.play(block.to({ k: 231 }, { dur: 3.6, ease: 'linear' }), LP.count(nd, 231, { dur: 3.6, ease: 'linear' }));
  const [hx] = [-PER * cw / 2 + 29 * cw / 2 + 960];
  const mk = LP.text('<n>$10^{28}$ reaches only this far</n>', { x: 700, y: 386, size: 36 });
  const mkL = LP.line([-PER * cw / 2 + 960, 410], [-PER * cw / 2 + 960 + 29 * cw, 410], { color: C.n, width: 4 });
  s.at('n');
  s.play(block.to({ hl: 1 }, { dur: .6 }), LP.create(mkL), LP.fadeIn(mk, { from: 'down' }));
  const one = LP.text('test <n>n</n> = 9, 15, 21, 25, 27, \u2026  one at a time', { x: 960, y: 820, size: 40, color: C.dim });
  s.play(LP.fadeIn(one, { from: 'left' }));
  const crs = LP.cross(one, { color: C.bad }); s.play(LP.create(crs));
  const pf = LP.text('instead: choose the primes <n>p\u2081 < p\u2082 < \u2026 < p\u209b</n> of <n>n</n>', { x: 960, y: 920, size: 40 });
  s.at('p');
  s.play(LP.fadeIn(pf, { from: 'down' }));
  s.play(LP.indicate(pf, { color: C.L, scale: 1.05 }));

  // B2.3 — three ratios on the example 52 018 341
  s.say('Three ratios organize everything. {@L}L is n minus one over d. {@k}Kappa says how many times L fits into lambda. {@h}H says how many times lambda fits into phi, Euler\'s count of units. {@j}Their product, kappa times H, we call j.');
  s.play(LP.fadeOut(fB, block, nd, mk, mkL, one, crs, pf, s.titleMob, { dur: .5 }));
  s.title('<n>n = 52\u2009018\u2009341 = 3 \u00b7 23 \u00b7 31 \u00b7 83 \u00b7 293</n>   (row 79)');
  const X0 = 300, sc = v => (Math.log10(v) - 5) / 3 * 1100 + 110;
  const bars = [['<n>n \u2212 1 = 52\u2009018\u2009340</n>', 52018340, C.n], ['<phi>\u03c6(n) = 31\u2009606\u2009080</phi>', 31606080, C.phi], ['<lam>\u03bb(n) = 1\u2009975\u2009380</lam>', 1975380, C.lam], ['<L>L = 658\u2009460</L>', 658460, C.L]].map(([lab, v, c], i) => {
    const w = sc(v), y = 420 + i * 125; const r = LP.rect({ x: X0 + w / 2, y, w, h: 56, r: 10, fill: U.rgba(c, .3), stroke: c, width: 3 });
    const t = LP.text(lab, { x: X0 + 16, y: y - 56, size: 34, anchor: 'l' }); return { r, t, w, y };
  });
  const scaleNote = LP.text('log scale', { x: X0, y: 960, size: 30, color: C.dim, anchor: 'l' });
  s.play(LP.stagger(.2, ...bars.map(b => LP.par(LP.create(b.r, { dur: .7 }), LP.fadeIn(b.t)))), LP.fadeIn(scaleNote));
  const fr = LP.tex(String.raw`\cL{L}=\frac{\cn{n}-1}{\cd{d}},\quad \kappa=\frac{\lam(\cn{n})}{\cL{L}},\quad H=\frac{\ph(\cn{n})}{\lam(\cn{n})},\quad \cj{j}=\kappa H`, { x: 960, y: 205, size: 52 });
  s.at('L');
  s.play(LP.write(fr, { dur: 2 }), LP.indicate(bars[3].r, { color: C.L, scale: 1.05 }));
  const end = b => [X0 + b.w + 18, b.y];
  const ck = LP.curvedArrow(end(bars[3]), end(bars[2]), { bend: -.6, color: C.text });
  const ckL = LP.text('\u00d7 \u03ba = 3', { x: X0 + bars[2].w + 160, y: (bars[2].y + bars[3].y) / 2, size: 40, anchor: 'l', weight: 600 });
  s.at('k');
  s.play(LP.create(ck), LP.fadeIn(ckL, { from: 'left' }));
  const ch = LP.curvedArrow(end(bars[2]), end(bars[1]), { bend: -.5, color: C.text });
  const chL = LP.text('\u00d7 H = 16', { x: X0 + bars[1].w + 170, y: (bars[1].y + bars[2].y) / 2 + 10, size: 40, anchor: 'l', weight: 600 });
  s.at('h');
  s.play(LP.create(ch), LP.fadeIn(chL, { from: 'left' }));
  const jv = LP.text('<phi>j = 3 \u00b7 16 = 48</phi>', { x: 1560, y: 950, size: 48, weight: 700 });
  s.at('j');
  s.play(LP.fadeIn(jv, { scale: .6 }), LP.indicate(ckL, { color: J }), LP.indicate(chL, { color: J }).delay(.2));

  // B2.4 — the Euler equation, derived
  s.say('Multiply the ratios together, and everything collapses into a single equation: {@e}d times phi of n equals j times n minus one. {@n}This is the Euler equation. {@w}Every member of row d satisfies it, for a whole number j smaller than d.');
  s.play(LP.fadeOut(ck, ckL, ch, chL, scaleNote, { dur: .4 }), LP.to(bars.map(b => b.r).concat(bars.map(b => b.t)), { opacity: .25 }, { dur: .6 }));
  const dv = LP.tex(String.raw`\ph(\cn{n}) = H\,\lam(\cn{n}) = H\,\kappa\,\cL{L} = \cj{j}\,\cL{L} = \cj{j}\,\frac{\cn{n}-1}{\cd{d}}`, { x: 960, y: 205, size: 60 });
  s.play(LP.fadeOut(fr, { dur: .3 }), LP.write(dv, { dur: 2.4 }).delay(.3));
  const eu = LP.tex(String.raw`\cd{d}\,\ph(\cn{n}) = \cj{j}\,(\cn{n}-1)`, { x: 960, y: 420, size: 92 });
  s.at('e');
  s.play(LP.fadeOut(bars.map(b => b.r).concat(bars.map(b => b.t)), { dur: .4 }), LP.morph(dv, eu, { dur: 1.4 }), LP.fadeOut(jv, { dur: .4 }));
  const rng = LP.tex(String.raw`1 \le \kappa \le \cj{j} \le \cd{d}-1`, { x: 960, y: 570, size: 56 });
  s.at('n');
  s.play(LP.indicate(eu, { color: C.n, scale: 1.06 }));
  s.badge('PROVED', 'paper C \u00a72');
  s.at('w');
  s.play(LP.write(rng, { dur: 1 }));
  const chk = LP.text('<d>79</d> \u00b7 <phi>31\u2009606\u2009080</phi> = 2\u2009496\u2009880\u2009320 = <phi>48</phi> \u00b7 <n>52\u2009018\u2009340</n>   <good>\u2713</good>', { x: 960, y: 760, size: 42 });
  s.play(LP.fadeIn(chk, { from: 'down' }));

  // B2.5 — a class (d, j, K, s)
  s.say('A class is four letters: d, j, K and s. {@s}The letter s counts the distinct primes. {@k}K is n divided by its radical, the part that comes from repeated primes. {@e}Two hundred sixty-one is three squared times twenty-nine: row sixty-five, j forty-two, K three, s two.');
  s.play(LP.fadeOut(eu, rng, chk, s.titleMob, { dur: .5 }));
  s.title('A class: four numbers (<d>d</d>, <phi>j</phi>, K, <n>s</n>)');
  const tg1 = L5.tag(['65', '42', '3', '2'], { x: 1300, y: 330 });
  const fK = LP.tex(String.raw`K = \frac{\cn{n}}{\operatorname{rad}(\cn{n})}`, { x: 1300, y: 560, size: 60 });
  s.play(LP.create(tg1, { dur: .7 }));
  s.at('s');
  s.play(tg1.to({ pulse: 3, pulseAmt: 1 }, { dur: .4 }), tg1.to({ pulseAmt: 0 }, { dur: .4 }).delay(.9));
  s.at('k');
  s.play(LP.write(fK, { dur: 1 }), tg1.to({ pulse: 2, pulseAmt: 1 }, { dur: .4 }), tg1.to({ pulseAmt: 0 }, { dur: .4 }).delay(1.4));
  const e261 = LP.tex(String.raw`\cn{261} = \pt{p3}{\cn{3}}^{\pt{ex}{2}} \cdot \cn{29}`, { x: 420, y: 330, size: 64 });
  s.at('e');
  s.play(LP.write(e261, { dur: .9 }));
  const arr = LP.curvedArrow(e261.part('ex'), [1300 + 95, 300], { bend: -.3, color: C.text, gap: 10 });
  s.play(LP.create(arr, { dur: .6 }), tg1.to({ k: 1 }, { dur: .4 }), tg1.to({ k: 2 }, { dur: .4 }).delay(.3), tg1.to({ k: 3 }, { dur: .4 }).delay(.6), tg1.to({ k: 4 }, { dur: .4 }).delay(.9));
  const c261 = LP.text('<d>65</d> \u00b7 <phi>168</phi> = 10\u2009920 = <phi>42</phi> \u00b7 <n>260</n>', { x: 1300, y: 720, size: 40, color: C.dim });
  s.play(LP.fadeIn(c261, { from: 'up' }));

  // B2.6 — two more members
  s.say('Six hundred fifty-one, three times seven times thirty-one, sits in the same row, {@a}with j thirty-six, K one, s three. {@b}And fifty-two million, eighteen thousand, three hundred forty-one, with five primes, {@c}lives in class seventy-nine, forty-eight, one, five.');
  s.play(LP.fadeOut(fK, c261, arr, { dur: .4 }), LP.to(e261, { scale: .8, x: 400, y: 320 }, { dur: .6 }));
  const e651 = LP.text('<n>651 = 3 \u00b7 7 \u00b7 31</n>', { x: 140, y: 560, size: 48, anchor: 'l' });
  const tg2 = L5.tag(['65', '36', '1', '3'], { x: 1300, y: 560 });
  const e52 = LP.text('<n>52\u2009018\u2009341 = 3 \u00b7 23 \u00b7 31 \u00b7 83 \u00b7 293</n>', { x: 140, y: 790, size: 40, anchor: 'l' });
  const tg3 = L5.tag(['79', '48', '1', '5'], { x: 1300, y: 790 });
  s.play(LP.fadeIn(e651, { from: 'left' }), LP.create(tg2, { dur: .6 }));
  s.at('a');
  s.play(LP.stagger(.3, ...[1, 2, 3, 4].map(k => tg2.to({ k }, { dur: .3 }))));
  s.at('b');
  s.play(LP.fadeIn(e52, { from: 'left' }), LP.create(tg3, { dur: .6 }));
  s.at('c');
  s.play(LP.stagger(.3, ...[1, 2, 3, 4].map(k => tg3.to({ k }, { dur: .3 }))));
  s.play(LP.fadeOut(e261, e651, e52, { dur: .4 }), LP.stagger(.12, ...[tg1, tg2, tg3].map((t, i) => t.to({ x: 1600, y: 180 + i * 80, scale: .56, labels: 0 }, { dur: .8 }))));

  // B2.7 — 2^(s-1) divides H
  s.say('Now the key constraint. {@o}Every odd prime contributes an even number, p minus one, {@h}and H measures how much these numbers overlap. {@d}Two to the power s minus one always divides H, and therefore j. {@m}More primes force j to be a bigger power of two.');
  s.play(LP.fadeOut(s.titleMob, { dur: .3 }));
  s.title('Each prime brings a factor 2 into <phi>\u03c6</phi>');
  const rows = [[3, ['2']], [23, ['2', '11']], [31, ['2', '3', '5']], [83, ['2', '41']], [293, ['2', '2', '73']]];
  const beadRows = rows.map(([p, fs], i) => { const y = 300 + i * 112; const lab = LP.text(`<n>p = ${p}</n>:  p \u2212 1 =`, { x: 520, y, size: 38, anchor: 'r' });
    const beads = fs.map((f, k) => LP.node({ x: 600 + k * 92, y, r: 34, label: f, size: 32, fill: f === '2' ? C.text : '#26365a', stroke: f === '2' ? C.text : C.dim })); return { lab, beads }; });
  s.at('o');
  s.play(LP.stagger(.25, ...beadRows.map(r => LP.par(LP.fadeIn(r.lab, { from: 'left' }), LP.create(r.beads, { lag: .08, dur: .5 })))));
  const Hbox = LP.rect({ x: 1420, y: 520, w: 420, h: 220, r: 20, fill: '#16203a', stroke: C.phi, width: 3, z: -1 });
  const Hlab = LP.text('H', { x: 1420, y: 440, size: 44, weight: 700, color: C.phi });
  s.at('h');
  s.play(LP.create(Hbox, { dur: .6 }), LP.fadeIn(Hlab));
  const flyers = [0, 1, 2, 3].map(i => beadRows[i].beads[0]);
  s.play(LP.stagger(.2, ...flyers.map((b, i) => LP.moveTo(b, 1300 + i * 80, 540, { dur: .8 }))));
  const H16 = LP.text('<phi>$2^4 = 16 = H$</phi>', { x: 1420, y: 700 + 100, size: 48, weight: 700 });
  s.play(LP.fadeIn(H16, { from: 'up' }));
  const fH = LP.tex(String.raw`2^{\,\cn{s}-1} \;\mid\; H \;\mid\; \cj{j}`, { x: 1420, y: 920, size: 64 });
  s.at('d');
  s.play(LP.write(fH, { dur: 1 }));
  s.badge('PROVED', 'paper C \u00a72');
  const tbl = LP.table({ rows: [['s', '2', '3', '4', '5', '6', '7'], ['2\u02e2\u207b\u00b9', '2', '4', '8', '16', '32', '64']], x: 640, y: 900, colW: [110, 92, 92, 92, 92, 92, 92], rowH: 58, size: 36, colColors: [C.dim, J, J, J, J, J, J] });
  s.at('m');
  s.play(tbl.reveal({ lag: .1 }));
  s.play(tbl.highlightCell(1, 6, J));

  // B2.8 — PAUSE AND PREDICT 1
  s.say('Pause and predict. {@t}In rows sixty-five to one hundred twenty-eight, take a member with seven prime factors. Which values can j take? {@r}Remember: j is less than d, so at most one hundred twenty-seven, and two to the sixth must divide it.');
  s.play(LP.fadeOut(...beadRows.flatMap(r => [r.lab, ...r.beads]), Hbox, Hlab, H16, fH, tbl, tg1, tg2, tg3, s.titleMob, { dur: .5 }));
  s.title('Seven primes: what can <phi>j</phi> be?');
  const tg7 = L5.tag(['65\u2026128', '', '', '7'], { x: 960, y: 360, size: 42, q: 1, k: 4 });
  const nl = LP.numberLine({ x: 960, y: 640, len: 1500, min: 0, max: 128, step: 8, labelStep: 16, size: 30 });
  s.at('t');
  s.play(LP.create(tg7, { dur: .6 }));
  s.play(tg7.to({ pulse: 1, pulseAmt: 1 }, { dur: .4 }));
  s.at('r');
  s.play(LP.create(nl, { dur: 1.2 }), tg7.to({ pulseAmt: .3 }, { dur: .6, ease: 'thereBack' }));
  const cap = LP.text('<phi>j</phi> \u2264 127,   <phi>j</phi> a multiple of 2\u2076 = 64', { x: 960, y: 800, size: 40, color: C.dim });
  s.play(LP.fadeIn(cap, { from: 'up' }));
  s.predict({ question: 'A member of rows 65\u2013128 with seven prime factors: which values can <phi>j</phi> take?', choices: ['any even <phi>j</phi> < d', 'only 64', '64 and 128', '32, 64, 96'], answer: 1, think: 4,
    feedback: ['Seven primes force 2\u2076 to divide j.', 'Yes: the only multiple of 64 below 128.', '128 is not below d \u2264 128.', 'That is the list for six primes.'] });

  // B2.9 — answer
  s.say('Only sixty-four. {@k}With seven primes, j must be sixty-four, and K must be one. {@six}With six primes, j is thirty-two, sixty-four, or ninety-six. {@c}Counting every admissible quadruple gives twelve thousand four hundred thirty-eight classes to search.');
  const d64 = LP.dot({ x: nl.p(64)[0], y: 640, r: 16, color: J, halo: 1, label: '64', labelSize: 40 });
  const x128 = LP.text('<bad>128 > 127</bad>', { x: nl.p(128)[0] - 30, y: 560, size: 32 });
  s.play(LP.growIn(d64), LP.fadeIn(x128));
  s.play(LP.fadeOut(cap, { dur: .3 }));
  s.at('k');
  s.play(tg7.to({ vals: ['65\u2026128', '64', '1', '7'], q: 0, pulseAmt: 0 }, { dur: .5 }));
  const nl6 = LP.numberLine({ x: 960, y: 820, len: 1500, min: 0, max: 128, step: 8, labelStep: 16, size: 30 });
  const l6 = LP.text('<n>s = 6</n>', { x: 150, y: 780, size: 34, anchor: 'l' }); const l7 = LP.text('<n>s = 7</n>', { x: 150, y: 600, size: 34, anchor: 'l' });
  s.at('six');
  s.play(LP.create(nl6, { dur: .8 }), LP.fadeIn(l6, l7));
  s.play(LP.stagger(.25, ...[32, 64, 96].map(v => LP.growIn(LP.dot({ x: nl6.p(v)[0], y: 820, r: 14, color: J, halo: .8, label: String(v), labelSize: 36 })))));
  const ctab = LP.table({ rows: [['s', 'classes'], ['2', '7\u2009274'], ['3', '3\u2009108'], ['4', '1\u2009288'], ['5', '512'], ['6', '192'], ['7', '64'], ['total', '12\u2009438']], x: 1500, y: 330, colW: [120, 200], rowH: 44, size: 32, align: 'center', colColors: [C.n, C.text] });
  s.at('c');
  s.play(LP.to([tg7], { x: 700, scale: .8 }, { dur: .6 }), ctab.reveal({ lag: .08 }));
  s.play(ctab.highlightRow(7, C.n), LP.recolor(ctab.cell(7, 1), C.n));
  s.badge('COMPUTED', 'recounted, checks/c1');

  s.activity({
    id: 'build-class', title: 'Build a class',
    prompt: 'Choose a row <d>d</d> and a number of primes <n>s</n>: the admissible classes are the <phi>j</phi> < <d>d</d> divisible by 2\u02e2\u207b\u00b9 and the odd K dividing <phi>j</phi>/2\u02e2\u207b\u00b9. Find a <d>d</d> for which <n>s = 6</n> allows K = 3. Then: how many classes with <n>s = 7</n> does each row have?',
    controls: [
      { type: 'slider', id: 'd', label: 'row <d>d</d>', min: 65, max: 128, value: 76 },
      { type: 'stepper', id: 's', label: 'primes <n>s</n>', min: 2, max: 7, value: 6 },
      { type: 'buttons', id: 'm', label: 'member', options: ['261', '651', '2701', '52018341', '4752717761'], value: '651' },
    ],
    demo: (dd, v) => {
      const cls = L5.classes(v.d, v.s);
      dd.add(LP.text(`row <d>${v.d}</d>, <n>s = ${v.s}</n>:  ${cls.length} admissible class${cls.length === 1 ? '' : 'es'}`, { x: 60, y: 80, size: 58, anchor: 'l', weight: 600 }));
      const show = cls.slice(0, 14);
      show.forEach((c, i) => dd.add(L5.mini(c, { x: 70 + (i % 2) * 440, y: 200 + Math.floor(i / 2) * 104, anchor: 'l', size: 50, bg: c[2] > 1 ? '#3a2a10' : '#16203a' })));
      if (cls.length > 14) dd.add(LP.text(`\u2026 and ${cls.length - 14} more`, { x: 80, y: 960, size: 48, color: C.dim, anchor: 'l' }));
      const A = NT.anatomy(BigInt(v.m)); const r = L5.rowOf(v.m);
      const lines = [`<n>${U.fmt(BigInt(v.m))} = ${A.factorString}</n>`, `<phi>\u03c6 = ${U.fmt(BigInt(A.phi))}</phi>`, `<lam>\u03bb = ${U.fmt(BigInt(A.lambda))}</lam>`, `\u03ba = ${A.kappa},  H = ${A.H}`, `class (<d>${A.dLambda}</d>, <phi>${A.j}</phi>, ${A.K}, <n>${A.omega}</n>)`, `Euler: ${A.dLambda} \u00b7 \u03c6 = ${A.j} \u00b7 (n \u2212 1)  ` + ((BigInt(A.dLambda) * BigInt(A.phi) === BigInt(A.j) * (BigInt(v.m) - 1n)) ? '<good>\u2713</good>' : '<bad>\u2717</bad>')];
      dd.add(LP.rect({ x: 1440, y: 560, w: 900, h: 820, r: 20, fill: '#16203a', stroke: C.dim, width: 2 }));
      lines.forEach((t, i) => dd.add(LP.text(t, { x: 1020, y: 220 + i * 112, size: 50, anchor: 'l', maxWidth: 860 })));
      if (r) dd.add(LP.text(`<dim>member of row ${r}</dim>`, { x: 1020, y: 920, size: 46, anchor: 'l' }));
    },
    readout: v => { const c = L5.classes(v.d, v.s); const k3 = c.some(q => q[2] === 3); return v.s === 6 ? (k3 ? `<good>K = 3 occurs: j = 96 is below d = ${v.d}.</good>` : '<dim>no K = 3 here: for s = 6 it needs j = 96 < d.</dim>') : v.s === 7 ? `<phi>s = 7: exactly one class, (${v.d}, 64, 1, 7)</phi>` : `${c.length} classes`; },
    demoHeight: 480,
    check: { label: 'classes with s = 7 per row', answer: 1, right: 'Exactly one: (d, 64, 1, 7).', wrong: 'Set s = 7 and look at the list.' },
    hold: 2,
  });
});
