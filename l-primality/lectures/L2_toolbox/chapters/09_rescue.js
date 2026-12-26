/* Chapter 9 - The rescue: Miller-Rabin for every q, in two or three bases
   (beats 9.1 - 9.15, the proof of the 1/6 bound (coordinator's amendment to 9.6), the addendum beats 9.14a/b
   on the least escapers, activity "Rescue lab"). */
LP.chapter('09_rescue', { title: 'The rescue', subtitle: 'Miller\u2013Rabin for every q, in two or three bases', kicker: 'Chapter 9' }, s => {
  const { C, util: U, g } = LP; const L2 = LP.L2; const TAU = Math.PI * 2;
  const LAD = C.L;   // the ladder colour of this chapter
  s.card({ hold: .3 });

  /* 9.1 the question */
  s.say('The author of the toolbox asked: {@q}what is the best rescue, using Fermat and generalized Midy in two or three number systems? {@mr}Is it not a Miller-Rabin test with q other than two? {@yes}Yes, and we can measure how good it is.');
  const Ms = [2, 3, 10].map((b, i) => L2.machine({ x: 300 + i * 600, y: 600, w: 400, h: 230, b, title: 'FERMAT + LADDERS', face: String.raw`\cb{b}^{\,t q^{i}}\ \to\ \Phi_q`, faceSize: 52 }));
  const qt = LP.para('\u201cWhat is the best primality test obtainable from the Fermat property and the generalized Midy property in two or three bases?\u201d', { x: 960, y: 250, size: 40, maxWidth: 1500, align: 'center' });
  s.play(LP.write(qt, { dur: 2 }));
  s.play(LP.stagger(.3, Ms.map(M => LP.par(LP.create(M.body, { dur: .6 }), LP.fadeIn(M.title, M.face, M.slot, M.dial, M.dialTxt, M.lamp, { dur: .5 })))), { at: 'mr', offset: -.6 });
  s.play(LP.stagger(.2, Ms.map(M => LP.to(M.lamp, { fill: U.rgba(LAD, .35), stroke: LAD }, { dur: .4 }))), { at: 'yes' });

  /* 9.2 two ladders on 4681 */
  s.clear();
  s.title('Two ladders on 4681 = 31 \u00b7 151, base 2');
  s.say('The q-ladders need no knowledge of L, {@only}only that q divides n minus one. {@watch}Watch two of them on {s:4681|four thousand six hundred eighty-one}, thirty-one times one hundred fifty-one, in base two. {@two}The two-ladder starts at one: a strong pass.');
  const r2 = NT.qStrongTest(4681, 2, 2), r3 = NT.qStrongTest(4681, 2, 3);
  if (r2.xs.join() !== '1,1,1,1' || r3.xs.join() !== '1024,1,1' || NT.factorString(4681) !== '31 \u00b7 151') throw new Error('4681');
  const la = L2.ladder({ x: 560, y: 600, gap: 110, size: 42, labSize: 36, title: '<base>q = 2</base>:  4680 = 2\u00b3\u00b7585', rungs: [585, 1170, 2340, 4680].map((e, i) => ({ lab: `$\\cb{2}^{${e}}$`, val: String(r2.xs[i]), color: LAD })) });
  const lb = L2.ladder({ x: 1380, y: 655, gap: 110, size: 42, labSize: 36, title: '<lam>q = 3</lam>:  4680 = 3\u00b2\u00b7520', rungs: [520, 1560, 4680].map((e, i) => ({ lab: `$\\cb{2}^{${e}}$`, val: String(r3.xs[i]), color: i ? LAD : C.text })) });
  s.play(LP.create(la, { dur: .5 }), LP.create(lb, { dur: .5 }));
  s.play(la.to({ k: 4 }, { dur: 2, ease: 'linear' }), { at: 'watch', offset: .5 });
  s.play(la.to({ hot: 0, hotU: 1 }, { dur: .5 }), { at: 'two', offset: -.2 });
  s.play(lb.to({ k: 3 }, { dur: 1.6, ease: 'linear' }));

  /* 9.3 the 3-ladder catches the liar */
  s.say('The three-ladder jumps from {s:1024|one thousand twenty-four} straight to one. {@cube}That is a cube root of one, but not a root of the third cyclotomic polynomial: {@ill}illegal. {@gcd}The gcd of {s:1023|one thousand twenty-three} and n is thirty-one. {@leak}The liar is caught, and leaks a factor.');
  if (NT.geomSumMod(1024, 3, 4681) !== 1057 || NT.gcd(1023, 4681) !== 31 || NT.order(2, 31) !== 5 || NT.order(2, 151) !== 15) throw new Error('4681 leak');
  const jump = LP.curvedArrow(lb.valPt(0), lb.valPt(1), { bend: -.5, color: C.bad, width: 5 });
  s.play(LP.create(jump, { dur: .6 }), lb.to({ hot: 0, hotU: 1 }, { dur: .5 }));
  const con = LP.console({ x: 960, y: 900 - 20, w: 1100, h: 160, title: 'base 2, q = 3', size: 32 });
  s.play(LP.fadeIn(con), con.cmd('Phi_3(1024) mod 4681'), con.print('1057  (not 0: illegal)', { color: C.bad }).delay(.1), { at: 'ill', offset: -.6 });
  s.play(con.cmd('gcd(1023, 4681)'), con.print('31', { color: C.n }).delay(.1), { at: 'gcd', offset: -.4 });
  const y31 = LP.text('<n>31</n>', { x: 1640, y: 560, size: 90, weight: 700 });
  s.play(LP.fadeIn(y31, { from: 'up', dist: 120, dur: .8, ease: 'outBounce' }), { at: 'leak', offset: -.3 });
  const lo = LP.text('ord\u2083\u2081(2) = <L>5</L>,  ord\u2081\u2085\u2081(2) = <L>15</L>: the prime factors disagree about the 3-part', { x: 960, y: 245, size: 36 });
  s.play(LP.fadeIn(lo, { from: 'up' }));
  s.badge('COMPUTED', 'c06, c08');

  /* 9.4 what passing a ladder means */
  s.clear();
  s.title('What passing the ladders means');
  s.say('In general, passing the q-ladder means {@v}the power of q in the period of b is the same modulo every prime factor. {@all}Passing all the ladders means the whole period is the same everywhere: total Midy. {@one}The one-base rescue is the overpseudoprime test.');
  const e1 = LP.tex(String.raw`q\text{-ladder pass}\ \iff\ v_q\big(\operatorname{ord}_{\cn{p}^{e}}\cb{b}\big)\ \text{equal for all}\ \cn{p}^{e}\,\Vert\,\cn{n}`, { x: 960, y: 330, size: 56 });
  const e2 = LP.tex(String.raw`\text{all } q\ \iff\ \operatorname{ord}_{\cn{p}^{e}}\cb{b}\ \text{equal for all}\ \cn{p}^{e}\,\Vert\,\cn{n}\ \iff\ \text{total Midy}`, { x: 960, y: 500, size: 56 });
  const giv = LP.text('<dim>(given the Fermat test)</dim>', { x: 960, y: 410, size: 32 });
  s.play(LP.write(e1, { dur: 1.6 }), LP.fadeIn(giv).delay(1));
  s.play(LP.write(e2, { dur: 1.6 }), { at: 'all', offset: -.4 });
  const ex = [[31, 5], [151, 15]].map(([p, o], i) => LP.beads({ colors: new Array(o).fill(i ? C.lam : C.base), x: 760 + i * 400, y: 760, R: o === 5 ? 70 : 110, r: 16 }));
  const exl = LP.text('<n>31</n>: period 5        <n>151</n>: period 15 = 3\u00b75', { x: 960, y: 920, size: 34 });
  s.play(LP.create(ex, { lag: .2, dur: .7 }), LP.fadeIn(exl), { at: 'one', offset: -.3 });
  s.badge('PROVED', 'this lecture; COMPUTED n < 6000');

  /* 9.5 how many liars each ladder removes */
  s.clear();
  s.title('How many liars does each ladder remove?');
  s.say('How many liars does each ladder remove? {@two}With two prime factors, the q-part of the liars shrinks to one plus q minus one squared, out of q squared: {@nums}one half for two, five ninths for three, seventeen twenty-fifths for five. {@lq}Larger q cut less.');
  const c1 = LP.tex(String.raw`\#\{q\text{-ladder survivors}\}=\frac{\#\{\text{Fermat liars}\}}{\prod_i q^{\min(a,a_i)}}\Big(1+\sum_{j=1}^{\nu}\ph(q^{j})^{k}\Big)`, { x: 960, y: 270, size: 50 });
  const c2 = LP.tex(String.raw`\#\{\text{all-}q\text{ survivors}\}=\sum_{\cL{L}\,\mid\,\gcd(\cn{n}-1,\ \cn{p}_i-1)}\ph(\cL{L})^{k}`, { x: 960, y: 420, size: 50 });
  s.play(LP.write(c1, { dur: 1.8 }));
  s.play(LP.write(c2, { dur: 1.4 }), { at: 'two', offset: -.3 });
  const fr = [[2, 2, 4], [3, 5, 9], [5, 17, 25]];
  const bars = fr.map(([q, a, b], i) => { const y = 600 + i * 110; const tr = LP.rect({ x: 1060, y, w: 900, h: 60, r: 10, fill: U.rgba(C.dim, .2), stroke: C.dim, width: 2 }); const w = 900 * a / b; const fb = LP.rect({ x: 610 + w / 2, y, w, h: 60, r: 10, fill: U.rgba(C.bad, .55), stroke: null }); const l = LP.text(`q = ${q}`, { x: 560, y, size: 38, anchor: 'r' }); const v = LP.text(`<bad>${a}/${b}</bad>`, { x: 1540, y, size: 40, anchor: 'l', weight: 700 }); return [tr, fb, l, v]; });
  s.play(LP.stagger(.4, bars.map(b => LP.par(LP.fadeIn(b[0], b[2]), LP.create(b[1], { dur: .8 }), LP.fadeIn(b[3]).delay(.6)))), { at: 'nums', offset: -.4 });
  const bl = LP.text('<dim>share of the Fermat liars that survive, k = 2, \u03bd = 1</dim>', { x: 960, y: 935, size: 30 });
  s.play(LP.fadeIn(bl), { at: 'lq', offset: -.3 });
  s.badge('PROVED', 'counting via CRT; COMPUTED: brute force, 1072 n < 4000');

  /* 9.6 the liars of 91 fade ladder by ladder; the scatter; the bound 1/6 */
  s.clear();
  s.title('The liars of 91, ladder by ladder');
  s.say('For ninety-one: {@f}thirty-six Fermat liars, {@s}eighteen strong liars, {@a}ten that pass every ladder. {@q}The strong test can leave a quarter of the bases. {@six}With all the ladders, the share never exceeds one sixth, apart from nine, fifteen and twenty-five. {@mod}A real gain, but a modest one.');
  const LL = NT.ladderLiars(91); if (LL.fermat.length !== 36 || LL.perQ[2].length !== 18 || LL.all.length !== 10) throw new Error('ladderLiars 91');
  const s2 = new Set(LL.perQ[2]), sAll = new Set(LL.all), sF = new Set(LL.fermat);
  const R91 = L2.ring({ n: 91, R: 270, r: 12, x: 480, y: 520, k2: 0, k3: 0, pulse: 0, fill: (i, p) => { if (U.gcd(i, 91) !== 1) return '#2c3750'; if (!sF.has(i)) return U.rgba(C.phi, .4); if (!s2.has(i)) return U.mix(C.bad, '#2c3750', p.k2); if (!sAll.has(i)) return U.mix(C.bad, '#2c3750', p.k3); return U.mix(C.bad, C.n, p.pulse); }, size: (i, p) => sAll.has(i) ? 1 + .3 * p.pulse : 1, halo: (i, p) => sAll.has(i) ? p.pulse : 0 });
  const cnt = LP.counter({ x: 480, y: 520, value: 36, size: 100, color: C.bad });
  const cl = LP.text('liars left', { x: 480, y: 600, size: 34, color: C.dim });
  s.play(LP.create(R91, { dur: 1 }), LP.fadeIn(cnt, cl));
  s.play(R91.to({ k2: 1 }, { dur: 1 }), LP.count(cnt, 18, { dur: 1 }), { at: 's', offset: -.2 });
  s.play(R91.to({ k3: 1 }, { dur: 1 }), LP.count(cnt, 10, { dur: 1 }), { at: 'a', offset: -.2 });
  s.play(R91.to({ pulse: 1 }, { dur: .5 }), LP.to(cnt, { color: C.n }, { dur: .4 }));
  const step = LP.text('<bad>36</bad> Fermat \u2192 <bad>18</bad> strong \u2192 <n>10</n> all ladders\n<dim>(of 72 units)</dim>', { x: 460, y: 880, size: 34, align: 'center' });
  s.play(LP.fadeIn(step));
  s.badge('COMPUTED', 'c06');
  /* the scatter of shares, n < 10^6 */
  const SH = (LP.L2data && LP.L2data.share) || [];
  const ax = LP.axes({ x: 1370, y: 540, w: 880, h: 640, xr: [9, 1e6], yr: [0, .35], xlog: true, ystep: .05, xlabel: 'n', ylabel: 'share of the units', size: 28, yfmt: v => v.toFixed(2) });
  const sc = ax.scatter(SH.map(([n, sh, k]) => [n, sh, k === 1 ? C.phi : k === 2 ? U.rgba(C.n, .8) : U.rgba(C.base, .8), 3.2]), { r: 3.2 });
  const q4 = ax.plot(() => .25, { color: C.d, width: 3, dash: [12, 8] }), q6 = ax.plot(() => 1 / 6, { color: LAD, width: 4 });
  const l4 = LP.text('<d>1/4: strong test worst case (91, 703, 1891)</d>', { x: ax.p(30, .25)[0], y: ax.p(30, .25)[1] - 26, size: 28, anchor: 'l' });
  const l6 = LP.text('<L>1/6: all ladders</L>', { x: ax.p(2e4, 1 / 6)[0], y: ax.p(2e4, 1 / 6)[1] - 28, size: 30, anchor: 'l', weight: 700 });
  const mk = [[9, 1 / 3, '9: 1/3'], [15, .25, '15: 1/4'], [25, .2, '25: 1/5'], [21, 1 / 6, '21: 1/6'], [653333, .1652, '653 333: 0.165']].map(([n, v, t]) => LP.dot({ x: ax.p(n, v)[0], y: ax.p(n, v)[1], r: 8, color: C.text, label: t, labelSize: 28, labelDir: n > 1000 ? 'down' : 'right' }));
  s.play(LP.create(ax, { dur: .6 }), LP.create(sc, { dur: 1.6 }), { at: 'q', offset: -.8 });
  s.play(LP.create(q4, { dur: .6 }), LP.fadeIn(l4));
  s.play(LP.create(q6, { dur: .8 }), LP.fadeIn(l6), LP.growIn(mk, { lag: .15 }), { at: 'six', offset: -.3 });
  s.badge('COMPUTED', 'all odd composites < 10\u2076 (check c10)');
  s.play(LP.indicate(l6, { color: LAD, scale: 1.1 }), { at: 'mod', offset: -.2 });

  /* 9.6b the proof of the bound 1/6 (coordinator's amendment): a three-line derivation */
  s.clear();
  s.title('Why one sixth: a count');
  s.say('Why one sixth? {@i}The survivors are the bases whose period L divides the common divisor G, {@sum}phi of L to the k of them for each L, at most two to the one minus k, times g to the k.');
  s.badge('PROVED', 'toolbox paper, Thm 5.11; checked n < 10\u2076');
  const P1a = LP.tex(String.raw`\#\{\text{all-}q\text{ liars}\}=\sum_{\cL{L}\mid G}\ph(\cL{L})^{k}`, { x: 960, y: 230, size: 56 });
  const P1b = LP.tex(String.raw`\#\{\text{all-}q\text{ liars}\}=\sum_{\cL{L}\mid G}\ph(\cL{L})^{k}\ \le\ \ph(G)^{k-1}\sum_{\cL{L}\mid G}\ph(\cL{L})=\ph(G)^{k-1}\,G`, { x: 960, y: 230, size: 50 });
  const P1c = LP.tex(String.raw`\#\{\text{all-}q\text{ liars}\}=\sum_{\cL{L}\mid G}\ph(\cL{L})^{k}\ \le\ \ph(G)^{k-1}\,G\ \le\ 2^{1-k}\,G^{k}\ \le\ 2^{1-k}\,g^{k}`, { x: 960, y: 230, size: 50 });
  const P1n = LP.tex(String.raw`G=\gcd(\cn{n}-1,\,\cn{p}_i-1)\ \mid\ g=\gcd_i(\cn{p}_i-1),\quad g\ \text{even}\ \Rightarrow\ \ph(G)\le G/2`, { x: 960, y: 335, size: 38, color: C.dim });
  s.play(LP.write(P1a, { dur: 1.2 }));
  /* example under the line: 91, G = 6 */
  const ex91 = LP.tex(String.raw`\cn{91}:\ G=6,\quad \ph(1)^2+\ph(2)^2+\ph(3)^2+\ph(6)^2=1+1+4+4=\cn{10}`, { x: 960, y: 900, size: 44, color: C.dim });
  s.play(LP.fadeIn(ex91, { from: 'up' }));
  s.play(LP.morph(P1a, P1b, { dur: 1.2 }), { at: 'sum', offset: -.3 });
  s.play(LP.morph(P1b, P1c, { dur: 1.2 }), LP.fadeIn(P1n).delay(.6));
  s.say('{@ii}Write each p minus one as g times u, with distinct u. {@iii}Then the share is at most two to the one minus k over the product of the u, {@cases}and only the smallest products need a closer look: they leave twenty-one at exactly one sixth.');
  const P2 = LP.tex(String.raw`\cn{p}_i-1=g\,u_i\ \ (u_i\ \text{distinct}),\qquad \ph(\cn{n})\ \ge\ \prod_i g\,u_i=g^{k}\prod_i u_i`, { x: 960, y: 450, size: 50 });
  s.play(LP.write(P2, { dur: 1.4 }), { at: 'ii', offset: -.3 });
  const P3 = LP.tex(String.raw`\text{share}\ \le\ \frac{2^{1-k}}{\prod_i u_i}`, { x: 400, y: 720, size: 64 });
  s.play(LP.write(P3, { dur: 1 }), { at: 'iii', offset: -.3 });
  s.play(LP.create(LP.surround(P3, { color: LAD, pad: 14 }), { dur: .5 }));
  const cases = [
    ['two primes, $u_1u_2=2$:', '$3\\mid g$ (only <n>15</n> escapes): at most <b>5/36</b>'],
    ['two primes, $u_1u_2=3$:', 'at most <b>1/6</b>, equality only at <n>21</n> = 3\u00b77'],
    ['two primes, $u_1u_2\\ge 4$:', 'at most <b>1/8</b>'],
    ['three or more primes:', 'at most <b>1/24</b>'],
    ['a prime power $p^e$:', 'exactly $1/p^{e-1}$  (<n>9</n>: 1/3, <n>25</n>: 1/5)']];
  const ct = cases.map(([a, b], i) => [LP.text(a, { x: 1120, y: 600 + i * 62, size: 32, anchor: 'r', color: C.dim }), LP.text(b, { x: 1150, y: 600 + i * 62, size: 32, anchor: 'l' })]);
  s.play(LP.fadeOut(ex91, { dur: .3 }), LP.stagger(.3, ct.map(c => LP.fadeIn(c, { from: 'left', dist: 30, dur: .4 }))), { at: 'cases', offset: -.5 });
  s.play(LP.indicate(ct[1][1], { color: LAD, scale: 1.08 }));
  const fam = LP.text('<dim>1/6 is approached along (2r + 1)(6r + 1)</dim>', { x: 1300, y: 935, size: 30 });
  s.play(LP.fadeIn(fam));

  /* 9.7 the forced-modulus tower (prime 1801, bases 2, 3, 5) */
  s.clear();
  s.title('What a pass proves: the forced modulus');
  s.say('What does a pass prove? {@root}A non-trivial root at height c forces every prime factor to be one modulo q to the c. {@lcm}Over several bases, take the least common multiple. {@sq}Above the square root of n, that is Pocklington\u2019s proof; {@cu}above the cube root, the cube-root step decides.');
  const NN = 1801; const prof = [2, 3, 5].map(b => NT.ladderProfile(NN, b)); const Fs = []; { let a = 1; for (const p of prof) { a = NT.lcm(a, p.forced); Fs.push(a); } }
  if (Fs.join() !== '25,450,900') throw new Error('tower 1801 ' + Fs);
  const lg = v => Math.log10(v); const HB = 920, PX = 2.0 / 3.1 * 0 + 230;   // tower: height proportional to log F
  const yOf = v => HB - lg(v) / lg(NN) * 720;
  const cols = prof.map((p, i) => { const x = 380 + i * 300; const blocks = []; let acc = 1; p.perQ.filter(q => q.forced > 1).forEach(q => { const y0 = yOf(acc), y1 = yOf(acc * q.forced); acc *= q.forced; blocks.push(LP.rect({ x, y: (y0 + y1) / 2, w: 180, h: Math.max(8, y0 - y1 - 4), r: 6, fill: U.rgba(LAD, .55), stroke: LAD, width: 2 }), LP.text(`${q.q}${U.sup(q.hit + 1)}`, { x, y: (y0 + y1) / 2, size: 32, weight: 700 })); }); return { x, blocks, lab: LP.text(`<base>base ${[2, 3, 5][i]}</base>`, { x, y: HB + 40, size: 34 }) }; });
  const wallS = LP.line([200, yOf(Math.sqrt(NN))], [1780, yOf(Math.sqrt(NN))], { color: C.n, width: 6 }), wallC = LP.line([200, yOf(Math.cbrt(NN))], [1780, yOf(Math.cbrt(NN))], { color: C.n, width: 3, dash: [14, 10] });
  const wsl = LP.text('<n>\u221a1801 \u2248 42.4</n>', { x: 1790, y: yOf(Math.sqrt(NN)) - 28, size: 32, anchor: 'r' }), wcl = LP.text('<n>\u221b1801 \u2248 12.2</n>', { x: 1790, y: yOf(Math.cbrt(NN)) - 28, size: 32, anchor: 'r' });
  const base = LP.line([200, HB], [1780, HB], { color: C.dim, width: 3 });
  s.play(LP.create(base, { dur: .5 }), LP.create(wallC, { dur: .7 }), LP.fadeIn(wcl), LP.create(wallS, { dur: .7 }), LP.fadeIn(wsl));
  s.play(LP.stagger(.4, cols.map(c => LP.par(LP.fadeIn(c.lab), LP.stagger(.15, c.blocks.map(b => LP.fadeIn(b, { from: 'down', dist: 60, dur: .5 })))))), { at: 'root', offset: -.3 });
  const tower = Fs.map((F, i) => LP.rect({ x: 1400, y: (HB + yOf(F)) / 2, w: 220, h: HB - yOf(F), r: 8, fill: U.rgba(LAD, .35 + .15 * i), stroke: LAD, width: 3 }));
  const tl = Fs.map((F, i) => LP.text(`<L>F = ${F}</L>`, { x: 1400, y: yOf(F) - 30, size: 36, weight: 700 }));
  s.play(LP.fadeIn(tower[0], tl[0]), { at: 'lcm', offset: -.3 });
  s.play(LP.replace(tower[0], tower[1]), LP.replace(tl[0], tl[1]));
  s.play(LP.indicate(wallS, { color: C.n, scale: 1.02, glow: 30 }), { at: 'sq', offset: -.2 });
  s.play(LP.replace(tower[1], tower[2]), LP.replace(tl[1], tl[2]));
  s.play(LP.indicate(wallC, { color: C.n, scale: 1.02, glow: 30 }), { at: 'cu', offset: -.2 });
  const tn = LP.text('<n>1801</n>, bases 2, 3, 5: F = 25 (cube-root zone), then 450 and 900 (beyond \u221an): prime', { x: 960, y: 175, size: 34 });
  s.play(LP.fadeIn(tn));
  s.badge('PROVED', 'toolbox: forced factors');

  /* 9.8 how often a prime gets a full proof */
  s.clear();
  s.title('For a prime: how often is the proof complete?');
  s.say('For a prime, {@k}k random bases reach the full power of every q with probability at least one over zeta of k: {@pc}sixty-one percent for two bases, eighty-three for three. {@luc}Then the forced modulus is all of n minus one: a Lucas proof.');
  const z1 = LP.tex(String.raw`P(\text{full } q\text{-part})=1-q^{-k},\qquad P(\text{all } q)\ \ge\ \prod_{q}\big(1-q^{-k}\big)=\frac{1}{\zeta(k)}`, { x: 960, y: 300, size: 58 });
  s.play(LP.write(z1, { dur: 1.8 }));
  const zb = [[2, .6079], [3, .8319]].map(([k, v], i) => LP.progress({ x: 1040, y: 520 + i * 140, w: 900, h: 56, value: v, fill: LAD, label: `${k} bases: 1/\u03b6(${k})`, size: 38, showValue: true, fmt: x => x.toFixed(4) }));
  s.play(LP.stagger(.4, zb.map(b => LP.create(b, { dur: 1 }))), { at: 'pc', offset: -.4 });
  const lu = LP.text('<L>F = n \u2212 1: the ladders have become a Lucas certificate</L>', { x: 960, y: 830, size: 40 });
  s.play(LP.fadeIn(lu, { from: 'up' }), { at: 'luc', offset: -.2 });
  s.badge('PROVED', 'q-parts independent');

  /* 9.9 the catch: factor n - 1 */
  s.clear();
  s.title('The catch');
  s.say('The catch: to stack the forced modulus, you must factor n minus one; {@sm}otherwise the rescue sees only its small, smooth part. {@wo}Without periods, the rescue is the n minus one method plus a slightly sharper Miller-Rabin.');
  const bar = [[2, 120], [3, 90], [5, 80], [7, 70], [11, 60]].map(([q, w], i, a) => { const x0 = 160 + a.slice(0, i).reduce((s, z) => s + z[1] + 6, 0); return [LP.rect({ x: x0 + w / 2, y: 470, w, h: 110, r: 8, fill: U.rgba(LAD, .5), stroke: LAD, width: 2 }), LP.text(`<L>${q}\u2026</L>`, { x: x0 + w / 2, y: 470, size: 32, weight: 700 })]; });
  const grey = LP.rect({ x: 1270, y: 470, w: 1220, h: 110, r: 8, fill: U.rgba(C.dim, .2), stroke: C.dim, width: 2, dash: [10, 8] });
  const gl2 = LP.text('<dim>unfactored part of n \u2212 1</dim>', { x: 1270, y: 470, size: 38 });
  const nl2 = LP.tex(String.raw`\cn{n}-1`, { x: 960, y: 330, size: 56 });
  s.play(LP.write(nl2), LP.stagger(.15, bar.map(b => LP.fadeIn(b, { from: 'up', dur: .4 }))), LP.fadeIn(grey, gl2).delay(.6));
  const run = LP.text('<L>ladders runnable only for the small primes found by trial division</L>', { x: 960, y: 640, size: 38 });
  s.play(LP.fadeIn(run, { from: 'up' }), { at: 'sm', offset: -.3 });
  const cap = LP.text('without <L>L</L>:  the <n>N</n> \u2212 1 method  +  a sharper Miller\u2013Rabin', { x: 960, y: 800, size: 46, weight: 600, bg: U.rgba(C.n, .1), pad: 20 });
  s.play(LP.fadeIn(cap, { scale: .9 }), { at: 'wo', offset: -.3 });
  s.badge('PROVED', 'logical');

  /* 9.10 the combined index */
  s.clear();
  s.title('With periods: the combined index');
  s.say('Now let the periods be known in two or three bases. {@d}The combined index is n minus one over the least common multiple of the periods. {@c}For a composite it is a multiple of d lambda, at least four, in a finite row. {@p}For primes, it is often one.');
  const d1 = LP.tex(String.raw`\cd{d}_{B}(\cn{n})=\frac{\cn{n}-1}{\operatorname{lcm}_{\cb{b}\in B}\,\cL{L}_{\cb{b}}(\cn{n})}`, { x: 960, y: 330, size: 74 });
  const d2 = LP.tex(String.raw`\cn{n}\ \text{composite}:\quad \cd{d}_{\lam}(\cn{n})\ \mid\ \cd{d}_{B}(\cn{n}),\qquad \cd{d}_{B}\ge 4`, { x: 960, y: 560, size: 60 });
  const d3 = LP.text('<dim>(rows 1, 2, 3 are empty: paper A)</dim>', { x: 960, y: 650, size: 32 });
  const d4 = LP.text('for primes: index <d>1</d> is common', { x: 960, y: 780, size: 44 });
  s.play(LP.write(d1, { dur: 1.4 }));
  s.play(LP.write(d2, { dur: 1.4 }), LP.fadeIn(d3).delay(1), { at: 'c', offset: -.3 });
  s.play(LP.fadeIn(d4, { from: 'up' }), { at: 'p', offset: -.2 });
  s.badge('PROVED');

  /* 9.11 prime shares by base set */
  s.clear();
  s.title('Primes with combined index 1');
  s.say('How often? Among all {s:664 000|six hundred sixty-four thousand} primes below ten million, {@b2}base two alone gives index one for about thirty-seven percent. {@b23}Bases two and three give seventy percent; {@b235}two, three and five give eighty-six percent, with no index above fifty-six.');
  const sets = [['{10}', [.3745, .7214, .9842]], ['{2}', [.3739, .7211, .9829]], ['{2, 3}', [.6976, .9426, .99982]], ['{2, 10}', [.7003, .9413, .99980]], ['{2, 3, 5}', [.8573, .9878, 1]], ['{2, 3, 10}', [.8573, .9878, 1]]];
  const BA = LP.axes({ x: 900, y: 560, w: 1300, h: 600, xr: [.4, 6.6], yr: [0, 1], ystep: .2, size: 28, ylabel: 'share of primes', yfmt: v => v.toFixed(1), xfmt: () => '' });
  const bcols = [C.n, C.d, LAD];
  const bdat = []; sets.forEach(([, v], i) => v.forEach((y, j) => bdat.push({ x: i + 1 + (j - 1) * .26, x0: i + 1 + (j - 1) * .26 - .11, x1: i + 1 + (j - 1) * .26 + .11, y, color: bcols[j] })));
  const BB = BA.bars(bdat, { labels: false });
  const xl = sets.map(([nm], i) => LP.text(`<base>${nm}</base>`, { x: BA.p(i + 1, 0)[0], y: BA.p(i + 1, 0)[1] + 34, size: 32 }));
  const leg = LP.text('<n>\u25a0</n> index 1    <d>\u25a0</d> index \u2264 3    <L>\u25a0</L> index \u2264 64', { x: 900, y: 215, size: 34 });
  const pl = [.373956, .697501, .856540].map((v, i) => BA.plot(() => v, { color: C.text, width: 2.5, dash: [8, 8] }));
  const pll = [.373956, .697501, .856540].map((v, i) => LP.text(`<dim>rank ${i + 1}: ${v}</dim>`, { x: 1580, y: BA.p(6.6, v)[1], size: 28, anchor: 'l' }));
  s.play(LP.create(BA, { dur: .6 }), LP.fadeIn(xl, leg));
  s.play(LP.create(BB, { dur: 2.4 }), { at: 'b2', offset: -.5 });
  s.play(LP.create(pl, { lag: .3, dur: .6 }), LP.fadeIn(pll, { lag: .3 }), { at: 'b23', offset: -.3 });
  const mx = LP.text('<L>{2, 3, 5}: no index above 56</L>', { x: BA.p(5.5, .5)[0], y: BA.p(5.5, .5)[1], size: 34, weight: 600, bg: '#141f36', pad: 12 });
  s.play(LP.fadeIn(mx, { from: 'up' }), { at: 'b235', offset: .3 });
  s.badge('COMPUTED', 'c07; densities: LITERATURE (GRH)');

  /* 9.12 - 9.13 the funnel */
  s.clear();
  s.title('The funnel, below 2 \u00b7 10\u2079');
  const ST = [['Fermat, base 2', 7536], ['strong (q = 2)', 1681], ['q \u2208 {2, 3}', 1098], ['q \u2208 {2, 3, 5}', 981], ['all q (overpseudoprimes)', 872], ['all q, bases 2 and 3', 20], ['all q, bases 2, 3, 5', 1], ['lcm of periods \u2264 n\u00b9\u141f\u00b3', 0]];
  const FX = 640, FY0 = 190, FDY = 96, FW = 760; const wOf = c => c > 0 ? Math.max(60, FW * Math.log10(c + 1) / Math.log10(7537)) : 30;
  const NP = 140, rnd = U.rng(9); const parts = U.range(NP).map(i => ({ x: rnd() - .5, life: 0, side: rnd() < .5 ? -1 : 1, sp: .6 + rnd() * .8 }));
  { const keep = ST.map(([, c]) => c / 7536); parts.forEach((p, i) => { let L = 0; for (let k = 1; k < ST.length; k++) if (i / NP < keep[k] || (k <= 6 && i === 0 && ST[k][1] > 0)) L = k; p.life = L; }); }
  const funnel = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha;
    for (let k = 0; k < ST.length; k++) { const u = U.clamp(p.slabs - k); if (u <= 0) break; const w = wOf(ST[k][1]) * LP.ease.out(u), y = FY0 + k * FDY - 540; ctx.globalAlpha = A * u; g.panel(ctx, FX - 960 - w / 2, y - 26, w, 52, { r: 14, fill: U.rgba(k >= 5 ? LAD : C.bad, .2 + .05 * k), stroke: k >= 5 ? LAD : U.rgba(C.bad, .8) });
      g.text(ctx, `${ST[k][0]}:  <b>${U.fmt(ST[k][1])}</b>`, FX - 960 + FW / 2 + 40, y, { size: 34, anchor: 'l', color: k >= 5 ? LAD : C.text }); }
    ctx.globalAlpha = A;
    for (const q of parts) { const yy = p.flow; if (yy <= 0) continue; const top = FY0 - 540 - 40; let y = top + yy * FDY * (q.sp * .25 + .75); const kk = (y - (FY0 - 540)) / FDY; const k = Math.max(0, Math.min(ST.length - 1, Math.round(kk)));
      let x = FX - 960 + q.x * wOf(ST[Math.min(k, ST.length - 1)][1]) * .8; let col = C.n, a = 1;
      if (kk > q.life + .3) { const over = kk - q.life - .3; x = FX - 960 + q.x * wOf(ST[q.life][1]) * .8 + q.side * (over * 160 + 40); y = FY0 - 540 + (q.life + .3) * FDY + over * over * 160; col = C.bad; a = Math.max(0, 1 - over * .9); }
      if (kk > ST.length - .5 && q.life >= ST.length - 1) a = 0; if (a <= 0 || y > 470) continue; ctx.globalAlpha = A * a; g.dot(ctx, x, y, 6, col); }
    ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1700, h: 900, slabs: 0, flow: 0 });
  ST.forEach(([l, c]) => LP.layoutText(`${l}:  <b>${U.fmt(c)}</b>`, { size: 34 }));
  s.say('Finally the funnel, on all odd composites below two billion. {@f}Base two Fermat lets through {s:7536|seven thousand five hundred thirty-six}. {@s}The strong test keeps {s:1681|sixteen hundred eighty-one}, {@q3}ladders for two and three {s:1098|one thousand ninety-eight}, {@q5}adding five {s:981|nine hundred eighty-one}, {@all}all ladders {s:872|eight hundred seventy-two}.');
  s.play(LP.fadeIn(funnel, { dur: .3 }), funnel.to({ slabs: 1 }, { dur: .6 }));
  s.play(funnel.to({ flow: 1 }, { dur: 1.2, ease: 'linear' }), { at: 'f', offset: -.4 });
  s.play(funnel.to({ slabs: 2 }, { dur: .5 }), funnel.to({ flow: 2.2 }, { dur: 1.2, ease: 'linear' }), { at: 's', offset: -.3 });
  s.play(funnel.to({ slabs: 3 }, { dur: .5 }), funnel.to({ flow: 3.2 }, { dur: 1, ease: 'linear' }), { at: 'q3', offset: -.3 });
  s.play(funnel.to({ slabs: 4 }, { dur: .5 }), funnel.to({ flow: 4.2 }, { dur: 1, ease: 'linear' }), { at: 'q5', offset: -.3 });
  s.play(funnel.to({ slabs: 5 }, { dur: .5 }), funnel.to({ flow: 5.2 }, { dur: 1, ease: 'linear' }), { at: 'all', offset: -.3 });
  const side = LP.text('<dim>below 10\u2079: 5597 \u2192 1282 \u2192 835 \u2192 747 \u2192 663</dim>', { x: 640, y: 950 - 20, size: 30 });
  s.play(LP.fadeIn(side));
  s.badge('COMPUTED', 'two independent programs agree below 10\u2079');
  s.say('Add a second base, three, with all its ladders: {@tw}twenty survivors, the first {s:5 173 601|five million one hundred seventy-three thousand six hundred and one}. {@th}Add a third base, five: one survivor, {s:960 946 321|nine hundred sixty million nine hundred forty-six thousand three hundred twenty-one}. {@none}None survives the size step.');
  s.play(funnel.to({ slabs: 6 }, { dur: .5 }), funnel.to({ flow: 6.2 }, { dur: 1.2, ease: 'linear' }), { at: 'tw', offset: -.3 });
  const f1 = LP.text('<n>5 173 601 = 929 \u00b7 5569</n>', { x: 1500, y: FY0 + 5 * FDY + 44, size: 30, anchor: 'l' });
  s.play(LP.fadeIn(f1));
  s.play(funnel.to({ slabs: 7 }, { dur: .5 }), funnel.to({ flow: 7.2 }, { dur: 1.2, ease: 'linear' }), { at: 'th', offset: -.3 });
  const f2 = LP.text('<n>960 946 321 = 11717 \u00b7 82013</n>', { x: 1500, y: FY0 + 6 * FDY + 44, size: 30, anchor: 'l' });
  s.play(LP.fadeIn(f2));
  s.play(funnel.to({ slabs: 8 }, { dur: .5 }), funnel.to({ flow: 8.6 }, { dur: 1.2, ease: 'linear' }), { at: 'none', offset: -.3 });
  const alt = LP.text('<dim>third base 10 instead of 5: 1 survivor, 1 157 839 381 = 24061 \u00b7 48121</dim>', { x: 640, y: 950 - 20, size: 30 });
  s.play(LP.replace(side, alt));
  if (NT.factorString(5173601) !== '929 \u00b7 5569' || NT.factorString(960946321) !== '11717 \u00b7 82013' || NT.factorString(1157839381) !== '24061 \u00b7 48121') throw new Error('survivors');

  /* 9.14 the first survivor falls to the cube-root step */
  s.clear();
  s.title('The first survivor, and the size step');
  s.say('Look at the first survivor. {@lcm}The least common multiple of its two periods is nine hundred twenty-eight, above the cube root. {@dig}In base nine hundred twenty-eight its digits are six, seven, one. {@sq}Seven squared minus twenty-four is twenty-five, a square, {@out}and out fall nine twenty-nine and fifty-five sixty-nine.');
  if (6 * 928 * 928 + 7 * 928 + 1 !== 5173601 || NT.order(2, 5173601) !== 464 || NT.order(3, 5173601) !== 928) throw new Error('5173601');
  const o1 = LP.tex(String.raw`\operatorname{lcm}(\cL{464},\cL{928})=\cL{928}\ >\ \sqrt[3]{\cn{5173601}}\approx 173`, { x: 960, y: 250, size: 56 });
  s.play(LP.write(o1, { dur: 1.4 }));
  const od = ['6', '7', '1'].map((v, i) => { const x = 960 + (i - 1) * 230, y = 470; return [LP.rect({ x, y, w: 200, h: 150, r: 18, fill: '#101a30', stroke: C.base, width: 3 }), LP.tex(v, { x, y, size: 70 }), LP.tex([String.raw`\cL{928}^{2}`, String.raw`\cL{928}^{1}`, String.raw`\cL{928}^{0}`][i], { x, y: y - 110, size: 38, color: C.dim })]; });
  const w1 = LP.tex(String.raw`\cn{5173601}=6\cdot 928^{2}+7\cdot 928+1`, { x: 960, y: 650, size: 56 });
  s.play(LP.stagger(.12, od.map(o => LP.fadeIn(o, { from: 'up' }))), LP.write(w1, { dur: 1.1 }), { at: 'dig', offset: -.4 });
  const w2 = LP.tex(String.raw`7^{2}-4\cdot 6=25=5^{2},\qquad a,b=\tfrac{7\pm5}{2}=6,\,1`, { x: 960, y: 770, size: 56 });
  s.play(LP.write(w2, { dur: 1.3 }), { at: 'sq', offset: -.3 });
  const w3 = LP.tex(String.raw`6\cdot 928+1=\cn{5569},\qquad 1\cdot 928+1=\cn{929}`, { x: 960, y: 880, size: 56 });
  s.play(LP.write(w3, { dur: 1.1 }), { at: 'out', offset: -.4 });
  s.badge('COMPUTED', 'c08');

  /* 9.14a / 9.14b  (coordinator's addendum) how far does each test reach: the least escapers */
  s.clear();
  s.title('How far does each test reach?');
  const E = (typeof NTDATA !== 'undefined' && NTDATA.escapers) || null;
  const key = bs => bs.slice().sort((a, b) => a - b).join('-');
  const look = bs => E ? (bs.length === 1 ? E.single : bs.length === 2 ? E.pair : E.triple)[key(bs)] : [1, 1, 1, 1, 1];
  const rowsE = [['{2}', look([2])], ['{2, 3}', look([2, 3])], ['{2, 3, 5}', look([2, 3, 5])], ['{13, 17, 37}', look([13, 17, 37])], ['best pair: {31, 73} \u2192 {13, 29}', [E ? E.best.pair[0].n : 1, 0, 0, 0, E ? E.best.pair[4].n : 1]], ['best triple: {2, 7, 61} \u2192 {3, 5, 10}', [E ? E.best.triple[0].n : 1, 0, 0, 0, E ? E.best.triple[4].n : 1]]];
  if (E && (rowsE[0][1][4] !== 2047 || rowsE[1][1][0] !== 1373653 || rowsE[1][1][4] !== 5173601 || rowsE[2][1][0] !== 25326001 || rowsE[2][1][4] !== 960946321 || rowsE[3][1][4] !== 2094177403 || rowsE[4][1][0] !== 9080191 || rowsE[4][1][4] !== 39371141 || rowsE[5][1][0] !== 4759123141 || rowsE[5][1][4] !== 174460968067)) throw new Error('escapers data');
  const EX0 = 560, EW = 1100, exX = v => EX0 + (Math.log10(v) - 3) / 9 * EW, EY = i => 290 + i * 88;
  const eax = LP.custom((ctx, p) => { const A = ctx.globalAlpha; ctx.globalAlpha = A * p._draw; for (let e = 3; e <= 12; e++) { const x = exX(10 ** e) - 960; g.line(ctx, x, -290, x, 230, { color: C.faint, width: 1.5 }); g.text(ctx, '10' + U.sup(e), x, 262, { size: 30, color: C.dim }); } g.text(ctx, '<dim>the least composite that slips through (log scale)</dim>', exX(10 ** 7.5) - 960, 304, { size: 30 }); ctx.globalAlpha = A; }, { x: 960, y: 540, w: 1400, h: 900 });
  LP.layoutText('<dim>the least composite that slips through (log scale)</dim>', { size: 30 });
  const ebar = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha;
    rowsE.forEach(([nm, v], i) => { const y = EY(i) - 540; const u1 = U.clamp(p.k1 * 6 - i * .6) , u2 = U.clamp(p.k2 - i); const xs = exX(v[0]) - 960, xa = exX(v[4]) - 960, x0 = exX(1e3) - 960;
      if (u1 <= 0) return; ctx.globalAlpha = A * U.clamp(u1 * 2); g.text(ctx, `<base>${nm}</base>`, x0 - 24, y, { size: 30, anchor: 'r' });
      ctx.globalAlpha = A; const w1 = (xs - x0) * LP.ease.out(u1); g.panel(ctx, x0, y - 24, Math.max(4, w1), 48, { r: 10, fill: U.rgba(C.base, .55) });
      if (u2 > 0) { const w2 = (xa - xs) * LP.ease.out(u2); if (w2 > 1) g.panel(ctx, xs, y - 24, w2, 48, { r: 10, fill: U.rgba(LAD, .75) }); }
      const xv = u2 > .95 ? xa : xs; const val = u2 > .95 ? v[4] : v[0]; if (u1 > .95) g.text(ctx, U.fmt(val), Math.max(xs, u2 > .95 ? xa : xs) + 14, y, { size: 30, anchor: 'l', color: u2 > .95 ? LAD : C.text, weight: 600 }); void xv; });
    ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1700, h: 900, k1: 0, k2: 0 });
  rowsE.forEach(([nm, v]) => { LP.layoutText(`<base>${nm}</base>`, { size: 30 }); });
  const lgE = LP.text('<base>\u25a0</base> strong test (k = 1)     <L>\u25a0</L> all ladders', { x: 960, y: 205, size: 34 });
  s.say('How far does each test reach? Look for the smallest composite that slips through. {@two}With base two alone, it is {s:2047|two thousand and forty-seven}, however many ladders we climb.');
  s.play(LP.create(eax, { dur: .8 }), LP.fadeIn(lgE));
  s.play(ebar.to({ k1: 1 / 6 * 1.05 }, { dur: .9 }), { at: 'two', offset: -.4 });
  s.play(ebar.to({ k2: 1 }, { dur: .6 }));
  s.say('{@t3}With bases two and three, the strong test first fails near one point four million; {@l3}with the ladders, at five point two million. {@t5}With two, three and five, the reach grows from twenty-five million {@l5}to nine hundred and sixty million.');
  s.play(ebar.to({ k1: 2 / 6 * 1.05 + .05 }, { dur: .9 }), { at: 't3', offset: -.3 });
  s.play(ebar.to({ k2: 2 }, { dur: 1 }), { at: 'l3', offset: -.3 });
  s.play(ebar.to({ k1: 3 / 6 * 1.05 + .1 }, { dur: .9 }), { at: 't5', offset: -.3 });
  s.play(ebar.to({ k2: 3 }, { dur: 1 }), { at: 'l5', offset: -.3 });
  s.play(ebar.to({ k1: 1.2 }, { dur: 1.2 }));
  s.badge('COMPUTED', 'complete search below 10\u00b9\u00b2');
  /* 9.14b in three short blocks: the author's example, the best bases, the shape of the escapers */
  s.say('The author\u2019s example, thirteen, seventeen and thirty-seven, {@ex}reaches two point one billion. {@pick}And if we may pick any three bases, primes below one hundred or ten, {@sb}the strong test reaches four point eight billion with two, seven and sixty-one.');
  if (2094177403 !== 32359 * 64717 || 64717 !== 2 * (32359 - 1) + 1 || 5173601 !== 929 * 5569 || 174460968067 !== 208843 * 835369 || 835369 !== 4 * (208843 - 1) + 1) throw new Error('escaper shapes');
  const sh0 = LP.tex(String.raw`2\,094\,177\,403=\cn{32359}\cdot\cn{64717},\qquad 64717=2\cdot(32359-1)+1`, { x: 960, y: 905, size: 44 });
  const sh1 = LP.tex(String.raw`5\,173\,601=\cn{929}\cdot\cn{5569},\qquad 5569=6\cdot(929-1)+1`, { x: 960, y: 905, size: 44 });
  const sh2 = LP.tex(String.raw`174\,460\,968\,067=\cn{208843}\cdot\cn{835369},\qquad 835369=4\cdot(208843-1)+1`, { x: 960, y: 905, size: 44 });
  const hlr = i => LP.rect({ x: 955, y: EY(i), w: 1810, h: 70, r: 12, fill: U.rgba(C.n, .08), stroke: U.rgba(C.n, .7), width: 2.5 });
  const h3 = hlr(3), h5 = hlr(5);
  s.play(LP.create(h3, { dur: .6 }));
  s.play(ebar.to({ k2: 4 }, { dur: 1 }), LP.indicate(h3, { color: null, scale: 1.02, dur: 1.2 }), { at: 'ex', offset: -.3 });
  s.play(LP.write(sh0, { dur: 1.2 }));
  s.play(LP.fadeOut(h3, { dur: .4 }), LP.create(h5, { dur: .6 }), ebar.to({ k2: 5 }, { dur: .8 }), { at: 'pick', offset: -.3 });
  s.play(LP.indicate(h5, { color: C.base, scale: 1.02 }), { at: 'sb', offset: -.2 });
  s.say('{@lb}The ladders reach one hundred and seventy-four billion, with three, five and ten. {@shape}Every one of these escapers has the same shape: two primes, p, and a small multiple of p minus one, plus one.');
  s.play(ebar.to({ k2: 6 }, { dur: 1.4 }), LP.indicate(h5, { color: null, scale: 1.02 }), { at: 'lb', offset: -.2 });
  s.play(LP.replace(sh0, sh1, { dur: .8 }), { at: 'shape', offset: -.3 });
  s.play(LP.replace(sh1, sh2, { dur: .8 }), { at: 'shape', offset: 3.2 });
  s.say('{@more}More bases help more than more ladders. {@free}But once the primes of n minus one are known, the ladders are almost free.');
  const fm = LP.text('<L>one more base: \u00d7 several hundred to several thousand    one more ladder: \u00d7 4 to 37</L>', { x: 960, y: 205, size: 32 });
  s.play(LP.replace(lgE, fm), LP.fadeOut(h5, { dur: .4 }));
  s.play(LP.indicate(fm, { color: LAD, scale: 1.05 }), { at: 'free', offset: -.2 });

  /* 9.15 the verdict */
  s.clear();
  s.title('The verdict');
  s.say('So the verdict is plain. {@with}With exact periods in three bases, the test is almost always a proof. {@wo}Without them, it is the n minus one method plus Miller-Rabin for every q: {@apr}the seed of the cyclotomy tests of Adleman, Pomerance and Rumely. {@price}The price is the periods.');
  const vL = LP.note('<b>with L in 2\u20133 bases</b>\nindex 1 for 70\u201386 % of primes\ncomposites forced into finite rows', { x: 520, y: 470, w: 760, title: 'PERIODS KNOWN', color: LAD, size: 38 });
  const vR = LP.note('<b>without L</b>\nN \u2212 1 method + q-ladders\n<dim>ladders: Grau, Oller-Marc\u00e9n, Sadornil; Castillo et al.\nalso: APR\u2013CL cyclotomy test; BPSW in practice</dim>', { x: 1400, y: 470, w: 760, title: 'PERIODS UNKNOWN', color: C.d, size: 38 });
  s.play(LP.create(vL, { dur: .8 }));
  s.play(LP.create(vR, { dur: .8 }), { at: 'wo', offset: -.3 });
  s.play(LP.indicate(vR, { color: null, scale: 1.03, dur: 1.2 }), { at: 'apr', offset: -.2 });
  s.badge('LITERATURE', 'generalized Miller tests; cyclotomy tests');
  const price = LP.text('<n>the price is the periods</n>', { x: 960, y: 800, size: 56, weight: 700 });
  s.play(LP.fadeIn(price, { scale: .8 }), { at: 'price', offset: -.3 });
  s.play(LP.fadeOut(vL, { dur: .4 }));
  const cf = L2.caseFile(7, { add: true, y: 562, h: 744 });
  s.play(cf.show());
  s.play(cf.add());

  /* Activity A8: Rescue lab */
  const QS = { '2': [2], '2,3': [2, 3], '2,3,5': [2, 3, 5], '2,3,5,7': [2, 3, 5, 7], '2..13': [2, 3, 5, 7, 11, 13], 'all q | n\u22121': null };
  s.activity({
    id: 'rescue-lab', title: 'Rescue lab',
    prompt: '<b>liars</b> \u00b7 <b>tower</b> (forced modulus of a prime) \u00b7 <b>escapers</b> (least composite passing your bases). For <n>n</n> = 4681, base 2: which single q catches the liar?',
    controls: [
      { type: 'buttons', id: 'mode', label: 'mode', options: ['liars', 'tower', 'escapers'], value: 'liars' },
      { type: 'number', id: 'n', label: '<n>n</n>', min: 9, max: 20000, value: 4681 },
      { type: 'buttons', id: 'pre', label: 'preset n', options: ['typed', '91', '561', '2047', '4681', '15841'], value: 'typed' },
      { type: 'buttons', id: 'qs', label: 'ladders', options: Object.keys(QS), value: '2,3' },
      { type: 'number', id: 'b1', label: 'bases <base>b\u2081</base>', min: 2, max: 97, value: 2 },
      { type: 'number', id: 'b2', label: '<base>b\u2082</base> (0 = none)', min: 0, max: 97, value: 3 },
      { type: 'number', id: 'b3', label: '<base>b\u2083</base> (0 = none)', min: 0, max: 97, value: 0 },
    ],
    demoHeight: 300,
    demo: (d, v) => {
      const n = v.pre === 'typed' ? v.n : Number(v.pre); const bases = [v.b1, v.b2, v.b3].filter(b => b >= 2);
      if (v.mode === 'escapers') {
        const k = { '2': 0, '2,3': 1, '2,3,5': 2, '2,3,5,7': 3 }[v.qs] === undefined ? 4 : { '2': 0, '2,3': 1, '2,3,5': 2, '2,3,5,7': 3 }[v.qs]; const vals = E ? look(bases.slice(0, 3)) : null;
        if (!vals) { d.add(LP.text('this base set is not in the table: use bases among 2, 3, 5, 7, 10, 11, \u2026, 97 (primes below 100 and 10)', { x: 960, y: 540, size: 40, maxWidth: 1600 })); return; }
        const m = vals[k]; d.add(LP.text(`bases {${bases.join(', ')}}, ${['1 ladder (strong test)', '2 ladders', '3 ladders', '4 ladders', 'all ladders'][k]}: least escaper`, { x: 960, y: 200, size: 44 }));
        d.play(LP.fadeIn(LP.text(`<n>${U.fmt(m)}</n> = ${NT.factorString(m)}`, { x: 960, y: 400, size: 80, weight: 700 }), { scale: .7 }));
        const pr = bases.map(b => NT.ladderProfile(m, b, { noOrder: true })); d.add(LP.text(pr.map(p => `base ${p.b}: ` + p.perQ.slice(0, 6).map(x => `q=${x.q} ${x.pass ? '\u2713' : '\u2717'}`).join('  ')).join('\n'), { x: 960, y: 680, size: 34, align: 'center' }));
        d.add(LP.text(`k = 1, 2, 3, 4, all:  ${vals.map(x => U.fmt(x)).join('  \u2192  ')}`, { x: 960, y: 900, size: 34, color: C.dim }));
        return;
      }
      if (v.mode === 'tower') {
        if (!NT.isPrime(n)) { d.add(LP.text(`<n>${n}</n> is composite; the tower is for a prime n (try 1801, 8191, 2113)`, { x: 960, y: 540, size: 46 })); return; }
        const res = NT.rescue(n, bases); let acc = 1; const H0 = 940, top = 180; const yv = x => H0 - Math.log10(Math.max(1, x)) / Math.log10(n) * (H0 - top);
        d.add(LP.line([150, yv(Math.sqrt(n))], [1770, yv(Math.sqrt(n))], { color: C.n, width: 5 }), LP.line([150, yv(Math.cbrt(n))], [1770, yv(Math.cbrt(n))], { color: C.n, width: 3, dash: [12, 8] }), LP.text(`\u221an \u2248 ${Math.sqrt(n).toFixed(1)}`, { x: 1770, y: yv(Math.sqrt(n)) - 26, size: 30, anchor: 'r', color: C.n }), LP.text(`\u221bn \u2248 ${Math.cbrt(n).toFixed(1)}`, { x: 1770, y: yv(Math.cbrt(n)) - 26, size: 30, anchor: 'r', color: C.n }));
        res.profiles.forEach((p, i) => { acc = NT.lcm(acc, p.forced); const r = LP.rect({ x: 420 + i * 420, y: (H0 + yv(acc)) / 2, w: 240, h: Math.max(6, H0 - yv(acc)), r: 8, fill: U.rgba(LAD, .45), stroke: LAD, width: 3 }); d.play(LP.fadeIn(r, { from: 'down' }), LP.fadeIn(LP.text(`base ${p.b}: F = ${acc}`, { x: 420 + i * 420, y: Math.max(200, yv(acc) - 30), size: 34 }))); });
        d.add(LP.text(res.verdict === 'prime' ? `<L>proved prime: ${res.how}</L>` : res.how, { x: 960, y: 1010, size: 30, maxWidth: 1800 }));
        return;
      }
      if (NT.isPrime(n) || n % 2 === 0) { d.add(LP.text(`<n>${n}</n> is ${n % 2 ? 'prime' : 'even'}: choose an odd composite`, { x: 960, y: 540, size: 50 })); return; }
      const LLs = NT.ladderLiars(n); const qs = QS[v.qs] === null ? LLs.qs : QS[v.qs].filter(q => LLs.qs.includes(q));
      const keep = new Set(LLs.fermat.filter(b => qs.every(q => LLs.perQ[q].includes(b)))); const F = new Set(LLs.fermat);
      const R = 400, r = Math.max(4, Math.min(14, R * Math.PI / n * .9));
      const ring = L2.ring({ n, R, r, x: 700, y: 540, fade: 0, fill: (i, p) => { if (U.gcd(i, n) !== 1) return '#2c3750'; if (!F.has(i)) return U.rgba(C.phi, .45); return keep.has(i) ? C.bad : U.mix(C.bad, '#2c3750', p.fade); } });
      d.add(ring); d.play(ring.to({ fade: 1 }, { dur: 1.4 }));
      bases.forEach(b => { if (b < n && U.gcd(b, n) === 1) { const [x, y] = ring.pt(b % n); d.add(LP.circle({ x, y, r: r + 10, stroke: C.base, width: 4 })); } });
      const res = NT.rescue(n, bases.filter(b => b < n), { qs: qs, noOrder: false });
      d.add(LP.text(`<n>${n} = ${NT.factorString(n)}</n>`, { x: 1480, y: 240, size: 64, weight: 700 }), LP.text(`Fermat liars: <bad>${LLs.fermat.length}</bad>\nafter q \u2208 {${qs.join(', ')}}: <bad>${keep.size}</bad>`, { x: 1480, y: 450, size: 56, align: 'center' }),
        LP.text(res.verdict === 'composite' ? `<L>bases {${bases.join(', ')}}: caught</L>\n<dim>${res.how}</dim>` : `<bad>bases {${bases.join(', ')}}: n slips through</bad>`, { x: 1480, y: 720, size: 48, align: 'center', maxWidth: 820 }));
    },
    readout: v => {
      const n = v.pre === 'typed' ? v.n : Number(v.pre); if (v.mode !== 'liars' || NT.isPrime(n) || n % 2 === 0) return v.mode === 'liars' ? '' : 'live: NT.rescue, NT.ladderProfile';
      const f = NT.factor(n), k = f.length; const LLs = NT.ladderLiars(n); const qs = QS[v.qs] === null ? LLs.qs : QS[v.qs].filter(q => LLs.qs.includes(q));
      let pred = NT.fermatLiarCount(n); for (const q of qs) { const a = NT.v(q, n - 1), ai = f.map(([p]) => NT.v(q, p - 1)), nu = Math.min(a, ...ai); let num = 1; for (let j = 1; j <= nu; j++) num += NT.phi(q ** j) ** k; let den = 1; for (const x of ai) den *= q ** Math.min(a, x); pred = pred * num / den; }
      const brute = LLs.fermat.filter(b => qs.every(q => LLs.perQ[q].includes(b))).length;
      let G = n - 1; for (const [p] of f) G = NT.gcd(G, p - 1); const allF = NT.divisors(G).reduce((s, L) => s + NT.phi(L) ** k, 0);
      return `survivors of q \u2208 {${qs.join(', ')}}: counted <bad>${brute}</bad>, formula 9.5 <bad>${Math.round(pred)}</bad> \u00b7 all q: counted ${LLs.all.length}, \u03a3 \u03c6(L)^k = ${allF} \u00b7 share ${(LLs.all.length / NT.phi(n)).toFixed(4)} ${LLs.all.length / NT.phi(n) <= 1 / 6 + 1e-12 ? '\u2264 1/6' : '> 1/6 (9, 15, 25 only)'}`;
    },
    question: 'For <n>n</n> = 4681 and base 2, which single q catches the liar?',
    choices: ['q = 2', 'q = 3', 'q = 5'], answer: 1,
    feedback: ['No: the 2-ladder starts at 1, a strong pass.', 'Yes: 2\u2075\u00b2\u2070 = 1024 jumps straight to 1, and gcd(1023, 4681) = 31.', 'No: the 5-ladder passes (64 is a root of \u03a6\u2085).'],
  });
});
