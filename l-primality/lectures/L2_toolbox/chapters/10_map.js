/* Chapter 10 - The decision map, and the index (beats 10.1 - 10.4) */
LP.chapter('10_map', { title: 'The decision map', subtitle: 'what a known period proves, on one page', kicker: 'Chapter 10', hold: true }, s => {
  const { C, util: U, g } = LP; const L2 = LP.L2;
  s.card({ hold: .3 });
  s.title('Given n, a base b, and the exact period L');
  const box = (str, x, y, col, w = 520) => { const r = LP.rect({ x, y, w, h: 96, r: 16, fill: U.rgba(col, .14), stroke: col, width: 3 }); const t = LP.text(str, { x, y, size: 30, maxWidth: w - 30, align: 'center' }); return [r, t]; };
  const arr = (a, b, col = C.dim) => LP.arrow(a[0], b[0], { color: col, width: 3, head: 14, gap: 6 });

  /* 10.1 the first three boxes */
  s.say('Let us collect the evidence on one page. Given n, a base, and the exact period: {@full}if L is n minus one, n is prime. {@ndiv}If L does not divide n minus one, n is composite. {@div}If it divides, n is prime or a Fermat pseudoprime.');
  const root = box('<n>n</n>, <base>b</base>, exact <L>L</L>', 960, 200, C.text, 420);
  const bFull = box('<L>L</L> = <n>n</n> \u2212 1  \u21d2  <L>prime</L> (Lucas)', 360, 340, C.L);
  const bNo = box('<L>L</L> \u2224 <n>n</n> \u2212 1  \u21d2  <bad>composite</bad>', 1560, 340, C.bad);
  const bDiv = box('<L>L</L> | <n>n</n> \u2212 1  \u21d2  prime or Fermat psp', 960, 340, C.n);
  s.play(LP.fadeIn(root, { from: 'up' }));
  s.play(LP.fadeIn(bFull, { from: 'up' }), LP.create(arr(root, bFull), { dur: .4 }), { at: 'full', offset: -.2 });
  s.play(LP.fadeIn(bNo, { from: 'up' }), LP.create(arr(root, bNo), { dur: .4 }), { at: 'ndiv', offset: -.2 });
  s.play(LP.fadeIn(bDiv, { from: 'up' }), LP.create(arr(root, bDiv), { dur: .4 }), { at: 'div', offset: -.2 });

  /* 10.2 the refinements */
  s.say('Halves adding to nines: prime or strong pseudoprime. {@tot}Every prime factor with the same period: prime or overpseudoprime. {@q}A q-Midy root: every prime factor is one modulo a power of q. {@F}A forced modulus above the square root, or above the cube root with a non-square discriminant: prime.');
  const b2 = box('2 | <L>L</L>, halves add to nines  \u21d2  strong psp or prime', 960, 480, C.base, 760);
  const b3 = box('ord\u209a <base>b</base> = <L>L</L> for all <n>p</n>  \u21d2  overpseudoprime or prime', 960, 610, C.base, 760);
  const b4 = box('<n>N</n> | \u03a6_q(<base>b</base>^(q\u2071 t))  \u21d2  q\u2071\u207a\u00b9 | <n>p</n> \u2212 1 for every <n>p</n>', 960, 740, C.lam, 760);
  const b5 = box('<L>F</L> \u2265 \u221a<n>n</n>  \u21d2  <L>prime</L>', 560, 870, C.L, 520);
  const b6 = box('<L>F</L> > \u221b<n>n</n>, c\u2081\u00b2 \u2212 4c\u2082 not a square  \u21d2  <L>prime</L>', 1360, 870, C.L, 640);
  s.play(LP.fadeIn(b2, { from: 'up' }), LP.create(arr(bDiv, b2), { dur: .3 }));
  s.play(LP.fadeIn(b3, { from: 'up' }), LP.create(arr(b2, b3), { dur: .3 }), { at: 'tot', offset: -.2 });
  s.play(LP.fadeIn(b4, { from: 'up' }), LP.create(arr(b3, b4), { dur: .3 }), { at: 'q', offset: -.2 });
  s.play(LP.fadeIn(b5, b6, { from: 'up', lag: .3 }), LP.create([arr(b4, b5), arr(b4, b6)], { dur: .3 }), { at: 'F', offset: -.2 });
  s.badge('PROVED', 'each box: toolbox, one-page decision map');

  /* 10.3 the last line: the index */
  s.say('And the last line: {@small}if the index is small, n is prime unless it is one of finitely many exceptions. {@weak}Index {s:158 000|one hundred fifty-eight thousand}: weak evidence. {@four}Index four: nine is the only composite. {@dec}The index decides how much a period proves.');
  const all = [root, bFull, bNo, bDiv, b2, b3, b4, b5, b6].flat();
  s.play(LP.fadeOut(all, ...s.roots.filter(m => m.type === 'arrow' && m.isOn), { dur: .6 }));
  const last = LP.tex(String.raw`\cL{L}=\frac{\cn{n}-1}{\pt{d}{\cd{d}}},\quad \cd{d}\ \text{small}\ \Rightarrow\ \text{prime, except a finite row}`, { x: 960, y: 520, size: 70 });
  const lbx = LP.surround(last, { color: C.d, pad: 26 });
  s.play(LP.write(last, { dur: 1.4 }), LP.create(lbx, { dur: .8 }), { at: 'small', offset: -.3 });
  const wk = LP.text('<d>d = 158 730</d>: weak evidence', { x: 560, y: 760, size: 44 }), fr = LP.text('<d>d = 4</d>: only <n>9</n>', { x: 1360, y: 760, size: 44 });
  s.play(LP.fadeIn(wk, { from: 'up' }), { at: 'weak', offset: -.3 });
  s.play(LP.fadeIn(fr, { from: 'up' }), { at: 'four', offset: -.3 });
  s.play(LP.indicate(last.part('d'), { color: C.d, scale: 1.6, glow: 30, dur: 1.2 }), { at: 'dec', offset: -.2 });
  const cf = L2.caseFile(8, { title: 'Suspect: <n>1 111 111</n> <bad>= 239 \u00b7 4649</bad>', x: 320, w: 560 });
  const close = LP.text('<b>composite.</b> Period: honest, but weak evidence.', { x: 320, y: 950, size: 30, maxWidth: 540, z: 22 });
  s.play(LP.fadeOut(wk, fr, lbx, { dur: .4 }), LP.to(last, { x: last.props.x + 230, scale: .7 }, { dur: .6 }));
  s.play(cf.show(), LP.fadeIn(close).delay(.6));
  s.wait(2.6);   // let the closed case file be read

  /* 10.4 the index spectrum: lecture 3 */
  s.say('In the next lecture we sort every odd number by this index. {@pr}The primes spread over every row. {@co}The composites crowd into finite rows that we can list completely, up to sixty-four. {@see}See you there.');
  s.play(cf.hide(), LP.fadeOut(close, last, { dur: .6 }));
  s.title('Next: the index spectrum');
  const ax = LP.axes({ x: 960, y: 560, w: 1500, h: 700, xr: [1, 1e5], yr: [0, 64], xlog: true, ystep: 8, xlabel: 'n', ylabel: 'index d', size: 28 });
  const P = []; const rnd = U.rng(3);
  for (let p = 11; p < 100000 && P.length < 1400; p = NT.isPrime(p + 2) ? p + 2 : p + 2) { if (!NT.isPrime(p) || rnd() > .2) continue; const d = (p - 1) / NT.order(10, p); if (d <= 64) P.push([p, d, U.rgba(C.n, .75), 3.5]); }
  const comps = [[9, 4], [6601, 5], [25, 6], [15, 7], [561, 7], [49, 8]];
  for (const [n, d] of comps) if (NT.dLambda(n) !== d) throw new Error('d_lambda ' + n);
  const sp = ax.scatter(P, { r: 3.5 });
  const cs = ax.scatter(comps.map(([n, d]) => [n, d, C.bad, 11]), { r: 11 }); cs.set({ opacity: 0 });
  const cl = comps.map(([n, d]) => { const [x, y] = ax.p(n, d); return LP.text(`<bad>${n}</bad>`, { x: x + 16, y: y - 18, size: 28, anchor: 'l' }); });
  s.play(LP.create(ax, { dur: .8 }));
  s.play(LP.create(sp, { dur: 2 }), { at: 'pr', offset: -.4 });
  s.play(LP.to(cs, { opacity: 1 }, { dur: .8 }), LP.fadeIn(cl, { lag: .1 }), { at: 'co', offset: -.3 });
  s.badge('COMPUTED', 'primes: base-10 index; composites: d\u03bb');
  /* the closing card, held after the last word */
  const endBg = LP.rect({ x: 960, y: 560, w: 1180, h: 420, r: 28, fill: 'rgba(12,20,38,0.94)', stroke: C.d, width: 3, z: 40 });
  const endT = LP.text('Next: Lecture 3 \u2014 The index spectrum', { x: 960, y: 470, size: 56, weight: 700, color: C.d, z: 41 });
  const endS = LP.para('every odd number sorted by its index <d>d</d>:\nthe primes spread over every row,\nthe composites crowd into finite rows', { x: 960, y: 615, size: 38, maxWidth: 1060, align: 'center', z: 41 });
  s.play(LP.to([ax, sp, cs, ...cl], { opacity: .35 }, { dur: .6 }), LP.fadeIn(endBg, endT, endS, { from: 'up', dur: .7 }), { at: 'see', offset: -.3 });
  s.wait(3.6);
});
