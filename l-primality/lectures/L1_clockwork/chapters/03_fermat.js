/* Chapter 3: loops. Equal loops on a prime dial, L | p - 1, Fermat's little theorem by shuffling seats and by necklaces. */
LP.chapter('03_fermat', { title: "Loops: Fermat's little theorem", subtitle: 'a prime dial is cut into equal loops' }, s => {
  const { C, util: U, L1, g } = LP; const clamp = U.clamp, FX = L1.FX;
  const shelf = L1.shelf(0); s.add(shelf);
  s.card({ hold: .3 });

  /* ---------------------------------------------------------------- 3.1  thirteen: half the seats untouched */
  const d13 = L1.dial({ n: 13, R: 300 });
  const tA = L1.tape({ str: '076923', x: 1130, y: 330, cell: 64, ch: 82, size: 54 });
  const tB = L1.tape({ str: '153846', x: 1130, y: 450, cell: 64, ch: 82, size: 54, dc: new Array(6).fill(L1.T[1]) });
  const lA = LP.tex(String.raw`\tfrac{1}{\cn{13}} = 0.`, { x: 1110, y: 330, size: 52, anchor: 'r' });
  const lB = LP.tex(String.raw`\tfrac{2}{\cn{13}} = 0.`, { x: 1110, y: 450, size: 52, anchor: 'r' });
  const A = [1, 10, 9, 12, 3, 4], B = [2, 7, 5, 11, 6, 8];
  s.say('Now take thirteen. {@w}One, ten, nine, twelve, three, four, and home. Six ticks. {@e}But six of the twelve seats were never touched. {@p}Pause and predict. If we put the hand on an empty seat, say two, how long will its loop be?');
  s.play(LP.create(d13, { dur: 1 }), LP.fadeIn(lA));
  s.at('w', -.2); s.play(d13.showHand(1, { dur: .3 }), d13.light([1], C.L));
  const runA = d13.run(A.concat([1]), { per: .5, light: C.L, tape: tA, ti: 0 });
  s.play(runA.anim);
  s.at('e'); s.play(d13.seatProp('ss', B, 1.5, { lag: .06, dur: .3 }), d13.light(B, U.rgba(C.n, .45), { lag: .06, dur: .3 }));
  s.play(d13.seatProp('ss', B, 1, { lag: .06, dur: .3 }), d13.light(B, L1.EMPTY, { lag: .06, dur: .3 }));
  s.at('p'); s.play(d13.handTo(2, { dur: .8 }), LP.to(d13.hand, { vis: .55 }, { dur: .5 }), d13.seatProp('ss', [2], 1.5, { dur: .4 }));
  s.predict({ question: 'Put the hand on seat <n>2</n> of the dial of <n>13</n> and let it run. How long is its loop?', choices: ['3', '4', '6', '12'], answer: 2, think: 6,
    feedback: ['Too short: 10\u00b3 is not 1 modulo 13.', 'Try it: 2 \u2192 7 \u2192 5 \u2192 11 \u2192 \u2026', 'Yes: six again, like the first loop.', 'Only half the seats are left, and the loop cannot pass through the first loop.'] });

  /* ---------------------------------------------------------------- 3.2  every loop is a copy of the first */
  const pairs = A.map((a, i) => { const p0 = d13.pt(a), p1 = d13.pt(B[i]); return LP.line(p0, p1, { color: U.rgba(C.text, .55), width: 2, dash: [6, 6] }); });
  const cancel = LP.tex(String.raw`\pt{s1}{s}\cdot \cb{10}^{k} \equiv \pt{s2}{s} \;\iff\; \cb{10}^{k} \equiv 1 \pmod{\cn{p}}`, { x: FX, y: 640, size: 56 });
  const allowed = LP.text('allowed: $p \\nmid s$', { x: FX, y: 740, size: 38, color: C.dim });
  s.say('Two, seven, five, eleven, six, eight, and home. {@six}Six again. {@n}No accident: if we start at seat s, every position is simply multiplied by s. {@h}So the hand returns to s exactly when ten to the k returns to one. {@c}Every loop is a copy of the first.');
  s.play(LP.to(d13.hand, { vis: 1 }, { dur: .3 }), d13.seatProp('ss', [2], 1, { dur: .3 }), d13.light([2], L1.T[1]), LP.fadeIn(lB));
  const runB = d13.run(B.concat([2]), { per: .5, light: L1.T[1], color: L1.T[1], tape: tB, ti: 0 });
  s.play(runB.anim);
  s.at('n'); s.play(LP.create(pairs, { lag: .25, dur: .5 }));
  s.at('h'); s.play(LP.write(cancel, { dur: 1.2 }));
  const x1 = LP.cross(cancel.part('s1')), x2 = LP.cross(cancel.part('s2'));
  s.at('c'); s.play(LP.create(x1), LP.create(x2).delay(.2), LP.fadeIn(allowed).delay(.3), LP.indicate([runA.path, runB.path], { color: null, scale: 1.04 }));

  s.activity({
    id: 'loop-painter', title: 'Loop painter', demoHeight: 420,
    prompt: 'Pick a prime and a base, then paint the loops one by one. Fill the table for four primes: <L>length of a loop</L> and <d>number of loops</d>. Multiply the two columns. What do you always get: length \u00d7 number of loops = ?',
    controls: [
      { type: 'buttons', id: 'p', label: 'prime <n>p</n>', options: [7, 11, 13, 17, 31, 37, 41, 73, 101], value: 13 },
      { type: 'buttons', id: 'b', label: 'base <base>b</base>', options: [10, 2], value: 10 },
      { type: 'stepper', id: 'k', label: 'loops painted', min: 0, max: 25, value: 1 },
    ],
    demo: (d, v) => {
      const p = v.p, loops = L1.loops(v.b, p), k = Math.min(v.k, loops.length);
      const D = L1.dial({ n: p, R: 380, x: 600, y: 540, labels: p <= 21, lsize: 34 }); d.add(D);
      const L0 = loops[0].length - 1; d.add(LP.table({ rows: [['', '<L>length</L>', '<d>loops</d>'], ['painted', k ? String(L0) : '\u2013', String(k)], ['all', String(L0), k >= loops.length ? String(loops.length) : '?']], x: 1450, y: 420, colW: [220, 220, 220], rowH: 90, size: 48 }));
      if (k >= loops.length) d.add(LP.text(`<L>${L0}</L> \u00d7 <d>${loops.length}</d> = ${L0 * loops.length}`, { x: 1450, y: 680, size: 60, weight: 600 }));
      for (let i = 0; i < k; i++) { const lp = loops[i], col = L1.T[i % 8]; if (i < k - 1) { const P = D.path(lp, { color: col, width: 3.5, k: lp.length - 1, fillA: 1 }); d.add(P); d.play(D.light(lp.slice(0, -1), col, { lag: 0, dur: .01 })); } else { d.play(D.showHand(lp[0], { dur: .2 })); d.play(D.run(lp, { per: Math.min(.4, 5 / lp.length), color: col, light: col }).anim); } }
    },
    readout: v => { const loops = L1.loops(v.b, v.p); return v.k >= loops.length ? `all ${loops.length} loop${loops.length > 1 ? 's' : ''} painted, each of length <L>${loops[0].length - 1}</L>` : `painted ${Math.min(v.k, loops.length)} of the loops \u00b7 keep pressing + until every seat is coloured`; },
    choices: ['<n>p</n>', '<n>p</n> \u2212 1', '<n>p</n> + 1', 'it depends on the base'], answer: 1,
    feedback: ['Count the seats: zero is never visited.', 'Yes: the loops share out the p \u2212 1 non-zero seats equally. So the period divides p \u2212 1.', 'There are only p \u2212 1 non-zero seats.', 'The length and the number change with the base, but their product does not.'],
    hold: 1.5,
  });

  /* ---------------------------------------------------------------- 3.3  equal loops: L divides p - 1 */
  const spec = [[41, 5, 8, 400], [37, 3, 12, 960], [101, 4, 25, 1520]];
  const dd = spec.map(([n, L, k, x]) => L1.dial({ n, R: 205, x, y: 455, labels: false, numSize: 56 }));
  const eqs = spec.map(([n, L, k, x]) => LP.tex(String.raw`\cL{${L}}\times\cd{${k}} = ${n - 1}`, { x, y: 735, size: 56 }));
  const gen = LP.tex(String.raw`\cL{L} \times \pt{k}{\cd{(\text{number of loops})}} = \cn{p}-1`, { x: 960, y: 735, size: 60 });
  const div = LP.tex(String.raw`\Longrightarrow\quad \cL{L} \mid \cn{p}-1`, { x: 960, y: 850, size: 60 });
  s.say('So a prime dial is cut into equal loops. {@a}Forty-one: eight loops of five. {@b}Thirty-seven: twelve loops of three. {@c}One hundred one: twenty-five loops of four. {@m}Period times number of loops is p minus one, so the period divides p minus one. {@h}Remember that number of loops: it is the hero of this series.');
  s.play(LP.fadeOut(d13, tA, tB, lA, lB, pairs, cancel, allowed, x1, x2, { dur: .6 }));
  s.play(LP.create(dd, { lag: .2, dur: 1 }));
  ['a', 'b', 'c'].forEach((m, i) => { const lps = L1.loops(10, spec[i][0]); s.at(m); s.play(LP.stagger(Math.min(.3, 2.2 / lps.length), lps.map((lp, j) => dd[i].drawLoop(lp, { color: L1.T[j % 8], dur: .35, width: 3 }).anim)), LP.write(eqs[i]).delay(.5)); });
  s.at('m'); s.play(LP.morph(eqs[1], gen, { dur: 1.1 }), LP.to(eqs[0], { x: 960, opacity: 0 }, { dur: .9 }), LP.to(eqs[2], { x: 960, opacity: 0 }, { dur: .9 }));
  s.play(LP.write(div));
  s.badge('PROVED');
  s.at('h'); s.play(LP.indicate(gen.part('k'), { color: C.d, scale: 1.15, glow: 30, dur: 1.4 }));

  /* ---------------------------------------------------------------- 3.4  multiplication by 3 shuffles the seats */
  const rings = L1.twoRings({ n: 7, m: 3, x: 520, y: 500, Rin: 185, Rout: 320 });
  const map3 = LP.tex(String.raw`x \;\mapsto\; \cb{3}\,x \bmod \cn{7}`, { x: 520, y: 900, size: 50 });
  const inL = LP.text('before', { x: 520, y: 500, size: 32, color: C.dim }), outL = LP.text('after', { x: 520 + 230, y: 905, size: 32, color: C.n });
  s.say('There is a more famous way to see this. {@t}Take a multiplier that p does not divide, say three on the dial of seven, {@s}and send every seat to three times itself. {@o}One goes to three, two to six, three to two. {@c}No two seats collide: the seats are merely shuffled.');
  s.play(LP.fadeOut(dd, gen, div, { dur: .6 }), LP.create(rings, { dur: 1 }).delay(.4), LP.fadeIn(inL).delay(.8));
  s.at('s'); s.play(LP.write(map3));
  s.at('o'); s.play(LP.to(rings, { k: 6 }, { dur: 2.6, ease: 'linear' }));
  s.at('c'); s.play(LP.indicate(rings, { color: null, scale: 1.03 }));

  /* ---------------------------------------------------------------- 3.5  multiply everything, cancel */
  const st = (x, R) => L1.seatXY(7, R, x).map((v, i) => v + [520, 500][i]);
  const row1 = LP.tex(U.range(1, 7).map(i => `\\pt{a${i}}{${i}}`).join('\\cdot'), { x: FX, y: 250, size: 64 });
  const row2 = LP.tex('\\equiv\\ ' + U.range(1, 7).map(i => `\\pt{f${i}}{${3 * i % 7}}`).join('\\cdot'), { x: FX - 30, y: 360, size: 64 });
  const row2b = LP.tex('\\equiv\\ ' + U.range(1, 7).map(i => `\\pt{f${i}}{(\\cb{3}\\cdot ${i})}`).join(''), { x: FX - 10, y: 360, size: 56 });
  const row3 = LP.tex(String.raw`\cb{3}^{6}\cdot\pt{P1}{(1\cdot2\cdots6)} \equiv \pt{P2}{1\cdot2\cdots6} \pmod{\cn{7}}`, { x: FX, y: 490, size: 56 });
  const row4 = LP.tex(String.raw`\cb{3}^{6} \equiv 1 \pmod{\cn{7}}`, { x: FX, y: 610, size: 72 });
  const side = LP.tex(String.raw`3^6 = 729 = 7\cdot 104 + 1`, { x: FX, y: 720, size: 42, color: C.dim });
  s.say('Multiply all six seats, before and after. {@p}The products agree, since only the order changed. {@x}But afterwards each factor carries an extra three. {@s}So three to the sixth, times the product, is congruent to the product. {@c}Seven divides no factor, so we cancel. {@o}Three to the sixth is congruent to one.');
  s.play(L1.flyParts(row1, U.range(1, 7).map(i => ['a' + i, st(i, 185)]), { dur: 1, lag: .08 }));
  s.play(L1.flyParts(row2, U.range(1, 7).map(i => ['f' + i, st(3 * i % 7, 320)]), { dur: 1, lag: .08 }));
  s.at('p'); s.play(LP.indicate([row1, row2], { color: C.n, scale: 1.05 }));
  s.at('x'); s.play(LP.morph(row2, row2b, { dur: 1.2, map: Object.fromEntries(U.range(1, 7).map(i => ['f' + i, 'f' + i])) }));
  s.at('s'); s.play(LP.write(row3, { dur: 1.2 }));
  const c1 = LP.cross(row3.part('P1')), c2 = LP.cross(row3.part('P2'));
  s.at('c'); s.play(LP.create(c1), LP.create(c2).delay(.2));
  s.at('o'); s.play(LP.write(row4)); s.play(LP.fadeIn(side));

  /* ---------------------------------------------------------------- 3.6  Fermat's little theorem */
  const ferm = LP.tex(String.raw`\cb{a}^{\cn{p}-1} \equiv 1 \pmod{\cn{p}}`, { x: FX, y: 470, size: 100 });
  const fbox = LP.surround(ferm, { pad: 30, color: C.n });
  const fname = LP.text("Fermat's little theorem", { x: FX, y: 630, size: 44, weight: 600 });
  const fcond = LP.text('<n>p</n> prime, <n>p</n> does not divide <base>a</base>', { x: FX, y: 700, size: 36, color: C.dim });
  const echo = L1.twoRings({ n: 11, m: 2, x: 520, y: 500, Rin: 185, Rout: 320, dr: 22, size: 28, opacity: .55 });
  s.say('Nothing was special about three or seven. {@f}For every prime p, and every a that p does not divide, a to the power p minus one is congruent to one, modulo p. {@n}This is Fermat\'s little theorem, and we have just proved it.');
  s.play(LP.fadeOut(row1, row2b, row3, c1, c2, side, rings, map3, inL, { dur: .6 }), LP.create(echo, { dur: .8 }).delay(.4));
  s.start(LP.to(echo, { k: 10 }, { dur: 6, ease: 'linear' }).delay(1));
  s.at('f'); s.play(LP.morph(row4, ferm, { dur: 1.4 }));
  s.play(LP.create(fbox), LP.fadeIn(fcond));
  s.at('n'); s.play(LP.fadeIn(fname, { from: 'up' }));
  s.badge('PROVED');

  /* ---------------------------------------------------------------- 3.7  a second proof: necklaces */
  const S5 = L1.strings({ p: 5, gx: 200, gy: 230, gw: 1520, gh: 560, bx: 330, by: 170, bw: 1500, bh: 640, cols: 3, rad: 118, bead: 10, sp: 22, nr: 36, plainX: 180, neckA: 0 });
  const cnt = LP.tex(String.raw`2^{5} - 2 = 30 = 6\cdot \cn{5}`, { x: 960, y: 890, size: 60 });
  s.say('Here is another proof, without any dial. {@s}String five beads in two colours. {@t}That makes thirty-two strings. {@p}Two of them are plain. {@r}Every other string can be rotated into five different ones. {@b}So the remaining thirty fall into bundles of five, {@m}and thirty-two minus two is a multiple of five.');
  s.play(LP.fadeOut(ferm, fbox, fname, fcond, echo, { dur: .6 }), LP.create(S5, { dur: 2.2 }).delay(.4));
  s.at('p'); s.play(LP.to(S5, { plainU: 1 }, { dur: 1 }));
  s.at('r'); s.play(LP.to(S5, { u: 1, neckA: 1 }, { dur: 2 }));
  s.at('b'); s.play(LP.to(S5, { hb: 0 }, { dur: .01 }), LP.to(S5, { spin: 5 }, { dur: 3.5, ease: t => { const k = Math.floor(t * 5); return (k + LP.ease.smooth(clamp((t * 5 - k) * 1.6))) / 5; } }));
  s.at('m'); s.play(LP.write(cnt));

  /* ---------------------------------------------------------------- 3.8  why a prime? four beads */
  const S4 = L1.strings({ p: 4, u: 1, plainU: 1, gx: 200, gy: 230, gw: 1520, gh: 460, bx: 330, by: 180, bw: 1500, bh: 420, cols: 4, rad: 100, bead: 11, sp: 24, nr: 38, plainX: 180, hb: 2 });
  const c4 = LP.tex(String.raw`2^{4} - 2 = 14 = 4+4+4+\pt{two}{\cbad{2}}`, { x: 700, y: 730, size: 58 });
  const nm = LP.text('not a multiple of 4', { x: 1360, y: 732, size: 40, color: C.bad });
  const gen1 = LP.tex(String.raw`\cb{a}^{\cn{p}} - \cb{a} = \cn{p}\cdot(\text{number of bundles})`, { x: 820, y: 850, size: 54 });
  const gen2 = LP.tex(String.raw`= \cb{a}\,(\cb{a}^{\cn{p}-1} - 1)`, { x: 1550, y: 850, size: 54 });
  s.say('Why a prime? {@f}With four beads, blue yellow blue yellow repeats after two steps. {@b}Its bundle has only two members, and the count fails. {@p}A prime length has no shorter rhythm inside. {@a}So a to the p, minus a, is a multiple of p: Fermat again.');
  s.play(LP.fadeOut(S5, cnt, { dur: .6 }), LP.create(S4, { dur: 1.2 }).delay(.4));
  s.at('f'); s.play(LP.to(S4, { spin: 2 }, { dur: 2, ease: t => { const k = Math.floor(t * 2); return (k + LP.ease.smooth(clamp((t * 2 - k) * 1.5))) / 2; } }));
  s.play(LP.to(S4, { flashB: 2 }, { dur: .01 }), LP.to(S4, { flashA: 1 }, { dur: .8, ease: 'thereBack' }));
  s.at('b'); s.play(LP.write(c4)); s.play(LP.fadeIn(nm), LP.indicate(c4.part('two'), { color: C.bad, scale: 1.4 }));
  s.at('a'); s.play(LP.write(gen1, { dur: 1.2 })); s.play(LP.write(gen2));

  s.activity({
    id: 'necklace-sorter', title: 'Necklace sorter',
    prompt: 'Choose the number of beads and sort: all strings except the two plain ones fall into rotation bundles. For which lengths are all bundles full?',
    controls: [{ type: 'stepper', id: 'p', label: 'beads', min: 3, max: 7, value: 5 }, { type: 'toggle', id: 'sort', label: 'sort', value: true, names: ['off', 'on'] }],
    demo: (d, v) => {
      const p = v.p, nb = L1.bundles(p).length, cols = Math.min(7, Math.ceil(Math.sqrt(nb * 2.2))), rows = Math.ceil(nb / cols);
      const cell = Math.min(1600 / cols, 900 / rows); const rad = Math.min(cell * .33, 130), sp = Math.min(24, rad * 1.5 / p), bead = Math.max(5, sp * .42);
      const S = L1.strings({ p, gx: 220, gy: 80, gw: 1640, gh: 920, bx: 300, by: 60, bw: 1600, bh: 960, cols, rad, sp, bead, nr: rad * .32, plainX: 140, neckA: 1, u: 0, plainU: 0 });
      d.add(S); if (v.sort) d.play(LP.to(S, { u: 1, plainU: 1 }, { dur: 1.6 }));
    },
    readout: v => { const B = L1.bundles(v.p), sz = {}; B.forEach(b => sz[b.length] = (sz[b.length] || 0) + 1); const N = (1 << v.p) - 2; return `${N} non-plain strings: ` + Object.keys(sz).map(k => `${sz[k]} bundle${sz[k] > 1 ? 's' : ''} of ${k}`).join(', ') + (N % v.p ? `  \u00b7  <bad>${N} is not a multiple of ${v.p}</bad>` : `  \u00b7  <L>all full: ${N} = ${N / v.p} \u00d7 ${v.p}</L>`); },
    choices: ['3, 5 and 7: the primes', 'all lengths from 3 to 7', 'only the even lengths'], answer: 0,
    feedback: ['Yes. A prime length has no shorter rhythm, so every bundle has p members.', 'Look at 4: BYBY has a bundle of only 2. And 6: one bundle of 2, two of 3, nine of 6; 62 is not a multiple of 6.', 'The even lengths are exactly the ones that fail here.'],
    hold: 1.5,
  });

  /* ---------------------------------------------------------------- 3.9  Fermat is only a ceiling */
  const PS = [7, 13, 17, 37, 41, 73, 97, 101], LS = PS.map(p => U.order(10, p)), KS = PS.map((p, i) => (p - 1) / LS[i]);
  const BX = 300, BS = 190, BW = 110, BY = 840, SC = 5.7;
  const bars = LP.custom((ctx, q) => {
    const A = ctx.globalAlpha;
    PS.forEach((p, i) => { const x = BX + i * BS - 960, y = BY - 540, u = U.stag(q._draw, i, 8, 3); if (u <= 0) return; ctx.globalAlpha = A * u;
      const h1 = (p - 1) * SC * q.g, h2 = LS[i] * SC * q.h; g.panel(ctx, x - BW / 2, y - h1, BW, h1, { r: 4, fill: U.rgba(C.panel2, .6), stroke: U.rgba(C.dim, .9), width: 2 });
      if (h2 > 0) g.panel(ctx, x - BW / 2 + 6, y - h2, BW - 12, h2, { r: 4, fill: (q.hi && q.hi[i] > 0) ? U.mix(C.L, '#d8f5c4', q.hi[i]) : C.L });
      g.text(ctx, String(p), x, y + 40, { size: 40, color: C.n, weight: 600 });
      if (q.h > .9) g.text(ctx, String(LS[i]), x, y - h2 - 26, { size: 32, color: C.L, alpha: clamp((q.h - .9) * 10) * (h2 < 60 ? 0 : 1) });
      if (q.lab > 0) g.text(ctx, String(KS[i]), x, y - h1 - 34, { size: 40, color: C.d, weight: 700, alpha: q.lab });
    }); ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1700, h: 760, g: 0, h: 0, lab: 0, hi: new Array(8).fill(0) });
  const leg = LP.text('<dim>outline</dim>: <n>p</n> \u2212 1      <L>green</L>: period <L>L</L>      <d>orange</d>: number of loops', { x: 960, y: 150, size: 36 });
  s.say('But Fermat only gives a ceiling. {@r}Seven, seventeen and ninety-seven reach it: one loop through every seat. {@h}Thirteen reaches half of it, forty-one an eighth. {@t}Which primes land where is a subtle question, for the third lecture.');
  s.play(LP.fadeOut(S4, c4, nm, gen1, gen2, { dur: .6 }));
  s.play(LP.create(bars, { dur: 1 }), LP.to(bars, { g: 1 }, { dur: 1.2 }), LP.fadeIn(leg));
  s.play(LP.to(bars, { h: 1 }, { dur: 1.2 }), LP.to(bars, { lab: 1 }, { dur: .6 }).delay(1));
  s.at('r'); s.play(LP.to(bars, { hi: [1, 0, 1, 0, 0, 0, 1, 0] }, { dur: .8, ease: 'thereBack' }));
  s.at('h'); s.play(LP.to(bars, { hi: [0, 1, 0, 0, 1, 0, 0, 0] }, { dur: .8, ease: 'thereBack' }));
  s.at('t'); s.play(L1.toShelf(shelf, 0, [1500, 420]));
});
