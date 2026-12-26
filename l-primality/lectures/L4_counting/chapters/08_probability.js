/* Chapter 8 (beats 8.1-8.17, activities A5, A6, A7): prob[n, d], the probability that a number of small index is prime,
   with the cutoff n_max(d) beyond which a composite is impossible. */
LP.chapter('08_probability', { title: 'prob[n, d]: the probability of being prime', subtitle: 'primes flood the line, composites run out', kicker: 'Chapter 8' }, s => {
  const { C, util: U } = LP; const L4 = LP.L4, g = LP.g, D = L4.D, PR = D.probability;
  s.card({ hold: .6 });
  const EX = d => PR.existential[d].map(r => [Number(r[0]), Number(r[1]), r[2], r[3], r[4]]);
  // ---------------------------------------------------------------- 8.1 the bag
  s.title('How are the numbers drawn?');
  const jar = LP.custom((ctx, p) => { const w = p.w - 40, h = p.h - 40, u = p._draw; ctx.save(); g.rrect(ctx, -w / 2, -h / 2 + 50, w, h - 50, 46); ctx.strokeStyle = U.rgba(C.text, .8); ctx.lineWidth = 5; ctx.setLineDash([2400 * u, 2400]); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = U.rgba(C.panel2, .35 * u); ctx.fill(); ctx.globalAlpha *= U.clamp(u * 2 - 1); g.panel(ctx, -w / 4, -h / 2 + 8 - p.lid * 60, w / 2, 40, { r: 12, fill: p.lid < .5 ? C.panel : C.panel2, stroke: U.rgba(C.text, .8) }); ctx.restore(); }, { x: 640, y: 620, w: 700, h: 520, lid: 0 });
  const Sd = LP.tex(String.raw`S_{\cd{d}}(X) = \bigl\{\, \cn{n} \le X:\ \text{some base } \cb{b} \text{ has } \operatorname{ord}_{\cn{n}}(\cb{b}) = (\cn{n}-1)/\cd{d} \,\bigr\}`, { x: 960, y: 230, size: 54 });
  s.say('The author\u2019s question: if a number has a small index d, how likely is it prime? {@no}There is no probability until we say how numbers are drawn. {@model}So here is the model: pick a number at random up to X, among all numbers that have index d in some base.');
  s.play(LP.create(jar, { dur: 2 }));
  s.play(LP.write(Sd, { dur: 2.4 }), { at: 'model' });
  s.play(LP.indicate(Sd, { color: C.d, scale: 1.04 }));
  s.badge('MODEL', 'toolbox: a natural conditional probability');
  // ---------------------------------------------------------------- 8.2 two kinds of marbles
  const mar = L4.marbles({ x: 640, y: 680, w: 600, h: 360, nY: 300, nR: 0, cols: 30, step: 19, r: 7.5, k: 0 });
  const yl = LP.text('<n>\u25cf primes p \u2264 X with p \u2261 1 (mod d)</n>\n<dim>count: \u03c0(X; d, 1)</dim>', { x: 1450, y: 430, size: 36 });
  const rl = LP.text('<bad>\u25cf composites: E(d) \u2229 [1, X]</bad>\n<dim>a finite set</dim>', { x: 1450, y: 600, size: 36 });
  const Pf = LP.tex(String.raw`\Pr\nolimits_X(\text{prime}\mid \cd{d}) = \frac{\pi(X;\cd{d},1)}{\pi(X;\cd{d},1) + \#\bigl(E(\cd{d})\cap[1,X]\bigr)}`, { x: 1420, y: 800, size: 40 });
  s.say('Two kinds of marbles fill the bag. {@p}The primes: any prime one more than a multiple of d has index d in a suitable base. {@c}And the composites: exactly the members of E of d up to X, a finite set.');
  s.play(LP.fadeIn(mar), mar.to({ k: 1 }, { dur: 4.4, ease: 'linear' }), LP.fadeIn(yl, { from: 'right' }).delay(1));
  s.play(mar.to({ nR: 4 }, { dur: .8 }), LP.fadeIn(rl, { from: 'right' }), { at: 'c' });
  s.play(LP.write(Pf, { dur: 1.6 }));
  s.clear();
  // ---------------------------------------------------------------- 8.3 the prime number theorem for progressions
  s.title('A fixed line: the probability tends to 1');
  const pnt = LP.tex(String.raw`\pi(X;\cd{d},1) \sim \frac{X}{\ph(\cd{d})\,\log X}`, { x: 960, y: 330, size: 76 });
  const one = LP.tex(String.raw`\Pr\nolimits_X(\text{prime}\mid \cd{d}) = 1 - e(\cd{d})\,\ph(\cd{d})\,\frac{\log X}{X} + o\Bigl(\frac{\log X}{X}\Bigr) \;\longrightarrow\; 1`, { x: 960, y: 600, size: 62 });
  s.say('The prime count is unconditional: {@pnt}by the prime number theorem for progressions, it is about X over phi of d, times log X. {@sh}So the composite share on a fixed line is e of d, times phi of d, times log X over X, {@one}and the probability tends to one.');
  s.play(LP.write(pnt, { dur: 1.6 }), { at: 'pnt' });
  s.play(LP.write(one, { dur: 2.2 }), { at: 'sh' });
  s.play(LP.indicate(one, { color: C.L, scale: 1.04 }), { at: 'one' });
  s.badge('PROVED', 'toolbox: fixed existential line');
  s.clear();
  // ---------------------------------------------------------------- 8.4 / A5 predict
  s.title('Line <d>61</d>, numbers up to <n>10\u2076</n>');
  const jar2 = LP.custom(jar.fn, { x: 960, y: 600, w: 560, h: 460, lid: 0 });
  const jl = LP.text('<d>d = 61</d>,  X = 10\u2076', { x: 960, y: 640, size: 52, weight: 700 });
  const fact = LP.text('worst line below 65:  <bad>e(61) = 12</bad>,   $\\varphi(61) = 60$', { x: 960, y: 260, size: 40 });
  s.say('Pause and predict. {@w}Line sixty-one is the worst line below sixty-five: twelve composites, and phi of sixty-one is sixty. {@q}Among the numbers up to one million with index sixty-one in some base, what share is composite?');
  s.play(LP.create(jar2, { dur: 1 }), LP.fadeIn(jl));
  s.play(LP.fadeIn(fact, { from: 'up' }), { at: 'w' });
  s.play(LP.wiggle(jar2, { amp: .03, dur: 1.2 }), { at: 'q' });
  s.predict({ question: 'Among the numbers up to 10\u2076 with index 61 in some base, what share is composite?', choices: ['about 1 in 10', 'about 1 in 160', 'about 1 in 10\u2009000'], answer: 1, think: 3,
    feedback: ['Too many: the primes outnumber them by far.', 'Yes: 8 composites among 1284 numbers.', 'Too few: the composites of line 61 are still frequent at this size.'] });
  // ---------------------------------------------------------------- 8.5 open the bag
  const e61 = L4.E(61);
  const mar2 = L4.marbles({ x: 600, y: 600, w: 900, h: 360, nY: 1276, nR: 0, cols: 58, step: 15, r: 6, k: 0 });
  const reds = e61.map((n, i) => { const y = 300 + i * 52; const dt = LP.dot({ x: 1170, y, r: 12, color: C.bad, halo: .8 }); const t = LP.text(`<bad>${L4.group(n)}</bad>`, { x: 1200, y, size: 32, anchor: 'l' }); return [dt, t]; });
  const met = L4.meter({ x: 1640, y: 520, R: 150, v: .5, label: 'Pr(prime | 61)', sub: '' });
  const cY = LP.text('<n>1276 primes</n>   <bad>8 composites</bad>', { x: 600, y: 860, size: 40 });
  s.say('Open the bag: {@o}one thousand two hundred and seventy-six primes and eight composites. {@r}About one in a hundred and sixty is composite. {@b}At one billion, ten composites hide among eight hundred and forty-seven thousand primes: {@k}about one in eighty-five thousand.');
  s.play(LP.fadeOut(jar2, jl, fact, { dur: .5 }));
  s.play(LP.fadeIn(mar2), mar2.to({ k: 1 }, { dur: 2.2, ease: 'linear' }), LP.fadeIn(cY).delay(1.6), { at: 'o', offset: -.3 });
  s.play(...reds.slice(0, 8).map((r, i) => LP.fadeIn(r, { from: 'left', dur: .35 }).delay(i * .12)), LP.create(met, { dur: .8 }), { at: 'r' });
  s.play(met.to({ v: 0.9937694704 }, { dur: 1.2, ease: 'outBack' }));
  s.badge('COMPUTED', 'c06: exact prime counts');
  const dust = LP.custom((ctx, p) => { const R = U.rng(3); const A = ctx.globalAlpha; for (let i = 0; i < 2600; i++) { const v = U.clamp(p._draw * 2600 - i); if (v <= 0) break; ctx.globalAlpha = A * .9 * v; ctx.fillStyle = C.n; ctx.fillRect(-p.w / 2 + R() * p.w, -p.h / 2 + R() * p.h, 3, 3); } ctx.globalAlpha = A; g.text(ctx, '<n>847\u2009220 primes</n>  <dim>(one speck \u2248 330 primes)</dim>', 0, p.h / 2 + 46, { size: 36 }); }, { x: 600, y: 580, w: 900, h: 400 });
  s.play(LP.fadeOut(mar2, cY, { dur: .6 }), LP.create(dust, { dur: 1.6 }), ...reds.slice(8, 10).map((r, i) => LP.fadeIn(r, { from: 'left', dur: .35 }).delay(.4 + i * .2)), { at: 'b' });
  s.play(met.to({ v: 0.9999881968 }, { dur: 1.2 }), { at: 'k', offset: -.4 });
  s.clear();
  // ---------------------------------------------------------------- 8.6 the dashboard
  s.title('Meters for several lines');
  const dl = [4, 7, 9, 16, 33, 61, 64];
  const xs = EX(4).map(r => r[0]).slice(0, 9);   // 10^3 .. 10^15
  const step = LP.tracker(0);
  const ms = dl.map((d, i) => { const m = L4.meter({ x: 220 + i * 247, y: 470, R: 92, v: EX(d)[0][3], label: `<d>d = ${d}</d>`, labelSize: 32, valSize: 30, subSize: 28, ticks: false }); const rows = EX(d); m.bind({ v: t => rows[Math.min(8, Math.round(step.at(t).v))][3], sub: t => { const r = rows[Math.min(8, Math.round(step.at(t).v))]; return `red ${r[2]} / ${PR.e[d]}`; } }); return m; });
  const xbar = LP.custom((ctx, p, t) => { const W = 1500, x0 = -W / 2, k = step.at(t).v; g.line(ctx, x0, 0, x0 + W, 0, { color: C.faint, width: 8 }); xs.forEach((x, i) => { const xx = x0 + i * W / 8; g.dot(ctx, xx, 0, 8, i <= Math.round(k) ? C.base : C.faint); g.text(ctx, '10' + U.sup(Math.round(Math.log10(x))), xx, 40, { size: 30, color: i === Math.round(k) ? C.text : C.dim }); }); g.dot(ctx, x0 + k * W / 8, 0, 16, C.base, 1); g.text(ctx, 'X', x0 - 40, 0, { size: 36, anchor: 'r' }); g.text(ctx, Math.round(k) <= 6 ? '<dim>exact prime counts</dim>' : '<dim>beyond 10\u2079: li(X)/\u03c6(d), MODEL</dim>', 0, 100, { size: 30 }); }, { x: 960, y: 800, w: 1700, h: 180 });
  s.say('Here is the meter for several lines. {@k3}At X equal to one thousand, line sixty-one is nearly a coin toss, three primes against two composites. {@k6}By a million every line below sixty-five is above ninety-nine percent, {@fix}and the composites keep a fixed head count while the primes keep coming.');
  s.play(LP.fadeIn(ms, { lag: .1 }), LP.create(xbar, { dur: .8 }));
  s.play(LP.indicate(ms[5], { color: C.bad, scale: 1.08 }), { at: 'k3' });
  s.play(step.to({ v: 3 }, { dur: 3, ease: 'inOut' }), { at: 'k6', offset: -1.6 });
  s.play(step.to({ v: 8 }, { dur: 5, ease: 'linear' }), { at: 'fix', offset: -.5 });
  s.badge('COMPUTED', 'X \u2264 10\u2079; beyond: li(X)/\u03c6(d), MODEL');
  // ---------------------------------------------------------------- A6 probability meter
  const piSmall = (() => { const N = 1000000; const sv = new Uint8Array(N + 1); const P = []; for (let i = 2; i <= N; i++) { if (!sv[i]) { P.push(i); for (let j = i * i; j <= N; j += i) sv[j] = 1; } } return P; })();
  const piX = (X, d) => { if (X <= 1e6) { let k = 0; for (const p of piSmall) { if (p > X) break; if ((p - 1) % d === 0) k++; } return k; } const T = PR.pi_progressions[String(X)]; if (T && d <= 128) return T[d]; return NT.Li(X) / Number(NT.phi(d)); };
  const MB = D.basemixer;
  const modeData = (mode, d) => {
    if (mode === 'some base') return { comps: L4.E(d), share: null, complete: d <= 64 || D.nmax.rows.find(r => r.d === d)?.complete };
    if (d > 64) return null;
    if (mode === 'base 10') return { comps: D.base10_lines.E10[d] || [], share: D.base10_lines.delta10[d], complete: true };
    const key = mode === 'bases 2, 10' ? '2,10' : '2,3,10'; return { comps: (MB.comps[key] || []).filter(c => c[1] === d).map(c => c[0]), share: MB.hist[key][d] / MB.total, complete: true };
  };
  const big = n => BigInt(String(n));
  L4.act(s, {
    id: 'probability-meter', title: 'Probability meter', explorer: '#spectra&pd=61&pX=9',
    prompt: 'Pick a line <d>d</d> and a size <n>X</n>: the needle is <b>prob[n, d]</b> for <n>n</n> near X, and it locks at 1 past the marker n\u2098\u2090\u2093. <b>When does the share up to X on line 61 first exceed 0.9999?</b>',
    controls: [
      { type: 'slider', id: 'd', label: 'line <d>d</d>', min: 1, max: 128, value: 61 },
      { type: 'slider', id: 'k', label: 'X = 10^k,  k', min: 3, max: 30, value: 6 },
      { type: 'buttons', id: 'mode', label: 'index in', options: ['some base', 'base 10', 'bases 2, 10', 'bases 2, 3, 10'], value: 'some base' },
    ],
    demo: (dm, v) => {
      const d = v.d, X = 10 ** v.k, md = modeData(v.mode, d);
      if (!md) { dm.add(LP.text('<dim>for a fixed base the data cover d \u2264 64</dim>', { x: 960, y: 540, size: 66 })); return; }
      const primes = x => md.share === null ? piX(x, d) : md.share * piX(x, 1);
      const comp = md.comps.map(big); const cntK = k => comp.filter(c => c <= 10n ** BigInt(k)).length;
      const nmax = comp.length ? comp.reduce((a, b) => a > b ? a : b) : 0n; const lgmax = nmax ? L4.log10(String(nmax)) : 0;
      const pX = primes(X), pW = pX - primes(X / 10), cX = cntK(v.k), cW = cX - cntK(v.k - 1);
      const cum = pX + cX > 0 ? pX / (pX + cX) : 1, loc = pW + cW > 0 ? pW / (pW + cW) : 1;
      const locked = md.complete && v.k > lgmax;
      const m = L4.meter({ x: 560, y: 440, R: 200, labelSize: 44, subSize: 38, valSize: 60, tickSize: 38, v: locked ? 1 : loc, lock: locked ? 1 : 0, label: `prob[n, <d>${d}</d>],  n \u2248 10${U.sup(v.k)}`, sub: locked ? 'beyond the largest composite: PROVED' : (cW === 0 ? 'no composite in this window (observed)' : `${cW} composite(s) in the window`) });
      dm.add(m);
      const fo = 1 - md.comps.length * (md.share === null ? Number(NT.phi(d)) : 1 / Math.max(1e-9, md.share)) * Math.log(X) / X;
      const exact = md.share === null ? (X <= 1e9 ? 'exact' : 'li(X)/\u03c6(d), MODEL') : (X <= 1e7 ? 'density counted below 10\u2077' : 'MODEL (density \u00d7 \u03c0(X))');
      dm.add(LP.text(`<n>primes \u2264 X: ${pX >= 1e6 ? pX.toExponential(3) : Math.round(pX)}</n>\n<bad>composites \u2264 X: ${cX} of ${md.comps.length}</bad>\nshare up to X: <b>${L4.fmtP(cum)}</b>\nfirst order 1 \u2212 e\u03c6(d) log X / X: ${fo > 0 ? L4.fmtP(Math.min(fo, 1 - 1e-15)) : '< 0'}\n<dim>prime counts: ${exact}</dim>`, { x: 1420, y: 400, size: 51, align: 'left', anchor: 'c' }));
      const axis = LP.custom((ctx) => { const W = 1640, x0 = -W / 2, X_ = k => x0 + (k - 0) / 32 * W; g.line(ctx, x0, 0, x0 + W, 0, { color: C.dim, width: 3 }); for (let k = 0; k <= 32; k += 4) { g.line(ctx, X_(k), -6, X_(k), 6, { color: C.dim, width: 2 }); g.text(ctx, '10' + U.sup(k), X_(k), 34, { size: 42, color: C.dim }); } for (const c of md.comps) g.line(ctx, X_(L4.log10(String(c))), -18, X_(L4.log10(String(c))), 0, { color: C.bad, width: 3 }); g.dot(ctx, X_(v.k), 0, 12, C.n, 1); if (nmax) { const x = X_(lgmax); g.line(ctx, x, -60, x, 20, { color: C.n, width: 3, dash: [8, 6] }); g.text(ctx, md.complete ? `n\u2098\u2090\u2093 = ${L4.group(String(nmax))}` : `largest known ${L4.group(String(nmax))} (row open below 10\u00b2\u2078 only)`, x, -86, { size: 42, color: C.n }); } if (!md.complete) g.text(ctx, '<dim>composites: known members (complete below 10\u00b2\u2078)</dim>', 0, 80, { size: 42 }); }, { x: 960, y: 880, w: 1700, h: 200 });
      dm.add(axis);
    },
    check: { label: 'the exponent k of the first X = 10^k:', answer: 8, right: 'Yes: at 10\u2078 the share is 0.999906 (10\u2077: 0.999179). The first-order formula 1 \u2212 e(d)\u03c6(d) log X / X gives the same order.', wrong: 'Slide k for d = 61 and watch the share up to X.' },
    hold: 1.5,
  });
  s.clear();
  // ---------------------------------------------------------------- 8.7 the second regime: n_max(d)
  s.title('Every line has a largest composite');
  const def = LP.note('$n_{\\max}(d) = \\max G(d)$,   and for the some-base line   $n^{E}_{\\max}(d) = \\max E(d)$\nexample: max G(<d>64</d>) = 1281, but max E(<d>64</d>) = 12\u2009801 \u2208 G(<d>32</d>)', { x: 960, y: 260, w: 1300, title: 'definition', color: C.n, size: 34 });
  s.say('There is a second regime. {@last}Every line has a largest composite, n max of d. {@beyond}Beyond it no composite exists at all, {@one}so for n past n max the probability of being prime is not close to one. {@ex}It is exactly one: a theorem, not a limit.');
  s.play(LP.create(def, { dur: 1.2 }), { at: 'last' });
  const ax = LP.axes({ x: 900, y: 610, w: 1300, h: 440, xr: [3, 17], yr: [1e-13, 1], ylog: true, xstep: 1, xfmt: v => '10' + U.sup(Math.round(v)), xlabel: 'size of n', ylabel: '1 \u2212 prob[n, d]  (share of composites near n)', size: 28 });
  const W61 = D.nmax.decade_windows[61].filter(w => w[0] <= 16), W49 = D.nmax.decade_windows[49].filter(w => w[0] <= 16);
  const FLOOR = 2e-13;
  const ptsOf = (W, c) => W.map(([k, pr, cm]) => [k + .5, cm ? cm / (pr + cm) : FLOOR, cm ? c : U.rgba(c, .35), cm ? 9 : 7]);
  const lg61 = L4.log10(2417562005), lg49 = L4.log10('1208361237478669');
  const floorBand = LP.custom((ctx, p, t) => { const a = ax.at(t); const y0 = ax.ly(1e-13, a), y1 = ax.ly(6e-13, a); const xl = ax.lx(3, a), xr = ax.lx(17, a); ctx.fillStyle = U.rgba(C.L, .14); ctx.fillRect(xl, y1, xr - xl, y0 - y1); g.text(ctx, '<good>exactly 0</good>', xr + 40, (y0 + y1) / 2, { size: 28, anchor: 'l' });
    for (const [lg, c, on] of [[lg61, C.d, p.l61], [lg49, '#FFB27A', p.l49]]) { if (on <= 0) continue; const x = ax.lx(lg, a); ctx.globalAlpha *= 1; g.line(ctx, x, ax.ly(1, a), x, y0, { color: c, width: 3, dash: [10, 8] }); ctx.fillStyle = U.rgba(C.L, .55 * on); ctx.fillRect(x, y1, (xr - x) * on, y0 - y1); }
  }, { x: 900, y: 610, w: 10, h: 10, l61: 0, l49: 0 });
  s.play(LP.create(ax, { dur: .8 }), LP.fadeIn(floorBand), { at: 'beyond', offset: -.6 });
  const s61 = ax.series(ptsOf(W61, C.d).map(q => [q[0], q[1]]), { color: C.d, width: 3 }), d61 = ax.scatter(ptsOf(W61, C.d), {});
  const s49 = ax.series(ptsOf(W49, '#FFB27A').map(q => [q[0], q[1]]), { color: '#FFB27A', width: 3, dash: [6, 6] }), d49 = ax.scatter(ptsOf(W49, '#FFB27A'), {});
  s.remove(s61, d61, s49, d49);
  const ticks = LP.custom((ctx, p, t) => { const a = ax.at(t); const yb = ax.ly(1e-13, a); for (const [list, c, off, nm] of [[L4.E(61), C.d, 56, 'E(61)'], [L4.E(49), '#FFB27A', 86, 'E(49)']]) { if ((off > 60 ? p.k49 : p.k61) <= 0) continue; g.text(ctx, `<bad>${nm}</bad>`, ax.lx(3, a) - 12, yb + 20 + off, { size: 26, anchor: 'r' }); for (const n of list) { const lg = L4.log10(String(n)); if (lg < 3 || lg > 17) continue; const x = ax.lx(lg, a); g.line(ctx, x, yb + 10 + off, x, yb + 30 + off, { color: C.bad, width: 4 }); } } }, { x: 900, y: 610, w: 10, h: 10, k61: 0, k49: 0 });
  const k61 = LP.text('<d>d = 61</d>: 1 of 22, 3 of 142, 2 of 1115, 1 of 9676, none, 1 of 751\u2009428, 2 of 6\u2009737\u2009042', { x: 900, y: 985, size: 28 });
  s.play(LP.create(s61, d61, { dur: 2 }), ticks.to({ k61: 1 }, { dur: .5 }), LP.fadeIn(ticks), LP.fadeIn(k61), { at: 'one', offset: -.6 });
  // cursor and meter for d = 61
  const cur = LP.tracker(3);
  const win = (W, lg, x) => { if (x > lg) return [1, 1]; const w = W.find(q => q[0] === Math.floor(x)); if (!w) return [1, 0]; return [w[2] ? w[1] / (w[1] + w[2]) : 1, 0]; };
  const m61 = L4.meter({ x: 1640, y: 250, R: 110, v: .95, label: '<d>d = 61</d>, n near the cursor', labelSize: 28, valSize: 28, ticks: false, valY: 44 });
  m61.bind({ v: t => win(W61, lg61, cur.at(t).v)[0], lock: t => win(W61, lg61, cur.at(t).v)[1] });
  const cline = LP.custom((ctx, p, t) => { const a = ax.at(t); const x = ax.lx(cur.at(t).v, a); g.line(ctx, x, ax.ly(1, a) - 10, x, ax.ly(1e-13, a), { color: C.text, width: 2.5 }); }, { x: 900, y: 610, w: 10, h: 10 });
  s.play(LP.fadeOut(def, { dur: .5 }), LP.fadeIn(m61, cline), { at: 'ex', offset: -.4 });
  s.play(cur.to({ v: 9.2 }, { dur: 2.6, ease: 'linear' }));
  s.play(cur.to({ v: 10.4 }, { dur: 1.2, ease: 'linear' }), floorBand.to({ l61: 1 }, { dur: 1.2 }));
  const lkAt = (txt, ex) => LP.text(txt, { x: ax.p(12.6, 1)[0], y: ax.p(12.6, Math.pow(10, ex))[1], size: 30 });
  const lk = lkAt('<good>past its dashed line:</good>', -2.6), lk2 = lkAt('<good><b>no composite, ever</b></good>', -4.0), lk3 = lkAt('<good>PROVED, paper A</good>', -5.4);
  const none = LP.text('<dim>10\u2077 to 10\u2078: none</dim>', { x: ax.p(5.2, 1)[0], y: ax.p(5.2, 3e-11)[1], size: 28 });
  s.play(LP.fadeIn(lk, { from: 'down' }), LP.fadeIn(lk2, { from: 'down' }), LP.fadeIn(lk3, { from: 'down' }), LP.fadeIn(none));
  s.badge('PROVED', 'finiteness and the table: paper A');
  // d = 49 joins
  s.say('Line forty-nine shows the same picture, {@far}only much further out: its composites reach ten to the fifteenth, {@lock}and past one point two times ten to the fifteenth the meter locks for good.', { pause: .3 });
  m61.unbind(); const m49 = L4.meter({ x: 1640, y: 250, R: 110, v: 1, label: '<d>d = 49</d>, n near the cursor', labelSize: 28, valSize: 28, ticks: false, valY: 44 });
  m49.bind({ v: t => win(W49, lg49, cur.at(t).v)[0], lock: t => win(W49, lg49, cur.at(t).v)[1] });
  const k49 = LP.text('<d>d = 49</d>: none up to 10\u2077, then 1 of 121\u2009389, 3 of 1\u2009073\u2009958, 2 of 9\u2009623\u2009480, none, 1 in 7.3\u00b710\u2079, none, 3 in 6.3\u00b710\u00b9\u00b9, 1 in 5.9\u00b710\u00b9\u00b2', { x: 900, y: 1025, size: 28 });
  s.play(LP.fadeOut(m61, { dur: .3 }), LP.fadeOut(none, { dur: .5 }), LP.fadeIn(m49), LP.create(s49, d49, { dur: 2 }), ticks.to({ k49: 1 }, { dur: .5 }), LP.fadeIn(k49), cur.to({ v: 3 }, { dur: 1 }));
  s.play(cur.to({ v: 15 }, { dur: 4, ease: 'linear' }), { at: 'far' });
  s.play(cur.to({ v: 16.6 }, { dur: 1.4, ease: 'linear' }), floorBand.to({ l49: 1 }, { dur: 1.4 }), { at: 'lock', offset: -.6 });
  s.badge('COMPUTED', 'window counts; primes exact to 10\u2079, li(x)/\u03c6(d) beyond');
  s.clear();
  // ---------------------------------------------------------------- 8.8 the true maxima through 64
  s.title('The largest composite of each line, d \u2264 64');
  const rowsN = D.nmax.rows;
  const nx = LP.axes({ x: 880, y: 580, w: 1300, h: 600, xr: [3, 65], yr: [0, 16], xstep: 4, ystep: 2, xlabel: 'd', ylabel: 'digits:  log\u2081\u2080 n\u2098\u2090\u2093(d)', size: 30 });
  s.say('Through sixty-four the maxima are known exactly. {@early}Some rows stop very early: row four ends at nine, row ten at twenty-one. {@far}Others reach far: row forty-nine ends near one point two times ten to the fifteenth, {@four}a product of four primes, the largest of all.');
  s.play(LP.create(nx, { dur: .8 }));
  const pts64 = rowsN.filter(r => r.d <= 64).map(r => [r.d, r.log10_nmax, L4.omegaColor(r.omega), 9]);
  const sc64 = nx.scatter(pts64, {}); s.remove(sc64);
  const keyC = LP.custom((ctx) => { [['1 prime (7 rows)', 1], ['2 primes (9)', 2], ['3 primes (34)', 3], ['4 primes (11)', 4]].forEach(([t, w], i) => { const x = -600 + i * 330; g.dot(ctx, x, 0, 10, L4.omegaColor(w)); g.text(ctx, t, x + 22, 0, { size: 30, anchor: 'l' }); }); }, { x: 880, y: 960, w: 1300, h: 40 }); const key = keyC;
  s.play(LP.create(sc64, { dur: 2 }), LP.fadeIn(key));
  const lab = (d, n, t, dy = -36) => { const r = rowsN.find(q => q.d === d); const [X, Y] = nx.p(d, r.log10_nmax); return LP.text(t || L4.group(n), { x: X, y: Y + dy, size: 30, color: L4.omegaColor(r.omega) }); };
  const L = [lab(4, 9), lab(10, 21), lab(9, 534061, null, -40), lab(18, 42018333841), lab(61, 2417562005, null, -40), lab(53, 3916268927681), lab(49, 0, '\u265b 1\u2009208\u2009361\u2009237\u2009478\u2009669 = 53\u00b7653\u00b726\u2009479\u00b71\u2009318\u2009579', -40)];
  s.play(LP.fadeIn(L[0], { from: 'up' }), LP.fadeIn(L[1], { from: 'up' }).delay(.6), { at: 'early' });
  s.play(LP.fadeIn(L[2]), LP.fadeIn(L[3]).delay(.4), LP.fadeIn(L[4]).delay(.8), LP.fadeIn(L[5]).delay(1.2), { at: 'far', offset: -.4 });
  s.play(LP.fadeIn(L[6], { scale: .6 }), LP.indicate(L[6], { color: L4.MAG, scale: 1.08 }).delay(.6), { at: 'four' });
  s.badge('COMPUTED', 'three programs, paper A');
  // ---------------------------------------------------------------- 8.9 beyond 64
  const pts128 = rowsN.filter(r => r.d > 64).map(r => [r.d, r.log10_nmax, r.complete ? L4.omegaColor(r.omega) : U.rgba(L4.omegaColor(r.omega), .35), r.complete ? 8 : 10]);
  s.say('Beyond sixty-four the picture is partial. {@c}Forty-six of the rows sixty-five to one hundred and twenty-eight are complete. {@o}In the other eighteen we know the largest member found so far, and that nothing else lies below ten to the twenty-eighth.');
  s.play(LP.fadeOut(L, keyC, { dur: .4 }), nx.to({ xr: [3, 129], yr: [0, 40], xstep: 8, ystep: 5 }, { dur: 1.4 }));
  const sc128 = nx.scatter(pts128, {}); s.remove(sc128);
  const ceil = nx.plot(() => 28, { color: C.text, width: 2.5, dash: [12, 8], x0: 64 }); s.remove(ceil);
  const ceilT = LP.text('searched completely below 10\u00b2\u2078', { x: nx.p(96, 28)[0], y: nx.p(96, 28)[1] - 26, size: 30 });
  const openRows = rowsN.filter(r => r.d > 64 && !r.complete);
  const arrows = LP.custom((ctx, p, t) => { const a = nx.at(t); for (const r of openRows) { const x = nx.lx(r.d, a), y = nx.ly(r.log10_nmax, a); g.arrow(ctx, x, y - 12, x, y - 12 - 30 * p._draw, { color: U.rgba(C.text, .7), width: 2, head: 10 }); } }, { x: 880, y: 580, w: 10, h: 10 });
  const crown = LP.text('\u265b 37\u2009094\u2009342\u2009714\u2009724\u2009944\u2009092\u2009286\u2009024\u2009327\u2009043\u2009308\u2009521   (38 digits, 5 primes, d = 81, open row)', { x: 880, y: 220, size: 30, color: C.phi });
  const cnote = LP.note('a missing member would be a <b>Carmichael number with exactly seven prime factors</b> (paper C)', { x: 1520, y: 840, w: 560, color: C.bad, size: 30 });
  s.play(LP.create(sc128, { dur: 1.4 }), { at: 'c' });
  s.badge('COMPUTED', 'paper C');
  s.play(LP.create(ceil, { dur: .8 }), LP.fadeIn(ceilT), LP.create(arrows, { dur: .6 }), { at: 'o' });
  s.play(LP.fadeIn(crown, { from: 'up' }), LP.create(cnote, { dur: .8 }).delay(.4));
  s.badge('OPEN', '18 rows 65\u2013128');
  // ---------------------------------------------------------------- 8.10 the proved bound of paper A
  const stairOf = (key, dmax) => { const o = []; for (const r of rowsN) { if (r.d > dmax) break; o.push([r.d - .5, r[key]]); o.push([r.d + .5, r[key]]); } return o; };
  s.say('Now the proved estimates. {@A}Paper A bounds every member of a row by M plus one to the power two M, divided by M. {@96}For rows thirty-three to sixty-four that is about ten to the ninety-six, {@true}while the true maxima stay below two times ten to the fifteenth.');
  s.play(LP.fadeOut(crown, cnote, ceilT, arrows, ceil, sc128, { dur: .4 }), nx.to({ xr: [3, 65], yr: [0, 100], xstep: 4, ystep: 20 }, { dur: 1.2 }));
  const bA = nx.series(stairOf('log10_boundA', 64), { color: C.lam, width: 5 }), bT = nx.series(stairOf('log10_boundToolbox', 64), { color: C.dim, width: 3, dash: [10, 8] }); s.remove(bA, bT);
  const fA = LP.tex(String.raw`\cn{n} \;\le\; \frac{(M+1)^{2M} - (M+1)^M}{M}`, { x: 1250, y: 188, size: 40 });
  s.play(LP.create(bA, { dur: 1.6 }), LP.write(fA, { dur: 1.2 }), { at: 'A' });
  s.badge('PROVED', 'paper A, row bound');
  const tT = LP.text('<dim>toolbox: (d S(d))\u00b2\u1d39, 165.4 digits at d = 64</dim>', { x: nx.p(40, 165)[0], y: 258, size: 28 });
  s.play(LP.create(bT, { dur: 1 }), LP.fadeIn(tT), { at: '96' });
  const gapA = [[5, 3.82, 4.99, '1.2'], [49, 15.08, 95.7, '80.6'], [36, 2.34, 95.7, '93.3']].map(([d, lo, hi, t]) => { const a = LP.arrow(nx.p(d, lo + 1), nx.p(d, hi - 1), { both: true, color: C.n, width: 3, head: 14 }); const l = LP.text(`<n>${t}</n>`, { x: nx.p(d, (lo + hi) / 2)[0] + 14, y: nx.p(d, (lo + hi) / 2)[1], size: 30, anchor: 'l' }); return [a, l]; });
  const capA = LP.text('proved ceiling <b>80 to 93 orders of magnitude</b> above the truth for 33 \u2264 d \u2264 64', { x: 880, y: 960, size: 32 });
  s.play(...gapA.map(([a, l], i) => LP.par(LP.create(a, { dur: .5 }), LP.fadeIn(l)).delay(i * .5)), LP.fadeIn(capA).delay(1.2), { at: 'true' });
  s.badge('COMPUTED', 'gaps: c11');
  s.clear({ keep: [nx, sc64, s.titleMob, s.badgeMob].filter(Boolean) });
  // ---------------------------------------------------------------- 8.11 a better guide: the number of prime factors
  s.title('A realistic scale: the number of prime factors');
  s.say('A better guide: the number of prime factors. {@two}Two primes stay below d squared over two; {@three}three primes below d to the eighth, and the chains reach d to the seventh; {@four}four primes, as the giant showed, can reach d to the fourteen. {@band}The true maxima live in that band.');
  s.play(nx.to({ yr: [0, 18], ystep: 2 }, { dur: 1.2 }), LP.to([bA, bT], { opacity: .25 }, { dur: 1 }));
  const c2 = nx.series(rowsN.filter(r => r.d <= 64).map(r => [r.d, r.log10_two]), { color: C.d, width: 4 });
  const c8 = nx.series(rowsN.filter(r => r.d <= 64).map(r => [r.d, r.log10_d8]), { color: C.bad, width: 4 });
  const c7 = nx.series(rowsN.filter(r => r.d <= 64).map(r => [r.d, r.log10_d7_16]), { color: C.bad, width: 3, dash: [10, 8] });
  s.remove(c2, c8, c7);
  const t2 = LP.text('<d>(d\u22121)(d\u22122)/2: two primes</d>', { x: nx.p(64, 3.29)[0] - 10, y: nx.p(64, 3.29)[1] + 30, size: 28, anchor: 'r' });
  const t8 = LP.text('<bad>d\u2078: three primes</bad>', { x: nx.p(64, 14.45)[0] - 10, y: nx.p(64, 14.45)[1] - 28, size: 28, anchor: 'r' });
  const t7 = LP.text('<bad>d\u2077/16: the chains</bad>', { x: nx.p(64, 12.2)[0] - 10, y: nx.p(64, 12.2)[1] + 34, size: 28, anchor: 'r' });
  const giant = LP.text('\u2192  d^14.39 at d = 270\u2009561\n(four primes, COMPUTED)', { x: 1560, y: 250, size: 30, color: L4.MAG });
  s.play(LP.create(c2, { dur: 1 }), LP.fadeIn(t2), { at: 'two' });
  s.play(LP.create(c8, { dur: 1 }), LP.fadeIn(t8), LP.create(c7, { dur: 1 }).delay(.8), LP.fadeIn(t7).delay(.8), { at: 'three' });
  s.play(LP.fadeIn(giant, { from: 'left' }), { at: 'four' });
  s.play(LP.indicate(sc64, { color: C.n, scale: 1 }), { at: 'band' });
  s.badge('PROVED', 'the two bounds; dots and giant COMPUTED');
  s.clear();
  // ---------------------------------------------------------------- 8.12 d growing with X
  s.title('Let d grow with X');
  const thm = LP.tex(String.raw`4 \le \cd{d} \le (2-\varepsilon)\,\frac{\log X}{\log\log X} \;\Longrightarrow\; \#\{\text{composites}\} \le X^{1-\varepsilon/3}`, { x: 960, y: 225, size: 56 });
  const pr2 = LP.tex(String.raw`\#\{\text{primes}\} \ge \frac{X}{2\cd{d}\log X}`, { x: 960, y: 385, size: 50 });
  const LX = 100 * Math.LN10;
  const race = LP.axes({ x: 900, y: 700, w: 1200, h: 380, xr: [4, 120], yr: [0, 400], xstep: 20, ystep: 100, xlabel: 'd', ylabel: 'natural log, X = 10\u00b9\u2070\u2070', size: 28 });
  s.say('Now let d grow with X. {@pb}Paper B proves: for every d up to two minus epsilon, times log X over log log X, {@alm}almost every number up to X with index d is prime; {@cmp}the composites number at most X to the one minus epsilon over three.');
  s.play(LP.create(race, { dur: .8 }));
  s.play(LP.write(thm, { dur: 2 }), { at: 'pb' });
  s.play(LP.write(pr2, { dur: 1 }), { at: 'alm' });
  const rc = race.plot(d => d / 2 * (Math.log(d) + Math.log(Math.log(d))), { color: C.bad, width: 4 }), ry = race.plot(() => LX, { color: C.n, width: 4 }); s.remove(rc, ry);
  const rcl = LP.text('<bad>log #composites \u2264 (d/2)(log d + log log d)</bad>', { x: race.p(70, 330)[0], y: race.p(70, 330)[1], size: 30, anchor: 'r' }), ryl = LP.text('<n>log X</n>', { x: race.p(120, LX)[0] + 16, y: race.p(120, LX)[1], size: 30, anchor: 'l' });
  const cross = LP.text('<d>\u2248 2 log X / log log X = 84.7</d>', { x: race.p(84.7, 120)[0], y: race.p(84.7, 120)[1], size: 30 });
  const cl = LP.line(race.p(84.7, 0), race.p(84.7, LX), { color: C.d, width: 3, dash: [8, 6] });
  s.play(LP.create(ry, { dur: .8 }), LP.fadeIn(ryl), LP.create(rc, { dur: 1.6 }), LP.fadeIn(rcl).delay(1), { at: 'cmp', offset: -.4 });
  s.play(LP.create(cl, { dur: .6 }), LP.fadeIn(cross));
  s.badge('PROVED', 'paper B, Thm 1.6b; toolbox; uses Siegel\u2013Walfisz');
  s.clear();
  // ---------------------------------------------------------------- 8.13 the certain range
  s.title('Certain versus almost certain');
  const chain = LP.tex(String.raw`\cn{n} > \text{bound for } n_{\max}(\cd{d}) \iff \log \cn{n} > 2M\log(M+1) \approx 2\cd{d}\log \cd{d} \;\Longleftarrow\; \cd{d} \le \Bigl(\tfrac12-\varepsilon\Bigr)\frac{\log \cn{n}}{\log\log \cn{n}}`, { x: 960, y: 230, size: 40 });
  const bands = LP.custom((ctx, p) => { const W = 1500, x0 = -W / 2, X = d => x0 + d / 100 * W; ctx.fillStyle = U.rgba(C.n, .25 * p.k2); ctx.fillRect(X(0), -30, X(84.67) - X(0), 60); ctx.fillStyle = U.rgba(C.L, .75 * p.k1); ctx.fillRect(X(0), -30, X(21.17) - X(0), 60); g.line(ctx, x0, 34, x0 + W, 34, { color: C.dim, width: 3 }); for (let d = 0; d <= 100; d += 10) g.text(ctx, String(d), X(d), 64, { size: 28, color: C.d }); g.text(ctx, '<good>certain: d \u2264 \u00bd log n / log log n</good>', X(1), -60, { size: 30, anchor: 'l', alpha: p.k1 }); g.text(ctx, '<n>almost all prime: d \u2264 2 log X / log log X</n>', X(84.67), -60, { size: 30, anchor: 'r', alpha: p.k2 }); g.line(ctx, X(64), -90, X(64), 34, { color: C.d, width: 4, alpha: p.k3 }); ctx.globalAlpha *= p.k3; g.text(ctx, '<d>exact table: certain for every n > 1.21\u00b710\u00b9\u2075</d>', X(64) + 12, -110, { size: 28, anchor: 'l' }); g.text(ctx, '<dim>X = 10\u00b9\u2070\u2070</dim>', x0 + W, 64, { size: 28, anchor: 'r' }); }, { x: 960, y: 520, w: 1600, h: 260, k1: 0, k2: 0, k3: 0 });
  const rt = LP.table({ rows: [['X', '\u00bd log X / log log X', '2 log X / log log X']].concat(PR.ranges.filter(r => r[0] !== 50).map(r => [`10${U.sup(r[0])}`, r[1].toFixed(2), r[2].toFixed(2)])), x: 960, y: 830, colW: [200, 380, 380], rowH: 52, size: 32, colColors: [C.text, C.L, C.n] });
  s.say('This explains the certain range. {@th}The theorem \u201cif d is below one half, times log n over log log n, then n is prime\u201d {@just}just says n is beyond the proved ceiling for n max of d. {@four}Counting instead of size gives a range four times wider.');
  s.play(LP.write(chain, { dur: 2.2 }), { at: 'th', offset: -.4 });
  s.play(LP.create(bands, { dur: .6 }), bands.to({ k1: 1 }, { dur: .8 }), { at: 'just' });
  s.play(bands.to({ k2: 1 }, { dur: .8 }), rt.reveal({ lag: .12 }), { at: 'four' });
  s.play(bands.to({ k3: 1 }, { dur: .6 }));
  s.badge('PROVED', 'both ranges: toolbox, paper B');
  s.clear();
  // ---------------------------------------------------------------- 8.14 fixed base 10
  s.title('Fix the base: <base>b = 10</base>');
  const H10 = PR.base10_hist_1e7, tot = PR.base10_total_primes, d10 = D.base10_lines.delta10;
  const bx = LP.axes({ x: 700, y: 575, w: 1000, h: 500, xr: [.3, 16.7], yr: [0, 270000], xstep: 1, ystep: 50000, yfmt: v => v ? (v / 1000) + 'k' : '0', xlabel: 'base-10 index d', ylabel: 'primes below 10\u2077', size: 28 });
  s.say('So far the base was free. Fix base ten, and ask Artin\u2019s question: which primes have index exactly d? {@grh}Under the generalized Riemann hypothesis the shares are explicit. {@98}Below ten million, ninety-eight point four percent of primes have base-ten index at most sixty-four, {@24}against twenty-four composites of any size.');
  s.play(LP.create(bx, { dur: .8 }));
  const hb = bx.bars(H10.slice(1, 17).map((v, i) => ({ x: i + 1, y: v, color: C.n })), { width: .62 });
  const outl = LP.custom((ctx, p, t) => { const a = bx.at(t); for (let d = 1; d <= 16; d++) { const y = d10[d] * tot; const x0 = bx.lx(d - .38, a), x1 = bx.lx(d + .38, a), yy = bx.ly(y, a), y0 = bx.ly(0, a); ctx.strokeStyle = U.rgba(C.white, .9 * p._draw); ctx.lineWidth = 2.5; ctx.strokeRect(x0, yy, x1 - x0, y0 - yy); } }, { x: 700, y: 575, w: 10, h: 10 });
  s.remove(hb);
  const vals = LP.text('d = 1: <n>248\u2009881</n> counted vs 248\u2009522 predicted;  d = 2: <n>186\u2009261</n> vs 186\u2009392', { x: 700, y: 250, size: 30 });
  const delta = LP.tex(String.raw`\delta(\cb{10},\cd{d}) = \frac{A}{\cd{d}^2}\prod_{q\mid \cd{d}}\frac{q^2-1}{q^2-q-1}\times(\text{2-adic correction}),\quad A = 0.3739558`, { x: 960, y: 985, size: 38 });
  s.play(LP.create(hb, { dur: 1.6 }), LP.fadeIn(vals).delay(1));
  s.play(LP.create(outl, { dur: .8 }), LP.write(delta, { dur: 1.6 }), { at: 'grh' });
  s.badge('PROVED', 'under GRH: Wagstaff, Moree (literature)');
  const comp10 = []; for (let d = 1; d <= 64; d++) for (const n of D.base10_lines.E10[d] || []) comp10.push([String(n), d]); comp10.sort((a, b) => (BigInt(a[0]) < BigInt(b[0]) ? -1 : 1));
  const share = LP.text('<n>98.42 %</n> of primes below 10\u2077 have base-10 index \u2264 64', { x: 1480, y: 260, size: 30 });
  const cards = comp10.map(([n, d], i) => { const small = BigInt(n) < 10000000n; const c = LP.text(`<bad>${L4.group(n)}</bad> <dim>(${d})</dim>`, { x: 1330 + (i % 2) * 330, y: 330 + Math.floor(i / 2) * 46, size: 28, bg: U.rgba(C.bad, small ? .22 : .06), pad: 6, color: C.bad }); return c; });
  const fb = LP.tex(String.raw`\Pr\nolimits_X(\text{prime}\mid \cb{10},\cd{d}) = 1 - \frac{e_{10}(\cd{d})}{\delta(\cb{10},\cd{d})}\,\frac{\log X}{X} + \dots`, { x: 1460, y: 930, size: 36 });
  s.play(bx.to({ x: 560, w: 760 }, { dur: 1 }), outl.to({ x: 560 }, { dur: 1 }), LP.fadeOut(vals, delta, { dur: .4 }), LP.fadeIn(share), { at: '98' });
  s.play(LP.fadeIn(cards, { lag: .05, dur: .3 }), { at: '24' });
  s.play(LP.write(fb, { dur: 1.2 }));
  s.badge('COMPUTED', 'counts below 10\u2077: c06, c07');
  s.clear();
  // ---------------------------------------------------------------- 8.15 several bases: the combined index
  s.title('Two or three bases: the combined index');
  const n6601 = 6601, ords = [2, 3, 10].map(b => Number(NT.ord(b, n6601))), Lc = ords.reduce((a, b) => U.lcm(a, b)), dB = (n6601 - 1) / Lc;
  const strips = LP.custom((ctx, p) => { const W = 1400, x0 = -W / 2, A = ctx.globalAlpha; [2, 3, 10].forEach((b, i) => { const y = -170 + i * 90, L = ords[i], v = U.clamp(p.k * 3 - i); if (v <= 0) return; ctx.globalAlpha = A * v; g.text(ctx, `<base>base ${b}</base>`, x0 - 20, y, { size: 32, anchor: 'r' }); const n = Lc / L; for (let j = 0; j < n; j++) { const xa = x0 + j * W * L / Lc, xb = xa + W * L / Lc * v; g.panel(ctx, xa + 2, y - 22, xb - xa - 4, 44, { r: 8, fill: U.rgba(C.L, .25 + .25 * (j % 2)), stroke: C.L }); } g.text(ctx, `<L>L = ${L}</L>`, x0 + W + 20, y, { size: 32, anchor: 'l' }); });
    ctx.globalAlpha = A * p.braid; const y = 140; g.panel(ctx, x0, y - 26, W, 52, { r: 10, fill: U.rgba(C.L, .55), stroke: C.L }); g.text(ctx, `lcm = <b>${Lc}</b> = \u03bb(6601)`, 0, y, { size: 32, color: C.bg0 }); g.text(ctx, '<L>combined</L>', x0 - 20, y, { size: 32, anchor: 'r' }); ctx.globalAlpha = A; }, { x: 960, y: 520, w: 1800, h: 420, k: 0, braid: 0 });
  const fB = LP.tex(String.raw`\cd{d_B}(\cn{n}) = \frac{\cn{n}-1}{\operatorname{lcm}_{\cb{b}\in B}\operatorname{ord}_{\cn{n}}(\cb{b})}\qquad \cd{d_\lambda}(\cn{n}) \mid \cd{d_B}(\cn{n})`, { x: 960, y: 230, size: 54 });
  const ex6 = LP.text(`<bad>6601</bad> = 7\u00b723\u00b741:  combined index (6600 / ${Lc}) = <d>${dB}</d> = $d_\\lambda$(6601);   tested on 138 composites, no exception`, { x: 960, y: 850, size: 32 });
  s.say('What if we know the period in two or three bases? {@comb}Combine them: divide n minus one by the least common multiple of the periods. {@mult}For a composite this combined index is always a multiple of d lambda of n, {@rows}so the composites stay on the same finite rows.');
  s.play(LP.fadeIn(strips), strips.to({ k: 1 }, { dur: 2.4 }));
  s.play(LP.write(fB, { dur: 1.6 }), strips.to({ braid: 1 }, { dur: 1 }), { at: 'comb' });
  s.play(LP.fadeIn(ex6, { from: 'down' }), { at: 'mult' });
  s.play(LP.indicate(ex6, { color: C.d, scale: 1.05 }), strips.to({ braid: .5 }, { dur: 1.2, ease: 'thereBack' }), { at: 'rows' });
  s.badge('PROVED', '\u03bb is the exponent of the unit group');
  s.clear();
  // ---------------------------------------------------------------- 8.16 primes slide down the ladder
  s.title('Combined index of the primes below 10\u2077');
  const MBD = D.multibase; const sets = ['10', '2,10', '2,3,10'];
  const pct = k => MBD[k].hist.slice(1, 9).map(v => 100 * v / MBD[k].total);
  const hc = LP.barChart({ x: 760, y: 590, w: 1100, h: 480, max: 100, data: pct('10').map((v, i) => ({ label: `${i + 1}`, value: v, color: i < 4 ? C.n : U.rgba(C.n, .45) })), fmt: v => v.toFixed(v < 1 ? 2 : 1) + ' %', size: 30 });
  const setL = LP.text('bases <base>{10}</base>', { x: 760, y: 250, size: 44, weight: 700 });
  const art = [0.37396, 0.69750, 0.85654];
  const amark = LP.custom((ctx, p) => { const W = 1100, H = 480, bw = W / 8; const y = H / 2 - H * art[Math.round(p.i)]; g.line(ctx, -W / 2 + bw * .1, y, -W / 2 + bw * .9, y, { color: C.text, width: 3, dash: [8, 6] }); g.text(ctx, `Artin rank ${Math.round(p.i) + 1}: ${art[Math.round(p.i)].toFixed(5)}`, -W / 2 + bw * 1.05, y, { size: 28, anchor: 'l', color: C.dim }); }, { x: 760, y: 590, w: 1100, h: 480, i: 0 });
  const le4 = LP.text('index \u2264 4:  <n>79.24 %</n>', { x: 1620, y: 500, size: 36 });
  s.say('The primes, though, slide down the ladder. {@one}Combined index one: thirty-seven percent of primes with base ten alone, {@two}seventy percent with bases two and ten, {@three}eighty-six percent with two, three and ten. {@four}With three bases, ninety-nine point four percent of primes have combined index at most four.');
  s.play(LP.create(hc, { dur: 1.2 }), LP.fadeIn(setL), LP.fadeIn(amark).delay(.8), { at: 'one', offset: -.5 });
  s.play(hc.to({ vals: pct('2,10') }, { dur: 1.2 }), LP.retext(setL, 'bases <base>{2, 10}</base>'), amark.to({ i: 1 }, { dur: 1.2 }), { at: 'two' });
  s.play(hc.to({ vals: pct('2,3,10') }, { dur: 1.2 }), LP.retext(setL, 'bases <base>{2, 3, 10}</base>'), amark.to({ i: 2 }, { dur: 1.2 }), { at: 'three' });
  s.play(LP.fadeIn(le4), LP.retext(le4, 'index \u2264 4:\n79.24 % \u2192 96.30 % \u2192 <n>99.44 %</n>'), { at: 'four' });
  s.badge('COMPUTED', 'c09; constants: literature, GRH');
  s.clear();
  // ---------------------------------------------------------------- 8.17 the cumulative meter
  s.title('Pr(prime | combined index \u2264 D, n \u2264 10\u2077)');
  const MC = D.meter_cumulative; const Ds = ['4', '8', '16', '64'];
  const cm = []; sets.forEach((k, i) => Ds.forEach((Dd, j) => { const r = MC[k][Dd]; const m = L4.meter({ x: 560 + j * 330, y: 300 + i * 245, R: 78, v: r[2], lock: r[1] === 0 ? 1 : 0, ticks: false, valSize: 28, valY: 40, label: '', sub: `${L4.group(r[0])} : <bad>${r[1]}</bad>`, subSize: 28 }); cm.push(m); }));
  const rowL = sets.map((k, i) => LP.text(`<base>{${k.replace(/,/g, ', ')}}</base>`, { x: 250, y: 300 + i * 245, size: 36, anchor: 'r' }));
  const colL = Ds.map((Dd, j) => LP.text(`D = <d>${Dd}</d>`, { x: 560 + j * 330, y: 175, size: 34 }));
  const c16 = LP.text('D = 16:  {10}: 9, 91, 33   {2, 10}: 561, 6601   {2, 3, 10}: <bad>6601</bad> only', { x: 960, y: 1000, size: 30, color: C.dim });
  s.say('Composites with combined index at most sixteen? {@t}With base ten, three below ten million; {@one}with two, three and ten, just one: six thousand six hundred and one, on line five. {@four}The meter for \u201cindex at most four\u201d reads exactly one in every case. {@l2}The test itself is Lecture 2\u2019s story.');
  s.play(LP.fadeIn(cm, { lag: .06 }), LP.fadeIn(rowL, colL, { lag: .08 }));
  s.play(LP.indicate(cm[2], { color: C.d, scale: 1.12 }), LP.fadeIn(c16), { at: 't' });
  s.play(LP.indicate(cm[10], { color: C.d, scale: 1.12 }), { at: 'one' });
  s.play(...[0, 4, 8].map((i, k) => LP.indicate(cm[i], { color: C.n, scale: 1.15 }).delay(k * .25)), { at: 'four' });
  s.badge('COMPUTED', 'c10');
  // ---------------------------------------------------------------- A7 base mixer
  const BM = D.basemixer; const keyOf = v => [2, 3, 5, 7, 10].filter(b => v['b' + b]).join(',');
  L4.act(s, {
    id: 'base-mixer', title: 'Base mixer', explorer: '#spectra&mb=2,3,5',
    prompt: 'Switch bases on and off: the bars show the combined index of the primes 11 \u2264 p \u2264 10\u2077, the list on the right every composite with combined index \u2264 64. <b>Starting from base 10, which one extra base puts the most primes at index 1?</b>',
    controls: [2, 3, 5, 7, 10].map(b => ({ type: 'toggle', id: 'b' + b, label: `<base>${b}</base>`, value: b === 10, names: ['off', 'on'] })),
    demo: (dm, v) => {
      const k = keyOf(v); if (!k) { dm.add(LP.text('<dim>switch on at least one base</dim>', { x: 960, y: 540, size: 66 })); return; }
      const h = BM.hist[k]; const vals = []; for (let i = 1; i <= 8; i++) vals.push(100 * h[i] / BM.total); let rest = 0; for (let i = 9; i < h.length; i++) rest += h[i]; vals.push(100 * rest / BM.total);
      const bc = LP.barChart({ x: 590, y: 470, w: 980, h: 520, max: 100, data: vals.map((x, i) => ({ label: i < 8 ? String(i + 1) : '> 8', value: x, color: i === 0 ? C.n : U.rgba(C.n, .55) })), fmt: x => x.toFixed(x < 10 ? 1 : 0) + '%', size: 42 });
      dm.add(bc); dm.play(LP.create(bc, { dur: .6 }));
      const cs = BM.comps[k]; dm.add(LP.text(`bases <base>{${k.replace(/,/g, ', ')}}</base>: index 1 for <n>${(100 * h[1] / BM.total).toFixed(2)} %</n> of the primes`, { x: 1590, y: 200, size: 51, maxWidth: 620 }));
      dm.add(LP.text(`<bad>${cs.length} composites</bad> with combined index \u2264 64:\n` + cs.slice(0, 14).map(c => `${L4.group(c[0])} <dim>(${c[1]})</dim>`).join(', ') + (cs.length > 14 ? ', \u2026' : ''), { x: 1590, y: 560, size: 42, maxWidth: 620, align: 'left' }));
    },
    choices: ['2', '3', '5', '7'], answer: i => i === 0 || i === 2,
    feedback: ['Yes, together with 5: since 10 = 2\u00b75, the sets {2, 10} and {5, 10} generate the same group as {2, 5}: 70.03 %. Adding 3 gives 69.79 %, adding 7 gives 69.77 %. All are near the rank-2 Artin constant 0.6975: what counts is the number of independent bases.', 'Close (69.79 %), but 2 or 5 give 70.03 %: with 10 = 2\u00b75 they make {2, 5}.', 'Yes, together with 2: 10 = 2\u00b75, so {5, 10} and {2, 10} are the same as {2, 5}: 70.03 %. 3 gives 69.79 %, 7 gives 69.77 %. All near the rank-2 constant 0.6975.', 'Close (69.77 %), but 2 or 5 give 70.03 %.'],
    hold: 1.5,
  });
});
