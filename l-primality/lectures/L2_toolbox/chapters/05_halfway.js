/* Chapter 5 - The halfway test: strong pseudoprimes and Midy (beats 5.1 - 5.7, activity "Halfway tester") */
LP.chapter('05_halfway', { title: 'The halfway test', subtitle: 'strong pseudoprimes, and Midy\u2019s nines in disguise', kicker: 'Chapter 5' }, s => {
  const { C, util: U, g } = LP; const L2 = LP.L2; const TAU = Math.PI * 2;
  s.card({ hold: .3 });

  /* 5.1 square roots of one modulo a prime */
  s.title('Square roots of one');
  s.say('Back to the liars. A sharper test hides in a simple fact: {@only}modulo a prime, the only square roots of one are one and minus one. {@why}If x squared is one, p divides x minus one times x plus one, {@so}so it divides one of them.');
  const ck = LP.clock({ n: 13, R: 300, x: 520, y: 560, labels: 'in', dotR: 34, size: 32 });
  s.play(LP.create(ck, { dur: 1 }));
  const sq = U.range(1, 13).map(i => { const j = i * i % 13; const ok = j === 1; return LP.curvedArrow(ck.pt(i, 262), ck.pt(j, 262), { bend: i < 7 ? .25 : -.25, color: ok ? C.L : U.rgba(C.base, .55), width: ok ? 5 : 3, gap: 0 }); });
  const sql = LP.text('<base>x \u2192 x\u00b2 mod 13</base>', { x: 520, y: 950, size: 36 });
  s.play(LP.create(sq, { lag: .12, dur: .5 }), LP.fadeIn(sql), { at: 'only', offset: -.4 });
  s.play(ck.mark([1, 12], C.L, { lag: .2 }), LP.indicate([ck.dot(1), ck.dot(12)], { color: C.L, scale: 1.3 }));
  const f1 = LP.tex(String.raw`x^{2}\equiv 1 \pmod{\cn{p}}`, { x: 1370, y: 330, size: 72 });
  const f2 = LP.tex(String.raw`\Rightarrow\ \cn{p}\mid (x-1)(x+1)`, { x: 1370, y: 480, size: 72 });
  const f3 = LP.tex(String.raw`\Rightarrow\ x\equiv \pm 1`, { x: 1370, y: 630, size: 72 });
  s.play(LP.write(f1, { dur: .9 }), { at: 'why', offset: -.3 });
  s.play(LP.write(f2, { dur: 1 }));
  s.play(LP.write(f3, { dur: .8 }), { at: 'so' });
  s.play(LP.create(LP.surround(f3, { color: C.L, pad: 14 })));
  s.badge('PROVED');

  /* 5.2 341: an impossible square root */
  s.clear();
  s.title('Modulo a composite there can be more');
  s.say('Modulo a composite there can be more. {@m}Modulo three hundred forty-one, two to the fifth is thirty-two, and thirty-two squared is one. {@exp}That impossible square root exposes the lie, {@fac}and even the factors: thirty-one and thirty-three share the factors thirty-one and eleven with n.');
  if (NT.modpow(32, 2, 341) !== 1 || NT.gcd(31, 341) !== 31 || NT.gcd(33, 341) !== 11) throw new Error('341');
  const r341 = L2.ring({ n: 341, R: 330, r: 5, x: 520, y: 560, hot: 0, fill: (i, p) => i === 32 || i === 1 || i === 340 ? null : U.gcd(i, 341) === 1 ? U.rgba(C.phi, .55) : '#2c3750' });
  const d32 = LP.dot({ x: r341.pt(32)[0], y: r341.pt(32)[1], r: 14, color: C.bad, halo: 1.2, label: '32', labelSize: 34, labelDir: 'right' });
  const d1 = LP.dot({ x: r341.pt(1)[0], y: r341.pt(1)[1], r: 14, color: C.L, label: '1', labelSize: 34 });
  const d340 = LP.dot({ x: r341.pt(340)[0], y: r341.pt(340)[1], r: 14, color: C.L, label: '\u22121', labelSize: 34 });
  s.play(LP.create(r341, { dur: 1.2 }), LP.growIn(d1, d340));
  const e1 = LP.tex(String.raw`\cb{2}^{5}=32,\qquad 32^{2}=1024=3\cdot \cn{341}+1`, { x: 1330, y: 300, size: 54 });
  s.play(LP.write(e1, { dur: 1.4 }), LP.growIn(d32).delay(.6));
  const sqa = LP.curvedArrow(d32, d1, { bend: .3, color: C.bad, width: 4 });
  s.play(LP.create(sqa, { dur: .8 }));
  s.play(LP.wiggle(d32, { amp: .3 }), { at: 'exp' });
  const e2 = LP.tex(String.raw`\gcd(32-1,\ 341)=\pt{a}{\cn{31}},\qquad \gcd(32+1,\ 341)=\pt{b}{\cn{11}}`, { x: 1380, y: 470, size: 44 });
  s.play(LP.write(e2, { dur: 1.4 }), { at: 'fac', offset: -.3 });
  const y31 = LP.text('<n>31</n>', { x: e2.part('a').box().cx, y: 470, size: 80, weight: 700 }), y11 = LP.text('<n>11</n>', { x: e2.part('b').box().cx, y: 470, size: 80, weight: 700 });
  const eq = LP.text('<n>341 = 11 \u00b7 31</n>', { x: 1340, y: 700, size: 70, weight: 700 });
  s.play(LP.fadeIn(y31, y11, { dur: .2 }), LP.to(y31, { x: 1240, y: 640, opacity: 0 }, { dur: .9 }).delay(.2), LP.to(y11, { x: 1440, y: 640, opacity: 0 }, { dur: .9 }).delay(.2), LP.fadeIn(eq).delay(.8));
  s.badge('COMPUTED', 'c03');

  /* 5.3 the Miller-Rabin ladder */
  s.clear();
  s.title('The strong test of Miller and Rabin');
  s.say('The strong test of Miller and Rabin uses this. {@w}Write n minus one as two to the s, times an odd number t. {@c}Compute b to the t, then square again and again. {@p}For a prime, this ladder starts at one, or passes through minus one just before one.');
  const fm = LP.tex(String.raw`\cn{n}-1=2^{s}\,t,\qquad y_0=\cb{b}^{\,t},\qquad y_{i+1}=y_i^{2}`, { x: 960, y: 220, size: 60 });
  const fp = LP.text('pass: $\\cL{y_0=1}$, or some $\\cL{y_i=-1}$', { x: 960, y: 320, size: 42 });
  s.play(LP.write(fm, { dur: 1.3 }));
  const t97 = NT.strongTrace(97, 10), t341 = NT.strongTrace(341, 2);
  const lab = (i, t, b) => `$\\cb{${b}}^{${t * 2 ** i}}$`;
  const ld1 = L2.ladder({ x: 600, y: 660, gap: 88, size: 40, labSize: 36, title: '<n>n = 97</n>, <base>b = 10</base>', rungs: t97.seq.map((x, i) => ({ lab: lab(i, t97.t, 10), val: String(x) + (x === 96 ? '  = \u22121' : ''), color: x === 96 ? C.L : x === 1 ? C.L : C.text })) });
  const ld2 = L2.ladder({ x: 1400, y: 660, gap: 88, size: 40, labSize: 36, title: '<n>n = 341</n>, <base>b = 2</base>', rungs: t341.seq.map((x, i) => ({ lab: lab(i, t341.t, 2), val: String(x), color: i === 0 ? C.bad : C.L })) });
  s.play(LP.create(ld1, { dur: .6 }), { at: 'w', offset: -.2 });
  s.play(LP.fadeIn(fp), { at: 'c', offset: -.4 });
  s.play(ld1.to({ k: t97.seq.length }, { dur: 3, ease: 'linear' }));
  s.play(ld1.to({ hot: 4, hotU: 1 }, { dur: .5 }), { at: 'p' });
  s.play(LP.create(ld2, { dur: .6 }));
  s.play(ld2.to({ k: t341.seq.length }, { dur: 1.6, ease: 'linear' }));
  const ill = LP.text('<bad>32 \u2192 1: an illegal square root</bad>', { x: 1380, y: 1000 - 80, size: 38, weight: 600 });
  s.play(ld2.to({ hot: 0, hotU: 1, hotColor: C.bad }, { dur: .5 }), LP.fadeIn(ill));
  s.badge('COMPUTED', 'c03');

  /* 5.4 strong pseudoprimes, at most a quarter */
  s.clear();
  s.title('Strong pseudoprimes');
  s.say('Composites that still pass are strong pseudoprimes. {@b2}In base two the first are {s:2047|two thousand forty-seven}, {s:3277|three thousand two hundred seventy-seven}, {s:4033|four thousand thirty-three}. {@b10}In base ten: nine, ninety-one, {s:1729|seventeen twenty-nine}. {@q}And for any odd composite, at most a quarter of the bases are strong liars.');
  const sp = (b, lim) => { const o = []; for (let n = 9; n < lim; n += 2) { if (NT.isPrime(n) || NT.gcd(n, b) > 1) continue; if (NT.strongTest(n, b)) o.push(n); } return o; };
  const s2 = sp(2, 10000), s10 = sp(10, 10000);
  if (s2.join() !== '2047,3277,4033,4681,8321' || s10.join() !== '9,91,1729,4187,6533,8149,8401') throw new Error('strong lists');
  const l2 = LP.text('<base>base 2:</base>  <n>' + s2.map(x => U.fmt(x)).join(',  ') + '</n>', { x: 960, y: 260, size: 46 });
  const l10 = LP.text('<base>base 10:</base>  <n>' + s10.map(x => U.fmt(x)).join(',  ') + '</n>', { x: 960, y: 360, size: 46 });
  s.play(LP.fadeIn(l2, { from: 'right', dist: 200 }));
  s.play(LP.indicate(l2, { color: C.n, scale: 1.05 }), { at: 'b2' });
  s.play(LP.fadeIn(l10, { from: 'right', dist: 200 }), { at: 'b10', offset: -.3 });
  const below = LP.text('<dim>all below 10 000</dim>', { x: 960, y: 430, size: 32 });
  s.play(LP.fadeIn(below));
  s.badge('COMPUTED', 'c03');
  if (NT.strongLiars(91).length !== 18 || NT.strongLiars(561).length !== 10) throw new Error('strong counts');
  const bars = (n, units, fe, st, y) => { const W = 1200, x0 = 960 - W / 2 + 180; const t = LP.text(`<n>${n}</n>`, { x: x0 - 60, y, size: 50, weight: 700, anchor: 'r' }); const u = LP.rect({ x: x0 + W / 2 - 90, y, w: W - 180, h: 60, r: 10, fill: U.rgba(C.phi, .15), stroke: U.rgba(C.phi, .6), width: 2 }); const wf = (W - 180) * fe / units, ws = (W - 180) * st / units; const f = LP.rect({ x: x0 + wf / 2, y, w: wf, h: 60, r: 10, fill: U.rgba(C.bad, .35), stroke: C.bad, width: 2 }); const sr = LP.rect({ x: x0 + ws / 2, y, w: ws, h: 60, r: 10, fill: C.bad, stroke: null }); const lf = LP.text(`<bad>Fermat ${fe}</bad>`, { x: x0 + wf - 10, y: y - 58, size: 36, anchor: 'r' }); const ls = LP.text(`<bad><b>strong ${st}</b></bad>  of ${units} units`, { x: x0 + Math.max(ws, 6) + 14, y: y + 60, size: 36, anchor: 'l' }); return [t, u, f, sr, lf, ls]; };
  const b91 = bars(91, 72, 36, 18, 620), b561 = bars(561, 320, 320, 10, 840);
  s.play(LP.fadeIn(b91.slice(0, 2), b561.slice(0, 2), { lag: .1 }), { at: 'q', offset: -1.5 });
  s.play(LP.create([b91[2], b561[2]], { dur: .7 }), LP.fadeIn(b91[4], b561[4]));
  s.play(LP.create([b91[3], b561[3]], { dur: .7 }), LP.fadeIn(b91[5], b561[5]));
  const qt = LP.text('<b>at most \u00bc</b> of the bases are strong liars', { x: 1440, y: 500, size: 38 });
  s.play(LP.fadeIn(qt, { from: 'up' }));
  s.badge('LITERATURE', 'at most 1/4: Monier, Rabin 1980');

  /* 5.5 the bridge to Midy */
  s.clear();
  s.title('The bridge to decimals');
  s.say('Now the bridge to decimals. {@s}Suppose the period L divides n minus one and is even. {@t}Then the strong test in base ten passes exactly when ten to the L over two is minus one: {@m}exactly when the two halves of the period add up to nines.');
  const c1 = LP.tex(String.raw`\cL{L}\mid \cn{n}-1,\quad 2\mid \cL{L}:`, { x: 960, y: 280, size: 66 });
  const c2 = LP.tex(String.raw`\text{strong pass in base } \cb{b}\ \iff\ \cb{b}^{\cL{L}/2}\equiv -1 \pmod{\cn{n}}`, { x: 960, y: 450, size: 64 });
  const c3 = LP.tex(String.raw`\iff\ \text{the two halves of the period sum to } \cb{b}^{\cL{L}/2}-1`, { x: 960, y: 620, size: 64 });
  s.play(LP.write(c1, { dur: 1 }));
  s.play(LP.write(c2, { dur: 1.4 }), { at: 't', offset: -.3 });
  s.play(LP.write(c3, { dur: 1.4 }), { at: 'm', offset: -.3 });
  const nines = LP.digitStrip('999', { x: 960, y: 800, cell: 80, size: 56, fill: U.rgba(C.L, .25) });
  s.play(LP.create(nines, { dur: .6 }));
  s.badge('PROVED', 'toolbox T11, T12; COMPUTED: 84 base-10 psp < 10\u2075');

  /* 5.6 why: the ladder of 91 and the repetend identity */
  s.say('Why? The ladder first reaches one at height L, {@below}so the rung just below is ten to the L over two, and it must be minus one. {@rep}And the repetend factors as ten to the h minus one, times ten to the h plus one, over n.');
  s.play(LP.fadeOut(c1, c3, nines, { dur: .4 }), LP.to(c2, { y: 200, scale: .8 }, { dur: .6 }));
  if (NT.modpow(10, 45, 91) !== 90 || NT.modpow(10, 3, 91) !== 90) throw new Error('91 ladder');
  const ld = L2.ladder({ x: 460, y: 630, gap: 150, title: '<n>91</n>, <base>base 10</base>', rungs: [{ lab: '<base>10</base>\u2074\u2075', val: '90  = \u22121', color: C.L }, { lab: '<base>10</base>\u2079\u2070', val: '1', color: C.L }] });
  s.play(LP.create(ld, { dur: .5 }), ld.to({ k: 2 }, { dur: 1.4, ease: 'linear' }).delay(.4), { at: 'below', offset: -.5 });
  s.play(ld.to({ hot: 0, hotU: 1 }, { dur: .5 }));
  const ri = LP.tex(String.raw`R=\dfrac{\cb{b}^{\cL{L}}-1}{\cn{n}}=\dfrac{(\cb{b}^{h}-1)\,\pt{p}{(\cb{b}^{h}+1)}}{\cn{n}},\qquad h=\cL{L}/2`, { x: 1300, y: 520, size: 56 });
  s.play(LP.write(ri, { dur: 1.6 }), { at: 'rep', offset: -.3 });
  const rb = LP.surround(ri.part('p'), { color: C.L, pad: 10 });
  const rl = LP.text('<L>n divides this factor exactly when the half-sum is $\\cb{b}^h-1$</L>', { x: 1300, y: 730, size: 36 });
  s.play(LP.create(rb, { dur: .6 }), LP.fadeIn(rl, { from: 'up' }));

  /* 5.7 Midy's nines in disguise */
  s.clear();
  s.title('Midy\u2019s nines are a strong test in disguise');
  s.say('Look at one over ninety-one: {d:010}, {d:989}. {@add}{d:010} plus {d:989} is {d:999}. {@pass}The halfway test passes, and ninety-one is composite. {@mid}Midy\u2019s nines are a strong test in disguise: beautiful, and fooled in exactly the same way.', { spoken: 'Look at one over ninety-one: zero one zero, nine eight nine. {@add}Zero one zero plus nine eight nine is nine nine nine. {@pass}The halfway test passes, and ninety-one is composite. {@mid}Midy\u2019s nines are a strong test in disguise: beautiful, and fooled in exactly the same way.' });
  const sA = LP.digitStrip('010989', { x: 520, y: 400, cell: 92, size: 64 });
  const sB = LP.digitStrip('076923', { x: 1400, y: 400, cell: 92, size: 64 });
  const hA = LP.tex(String.raw`\frac{1}{\cn{91}}`, { x: 520, y: 205, size: 60 }), hB = LP.tex(String.raw`\frac{1}{\cn{13}}`, { x: 1400, y: 205, size: 60 });
  s.play(LP.write(hA), LP.create(sA, { dur: .8 }));
  s.play(sA.split(2, { dur: .6 }), { at: 'add', offset: -.4 });
  s.play(sA.stack(2, { dur: .7 }));
  s.play(sA.sum({ per: .3 }));
  const mA = LP.tex(String.raw`\cb{10}^{3}\equiv -1 \pmod{\cn{91}}`, { x: 520, y: 700, size: 56 });
  const stA = L2.stamp('7 \u00b7 13', { x: 520, y: 840, color: C.bad, size: 60 });
  s.play(LP.write(mA, { dur: .9 }), { at: 'pass', offset: -.3 });
  s.play(L2.stampIn(stA));
  s.play(LP.write(hB), LP.create(sB, { dur: .8 }), { at: 'mid', offset: -.5 });
  s.play(sB.split(2, { dur: .5 }), sB.stack(2, { dur: .6 }).delay(.5));
  s.play(sB.sum({ per: .25 }));
  const stB = L2.stamp('13 prime', { x: 1400, y: 840, color: C.L, size: 60 });
  s.play(L2.stampIn(stB));
  s.badge('COMPUTED', 'c03');

  /* Activity A4: halfway tester */
  s.activity({ demoHeight: 350,
    id: 'halfway', title: 'Halfway tester',
    prompt: 'Type an odd <n>n</n> (up to 10\u2077) and a base. Left: the period and its two halves added; right: the Miller\u2013Rabin ladder. Find a <bad>composite</bad> whose halves add to nines in base 10.',
    controls: [
      { type: 'number', id: 'n', label: '<n>n</n>', min: 3, max: 10000000, value: 91 },
      { type: 'stepper', id: 'b', label: 'base <base>b</base>', min: 2, max: 16, value: 10 },
    ],
    demo: (d, v) => {
      const n = v.n % 2 ? v.n : v.n + 1, b = v.b;
      if (NT.gcd(n, b) !== 1) { d.add(LP.text(`gcd(${n}, ${b}) > 1: 1/n is not purely periodic in base ${b}`, { x: 960, y: 540, size: 48 })); return; }
      const L = NT.period(n, b), ex = NT.expand(n, b, 60); const digs = ex.rep.map(x => x.toString(b)).join('');
      const tr = NT.strongTrace(n, b); const mh = NT.midyHalf(n, b);
      d.add(LP.text(`period <L>L = ${L}</L>   ${(n - 1) % L === 0 ? '<L>L divides n \u2212 1</L>' : '<bad>L does not divide n \u2212 1: Fermat fails</bad>'}`, { x: 620, y: 110, size: 50 }));
      if (L % 2 === 0 && L <= 24) { const st = LP.digitStrip(digs, { x: 620, y: 400, cell: Math.min(130, 1000 / L), size: Math.max(30, Math.min(84, 700 / L)) }); d.add(st); d.play(st.split(2, { dur: .5 })); d.play(st.stack(2, { dur: .5 })); d.play(st.sum({ per: .15 })); }
      else d.add(LP.para(`1/${n} = 0.${digs.slice(0, 48)}${L > 48 ? '\u2026' : ''}` + (L % 2 ? '\n(odd period: no halves)' : `\nhalves of length ${L / 2}: b^(L/2) mod n = ${mh.value}`), { x: 620, y: 380, size: 34, maxWidth: 1000, font: 'mono' }));
      if (L % 2 === 0) d.add(LP.text(mh.holds ? '<L>halves add to nines: b^(L/2) = \u22121</L>' : '<bad>halves do not add to nines</bad>', { x: 620, y: 820, size: 50, weight: 600 }));
      const rows = tr.seq.slice(0, 9); const gap = Math.min(110, 760 / Math.max(1, rows.length));
      const ld = L2.ladder({ x: 1500, y: 560, gap: Math.max(gap, 90), size: 52, labSize: 40, labelW: 120, valW: 280, rail: 150, titleSize: 46, title: `<base>${b}</base>: ${tr.pass ? '<L>strong pass</L>' : '<bad>strong fail</bad>'}`, rungs: rows.map((x, i) => ({ lab: `y${String(i).split('').map(c => '\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089'[+c]).join('')}`, val: String(x === n - 1 ? '\u22121' : x), color: x === 1 || x === n - 1 ? C.L : C.text })) });
      d.add(ld); d.play(ld.to({ k: rows.length }, { dur: 1.2, ease: 'linear' }));
    },
    readout: v => { const n = v.n % 2 ? v.n : v.n + 1; const pr = NT.isPrime(n); return `<n>${n}</n> ${pr ? 'is <L>prime</L>' : '= <bad>' + NT.factorString(n) + '</bad>'} \u00b7 ` + (NT.gcd(n, v.b) === 1 ? `Fermat ${NT.fermatTest(n, v.b) ? '<L>pass</L>' : '<bad>fail</bad>'} \u00b7 strong ${NT.strongTest(n, v.b) ? '<L>pass</L>' : '<bad>fail</bad>'}` : ''); },
    check: { label: 'A composite whose halves add to nines (base 10):', answer: x => x > 3 && x % 2 === 1 && x % 5 !== 0 && !NT.isPrime(x) && x <= 1e7 && (() => { const m = NT.midyHalf(x, 10); return m.applicable && m.holds; })(), right: 'Yes: a composite that the halfway test cannot catch (91, 1729, 4187, 6533, ...).', wrong: 'Not this one: either it is prime, or its period is odd, or its halves do not add to nines.' },
    question: 'Second question: which of these passes Fermat in base 10, but its halves do <i>not</i> add to nines?',
    choices: ['91', '33', '1729', '4187'], answer: 1,
    feedback: ['91 = 7\u00b713: 010 + 989 = 999, the halves do add to nines.', 'Yes: 1/33 = 0.(03), 0 + 3 = 3. Also 481: 002 + 079 = 81, and 561.', '1729: its halves add to nines (a strong pseudoprime).', '4187 = 53\u00b779: a strong pseudoprime, the halves add to nines.'],
  });
});
