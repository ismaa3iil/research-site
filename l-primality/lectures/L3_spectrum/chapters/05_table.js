/* Chapter 5 — The table through 64: the 234 members, their structure, the spectral gap (the key image), how the
   list was found and checked, and the primality test it gives. */
LP.chapter('05_table', { title: 'The table through 64', kicker: 'Chapter 5' }, s => {
  const { C, util: U, g } = LP; const L3 = LP.L3, D = L3.D;
  const keepT = () => ({ dur: .5, keep: s.titleMob });
  const M = L3.members; const OM = { 1: C.n, 2: C.bad, 3: C.lam, 4: C.phi };
  s.card({ hold: .4 });
  s.title('The table through 64');

  // ---------------------------------------------------------------- 5.1
  s.say('Paper A carries the search through every line up to sixty-four. {@r}The result: two hundred thirty-four odd composites in all, and no others. {@h}Here they are, every one, plotted by index and by size.');
  const ax = LP.axes({ x: 980, y: 560, w: 1500, h: 640, xr: [.5, 64.5], yr: [1, 1e16], ylog: true, xstep: 8, xlabel: 'index d', ylabel: 'n (log scale)', size: 30, yfmt: v => { const e = Math.round(Math.log10(v)); return e % 4 ? '' : e === 0 ? '1' : '10' + U.sup(e); } });
  const pick = { w1: m => m.omega === 1, w2: m => m.omega === 2 && !/\^/.test(m.fac), carm: m => m.carm, r49: m => m.d === 49, none: () => true };
  const ts = LP.custom((ctx, p, t) => {
    const a = ax.at(t), A = ctx.globalAlpha; const f = pick[p.sel] || pick.none;
    for (const m of M) { if (m.d > p.k) continue; const u = U.clamp((p.k - m.d) / 3 + .34); const x = a.x + ax.lx(m.d, a) - 960, y = a.y + ax.ly(Number(m.n), a) - 540;
      const on = f(m); const al = on ? 1 : 1 - .82 * p.fa; ctx.globalAlpha = A * al * U.clamp(u * 3); const r = p.r * LP.ease.outBack(U.clamp(u * 2)) * (on && p.fa > 0 && p.sel !== 'none' ? 1 + .35 * p.fa : 1);
      if (m.omega === 1) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.strokeStyle = C.n; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = U.rgba(C.bad, .5); ctx.fill(); }
      else g.dot(ctx, x, y, r, OM[m.omega], on && p.fa > .5 && p.sel !== 'none' ? .6 : 0);
      if (p.sel === 'carm' && m.carm && p.fa > 0) { ctx.globalAlpha = A * p.fa; ctx.beginPath(); ctx.arc(x, y, r + 6, 0, 7); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.stroke(); } }
    ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1500, h: 640, k: 0, r: 9, sel: 'none', fa: 0 });
  const cnt = LP.counter({ x: 1640, y: 250, value: 0, size: 96, color: C.bad });
  const cntl = LP.text('members', { x: 1640, y: 320, size: 34, color: C.dim });
  s.play(LP.create(ax, { dur: 1 }));
  s.add(ts);
  s.at('r'); s.play(ts.to({ k: 66 }, { dur: 6.4, ease: 'linear' }), LP.fadeIn(cnt, cntl), LP.count(cnt, 234, { dur: 6.4, ease: 'linear' }));
  s.badge('COMPUTED', '3 independent programs');

  // ---------------------------------------------------------------- 5.2
  s.say('Twenty-one are prime powers, {@a}fifty have two prime factors, one hundred thirty-seven have three, and twenty-six have four. {@n}None has five, {@t}although the theory allows five from line seventeen and six from line thirty-three.');
  const legend = [[1, 'prime powers', 21], [2, 'two primes', 50], [3, 'three primes', 137], [4, 'four primes', 26], [5, 'five or more', 0]].map(([w, t, c], i) => {
    const y = 250 + i * 50; const dot = w === 1 ? LP.circle({ x: 380, y, r: 11, stroke: C.n, width: 4, fill: U.rgba(C.bad, .5) }) : LP.dot({ x: 380, y, r: 11, color: w <= 4 ? OM[w] : C.dim });
    const tx = LP.text(`${t}:`, { x: 404, y, size: 32, anchor: 'l', color: w <= 4 ? C.text : C.dim }); const k = LP.counter({ x: 690, y, value: 0, size: 34, color: w <= 4 ? OM[w] : C.dim }); return { dot, tx, k, c }; });
  const lgBg = LP.rect({ x: 520, y: 350, w: 430, h: 270, r: 16, fill: U.rgba(C.bg0, .88), stroke: U.rgba(C.text, .2), width: 2 });
  s.play(LP.fadeIn(lgBg), LP.stagger(.12, legend.map(l => LP.fadeIn(l.dot, l.tx, l.k))));
  s.play(LP.count(legend[0].k, 21, { dur: .8 }));
  s.at('a'); s.play(LP.stagger(.6, legend.slice(1, 4).map(l => LP.count(l.k, l.c, { dur: .9 }))));
  s.at('n'); s.play(LP.indicate(legend[4].tx, { color: C.text, scale: 1.1 }));
  const vl = [[17, 's \u2264 5 allowed'], [33, 's \u2264 6 allowed']].map(([d, t]) => { const [x, y0] = ax.p(d - .5, 1e16), [, y1] = ax.p(d - .5, 1); return [LP.line([x, y0], [x, y1], { color: C.phi, width: 3, dash: [10, 8] }), LP.text(`<phi>${t}</phi>`, { x: x + 12, y: y1 - 30, size: 30, anchor: 'l' })]; });
  s.at('t'); s.play(LP.stagger(.5, vl.map(([l, t]) => LP.par(LP.create(l, { dur: .7 }), LP.fadeIn(t).delay(.3)))));

  // ---------------------------------------------------------------- 5.3
  s.say('The prime powers draw a clean diagonal: {@p}p squared sits on line p plus one. {@e}Twenty-five on six, forty-nine on eight, one hundred twenty-one on twelve, all the way to sixty-one squared on line sixty-two. {@c}Four cubes and a fourth power join them.');
  s.play(LP.fadeOut(vl.flat(), { dur: .4 }), ts.to({ sel: 'w1', fa: 1 }, { dur: .6 }));
  const sqc = ax.plot(d => (d - 1) * (d - 1), { x0: 4, x1: 62, color: C.n, width: 2.5, dash: [8, 6] });
  s.at('p'); s.play(LP.create(sqc, { dur: 1.6 }));
  const fp = LP.tex(String.raw`\cd{d_\lambda}(\cn{p}^{2}) = \cn{p} + 1`, { x: 1250, y: 300, size: 60 });
  s.play(LP.write(fp, { dur: 1 }));
  s.badge('PROVED', 'paper A, Prop. 2.3a');
  const lab = (n, d, t, dx = 0, dy = -34) => { const [x, y] = ax.p(d, n); return LP.text(t, { x: x + dx, y: y + dy, size: 30, color: C.n, weight: 600 }); };
  s.at('e'); const sl = [lab(25, 6, '25', -10), lab(49, 8, '49', 10), lab(121, 12, '121'), lab(3721, 62, '61\u00b2', -10)]; s.play(LP.stagger(1.1, sl.map(m => LP.fadeIn(m, { from: 'down' }))));
  s.at('c'); const cl = [lab(27, 13, '27', 0, 34), lab(125, 31, '125', 0, 34), lab(343, 57, '343', 0, 34), lab(81, 40, '81 = 3\u2074', 0, 34)]; s.play(LP.stagger(.3, cl.map(m => LP.fadeIn(m, { from: 'up' }))));

  // ---------------------------------------------------------------- 5.4
  s.say('The two-prime members obey a ceiling: {@c}at most d minus one times d minus two, over two. {@r}It is reached by p times two p minus one when both are prime: {@l}fifteen, ninety-one, seven hundred three, eighteen ninety-one.');
  s.play(LP.fadeOut(sqc, fp, sl, cl, { dur: .4 }), ts.to({ fa: 0 }, { dur: .3 }));
  s.play(ts.to({ sel: 'w2', fa: 1 }, { dur: .5 }));
  const ceil = ax.plot(d => (d - 1) * (d - 2) / 2, { x0: 4, x1: 64, color: C.lam, width: 3 });
  s.at('c'); s.play(LP.create(ceil, { dur: 1.5 }));
  const fc = LP.tex(String.raw`pq \in G(\cd{d}) \;\Longrightarrow\; pq \le \tfrac12(\cd{d}-1)(\cd{d}-2)`, { x: 1180, y: 820, size: 56 });
  s.at('r'); s.play(LP.write(fc, { dur: 1.2 }));
  s.badge('PROVED', 'paper A, Prop. 2.3c');
  s.at('l'); const cel = [[15, 7], [91, 15], [703, 39], [1891, 63]].map(([n, d]) => lab(n, d, `${n}`, -20, -36)); cel.forEach(m => m.set({ color: C.bad })); s.play(LP.stagger(.4, cel.map(m => LP.fadeIn(m, { from: 'down' }))));

  // ---------------------------------------------------------------- 5.5
  const giant = M.find(m => m.n === '1208361237478669');
  s.say('The giant sits on line forty-nine: {s:1 208 361 237 478 669|one quadrillion, two hundred eight trillion and more}, {@f}the product of fifty-three, six hundred fifty-three, twenty-six thousand four hundred seventy-nine, and one million three hundred eighteen thousand five hundred seventy-nine. {@c}It is a Carmichael number.');
  s.play(LP.fadeOut(ceil, fc, cel, lgBg, legend.flatMap(l => [l.dot, l.tx, l.k]), { dur: .4 }), ts.to({ fa: 0 }, { dur: .3 }), LP.to([cnt, cntl], { opacity: 0 }, { dur: .4 }));
  s.play(ts.to({ sel: 'r49', fa: 1 }, { dur: .5 }));
  const [gx, gy] = ax.p(49, Number(giant.n));
  const gl = LP.tex(String.raw`\cbad{1\,208\,361\,237\,478\,669} = 53\cdot 653\cdot 26479\cdot 1318579`, { x: 960, y: 200, size: 52, fixed: true });
  s.play(LP.create(LP.surround([gx, gy], { pad: 26, color: C.bad, r: 30 }), { dur: .6 }), LP.write(gl, { dur: 1.6 }));
  s.at('f'); s.start(s.camera.to({ x: gx - 120, y: gy + 40, zoom: 1.7 }, { dur: 5, ease: 'inOut' })); s.play(LP.indicate(gl, { color: C.bad, scale: 1.04, dur: 1.2 }));
  s.at('c');
  const tg = LP.text('Carmichael:  <lam>\u03bb(n)</lam> divides n \u2212 1      row 49: <bad>12 members</bad>, least <bad>99</bad>', { x: 960, y: 270, size: 36, fixed: true });
  s.play(LP.fadeIn(tg, { from: 'up' }));

  // ---------------------------------------------------------------- 5.5b
  s.say('Twenty-six members are Carmichael numbers, which pass the Fermat test in every base prime to them. {@f}The first is five hundred sixty-one, on line seven. {@p}They agree with Richard Pinch\u2019s earlier list of Carmichael numbers of small index.');
  s.play(LP.fadeOut(gl, tg, { dur: .4 }), ts.to({ fa: 0 }, { dur: .3 }), s.camera.to({ x: 960, y: 540, zoom: 1 }, { dur: 1 }), LP.to([cnt, cntl], { opacity: 1 }, { dur: .5 }).delay(.6));
  s.play(ts.to({ sel: 'carm', fa: 1 }, { dur: .6 }));
  const cm = [[561, 7], [6601, 5], [1105, 23], [1729, 48]].map(([n, d]) => lab(n, d, `${n}`, 0, -38)); cm.forEach(m => m.set({ color: C.text }));
  s.at('f'); s.play(LP.stagger(.3, cm.map(m => LP.fadeIn(m, { from: 'down' }))));
  const kap = LP.text('<b>26</b> Carmichael members:  <lam>\u03bb(n)</lam> divides n \u2212 1', { x: 960, y: 200, size: 40 });
  s.play(LP.fadeIn(kap, { from: 'up' }));
  s.at('p');
  s.badge('COMPUTED', 'agrees with Pinch (LITERATURE), paper A \u00a75');

  // ---------------------------------------------------------------- 5.6
  s.say('The fullest row is fifty-three, with thirteen members. {@s}Fourteen rows hold a single number, {@t}and only four rows reach ten or more. {@n}Nowhere does a row get crowded.');
  s.play(LP.fadeOut(cm, kap, { dur: .4 }), ts.to({ fa: 0 }, { dur: .4 }), ax.to({ y: 345, h: 330 }, { dur: .9 }).delay(.15));
  const GB = { x0: 230, x1: 1730, y: 930 };
  const gax = L3.axis({ G: GB, ticks: [1, 8, 16, 24, 32, 40, 48, 56, 64], lab: 1 });
  const gb = L3.bars(gax, D.g, { color: C.bad, max: 13, H: 300, side: 1, bw: .7 });
  s.play(LP.create(gax, { dur: .6 }), LP.create(gb, { dur: 1.6 }));
  const [x53, y53] = gb.topAt(53); const l53 = LP.text('<bad><b>13</b></bad>', { x: x53, y: y53 - 26, size: 34 });
  s.play(LP.fadeIn(l53, { from: 'down' }));
  const singles = []; D.g.forEach((v, i) => { if (v === 1) singles.push(i + 1); });
  s.at('s'); const sd = singles.map(d => { const [x, y] = gb.topAt(d); return LP.dot({ x, y: y - 14, r: 6, color: C.text }); }); s.play(LP.growIn(sd, { lag: .06 }));
  s.at('t'); const big = [37, 49, 61].map(d => { const [x, y] = gb.topAt(d); return LP.text(`<bad>${D.g[d - 1]}</bad>`, { x, y: y - 26, size: 30 }); }); s.play(LP.stagger(.2, big.map(m => LP.fadeIn(m, { from: 'down' }))), LP.indicate(l53, { color: C.bad }));
  s.badge('COMPUTED', 'paper A, Table');

  // ---------------------------------------------------------------- A5
  s.activity({
    id: 'walk-table', title: 'Walk the table',
    prompt: 'Choose a row <d>d</d> and step through its members (the slider replaces hovering). Each member shows its factorization, <lam>\u03bb(n)</lam>, and the inherited lines where it reappears. <b>Which number appears on the most lines up to 64?</b>',
    controls: [
      { type: 'slider', id: 'd', label: 'row <d>d</d>', min: 4, max: 64, value: 7 },
      { type: 'stepper', id: 'i', label: 'member', min: 1, max: 13, value: 1 },
      { type: 'buttons', id: 'f', label: 'show', options: ['all', '\u03c9 = 1', '\u03c9 = 2', '\u03c9 = 3', '\u03c9 = 4', 'Carmichael'], value: 'all' },
    ],
    demo: (dd, v) => {
      const a2 = LP.axes({ x: 980, y: 400, w: 1560, h: 480, xr: [.5, 64.5], yr: [1, 1e16], ylog: true, xstep: 8, size: 28, ylabel: 'n' }); dd.add(a2);
      const filt = { 'all': () => true, '\u03c9 = 1': m => m.omega === 1, '\u03c9 = 2': m => m.omega === 2, '\u03c9 = 3': m => m.omega === 3, '\u03c9 = 4': m => m.omega === 4, 'Carmichael': m => m.carm }[v.f];
      const row = M.filter(m => m.d === v.d); const sel = row[Math.min(row.length, v.i) - 1];
      dd.add(LP.custom((ctx, p) => { for (const m of M) { const x = a2.lx(m.d) + 20, y = a2.ly(Number(m.n)) - 140; const on = filt(m); ctx.globalAlpha = on ? (m.d === v.d ? 1 : .55) : .1; g.dot(ctx, x, y, m === sel ? 14 : 8, OM[m.omega], m === sel ? 1.2 : 0); } ctx.globalAlpha = 1; }, { x: 960, y: 540, w: 10, h: 10 }));
      if (!sel) { dd.add(LP.text(`row <d>${v.d}</d> is empty`, { x: 960, y: 800, size: 44 })); return; }
      const lines = [sel.d].concat(sel.inh); const strip = L3.axis({ G: { x0: 200, x1: 1720, y: 790 }, ticks: [1, 8, 16, 24, 32, 40, 48, 56, 64], lp: 'rb' }); dd.add(strip);
      lines.forEach((d, k) => dd.add(L3.pin(strip, d, k ? '' : sel.n.length > 9 ? '' : sel.n, { hollow: k ? 1 : 0, drop: 1, len: 26 })));
      dd.add(LP.text(`<bad>${L3.fmt(sel.n)}</bad> = ${sel.fac.replace(/\*/g, '\u00b7')}    <lam>\u03bb = ${L3.fmt(sel.lam)}</lam>    lines \u2264 64: <d>${lines.join(', ')}</d>${sel.carm ? '    <dim>Carmichael</dim>' : ''}`, { x: 960, y: 1010, size: 34 }));
    },
    readout: v => { const row = M.filter(m => m.d === v.d); return `row <d>${v.d}</d>: <bad>${row.length}</bad> member${row.length === 1 ? '' : 's'}${row.length ? ` \u2014 showing ${Math.min(row.length, v.i)} of ${row.length}` : ''}`; },
    check: { label: 'the number on the most lines', answer: x => { const best = M.slice().sort((a, b) => b.inh.length - a.inh.length)[0]; return String(Math.round(x)) === best.n; }, right: '6601: lines 5, 10, 15, 20, 25, 30, 40, 50, 55 and 60 \u2014 ten lines.', wrong: 'Not the record. Look at row 5.' },
    reveal: 'Sorting the 234 members by the number of their lines up to 64 puts <bad>6601</bad> first, with 10 lines (351 incidences in all). Explorer: <m>explorer/index.html#atlas</m>',
    hold: 2,
  });

  // ---------------------------------------------------------------- 5.7  THE KEY IMAGE
  s.say('Now put the two sides together. {@a}Above the axis, the base-ten primes below one hundred million: {@p}five point six seven million of them on lines one to sixty-four. {@b}Below the axis, all base-ten pseudoprimes in the same range with index sixty-four or less: {@c}eighteen.');
  s.clear(keepT());
  const GK = { x0: 250, x1: 1760, y: 640 };
  const kax = L3.axis({ G: GK, prism: 1, lp: 'none' });
  const pc = D.primes['10']['100000000'].count_d, pT = pc.reduce((a, b) => a + b, 0); // 5 669 985
  const ps = new Array(64).fill(0); for (const [n, d] of D.psp10.low) ps[d - 1]++;
  const KS = { log: true, min: 1, max: 1e7, H: 440 };
  const yb = L3.bars(kax, pc, Object.assign({ color: C.n, glow: .6 }, KS));
  const scale = LP.custom((ctx, p) => { const A = ctx.globalAlpha; ctx.globalAlpha = A * p._draw * .8; for (let e = 0; e <= 7; e++) { const y = -e / 7 * 440; g.line(ctx, GK.x0 - 960, y, GK.x1 - 960, y, { color: C.faint, width: 1.2, dash: [3, 9] }); if (e % 2 === 0 || e === 7) g.text(ctx, e === 0 ? '1' : '10' + U.sup(e), GK.x0 - 970, y, { size: 28, color: C.dim, anchor: 'r' }); } ctx.globalAlpha = A; }, { x: 960, y: GK.y - 220, w: 1600, h: 20 });
  scale.fn = ((f0) => (ctx, p, t, m) => { ctx.translate(0, 220); f0(ctx, p, t, m); })(scale.fn);
  // the composite side: one red dot per composite, stacked below its line; vals animate between two data sets
  const dots = LP.custom((ctx, p) => { const A = ctx.globalAlpha; for (let i = 0; i < 64; i++) { const c = Math.round(p.v[i]); const x = L3.X(i + 1, 64, GK) - 960; for (let k = 0; k < c; k++) { const u = U.clamp(p._draw * 11 - i / 8 - k * .15); if (u <= 0) continue; ctx.globalAlpha = A * u; g.dot(ctx, x, 80 + k * p.sp - 150 + (1 - LP.ease.outBounce(u)) * -60, p.r, C.bad, .7); } } ctx.globalAlpha = A; }, { x: 960, y: GK.y + 150, w: 1520, h: 300, v: ps.slice(), sp: 21, r: 8 });
  // live pouring of primes: sparks fly from the prism into the yellow bars, for ever
  const cum = []; { let c = 0; for (let i = 0; i < 64; i++) { c += pc[i]; cum.push(c / pT); } }
  const pour = LP.custom((ctx, p, t) => {
    if (p.on <= 0) return; const A = ctx.globalAlpha; const N = 80, per = 1.7;
    for (let i = 0; i < N; i++) { const ph = ((t + i * per / N * 1.37) % per) / per; const sd = Math.sin(i * 12.9898) * 43758.5453; const r = sd - Math.floor(sd); let d = 1; while (d < 64 && cum[d - 1] < r) d++; const tx = L3.X(d, 64, GK) - 960, ty = yb.topAt(d)[1] - GK.y; const sx = 115 - 960, sy = -10;
      const x = sx + (tx - sx) * ph, y = sy + (ty - sy) * ph - Math.sin(Math.PI * ph) * (60 + 140 * r); ctx.globalAlpha = A * p.on * Math.sin(Math.PI * ph) * .9; g.dot(ctx, x, y, 4.5, C.n, .8); }
    ctx.globalAlpha = A;
  }, { x: 960, y: GK.y, w: 1520, h: 20, live: true, on: 0 });
  const bigY = LP.counter({ x: 1250, y: 170, value: 0, size: 88, color: C.n, fmt: v => L3.fmt(Math.round(v)) });
  const bigYl = LP.text('<n>primes</n> on lines 1..64 (base 10, below 10\u2078)', { x: 1250, y: 236, size: 32, color: C.dim });
  const bigR = LP.counter({ x: 1480, y: 870, value: 0, size: 88, color: C.bad });
  const bigRl = LP.text('<bad>pseudoprimes</bad> on lines 1..64 (base 10, below 10\u2078)', { x: 1480, y: 940, size: 32, color: C.dim });
  const each = LP.text('<bad>\u25cf</bad> <dim>= one composite</dim>', { x: 400, y: 900, size: 32 });
  s.play(LP.create(kax, { dur: .9 }), LP.create(scale, { dur: .9 }));
  s.at('a'); s.play(LP.create(yb, { dur: 2.6 }), pour.to({ on: 1 }, { dur: 1 }), LP.fadeIn(bigY, bigYl, { lag: .2 }), LP.count(bigY, pT, { dur: 2.6 }));
  s.at('p'); s.play(LP.indicate(bigY, { color: C.n, scale: 1.08 }));
  s.badge('COMPUTED', 'primes and pseudoprimes below 10\u2078');
  s.at('b'); s.play(LP.create(dots, { dur: 1.8 }), LP.fadeIn(bigR, bigRl, each, { lag: .2 }), LP.count(bigR, D.psp10.low.length, { dur: 1.8 }));
  const pl = [[8, '9'], [15, '91'], [16, '33'], [49, '99'], [39, '703, 15211'], [45, '451, 8911']].map(([d, t]) => LP.text(`<bad>${t}</bad>`, { x: L3.X(d, 64, GK), y: GK.y + 80 + 40 + (t.includes(',') ? 21 : 0) + (t === '33' ? 34 : 0), size: 28 }));
  s.at('c'); s.play(LP.stagger(.15, pl.map(m => LP.fadeIn(m, { from: 'up' }))), LP.indicate(bigR, { color: C.bad, scale: 1.12 }));

  // ---------------------------------------------------------------- 5.8
  s.say('Even if we let the base change with each number, {@e}the whole composite side below line sixty-four is two hundred thirty-four numbers, forever, at any size. {@p}The prime side is infinite on every line. {@g}That is the spectral gap.');
  s.play(LP.fadeOut(pl, { dur: .4 }));
  s.at('e');
  s.play(dots.to({ v: D.e.slice(), sp: 12.5, r: 6 }, { dur: 1.6 }), bigR.to({ y: 935 }, { dur: .8 }), bigRl.to({ y: 1003 }, { dur: .8 }), LP.retext(bigRl, '<bad>composites</bad>, <b>any base, any size</b> (351 incidences)'), LP.count(bigR, 234, { dur: 1.6 }));
  s.at('p');
  s.play(LP.retext(bigYl, '<n>primes, one base</n>: 98.4 %, every line infinite'), LP.indicate(yb, { color: C.n, scale: 1, glow: 30, dur: 1.4 }));
  const ss = LP.text('<dim>different sample spaces: one base against all bases</dim>', { x: 560, y: 960, size: 30 });
  s.at('g'); s.play(LP.fadeIn(ss), LP.indicate(dots, { color: C.bad, scale: 1, glow: 20, dur: 1.2 }));
  const gb2 = LP.badge('PROVED UNDER GRH', 'prime side', { x: 1810, y: 300, size: 28, fixed: true }); s.play(LP.fadeIn(gb2, { from: 'left' }));
  s.wait(2.5); // let the key image breathe: the primes keep pouring in, the red dots stay put

  // ---------------------------------------------------------------- 5.8b
  s.say('How was the list found? Not with the bound, which is far too big. {@c}Each line was cut into classes by the number of primes, by j, and by the repeated part. {@t}Each class is one finite search tree, explored to the end.');
  s.clear(keepT());
  const r53 = M.filter(m => m.d === 53).map(m => { const n = Number(m.n); const f = NT.factor(n); const rad = f.reduce((a, [p]) => a * p, 1); return { m, j: Math.round(53 * NT.phi(n) / (n - 1)), K: n / rad, s: f.length }; });
  const key = q => `${q.j},${q.K},${q.s}`; const full = new Map(); r53.forEach(q => { const k = key(q); if (!full.has(k)) full.set(k, []); full.get(k).push(q); });
  const fullK = [...full.keys()];
  // a sample of other admissible classes (2^(s-1) | j < 53, s <= 6): all of them are empty
  const emptyK = []; for (const sP of [2, 3, 4, 5, 6]) { let c = 0; for (let j = 1 << (sP - 1); j < 53 && c < 2; j += 1 << (sP - 1)) { const k = `${j},1,${sP}`; if (!full.has(k) && (j * 3 + sP) % 4 === 0) { emptyK.push(k); c++; } } }
  const keys = fullK.concat(emptyK).sort((a, b) => { const [ja, , sa] = a.split(',').map(Number), [jb, , sb] = b.split(',').map(Number); return sa - sb || ja - jb; });
  const root = LP.text('<d>row 53</d>', { x: 960, y: 200, size: 48, weight: 700, bg: C.panel, pad: 14 });
  const nK = keys.length; const boxes = keys.map((k, i) => { const [j, K, sP] = k.split(',').map(Number); const x = 170 + i * (1580 / (nK - 1)); const y = 440; const isF = full.has(k); return { k, isF, x, y, t: LP.text(`(53, ${j}, ${K}, ${sP})`, { x, y, size: 28, rot: -Math.PI / 2.6, color: isF ? C.text : C.dim }) }; });
  const edges = boxes.map(b => LP.line([960, 232], [b.x, b.y - 74], { color: U.rgba(C.text, .25), width: 2 }));
  s.play(LP.fadeIn(root, { from: 'up' }));
  s.at('c'); s.play(LP.create(edges, { lag: .03, dur: .5 }), LP.stagger(.06, boxes.map(b => LP.fadeIn(b.t, { dur: .3 }))));
  const emptyT = boxes.filter(b => !b.isF).map(b => LP.text('<dim>empty</dim>', { x: b.x, y: b.y + 110, size: 28 }));
  s.at('t'); s.play(LP.stagger(.08, emptyT.map(m => LP.fadeIn(m, { from: 'up' }))), LP.to(boxes.filter(b => !b.isF).map(b => b.t), { opacity: .35 }, { dur: .8 }));
  const leaves = []; boxes.filter(b => b.isF).forEach(b => { full.get(b.k).forEach((q, i) => { leaves.push(LP.line([b.x, b.y + 84 + i * 30], [b.x, b.y + 84 + i * 30], { color: C.bad, width: 0 })); leaves.push(LP.dot({ x: b.x, y: b.y + 96 + i * 30, r: 10, color: C.bad, halo: .6 })); }); });
  s.play(LP.stagger(.12, leaves.filter(m => m.type === 'dot').map(m => LP.growIn(m, { dur: .4 }))));
  const mem = LP.para(`the 13 members:  <bad>${r53.map(q => L3.fmt(q.m.n)).join(',  ')}</bad>`, { x: 960, y: 760, size: 32, maxWidth: 1600, align: 'center' });
  s.play(LP.write(mem, { dur: 1.6 }));
  const c3210 = LP.text('<b>3210</b> classes for <d>d \u2264 64</d>, every one explored to the end', { x: 960, y: 900, size: 36 });
  s.play(LP.fadeIn(c3210, { from: 'up' }));
  s.badge('PROVED', 'paper A, Proposition 4.3: finite and complete');
  // ---------------------------------------------------------------- 5.9
  s.say('Why should we believe the list is complete? {@t}It was computed three times, by programs that share no code, {@p}one using primality proofs only. {@s}And two sieves, through all odd numbers below a hundred billion and a trillion, found exactly the members in their range.');
  s.clear(keepT());
  const progs = [['C++, exact arithmetic', '8958 + 788 assignments'], ['Python', '3210 classes'], ['Python, primality proofs only', 'Lucas certificates; class (33, 32, 1, 6)\nclosed by the parity lemma']].map(([a, b], i) => { const x = 360 + i * 600; return [LP.rect({ x, y: 330, w: 540, h: 200, r: 18, fill: U.rgba(C.panel, .95), stroke: U.rgba(C.base, .6), width: 2 }), LP.text(`<b>${a}</b>`, { x, y: 290, size: 36 }), LP.text(b, { x, y: 365, size: 30, color: C.dim, align: 'center' })]; });
  const conv = LP.text('<b>351 incidences, identical</b>', { x: 960, y: 600, size: 44, color: C.L, bg: U.rgba(C.L, .1), pad: 16 });
  const arrs = [0, 1, 2].map(i => LP.arrow([360 + i * 600, 435], [960 + (i - 1) * 180, 565], { color: C.dim, width: 3 }));
  s.play(LP.stagger(1.2, progs.slice(0, 2).map(p => LP.stagger(.1, p.map(m => LP.fadeIn(m, { from: 'up' }))))));
  s.at('p'); s.play(LP.stagger(.1, progs[2].map(m => LP.fadeIn(m, { from: 'up' }))));
  s.play(LP.create(arrs, { lag: .15 }), LP.fadeIn(conv, { scale: .8 }).delay(.5));
  s.at('s');
  const sv = [[1e11, 225], [1e12, 227]].map(([X, c], i) => { const y = 760 + i * 90; return [LP.text(`sieve below <b>10${U.sup(Math.log10(X))}</b>:`, { x: 520, y, size: 36, anchor: 'r' }), LP.progress({ x: 1000, y, w: 820, h: 40, value: c / 234, fill: C.bad, showValue: true, fmt: () => `${c} members`, size: 32 })]; });
  s.play(LP.stagger(.4, sv.map(([a, b]) => LP.par(LP.fadeIn(a), LP.create(b, { dur: 1 })))));
  const seven = LP.text('<dim>the 7 members above 10\u00b9\u00b2 are found by the searches only</dim>', { x: 960, y: 945, size: 30 });
  s.play(LP.fadeIn(seven));
  s.badge('COMPUTED', '3 independent programs + 2 sieves');

  // ---------------------------------------------------------------- 5.10
  s.say('The payoff is a primality test. {@t}Take an odd n and any base. {@l}If the period L divides n minus one with an index of sixty-four or less, {@r}and n is not in that row of the table, {@p}then n is prime.');
  s.clear(keepT());
  const fb = (x, y, w, h, str, col, o = {}) => [LP.rect({ x, y, w, h, r: 18, fill: U.rgba(C.panel, .95), stroke: col, width: 3 }), o.tex ? LP.tex(str, { x, y, size: o.size || 46 }) : LP.text(str, { x, y, size: o.size || 38, align: 'center' })];
  const F1 = fb(250, 420, 300, 130, String.raw`(\cn{n}, \cb{b})`, C.text, { tex: 1 });
  const F2 = fb(640, 420, 380, 130, String.raw`\cL{L} = \operatorname{ord}_{\cn{n}}(\cb{b})`, C.L, { tex: 1, size: 42 });
  const F3 = fb(1080, 420, 400, 130, String.raw`\cd{d} = \frac{\cn{n}-1}{\cL{L}} \le 64\ ?`, C.d, { tex: 1, size: 40 });
  const F4 = fb(1530, 420, 380, 130, '<bad>n</bad> in the row <d>E(d)</d>?', C.text);
  const Fy = fb(1530, 680, 340, 110, '<bad><b>composite</b></bad>', C.bad), Fn = fb(1080, 680, 340, 110, '<n><b>PRIME</b></n>', C.n);
  const fa = [LP.arrow(F1[0], F2[0], { color: C.dim }), LP.arrow(F2[0], F3[0], { color: C.dim }), LP.arrow(F3[0], F4[0], { color: C.dim }), LP.arrow(F4[0], Fy[0], { color: C.bad }), LP.curvedArrow(F4[0], Fn[0], { color: C.n, bend: -.3 })];
  const yes = LP.text('<bad>yes</bad>', { x: 1580, y: 550, size: 30, anchor: 'l' }), no = LP.text('<n>no</n>', { x: 1300, y: 590, size: 30 });
  const ptt = LP.text('<b>a primality test from the table</b>', { x: 960, y: 195, size: 44 });
  s.play(LP.fadeIn(ptt, { from: 'up' }));
  s.at('t'); s.play(LP.stagger(.1, F1.map(m => LP.fadeIn(m, { from: 'left' }))));
  s.at('l'); s.play(LP.create(fa[0]), LP.fadeIn(...F2).delay(.2), LP.create(fa[1]).delay(.6), LP.fadeIn(...F3).delay(.8));
  s.at('r'); s.play(LP.create(fa[2]), LP.fadeIn(...F4).delay(.2), LP.create(fa[3]).delay(.6), LP.fadeIn(...Fy).delay(.8), LP.fadeIn(yes).delay(.8));
  s.at('p'); s.play(LP.create(fa[4]), LP.fadeIn(...Fn).delay(.3), LP.fadeIn(no).delay(.3));
  s.play(LP.indicate(Fn[1], { color: C.n, scale: 1.2 }));
  const rem = LP.text('<dim>E(d) is the inclusive row (genuine and inherited members): a base need not reach the genuine line</dim>', { x: 960, y: 880, size: 30 });
  s.play(LP.fadeIn(rem));
  s.badge('PROVED', 'computer-assisted; paper A, Corollary 5.2');

  // ---------------------------------------------------------------- 5.11
  s.say('But notice what it costs. {@k}You must know the exact period, and finding L means factoring n minus one, which is the expensive part. {@m}Most primes pass; most composites are never asked. {@l}Lecture two explains why L alone is a poor test.');
  const hg = LP.custom((ctx, p, t) => { const a = (t * 1.2) % 2; ctx.save(); ctx.rotate(a > 1.7 ? (a - 1.7) / .3 * Math.PI : 0); ctx.strokeStyle = C.d; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-22, -30); ctx.lineTo(22, -30); ctx.lineTo(-22, 30); ctx.lineTo(22, 30); ctx.closePath(); ctx.stroke(); ctx.fillStyle = U.rgba(C.d, .6); ctx.beginPath(); const u = Math.min(1, a / 1.7); ctx.moveTo(-22 * (1 - u) , -30 + 30 * u); ctx.lineTo(22 * (1 - u), -30 + 30 * u); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-22 * u, 30); ctx.lineTo(22 * u, 30); ctx.closePath(); ctx.fill(); ctx.restore(); }, { x: 640, y: 280, w: 60, h: 70, live: true });
  const hl = LP.text('<d>needs the factorization of n \u2212 1</d>', { x: 640, y: 340, size: 30 });
  s.at('k'); s.play(LP.create(LP.surround(F2[0], { pad: 8, color: C.d, r: 22 })), LP.fadeIn(hg), LP.fadeIn(hl, { from: 'up' }));
  s.at('m'); s.play(LP.indicate(Fn[0], { color: C.n, scale: 1.04 }), LP.indicate(F3[0], { color: C.d, scale: 1.04 }).delay(.5));
  const chipL2 = L3.chip('see <b>Lecture 2</b>', { x: 1700, y: 960, size: 34 });
  s.at('l'); s.play(LP.fadeIn(chipL2, { from: 'right' }));

  // ---------------------------------------------------------------- A6
  const CASES = [[6601, 11], [1000003, 10], [15211, 10], [8191, 2], [91, 10], [99991, 7]];
  const verdictOf = (n, b) => { const L = Number(NT.order(b, n)); const dd = (n - 1) % L === 0 ? (n - 1) / L : null; if (dd === null || dd > 64) return { L, d: dd, v: 'no verdict', row: [] }; const row = M.filter(m => m.d === dd || m.inh.includes(dd)).map(m => m.n); return { L, d: dd, row, v: row.includes(String(n)) ? 'composite' : 'prime' }; };
  let curCase = 0; const score = new Set();
  const fbk = {}; ['prime', 'composite', 'no verdict'].forEach((w, i) => Object.defineProperty(fbk, i, { get() { const [n, b] = CASES[curCase]; const r = verdictOf(n, b); const ok = r.v === w; if (ok) score.add(curCase); return `${ok ? '' : 'The table says: ' + r.v + '. '}L = ${L3.fmt(r.L)}, d = ${r.d === null ? '\u2014' : L3.fmt(r.d)}${r.d !== null && r.d <= 64 ? `, row E(${r.d}) = {${r.row.join(', ') || 'empty'}}` : r.d !== null ? ' > 64: a short period says nothing' : ''}.   Score: ${score.size} of 6.`; } }));
  s.activity({
    id: 'certify-catch', title: 'Certify or catch',
    prompt: 'Six odd numbers, each with a base. Use only the period, the index and the table: is <n>n</n> prime, composite, or does the table give no verdict?',
    controls: [{ type: 'stepper', id: 'c', label: 'case', min: 1, max: 6, value: 1 }],
    demo: (dd, v) => { curCase = v.c - 1; const [n, b] = CASES[curCase]; const r = verdictOf(n, b);
      dd.add(LP.text(`<n>n = ${L3.fmt(n)}</n>     base <base>b = ${b}</base>`, { x: 960, y: 260, size: 72, weight: 700 }));
      dd.add(LP.text(`period  <L>L = ord(b) = ${L3.fmt(r.L)}</L>`, { x: 960, y: 480, size: 56 }));
      dd.add(LP.text(r.d === null ? '<dim>L does not divide n \u2212 1</dim>' : `index  <d>d = (n \u2212 1)/L = ${L3.fmt(r.d)}</d>`, { x: 960, y: 640, size: 56 }));
      dd.add(LP.text(r.d !== null && r.d <= 64 ? `look up row <d>E(${r.d})</d> in the table` : '<dim>beyond the table</dim>', { x: 960, y: 800, size: 44 })); },
    readout: v => { curCase = v.c - 1; return `case ${v.c} of 6`; },
    choices: ['prime', 'composite', 'no verdict'], answer: (i, v) => verdictOf(...CASES[v.c - 1]).v === ['prime', 'composite', 'no verdict'][i], feedback: fbk,
    reveal: '6601 (d = 5), 15211 (d = 39) and 91 (d = 15) are caught by the table; 1000003 (d = 6) and 99991 (d = 2) are certified prime; 8191 is prime but has base-2 index 630: a short period carries no information.',
    hold: 2,
  });
});
