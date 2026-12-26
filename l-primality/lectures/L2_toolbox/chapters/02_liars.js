/* Chapter 2 - The liars (beats 2.1 - 2.12, predict 1, activity "Liar clock") */
LP.chapter('02_liars', { title: 'The liars', subtitle: 'composites that pass Fermat\u2019s test', kicker: 'Chapter 2' }, s => {
  const { C, util: U, g } = LP; const L2 = LP.L2; const TAU = Math.PI * 2;
  const fac = n => NT.factor(n).map(([p, e]) => e > 1 ? p + U.sup(e) : String(p)).join('\u00b7');
  s.card({ hold: .3 });

  /* 2.1 the test machine */
  s.title('The Fermat test');
  const M = L2.machine({ x: 860, y: 430, w: 660, h: 320, b: 2 });
  s.say('Fermat\u2019s theorem gives an obvious test. {@pick}Pick a base b and compute b to the power n minus one, modulo n. {@no}If the answer is not one, n is certainly composite. {@yes}If it is one, n passes. {@trouble}The trouble is that some composites pass.');
  s.play(LP.create(M.body, { dur: .8 }), LP.fadeIn(M.title, M.slot, M.dial, M.dialTxt, M.lamp, M.lampTxt, { lag: .08 }), LP.write(M.face, { dur: 1.2 }).delay(.4));
  const t15 = LP.text('<n>15</n>', { x: M.inPt[0], y: M.inPt[1], size: 64, weight: 700 });
  s.play(L2.feed(M, t15, 4, false, { verdict: 'COMPOSITE' }), { at: 'no', offset: -.6 });
  const note15 = LP.tex(String.raw`\cb{2}^{14}\bmod \cn{15} = 4`, { x: 860, y: 750, size: 60 });
  s.play(LP.write(note15));
  const t13 = LP.text('<n>13</n>', { x: M.inPt[0], y: M.inPt[1], size: 64, weight: 700 });
  s.play(LP.fadeOut(note15, { dur: .3 }), L2.feed(M, t13, 1, true, { verdict: 'pass' }), { at: 'yes', offset: -.5 });
  const note13 = LP.tex(String.raw`\cb{2}^{12}\bmod \cn{13} = 1`, { x: 860, y: 750, size: 60 });
  s.play(LP.write(note13));
  s.play(LP.wiggle(M.lamp, { amp: .1 }), { at: 'trouble' });

  /* 2.2 the conveyor of liars */
  s.say('In base ten, the smallest liars are {@l}nine, thirty-three, ninety-one, ninety-nine, two hundred fifty-nine, four hundred fifty-one, four hundred eighty-one. {@two}In base two the first is three hundred forty-one, eleven times thirty-one. {@each}Each one passes Fermat\u2019s test without being prime.');
  const parts = [M.body, M.title, M.face, M.slot, M.dial, M.dialTxt, M.lamp, M.lampTxt, M.verdict];
  s.play(LP.fadeOut(note13), LP.to(parts, { y: m => m.props.y - 150 }, { dur: .8 }), LP.retext(M.verdict, '', { dur: .3 }));
  s.play(LP.retext(M.dialTxt, '<base>b = 10</base>', { dur: .4 }), LP.to(M.lamp, { fill: '#0f1830', stroke: C.dim }, { dur: .3 }), LP.retext(M.lampTxt, '', { dur: .3 }));
  const ten = [9, 33, 91, 99, 259, 451, 481, 561, 657, 703], two = [341, 561, 645, 1105, 1387, 1729];
  for (const n of ten) if (!NT.fermatTest(n, 10) || NT.isPrime(n)) throw new Error('not a base-10 liar: ' + n);
  for (const n of two) if (!NT.fermatTest(n, 2) || NT.isPrime(n)) throw new Error('not a base-2 liar: ' + n);
  const card = (n, x, y) => { const r = LP.rect({ x, y, w: 160, h: 132, r: 14, fill: C.panel, stroke: U.rgba(C.bad, .7), width: 2.5 }); const a = LP.text(`<n>${n}</n>`, { x, y: y - 26, size: 44, weight: 700 }); const b = LP.text(`<bad>${fac(n)}</bad>`, { x, y: y + 34, size: 30, weight: 600 }); return [r, a, b]; };
  const row1 = ten.map((n, i) => card(n, 150 + i * 180, 712)), row2 = two.map((n, i) => card(n, 150 + i * 180, 902));
  const lab1 = LP.text('<base>base 10</base>', { x: 72, y: 624, size: 32, anchor: 'l', weight: 600 });
  const lab2 = LP.text('<base>base 2</base>', { x: 72, y: 814, size: 32, anchor: 'l', weight: 600 });
  const pass = (i, row, n) => { const tk = LP.text(`<n>${n}</n>`, { x: M.inPt[0] + 40, y: M.inPt[1] - 150 * 1, size: 50, weight: 700 }); tk.set({ x: 330, y: 290 }); return LP.seq(LP.fadeIn(tk, { from: 'left', dur: .25 }), LP.par(LP.to(tk, { x: 540, opacity: 0 }, { dur: .3, ease: 'in' }), LP.to(M.lamp, { fill: U.rgba(C.L, .35), stroke: C.L }, { dur: .15 }).delay(.25)), LP.par(LP.fadeIn(row[0], row[1], { dur: .3, from: 'up' }), LP.create(row[2], { dur: .3 }), LP.to(M.lamp, { fill: '#0f1830', stroke: C.dim }, { dur: .2 }).delay(.25))); };
  s.at('l');
  s.play(LP.fadeIn(lab1), LP.stagger(.62, ten.map((n, i) => pass(i, row1[i], n))));
  s.badge('COMPUTED', 'check c01');
  s.play(LP.retext(M.dialTxt, '<base>b = 2</base>', { dur: .4 }), LP.indicate(M.dial, { color: C.base }), { at: 'two', offset: -.4 });
  s.play(LP.fadeIn(lab2), LP.stagger(.5, two.map((n, i) => pass(i, row2[i], n))));
  s.play(LP.indicate(row2[0].slice(1), { color: C.bad, scale: 1.15 }), { at: 'each' });

  /* 2.3 the language of periods */
  s.clear();
  s.title('Pseudoprimes, in the language of periods');
  s.say('In the language of periods, b to the n minus one is one {@eq}exactly when the period divides n minus one. A composite with that property is {@psp}a Fermat pseudoprime to base b. {@ex}Ninety-one has decimal period six, and six divides ninety.');
  const eq = LP.tex(String.raw`\cb{b}^{\,\cn{n}-1}\equiv 1 \pmod{\cn n}\quad\iff\quad \cL{L_{b}(n)}\ \mid\ \cn{n}-1`, { x: 960, y: 330, size: 78 });
  s.play(LP.write(eq, { dur: 1.4 }));
  s.badge('PROVED', 'toolbox T4');
  const pspl = LP.text('<bad>Fermat pseudoprime to base b</bad>: composite, and <L>L</L> divides <n>n</n> \u2212 1', { x: 960, y: 470, size: 44 });
  s.play(LP.fadeIn(pspl, { from: 'up' }), { at: 'psp' });
  const ex1 = LP.tex(String.raw`\frac{1}{\cn{91}} = 0.\overline{\cL{010989}}`, { x: 640, y: 690, size: 84 });
  const ex2 = LP.tex(String.raw`\cL{L}=6,\qquad 90 = \pt{d}{\cd{15}}\cdot \cL{6}`, { x: 1340, y: 690, size: 84 });
  s.play(LP.write(ex1, { dur: 1 }), { at: 'ex', offset: -.3 });
  s.play(LP.write(ex2, { dur: 1 }));
  const dl = LP.brace(ex2.part('d'), { label: '<d>index 15</d>', labelSize: 40, color: C.d });
  s.play(LP.create(dl), LP.indicate(ex2.part('d'), { color: C.d }));

  /* 2.4 all bases at once (predict 1) */
  s.clear();
  s.title('All 72 bases of 91 at once');
  const liars91 = NT.fermatLiars(91); if (liars91.length !== 36) throw new Error('liars of 91');
  const rank = new Map(liars91.map((b, i) => [b, i]));
  const isU = i => U.gcd(i, 91) === 1;
  const ord = i => isU(i) ? NT.order(i, 91) : 0;
  const perCol = { 1: C.text, 2: C.base, 3: C.lam, 6: C.L };
  /* one custom view for 2.4-2.7: ring of 91 residues that can morph into the 6 x 12 CRT grid of the units */
  const RX = 960, RY = 560, RR = 330;
  const GX = 960, GY = 520, CW = 78, CH = 70;
  const view = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha; const u = LP.ease.smooth(p.u);
    if (p.u < 1) { ctx.globalAlpha = A * (1 - u) * .6; ctx.beginPath(); ctx.arc(RX - 960, RY - 540, RR, 0, TAU); ctx.strokeStyle = C.faint; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = A; }
    if (p.u > 0) { // grid frame and axes
      ctx.globalAlpha = A * u; const x0 = GX - 960 - 6 * CW, y0 = GY - 540 - 3 * CH;
      for (let j = 0; j < 12; j++) { const hl = p.colHl * (NT.modpow(j + 1, 6, 13) === 1 ? 1 : 0); g.text(ctx, String(j + 1), x0 + (j + .5) * CW, y0 - 34, { size: 28, color: U.mix(C.dim, C.bad, hl), weight: hl ? 700 : 400 }); }
      for (let i = 0; i < 6; i++) g.text(ctx, String(i + 1), x0 - 30, y0 + (i + .5) * CH, { size: 28, color: U.mix(C.dim, C.bad, p.rowHl), weight: p.rowHl > .5 ? 700 : 400 });
      g.text(ctx, '<n>b mod 13</n> \u2192', x0 + 6 * CW, y0 - 80, { size: 30 }); g.text(ctx, '<n>b mod 7</n>', x0 - 30, y0 + 6 * CH + 40, { size: 30 });
      ctx.globalAlpha = A;
    }
    for (let b = 0; b < 91; b++) {
      const unit = isU(b); const a = -Math.PI / 2 + TAU * b / 91;
      let x = RX - 960 + RR * Math.cos(a), y = RY - 540 + RR * Math.sin(a);
      if (unit && p.u > 0) { const i = b % 7 - 1, j = b % 13 - 1; const gx = GX - 960 - 6 * CW + (j + .5) * CW, gy = GY - 540 - 3 * CH + (i + .5) * CH; const w = U.clamp((u - (b / 91) * .25) / .75); const e = LP.ease.smooth(w); x = x + (gx - x) * e; y = y + (gy - y) * e; }
      if (!unit && p.u > 0) { ctx.globalAlpha = A * (1 - u); }
      const r0 = 10 + 6 * u * (unit ? 1 : 0);
      let c = unit ? U.mix(C.dim, C.phi, p.units) : '#3A465E';
      const li = rank.has(b) ? rank.get(b) : -1;
      if (li >= 0 && p.lit > li) { const v = U.clamp(p.lit - li); c = U.mix(c, C.bad, v); if (p.per > 0) c = U.mix(c, perCol[ord(b)], p.per); }
      let sc = 1; if (b === p.pa || b === p.pb) sc = 1 + .4 * p.pulseAB; if (b === p.pc) sc = 1 + .7 * p.pulseC;
      const halo = li >= 0 && p.lit > li ? .3 : 0;
      g.dot(ctx, x, y, r0 * sc, c, halo); ctx.globalAlpha = A;
      if (p.labels && unit && p.u < .02 && (b === 1 || b === 3 || b === 4 || b === 9 || b === 10 || b === 12 || b === 90)) g.text(ctx, String(b), RX - 960 + (RR + 40) * Math.cos(a), RY - 540 + (RR + 36) * Math.sin(a), { size: 30, color: C.dim });
    }
    // chords
    const chord = (b1, b2, w) => { if (w <= 0) return; const a1 = -Math.PI / 2 + TAU * b1 / 91, a2 = -Math.PI / 2 + TAU * b2 / 91; const P1 = [RX - 960 + RR * Math.cos(a1), RY - 540 + RR * Math.sin(a1)], P2 = [RX - 960 + RR * Math.cos(a2), RY - 540 + RR * Math.sin(a2)]; g.curve(ctx, P1, [(P1[0] + P2[0]) * .25, (P1[1] + P2[1]) * .25], P2, w, { color: C.base, width: 4, head: 16 }); };
    chord(3, 12, p.ch1); chord(4, 12, p.ch1); chord(10, 90, p.ch2); chord(9, 90, p.ch2);
  }, { x: 960, y: 540, w: 1500, h: 900, u: 0, units: 0, lit: 0, per: 0, pa: -1, pb: -1, pc: -1, pulseAB: 0, pulseC: 0, ch1: 0, ch2: 0, colHl: 0, rowHl: 0, labels: 0 });
  ['<n>b mod 13</n> \u2192', '<n>b mod 7</n>'].forEach(t => LP.layoutText(t, { size: 30 }));
  s.say('Now let us look at all the bases at once. {@u}Ninety-one has seventy-two units.');
  s.play(LP.create(view, { dur: 1.4 }));
  s.play(view.to({ units: 1 }, { dur: 1.2 }), { at: 'u', offset: -.3 });
  const uc = LP.text('<phi>72 units</phi>   <dim>19 multiples of 7 or 13</dim>', { x: 960, y: 980, size: 36 });
  s.play(LP.fadeIn(uc));
  s.predict({ id: 'pp1', say: 'Before I show you, pause and predict: how many of these seventy-two bases are liars for ninety-one?', question: 'How many of the 72 units <base>b</base> satisfy $\\cb{b}^{90}\\equiv 1 \\pmod{91}$?', choices: ['2', '6', '36', '72'], answer: 2, think: 4,
    feedback: ['Too few: 1 and 90 are liars, and there are many more.', 'More than that.', 'Yes: exactly half of the units.', 'Not all: 91 is not a Carmichael number.'] });

  /* 2.5 the liars light up */
  s.say('Exactly half: thirty-six. {@watch}Watch them light up. They are not scattered at random. {@closed}They form a sub-pattern closed under multiplication: multiply two liars and you get a liar. {@grp}The liars form a group.');
  const cnt = LP.counter({ x: 960, y: 560, value: 0, size: 120, color: C.bad });
  const cntl = LP.text('<bad>liars</bad> <dim>of 72</dim>', { x: 960, y: 650, size: 40 });
  s.play(LP.fadeOut(uc, { dur: .3 }), LP.fadeIn(cnt, cntl));
  s.at('watch', -.3);
  s.play(view.to({ lit: 36 }, { dur: 36 * .08, ease: 'linear' }), LP.count(cnt, 36, { dur: 36 * .08, ease: 'linear' }));
  s.badge('COMPUTED', 'c01');
  s.play(view.to({ pa: 3, pb: 4, pc: 12 }, { dur: .01 }), view.to({ pulseAB: 1 }, { dur: .4 }), { at: 'closed' });
  s.play(view.to({ ch1: 1 }, { dur: .9 }));
  const m1 = LP.tex(String.raw`\cbad{3}\cdot\cbad{4}=\cbad{12}`, { x: 1590, y: 300, size: 60 });
  s.play(view.to({ pulseC: 1 }, { dur: .35 }), LP.write(m1, { dur: .6 }));
  s.play(view.to({ pulseC: 0, pulseAB: 0 }, { dur: .35 }));
  s.play(view.to({ pa: 10, pb: 9, pc: 90 }, { dur: .01 }), view.to({ pulseAB: 1, ch2: 1 }, { dur: .9 }));
  const m2 = LP.tex(String.raw`\cbad{10}\cdot\cbad{9}=\cbad{90}`, { x: 1590, y: 400, size: 60 });
  s.play(view.to({ pulseC: 1 }, { dur: .35 }), LP.write(m2, { dur: .6 }));
  s.play(view.to({ pulseC: 0, pulseAB: 0 }, { dur: .35 }), LP.indicate([m1, m2], { color: C.bad, scale: 1.08 }), { at: 'grp' });

  /* 2.6 why 36: CRT grid */
  s.say('Why thirty-six? By the Chinese remainder theorem, {@pair}a base is a pair of residues, modulo seven and modulo thirteen. {@each}Modulo each prime p, the bases that pass form a cyclic group, {@gcd}whose size is the greatest common divisor of ninety and p minus one: the gcd.');
  s.play(LP.fadeOut(cnt, cntl, m1, m2, { dur: .4 }), view.to({ ch1: 0, ch2: 0, labels: 0 }, { dur: .4 }));
  s.title('Why 36: the Chinese remainder theorem');
  s.play(view.to({ u: 1 }, { dur: 2.2 }), { at: 'pair', offset: -.4 });
  const fr = LP.tex(String.raw`\gcd(90,\,\cn{7}-1)=6`, { x: 240, y: 430, size: 42 });
  const fc = LP.tex(String.raw`\gcd(90,\,\cn{13}-1)=6`, { x: 960, y: 190, size: 46 });
  s.play(view.to({ rowHl: 1 }, { dur: .6 }), LP.write(fr, { dur: .8 }), { at: 'each' });
  s.play(view.to({ colHl: 1 }, { dur: .6 }), LP.write(fc, { dur: .8 }), { at: 'gcd' });
  const F1 = LP.tex(String.raw`\#\{\text{liars}\}=\prod_{\cn{p}\mid \cn{n}}\gcd(\cn{n}-1,\,\cn{p}-1)\pt{b}{\;=\;\gcd(90,6)\cdot\gcd(90,12)=6\cdot 6=\cbad{36}}`, { x: 960, y: 880, size: 52 });
  const F2 = F1.part('b'); F2.set({ opacity: 0 });
  s.play(LP.write(F1, { dur: 1.2 }));
  s.play(LP.to(F2, { opacity: 1 }, { dur: .8 }), LP.indicate(F2, { color: C.bad, scale: 1.04 }).delay(.6));
  s.badge('PROVED', 'formula; COMPUTED: brute force agrees');

  /* 2.7 the longest period among the liars */
  s.say('And the longest period among the liars? {@div}It divides both n minus one and lambda of n, {@occ}and in this group every divisor of their gcd actually occurs. {@six}For ninety-one, the gcd of ninety and twelve is six: the longest admissible period.');
  s.play(LP.fadeOut(F1, fr, fc, { dur: .4 }), view.to({ rowHl: 0, colHl: 0 }, { dur: .4 }));
  s.title('The longest admissible period');
  s.play(view.to({ per: 1 }, { dur: 1.2 }), { at: 'div', offset: -.3 });
  const leg = LP.text('periods among the liars:   1 <dim>\u25cf</dim>   <base>2 \u25cf</base>   <lam>3 \u25cf</lam>   <L>6 \u25cf</L>', { x: 960, y: 850, size: 40 });
  s.play(LP.fadeIn(leg, { from: 'up' }), { at: 'occ' });
  const FL = LP.tex(String.raw`\cL{L}_{\max}(\cn{n})=\gcd(\cn{n}-1,\,\lam(\cn{n}))`, { x: 960, y: 200, size: 66 });
  const FL2 = LP.tex(String.raw`\cL{L}_{\max}(91)=\gcd(90,12)=\cL{6}`, { x: 960, y: 935, size: 58 });
  s.play(LP.write(FL, { dur: 1.1 }), { at: 'six', offset: -.8 });
  s.play(LP.write(FL2, { dur: 1 }));
  s.badge('PROVED', 'toolbox: orders dividing the exponent');

  /* 2.8 base n - 1 always lies */
  s.clear();
  s.title('Every odd composite lies somewhere');
  s.say('Now a surprising consequence. For any odd composite n, {@base}the base n minus one, which is minus one, always passes: {@even}minus one to an even power is one. {@every}So every odd composite is a pseudoprime in some number system. {@only}Only its best period varies.');
  const fm1 = LP.tex(String.raw`(\cb{\cn{n}-1})^{\cn{n}-1}\equiv(\cb{-1})^{\text{even}}\equiv 1`, { x: 960, y: 300, size: 82 });
  s.play(LP.write(fm1, { dur: 1.4 }));
  const c15 = LP.clock({ n: 15, R: 190, x: 330, y: 620, labels: 'in', dotR: 26, size: 26 });
  const m1l = LP.text('<base>\u22121</base>', { x: c15.pt(14, 250)[0] - 10, y: c15.pt(14, 250)[1] - 6, size: 40, weight: 700 });
  s.play(LP.create(c15, { dur: .8 }), { at: 'base' });
  s.play(LP.to(c15.dot(14), { fill: C.base, stroke: C.base }, { dur: .4 }), LP.fadeIn(m1l));
  s.play(c15.walk([1, 14, 1], { per: .8, color: C.base }), LP.indicate(fm1, { color: null, scale: 1.05 }), { at: 'even' });
  const comps = [9, 15, 21, 25, 27, 33];
  const ct = comps.map((n, i) => LP.text(`<n>${n}</n>`, { x: 780 + (i % 3) * 400, y: 500 + Math.floor(i / 3) * 200, size: 76, weight: 700 }));
  const tags = comps.map((n, i) => LP.text(`<bad>liar in base ${n - 1}</bad>`, { x: 780 + (i % 3) * 400, y: 585 + Math.floor(i / 3) * 200, size: 32, weight: 600, bg: U.rgba(C.bad, .14), pad: 10, maxWidth: 250 }));
  for (const n of comps) if (!NT.fermatTest(n, n - 1)) throw new Error('n-1 not a liar');
  s.play(LP.fadeIn(ct, { lag: .1, from: 'up' }), { at: 'every', offset: -.8 });
  s.play(LP.fadeIn(tags, { lag: .12, from: 'up' }));
  if (!NT.fermatTest(15, 4) || !NT.fermatTest(21, 8) || !NT.fermatTest(25, 7)) throw new Error('nontrivial liars');
  const sub = LP.para('non-trivial liars: <n>15</n> in base <base>4</base>, <n>21</n> in base <base>8</base>, <n>25</n> in base <base>7</base>;  only the powers of 3 (<n>9, 27, 81, 243</n> below 400) have no liars except 1 and <n>n</n> \u2212 1', { x: 1180, y: 900, size: 34, maxWidth: 1180, align: 'center' });
  s.play(LP.write(sub, { dur: 1.6 }), { at: 'only', offset: -.5 });
  s.badge('COMPUTED', 'c01');

  /* 2.9 the least index d_lambda */
  s.clear();
  s.title('Each odd composite gets one place');
  s.say('So each odd composite has a least index: {@f}n minus one, divided by its longest admissible period. We call it d lambda of n. {@fly}Ninety-one sits at fifteen, fifteen and five hundred sixty-one at seven, nine at four. {@one}Each odd composite gets exactly one position.');
  const fdl = LP.tex(String.raw`\cd{d}_{\lam}(\cn{n})=\dfrac{\cn{n}-1}{\gcd(\cn{n}-1,\,\lam(\cn{n}))}`, { x: 1390, y: 300, size: 62 });
  s.play(LP.write(fdl, { dur: 1.3 }));
  const NLX = 760, NLY0 = 190, NLDY = 47; const yOf = d => NLY0 + (d - 1) * NLDY;
  const axis = LP.line([NLX, yOf(1) - 20], [NLX, yOf(16) + 20], { color: C.dim, width: 4 });
  const ticks = U.range(1, 17).map(d => LP.text(`<d>${d}</d>`, { x: NLX - 34, y: yOf(d), size: 32, anchor: 'r' }));
  const tk = U.range(1, 17).map(d => LP.line([NLX - 12, yOf(d)], [NLX + 12, yOf(d)], { color: C.d, width: 3 }));
  s.play(LP.create(axis, { dur: .6 }), LP.fadeIn(ticks, { lag: .03 }), LP.create(tk, { lag: .03, dur: .3 }));
  const place = [[9, 4], [25, 6], [15, 7], [561, 7], [49, 8], [21, 10], [45, 11], [27, 13], [91, 15], [33, 16]];
  for (const [n, d] of place) if (NT.dLambda(n) !== d) throw new Error('d_lambda ' + n);
  const used = {}; const toks = place.map(([n, d], i) => { const k = used[d] = (used[d] || 0) + 1; const t = LP.text(`<n>${n}</n>`, { x: 1100 + (i % 5) * 150, y: 640 + Math.floor(i / 5) * 90, size: 44, weight: 700 }); t.target = [NLX + 50 + (k - 1) * 100, yOf(d)]; return t; });
  s.play(LP.fadeIn(toks, { lag: .06 }), { at: 'fly', offset: -1.2 });
  s.play(LP.stagger(.28, toks.map(t => LP.to(t, { x: t.target[0] + 24, y: t.target[1], size: 36 }, { dur: .7 }))));
  const empty = [1, 2, 3].map(d => LP.rect({ x: NLX + 130, y: yOf(d), w: 220, h: 36, r: 8, fill: U.rgba(C.d, .12), stroke: U.rgba(C.d, .4), width: 2 }));
  s.play(LP.fadeIn(empty, { lag: .1 }), { at: 'one' });
  s.badge('PROVED', 'toolbox: the spectrum partitions the odd composites');
  const cf = L2.caseFile(1, { add: true, x: 262 });
  s.play(cf.show());
  s.play(cf.add());

  /* 2.10 empty rows */
  s.say('Notice that rows one, two and three stay empty: {@z}no odd composite has index below four. {@l3}Lecture three sorts all odd numbers on this ladder of indices. {@next}But first, the most notorious liars of all.');
  s.play(cf.hide());
  const capE = LP.tex(String.raw`E(1)=E(2)=E(3)=\varnothing`, { x: 1330, y: 560, size: 64 });
  const capP = LP.text('<dim>(paper A)</dim>', { x: 1330, y: 640, size: 32 });
  s.start(LP.to(fdl, { opacity: 0 }, { dur: .5 }));
  s.zoomTo(LP.toBox({ l: NLX - 90, r: NLX + 600, t: yOf(1) - 50, b: yOf(5) + 50 }), { pad: 1.15, max: 2.4, dur: 1.2, start: true });
  s.play(LP.to(empty, { fill: U.rgba(C.d, .3) }, { dur: .5 }), { at: 'z', offset: -.8 });
  s.play(LP.indicate(empty, { color: C.d, scale: 1.05 }));
  s.start(LP.to(fdl, { opacity: 1 }, { dur: .6 }).delay(.4));
  s.resetCamera({ dur: 1 });
  s.play(LP.write(capE, { dur: 1 }), LP.fadeIn(capP));
  s.badge('PROVED', 'paper A');
  const ar = LP.arrow([1100, 760], [1500, 760], { color: C.d, width: 5 });
  const arl = LP.text('<d>Lecture 3: the index spectrum</d>', { x: 1300, y: 820, size: 36, weight: 600 });
  s.play(LP.create(ar), LP.fadeIn(arl), { at: 'l3' });
  s.play(LP.indicate(toks[0], { color: C.n, scale: 1.4 }), { at: 'next' });

  /* 2.11 Carmichael numbers */
  s.clear();
  s.title('Carmichael numbers');
  s.say('Five hundred sixty-one is three times eleven times seventeen. {@not}Here, the liars are not half the units. {@all}They are all of them, all three hundred twenty. {@name}Numbers like this are called Carmichael numbers: they pass Fermat\u2019s test in every base coprime to them.');
  const isU561 = i => U.gcd(i, 561) === 1;
  if (NT.fermatLiarCount(561) !== 320 || NT.phi(561) !== 320) throw new Error('561');
  const r561 = L2.ring({ n: 561, R: 360, r: 4.2, x: 640, y: 560, wave: 0, units: 0, fill: (i, p) => { if (!isU561(i)) return '#2c3750'; const a = i / 561; const c = U.mix(C.dim, C.phi, p.units); return a < p.wave ? C.bad : c; } });
  const t561 = LP.tex(String.raw`\cn{561}=3\cdot 11\cdot 17`, { x: 640, y: 560, size: 66 });
  s.play(LP.create(r561, { dur: 1.6 }), LP.write(t561, { dur: 1 }));
  s.play(r561.to({ units: 1 }, { dur: .8 }), { at: 'not', offset: -.4 });
  const c561 = LP.counter({ x: 1440, y: 360, value: 0, size: 110, color: C.bad, suffix: ' of 320' });
  s.at('all', -.4);
  s.play(r561.to({ wave: 1.01 }, { dur: 2.4, ease: 'inOut' }), LP.fadeIn(c561), LP.count(c561, 320, { dur: 2.4 }));
  s.badge('COMPUTED', 'c01');
  const cl = [561, 1105, 1729, 2465, 2821, 6601, 8911, 10585, 15841];
  for (const n of cl) if (!NT.isCarmichael(n)) throw new Error('carmichael');
  const clt = LP.para('<b>Carmichael numbers below 20 000</b>\n<n>' + cl.map(n => U.fmt(n)).join(',  ') + '</n>', { x: 1440, y: 640, size: 36, maxWidth: 760, align: 'center' });
  s.play(LP.write(clt, { dur: 1.6 }), { at: 'name' });

  /* 2.12 Korselt */
  s.say('Korselt\u2019s criterion explains why: {@sq}n is squarefree, and p minus one divides n minus one for every prime factor p. {@k561}For five hundred sixty-one, two, ten and sixteen all divide five hundred sixty. {@lam}So lambda divides n minus one, and every base passes.');
  s.play(LP.fadeOut(r561, t561, c561, clt, { dur: .5 }));
  s.title('Korselt\u2019s criterion');
  const ks = LP.text('<n>n</n> squarefree, and <n>p</n> \u2212 1 divides <n>n</n> \u2212 1 for every prime <n>p</n> | <n>n</n>', { x: 960, y: 230, size: 46 });
  s.play(LP.fadeIn(ks, { from: 'up' }));
  s.badge('PROVED', 'Korselt');
  const k1 = LP.tex(String.raw`\cn{561}-1=560=\pt{a}{\cbad{2}}\cdot 280=\pt{b}{\cbad{10}}\cdot 56=\pt{c}{\cbad{16}}\cdot 35`, { x: 960, y: 420, size: 70 });
  s.play(LP.write(k1, { dur: 1.6 }), { at: 'k561', offset: -.4 });
  const pf = [3, 11, 17].map((p, i) => LP.text(`<n>${p}</n> <dim>(${p} \u2212 1 = ${p - 1})</dim>`, { x: 560 + i * 400, y: 620, size: 40, weight: 600 }));
  s.play(LP.fadeIn(pf, { lag: .15, from: 'down' }));
  const arr = ['a', 'b', 'c'].map((k, i) => LP.arrow(pf[i], k1.part(k), { color: C.bad, width: 3.5, gap: 12 }));
  s.play(LP.create(arr, { lag: .15, dur: .5 }));
  const k2 = LP.tex(String.raw`\lam(561)=\operatorname{lcm}(2,10,16)=80\ \mid\ 560,\qquad \cd{d}_{\lam}(561)=560/80=\cd{7}`, { x: 960, y: 800, size: 62 });
  s.play(LP.write(k2, { dur: 1.6 }), { at: 'lam', offset: -.3 });
  const lit = LP.text('<dim>infinitely many: Alford, Granville, Pomerance 1994</dim>', { x: 960, y: 930, size: 32 });
  s.play(LP.fadeIn(lit));
  s.badge('LITERATURE', 'infinitely many: Alford, Granville, Pomerance');

  /* Activity A1: liar clock */
  s.activity({ demoHeight: 430,
    id: 'liar-clock', title: 'Liar clock',
    prompt: 'Pick an odd composite <n>n</n> and a base <base>b</base>. Violet dots are the units, red dots the Fermat liars, the ringed dot is your base. Find an <n>n</n> whose only liars are 1 and <n>n</n> \u2212 1.',
    controls: [
      { type: 'slider', id: 'n', label: 'odd <n>n</n>', min: 9, max: 561, step: 2, value: 91 },
      { type: 'number', id: 'b', label: 'base <base>b</base>', min: 1, max: 560, value: 10 },
      { type: 'buttons', id: 'pre', label: 'presets', options: ['slider', '15', '91', '341', '561', '243'], value: 'slider' },
    ],
    demo: (d, v) => {
      const n = v.pre === 'slider' ? v.n : Number(v.pre); const b = Math.min(v.b, n - 1);
      const comp = !NT.isPrime(n);
      const liar = new Set(comp ? NT.fermatLiars(n) : []);
      const R = 400, r = Math.max(2.5, Math.min(14, R * Math.PI / n * .7));
      const ring = L2.ring({ n, R, r, x: 960, y: 540, lit: 0, fill: (i, p) => { if (U.gcd(i, n) !== 1) return '#2c3750'; const c = liar.has(i) ? C.bad : C.phi; return U.mix('#2c3750', c, U.clamp(p.lit * 1.5 - i / n * .5)); } });
      d.add(ring); d.play(ring.to({ lit: 1 }, { dur: 1.2 }));
      if (U.gcd(b, n) === 1) { const [x, y] = ring.pt(b); const m = LP.circle({ x, y, r: r + 12, stroke: C.base, width: 5 }); d.play(LP.create(m, { dur: .4 })); }
      const t = LP.text(comp ? `<n>${n}</n>` : `<n>${n}</n> is prime`, { x: 960, y: 520, size: comp ? 96 : 60, weight: 700 }); d.play(LP.fadeIn(t));
      if (comp) d.add(LP.text(`<bad>${liar.size}</bad> <dim>liars of</dim> <phi>${NT.phi(n)}</phi> <dim>units</dim>`, { x: 960, y: 620, size: 44 }));
    },
    readout: v => {
      const n = v.pre === 'slider' ? v.n : Number(v.pre); const b = Math.min(v.b, n - 1);
      if (NT.isPrime(n)) return `<n>${n}</n> is prime: every unit passes. Move the slider to a composite.`;
      const lz = NT.fermatLiars(n); const A = NT.anatomy(n); const Lmax = Math.max(...lz.map(x => NT.order(x, n)));
      const per = U.gcd(b, n) === 1 ? NT.order(b, n) : null;
      return `<n>${n} = ${NT.factorString(n)}</n> \u00b7 liars counted: <bad>${lz.length}</bad>, formula \u220f gcd(n\u22121, p\u22121) = <bad>${A.liarCount}</bad> \u00b7 longest liar period ${Lmax}, gcd(n\u22121, \u03bb(n)) = <L>${A.Lstar}</L>\n` +
        (per === null ? `base ${b} shares a factor with ${n}` : `base <base>${b}</base>: period <L>${per}</L>, ${lz.includes(b) ? '<bad>a liar</bad>' : 'caught (not a liar)'}`) + ` \u00b7 d\u03bb(${n}) = <d>${A.dLambda}</d>`;
    },
    check: { label: 'An <n>n</n> with only the liars 1 and <n>n</n> \u2212 1:', answer: x => x > 3 && x % 2 === 1 && x <= 100000 && !NT.isPrime(x) && NT.fermatLiarCount(x) === 2, right: 'Yes. Below 400 these are exactly 9, 27, 81, 243: the powers of 3.', wrong: 'Not this one: it has a liar other than 1 and n \u2212 1 (set the slider to it and look for red dots).' },
    reveal: 'The powers of 3: <n>9, 27, 81, 243</n>. For a power of 3 the liar count is gcd(n \u2212 1, 2) = 2. <dim>Explorer: explorer/index.html#live&n=91</dim>',
  });
});
