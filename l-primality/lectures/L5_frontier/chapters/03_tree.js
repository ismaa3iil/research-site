/* Chapter 3 — The search is a tree (B3.1 - B3.11, activities A3, A4) */
LP.chapter('03_tree', { title: 'The search is a tree', subtitle: 'choose the primes one at a time, and prune', kicker: 'Chapter 3' }, s => {
  const { C, util: U } = LP; const L5 = LP.L5; const J = L5.J, GAP = L5.GAP;
  s.card({ hold: .6 });
  const nd = (x, y, label, color, o = {}) => LP.node(Object.assign({ x, y, r: 30, label, size: 32, stroke: color || C.n, fill: '#1b2742' }, o));
  const edge = (a, b, color) => LP.line([a.props.x, a.props.y + 32], [b.props.x, b.props.y - 32], { color: color || C.dim, width: 3 });
  const rule = (lab, src, color, y, size = 40, h = 104, stack = false, wide = false) => {
    const dx = wide ? 140 : 0; // the wide card (rule iii) grows to the left so its long formula fits inside
    const box = LP.rect({ x: 1565 - dx / 2, y, w: 520 + dx, h, r: 14, fill: '#16203a', stroke: U.rgba(color, .6), width: 2 });
    const stripe = LP.rect({ x: 1311 - dx, y, w: 10, h: h - 16, r: 4, fill: color, stroke: null });
    const l = LP.text(lab, { x: 1340 - dx, y: stack ? y - h / 2 + 24 : y, size: 30, color, weight: 700, anchor: 'l' });
    const f = LP.tex(src, { x: wide ? 1505 : stack ? 1575 : 1600, y: stack ? y + 14 : y, size });
    return { box, stripe, l, f, all: [box, stripe, l, f] };
  };
  const showRule = r => LP.par(LP.fadeIn(r.box, r.stripe, { from: 'right', dist: 120, dur: .5 }), LP.fadeIn(r.l, { dur: .4 }).delay(.2), LP.write(r.f, { dur: .9 }).delay(.3));

  // B3.1 — branches and the ledger
  s.title('A search over prime factors');
  const root = nd(960, 250, 'start', C.text, { r: 26, size: 30 });
  const kids = [800, 960, 1120].map(x => nd(x, 420, 'p\u2081', C.n));
  const kedges = kids.map(k => edge(root, k));
  const led = LP.rect({ x: 380, y: 470, w: 520, h: 460, r: 18, fill: '#16203a', stroke: C.dim, width: 2 });
  const ledT = LP.text('ledger after r primes', { x: 380, y: 280, size: 32, color: C.dim });
  const lf = [String.raw`a_r = \cd{d} \prod_{i \le r} (\cn{p_i} - 1)`, String.raw`b_r = \cj{j} \prod_{i \le r} \cn{p_i}`, String.raw`\cgap{\Delta_r} = a_r - b_r`, String.raw`t = \cn{s} - r`].map((src, i) => LP.tex(src, { x: 380, y: [368, 478, 582, 666][i], size: 44 }));
  s.say('How do you search a class with no bound on n? {@c}Choose the primes one at a time, smallest first; each choice is a branch. {@k}After r primes, keep two numbers: {s:a|ay}, d times the product of the p minus ones, and b, j times the product of the primes.');
  s.play(LP.growIn(root));
  s.at('c');
  s.play(LP.create(kedges, { lag: .15, dur: .5 }), LP.growIn(kids, { lag: .15 }).delay(.3));
  s.play(LP.stagger(.1, ...kids.map(k => LP.indicate(k, { color: C.n, scale: 1.2, dur: .6 }))));
  s.at('k');
  s.play(LP.create(led, { dur: .5 }), LP.fadeIn(ledT));
  s.play(LP.stagger(.35, ...lf.map(f => LP.write(f, { dur: .8 }))));

  // B3.2 — rule (i): the floor
  const r1 = rule('(i)', String.raw`\cgap{\Delta_r} > 0, \quad \cn{p_{r+1}} > \dfrac{a_r}{\cgap{\Delta_r}}`, C.d, 260, 38);
  const nl = LP.numberLine({ x: 960, y: 830, len: 1200, min: 0, max: 50, step: 10, size: 30, labels: false });
  const nlL = LP.text('next prime', { x: 335, y: 830, size: 30, color: C.dim, anchor: 'r' });
  const Dt = LP.tracker(20);
  const floorM = LP.custom((ctx, p, t) => { const v = 80 / Dt.at(t).v; const x = Math.min(nl.lx(v), 620); ctx.globalAlpha *= v > 66 ? Math.max(0, 1 - (v - 66) / 20) : 1; LP.g.line(ctx, x, -40, x, 40, { color: C.d, width: 5 }); LP.g.text(ctx, 'floor a/\u0394', x, -62, { size: 30, color: C.d }); }, { x: 960, y: 830, w: 900, h: 140 });
  const Dc = LP.counter({ x: 1100, y: 960, value: 20, size: 40, color: GAP, prefix: '\u0394 = ', dec: 0 });
  Dc.bind({ value: t => Dt.at(t).v });
  const aNote = LP.text('a = 80', { x: 820, y: 960, size: 36, color: C.dim });
  s.say('Rule one: the gap, Delta, must stay positive, {@f}and the next prime must exceed {s:a|ay} divided by Delta. {@t}When the gap is tiny, the next prime is forced to be huge. {@h}Small gaps are where the search hurts.');
  s.play(showRule(r1));
  s.at('f');
  s.play(LP.create(nl, { dur: .8 }), LP.fadeIn(nlL, floorM, Dc, aNote));
  s.at('t');
  s.play(Dt.to({ v: 1 }, { dur: 4.5, ease: 'inOut' }));
  s.at('h');
  s.play(LP.indicate(Dc, { color: C.bad, scale: 1.25 }));

  // B3.3 — rule (ii): the ceiling
  const r2 = rule('(ii)', String.raw`\cn{p_{r+1}}^{\,t}\, b_r > (\cn{p_{r+1}}-1)^{t}\, a_r`, C.L, 380, 38);
  const ceilM = LP.custom((ctx, p) => { const x = nl.lx(37); LP.g.line(ctx, x, -40, x, 40, { color: C.L, width: 5 }); LP.g.text(ctx, 'ceiling', x, -62, { size: 30, color: C.L }); }, { x: 960, y: 830, w: 900, h: 140 });
  const win = LP.custom((ctx, p, t) => { const x0 = nl.lx(80 / Dt.at(t).v), x1 = nl.lx(37); if (x1 > x0) { ctx.fillStyle = U.rgba(C.L, .2 * p._draw); ctx.fillRect(x0, -30, x1 - x0, 60); } }, { x: 960, y: 830, w: 900, h: 80, z: -1 });
  s.say('Rule two is a ceiling. {@w}With t primes still to come, p to the t, times b, must exceed p minus one to the t, times {s:a|ay}. {@c}A prime that is too large leaves too little room for the others to balance the equation.');
  s.play(showRule(r2), Dt.to({ v: 6 }, { dur: 1.2 }));
  s.at('w');
  s.play(LP.fadeIn(ceilM), LP.create(win, { dur: .8 }));
  const cand = [5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47].map(p => LP.dot({ x: nl.p(p)[0], y: 830, r: 9, color: C.n, label: String(p), labelSize: 28, labelDir: 'down' }));
  s.at('c');
  s.play(LP.growIn(cand, { lag: .05 }));
  const out = cand.filter((d, i) => [0, 1, 2, 3, 10, 11, 12].includes(i));
  const cuts = out.map(d => LP.line([d.props.x - 16, 812], [d.props.x + 16, 848], { color: C.bad, width: 5 }));
  s.play(LP.stagger(.1, ...cuts.map(c => LP.create(c, { dur: .25 }))), LP.to(out, { opacity: .3 }, { dur: .5 }).delay(.4));

  // B3.4 — rules (iv), (v)
  const r4 = rule('(iv)', String.raw`H_r\, 2^{\,\cn{s}-r} \;\mid\; \cj{j}`, C.phi, 500, 40);
  const r5 = rule('(v)', String.raw`\cn{p_i} \nmid \cd{d},\quad \textstyle\sum_{k} v_{\cn{p}}(\cn{p_k} - 1) \le v_{\cn{p}}(\cj{j})`, C.base, 625, 34, 120, true);
  s.say('Two more rules come from divisibility. {@d}No prime may divide d. {@o}The overlaps among the p minus ones must still fit inside j. {@m}And a prime may divide only so many of the other p minus ones.');
  s.play(showRule(r4));
  s.at('d');
  s.play(showRule(r5));
  s.at('o');
  s.play(LP.indicate(r4.f, { color: C.phi, scale: 1.08 }));
  s.at('m');
  s.play(LP.indicate(r5.f, { color: C.base, scale: 1.08 }));
  s.badge('PROVED', 'paper C, Prop. 2.1');

  // B3.5 — rule (iii): the last two primes
  const r3 = rule('(iii)', String.raw`(\cgap{\Delta_r} x - a_r)(\cgap{\Delta_r} y - a_r) = a_r(b_r - \cj{j}) + b_r \cj{j} = T`, C.n, 790, 30, 140, true, true);
  s.say('When only two primes remain, there is no more guessing. {@e}The Euler equation turns into a product: Delta x minus {s:a|ay}, times Delta y minus {s:a|ay}, equals a known number T. {@f}Every completion is a factor pair of T.');
  s.play(LP.fadeOut(root, kids, kedges, nl, nlL, floorM, ceilM, win, cand, cuts, Dc, aNote, { dur: .5 }));
  s.at('e');
  s.play(showRule(r3));
  const RT = LP.rect({ x: 960, y: 540, w: 184, h: 184, r: 4, fill: U.rgba(C.n, .25), stroke: C.n, width: 3 });
  const RTl = LP.text('area <n>T</n>', { x: 960, y: 540, size: 36 });
  s.play(LP.create(RT, { dur: .6 }), LP.fadeIn(RTl));
  s.at('f');
  const shapes = [[96, 138], [64, 207], [46, 288]];
  const lab = LP.text('', { x: 960, y: 900, size: 36 });
  s.add(lab);
  for (const [f, gg] of shapes) { s.play(RT.to({ w: f * 1.6, h: gg * 1.6 }, { dur: .8 }), LP.retext(lab, `${f} \u00d7 ${gg}`, { dur: .4 })); s.wait(.4); }

  // B3.6 — the class (65, 36, 1, 3)
  s.say('Let us search a whole class. {@c}Class sixty-five, thirty-six, one, three. {@f}The first prime must exceed sixty-five over twenty-nine, so it is at least three; {@r}and rule two caps it at five.');
  s.play(LP.fadeOut(RT, RTl, lab, { dur: .4 }), LP.to([].concat(r1.all, r2.all, r4.all, r5.all, r3.all), { opacity: .45 }, { dur: .5 }));
  const R = nd(960, 250, '(65, 36, 1, 3)', C.text, { r: 32, size: 34 });
  s.at('c');
  s.play(LP.growIn(R));
  const nl2 = LP.numberLine({ x: 866, y: 830, len: 500, min: 0, max: 14, step: 1, labelStep: 100, size: 30 });
  const pr = [2, 3, 5, 7, 11, 13].map(p => LP.dot({ x: nl2.p(p)[0], y: 830, r: 11, color: C.n, label: String(p), labelSize: 32, labelDir: 'down' }));
  s.play(LP.create(nl2, { dur: .7 }), LP.growIn(pr, { lag: .06 }).delay(.3));
  const fx = nl2.p(65 / 29)[0];
  const flo = LP.line([fx, 790], [fx, 870], { color: C.d, width: 5 });
  const floT = LP.text('<d>65/29 \u2248 2.24</d>', { x: fx - 10, y: 760, size: 32, anchor: 'r' });
  s.at('f');
  s.play(LP.create(flo), LP.fadeIn(floT), LP.to(pr[0], { opacity: .25 }, { dur: .5 }).delay(.4));
  const ok5 = LP.text('<good>5:  5\u00b3\u00b736 = 4500 > 4\u00b3\u00b765 = 4160  \u2713</good>', { x: 970, y: 590, size: 32 });
  const no7 = LP.text('<bad>7:  7\u00b3\u00b736 = 12\u2009348 < 6\u00b3\u00b765 = 14\u2009040  \u2717</bad>', { x: 970, y: 650, size: 32 });
  s.at('r');
  s.play(LP.fadeIn(ok5, { from: 'up' }), LP.fadeIn(no7, { from: 'up' }).delay(.5));
  const cuts6 = pr.slice(3).map(d => LP.line([d.props.x - 16, 812], [d.props.x + 16, 848], { color: C.bad, width: 5 }));
  s.play(LP.to(pr.slice(3), { opacity: .25 }, { dur: .5 }), LP.stagger(.1, ...cuts6.map(l => LP.create(l, { dur: .25 }))));
  const n3 = nd(860, 430, '3'), n5 = nd(1060, 430, '5');
  const e3 = edge(R, n3), e5 = edge(R, n5);
  s.play(LP.create([e3, e5], { dur: .4 }), LP.growIn([n3, n5], { lag: .15 }).delay(.2));

  // B3.7 — 5 is cut, 3 survives; the ledger for the prefix 3
  s.say('Five divides sixty-five, so rule five cuts it. {@o}Only three survives. {@a}With the prefix three, {s:a|ay} is one hundred thirty, b is one hundred eight, Delta is twenty-two, {@t}and T is thirteen thousand two hundred forty-eight.');
  const sc5 = LP.line([1030, 400], [1090, 460], { color: C.base, width: 6 });
  const t5 = LP.text('<base>5 | 65  (v)</base>', { x: 1060, y: 505, size: 32 });
  s.play(LP.create(sc5, { dur: .3 }), LP.fadeIn(t5), LP.to([n5, e5], { opacity: .3 }, { dur: .5 }), LP.indicate(r5.box, { color: C.base, scale: 1.03 }));
  s.at('o');
  s.play(LP.to(n3, { glow: 22, fill: '#3a3410' }, { dur: .5 }), LP.fadeOut(ok5, no7, nl2, pr, flo, floT, cuts6, { dur: .5 }));
  const vals = [['a = 65 \u00b7 2 = ', 130], ['b = 36 \u00b7 3 = ', 108], ['<gap>\u0394</gap> = 130 \u2212 108 = ', 22]];
  s.play(LP.fadeOut(lf, { dur: .4 }), LP.retext(ledT, 'ledger for the prefix <n>3</n>', { dur: .4 }), led.to({ y: 545, w: 560, h: 610 }, { dur: .5 }));
  const vT = vals.map(([t, v], i) => LP.text(t.replace('<gap>', '<d>').replace('</gap>', '</d>'), { x: 150, y: 380 + i * 90, size: 40, anchor: 'l' }));
  const vC = vals.map(([t, v], i) => LP.counter({ x: 630, y: 380 + i * 90, value: 0, size: 44, anchor: 'r', color: i === 2 ? GAP : C.text }));
  s.at('a');
  s.play(LP.stagger(.4, ...vals.map((_, i) => LP.par(LP.fadeIn(vT[i]), LP.fadeIn(vC[i]), LP.count(vC[i], vals[i][1], { dur: .8 })))));
  const tT = LP.text('T = 130\u00b7(108 \u2212 36) + 108\u00b736', { x: 150, y: 650, size: 34, anchor: 'l' });
  const tV = LP.counter({ x: 630, y: 725, value: 0, size: 48, anchor: 'r', color: C.n, prefix: '= ' });
  const tF = LP.text('<dim>= 2\u2076 \u00b7 3\u00b2 \u00b7 23</dim>', { x: 630, y: 795, size: 32, anchor: 'r' });
  s.at('t');
  s.play(LP.fadeIn(tT), LP.fadeIn(tV), LP.count(tV, 13248, { dur: 1.2 }));
  s.play(LP.fadeIn(tF, { from: 'up' }));

  // B3.8 — the factor pairs of T
  s.say('T has twenty-one factor pairs. {@m}For both factors, adding one hundred thirty must give a multiple of twenty-two; three pairs pass. {@p}Only one gives two primes: seven and thirty-one. {@n}So the class contains exactly one number, six hundred fifty-one.');
  s.play(LP.fadeOut([].concat(r1.all, r2.all, r4.all, r5.all, r3.all, t5, sc5), { dur: .5 }));
  const pass = [1, 11, 14];
  const tiles = L5.D.pairs.map(([f, gg], i) => LP.text(`(${f}, ${U.fmt(gg)})`, { x: 1320 + (i % 3) * 200, y: 250 + Math.floor(i / 3) * 70, size: 32, bg: '#1b2742', pad: 10, font: 'mono' }));
  s.play(LP.stagger(.04, ...tiles.map(t => LP.fadeIn(t, { from: 'up', dist: 20, dur: .3 }))));
  const rule22 = LP.text('f \u2261 g \u2261 2  (mod 22)', { x: 1520, y: 760, size: 36, color: C.d });
  s.at('m');
  s.play(LP.fadeIn(rule22), LP.to(tiles.filter((_, i) => !pass.includes(i)), { opacity: .18 }, { dur: 1.2 }), LP.stagger(.15, ...pass.map(i => LP.indicate(tiles[i], { color: C.d, scale: 1.12 }))));
  const res = [['(6, 307)', C.bad, '6 is not prime'], ['(7, 31)', C.n, 'both prime'], ['(8, 19)', C.bad, '8 is not prime']].map(([t, c, why], i) => LP.text(`<white>x, y =</white> ${t}  <dim>${why}</dim>`, { x: 1520, y: 830 + i * 52, size: 32, color: c }));
  s.at('p');
  s.play(LP.stagger(.3, ...res.map((r, i) => LP.par(LP.fadeIn(r, { from: 'up' }), LP.indicate(tiles[pass[i]], { color: i === 1 ? C.n : C.bad, scale: 1.1 })))));
  const n7 = nd(780, 610, '7'), n31 = nd(940, 610, '31');
  const e7 = edge(n3, n7), e31 = edge(n3, n31);
  s.play(LP.create([e7, e31], { dur: .4 }), LP.growIn([n7, n31], { lag: .15 }).delay(.2));
  const leaf = LP.text('<n>651</n>', { x: 860, y: 740, size: 56, weight: 700 });
  const fin = LP.text('(651 \u2212 1)/65 = 10  divides  <lam>\u03bb(651) = 30</lam>  <good>\u2713</good>', { x: 860, y: 960, size: 36 });
  s.at('n');
  s.play(LP.fadeIn(leaf, { scale: .5 }), LP.fadeIn(fin, { from: 'down' }));
  s.play(LP.to(leaf, { glow: 26 }, { dur: .6 }));
  s.badge('COMPUTED', 'checks/c2');

  s.activity({
    id: 'prune', title: 'Prune it yourself',
    prompt: 'Class (<d>65</d>, <phi>36</phi>, 1, <n>3</n>): for each candidate first prime decide \u2014 keep it, or cut it by rule (i) floor, (ii) ceiling or (v) divisibility. Hints: compute 65/29; compare p\u00b3\u00b736 with (p\u22121)\u00b3\u00b765; does p divide 65?',
    controls: [2, 3, 5, 7, 11, 13].map(p => ({ type: 'buttons', id: 'p' + p, label: `<n>${p}</n>`, options: ['?', 'keep', '(i)', '(ii)', '(v)'], value: '?' })),
    demoHeight: 400,
    demo: (dd, v) => {
      const truth = { 2: '(i)', 3: 'keep', 5: '(v)', 7: '(ii)', 11: '(ii)', 13: '(ii)' };
      const hint = { 2: '65/29 \u2248 2.24, so p must be at least 3', 3: '3 > 2.24, 27\u00b736 > 8\u00b765, 3 does not divide 65', 5: '5 passes (ii): 4500 > 4160 \u2014 but 5 divides 65', 7: '12\u2009348 < 14\u2009040: too large', 11: 'even larger than 7: rule (ii) fails', 13: 'rule (ii) fails' };
      const R = LP.node({ x: 960, y: 140, r: 40, label: '(65, 36, 1, 3)', size: 48, stroke: C.text, fill: '#1b2742' }); dd.add(R);
      [2, 3, 5, 7, 11, 13].forEach((p, i) => { const x = 360 + i * 240, ch = v['p' + p], ok = ch === truth[p]; const col = ch === '?' ? C.dim : ok ? (truth[p] === 'keep' ? C.n : C.L) : C.bad;
        dd.add(LP.line([960, 175], [x, 380], { color: ch === 'keep' && ok ? C.n : C.dim, width: 3 }));
        dd.add(LP.node({ x, y: 420, r: 48, label: String(p), size: 52, stroke: col, fill: '#1b2742', opacity: ch !== '?' && ok && truth[p] !== 'keep' ? .45 : 1 }));
        dd.add(LP.text(ch === '?' ? '?' : ok ? (truth[p] === 'keep' ? 'kept' : 'cut ' + truth[p]) : 'try again', { x, y: 520, size: 48, color: col, weight: 600 }));
        if (ch !== '?' && !ok) dd.add(LP.text(hint[p], { x: 960, y: 650 + 70 * (i % 3), size: 46, color: C.bad, maxWidth: 1800 }));
      });
      if ([2, 3, 5, 7, 11, 13].every(p => v['p' + p] === truth[p])) {
        dd.add(LP.text('<good>All decided.</good> With the prefix 3: T = 13\u2009248 has 21 factor pairs; only (2, 6624), (24, 552), (46, 288) satisfy f \u2261 g \u2261 2 mod 22.', { x: 960, y: 800, size: 46, maxWidth: 1800 }));
      }
    },
    readout: v => { const truth = { 2: '(i)', 3: 'keep', 5: '(v)', 7: '(ii)', 11: '(ii)', 13: '(ii)' }; const n = [2, 3, 5, 7, 11, 13].filter(p => v['p' + p] === truth[p]).length; return `${n} of 6 decided correctly`; },
    choices: ['(2, 6624) \u2192 x, y = 6, 307', '(24, 552) \u2192 x, y = 7, 31', '(46, 288) \u2192 x, y = 8, 19'], answer: 1,
    feedback: ['6 is not prime.', 'Yes: 7 and 31 are prime, and 3 \u00b7 7 \u00b7 31 = 651 is the only member of the class.', '8 is not prime.'],
    hold: 2,
  });

  // B3.9 — a five-prime class: (76, 64, 1, 5)
  s.clear();
  s.title('Class (<d>76</d>, <phi>64</phi>, 1, <n>5</n>)');
  const counts = [1, 6, 26, 322];
  const path = [0, 2, 11, 140];
  const ftree = LP.custom((ctx, p) => {
    const W = 1500, y0 = -300, dy = 190; const pos = (lv, i) => [-W / 2 + (i + .5) * W / counts[lv], y0 + lv * dy];
    for (let lv = 1; lv < 4; lv++) { const u = L5.clamp01(p.lv - lv + 1); if (u <= 0) continue; for (let i = 0; i < counts[lv]; i++) { const par = Math.min(counts[lv - 1] - 1, Math.floor(i * counts[lv - 1] / counts[lv])); const [x, y] = pos(lv, i), [px, py] = pos(lv - 1, par); ctx.globalAlpha = u * (lv === 3 ? .35 : .6); LP.g.line(ctx, px, py, U.lerp(px, x, u), U.lerp(py, y, u), { color: C.dim, width: lv === 3 ? 1 : 2 }); } }
    ctx.globalAlpha = 1;
    for (let lv = 0; lv < 4; lv++) { const u = L5.clamp01(p.lv - lv + 1); if (u <= 0) continue; for (let i = 0; i < counts[lv]; i++) { const [x, y] = pos(lv, i); LP.g.dot(ctx, x, y, (lv === 3 ? 3 : lv === 0 ? 14 : 9) * u, C.text); } }
    if (p.path > 0) { for (let lv = 1; lv < 4; lv++) { const u = L5.clamp01(p.path * 3 - (lv - 1)); if (u <= 0) continue; const [x, y] = pos(lv, path[lv]), [px, py] = pos(lv - 1, path[lv - 1]); LP.g.line(ctx, px, py, U.lerp(px, x, u), U.lerp(py, y, u), { color: C.n, width: 6 }); LP.g.dot(ctx, x, y, 12 * u, C.n, 1); } }
  }, { x: 960, y: 560, w: 1560, h: 700, lv: 0, path: 0 });
  const lvl = counts.map((c, i) => LP.text(`${c} ${i === 0 ? 'root' : 'prefixes'}`, { x: 120, y: 260 + i * 190 - 40, size: 30, color: C.dim, anchor: 'l' }));
  const pl = [['11', 1], ['17', 2], ['107', 3]].map(([t, lv]) => { const x = -750 + (path[lv] + .5) * 1500 / counts[lv] + 960; return LP.text(`<n>${t}</n>`, { x: x + 40, y: 260 + lv * 190 - 30, size: 36, weight: 700, anchor: 'l' }); });
  const comp = LP.text('completion (173, 1373)  \u2192  <n>4\u2009752\u2009717\u2009761 = 11 \u00b7 17 \u00b7 107 \u00b7 173 \u00b7 1373</n>', { x: 960, y: 960, size: 38 });
  const timer = LP.text('<good>0.1 s</good>', { x: 1720, y: 200, size: 44, weight: 700, anchor: 'r' });
  s.say('A five-prime class is bigger, but still tame. {@c}Class seventy-six, sixty-four, one, five: one root, six branches, then twenty-six, then three hundred twenty-two prefixes, {@m}and a single member: eleven times seventeen times one hundred seven times one hundred seventy-three times one thousand three hundred seventy-three.');
  s.play(LP.create(ftree, { dur: .3 }), LP.fadeIn(lvl[0]));
  s.at('c');
  s.play(ftree.to({ lv: 1 }, { dur: .6 }), LP.fadeIn(lvl[1]));
  s.play(ftree.to({ lv: 2 }, { dur: .6 }), LP.fadeIn(lvl[2]));
  s.play(ftree.to({ lv: 3 }, { dur: .8 }), LP.fadeIn(lvl[3]));
  s.at('m');
  s.play(ftree.to({ path: 1 }, { dur: 2 }), LP.stagger(.6, ...pl.map(t => LP.fadeIn(t, { from: 'left' }))));
  s.play(LP.fadeIn(comp, { from: 'down' }), LP.fadeIn(timer));
  s.badge('COMPUTED', 'checks/c2');

  // B3.10 — the seven-prime class (65, 64, 1, 7)
  s.say('Now a seven-prime class: sixty-five, sixty-four, one, seven. {@g}Here the first gap is one. {@a}There are sixty-nine choices for the first prime, two thousand nine hundred one prefixes of two primes, and four hundred thirty-six thousand of three. {@f}And four more levels to go.');
  s.play(LP.fadeOut(ftree, lvl, pl, comp, timer, { dur: .5 }));
  s.title('Class (<d>65</d>, <phi>64</phi>, 1, <n>7</n>): prefixes by depth');
  const ax = LP.axes({ x: 820, y: 590, w: 1040, h: 560, xr: [-.6, 5.6], yr: [1, 1e7], ylog: true, xstep: 1, xlabel: 'depth (primes chosen)', ylabel: 'prefixes', size: 30 });
  const vb = [1, 69, 2901, 436775];
  const bars = vb.map((y, i) => L5.axBar(ax, i, y, { color: [C.text, C.n, C.d, C.bad][i] }));
  const bvl = vb.map((y, i) => LP.text(U.fmt(y), { x: ax.p(i, y)[0], y: ax.p(i, y)[1] - 26, size: 32, color: [C.text, C.n, C.d, C.bad][i], weight: 600 }));
  const ghost = LP.custom((ctx, p) => { for (const X of [4, 5]) { const [x0, yb] = ax.p(X - .3, 1), [x1, yt] = ax.p(X + .3, 1e7); const loc = (q) => [q[0] - p.x, q[1] - p.y]; const a = loc([x0, yt - 30]), b = loc([x1, yb]); ctx.setLineDash([10, 8]); ctx.strokeStyle = C.bad; ctx.lineWidth = 3; ctx.globalAlpha *= p._draw; ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.setLineDash([]); LP.g.text(ctx, '?', (a[0] + b[0]) / 2, a[1] + 60, { size: 56, color: C.bad, weight: 700 }); } }, { x: 960, y: 540, w: 10, h: 10 });
  const p1t = LP.tex(String.raw`\cn{p_1} > \frac{65}{65-64} = 65, \qquad \cn{p_1} \le 451`, { x: 1560, y: 330, size: 40 });
  s.play(LP.create(ax, { dur: .8 }));
  s.at('g');
  s.play(LP.write(p1t, { dur: 1.2 }));
  s.at('a');
  s.play(LP.stagger(.7, ...bars.map((b, i) => LP.par(LP.create(b, { dur: .7 }), LP.fadeIn(bvl[i]).delay(.5)))));
  s.at('f');
  s.play(LP.create(ghost, { dur: .8 }));
  s.badge('COMPUTED', 'checks/c2, c2b');

  // B3.11 — the culprit p1 = 67
  s.say('The culprit is the first prime sixty-seven. {@g}Its gap is only two, so the second prime may lie anywhere from two thousand one hundred forty-six to twelve thousand eight hundred sixty-seven. {@f}The tree is finite, but far too large to walk.');
  s.play(LP.fadeOut(ax, ghost, p1t, bars, bvl, { dur: .5 }));
  s.title('The 69 first primes and their numbers of children');
  const ax2 = LP.axes({ x: 900, y: 600, w: 1360, h: 520, xr: [0, 70], yr: [0, 600], xstep: 10, ystep: 100, xlabel: 'first prime (67, 71, 73, \u2026, 449)', ylabel: 'children', size: 30, xfmt: v => '' });
  const kb = L5.D.level1.map((r, i) => L5.axBar(ax2, i + .5, r[4], { width: .7, color: i === 0 ? C.bad : i < 3 ? C.d : C.n }));
  s.play(LP.create(ax2, { dur: .6 }), L5.grow(kb, { lag: .025, dur: .5 }).delay(.3));
  const [tx, ty] = ax2.p(.5, 541);
  const lab67 = LP.text('<bad>67: 541 children</bad>', { x: tx + 30, y: ty + 10, size: 34, anchor: 'l', weight: 600 });
  const dl = LP.tex(String.raw`\cgap{\Delta_1} = 65\cdot 66 - 64 \cdot 67 = 2`, { x: 1300, y: 300, size: 44 });
  s.at('g');
  s.play(LP.fadeIn(lab67, { from: 'left' }), LP.write(dl, { dur: 1 }));
  const rangeBar = LP.text('<good>p\u2082 \u2208 [2146, 12\u2009867]</good>', { x: 1300, y: 380, size: 40, weight: 600 });
  const small = LP.text('<d>71: \u0394 6, 299 \u00b7 73: \u0394 8, 96</d>', { x: 1300, y: 450, size: 34 });
  s.play(LP.fadeIn(rangeBar, { scale: .7 }), LP.fadeIn(small, { from: 'up' }).delay(.6));
  const fw = LP.text('finite \u2014 but not walkable', { x: 1300, y: 540, size: 44, weight: 700, color: C.bad });
  s.at('f');
  s.play(LP.fadeIn(fw, { from: 'down' }), LP.indicate(lab67, { color: C.bad }));

  s.activity({
    id: 'feel-gap', title: 'Feel the gap',
    prompt: 'Class (<d>65</d>, <phi>64</phi>, 1, <n>7</n>): choose the first prime <n>p\u2081</n>. The gap is \u0394\u2081 = p\u2081 \u2212 65; the window for <n>p\u2082</n> runs from the floor a\u2081/\u0394\u2081 to the ceiling of rule (ii) with t = 6. Which <n>p\u2081</n> gives the widest window, and why?',
    controls: [{ type: 'slider', id: 'i', label: 'first prime (index)', min: 0, max: 68, value: 0, fmt: i => String(L5.D.level1[i][0]) }],
    demo: (dd, v) => {
      const [p1, dlt, lo, hi, kids] = L5.D.level1[v.i];
      const lg = x => 160 + (Math.log10(x) - 2) / (Math.log10(20000) - 2) * 1600;
      dd.add(LP.line([160, 520], [1760, 520], { color: C.dim, width: 3 }));
      [100, 1000, 10000].forEach(x => { dd.add(LP.line([lg(x), 505], [lg(x), 535], { color: C.dim, width: 3 })); dd.add(LP.text(U.fmt(x), { x: lg(x), y: 585, size: 44, color: C.dim })); });
      dd.add(LP.rect({ x: (lg(lo) + lg(hi)) / 2, y: 520, w: lg(hi) - lg(lo), h: 60, r: 8, fill: U.rgba(C.L, .3), stroke: C.L, width: 3 }));
      dd.add(LP.text(`p\u2082 \u2208 [${U.fmt(lo)}, ${U.fmt(hi)}]`, { x: 960, y: 420, size: 60, color: C.L, weight: 600 }));
      dd.add(LP.text(`p\u2081 = <n>${p1}</n>,   \u0394\u2081 = <d>${dlt}</d>,   ${kids} admissible second primes`, { x: 960, y: 200, size: 62, weight: 600 }));
      dd.add(LP.text('log scale for p\u2082', { x: 960, y: 680, size: 40, color: C.dim }));
      L5.D.level1.forEach((r, k) => dd.add(LP.rect({ x: 200 + k * 22.6, y: 980 - r[4] * .3 / 2, w: 16, h: Math.max(2, r[4] * .3), r: 2, fill: k === v.i ? C.n : U.rgba(C.d, .6), stroke: null })));
    },
    readout: v => { const r = L5.D.level1[v.i]; return `window width ${U.fmt(r[3] - r[2])}  \u00b7  roughly proportional to 1/\u0394\u2081`; },
    choices: ['67', '71', '449'], answer: 0,
    feedback: ['Yes: \u0394\u2081 = 2 is the smallest gap, and the floor a\u2081/\u0394\u2081 shrinks like 1/\u0394\u2081 while the window widens. In the six-prime class (75, 64, 1, 6) the first prime 7 also has gap 2 (chapter 4).', 'Gap 6: three times smaller window than for 67.', 'Gap 384: the window [450, 452] is almost empty.'],
    hold: 2,
  });
});
