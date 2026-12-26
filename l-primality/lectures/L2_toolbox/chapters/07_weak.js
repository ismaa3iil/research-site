/* Chapter 7 - Why a known period is weak evidence (beats 7.1 - 7.9, predict 2, activity "Kamada line explorer") */
LP.chapter('07_weak', { title: 'Why a known period is weak evidence', subtitle: 'the repunit tables, and what a period proves', kicker: 'Chapter 7' }, s => {
  const { C, util: U, g } = LP; const L2 = LP.L2; const TAU = Math.PI * 2;
  const CY = (typeof NTDATA !== 'undefined' && NTDATA.cyclo10) ? NTDATA.cyclo10.entries : [];
  const cyc = k => CY.find(e => e.k === k);
  const facS = k => cyc(k).primes.map(p => p.p + (p.e > 1 ? U.sup(p.e) : '')).join(' \u00b7 ');
  for (const k of [5, 6, 7, 8, 9, 10, 11, 12, 13]) if (!cyc(k) || !cyc(k).complete || String(NT.cycloValue(k, 10)) !== cyc(k).value) throw new Error('cyclo ' + k);
  const card = LP.titleCard({ kicker: 'Question 1', title: 'Why is L not a good primality test?', subtitle: 'even when the period is known exactly' });

  /* 7.1 the question; cyclotomic factors of 10^k - 1 */
  s.play(LP.create(card, { dur: 1.4 }));
  s.say('Here is the first hard question. {@g}Suppose someone hands you the exact period. Not a guess: a guaranteed value. {@q}Does that make L a good primality test? {@rep}The cleanest place to ask is the table of repunits.');
  s.play(LP.indicate(card, { color: null, scale: 1.04 }));
  s.play(LP.fadeOut(card, { dur: .5 }), { at: 'g', offset: .3 });
  s.title('The table of repunits');
  const id = LP.tex(String.raw`\cb{10}^{k}-1=\prod_{m\mid k}\Phi_m(\cb{10})`, { x: 960, y: 300, size: 84 });
  s.play(LP.write(id, { dur: 1.3 }));
  s.at('q');
  const vals = [5, 6, 7, 8].map((k, i) => LP.text(`\u03a6${'\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089'[k]}(10) = <n>${cyc(k).value}</n>`, { x: 960, y: 480 + i * 100, size: 50, font: 'mono' }));
  s.play(LP.stagger(.35, vals.map(v => LP.create(v, { dur: .6 }))));

  /* 7.2 Kamada's table, recomputed */
  s.clear();
  s.title('A dictionary: period \u2192 primes');
  s.say('Every prime of decimal period k divides the k-th cyclotomic value at ten. {@kam}Kamada\u2019s tables list the factorizations of these numbers, for k up to beyond seventy thousand. {@known}So for every factor in the table, the period is known before anyone knows whether the factor is prime.');
  const rows = [['k', '\u03a6\u2096(10)', 'prime factors (period k)']].concat([5, 6, 7, 8, 9, 10, 11, 12, 13].map(k => [k, cyc(k).value, facS(k)]));
  const tab = LP.table({ rows, x: 960, y: 560, colW: [120, 520, 760], rowH: 68, size: 38, colColors: [C.L, C.text, C.n] });
  s.play(tab.reveal({ lag: .07 }));
  const tn = LP.text('<dim>recomputed locally, after Kamada\u2019s tables</dim>', { x: 960, y: 960 - 60, size: 32 });
  s.play(LP.fadeIn(tn), { at: 'kam', offset: -.3 });
  s.badge('COMPUTED', 'c04; LITERATURE: the tables (toolbox, k = 71401)');
  const [bar, sw] = tab.sweep([3, 7, 9], { per: .8, color: C.L });
  s.play(sw, { at: 'known', offset: -.3 });
  s.play(LP.fadeOut(bar));
  s.play(tab.highlightCol(1, C.L, { alpha: .18 }));

  /* 7.3 the bad news theorem */
  s.clear();
  s.title('The bad news is a theorem');
  s.say('The bad news is a theorem. {@if}If N divides the k-th cyclotomic value and shares no factor with ten times k, {@ev}then every divisor of N has period exactly k. {@so}So every composite divisor is a Fermat pseudoprime, a strong pseudoprime, and total Midy, all in base ten.');
  const th = LP.tex(String.raw`\cn{N}\mid \Phi_{k}(\cb{10}),\ \ \gcd(\cn{N},10k)=1\quad\Longrightarrow\quad \operatorname{ord}_{D}(\cb{10})=\cL{k}\ \ \text{for every divisor } D>1 \text{ of } \cn{N}`, { x: 960, y: 260, size: 50 });
  s.play(LP.write(th, { dur: 2.2 }));
  s.badge('PROVED', 'toolbox: primitive cyclotomic factors');
  const pr1 = LP.text('for a prime <n>p</n> | <n>N</n>:  10 is a <i>primitive</i> k-th root of unity mod <n>p</n>, so $\\operatorname{ord}_{\\cn{p}}(10)=\\cL{k}$', { x: 960, y: 450, size: 40 });
  const pr2 = LP.text('for $\\cn{p}^{e}\\mid\\cn{N}$:  the order is a multiple of <L>k</L> and divides <L>k</L>, since $\\cn{p}^{e}\\mid 10^{\\cL{k}}-1$ and $\\cn{p}\\nmid \\cL{k}$', { x: 960, y: 540, size: 40 });
  s.play(LP.fadeIn(pr1, { from: 'up' }), { at: 'ev', offset: -.2 });
  s.play(LP.fadeIn(pr2, { from: 'up' }));
  const lampsRow = ['Fermat pseudoprime', 'strong pseudoprime', 'total Midy'].map((t, i) => [LP.dot({ x: 520 + i * 450, y: 760, r: 22, color: C.L, halo: 1.3 }), LP.text(t, { x: 520 + i * 450, y: 830, size: 38 })]);
  s.play(LP.stagger(.3, lampsRow.map(l => LP.fadeIn(l, { scale: .5 }))), { at: 'so', offset: -.2 });

  /* 7.4 predict 2 */
  s.clear();
  s.title('\u03a6\u2081\u2083(10) = 1 111 111 111 111');
  s.say('Pause and predict. {@three}The cyclotomic value for k equals thirteen has three prime factors: {@f}fifty-three, seventy-nine, and two hundred sixty-five million, three hundred seventy-one thousand, six hundred fifty-three. {@m}Multiply any two of them.');
  if (facS(13) !== '53 \u00b7 79 \u00b7 265371653') throw new Error('phi13');
  const T3 = [53, 79, 265371653].map((p, i) => { const r = LP.rect({ x: 480 + i * 480, y: 400, w: 360, h: 120, r: 16, fill: U.rgba(C.n, .15), stroke: C.n, width: 3 }); const t = LP.text(`<n>${U.fmt(p)}</n>`, { x: 480 + i * 480, y: 400, size: 50, weight: 700 }); return [r, t]; });
  s.play(LP.fadeIn(T3.flat(), { lag: .15, from: 'up' }));
  s.play(LP.stagger(.5, T3.map(x => LP.indicate(x[1], { color: C.n, scale: 1.15 }))), { at: 'f' });
  const prods = [[0, 1, 4187], [0, 2, 14064697609], [1, 2, 20964360587]];
  for (const [i, j, v] of prods) if ([53, 79, 265371653][i] * [53, 79, 265371653][j] !== v) throw new Error('products');
  const pm = prods.map(([i, j, v], k) => LP.text(`<bad>${U.fmt(v)}</bad>`, { x: 480 + k * 480, y: 680, size: 46, weight: 700 }));
  const all3 = LP.text('<bad>1 111 111 111 111</bad>  <dim>(all three)</dim>', { x: 960, y: 800, size: 46, weight: 700 });
  const links = prods.map(([i, j], k) => [LP.line([480 + i * 480, 470], [480 + k * 480, 640], { color: U.rgba(C.bad, .6), width: 3 }), LP.line([480 + j * 480, 470], [480 + k * 480, 640], { color: U.rgba(C.bad, .6), width: 3 })]);
  s.play(LP.stagger(.35, prods.map((_, k) => LP.par(LP.create(links[k], { dur: .5 }), LP.fadeIn(pm[k], { from: 'up' }).delay(.3)))), { at: 'm', offset: -.3 });
  s.play(LP.fadeIn(all3, { from: 'up' }));
  s.predict({ id: 'pp2', say: 'Which tests in base ten will the product pass?', question: 'Multiply two of 53, 79, 265 371 653. Which base-10 tests does the product pass: Fermat, strong, total Midy?', choices: ['Fermat', 'Fermat + strong', 'all three', 'none'], answer: 2, think: 4,
    feedback: ['More: every divisor has period exactly 13.', 'More: the periods modulo the prime factors agree too.', 'Yes: period 13 everywhere, so it passes all three.', 'Each product has period 13, and 13 divides N \u2212 1.'] });

  /* 7.5 all of them pass everything */
  s.say('All of them pass everything. {@ex}{s:4187|Four thousand one hundred eighty-seven}, fifty-three times seventy-nine, has period thirteen {@lamps}and passes Fermat, strong and total Midy in base ten. {@scroll}I checked every composite divisor in my table, up to k equals forty: {@no}no exception, as the theorem says.');
  s.play(LP.fadeOut(links.flat(), T3.flat(), { dur: .4 }));
  const comp4 = [4187, 14064697609, 20964360587, 1111111111111];
  const lam = comp4.map((n, i) => { const y = 400 + i * 120; const t = LP.text(`<bad>${U.fmt(n)}</bad>`, { x: 470, y, size: 42, weight: 700, anchor: 'r' }); const per = LP.text(`period <L>${NT.period(n)}</L>`, { x: 560, y, size: 38, anchor: 'l' }); const ls = [0, 1, 2].map(j => LP.dot({ x: 950 + j * 300, y, r: 20, color: C.L, halo: 1.2 })); return { t, per, ls }; });
  for (const n of comp4) if (NT.period(n) !== 13 || !NT.fermatTest(n, 10) || !NT.strongTest(n, 10) || !NT.totalMidy(n, 10).holds) throw new Error('lamps ' + n);
  const heads = ['Fermat', 'strong', 'total Midy'].map((h, j) => LP.text(h, { x: 950 + j * 300, y: 300, size: 36, color: C.dim }));
  s.play(LP.fadeOut(pm, all3, { dur: .3 }), LP.fadeIn(lam.map(r => [r.t, r.per]).flat(), { lag: .1 }), LP.fadeIn(heads), { at: 'ex', offset: -.4 });
  s.play(LP.stagger(.12, lam.flatMap(r => r.ls).map(l => LP.growIn(l, { dur: .35 }))), { at: 'lamps', offset: -.3 });
  s.badge('COMPUTED', 'c04, 1 program');
  const lines = (LP.L2data && LP.L2data.c04) || [];
  const scroll = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha; g.panel(ctx, -p.w / 2, -p.h / 2, p.w, p.h, { r: 16, fill: '#0a0f1a', stroke: C.faint }); ctx.save(); ctx.beginPath(); ctx.rect(-p.w / 2 + 10, -p.h / 2 + 10, p.w - 20, p.h - 20); ctx.clip();
    const lh = 40; const y0 = -p.h / 2 + 34 - p.k * lh;
    lines.forEach((l, i) => { const y = y0 + i * lh; if (y < -p.h / 2 - 20 || y > p.h / 2 + 20) return; g.text(ctx, `k=${String(l.k).padStart(2)}  ${l.D.length > 16 ? l.D.slice(0, 7) + '\u2026' + l.D.slice(-6) : l.D} = ${l.f.length > 34 ? l.f.slice(0, 32) + '\u2026' : l.f}`, -p.w / 2 + 24, y, { size: 28, font: 'mono', anchor: 'l', color: C.text }); g.text(ctx, `L=${l.L}  <L>True True True</L>`, p.w / 2 - 24, y, { size: 28, font: 'mono', anchor: 'r' }); });
    ctx.restore(); ctx.globalAlpha = A;
  }, { x: 960, y: 640, w: 1640, h: 560, k: 0 });
  s.play(LP.fadeOut(lam.map(r => [r.t, r.per, ...r.ls]).flat(), heads, { dur: .4 }), LP.fadeIn(scroll), { at: 'scroll', offset: -.6 });
  s.play(scroll.to({ k: Math.max(0, lines.length - 12) }, { dur: 4.5, ease: 'inOut' }));
  const tot = LP.text(`<L>${lines.length} composite divisors (k \u2264 40, \u03c6(k) \u2264 24): every one passes</L>`, { x: 960, y: 300, size: 40, weight: 600 });
  s.play(LP.fadeIn(tot, { from: 'up' }), { at: 'no', offset: -.3 });

  /* 7.6 what a known period proves */
  s.clear();
  s.title('What a known period proves');
  s.say('So what does a known period prove? {@only}Only that every prime factor is one modulo k. {@sq}That proves primality when k squared exceeds N, {@cube}or, with the cube-root step, when k cubed exceeds N. {@cert}Fifty-three and seventy-nine are certified by period thirteen. {@far}Two hundred sixty-five million is far beyond reach.');
  const ru = L2.logRuler({ x: 960, y: 470, len: 1560, lo: 0, hi: 10 });
  const only = LP.text('every prime factor <n>p</n> \u2261 1 (mod <L>k</L>)', { x: 960, y: 220, size: 46 });
  s.play(LP.fadeIn(only, { from: 'up' }));
  s.play(LP.create(ru, { dur: 1 }));
  const mk = (v, lab, col, up = true, len = 64) => L2.tick(ru.p(v), lab, col, { up, len, size: 34 });
  const k13 = mk(13, '<L>k = 13</L>', C.L), k2 = mk(169, '<L>k\u00b2</L>', C.L), k3 = mk(2197, '<L>k\u00b3</L>', C.L);
  s.play(LP.create(k13[0]), LP.fadeIn(k13[1]));
  s.play(LP.create(k2[0]), LP.fadeIn(k2[1]), { at: 'sq', offset: -.3 });
  s.play(LP.create(k3[0]), LP.fadeIn(k3[1]), { at: 'cube', offset: -.3 });
  const zone = LP.rect({ x: (ru.p(1)[0] + ru.p(2197)[0]) / 2, y: 470, w: ru.p(2197)[0] - ru.p(1)[0], h: 30, r: 6, fill: U.rgba(C.L, .25), stroke: null, z: -1 });
  s.play(LP.create(zone, { dur: .6 }));
  const dots = [[53, C.L, 'certified'], [79, C.L, 'certified'], [265371653, C.dim, 'not reachable']].map(([v, c, l], i) => LP.dot({ x: ru.p(v)[0], y: 470, r: 15, color: c, halo: 1, label: `${U.fmt(v)}`, labelSize: 30, labelDir: 'down' }));
  const dl1 = LP.text('<L>53, 79: certified</L>', { x: ru.p(65)[0], y: 610, size: 34 }), dl2 = LP.text('<dim>265 371 653: not reachable</dim>', { x: ru.p(265371653)[0], y: 610, size: 34 });
  s.play(LP.growIn(dots.slice(0, 2), { lag: .2 }), LP.fadeIn(dl1).delay(.3), { at: 'cert', offset: -.3 });
  s.play(LP.growIn(dots[2]), LP.fadeIn(dl2).delay(.2), { at: 'far', offset: -.3 });
  const ru2 = L2.logRuler({ x: 960, y: 800, len: 1560, lo: 0, hi: 10 });
  s.play(LP.create(ru2, { dur: .8 }));
  const m7 = [[7, '<L>k = 7</L>'], [49, '<L>k\u00b2</L>'], [343, '<L>k\u00b3</L>']].map(([v, l]) => L2.tick(ru2.p(v), l, C.L, { len: 60, size: 32 }));
  const d239 = LP.dot({ x: ru2.p(239)[0], y: 800, r: 14, color: C.L, halo: 1, label: '239', labelSize: 30, labelDir: 'down' }), d4649 = LP.dot({ x: ru2.p(4649)[0], y: 800, r: 14, color: C.dim, label: '4649', labelSize: 30, labelDir: 'down' });
  const l7 = LP.text('<L>239: cube-root step</L>   <dim>4649: not reachable</dim>', { x: 1300, y: 930 - 20, size: 32 });
  s.play(LP.create(m7.map(x => x[0])), LP.fadeIn(m7.map(x => x[1])), LP.growIn(d239, d4649).delay(.4), LP.fadeIn(l7).delay(.6));
  s.badge('PROVED', 'rule; COMPUTED: positions');

  /* 7.7 the paper's line k = 71401 */
  s.clear();
  s.title('One line of Kamada\u2019s table: k = 71 401');
  s.say('The paper\u2019s own example is one line of Kamada\u2019s table: {@k}k equals {s:71 401|seventy-one thousand four hundred one}. {@first}The first factor, {s:856 813|eight hundred fifty-six thousand, eight hundred thirteen}, is twelve times k plus one. {@sq}k squared is larger, so the period proves it prime.');
  if (856813 - 1 !== 12 * 71401 || 71401 * 71401 !== 5098102801 || NT.order(10, 856813) !== 71401 || !NT.isPrime(856813)) throw new Error('71401');
  const ln = LP.tex(String.raw`\Phi_{\cL{71401}}(\cb{10})=\cn{856813}\cdot\cn{195152311403370773}\cdot C,\qquad \cL{71401}=11\cdot 6491`, { x: 960, y: 260, size: 52 });
  s.play(LP.write(ln, { dur: 2 }));
  const l1 = LP.tex(String.raw`\cn{856813}-1=12\cdot \cL{71401}`, { x: 960, y: 460, size: 66 });
  s.play(LP.write(l1, { dur: 1.1 }), { at: 'first', offset: -.3 });
  const l2 = LP.tex(String.raw`\cL{71401}^{2}=5\,098\,102\,801\ >\ \cn{856813}`, { x: 960, y: 610, size: 66 });
  s.play(LP.write(l2, { dur: 1.2 }), { at: 'sq', offset: -.3 });
  const p1 = L2.stamp('PRIME (Pocklington from L)', { x: 960, y: 800, color: C.L, size: 52 });
  s.play(L2.stampIn(p1));
  s.badge('COMPUTED', 'c04: orders and primality');

  /* 7.8 the cofactor */
  s.say('The second factor has eighteen digits {@cube}and is already larger than k cubed. {@C}And the cofactor C has {s:64 877|sixty-four thousand eight hundred seventy-seven} digits. {@known}Its period is known exactly. {@worth}As evidence of primality it is nearly worthless.');
  if (71401 ** 3 !== 364009638094201 || !(195152311403370773n > 364009638094201n)) throw new Error('71401 cube');
  s.play(LP.fadeOut(l1, l2, p1, { dur: .4 }));
  const l3 = LP.tex(String.raw`\cn{195152311403370773}\ >\ \cL{71401}^{3}=364\,009\,638\,094\,201`, { x: 960, y: 450, size: 62 });
  s.play(LP.write(l3, { dur: 1.4 }), { at: 'cube', offset: -.5 });
  s.play(LP.create(LP.underline(l3, { color: C.bad })));
  /* the ribbon: 64 877 digits that scroll and scroll, with a tiny tag L = 71401 */
  const rng = U.rng(71401); const ribD = Array.from({ length: 600 }, () => Math.floor(rng() * 10)).join('');
  const rib = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha; g.panel(ctx, -p.w / 2, -50, p.w, 100, { r: 14, fill: U.rgba(C.n, .1), stroke: U.rgba(C.n, .5) }); ctx.save(); ctx.beginPath(); ctx.rect(-p.w / 2 + 6, -46, p.w - 12, 92); ctx.clip();
    const cw = 30, off = (p.k * cw) % (ribD.length * cw);
    for (let i = 0; i < 58; i++) { const x = -p.w / 2 + 24 + i * cw - (off % cw); const j = (Math.floor(off / cw) + i) % ribD.length; ctx.fillStyle = U.rgba(C.n, .35 + .25 * (+ribD[j] % 3) / 2); g.rrect(ctx, x - 10, -22, 20, 44, 5); ctx.fill(); }
    ctx.restore(); ctx.globalAlpha = A;
  }, { x: 960, y: 680, w: 1700, h: 110, k: 0 });
  const ribL = LP.text('<n>C: 64 877 digits</n>  <dim>(digits not shown)</dim>', { x: 960, y: 590, size: 38 });
  const ribC = LP.counter({ x: 960, y: 810, value: 0, size: 40, color: C.dim, prefix: 'digit ', suffix: ' of 64 877' });
  const tag = LP.text('<L>L = 71401</L>', { x: 1700, y: 780, size: 30, weight: 700, bg: U.rgba(C.L, .18), pad: 8 });
  s.play(LP.fadeIn(rib), LP.fadeIn(ribL), { at: 'C', offset: -.4 });
  s.start(rib.to({ k: 400 }, { dur: 9, ease: 'linear' }), LP.fadeIn(ribC), LP.count(ribC, 64877, { dur: 9, ease: 'in' }));
  s.play(LP.fadeIn(tag, { from: 'up' }), { at: 'known', offset: -.2 });
  s.play(LP.indicate(tag, { color: C.L, scale: 1.2 }), { at: 'worth' });
  s.badge('COMPUTED', 'digits recomputed; C open (toolbox)');

  /* 7.9 short period, long period */
  s.clear();
  s.title('Short period, long period');
  s.say('Compare a long period. {@info}If L is n minus one over a small index d, the information is enormous: {@234}up to index sixty-four only two hundred thirty-four composites exist at all. {@d}Index {s:158 000|one hundred fifty-eight thousand} tells almost nothing; {@four}index four, almost everything.');
  const scale = LP.custom((ctx, p) => {
    const a = p.tilt * .2; const A = ctx.globalAlpha;
    g.line(ctx, 0, 140, 0, -120, { color: C.dim, width: 8 }); g.panel(ctx, -120, 140, 240, 24, { r: 8, fill: C.dim });
    ctx.save(); ctx.translate(0, -120); ctx.rotate(a); g.line(ctx, -420, 0, 420, 0, { color: C.text, width: 8 });
    for (const sgn of [-1, 1]) { ctx.save(); ctx.translate(sgn * 400, 0); ctx.rotate(-a); g.line(ctx, -80, 110, 0, 0, { color: C.dim, width: 3 }); g.line(ctx, 80, 110, 0, 0, { color: C.dim, width: 3 }); g.panel(ctx, -110, 110, 220, 18, { r: 9, fill: sgn < 0 ? C.d : C.L }); g.text(ctx, sgn < 0 ? '<d>d = 158 730</d>' : '<L>d \u2264 64</L>', 0, 78, { size: 34, weight: 700, alpha: U.clamp(p._draw * 2 - 1) }); ctx.restore(); }
    ctx.restore(); ctx.globalAlpha = A;
  }, { x: 960, y: 700, w: 1000, h: 380, tilt: 0 });
  const left = LP.text('<b>short period</b>\n<n>1 111 111</n>: <d>d = 158 730</d>', { x: 520, y: 300, size: 42, align: 'center' });
  const right = LP.tex(String.raw`\cL{L}=\frac{\cn{n}-1}{\cd{d}},\ \ \cd{d}\le 64\ \Rightarrow\ \cn{n}\ \text{prime, unless one of } 234\ \text{composites}`, { x: 1320, y: 280, size: 40 });
  const right2 = LP.tex(String.raw`\cd{d}=4:\ \text{only } \cn{n}=9`, { x: 1320, y: 390, size: 46 });
  const rl = LP.text('<b>long period</b>', { x: 1320, y: 190, size: 42 });
  s.play(LP.create(scale, { dur: .8 }), LP.fadeIn(left, { from: 'left' }));
  s.play(LP.fadeIn(rl), LP.write(right, { dur: 1.6 }), { at: 'info', offset: -.3 });
  s.play(LP.indicate(right, { color: null, scale: 1.05 }), { at: '234', offset: -.2 });
  s.badge('PROVED', 'toolbox P1; paper A: 234 composites, 351 incidences');
  s.play(LP.indicate(left, { color: null, scale: 1.08 }), { at: 'd', offset: -.3 });
  s.play(LP.write(right2, { dur: .8 }), scale.to({ tilt: 1 }, { dur: 1.4, ease: 'outBounce' }), { at: 'four', offset: -.3 });
  /* case file */
  s.play(LP.fadeOut(left, { dur: .3 }));
  const cf = L2.caseFile(5, { add: true });
  s.play(cf.show());
  s.play(cf.add());

  /* Activity A6: Kamada line explorer */
  s.activity({ demoHeight: 520,
    id: 'kamada-line', title: 'Kamada line explorer',
    prompt: 'Choose <L>k</L>. You see \u03a6\u2096(10), its prime factors (all of period <L>k</L>), the composite divisors with their lamps, and the log ruler with <L>k</L>, <L>k\u00b2</L>, <L>k\u00b3</L>. For which <L>k</L> \u2264 40 can every prime factor be certified from <L>k</L> alone?',
    controls: [{ type: 'slider', id: 'k', label: '<L>k</L>', min: 1, max: 40, value: 13 }],
    demo: (d, v) => {
      const e = cyc(v.k); if (!e) { d.add(LP.text('no data', { x: 960, y: 540, size: 50 })); return; }
      const ps = e.primes.filter(p => p.primitive).map(p => BigInt(p.p));
      d.add(LP.text(`\u03a6(${v.k}) at 10 = <n>${NT.short(e.value, 14)}</n>`, { x: 960, y: 110, size: 44, font: 'mono' }));
      d.add(LP.text(`primitive prime factors (period <L>${v.k}</L>): <n>${ps.map(String).join(' \u00b7 ') || '(none)'}</n>`, { x: 960, y: 190, size: 38, maxWidth: 1800 }));
      const lo = 0, hi = Math.max(8, Math.ceil(Math.max(...ps.map(p => NT.log10(p)), 3 * Math.log10(Math.max(2, v.k))) + .5));
      const ru3 = L2.logRuler({ x: 960, y: 520, len: 1640, lo, hi, every: hi > 14 ? 2 : 1 }); d.add(ru3);
      const k = v.k; [[k, 'k'], [k * k, 'k\u00b2'], [k ** 3, 'k\u00b3']].forEach(([x, l]) => { if (x >= 1) { const [a, b] = L2.tick(ru3.p(x), `<L>${l}</L>`, C.L, { len: 54, size: 32 }); d.add(a, b); } });
      ps.forEach((p, i) => { const lg = NT.log10(p); const ok = lg < 3 * Math.log10(k); const x = 960 - 820 + (lg - lo) / (hi - lo) * 1640; d.add(LP.dot({ x, y: 520, r: 13, color: ok ? C.L : C.dim, label: NT.short(p, 6), labelSize: 28, labelDir: i % 2 ? 'down' : 'up' })); });
      const comps = (LP.L2data && LP.L2data.c04 || []).filter(x => x.k === v.k);
      comps.slice(0, 6).forEach((c, i) => d.add(LP.text(`<bad>${NT.short(c.D, 8)}</bad> = ${c.f.length > 30 ? c.f.slice(0, 28) + '\u2026' : c.f}   <L>\u25cf \u25cf \u25cf</L>  <d>d = ${NT.short(c.d, 6)}</d>`, { x: 960, y: 700 + i * 52, size: 30 })));
      if (!comps.length) d.add(LP.text(ps.length > 1 ? 'composite divisors: not in the c04 list (\u03c6(k) > 24)' : 'no composite divisor: \u03a6 has one primitive prime factor', { x: 960, y: 720, size: 32, color: C.dim }));
    },
    readout: v => { const e = cyc(v.k); if (!e) return ''; const ps = e.primes.filter(p => p.primitive).map(p => BigInt(p.p)); const k = BigInt(v.k); const all = ps.every(p => k * k * k > p); return all ? `<L>every primitive prime factor lies below k\u00b3 = ${k ** 3n}: all certified from k alone (Pocklington or the cube-root step)</L>` : `<bad>some factor lies beyond k\u00b3 = ${k ** 3n}: the period alone cannot certify it</bad>`; },
    reveal: 'Exactly k = ' + (() => { const o = []; for (let k = 1; k <= 40; k++) { const e = cyc(k); if (e && e.primes.filter(p => p.primitive).every(p => BigInt(k) ** 3n > BigInt(p.p))) o.push(k); } return o.join(', '); })() + ': every primitive prime factor of \u03a6\u2096(10) lies below k\u00b3, so the period certifies everything, with the cube-root step when the factor is between k\u00b2 and k\u00b3. <dim>Explorer: explorer/index.html#cyclo</dim>',
  });
});
