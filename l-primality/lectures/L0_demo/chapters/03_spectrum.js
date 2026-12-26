/* Chapter 3: axes with scatter and function plots, camera zoom, bar chart, progress bar, number line with dots
   and a curved arrow, a multiple-choice activity, console with typewriter output, a factor tree, a custom drawing. */
LP.chapter('03_spectrum', { title: 'Lines in the sky of primes', subtitle: 'periods, indices and impostors' }, s => {
  const { C, util: U } = LP;
  s.title('Every prime sits on a line');
  const P = []; for (let p = 3; p < 1500; p += 2) if (p !== 5 && U.isPrime(p)) P.push(p);
  const dcol = [C.n, C.d, C.lam, C.phi, C.base, C.L];
  const ax = LP.axes({ x: 900, y: 590, w: 1300, h: 640, xr: [0, 1500], yr: [0, 1500], xstep: 250, ystep: 500, xlabel: 'prime p', ylabel: 'period L', size: 30 });
  s.say('Plot the period of each prime below fifteen hundred. {@lines}The points fall on lines: L equals p minus one, over the index d.');
  s.play(LP.create(ax, { dur: .9 }));
  const sc = ax.scatter(P.map(p => { const L = U.order(10, p), d = (p - 1) / L; return [p, L, d <= 6 ? dcol[d - 1] : C.dim]; }), { r: 6 });
  s.play(LP.create(sc, { dur: 2.2 }));
  const lines = [1, 2, 3, 4].map(d => ax.plot(x => (x - 1) / d, { color: dcol[d - 1], width: 2.5, dash: [10, 8] }));
  const tags = [1, 2, 3, 4].map(d => { const [x, y] = ax.p(1500, 1499 / d); return LP.text(`d = ${d}`, { x: x + 24, y, size: 32, color: dcol[d - 1], anchor: 'l' }); });
  s.at('lines');
  s.play(LP.create(lines, { lag: .25, dur: 1.1 }), LP.fadeIn(tags, { lag: .25 }));

  s.clear();
  s.title('Primes below 1500 by index');
  const cnt = [1, 2, 3, 4, 5, 6].map(d => P.filter(p => (p - 1) / U.order(10, p) === d).length);
  const bc = LP.barChart({ x: 720, y: 580, w: 900, h: 460, size: 32, data: cnt.map((v, i) => ({ label: `d = ${i + 1}`, value: v, color: dcol[i] })) });
  const share = cnt[0] / P.length;
  const pr = LP.progress({ x: 1500, y: 600, w: 400, h: 40, value: share, showValue: true, fmt: v => Math.round(100 * v) + ' %', fill: C.n, size: 34 });
  const pl = LP.text('share with index 1', { x: 1500, y: 530, size: 34, color: C.dim });
  s.say('Index one wins, {@pr}with thirty-eight percent of the primes.');
  s.play(LP.create(bc, { dur: 1 }));
  s.play(LP.fadeIn(pl), LP.create(pr, { dur: 1 }), { at: 'pr' });
  s.badge('COMPUTED', 'every prime below 1500');

  s.clear();
  s.title('Impostors');
  const nl = LP.numberLine({ x: 960, y: 500, len: 1500, min: 0, max: 100, step: 10, size: 32 });
  s.say('Some composites pass the same test: below one hundred, {@red}nine, thirty-three, ninety-one and ninety-nine.');
  s.play(LP.create(nl, { dur: .9 }));
  const imp = [9, 33, 91, 99].map(n => LP.dot({ r: 14, color: C.bad, halo: .8, label: n, labelSize: 38, x: nl.p(n)[0], y: nl.p(n)[1] }));
  s.play(LP.growIn(imp, { lag: .3 }), { at: 'red' });
  const ftx = LP.tex(String.raw`\cb{10}^{\cn{n}-1} \equiv 1 \pmod{\cn{n}}`, { x: 960, y: 770, size: 66 });
  s.play(LP.write(ftx), LP.create(LP.curvedArrow(ftx, imp[1], { bend: -.25, color: C.bad, gap: 18 })).delay(.6));
  s.badge('LITERATURE', 'Fermat pseudoprimes');
  s.activity({ id: 'spot-impostor', title: 'Spot the impostor',
    question: 'Which composite number passes the base-10 test $10^{n-1} \\equiv 1 \\pmod{n}$?',
    choices: ['21', '33', '35', '49'], answer: 1,
    feedback: ['$10^{20} \\bmod 21 = 16$: caught.', 'Yes: $10^{2} = 3 \\cdot 33 + 1$, and 2 divides 32.', '35 shares the factor 5 with 10: no period at all.', '$10^{48} \\bmod 49 = 8$: caught.'], hold: 1.5 });

  s.clear();
  s.title('Ask the machine');
  const con = LP.console({ x: 560, y: 600, w: 860, h: 400, title: 'nt', size: 32 });
  s.say('A computer finds periods by factoring: {@c}ten to the sixth, minus one, is three cubed times seven, eleven, thirteen and thirty-seven.');
  s.play(LP.fadeIn(con, { from: 'up' }));
  s.play(con.cmd('ord(10, 7)'), con.print('6', { color: C.L }).delay(.15));
  const tree = LP.tree({ label: '999999', children: [{ label: '999', children: [{ label: '27', children: [{ label: '3\u00b3', color: C.n }] }, { label: '37', color: C.n }] }, { label: '1001', children: [{ label: '7', color: C.n }, { label: '11', color: C.n }, { label: '13', color: C.n }] }] }, { x: 1440, y: 600, dx: 125, dy: 125, r: 32, size: 32 });
  s.at('c');
  s.play(con.cmd('factor(10^6 - 1)'), con.print('3^3 * 7 * 11 * 13 * 37', { color: C.n }).delay(.15), tree.grow({ per: .45 }).delay(.4));
  s.wait(1);

  s.clear();
  const ring = LP.custom((ctx, p, t) => { for (let i = 0; i < 3; i++) { const r = 170 + 70 * i + 12 * Math.sin(t * 1.7 + i * 1.3); ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p._draw); ctx.strokeStyle = U.rgba([C.n, C.L, C.base][i], .6); ctx.lineWidth = 4; ctx.stroke(); } }, { x: 960, y: 540, w: 700, h: 700, live: true });
  const fin = LP.tex(String.raw`\cd{d} = \frac{\cn{n}-1}{\cL{L}}`, { x: 960, y: 540, size: 96 });
  s.say('One idea runs through the series: {@end}a long period is evidence of a prime. How strong that evidence is, is the story of the six lectures.');
  s.play(LP.create(ring, { dur: 1.5 }), LP.write(fin).delay(.4));
  s.at('end');
  s.play(LP.indicate(fin, { color: C.d, scale: 1.12, dur: 1.2 }));
});
