/* Chapter 3 (beats 3.1-3.7, activity A1): products of two primes as triples (h, u, v). */
LP.chapter('03_two_primes', { title: 'Two primes: a triple of integers', subtitle: 'p = hu + 1, q = hv + 1', kicker: 'Chapter 3' }, s => {
  const { C, util: U } = LP; const L4 = LP.L4, g = LP.g, D = L4.D;
  s.card({ hold: .5 });
  // ---------------------------------------------------------------- 3.1 cutting p-1 and q-1 into blocks
  s.title('<bad>91</bad> = <n>7</n> \u00b7 <n>13</n>');
  const UNIT = 80, X0 = 260;
  const ticks = (y, n) => LP.custom((ctx, p) => { for (let i = 0; i <= n; i++) { const x = -n * UNIT / 2 + i * UNIT; const v = U.clamp(p._draw * (n + 2) - i); if (v <= 0) continue; ctx.globalAlpha *= 1; g.line(ctx, x, -34, x, 34, { color: U.rgba(C.text, .35 * v), width: 2 }); } }, { x: X0 + n * UNIT / 2, y, w: n * UNIT, h: 80 });
  const bar1 = LP.rect({ x: X0 + 3 * UNIT, y: 400, w: 6 * UNIT, h: 68, r: 10, stroke: C.n, width: 3, fill: U.rgba(C.n, .12) });
  const bar2 = LP.rect({ x: X0 + 6 * UNIT, y: 560, w: 12 * UNIT, h: 68, r: 10, stroke: C.n, width: 3, fill: U.rgba(C.n, .12) });
  const t1 = ticks(400, 6), t2 = ticks(560, 12);
  const l1 = LP.text('<n>p</n> \u2212 1 = 6', { x: X0 - 30, y: 400, size: 40, anchor: 'r' });
  const l2 = LP.text('<n>q</n> \u2212 1 = 12', { x: X0 - 30, y: 560, size: 40, anchor: 'r' });
  const blocks = [[400, 0], [560, 0], [560, 1]].map(([y, k]) => LP.rect({ x: X0 + (k + .5) * 6 * UNIT, y, w: 6 * UNIT - 12, h: 52, r: 8, stroke: C.d, width: 5, fill: U.rgba(C.d, .22) }));
  const hb = LP.brace(blocks[0], { side: 'above', label: '<d>h</d> = gcd = 6', labelSize: 36, color: C.d });
  const u1 = LP.text('<d>u</d> = 1 block', { x: X0 + 6 * UNIT + 40, y: 400, size: 38, anchor: 'l' });
  const v2 = LP.text('<d>v</d> = 2 blocks', { x: X0 + 12 * UNIT + 40, y: 560, size: 38, anchor: 'l' });
  const form = LP.tex(String.raw`\cn{p} = h\,u + 1,\qquad \cn{q} = h\,v + 1,\qquad \gcd(u, v) = 1`, { x: 960, y: 790, size: 66 });
  s.say('Now products of two distinct primes, p times q. The trick is to write p minus one and q minus one {@h}through their common part h: {@pq}p is h u plus one, q is h v plus one, {@cop}with u and v coprime.');
  s.play(LP.create(bar1, bar2, { lag: .2, dur: .8 }), LP.fadeIn(l1, l2, { lag: .2 }), LP.create(t1, t2, { dur: 1.2 }));
  s.play(LP.create(blocks, { lag: .3, dur: .6 }), LP.create(hb, { dur: .6 }).delay(.3), { at: 'h' });
  s.play(LP.fadeIn(u1, v2, { lag: .3, from: 'left' }));
  s.play(LP.write(form, { dur: 1.6 }), { at: 'pq' });
  s.play(LP.indicate(form, { color: C.d, scale: 1.04 }), { at: 'cop' });
  s.clear();
  // ---------------------------------------------------------------- 3.2 the index formula
  s.title('The index of p q');
  const fd = LP.tex(String.raw`\cd{d_\lambda}(\cn{p}\cn{q}) = h\,u\,v + u + v,\qquad \cn{n} = h\,\cd{d} + 1`, { x: 960, y: 250, size: 76 });
  const w1 = LP.tex(String.raw`h=6,\ u=1,\ v=2:\quad \cd{d} = 12 + 1 + 2 = \cd{15}`, { x: 700, y: 450, size: 58 });
  const w2 = LP.tex(String.raw`\cn{n} = 6\cdot \cd{15} + 1 = \cn{91}\ \checkmark`, { x: 700, y: 560, size: 58 });
  const tab = LP.table({ rows: [['n', 'h, u, v', 'd'], ['15 = 3\u00b75', '2, 1, 2', '7'], ['21 = 3\u00b77', '2, 1, 3', '10'], ['35 = 5\u00b77', '2, 2, 3', '17'], ['65 = 5\u00b713', '4, 1, 3', '16']], x: 1510, y: 640, colW: [220, 170, 90], rowH: 64, size: 34, colColors: [C.n, C.text, C.d] });
  s.say('Then the index has a clean formula: {@f}d equals h u v plus u plus v, and n equals h times d plus one. {@ex}For ninety-one, h is six, u is one, v is two, so d is fifteen, {@n}and six times fifteen plus one is ninety-one.');
  s.play(LP.write(fd, { dur: 1.8 }), { at: 'f' });
  s.play(LP.write(w1, { dur: 1.4 }), { at: 'ex' });
  s.play(LP.write(w2, { dur: 1.2 }), { at: 'n' });
  s.play(tab.reveal({ lag: .15 }));
  s.badge('PROVED', 'paper B, Lemma 2.2');
  // ---------------------------------------------------------------- A1 triple builder
  const reached = new Set();
  L4.act(s, {
    id: 'triple-builder', title: 'Triple builder',
    prompt: 'Choose <d>h</d> (even), <d>u</d> and <d>v</d> (with $u < v$, coprime). When <n>p = hu + 1</n> and <n>q = hv + 1</n> are both prime, the product lands on rung <d>d = huv + u + v</d>. <b>Find a product of two primes with index exactly 16. There are two.</b>',
    controls: [
      { type: 'slider', id: 'h', label: '<d>h</d>', min: 2, max: 60, step: 2, value: 6 },
      { type: 'slider', id: 'u', label: '<d>u</d>', min: 1, max: 12, value: 1 },
      { type: 'slider', id: 'v', label: '<d>v</d>', min: 2, max: 30, value: 2 },
    ],
    demo: (dm, v) => {
      const p = v.h * v.u + 1, q = v.h * v.v + 1, ok = v.u < v.v && U.gcd(v.u, v.v) === 1, pp = U.isPrime(p), qp = U.isPrime(q);
      const d = v.h * v.u * v.v + v.u + v.v, n = v.h * d + 1; const good = ok && pp && qp && d <= 400;
      if (good) reached.add(d);
      const lad = LP.custom((ctx, P) => {
        const W = 1500, x0 = -W / 2; g.line(ctx, x0, 0, x0 + W, 0, { color: C.dim, width: 3 });
        for (let k = 0; k <= 400; k += 50) { const x = x0 + W * k / 400; g.line(ctx, x, -8, x, 8, { color: C.dim, width: 2 }); g.text(ctx, String(k), x, 34, { size: 42, color: C.d }); }
        for (const r of reached) g.dot(ctx, x0 + W * r / 400, -26, 7, C.bad, .4);
        if (good) { const x = x0 + W * d / 400; g.dot(ctx, x, -26 - 40 * (1 - P._draw), 13, C.n, 1.3); g.text(ctx, `<d>d = ${d}</d>`, x, -70, { size: 48 }); }
        g.text(ctx, `rungs populated: <bad>${reached.size}</bad> of 400`, x0 + W, 80, { size: 45, anchor: 'r', color: C.dim });
        g.text(ctx, 'index <d>d</d>', x0, 80, { size: 45, anchor: 'l', color: C.dim });
      }, { x: 960, y: 820, w: 1600, h: 220 });
      const pT = LP.text(`<${pp ? 'n' : 'dim'}>p = ${v.h}\u00b7${v.u} + 1 = ${p}${pp ? '  prime' : '  not prime'}</${pp ? 'n' : 'dim'}>`, { x: 520, y: 250, size: 69 });
      const qT = LP.text(`<${qp ? 'n' : 'dim'}>q = ${v.h}\u00b7${v.v} + 1 = ${q}${qp ? '  prime' : '  not prime'}</${qp ? 'n' : 'dim'}>`, { x: 1400, y: 250, size: 69 });
      const warn = !ok ? LP.text(v.u >= v.v ? '<bad>need u < v</bad>' : `<bad>gcd(${v.u}, ${v.v}) = ${U.gcd(v.u, v.v)} > 1: not a valid triple</bad>`, { x: 960, y: 420, size: 69 }) : null;
      const res = ok && pp && qp ? LP.text(`<d>d = ${v.h}\u00b7${v.u}\u00b7${v.v} + ${v.u} + ${v.v} = ${d}</d>,   <n>n = ${v.h}\u00b7${d} + 1 = ${n}</n> = ${p}\u00b7${q}` + (d > 400 ? '   <dim>(beyond the ladder)</dim>' : ''), { x: 960, y: 450, size: 66 }) : null;
      const chk = ok && pp && qp ? LP.text(`check by direct computation:  $d_\\lambda$(${n}) = ${NT.dLambda(n)}`, { x: 960, y: 560, size: 54, color: C.L }) : null;
      dm.add(pT, qT); if (warn) dm.add(warn); if (res) dm.add(res, chk); dm.play(LP.create(lad, { dur: .5 }));
    },
    check: { label: 'a product with index 16:', answer: x => x === 33 || x === 65, right: 'Yes. G(16) = {33, 65}: 33 = 3\u00b711 from (h, u, v) = (2, 1, 5) and 65 = 5\u00b713 from (4, 1, 3).', wrong: 'Not yet: aim at huv + u + v = 16.' },
    reveal: 'The two are <bad>33</bad> = 3\u00b711, (h, u, v) = (2, 1, 5), and <bad>65</bad> = 5\u00b713, (h, u, v) = (4, 1, 3).',
    hold: 1.5,
  });
  s.clear();
  // ---------------------------------------------------------------- 3.3 at most 3 sqrt(d) per row
  s.title('How many in one row?');
  const ax = LP.axes({ x: 900, y: 560, w: 1400, h: 460, xr: [0, 201], yr: [0, 4], xstep: 20, ystep: 1, xlabel: 'd', ylabel: 'products of two primes in row d', size: 30 });
  const bl = LP.tex(String.raw`g_2^*(\cd{d}) \le 3\sqrt{\cd{d}}`, { x: 1420, y: 270, size: 66 });
  const recs = D.two_primes.records;
  const rib = LP.custom((ctx, p) => { const A = ctx.globalAlpha; let x = -p.w / 2 - p.off; ctx.save(); ctx.beginPath(); ctx.rect(-p.w / 2, -40, p.w, 80); ctx.clip(); for (const [k, d] of recs) { const s1 = `<d>${k}</d> <dim>(d = ${L4.group(d)})</dim>`; const w = LP.textWidth(`${k} (d = ${L4.group(d)})`, 36) + 70; g.text(ctx, s1, x, 0, { size: 36, anchor: 'l' }); x += w; } ctx.restore(); ctx.globalAlpha = A; }, { x: 960, y: 920, w: 1500, h: 80, off: -1500 });
  const rl = LP.text('record row counts up to 10\u2078:', { x: 210, y: 862, size: 32, anchor: 'l', color: C.dim });
  s.say('Counting products of two primes in one row is now counting triples. {@thm}Here is a first theorem: a single row never holds more than three times the square root of d of them. {@rec}And in fact the record up to a hundred million is only twelve.');
  s.play(LP.create(ax, { dur: .8 }));
  const g2 = D.two_primes.g2_first_200; const bars = ax.bars(g2.map((y, d) => ({ x: d, y, color: C.d })).filter(q => q.x >= 4), { width: .75 });
  const bound = ax.plot(x => 3 * Math.sqrt(x), { color: C.L, width: 4, x0: 4 });
  s.remove(bars, bound);
  s.play(LP.create(bars, { dur: 2.2 }));
  s.play(LP.write(bl, { dur: 1 }), ax.to({ yr: [0, 45], ystep: 10 }, { dur: 1.6 }), { at: 'thm' });
  s.play(LP.create(bound, { dur: 1.4 }));
  s.badge('PROVED', 'paper B, Thm 1.2a');
  s.play(LP.fadeIn(rl), rib.to({ off: 1650 }, { dur: 7, ease: 'linear' }), { at: 'rec', offset: -2.5 });
  s.badge('COMPUTED', 'paper B and c03, two programs');
  s.clear();
  // ---------------------------------------------------------------- 3.4 the proof idea, with d = 291
  s.title('Why so few? (row d = 291)');
  const card = LP.note('1.   $d - u = p\\,v \\;\\Rightarrow\\; p \\mid d - u$\n2.   $p \\equiv 1 \\pmod{2u}$\n3.   $d > 2u^2 \\;\\Rightarrow\\; u < \\sqrt{d/2}$', { x: 520, y: 330, w: 720, title: 'proof card', color: C.d, size: 40 });
  const dd = 291, umax = Math.floor(Math.sqrt(dd / 2));
  const slots = []; for (let u = 1; u <= umax; u++) { const m = dd - u; const f = NT.factor(m).map(z => Number(z[0])).filter(p => p % (2 * u) === 1 && p > 2 * u); const mem = f.filter(p => { const v = m / p, h = (p - 1) / u; return Number.isInteger(v) && v > u && U.gcd(u, v) === 1 && U.isPrime(h * v + 1) && h % 2 === 0; }); slots.push({ u, f, mem }); }
  const nMem = slots.reduce((a, z) => a + z.mem.length, 0);
  const sl = LP.custom((ctx, p) => {
    const n = slots.length, W = 1500, cw = W / n, base = 120, A = ctx.globalAlpha;
    for (let i = 0; i < n; i++) { const z = slots[i]; const x = -W / 2 + cw * (i + .5); const v = U.clamp(p.k - i); ctx.globalAlpha = A * (.35 + .65 * v); g.panel(ctx, x - cw * .4, base - 20, cw * .8, 46, { r: 8, fill: U.rgba(C.d, .15 + .25 * v), stroke: U.rgba(C.d, .7) }); g.text(ctx, String(z.u), x, base + 3, { size: 30, color: C.d });
      if (v <= 0) continue; z.f.forEach((q, j) => { const yy = base - 70 - j * 66; const isM = z.mem.includes(q); ctx.globalAlpha = A * U.clamp(v * 2 - j * .4); g.dot(ctx, x, yy, isM ? 15 : 10, isM ? C.n : U.rgba(C.n, .45), isM ? 1 : 0); g.text(ctx, String(q), x, yy - 32, { size: 28, color: isM ? C.n : C.dim }); }); }
    ctx.globalAlpha = A; g.text(ctx, '<d>u</d> =', -W / 2 - 20, base + 3, { size: 30, anchor: 'r' });
    const i = Math.min(n - 1, Math.floor(p.k - .001)); if (i >= 0) { const z = slots[i]; g.text(ctx, `<d>u = ${z.u}</d>:   <d>d</d> − <d>u</d> = ${dd - z.u} = ${NT.factorString(dd - z.u)}`, W / 2, -330, { size: 40, anchor: 'r' }); g.text(ctx, `primes <n>p</n> ≡ 1 (mod ${2 * z.u}) dividing it: <n>${z.f.length ? z.f.join(', ') : 'none'}</n>`, W / 2, -268, { size: 36, anchor: 'r', color: C.dim }); }
  }, { x: 1000, y: 760, w: 1600, h: 360, k: 0 });
  const slT = LP.text(`candidate primes <n>p</n> for each <d>u</d> < $\\sqrt{291/2}$; bright ones give the ${nMem} members of row 291`, { x: 960, y: 960, size: 32, color: C.dim });
  s.say('The proof idea fits on one card. {@one}Since d minus u equals p times v, the prime p divides d minus u, {@two}and p is one more than a multiple of two u. {@three}Also u is below the square root of d over two. {@few}For each u, few primes qualify.');
  s.play(LP.create(card, { dur: 1 }));
  s.play(LP.create(sl, { dur: .6 }), { at: 'one' });
  s.play(sl.to({ k: slots.length }, { dur: 12, ease: 'linear' }), LP.fadeIn(slT).delay(6));
  s.clear();
  // ---------------------------------------------------------------- 3.5 linear growth of N2*(D)
  s.title('All rows together');
  const ax5 = LP.axes({ x: 860, y: 600, w: 1200, h: 480, xr: [10, 1e9], yr: [0, 2], xlog: true, ystep: .5, yfmt: v => v.toFixed(1), xlabel: 'D', ylabel: 'N\u2082*(D) / D', size: 30 });
  const shade = LP.custom((ctx, p) => { const a = ax5.p(10, 1.9), b = ax5.p(1e9, .3); ctx.fillStyle = U.rgba(C.L, .12 * p._draw); ctx.fillRect(a[0] - p.x, a[1] - p.y, b[0] - a[0], b[1] - a[1]); }, { x: 960, y: 540, w: 10, h: 10 });
  const c1 = LP.text('<L>c\u2081</L>', { x: ax5.p(1e9, .3)[0] + 30, y: ax5.p(1e9, .3)[1], size: 36, anchor: 'l' }), c2 = LP.text('<L>c\u2082</L>', { x: ax5.p(1e9, 1.9)[0] + 30, y: ax5.p(1e9, 1.9)[1], size: 36, anchor: 'l' });
  const nt = LP.text('drawn schematically: the constants are not explicit', { x: 860, y: 900, size: 30, color: C.dim });
  const f5 = LP.tex(String.raw`c_1\,\Dd \;\le\; N_2^*(\Dd) \;\le\; c_2\,\Dd \qquad (\Dd \ge 7)`, { x: 960, y: 230, size: 66 });
  s.say('Now add up all rows. {@N}Let N two star of D be the number of products of two primes with index at most D. {@lin}Paper B proves that it grows linearly: between two constant multiples of D, for every D from seven on.');
  s.play(LP.create(ax5, { dur: .8 }));
  const band = ax5.plot(() => 1.9, { color: C.L, width: 3, dash: [12, 8], fill: null });
  const low = ax5.plot(() => .3, { color: C.L, width: 3, dash: [12, 8] });
  s.remove(band, low);
  s.play(LP.write(f5, { dur: 1.4 }), { at: 'N' });
  s.play(LP.create(band, low, { dur: 1 }), LP.create(shade, { dur: 1 }), LP.fadeIn(c1, c2, nt, { lag: .2 }), { at: 'lin' });
  s.badge('PROVED', 'paper B, Thm 1.2b');
  s.clear();
  // ---------------------------------------------------------------- 3.6 / 3.7 the (u, v) plane
  s.title('The upper and the lower bound');
  const PL = { x0: 260, y0: 900, W: 760, H: 700 };
  const plane = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, ox = -p.w / 2, oy = p.h / 2, W = PL.W, H = PL.H, vb = .32;
    const X = u => ox + u * W, Y = v => oy - v * H;
    g.line(ctx, ox, oy, ox + W * p._draw, oy, { color: C.dim, width: 3 }); g.line(ctx, ox, oy, ox, oy - H * p._draw, { color: C.dim, width: 3 });
    g.text(ctx, '<d>u</d>', X(1) + 20, oy, { size: 36, anchor: 'l' }); g.text(ctx, '<d>v</d>', ox, Y(1) - 30, { size: 36 });
    if (p.half > 0) { ctx.globalAlpha = A * p.half; g.line(ctx, X(0), Y(0), X(1), Y(1), { color: C.dim, width: 2, dash: [8, 6] }); g.text(ctx, '<dim>v = u</dim>', X(.95), Y(.86), { size: 28 }); }
    if (p.sieve > 0) { ctx.globalAlpha = A * p.sieve * .5; ctx.fillStyle = C.phi; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(vb), Y(vb)); ctx.lineTo(X(0), Y(vb)); ctx.closePath(); ctx.fill(); }
    if (p.bt > 0) { ctx.globalAlpha = A * p.bt * .45; ctx.fillStyle = C.base; ctx.beginPath(); ctx.moveTo(X(0), Y(vb)); ctx.lineTo(X(vb), Y(vb)); ctx.lineTo(X(1), Y(1)); ctx.lineTo(X(0), Y(1)); ctx.closePath(); ctx.fill(); }
    if (p.sieve > 0 || p.bt > 0) { ctx.globalAlpha = A * Math.max(p.sieve, p.bt); g.line(ctx, X(0), Y(vb), X(1), Y(vb), { color: C.text, width: 3, dash: [12, 8] }); g.text(ctx, '$v = D^{1/8}$', X(1) + 16, Y(vb), { size: 30, anchor: 'l' }); }
    if (p.corner > 0) { ctx.globalAlpha = A * p.corner; ctx.fillStyle = U.rgba(C.L, .75); ctx.fillRect(X(0), Y(.12), W * .07, H * .12); ctx.strokeStyle = C.L; ctx.lineWidth = 4; ctx.strokeRect(X(0), Y(.12), W * .07, H * .12); }
    ctx.globalAlpha = A;
  }, { x: PL.x0 + PL.W / 2, y: PL.y0 - PL.H / 2, w: PL.W, h: PL.H, half: 0, sieve: 0, bt: 0, corner: 0 });
  const sT = LP.text('<phi>sieve</phi>: $hu+1$ and $hv+1$ both prime,\nlike twin primes:  $\\ll X/\\log^2 X$', { x: 1460, y: 330, size: 34 });
  const bT = LP.text('<base>Brun\u2013Titchmarsh</base>: primes $\\equiv 1 \\pmod h$\nin a progression', { x: 1460, y: 520, size: 34 });
  const k1 = LP.text('<phi>\u226a D</phi>', { x: 1460, y: 420, size: 44, weight: 700 }), k2 = LP.text('<base>\u226a D</base>', { x: 1460, y: 610, size: 44, weight: 700 });
  const sum = LP.tex(String.raw`N_2^*(\Dd) \ll \Dd`, { x: 1460, y: 730, size: 64 });
  s.say('The upper bound splits the triples in two. {@sm}When u and v are small, h u plus one and h v plus one must be prime together, like twin primes, and a sieve bounds such pairs. {@lg}When v is large, the Brun-Titchmarsh inequality bounds primes in progressions.');
  s.play(LP.create(plane, { dur: 1 }), plane.to({ half: 1 }, { dur: .6 }));
  s.play(plane.to({ sieve: 1 }, { dur: .8 }), LP.fadeIn(sT, { from: 'right' }), { at: 'sm' });
  s.play(LP.fadeIn(k1, { from: 'down' }), plane.to({ sieve: .6 }, { dur: 1.5, ease: 'thereBack' }));
  s.play(plane.to({ bt: 1 }, { dur: .8 }), LP.fadeIn(bT, { from: 'right' }), { at: 'lg' });
  s.play(LP.fadeIn(k2, { from: 'down' }));
  s.play(LP.write(sum, { dur: 1 }));
  s.badge('PROVED', 'paper B, \u00a74');
  // 3.7 lower bound
  const mods = LP.custom((ctx, p) => { const A = ctx.globalAlpha; const n = 6; for (let i = 0; i < n; i++) { const y = -p.h / 2 + 40 + i * (p.h - 80) / (n - 1); const v = U.clamp(p.k * (n + 2) - i); if (v <= 0) continue; ctx.globalAlpha = A * v; g.curve(ctx, [-p.w / 2, p.h / 2 - 30], [-p.w / 4, y], [-40, y], v, { color: U.rgba(C.L, .8), width: 3, head: 14 }); g.panel(ctx, -20, y - 22, 64, 44, { r: 8, fill: C.panel2, stroke: C.dim }); g.text(ctx, `${2 * i + 1}`, 12, y, { size: 26, color: C.dim }); for (let j = 0; j < 7; j++) { const w = U.clamp(p.k * 14 - i - j * .6 - 2); if (w > 0) g.dot(ctx, 70 + j * 30, y, 9 * w, C.n, .3); } } ctx.globalAlpha = A; }, { x: 1320, y: 560, w: 720, h: 560, k: 0 });
  const bvT = LP.text('<L>Bombieri\u2013Vinogradov</L>: primes spread evenly\nover the classes mod <d>h</d>, on average', { x: 1460, y: 900, size: 32 });
  const ge = LP.tex(String.raw`N_2^*(\Dd) \gg \Dd`, { x: 1680, y: 300, size: 60, color: C.L });
  s.say('The lower bound looks only at small h and small u, {@bv}where the Bombieri-Vinogradov theorem says that primes are evenly spread across progressions on average. {@pos}That corner alone already contributes a positive multiple of D.');
  s.play(LP.fadeOut(sT, bT, k1, k2, sum, { dur: .5 }), plane.to({ sieve: .25, bt: .25 }, { dur: .6 }));
  s.play(plane.to({ corner: 1 }, { dur: .6 }), LP.indicate(plane, { scale: 1, color: C.L, dur: .6 }));
  s.play(mods.to({ k: 1 }, { dur: 3.5 }), LP.fadeIn(bvT), { at: 'bv' });
  s.play(LP.write(ge, { dur: .8 }), { at: 'pos' });
  s.badge('PROVED', 'uses literature: sieve, B\u2013T, B\u2013V');
});
