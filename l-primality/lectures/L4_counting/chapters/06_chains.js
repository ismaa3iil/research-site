/* Chapter 6 (beats 6.1-6.10, activity A4): how big can a member be? the ceiling for two primes, chains of primes. */
LP.chapter('06_chains', { title: 'How big can a member be?', subtitle: 'ceilings, and chains of primes', kicker: 'Chapter 6' }, s => {
  const { C, util: U } = LP; const L4 = LP.L4, g = LP.g, D = L4.D;
  s.card({ hold: .5 });
  // ---------------------------------------------------------------- 6.1 the two-prime ceiling
  s.title('The ceiling for two primes');
  const lines = [String.raw`\cd{d} = h\,u\,v + u + v \;\ge\; 2h + 3`, String.raw`\Rightarrow\quad h \;\le\; \frac{\cd{d}-3}{2}`, String.raw`\Rightarrow\quad \cn{n} = h\,\cd{d} + 1 \;\le\; \frac{(\cd{d}-1)(\cd{d}-2)}{2}`].map((t, i) => LP.tex(t, { x: 640, y: 300 + i * 170, size: 62 }));
  const eqT = LP.table({ rows: [['n = p(2p \u2212 1)', 'd'], ['15 = 3\u00b75', '7'], ['91 = 7\u00b713', '15'], ['703 = 19\u00b737', '39'], ['1891 = 31\u00b761', '63']], x: 1500, y: 560, colW: [330, 110], rowH: 70, size: 38, colColors: [C.n, C.d] });
  s.say('Size. {@b}A product of two primes in row d is at most d minus one times d minus two, over two. {@why}Why? Because d is at least two h plus three, {@n}and n is h d plus one. {@eq}Equality happens exactly when n is p times two p minus one.');
  s.play(LP.write(lines[2], { dur: 1.4 }), { at: 'b' });
  s.play(LP.write(lines[0], { dur: 1.2 }), { at: 'why' });
  s.play(LP.write(lines[1], { dur: 1 }));
  s.play(LP.indicate(lines[2], { color: C.n, scale: 1.04 }), { at: 'n' });
  s.play(eqT.reveal({ lag: .2 }), { at: 'eq' });
  s.badge('PROVED', 'paper A, Prop. 2.4');
  s.clear();
  // ---------------------------------------------------------------- 6.2 how often is the ceiling touched?
  s.title('Largest two-prime member, divided by the ceiling');
  const R = D.census.ratio2; const pts = []; for (let d = 4; d <= 10000; d++) if (R[d] > 0) pts.push([d, R[d], R[d] >= .9999 ? C.n : U.rgba(C.d, .55), R[d] >= .9999 ? 6 : 3]);
  const ax = LP.axes({ x: 760, y: 580, w: 1100, h: 560, xr: [4, 1e4], yr: [1e-4, 2], xlog: true, ylog: true, xlabel: 'd', ylabel: 'largest p\u00b7q  /  ((d\u22121)(d\u22122)/2)', size: 30 });
  const one = ax.plot(() => 1, { color: C.n, width: 2 });
  const eql = LP.text('<n>156 rows on the ceiling</n> (d \u2264 16\u2009384): 7, 15, 39, 63, 75, 159, 195, 279, \u2026', { x: 760, y: 200, size: 32 });
  const sh = LP.barChart({ x: 1610, y: 560, w: 300, h: 300, data: [['10\u00b3\u201310\u2074', 3.3], ['10\u2074\u201310\u2075', 2.0], ['10\u2075\u201310\u2076', 1.3], ['10\u2076\u201310\u2077', .9]].map(([l, v]) => ({ label: l, value: v, color: C.d })), horizontal: true, labelWidth: 150, size: 28, fmt: v => v.toFixed(1) + ' %' });
  const shl = LP.text('rows reaching half\nthe ceiling', { x: 1640, y: 330, size: 30, color: C.dim });
  s.say('How often is it touched? {@156}One hundred and fifty-six times below sixteen thousand three hundred and eighty-four. {@typ}Typically the largest product of two primes in a row is a tiny fraction of the ceiling; {@half}it reaches half the ceiling in only three percent of rows, a share that keeps falling.');
  s.play(LP.create(ax, { dur: .8 }), LP.create(one, { dur: .8 }));
  const sc = ax.scatter(pts, {});
  s.remove(sc);
  s.play(LP.create(sc, { dur: 2.4 }), LP.fadeIn(eql).delay(.6), { at: '156', offset: -.3 });
  s.play(LP.indicate(one, { color: C.n, scale: 1 }), { at: 'typ' });
  s.play(LP.create(sh, { dur: 1.2 }), LP.fadeIn(shl), { at: 'half' });
  s.badge('COMPUTED', 'c03, c12');
  s.clear();
  // ---------------------------------------------------------------- 6.3 Maynard-Tao: the order d^2 is right
  s.title('Infinitely often close to the ceiling');
  const K = 6, H = []; for (let h = 2; h <= 120; h += 2) H.push(h);
  const lanes = LP.custom((ctx, p) => {
    const W = 1500, x0 = -W / 2, lh = 70, y0 = -(K - 1) * lh / 2, A = ctx.globalAlpha;
    for (let i = 1; i <= K; i++) { const y = y0 + (i - 1) * lh; ctx.globalAlpha = A * U.clamp(p._draw * 2); g.line(ctx, x0, y, x0 + W, y, { color: C.faint, width: 2 }); g.text(ctx, `${i}h + 1`, x0 - 20, y, { size: 30, anchor: 'r', color: C.dim }); }
    H.forEach((h, j) => { const x = x0 + (j + .5) * W / H.length; const v = U.clamp(p.k * H.length - j); if (v <= 0) return; let np = 0; for (let i = 1; i <= K; i++) if (U.isPrime(i * h + 1)) np++; const hit = np >= 2 && p.hit > 0;
      for (let i = 1; i <= K; i++) { const pr = U.isPrime(i * h + 1); ctx.globalAlpha = A * v * (pr ? 1 : .25); g.dot(ctx, x, y0 + (i - 1) * lh, pr ? 8 : 4, pr ? C.n : C.dim, pr && hit ? .8 : 0); }
      if (j % 10 === 4) { ctx.globalAlpha = A * v; g.text(ctx, String(h), x, y0 + K * lh, { size: 28, color: C.dim }); } });
    ctx.globalAlpha = A; g.text(ctx, '<dim>h \u2192</dim>', x0 + W + 20, y0 + K * lh, { size: 28, anchor: 'l' });
  }, { x: 1000, y: 500, w: 1700, h: 520, k: 0, hit: 0 });
  const mt = LP.tex(String.raw`\text{two primes among the } k \text{ forms}\;\Longrightarrow\; \cn{p}\cn{q} > \frac{\cd{d}^2}{2k^2}\ \text{ in infinitely many rows}`, { x: 960, y: 900, size: 48 });
  s.say('Yet the ceiling\u2019s order is right. {@mt}Using the Maynard-Tao theorem on primes in bounded clusters, {@pr}paper B proves that infinitely many rows contain a product of two primes larger than a fixed constant times d squared.');
  s.play(LP.create(lanes, { dur: .6 }), lanes.to({ k: 1 }, { dur: 4, ease: 'linear' }), { at: 'mt', offset: -.5 });
  s.play(lanes.to({ hit: 1 }, { dur: .5 }));
  s.play(LP.write(mt, { dur: 1.6 }), { at: 'pr' });
  s.badge('PROVED', 'paper B, Thm 1.5a; uses Maynard (literature)');
  s.clear();
  // ---------------------------------------------------------------- 6.4 three primes: the chain
  s.title('Three primes: as large as possible');
  const link = (x, y, lab) => { const r = LP.rect({ x, y, w: 400, h: 150, r: 60, stroke: C.n, width: 5, fill: U.rgba(C.n, .06) }); const t = LP.text(lab, { x, y: y - 105, size: 36, color: C.dim }); return [r, t]; };
  const LK = [link(470, 600, 'p\u2081'), link(960, 600, 'p\u2082'), link(1450, 600, 'p\u2083')];
  const ruler = LP.text('general bound (paper A):  <bad>n < d\u2078</bad>', { x: 960, y: 900, size: 40 });
  const euler = LP.tex(String.raw`\cd{d}\,\ph(\cn{n}) = (\cd{d}-1)(\cn{n}-1)`, { x: 960, y: 260, size: 72 });
  s.say('For three primes, {@b}the general bound says a member is below d to the eighth. Can anything come close? {@con}Here is the construction. {@ask}Ask each prime to be as small as the Euler equation allows, one after another, {@j}with j equal to d minus one.');
  s.play(LP.fadeIn(ruler, { from: 'down' }), { at: 'b' });
  s.play(LP.create(LK.map(l => l[0]), { lag: .3, dur: .8 }), LP.fadeIn(LK.map(l => l[1]), { lag: .3 }), { at: 'con' });
  s.play(LP.write(euler, { dur: 1.4 }), { at: 'j', offset: -.8 });
  s.play(LP.indicate(euler, { color: C.d, scale: 1.05 }));
  s.badge('PROVED', 'the bound: paper A, Thm 1.4');
  // ---------------------------------------------------------------- 6.5 / 6.6 forging the chain for d = 9
  s.title('Forge the chain for <d>d = 9</d>');
  const reg = LP.text('<d>a\u2080 = 9</d>', { x: 960, y: 400, size: 46 });
  const delta = LP.note('\u0394\u2080 = 1\n\u0394\u2081 = 2\n\u0394\u2082 = 4', { x: 1680, y: 300, w: 260, title: 'doubling', color: C.d, size: 34 });
  const fill = [LP.text('<n>9 + 2 = 11</n>', { x: 470, y: 600, size: 40 }), LP.text('<n>90/2 + 2 = 47</n>', { x: 960, y: 600, size: 40 }), LP.text('<n>(4140 \u2212 8)/4 = 1033</n>', { x: 1450, y: 600, size: 36 })];
  s.say('Build it for d equals nine. {@a}Start a running number at nine; {@l1}the first link is nine plus two, eleven. {@m}Multiply nine by ten: ninety. {@l2}Half of it plus two is forty-seven. {@m2}Multiply ninety by forty-six: four thousand one hundred and forty.');
  s.play(LP.fadeOut(euler, ruler, { dur: .4 }), LP.fadeIn(reg, { from: 'up' }), { at: 'a' });
  s.play(LP.fadeIn(fill[0], { scale: .5 }), { at: 'l1' });
  s.play(LP.retext(reg, '<d>a\u2081 = 9 \u00b7 10 = 90</d>'), LP.create(delta, { dur: .8 }), { at: 'm' });
  s.play(LP.fadeIn(fill[1], { scale: .5 }), { at: 'l2' });
  s.play(LP.retext(reg, '<d>a\u2082 = 90 \u00b7 46 = 4140</d>'), { at: 'm2' });
  const prod = LP.tex(String.raw`\cn{11}\cdot\cn{47}\cdot\cn{1033} = \cbad{534\,061} \in G(\cd{9})`, { x: 820, y: 860, size: 66 });
  const lad = L4.ladder({ x: 1640, y: 790, w: 300, h: 260, dmin: 4, dmax: 13, xmax: 7, xstep: 7, labelEvery: 1, rows: { 4: L4.G(4), 5: L4.G(5), 6: L4.G(6), 7: L4.G(7), 8: L4.G(8), 9: [30889, 88561], 10: L4.G(10), 11: L4.G(11), 12: L4.G(12), 13: L4.G(13) }, dotR: 6, occupied: 1, xlabel: '', labelSize: 28 });
  s.say('The last link closes the chain: {@l3}four thousand one hundred and forty minus eight, divided by four, is one thousand and thirty-three. {@pr}Eleven, forty-seven, one thousand and thirty-three are all prime, {@p}and their product, five hundred and thirty-four thousand and sixty-one, is the largest member of row nine.');
  s.play(LP.fadeIn(fill[2], { scale: .5 }), { at: 'l3' });
  s.play(...LK.map((l, i) => LP.to(l[0], { fill: U.rgba(C.n, .3), glow: 18 }, { dur: .4 }).delay(i * .25)), { at: 'pr' });
  s.play(LP.fadeOut(delta, { dur: .3 }), LP.shift([...LK.flat(), ...fill, reg], 0, -170, { dur: .8 }), { at: 'p', offset: -1.2 });
  s.play(LP.write(prod, { dur: 1.2 }), LP.create(lad, { dur: .8 }));
  s.play(lad.to({ rows: Object.assign({}, lad.props.rows, { 9: [30889, 88561, 534061] }), hi: [9] }, { dur: .4 }), LP.indicate(prod.parts ? prod : prod, { color: C.bad, scale: 1.05 }));
  const mx = LP.text('max G(9)', { x: lad.pt(9, 534061)[0], y: lad.pt(9, 534061)[1] - 40, size: 28, color: C.bad });
  s.play(LP.fadeIn(mx));
  s.badge('COMPUTED', 'c05');
  s.wait(1.5);
  s.clear();
  // ---------------------------------------------------------------- 6.7 the general links
  s.title('The three links in general');
  const gen = LP.tex(String.raw`\pt{p}{\cn{p} = \cd{d}+2},\qquad \pt{q}{\chex{FFE9A8}{q} = \frac{\cd{d}^2+\cd{d}+4}{2}},\qquad \pt{r}{\chex{F5C542}{r} = \frac{\cd{d}^4+2\cd{d}^3+3\cd{d}^2+2}{8}}`, { x: 960, y: 380, size: 62 });
  const cond = LP.tex(String.raw`\cd{d} \equiv 1 \pmod 4`, { x: 960, y: 560, size: 62 });
  const chk = LP.tex(String.raw`\cd{d}=9:\qquad 11,\qquad \frac{81+9+4}{2} = 47,\qquad \frac{6561+1458+243+2}{8} = 1033`, { x: 960, y: 760, size: 52 });
  s.say('In general the three links are {@p}d plus two, {@q}then d squared plus d plus four over two, {@r}then d to the fourth plus two d cubed plus three d squared plus two, over eight. {@w}For d one more than a multiple of four, they are whole numbers.');
  s.play(LP.write(gen.part('p'), { dur: .6 }), { at: 'p' });
  s.play(LP.write(gen.part('q'), { dur: .8 }), { at: 'q' });
  s.play(LP.write(gen.part('r'), { dur: 1 }), { at: 'r' });
  s.play(LP.write(cond, { dur: .8 }), { at: 'w' });
  s.play(LP.write(chk, { dur: 1.4 }));
  s.clear();
  // ---------------------------------------------------------------- 6.8 the identity and 6.8b how big
  s.title('Why it works');
  const id = LP.tex(String.raw`\cd{d}\,(\cn{p}-1)(\cn{q}-1)(\cn{r}-1) \;=\; (\cd{d}-1)\,(\cn{p}\cn{q}\cn{r}-1)`, { x: 960, y: 320, size: 68 });
  const stamp = LP.text('<good>\u2261 identity of polynomials  \u2713</good>', { x: 960, y: 440, size: 40, bg: U.rgba(C.L, .12), bgStroke: C.L, pad: 14 });
  const fl = LP.tex(String.raw`\frac{\ph(\cn{n})}{\lam(\cn{n})} = 4 \;\mid\; \cd{d}-1 \quad\Longrightarrow\quad \cn{n}\in G(\cd{d})`, { x: 960, y: 590, size: 60 });
  s.say('The identity that makes it work: {@id}d times p minus one, times q minus one, times r minus one, equals d minus one, times p q r minus one, exactly, as polynomials. {@fl}Phi over lambda is four, dividing d minus one. {@so}So three primes put the product in row d.');
  s.play(LP.write(id, { dur: 2 }), { at: 'id' });
  s.play(LP.fadeIn(stamp, { scale: 1.6 }));
  s.play(LP.indicate(id, { color: C.L, scale: 1.03, dur: 1.2 }), LP.indicate(stamp, { color: C.L, dur: 1.2 }).delay(1.4), { at: 'fl', offset: -4.5 });
  s.play(LP.write(fl, { dur: 1.4 }), { at: 'fl' });
  s.play(LP.indicate(fl, { color: C.n, scale: 1.05 }), { at: 'so' });
  s.badge('PROVED', 'paper B, Thm 1.5b');
  const ch3 = D.chains.three_chains_first40; const ex = ch3.map(([d, a, b, c]) => [d, L4.log10(String(BigInt(a) * BigInt(b) * BigInt(c))) / Math.log10(d)]);
  const big16 = LP.tex(String.raw`16\,\cn{n} - \cd{d}^7 = 5\cd{d}^6 + 15\cd{d}^5 + \dots > 0`, { x: 960, y: 760, size: 54 });
  const rul = LP.custom((ctx, p) => {
    const W = 1500, x0 = -W / 2, X = e => x0 + e / 8 * W, A = ctx.globalAlpha;
    g.line(ctx, x0, 0, x0 + W * p._draw, 0, { color: C.dim, width: 3 }); for (let e = 0; e <= 8; e++) { g.line(ctx, X(e), -10, X(e), 10, { color: C.dim, width: 2 }); g.text(ctx, String(e), X(e), 36, { size: 30, color: C.dim }); }
    ctx.globalAlpha = A * p.k; g.panel(ctx, X(8) - 8, -60, 16, 60, { r: 4, fill: C.bad }); g.text(ctx, '<bad>general bound d\u2078</bad>', X(8), -92, { size: 30, anchor: 'r' }); g.line(ctx, X(7), -40, X(7), 10, { color: C.n, width: 3, dash: [6, 6] }); g.text(ctx, '<n>d\u2077/16</n>', X(7) - 12, -52, { size: 28, anchor: 'r' });
    ex.forEach(([d, e], i) => { const v = U.clamp(p.k * ex.length - i); if (v <= 0) return; ctx.globalAlpha = A * v * .8; g.dot(ctx, X(e), -14, 7, C.n, .3); });
    ctx.globalAlpha = A * U.clamp(p.k * 3 - 2); g.text(ctx, '<n>6.002 (d = 9), 6.362 (69), 6.437 (129), 6.573 (645), \u2026 \u2192 7</n>', X(6.2), 80, { size: 30, anchor: 'r' });
    ctx.globalAlpha = A * p.flag; g.dot(ctx, X(6.714), -14, 12, C.L, 1); g.text(ctx, '<good>6.714: largest three-prime member found, d = 16\u2009361 (a chain)</good>', X(6.714), -140, { size: 30, anchor: 'r' });
    g.text(ctx, '<dim>log n / log d</dim>', x0, -60, { size: 30, anchor: 'l' }); ctx.globalAlpha = A;
  }, { x: 960, y: 830, w: 1600, h: 220, k: 0, flag: 0 });
  s.say('And it is big. {@s}Sixteen times the product is larger than d to the seventh power, {@one}so these members sit just one power of d below the general ceiling of d to the eighth.');
  s.play(LP.fadeOut(stamp, { dur: .3 }), LP.shift([id, fl], 0, -80, { dur: .6 }));
  s.play(LP.write(big16, { dur: 1.2 }), { at: 's' });
  s.play(LP.shift(big16, 0, -120, { dur: .5 }), LP.create(rul, { dur: .8 }));
  s.play(rul.to({ k: 1 }, { dur: 2.5 }), { at: 'one' });
  s.play(rul.to({ flag: 1 }, { dur: .6 }));
  s.badge('COMPUTED', 'exponents: c04, c05; n > d\u2077/16 PROVED');
  s.clear();
  // ---------------------------------------------------------------- 6.9 how many chains?
  s.title('How many rows have a three-link chain?');
  const cb = D.chains.three_chain_count_below;
  const axc = LP.axes({ x: 860, y: 600, w: 1200, h: 500, xr: [1, 1e6], yr: [0, 600], xlog: true, ystep: 100, xlabel: 'd below', ylabel: 'chains', size: 30 });
  const stc = []; cb.forEach(([x, k], i) => { if (i) stc.push([x, cb[i - 1][1]]); stc.push([x, k]); });
  const firsts = LP.text('<n>9, 69, 129, 645, 989, 1445, 1605, 2025, \u2026</n>', { x: 700, y: 250, size: 40 });
  const c69 = LP.text('d = 69:  <n>71 \u00b7 2417 \u00b7 2\u2009917\u2009303</n>', { x: 700, y: 320, size: 36 });
  const fin = LP.text('<n>547</n>', { x: axc.p(1e6, 547)[0] + 30, y: axc.p(1e6, 547)[1], size: 56, weight: 700, anchor: 'l' });
  const hyp = LP.note('infinitely many?  <d>CONJECTURE</d>\n(Schinzel\u2019s hypothesis H)', { x: 1560, y: 820, w: 520, title: 'open', color: C.d, size: 32 });
  s.say('It works for d equals nine, sixty-nine, one hundred and twenty-nine, six hundred and forty-five, {@cnt}and five hundred and forty-seven values of d below a million. {@inf}Infinitely many? Schinzel\u2019s hypothesis H predicts so, but nobody can prove it.');
  s.play(LP.create(axc, { dur: .7 }), LP.write(firsts, { dur: 1.6 }));
  const cs = axc.series(stc, { color: C.n, width: 5 });
  s.remove(cs);
  s.play(LP.fadeIn(c69));
  s.play(LP.create(cs, { dur: 2.6 }), LP.fadeIn(fin).delay(2.2), { at: 'cnt', offset: -1 });
  s.badge('COMPUTED', 'two programs: paper B and c05');
  s.play(LP.create(hyp, { dur: .8 }), { at: 'inf' });
  // ---------------------------------------------------------------- A4 chain forge
  L4.act(s, {
    id: 'chain-forge', title: 'Chain forge',
    prompt: 'Type an index <d>d</d> \u2261 1 (mod 4), up to 10\u2076: links <n>p\u2081 = d + 2</n>, <n>p\u2082 = a\u2081/2 + 2</n>, <n>p\u2083 = (a\u2082 \u2212 (d \u2212 1))/4</n>, with <d>a\u2096 = a\u2096\u208b\u2081(p\u2096 \u2212 1)</d>. <b>After 69, which d is next?</b>',
    controls: [{ type: 'number', id: 'd', label: 'index <d>d</d>', min: 5, max: 1000000, value: 69, texValues: [] }],
    demo: (dm, v) => {
      const d = v.d; if (d % 4 !== 1) { dm.add(LP.text(`<bad>d = ${d} is not 1 more than a multiple of 4: the links would not be whole numbers.</bad>`, { x: 960, y: 540, size: 66, maxWidth: 1500 })); return; }
      const B = BigInt(d), a0 = B, p1 = a0 + 2n, a1 = a0 * (p1 - 1n), p2 = a1 / 2n + 2n, a2 = a1 * (p2 - 1n), p3 = (a2 - (B - 1n)) / 4n; const ps = [p1, p2, p3]; const ok = ps.map(q => NT.isPrime(q));
      ps.forEach((q, i) => { const x = 420 + i * 540; const r = LP.rect({ x, y: 420, w: 460, h: 170, r: 70, stroke: ok[i] ? C.L : C.bad, width: 6, fill: U.rgba(ok[i] ? C.L : C.bad, .1) }); const t = LP.text(`<n>${L4.group(q)}</n>`, { x, y: 420, size: q > 10n ** 11n ? 34 : 44 }); const st = LP.text(ok[i] ? '<good>prime</good>' : `<bad>cracked: ${NT.factorString(q)}</bad>`, { x, y: 545, size: 45, maxWidth: 520 }); dm.add(r, t, st); dm.play(LP.fadeIn(r, t, st, { dur: .3 })); });
      if (ok.every(Boolean)) { const n = p1 * p2 * p3; const lam = NT.lcmList([p1 - 1n, p2 - 1n, p3 - 1n]); const dl = (n - 1n) / NT.B(NT.gcd(n - 1n, NT.B(lam))); const e = L4.log10(String(n)) / Math.log10(d);
        dm.add(LP.text(`<bad>n = ${L4.group(n)}</bad>`, { x: 960, y: 720, size: 60, maxWidth: 1800 })); dm.add(LP.text(`${String(n).length} digits,  log n / log d = <n>${e.toFixed(3)}</n>,  check: $d_\\lambda(n)$ = <d>${dl}</d>`, { x: 960, y: 820, size: 57 })); }
      else dm.add(LP.text('<dim>a link is not prime: no chain for this d</dim>', { x: 960, y: 760, size: 60 }));
    },
    check: { label: 'the next d after 69:', answer: 129, right: 'Yes: 131 \u00b7 8387 \u00b7 35\u2009158\u2009273. Between 69 and 129 every d fails at a visible link (73 + 2 = 75 is not prime, \u2026).', wrong: 'Try it in the forge: d = 73, 77, 81, \u2026 each cracks somewhere.' },
    hold: 1.5,
  });
  s.clear();
  // ---------------------------------------------------------------- 6.10 the four-prime giant
  s.title('Four links: the giant of row <d>270\u2009561</d>');
  const F = D.chains.four; const fp = F.primes.map(String);
  const four = fp.map((q, i) => { const x = 330 + i * 420; const r = LP.rect({ x, y: 420, w: 380, h: 150, r: 60, stroke: C.n, width: 5, fill: U.rgba(C.n, .08) }); const t = LP.text(`<n>${q.length} digits</n>`, { x, y: 420, size: 40, weight: 700 }); const small = LP.text(q.length <= 11 ? L4.group(q) : L4.group(q.slice(0, 9)) + '\u2026', { x, y: 530, size: 30, color: C.dim }); return [r, t, small]; });
  const nstr = String(F.n);
  const ribbon = LP.text(nstr, { x: 120, y: 760, size: 80, font: 'mono', anchor: 'l', color: C.n });
  const dc = LP.counter({ x: 1700, y: 250, value: 0, size: 90, color: C.n, fixed: true }); const dcl = LP.text('digits', { x: 1700, y: 330, size: 34, color: C.dim, fixed: true });
  const rw = LP.textWidth(nstr, 80, { font: 'mono' });
  const finl = LP.text('<bad>n</bad> \u2208 G(<d>270\u2009561</d>),   log n / log d = <n>14.39</n>   (bound: 16)', { x: 960, y: 930, size: 42 });
  s.say('The same recipe works with four links. {@first}The first success is the row two hundred and seventy thousand five hundred and sixty-one, {@dig}and the product has seventy-nine digits, about d to the power fourteen point four.');
  s.play(LP.create(four.map(f => f[0]), { lag: .3, dur: .7 }), LP.fadeIn(four.map(f => f[1]), { lag: .3 }), LP.fadeIn(four.map(f => f[2]), { lag: .3 }));
  s.play(...four.map((f, i) => LP.indicate(f[1], { color: C.n, scale: 1.15 }).delay(i * .3)), { at: 'first' });
  s.play(LP.fadeOut(four.flat(), s.titleMob, { dur: .5 }), LP.fadeIn(ribbon), LP.fadeIn(dc, dcl), { at: 'dig', offset: -.6 });
  s.start(LP.count(dc, 79, { dur: 5.4, ease: 'linear' }));
  s.panTo(120 + rw - 840, 760, { dur: 5, ease: 'linear' });
  s.wait(.4);
  s.resetCamera({ dur: 1.2 });
  s.play(LP.fadeIn(finl, { from: 'down' }));
  s.badge('COMPUTED', 'paper B (Lucas certificates); BPSW and d\u03bb re-checked in c05');
  s.wait(.8);
});
