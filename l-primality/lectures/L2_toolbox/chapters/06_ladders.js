/* Chapter 6 - Ladders for every q: q-Midy, total Midy, overpseudoprimes (beats 6.1 - 6.7, activity "Block splitter") */
LP.chapter('06_ladders', { title: 'Ladders for every q', subtitle: 'q-Midy, total Midy, overpseudoprimes', kicker: 'Chapter 6' }, s => {
  const { C, util: U, g } = LP; const L2 = LP.L2;
  const sub = k => String(k).split('').map(c => '\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089'[+c]).join('');
  s.card({ hold: .3 });

  /* 6.1 Midy in thirds */
  s.title('Why only halves?');
  s.say('Why only halves? Midy\u2019s theorem works with any number of blocks. {@t}One over seven in thirds: fourteen plus twenty-eight plus fifty-seven is ninety-nine. {@cy}The q blocks add to a multiple of ten to the h minus one exactly when n divides the q-th cyclotomic polynomial at ten to the h.');
  const st = LP.digitStrip('142857', { x: 520, y: 420, cell: 92, size: 64 });
  s.play(LP.create(st, { dur: .7 }));
  s.play(st.split(3, { gap: 36, dur: .6 }), { at: 't', offset: -.3 });
  s.play(st.stack(3, { dur: .7, lag: .12 }));
  s.play(st.sum({ per: .35 }));
  const f1 = LP.tex(String.raw`q\ \text{blocks of length } h=\cL{L}/q:\quad \text{sum}\equiv 0 \pmod{\cb{b}^{h}-1}`, { x: 1240, y: 300, size: 50 });
  const f2 = LP.tex(String.raw`\iff\ \cn{n}\ \mid\ 1+\cb{b}^{h}+\dots+\cb{b}^{(q-1)h}=\Phi_q(\cb{b}^{h})`, { x: 1240, y: 420, size: 54 });
  s.play(LP.write(f1, { dur: 1.3 }), { at: 'cy', offset: -.4 });
  s.play(LP.write(f2, { dur: 1.4 }));
  const s91 = LP.digitStrip('010989', { x: 1240, y: 650, cell: 66, size: 46 });
  const l91 = LP.tex(String.raw`\tfrac{1}{\cn{91}}:`, { x: 960, y: 650, size: 54 });
  s.play(LP.write(l91), LP.create(s91, { dur: .5 }));
  s.play(s91.split(3, { gap: 24, dur: .4 }), s91.stack(3, { dur: .5, lag: .08 }).delay(.4));
  s.play(s91.sum({ per: .3 }));
  s.badge('PROVED', 'toolbox: Midy block criterion');

  /* 6.2 the q-ladder */
  s.clear();
  s.title('A ladder for every prime q');
  s.say('So the halfway test has a cousin for every prime q. {@w}Write n minus one as q to the a, times t. {@s}Start with b to the t and raise to the q-th power, again and again. {@pp}A prime passes through a cyclotomic root just before one.');
  const gl = (q, x, title) => L2.ladder({ x, y: 600, gap: 120, size: 38, labSize: 36, title, rungs: [0, 1, 2, 3].map(i => ({ lab: i === 0 ? '$y_0=\\cb{b}^{t}$' : `$y_${i}=y_${i - 1}^{${q}}$`, val: i === 3 ? '1' : i === 2 ? (q === 2 ? '\u22121' : '$\\Phi_3(y_2)=0$') : '\u2022', color: i >= 2 ? C.L : C.text })) });
  const L2a = gl(2, 560, '<base>q = 2</base>: squaring'), L3a = gl(3, 1380, '<lam>q = 3</lam>: cubing');
  s.play(LP.create(L2a, { dur: .5 }), L2a.to({ k: 4 }, { dur: 1.4, ease: 'linear' }).delay(.3));
  const fq = LP.tex(String.raw`\cn{n}-1=q^{a}\,t,\quad q\nmid t;\qquad \text{pass iff } y_0=1\ \text{or}\ \Phi_q(y_i)\equiv 0 \pmod{\cn{n}}\ \text{for some } i<a`, { x: 960, y: 200, size: 46 });
  s.play(LP.write(fq, { dur: 1.6 }), { at: 'w', offset: -.4 });
  s.play(LP.create(L3a, { dur: .5 }), L3a.to({ k: 4 }, { dur: 1.4, ease: 'linear' }).delay(.3), { at: 's', offset: -.3 });
  const phis = LP.tex(String.raw`\Phi_2(y)=y+1,\qquad \Phi_3(y)=y^{2}+y+1,\qquad \Phi_5(y)=y^{4}+y^{3}+y^{2}+y+1`, { x: 960, y: 930, size: 46 });
  s.play(LP.write(phis, { dur: 1.4 }), L3a.to({ hot: 2, hotU: 1 }, { dur: .6 }), L2a.to({ hot: 2, hotU: 1 }, { dur: .6 }), { at: 'pp', offset: -.3 });
  const q2 = LP.text('<dim>q = 2 is the strong test</dim>', { x: 560, y: 300, size: 32 });
  s.play(LP.fadeIn(q2));

  /* 6.3 why a prime must pass */
  s.clear();
  s.title('Why a prime must pass');
  s.say('Why must a prime pass? {@y}Take the rung y just before the first one. y is not one, but y to the q is. {@f}Modulo a prime, y minus one, times the cyclotomic value, is zero. {@z}Since y minus one is not zero, the cyclotomic value is.');
  const ld = L2.ladder({ x: 420, y: 600, gap: 170, size: 44, labSize: 38, rungs: [{ lab: '$y$', val: '\u2260 1', color: C.d }, { lab: '$y^{q}$', val: '= 1', color: C.L }] });
  s.play(LP.create(ld, { dur: .5 }), ld.to({ k: 2 }, { dur: 1.2, ease: 'linear' }).delay(.3));
  const p1 = LP.tex(String.raw`0\equiv y^{q}-1=\pt{a}{(y-1)}\,\pt{b}{\Phi_q(y)} \pmod{\cn{p}}`, { x: 1260, y: 430, size: 66 });
  const p2 = LP.tex(String.raw`y\not\equiv 1\ \Rightarrow\ \Phi_q(y)\equiv 0 \pmod{\cn{p}}`, { x: 1260, y: 640, size: 66 });
  s.play(LP.write(p1, { dur: 1.4 }), { at: 'f', offset: -.3 });
  s.play(LP.indicate(p1.part('a'), { color: C.d, scale: 1.15 }), { at: 'z', offset: -.3 });
  s.play(LP.write(p2, { dur: 1.2 }), LP.indicate(p1.part('b'), { color: C.L, scale: 1.15 }).delay(.6));
  const why = LP.text('<dim>modulo a prime, a product is zero only if a factor is zero</dim>', { x: 1260, y: 800, size: 34 });
  s.play(LP.fadeIn(why));
  s.badge('PROVED', 'the field argument; COMPUTED: all p < 3000');

  /* 6.4 q-strong pseudoprimes, and the reward */
  s.clear();
  s.title('q-strong pseudoprimes, and the reward');
  s.say('Composites that pass are q-strong pseudoprimes: {@l}for q equals three in base ten, ninety-one, two hundred fifty-nine, four hundred fifty-one. {@r}The reward for a pass, by Castillo, Garcia-Pulgarin and Velasquez-Soto: {@j}a root at height j forces every prime factor to be one modulo q to the j.');
  const q3 = (b, lim) => { const o = []; for (let n = 9; n < lim; n += 2) { if (NT.isPrime(n) || NT.gcd(n, b) > 1) continue; const r = NT.qStrongTest(n, b, 3); if (r.applicable && r.pass && NT.fermatTest(n, b)) o.push(n); } return o; };
  const a10 = q3(10, 4000), a2 = q3(2, 4000);
  if (a10.join() !== '91,259,451,481,2821,3367' || a2.join() !== '1387,2047,2701,3277') throw new Error('3-strong lists');
  const t10 = LP.text('<lam>3-strong</lam> pseudoprimes, <base>base 10</base>:  <n>' + a10.map(x => U.fmt(x)).join(', ') + ', \u2026</n>', { x: 960, y: 260, size: 44 });
  const t2 = LP.text('<base>base 2</base>:  <n>' + a2.map(x => U.fmt(x)).join(', ') + ', \u2026</n>', { x: 960, y: 350, size: 44 });
  s.play(LP.fadeIn(t10, { from: 'right', dist: 160 }));
  s.play(LP.fadeIn(t2, { from: 'right', dist: 160 }));
  s.badge('COMPUTED', 'c03');
  const th1 = LP.tex(String.raw`\cn{N}\mid \Phi_q\big(\cb{b}^{\,q^{i}t}\big)\ \Rightarrow\ \cn{p}\equiv 1 \pmod{q^{i+1}}\quad\text{for every prime }\cn{p}\mid \cn{N}`, { x: 960, y: 560, size: 56 });
  const th2 = LP.tex(String.raw`\text{if } 2(i+1)>a+\log_q t\ \text{ then }\ \cn{N}\ \text{is prime}`, { x: 960, y: 700, size: 56 });
  const card = LP.rect({ x: 960, y: 630, w: 1600, h: 330, r: 22, fill: U.rgba(C.L, .06), stroke: U.rgba(C.L, .6), width: 3 });
  const cred = LP.text('<dim>Castillo, Garc\u00eda-Pulgar\u00edn, Vel\u00e1squez-Soto (toolbox: q-Midy congruence forcing)</dim>', { x: 960, y: 850, size: 30 });
  s.play(LP.create(card, { dur: .6 }), LP.fadeIn(cred), { at: 'r', offset: -.3 });
  s.play(LP.write(th1, { dur: 1.6 }), { at: 'j', offset: -.5 });
  s.play(LP.write(th2, { dur: 1.2 }));
  s.badge('PROVED', 'toolbox: q-Midy forcing');
  s.play(LP.indicate(th1, { color: null, scale: 1.04 }), LP.indicate(th2, { color: null, scale: 1.04 }).delay(1.2));

  /* 6.5 the example 1459 */
  s.clear();
  s.title('A 3-ladder proves 1459 prime');
  s.say('The proof is Pocklington\u2019s idea again: {@ord}modulo each prime factor, the rung has order exactly q. {@ex}Example: fourteen fifty-nine minus one is two times three to the sixth. {@h}In base two the root appears at height five, so every prime factor is one modulo two hundred forty-three.');
  const r1459 = NT.qStrongTest(1459, 2, 3); const phv = r1459.xs.map(x => NT.geomSumMod(x, 3, 1459));
  if (r1459.xs.slice(0, 6).join() !== '4,64,983,563,339,1' || phv.slice(0, 5).join() !== '21,1243,1415,930,0') throw new Error('1459');
  const e1 = LP.tex(String.raw`\cn{1459}-1=2\cdot 3^{6},\qquad t=2`, { x: 1300, y: 240, size: 62 });
  const ld5 = L2.ladder({ x: 560, y: 590, gap: 108, size: 38, labSize: 34, labelW: 260, valW: 520, title: '<n>1459</n>, <base>base 2</base>, <lam>q = 3</lam>', rungs: r1459.xs.slice(0, 6).map((x, i) => ({ lab: `$\\cb{2}^{2\\cdot 3^{${i}}}$`, val: String(x), color: x === 1 ? C.L : i === 4 ? C.L : C.text, note: i < 5 ? `\u03a6\u2083 = ${phv[i]}` : '', noteColor: i === 4 ? C.L : C.dim })) });
  s.play(LP.create(ld5, { dur: .6 }));
  s.play(ld5.to({ k: 3 }, { dur: 1.8, ease: 'linear' }), { at: 'ord', offset: -.2 });
  s.play(LP.write(e1, { dur: 1 }), { at: 'ex', offset: -.4 });
  s.play(ld5.to({ k: 6 }, { dur: 1.8, ease: 'linear' }));
  s.play(ld5.to({ hot: 4, hotU: 1 }, { dur: .6 }), { at: 'h', offset: -.2 });
  const e2 = LP.tex(String.raw`\begin{gathered}\cn{p}\equiv 1 \pmod{3^{5}=243}\\[4pt] 243>\sqrt{1459}\approx 38.2\end{gathered}`, { x: 1430, y: 520, size: 52 });
  s.play(LP.write(e2, { dur: 1.3 }));
  const stp = L2.stamp('1459 is PRIME', { x: 1430, y: 780, color: C.L, size: 60 });
  s.play(L2.stampIn(stp));
  s.badge('PROVED', 'forcing; numbers COMPUTED (c03)');
  s.play(LP.indicate(e2, { color: null, scale: 1.04 }), ld5.to({ hotU: .3 }, { dur: .6 }), ld5.to({ hotU: 1 }, { dur: .6 }).delay(.7));

  /* 6.6 total Midy, overpseudoprimes */
  s.clear();
  s.title('Total Midy: overpseudoprimes');
  s.say('Now demand every block division at once: the total Midy property. {@one}It needs one check per prime factor: {@same}each must have the same period as n itself. {@ops}Such composites are overpseudoprimes. {@ex}{s:2047|Two thousand forty-seven} is twenty-three times eighty-nine, and all three have period eleven in base two.');
  const eqv = LP.tex(String.raw`\text{Midy for all } r\mid\cL{L}\ \iff\ \text{Midy for every prime } q\mid \cL{L}\ \iff\ \operatorname{ord}_{\cn{p}}(\cb{b})=\cL{L}\ \text{ for all } \cn{p}\mid\cn{n}`, { x: 960, y: 230, size: 46 });
  s.play(LP.write(eqv, { dur: 2 }));
  const tm = NT.totalMidy(2047, 2); if (!tm.overpseudoprime || tm.L !== 11) throw new Error('2047');
  const rings = [2047, 23, 89].map((n, i) => LP.beads({ colors: new Array(11).fill(C.L), x: 440 + i * 520, y: 560, R: 150, r: 22, labels: null }));
  const rl = [2047, 23, 89].map((n, i) => LP.text(`<n>${n}</n>`, { x: 440 + i * 520, y: 560, size: i ? 56 : 52, weight: 700 }));
  const rp = [0, 1, 2].map(i => LP.text('<L>period 11</L>', { x: 440 + i * 520, y: 760, size: 36 }));
  s.play(LP.create(rings, { lag: .25, dur: .9 }), LP.fadeIn(rl, { lag: .25 }), { at: 'same', offset: -.3 });
  s.play(LP.indicate(rl[0], { color: C.n, scale: 1.2 }), { at: 'ops' });
  s.play(LP.fadeIn(rp, { lag: .2 }), LP.to(rings, { spin: Math.PI * 2 / 11 }, { dur: 1.2 }), { at: 'ex' });
  s.badge('PROVED', 'Castillo et al., via the toolbox; COMPUTED');
  const cx = LP.text('<bad>not total Midy:</bad>  <n>9</n>, base 2:  ord\u2083 2 = 2,  ord\u2089 2 = 6', { x: 760, y: 900, size: 38 });
  const rA = LP.beads({ colors: [C.bad, C.bad], x: 1440, y: 900, R: 34, r: 16 }), rB = LP.beads({ colors: new Array(6).fill(C.bad), x: 1600, y: 900, R: 52, r: 14 });
  if (NT.order(2, 3) !== 2 || NT.order(2, 9) !== 6) throw new Error('9');
  s.play(LP.fadeIn(cx), LP.create([rA, rB], { dur: .6 }));

  /* 6.7 the suspect passes everything */
  s.clear();
  s.title('The suspect passes everything');
  s.say('An overpseudoprime passes the strong test and every q-ladder in its base. {@sus}And here is our suspect again: {s:1 111 111|one million one hundred eleven thousand one hundred eleven} {@f}is two hundred thirty-nine times {s:4649|four thousand six hundred forty-nine}, {@p}and both have period seven. {@all}It passes everything base ten can ask.');
  const tms = NT.totalMidy(1111111, 10); if (!tms.overpseudoprime || tms.perPrime.map(x => x.ordP).join() !== '7,7') throw new Error('suspect total Midy');
  const qs = NT.factor(1111110).map(x => x[0]); const prof = NT.ladderProfile(1111111, 10); if (!prof.allQ || !NT.strongTest(1111111, 10)) throw new Error('suspect ladders');
  const sus = LP.text('<n>1 111 111</n>', { x: 1180, y: 250, size: 110, weight: 700 });
  const fac = LP.tex(String.raw`=\cn{239}\cdot\cn{4649}`, { x: 1180, y: 380, size: 70 });
  const cf = L2.caseFile(4, { add: true });
  s.play(cf.show());
  s.play(LP.fadeIn(sus, { from: 'right' }), { at: 'sus', offset: -.3 });
  s.play(LP.write(fac, { dur: 1 }), { at: 'f', offset: -.3 });
  const bd = [1111111, 239, 4649].map((n, i) => LP.beads({ colors: new Array(7).fill(C.L), x: 820 + i * 360, y: 560, R: 90, r: 20 }));
  const bl = [1111111, 239, 4649].map((n, i) => LP.text(`<n>${U.fmt(n)}</n>`, { x: 820 + i * 360, y: 560, size: i ? 36 : 28, weight: 700 }));
  s.play(LP.create(bd, { lag: .2, dur: .8 }), LP.fadeIn(bl, { lag: .2 }), { at: 'p', offset: -.3 });
  const tests = ['Fermat', 'strong (q = 2)', ...qs.filter(q => q > 2).map(q => `q = ${q}`), 'total Midy'];
  const lamps = tests.map((t, i) => { const x = 700 + (i % 4) * 330, y = 760 + Math.floor(i / 4) * 90; return [LP.dot({ x: x - 100, y, r: 16, color: C.L, halo: 1.2 }), LP.text(t, { x: x - 72, y, size: 32, anchor: 'l' })]; });
  s.play(LP.stagger(.12, lamps.map(l => LP.fadeIn(l, { from: 'left', dist: 20, dur: .3 }))), { at: 'all', offset: -1.2 });
  s.play(cf.add(), LP.to(sus, { color: C.bad }, { dur: .5 }));
  const stp2 = L2.stamp('COMPOSITE', { x: 1180, y: 300, size: 96, color: C.bad });
  s.play(L2.stampIn(stp2, { dur: .7 }));
  s.badge('COMPUTED', 'c03: 26 overpseudoprimes < 2\u00b710\u2075');

  /* Activity A5: block splitter */
  s.activity({ demoHeight: 400,
    id: 'block-splitter', title: 'Block splitter',
    prompt: 'Pick <n>n</n>, a base and a number of blocks <i>r</i> dividing the period. The blocks are added and compared with <base>b</base>^h \u2212 1; on the right, the local periods modulo each prime factor and the total-Midy lamp. Find a composite that is Midy in thirds but not in halves.',
    controls: [
      { type: 'number', id: 'n', label: '<n>n</n>', min: 3, max: 200000, value: 481 },
      { type: 'stepper', id: 'b', label: 'base <base>b</base>', min: 2, max: 16, value: 10 },
      { type: 'stepper', id: 'r', label: 'blocks <i>r</i>', min: 2, max: 12, value: 3 },
    ],
    demo: (d, v) => {
      const n = v.n, b = v.b; if (NT.gcd(n, b) !== 1 || n < 3) { d.add(LP.text(`gcd(${n}, ${b}) > 1`, { x: 960, y: 540, size: 60 })); return; }
      const m = NT.midy(n, b, v.r); const tm = NT.totalMidy(n, b);
      if (!m.applicable) d.add(LP.text(m.reason, { x: 700, y: 300, size: 44 }));
      else if (m.L <= 24) { const strd = m.blocks.join(''); const sp = LP.digitStrip(strd, { x: 700, y: 420, cell: Math.min(130, 1100 / m.L), size: Math.max(30, Math.min(84, 760 / m.L)) }); d.add(sp); d.play(sp.split(v.r, { dur: .4 })); d.play(sp.stack(v.r, { dur: .5 })); d.play(sp.sum({ per: .15 })); }
      else d.add(LP.para(`${v.r} blocks of length ${m.h}: sum = ${m.sum}`, { x: 700, y: 360, size: 36, maxWidth: 1100 }));
      if (m.applicable) d.add(LP.text(m.holds ? `<L>sum is a multiple of ${b}^${m.h} \u2212 1</L>` : `<bad>sum is not a multiple of ${b}^${m.h} \u2212 1</bad>`, { x: 700, y: 900, size: 48 }));
      const pp = tm.perPrime; pp.forEach((x, i) => d.add(LP.text(`mod <n>${x.p}${x.e > 1 ? U.sup(x.e) : ''}</n>: period <L>${x.ordPe}</L>`, { x: 1540, y: 300 + i * 90, size: 50 })));
      d.add(LP.dot({ x: 1330, y: 300 + pp.length * 90 + 50, r: 24, color: tm.holds ? C.L : C.bad, halo: 1 }));
      d.add(LP.text(tm.prime ? 'prime' : tm.holds ? 'total Midy' : 'not total Midy', { x: 1370, y: 300 + pp.length * 90 + 50, size: 48, anchor: 'l' }));
    },
    readout: v => { const t = NT.totalMidy(v.n, v.b); if (!t.applicable) return 'choose n coprime to the base'; return `<n>${v.n}</n> ${t.prime ? 'prime' : '= ' + NT.factorString(v.n)} \u00b7 period <L>L = ${t.L}</L> \u00b7 blocks possible: ${NT.divisors(t.L).filter(r => r > 1 && r <= 12).join(', ')}`; },
    check: { label: 'Composite, Midy in thirds but not in halves (base 10):', answer: x => x > 3 && x <= 200000 && NT.gcd(x, 10) === 1 && !NT.isPrime(x) && (() => { const a = NT.midy(x, 10, 3), h = NT.midy(x, 10, 2); return a.applicable && h.applicable && a.holds && !h.holds; })(), right: 'Yes. For 481 = 13\u00b737: periods 6 and 3; the factor 2 of the period appears modulo 13 but not modulo 37. Which local period lacks the factor 2? (37: period 3.)', wrong: 'Not this one: check that 6 divides the period, that the thirds add to 99\u2026, and that the halves do not.' },
    reveal: '481 = 13\u00b737 (L = 6): thirds 00 + 20 + 79 = 99, halves 002 + 079 = 81. The 2-part of the period appears modulo 13 (period 6) but not modulo 37 (period 3). <dim>Explorer: explorer/index.html#bench&n=481</dim>',
  });
});
