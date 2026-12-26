/* Chapter 4 — Remainders that empty whole classes (B4.1 - B4.10, activity A5) */
LP.chapter('04_remainders', { title: 'Remainders that empty whole classes', subtitle: 'a proof in four lines, modulo 3 and 4', kicker: 'Chapter 4' }, s => {
  const { C, util: U } = LP; const L5 = LP.L5; const J = L5.J;
  s.card({ hold: .6 });
  // beads placed next to a residue of a clock: k-th bead at residue r goes outward
  const spot = (clk, r, k, R0) => clk.pt(r, (R0 || clk.props.R) + 88 + k * 58);
  const bead = (x, y, lab, o = {}) => LP.dot(Object.assign({ x, y, r: 18, color: C.n, halo: .6, label: lab, labelSize: 30, labelDir: 'right' }, o));

  // B4.1
  s.title('Class (<d>67</d>, <phi>64</phi>, 1, <n>6</n>): six primes, <phi>j = 64</phi>');
  const tg = L5.tag(['67', '64', '1', '6'], { x: 560, y: 330, k: 4 });
  const ck = LP.clock({ n: 3, R: 170, x: 1380, y: 600, labels: 'in', size: 44, dotR: 40 });
  const B = U.range(6).map(i => bead(1130 + i * 100, 260, `p${'\u2081\u2082\u2083\u2084\u2085\u2086'[i]}`, { labelDir: 'up' }));
  s.say('Sometimes we can declare a class empty without searching at all, {@m}just by looking at remainders modulo three. {@t}Take the class sixty-seven, sixty-four, one, six: six primes, with j equal to sixty-four.');
  s.play(LP.create(ck, { dur: 1 }));
  s.at('m');
  s.play(LP.indicate(ck, { color: C.base, scale: 1.05 }));
  s.at('t');
  s.play(LP.create(tg, { dur: .6 }), LP.growIn(B, { lag: .1 }).delay(.3));
  s.play(LP.stagger(.08, ...B.map(b => LP.shift(b, 0, -14, { dur: .4, ease: 'thereBack' }))));

  // B4.2
  s.say('The first prime must exceed sixty-seven over three, {@a}so every prime is at least twenty-three, and none of them is three. {@b}Three divides neither sixty-seven nor sixty-four. {@c}So every prime sits at one or at two on the clock.');
  const f1 = LP.tex(String.raw`\cn{p_1} > \frac{67}{67-64} = \frac{67}{3} \approx 22.3`, { x: 560, y: 540, size: 54 });
  s.play(LP.write(f1, { dur: 1.2 }));
  const [z0x, z0y] = ck.pt(0);
  const block0 = LP.line([z0x - 50, z0y - 50], [z0x + 50, z0y + 50], { color: C.bad, width: 8 });
  const b0t = LP.text('<bad>3 \u2224 n</bad>', { x: z0x, y: z0y - 80, size: 34 });
  s.at('a');
  s.play(LP.create(block0, { dur: .4 }), LP.fadeIn(b0t));
  const f2 = LP.tex(String.raw`3 \nmid 67, \qquad 3 \nmid 64`, { x: 560, y: 680, size: 54 });
  s.at('b');
  s.play(LP.write(f2, { dur: .9 }));
  const place0 = [1, 1, 1, 2, 2, 2];
  s.at('c');
  s.play(LP.stagger(.15, ...B.map((b, i) => { const k = place0.slice(0, i).filter(r => r === place0[i]).length; const [x, y] = spot(ck, place0[i], k); return LP.moveTo(b, x, y, { dur: .7, ease: 'outBounce' }); })));

  // B4.3 — fact one
  s.say('Fact one. H divides j, and j has no factor three. {@t}If two primes were one modulo three, three would divide two of the p minus ones, {@o}and that overlap would put a three into H. {@a}So at most one prime sits at one. All the others sit at two.');
  const Hb = LP.rect({ x: 560, y: 875, w: 380, h: 150, r: 18, fill: '#16203a', stroke: C.phi, width: 3 });
  const Ht = LP.text('<phi>H</phi>  divides  <phi>64</phi>', { x: 560, y: 900, size: 40 });
  s.play(LP.fadeOut(f1, f2, { dur: .4 }), LP.create(Hb, { dur: .5 }), LP.fadeIn(Ht));
  const t3 = [0, 1].map(i => LP.node({ x: B[i].props.x + 56, y: B[i].props.y - 78, r: 24, label: '3', size: 30, fill: '#26365a', stroke: C.bad }));
  s.at('t');
  s.play(LP.growIn(t3, { lag: .2 }));
  const flash = LP.text('<bad>3 would divide H, but H | 64</bad>', { x: 560, y: 720, size: 40, weight: 600 });
  s.at('o');
  s.play(LP.moveTo(t3[0], 510, 840, { dur: .8 }), LP.moveTo(t3[1], 610, 840, { dur: .8 }));
  s.play(LP.indicate(Hb, { color: C.bad, scale: 1.08 }), LP.fadeIn(flash, { scale: .7 }));
  s.at('a');
  const place1 = [1, 2, 2, 2, 2, 2];
  s.play(LP.fadeOut(t3, { dur: .3 }), LP.stagger(.15, ...[1, 2].map(i => { const k = 3 + (i - 1); const [x, y] = spot(ck, 2, k); return LP.moveTo(B[i], x, y, { dur: .7 }); })));
  const f3 = LP.tex(String.raw`\#\{\, i : \cn{p_i} \equiv 1 \!\!\pmod 3 \,\} \le 1`, { x: 560, y: 560, size: 54 });
  s.play(LP.write(f3, { dur: 1 }), LP.fadeOut(flash, { dur: .4 }));
  s.badge('PROVED', 'paper C, Lemma 3.2');

  // B4.4 — fact two
  s.say('Fact two comes from the Euler equation. {@d}Since d and j carry no factor three, {@n}three divides n minus one exactly when three divides some p minus one: that is, when some prime sits at one.');
  s.play(LP.fadeOut(f3, Hb, Ht, { dur: .4 }));
  const eu = LP.tex(String.raw`\pt{d}{\cd{d}}\,\ph(\cn{n}) = \pt{j}{\cj{j}}\,(\cn{n}-1)`, { x: 560, y: 560, size: 66 });
  s.play(LP.write(eu, { dur: 1 }));
  const nd = LP.text('<dim>no 3</dim>', { x: eu.part('d').box().cx, y: eu.part('d').box().b + 40, size: 30 });
  const nj = LP.text('<dim>no 3</dim>', { x: eu.part('j').box().cx, y: eu.part('j').box().b + 40, size: 30 });
  s.at('d');
  s.play(LP.fadeIn(nd, nj, { from: 'up', lag: .2 }));
  const eu2 = LP.tex(String.raw`\cd{d}\,\prod_i(\cn{p_i}-1) = \cj{j}\,(\cn{n}-1)`, { x: 560, y: 560, size: 60 });
  s.play(LP.morph(eu, eu2, { dur: 1.1 }), LP.fadeOut(nd, nj, { dur: .3 }));
  const lA = LP.text('<n>3 | n \u2212 1</n>', { x: 250, y: 760, size: 40 });
  const lB = LP.text('some <n>p\u1d62 \u2261 1</n> (mod 3)', { x: 705, y: 760, size: 40 });
  const dbl = LP.arrow([365, 760], [495, 760], { color: C.L, both: true, width: 5 });
  s.at('n');
  s.play(LP.fadeIn(lA), LP.create(dbl).delay(.3), LP.fadeIn(lB).delay(.5));
  s.badge('PROVED', 'paper C, Lemma 3.2');

  // B4.5 — the contradiction
  s.say('Now multiply. {@z}If no prime sits at one, n is two to the sixth, which is one, modulo three; so some prime should sit at one. Contradiction. {@o}If one prime sits at one, n is two to the fifth, which is two. Contradiction again.');
  s.play(LP.fadeOut(tg, eu2, lA, lB, dbl, ck, block0, b0t, ...B, { dur: .5 }));
  s.title('Two cases, two contradictions');
  const mk = (x, nOne) => { const c = LP.clock({ n: 3, R: 150, x, y: 520, labels: 'in', size: 40, dotR: 36 }); const bs = U.range(6).map(i => { const r = i < nOne ? 1 : 2; const k = i < nOne ? i : i - nOne; const [px, py] = c.pt(r, 150 + 56 + k * 40); return LP.dot({ x: px, y: py, r: 14, color: C.n, halo: .5 }); }); return { c, bs }; };
  const A = mk(560, 0), Bc = mk(1360, 1);
  const la = LP.text('no prime at 1', { x: 560, y: 200, size: 38, color: C.dim }), lb = LP.text('one prime at 1', { x: 1360, y: 200, size: 38, color: C.dim });
  s.play(LP.create(A.c, { dur: .7 }), LP.create(Bc.c, { dur: .7 }), LP.growIn(A.bs.concat(Bc.bs), { lag: .03 }).delay(.4), LP.fadeIn(la, lb));
  s.at('z');
  s.play(A.c.walk([1, 2, 1, 2, 1, 2, 1], { per: .45, color: C.n }));
  const ra = LP.text('<bad>n \u2261 2\u2076 \u2261 1:  3 | n \u2212 1 \u2014 but no p\u1d62 \u2261 1</bad>', { x: 560, y: 860, size: 34 });
  s.play(LP.fadeIn(ra, { from: 'up' }), LP.indicate(A.c.dot(1), { color: C.bad, scale: 1.4 }));
  s.play(LP.create(LP.cross(A.c, { color: C.bad, width: 8 }), { dur: .4 }));
  s.at('o');
  s.play(Bc.c.walk([1, 2, 1, 2, 1, 2], { per: .45, color: C.n }));
  const rb = LP.text('<bad>n \u2261 2\u2075 \u2261 2:  3 \u2224 n \u2212 1 \u2014 but one p\u1d62 \u2261 1</bad>', { x: 1360, y: 860, size: 34 });
  s.play(LP.fadeIn(rb, { from: 'up' }), LP.indicate(Bc.c.dot(2), { color: C.bad, scale: 1.4 }));
  s.play(LP.create(LP.cross(Bc.c, { color: C.bad, width: 8 }), { dur: .4 }));

  // B4.6 — s must be odd
  s.say('So the number of primes must be odd, {@e}and a six-prime member cannot exist. {@p}The class is empty, proved in four lines, although no computer search ever finished it.');
  s.clear({ dur: .5 });
  const st = LP.text('If  3 \u2224 <n>n</n>\u00b7<d>d</d>\u00b7<phi>j</phi>,  then  <n>s</n> is odd.', { x: 960, y: 260, size: 60, weight: 600 });
  s.play(LP.write(st, { dur: 1.2 }));
  s.badge('PROVED', 'paper C, Cor. 3.3');
  s.play(LP.indicate(st, { color: C.n, scale: 1.05, dur: 1.2 }));
  const tA = L5.tag(['67', '64', '1', '6'], { x: 560, y: 600, k: 4 }), tB = L5.tag(['65', '64', '1', '6'], { x: 1360, y: 600, k: 4, w: 700 });
  s.at('e');
  s.play(LP.create(tA, { dur: .5 }));
  s.at('p');
  s.play(tA.to({ stamp: 1 }, { dur: .5, ease: 'out' }));
  const pB = LP.tex(String.raw`\cn{p_1} > 65`, { x: 1360, y: 760, size: 48 });
  s.play(LP.fadeIn(tB, { from: 'right', dist: 200 }), LP.write(pB).delay(.3));
  s.play(tB.to({ stamp: 1 }, { dur: .5, ease: 'out' }));

  // B4.7 — a member that obeys the rule
  s.say('Here is a real number that obeys the rule: eleven times seventeen times one hundred seven times one hundred seventy-three times one thousand three hundred seventy-three. {@f}Five primes, all at two. {@o}Five is odd, the product is two modulo three, and three does not divide n minus one. No contradiction.');
  s.play(LP.fadeOut(st, tA, tB, pB, { dur: .5 }));
  const c5 = LP.clock({ n: 3, R: 160, x: 1300, y: 560, labels: 'in', size: 44, dotR: 38 });
  const nm = LP.text('<n>4\u2009752\u2009717\u2009761 = 11 \u00b7 17 \u00b7 107 \u00b7 173 \u00b7 1373</n>', { x: 960, y: 200, size: 46 });
  const p5 = [11, 17, 107, 173, 1373].map((p, i) => bead(460, 330 + i * 90, String(p), { labelDir: 'down' }));
  s.play(LP.fadeIn(nm, { from: 'up' }), LP.create(c5, { dur: .8 }));
  s.play(LP.stagger(1.3, ...p5.map(b => LP.par(LP.growIn(b), LP.indicate(b, { color: C.n, scale: 1.4 }).delay(.4)))));
  s.at('f');
  s.play(LP.stagger(.15, ...p5.map((b, k) => { const [x, y] = c5.pt(2, 160 + 64 + k * 56); return LP.moveTo(b, x, y, { dur: .7 }); })));
  s.at('o');
  s.play(c5.walk([1, 2, 1, 2, 1, 2], { per: .45 }));
  const r5 = LP.text('<n>4\u2009752\u2009717\u2009761</n> \u2261 2 (mod 3)    <good>\u2713</good>', { x: 1300, y: 860, size: 40 });
  const t76 = L5.tag(['76', '64', '1', '5'], { x: 560, y: 860, k: 4, w: 600, h: 90, size: 44, labels: 0 });
  s.play(LP.fadeIn(r5, { from: 'up' }), LP.indicate(c5.dot(2), { color: C.L, scale: 1.4 }), LP.create(t76, { dur: .5 }));
  s.play(t76.to({ stamp: 1, stampText: '\u2713 member', stampColor: C.L }, { dur: .5 }));
  s.badge('COMPUTED', 'checks/c3');

  // B4.8 — the rule modulo 4
  s.say('The same reasoning with the prime two gives a second rule. {@r}If s is even, and j has exactly s minus one factors of two, then every prime is three modulo four, and d must be even. {@c}The class ninety-seven, ninety-six, one, six has odd d: it is empty.');
  s.play(LP.fadeOut(c5, nm, p5, r5, t76, { dur: .5 }));
  s.title('The rule modulo 4');
  const c4 = LP.clock({ n: 4, R: 160, x: 400, y: 560, labels: 'in', size: 44, dotR: 38 });
  s.play(LP.create(c4, { dur: .8 }), LP.to([c4.dot(0), c4.dot(2)], { opacity: .25 }, { dur: .6 }).delay(.5));
  const rl = LP.text('<n>s</n> even,  v\u2082(<phi>j</phi>) = <n>s</n> \u2212 1   \u21d2   all <n>p\u1d62</n> \u2261 3 (mod 4)  and  <d>d</d> even', { x: 1180, y: 300, size: 40, weight: 600 });
  const v96 = LP.text('v\u2082(<phi>96</phi>) = 5 = 6 \u2212 1', { x: 1180, y: 380, size: 38, color: C.dim });
  s.at('r');
  s.play(LP.write(rl, { dur: 1.3 }), c4.mark([3], C.n));
  s.play(LP.fadeIn(v96, { from: 'up' }));
  const tags4 = [97, 99, 101].map((d, i) => L5.tag([String(d), '96', '1', '6'], { x: 1180, y: 540 + i * 150, k: 4, w: 640, h: 96, size: 44, labels: i === 0 ? 1 : 0 }));
  s.at('c');
  s.play(LP.stagger(.2, ...tags4.map(t => LP.create(t, { dur: .4 }))));
  s.play(LP.stagger(.35, ...tags4.map(t => t.to({ stamp: 1 }, { dur: .45, ease: 'out' }))));
  s.badge('PROVED', 'paper C, Lemma 3.2(b)');

  // B4.9 — the tally
  s.say('These rules empty five classes that the searches could not finish. {@a}Across all classes they apply to one thousand four hundred forty-eight, and the searches had found every one of those empty, as they must. {@s}A scan of remainders modulo small prime powers found no further obstruction of this kind.');
  s.play(LP.fadeOut(c4, rl, v96, ...tags4, s.titleMob, { dur: .5 }));
  const five = [[65, 64, 1, 6], [67, 64, 1, 6], [97, 96, 1, 6], [99, 96, 1, 6], [101, 96, 1, 6]].map((c, i) => L5.mini(c, { x: 240 + i * 360, y: 170, size: 36 }));
  const ok = five.map(m => LP.text('<good>EMPTY</good>', { x: m.props.x, y: 230, size: 30, weight: 700 }));
  s.play(LP.stagger(.1, ...five.map((m, i) => LP.par(LP.fadeIn(m, { from: 'up' }), LP.fadeIn(ok[i]).delay(.2)))));
  const cA = LP.circle({ x: 760, y: 560, r: 210, stroke: C.d, fill: U.rgba(C.d, .12), width: 3 });
  const cB = LP.circle({ x: 1060, y: 560, r: 250, stroke: C.base, fill: U.rgba(C.base, .12), width: 3 });
  const vA = LP.text('<d>rule (a)</d>\n587', { x: 640, y: 560, size: 38, align: 'center' });
  const vB = LP.text('<base>rule (b)</base>\n1\u2009008', { x: 1180, y: 560, size: 38, align: 'center' });
  const vAB = LP.text('147', { x: 880, y: 560, size: 38, weight: 700 });
  const vU = LP.text('union: <n>1\u2009448</n> classes, all found empty by the searches', { x: 960, y: 860, size: 40 });
  s.at('a');
  s.play(LP.create(cA, { dur: .8 }), LP.create(cB, { dur: .8 }).delay(.2), LP.fadeIn(vA, vB, vAB, { lag: .2 }).delay(.6));
  s.play(LP.fadeIn(vU, { from: 'down' }));
  s.at('s');
  s.play(LP.fadeOut(cA, cB, vA, vB, vAB, { dur: .4 }), LP.to(vU, { y: 340 }, { dur: .6 }));
  const mods = ['2\u2078', '3\u2074', '5\u00b3', '7\u00b2', '11\u00b2', '13\u00b2'].map((m, i) => LP.text(m, { x: 460 + i * 200, y: 560, size: 48, bg: '#16203a', pad: 16, weight: 600 }));
  s.play(LP.stagger(.1, ...mods.map(m => LP.fadeIn(m, { from: 'up' }))));
  const swp = LP.rect({ x: 460, y: 560, w: 150, h: 100, r: 14, fill: U.rgba(C.n, .18), stroke: C.n, width: 3 });
  s.play(LP.fadeIn(swp, { dur: .2 }), LP.to(swp, { x: 1460 }, { dur: 2, ease: 'inOut' }).delay(.2));
  const res = LP.text('classes with no residue pattern: <n>69</n> \u2014 all explained by rules (a), (b)', { x: 960, y: 760, size: 40 });
  s.play(LP.fadeOut(swp, { dur: .3 }), LP.fadeIn(res, { from: 'up' }));
  s.badge('COMPUTED', '1 program');

  // B4.10 — pruning (75, 64, 1, 6)
  s.say('Where the rules cannot empty a class, they still prune it. {@c}In the class seventy-five, sixty-four, one, six, every prime must be two modulo three. {@r}That removes the first prime seven, whose gap is just two, {@t}and the search drops from more than an hour to about a second.');
  s.clear({ dur: .5 });
  s.title('Class (<d>75</d>, <phi>64</phi>, 1, <n>6</n>)');
  const root = LP.node({ x: 960, y: 220, r: 30, label: '(75, 64, 1, 6)', size: 34, stroke: C.text, fill: '#1b2742' });
  const n7 = LP.node({ x: 560, y: 420, r: 56, label: '7', size: 56, stroke: C.n, fill: '#1b2742' });
  const others = U.range(6).map(i => LP.node({ x: 900 + i * 150, y: 420, r: 24, label: '', stroke: C.dim, fill: '#1b2742' }));
  const oth = LP.text('<dim>other first primes</dim>', { x: 1275, y: 490, size: 30 });
  const e7 = LP.line([960, 250], [580, 368], { color: C.dim, width: 3 });
  const eo = others.map(o => LP.line([960, 250], [o.props.x, 396], { color: C.dim, width: 2 }));
  const fan = LP.custom((ctx, p) => { for (let i = 0; i < 90; i++) { const th = -1.1 + 2.2 * i / 89; const L = 160 + 220 * ((i * 37) % 17) / 17; const u = L5.clamp01(p._draw * 1.4 - i / 120); if (u <= 0) continue; ctx.globalAlpha = .5 * u * p.fanA; LP.g.line(ctx, 0, 0, Math.sin(th) * L * u, Math.cos(th) * L * u * .9, { color: C.n, width: 1.5 }); } ctx.globalAlpha = 1; }, { x: 560, y: 470, w: 600, h: 440, fanA: 1 });
  const dlt = LP.tex(String.raw`\cgap{\Delta_1} = 75\cdot 6 - 64 \cdot 7 = 2`, { x: 560, y: 960, size: 44 });
  s.play(LP.growIn(root), LP.create(eo, { dur: .5 }).delay(.2), LP.growIn(others, { lag: .05 }).delay(.4), LP.fadeIn(oth).delay(.6));
  s.at('c');
  s.play(LP.create(e7, { dur: .4 }), LP.growIn(n7).delay(.2), LP.create(fan, { dur: 2 }).delay(.4), LP.write(dlt).delay(.5));
  const plane = LP.rect({ x: 960, y: 140, w: 1700, h: 70, r: 10, fill: U.rgba(C.base, .22), stroke: U.rgba(C.base, .8), width: 2 });
  const planeT = LP.text('<base>p \u2261 2 (mod 3)</base>', { x: 1640, y: 140, size: 34 });
  s.at('r');
  s.play(LP.fadeIn(plane, planeT, { dur: .3 }), LP.to([plane, planeT], { y: 430 }, { dur: 1.4 }));
  const cut7 = LP.line([500, 360], [620, 480], { color: C.bad, width: 7 });
  const why = LP.text('<bad>7 \u2261 1 (mod 3): cut</bad>', { x: 560, y: 300, size: 34 });
  s.play(LP.create(cut7, { dur: .3 }), LP.fadeIn(why), fan.to({ fanA: 0 }, { dur: .8 }), LP.to([n7, e7], { opacity: .3 }, { dur: .8 }), LP.fadeOut(plane, planeT, { dur: .6 }).delay(.4));
  const tw = LP.text('<bad>without:  > 1 h, unfinished</bad>', { x: 1300, y: 700, size: 44, weight: 600 });
  const tw2 = LP.text('<good>with:  \u2248 1 s</good>', { x: 1300, y: 790, size: 44, weight: 600 });
  s.at('t');
  s.play(LP.fadeIn(tw, { from: 'right' }), LP.fadeIn(tw2, { from: 'right' }).delay(.5));
  s.badge('COMPUTED', '2 programs');

  const CARDS = [[65, 64, 1, 6], [67, 64, 1, 6], [69, 64, 1, 6], [97, 96, 1, 6], [98, 96, 1, 6], [76, 64, 1, 5], [66, 64, 1, 6], [101, 96, 1, 6]];
  const VERD = ['a', 'a', 'r', 'b', 'r', 'n', 'r', 'b'];
  const WHY = ['d/(d \u2212 j) = 65 forces p > 65; 3 divides none of n, d, j; s = 6 is even \u2192 empty by (a).', 'p > 22.3, so 3 \u2224 n; 3 \u2224 67, 3 \u2224 64; s even \u2192 empty by (a).', '3 divides d = 69, so (a) does not apply; it forces every prime \u2261 2 (mod 3): restricted.', 'v\u2082(96) = 5 = s \u2212 1 and d = 97 is odd \u2192 empty by (b).', 'v\u2082(96) = s \u2212 1 but d = 98 is even: (b) only forces every prime \u2261 3 (mod 4): restricted.', 's = 5 is odd: neither rule concludes anything \u2014 and indeed the class has the member 4\u2009752\u2009717\u2009761.', '3 divides d = 66: every prime \u2261 2 (mod 3): restricted.', 'v\u2082(96) = 5 = s \u2212 1 and d = 101 is odd \u2192 empty by (b).'];
  const v2 = x => { let k = 0; while (x % 2 === 0) { x /= 2; k++; } return k; };
  s.activity({
    id: 'decide', title: 'Decide the class',
    prompt: 'Pick a class card, look at its numbers, and decide: empty by rule (a) [3 \u2224 n\u00b7d\u00b7j and s even], empty by rule (b) [s even, v\u2082(j) = s \u2212 1, d odd], restricted but not emptied, or no conclusion.',
    controls: [{ type: 'buttons', id: 'c', label: 'card', options: CARDS.map((c, i) => i), names: CARDS.map(c => `(${c.join(',')})`), value: 0 }, { type: 'toggle', id: 'h', label: 'helpers', value: true, names: ['hide', 'show'] }],
    demoHeight: 440,
    demo: (dd, v) => { const c = CARDS[v.c]; const t = L5.tag(c.map(String), { x: 960, y: 230, k: 4, w: 1400, h: 210, size: 104, labels: 0 }); dd.add(t);
      if (v.h) [`d/(d \u2212 j) = ${(c[0] / (c[0] - c[1])).toFixed(2)}`, `3 | d ?  ${c[0] % 3 === 0 ? 'yes' : 'no'}`, `v\u2082(j) = ${v2(c[1])},  s \u2212 1 = ${c[3] - 1}`, `d ${c[0] % 2 ? 'odd' : 'even'},  s ${c[3] % 2 ? 'odd' : 'even'}`].forEach((q, i) => dd.add(LP.text(q, { x: 480 + (i % 2) * 960, y: 560 + Math.floor(i / 2) * 170, size: 80, color: C.text, weight: 600 }))); },
    choices: ['empty by rule (a)', 'empty by rule (b)', 'restricted, not emptied', 'no conclusion'],
    answer: (i, v) => ['a', 'b', 'r', 'n'][i] === VERD[v.c],
    feedback: ['Check: is s even, and does 3 divide none of n, d, j? (open the explanation with Reveal)', 'Check: s even, v\u2082(j) = s \u2212 1, and d odd?', 'Restricted: a hypothesis fails, but residues of the primes are forced.', 'With s odd neither rule says anything.'],
    reveal: CARDS.map((c, i) => `(${c.join(', ')}): ${WHY[i]}`).join('\n'),
    hold: 2,
  });
});
