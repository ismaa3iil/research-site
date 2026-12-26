/* Chapter 8: finite or infinite?  The branching model of paper D (HEURISTIC): the search tree as a family tree,
   step 1 (critical), step 2 (rule ii makes it subcritical), the test on 170 classes, the conjecture, Lehmer's
   column in the model, activity A7 (branching explorer, live trees). */
LP.chapter('08_model', { title: 'Finite or infinite?', subtitle: 'a branching model' }, s => {
  const { C, util: U, g } = LP; const L6 = LP.L6;
  s.card({ hold: .4 });

  /* tree renderer: nodes from L6.classTree */
  const treeMob = (nodes, o = {}) => {
    const W = o.W || 1640, DY = o.DY || 200; const leaves = []; const pos = new Map();
    const lay = nd => { if (!nd.kids.length) { leaves.push(nd); return; } nd.kids.forEach(lay); }; lay(nodes[0]);
    const sp = W / Math.max(1, leaves.length); leaves.forEach((nd, i) => pos.set(nd, -W / 2 + sp * (i + .5)));
    const px = nd => { if (pos.has(nd)) return pos.get(nd); const xs = nd.kids.map(px); const x = (Math.min(...xs) + Math.max(...xs)) / 2; pos.set(nd, x); return x; }; px(nodes[0]);
    const compact = sp < 64; const R = compact ? Math.max(4, sp * .3) : Math.min(30, sp * .36);
    const m = LP.custom((ctx, p) => { const A = ctx.globalAlpha;
      for (const nd of nodes) { if (!nd.par) continue; const v = U.clamp(p.grow - nd.depth + 1); if (v <= 0) continue; const x0 = pos.get(nd.par), y0 = (nd.depth - 1) * DY, x1 = pos.get(nd), y1 = nd.depth * DY; ctx.globalAlpha = A * (nd.cut ? 1 - .75 * p.cutA : 1); g.line(ctx, x0, y0 + R, U.lerp(x0, x1, v), U.lerp(y0 + R, y1 - R, v), { color: nd.cut && p.cutA > .5 ? C.bad : C.dim, width: compact ? 1.5 : 3 }); }
      for (const nd of nodes) { const v = U.clamp(p.grow - nd.depth + .2); if (v <= 0) continue; const x = pos.get(nd), y = nd.depth * DY; const fade = nd.cut ? 1 - .7 * p.cutA : 1; ctx.globalAlpha = A * Math.min(1, v * 2) * fade;
        const lab = nd.depth ? String(nd.prefix[nd.prefix.length - 1]) : `${o.j}/${o.d}`; g.dot(ctx, x, y, nd.depth ? R : Math.max(R, 40), nd.depth ? '#2a3a5c' : U.rgba(C.phi, .85)); if (!compact || !nd.depth) g.text(ctx, lab, x, y + 1, { size: nd.depth ? Math.min(28, R * .95) : 30, weight: 700, color: nd.depth ? C.n : C.bg0 });
        if (nd.cut && p.cutA > .01) { ctx.globalAlpha = A * p.cutA; g.line(ctx, x - R - 6, y - R - 6, x + R + 6, y + R + 6, { color: C.bad, width: 4 }); g.line(ctx, x - R - 6, y + R + 6, x + R + 6, y - R - 6, { color: C.bad, width: 4 }); }
        if (nd.depth && p.tags > .01 && !(nd.cut && p.cutA > .5)) { ctx.globalAlpha = A * U.clamp(p.tags * 2 - nd.depth + 1) * fade; const ty = y + R + (compact ? 10 : 30);
          if (nd.comp === 'member') { const n = nd.prefix.reduce((a, q) => a * BigInt(q), 1n) * nd.cv; if (compact) g.dot(ctx, x, ty, R * .8, C.n, .6); else { g.dot(ctx, x, ty, 9, C.n, .8); g.text(ctx, L6.fmt(n), x, ty + 30, { size: 28, color: C.n, weight: 700 }); } }
          else if (nd.comp === 'not prime') { if (compact) g.dot(ctx, x, ty, R * .6, C.bad); else { g.text(ctx, L6.fmt(nd.cv), x, ty + 6, { size: 26, color: C.bad }); } }
          else if (!compact) g.dot(ctx, x, ty, 5, C.dim); }
      } ctx.globalAlpha = A; }, Object.assign({ w: W + 60, h: DY * 3 + 80, grow: 0, tags: 0, cutA: 0 }, o));
    m.localBox = () => ({ l: -W / 2 - 40, t: -50, r: W / 2 + 40, b: DY * Math.max(...nodes.map(n => n.depth)) + 110 });
    m.nodes = nodes; m.ptOf = nd => LP.toStage(m, pos.get(nd), nd.depth * DY); return m;
  };

  /* ---- 8.1  lambda rows finite, Euler rows unknown */
  s.title('Finite or infinite?');
  s.badge('HEURISTIC', 'paper D, Section 7');
  const left = LP.text('<lam><b>\u03bb-spectrum</b></lam>\nrows G(<d>d</d>):  <good>finite</good>', { x: 520, y: 450, size: 46, align: 'center', bg: U.rgba(C.panel, .95), bgStroke: U.rgba(C.lam, .7), pad: 40, lineHeight: 1.6 });
  const right = LP.text('<phi><b>Euler spectrum</b></phi>\nrows \u03a6(<d>d</d>):  <bad>???</bad>', { x: 1400, y: 450, size: 46, align: 'center', bg: U.rgba(C.panel, .95), bgStroke: U.rgba(C.phi, .7), pad: 40, lineHeight: 1.6 });
  const lB = L6.badgeL('PROVED', 'Somer', 380, 640), rB = L6.badgeL('OPEN', 'finite? infinite?', 1220, 640);
  const lens = LP.text('a model, not a proof', { x: 960, y: 820, size: 40, color: C.d, weight: 600 });
  s.say('In the lambda spectrum each row is finite: a theorem. {@here}Here, nobody can prove that a single row is finite, nor that a single one is infinite. {@model}Paper D offers a model instead. {@heur}It is a heuristic, and we will treat it as one.');
  s.play(LP.fadeIn(left, { from: 'left' }), LP.fadeIn(lB).delay(.4));
  s.play(LP.fadeIn(right, { from: 'right' }), LP.fadeIn(rB).delay(.4), { at: 'here', offset: -.3 });
  s.play(LP.wiggle(right, { amp: .03 }), { at: 'model' });
  s.play(LP.fadeIn(lens, { from: 'up' }), { at: 'heur', offset: -.3 });

  /* ---- 8.2  the family tree of the class 5/6 */
  s.title('The search tree as a family tree:  class 5/6');
  const T56 = L6.classTree(6, 5, 3, false);
  const tm = treeMob(T56, { x: 960, y: 230, W: 1640, DY: 270, d: 6, j: 5 });
  const key = LP.text('<n>\u25cf</n> member    <bad>red</bad>: forced number not prime    <dim>\u25cf not an integer</dim>', { x: 960, y: 960, size: 30 });
  s.say('Think of the search tree as a family tree. {@kids}Each prefix of primes has children: the next primes in its window. {@born}A member is born when the forced last number happens to be a prime. {@here}Here is the class five sixths.');
  s.play(LP.fadeOut(left, right, lB, rB, lens, { dur: .5 }), LP.create(tm, { dur: .2 }).delay(.3), tm.to({ grow: .6 }, { dur: 1 }).delay(.3));
  s.play(tm.to({ grow: 1.2 }, { dur: 1.2 }), { at: 'kids', offset: -.4 });
  s.play(tm.to({ grow: 2.2 }, { dur: 1.8 }));
  s.play(tm.to({ tags: 1.2 }, { dur: 1.4 }), LP.fadeIn(key), { at: 'born', offset: -.2 });
  s.play(tm.to({ tags: 2.2 }, { dur: 1.4 }));
  s.wait(1.2);

  /* ---- 8.3  step 1: critical */
  s.title('Step 1: ignore the arithmetic');
  const SZ1 = [1, 3, 4, 4, 5, 4, 5], SZ2 = [1, 3, 3, 2, 2, 1, 1];
  const gen = LP.custom((ctx, p) => { const A = ctx.globalAlpha; let prev = null;
    for (let gi = 0; gi < 7; gi++) { const v = U.clamp(p.k - gi); if (v <= 0) break; const n = Math.round(U.lerp(SZ2[gi], SZ1[gi], U.clamp((p.theta - .62) / .38))); const xs = []; for (let i = 0; i < n; i++) xs.push((i - (n - 1) / 2) * 92); const y = gi * 74;
      if (prev) { ctx.globalAlpha = A * v * .7; xs.forEach((x, i) => { const px = prev[Math.min(prev.length - 1, Math.floor(i * prev.length / n))]; g.line(ctx, px, y - 62, x, y - 12, { color: C.dim, width: 2.5 }); }); }
      ctx.globalAlpha = A * v; xs.forEach(x => g.dot(ctx, x, y, 12, gi ? C.n : C.phi)); g.text(ctx, String(n), 300, y, { size: 28, color: C.dim }); prev = xs; }
    ctx.globalAlpha = A; g.text(ctx, 'generation sizes', 300, -40, { size: 26, color: C.dim }); }, { x: 420, y: 360, w: 640, h: 560, k: 0, theta: 1 });  gen.localBox = () => ({ l: -320, t: -60, r: 340, b: 470 });
  const off = LP.counter({ x: 420, y: 250, value: 1, dec: 2, size: 48, color: C.L, prefix: 'average offspring  ' });
  const ax = LP.axes({ x: 1330, y: 520, w: 780, h: 400, xr: [1, 12], yr: [0, 1.2], xstep: 1, ystep: .5, xlabel: 's', ylabel: 'expected members E\u209b  (schematic)', size: 28 });
  const lim = .62; const Es = ax.plot(x => lim * (1 - Math.exp(-(x - .6) * .9)), { color: C.L, width: 5, x0: 1, x1: 12 });
  const lvl = ax.plot(x => lim, { color: C.phi, width: 3, dash: [10, 8], x0: 1, x1: 12 });
  const I0 = L6.texOr(String.raw`e^{-\gamma} I_0, \qquad I_0 = \dfrac{\log \cd{d}}{(\cd{d}-\cphi{j}) \log^2\!\big(\cd{d}/(\cd{d}-\cphi{j})\big)}`, 'level  exp(\u2212\u03b3) I\u2080,   I\u2080 = log <d>d</d> / ((<d>d</d> \u2212 <phi>j</phi>) log\u00b2(<d>d</d>/(<d>d</d> \u2212 <phi>j</phi>)))', { x: 1330, y: 196, size: 40 });
  const crit = LP.text('critical: neither favours nor penalises one more prime', { x: 1330, y: 830, size: 32, color: C.phi });
  const test = LP.text('<dim>19 classes: totals of E\u209b = 3.74, 3.74, 3.49 for s = 2, 3, 4; limit 3.64</dim>', { x: 1330, y: 900, size: 28 });
  s.say('Step one ignores arithmetic, and pretends the forced number is prime with the usual probability. {@then}Then something remarkable happens: {@same}the expected number of members with s primes tends to the same positive constant for every s. {@crit}The equation is exactly critical.');
  s.play(LP.fadeOut(tm, key, { dur: .5 }));
  s.play(LP.create(gen, { dur: .2 }), gen.to({ k: 7 }, { dur: 4, ease: 'linear' }), LP.fadeIn(off));
  s.play(LP.create(ax, { dur: .8 }), { at: 'same', offset: -.8 });
  s.play(LP.create(Es, { dur: 1.6 }), LP.create(lvl, { dur: 1.6 }));
  s.play(LP.write(I0), { at: 'crit', offset: -.4 });
  s.play(LP.fadeIn(crit, test, { lag: .4 }));

  /* ---- 8.4  step 2: rule (ii) makes it subcritical */
  s.title('Step 2: add the arithmetic');
  const th = L6.texOr(String.raw`\theta = \prod_{p \mid \cn{n},\ p \nmid \cphi{j}} \Big(1 - \frac{1}{p-1}\Big) < 1`, '\u03b8 = \u220f (1 \u2212 1/(p \u2212 1)) < 1     (p | <n>n</n>, p \u2224 <phi>j</phi>)', { x: 1330, y: 196, size: 44 });
  const Es2 = ax.plot(x => lim * (1 - Math.exp(-(x - .6) * .9)) * Math.pow(.78, Math.max(0, x - 2)), { color: C.bad, width: 5, x0: 1, x1: 12 });
  const sub = LP.text('subcritical: the expected numbers decay geometrically', { x: 1330, y: 830, size: 32, color: C.bad });
  s.say('Step two adds the arithmetic: the second rule. {@each}Each new prime must avoid being one more than a multiple of the earlier primes that do not divide j. {@cost}That costs a fixed fraction at every step, {@sub}so the critical process becomes subcritical.');
  s.play(LP.fadeOut(I0, crit, test, { dur: .4 }), LP.write(th).delay(.4));
  s.play(gen.to({ theta: .62 }, { dur: 1.4 }), LP.count(off, .8, { dur: 1.4 }), { at: 'each', offset: .6 });
  s.play(LP.create(Es2, { dur: 1.8 }), { at: 'cost', offset: -.3 });
  s.play(LP.fadeIn(sub), LP.to(Es, { opacity: .3 }, { dur: .6 }), { at: 'sub', offset: -.2 });

  /* ---- 8.5  the test on 170 classes */
  s.title('Is the model any good?');
  const M = [['s = 2', 106.8, 49], ['s = 3', 160.4, 154], ['s = 4', 188.3, 172]];
  const mb = LP.barChart({ x: 640, y: 560, w: 760, h: 420, size: 30, max: 200, showValues: true, fmt: v => (Math.round(v * 10) / 10).toString(), data: M.flatMap(([l, a, b]) => [{ label: 'model', value: a, color: C.d }, { label: 'found', value: b, color: C.n }]) });
  const mg = M.map(([l], i) => LP.text(l, { x: 640 - 380 + (i + .5) * 760 / 3, y: 850, size: 32, weight: 700 }));
  const mT = LP.text('170 classes, 4 \u2264 <d>d</d> \u2264 33, <phi>j</phi> > <d>d</d>/2; parameter-free model', { x: 640, y: 280, size: 30, color: C.dim });
  const bands = LP.table({ rows: [['band', 's = 2', 's = 3', 's = 4'], ['j/d \u2265 0.9', '44.7 / 22', '87.1 / 77', '118.9 / 102'], ['0.75 \u2264 j/d < 0.9', '36.3 / 16', '53.1 / 48', '54.0 / 55'], ['0.5 < j/d < 0.75', '25.8 / 11', '20.1 / 29', '15.4 / 15']], x: 1460, y: 560, colW: [260, 160, 160, 190], rowH: 70, size: 30, colColors: [C.phi, C.text, C.text, C.text] });
  const bT = LP.text('model / found, by band (paper D, Table 6)', { x: 1460, y: 380, size: 30, color: C.dim });
  s.say('Is the model any good? {@test}It was tested on one hundred seventy classes. {@three}For three primes it predicts about one hundred sixty members, and there are one hundred fifty-four. {@four}For four primes, about one hundred eighty-eight, against one hundred seventy-two. {@two}For two primes it is about twice too large.');
  s.clear({ keep: [s.badgeMob, s.titleMob], dur: .5 });
  s.play(LP.fadeIn(mT), LP.create(mb, { dur: 2 }), LP.fadeIn(mg, { lag: .3 }));
  s.play(LP.fadeIn(bT), bands.reveal({ lag: .12 }), { at: 'four', offset: -.4 });
  s.play(bands.highlightCol(1, C.bad), { at: 'two', offset: -.2 });

  /* ---- 8.6  the conjecture */
  s.title('What the model suggests');
  const conj = LP.text('<b>Conjecture.</b>  Every class \u03a6(<d>d</d>, <phi>j</phi>) is finite;\nequivalently, every row \u03a6(<d>d</d>) is finite.', { x: 960, y: 290, size: 44, align: 'center', bg: U.rgba(C.panel, .95), bgStroke: U.rgba(C.lam, .8), pad: 30 });
  const cjB = L6.badgeL('CONJECTURE', 'paper D, Conjecture 1.5', 720, 430);
  const bb = LP.barChart({ x: 700, y: 700, w: 700, h: 300, size: 28, max: 4, showValues: true, fmt: v => v.toFixed(2), data: [0.56, 1.92, 2.84, 3.74].map((v, i) => ({ label: `s = ${i + 2}`, value: v, color: C.d })) });
  const bbT = LP.text('<phi>j/d</phi> \u2265 0.9: mean members per class, still rising', { x: 700, y: 494, size: 30, color: C.dim });
  const low = LP.text('<phi>j/d</phi> < 0.5:\n<b>4</b> members in <b>629</b> classes', { x: 1450, y: 680, size: 40, align: 'center' });
  const cap86 = LP.text('a row is probably finite, and probably impossible to list completely', { x: 960, y: 920, size: 34, color: C.d });
  s.say('What it suggests: every class, and so every row, is finite. {@but}But near the diagonal, where j over d is close to one, {@decay}the decay starts only when s is about d over d minus j. {@dig}Such numbers have far too many digits to compute.');
  s.play(LP.fadeOut(mb, mT, bands, bT, ...mg, { dur: .5 }));
  s.play(LP.fadeIn(conj, { scale: .9 }), LP.fadeIn(cjB, { from: 'left' }).delay(.5));
  s.play(LP.fadeIn(bbT), LP.create(bb, { dur: 1.4 }), { at: 'but', offset: -.3 });
  s.play(LP.fadeIn(low, { from: 'right' }), { at: 'decay' });
  s.play(LP.fadeIn(cap86, { from: 'up' }), { at: 'dig', offset: -.3 });

  /* ---- 8.7  Lehmer's column in the model */
  s.title("Lehmer's column in the model");
  const ch = [5, 7, 13, 17, 19, 23, 37, 59, 67, 73, 83];
  const beads = LP.beads({ colors: ch.map(() => C.n), labels: ch, x: 960, y: 330, ring: 0, spacing: 140, r: 46, size: 34 });
  const loss = LP.text('loss exponent grows by about 0.75 per extra prime:  8.1 at s = 14', { x: 960, y: 520, size: 36 });
  const ex87 = L6.texOr(String.raw`\text{expected solutions of } \cn{n}-1 = 2\,\ph(\cn{n}) \text{ with } s \ge 14 \;<\; 10^{-3}`, 'expected solutions of <n>n</n> \u2212 1 = 2 <phi>\u03c6(n)</phi> with s \u2265 14  <  10\u207b\u00b3', { x: 960, y: 650, size: 50 });
  const hB = L6.badgeL('HEURISTIC', 'paper D, Section 7', 760, 750);
  const red = LP.text('the model cannot be tested in column 1: there is nothing to count', { x: 960, y: 880, size: 34, color: C.bad });
  s.say("And Lehmer's column in the model? {@chain}Along the most favourable chain of primes, {@exp}the expected number of solutions of n minus one equals two phi of n, with fourteen or more primes, comes out below one in a thousand. {@rough}A rough hint, not a proof.");
  s.play(LP.fadeOut(conj, cjB, bb, bbT, low, cap86, { dur: .5 }));
  s.play(LP.create(beads, { dur: 1.6 }), { at: 'chain', offset: -.3 });
  s.play(LP.fadeIn(loss, { from: 'up' }));
  s.play(LP.write(ex87, { dur: 1.6 }), { at: 'exp', offset: .4 });
  s.play(LP.fadeIn(hB, { from: 'left' }));
  s.play(LP.fadeIn(red), { at: 'rough', offset: -.3 });

  /* ---- 8.8  activity A7 */
  s.title('Grow the trees yourself');
  const T89 = L6.classTree(9, 8, 3, false);
  const tA = treeMob(T56, { x: 960, y: 210, W: 1640, DY: 270, d: 6, j: 5, grow: 2.2, tags: 2.2 });
  const tB = treeMob(T89, { x: 960, y: 210, W: 1700, DY: 270, d: 9, j: 8 });
  const mem89 = T89.filter(n => n.comp === 'member').map(n => L6.fmt(n.prefix.reduce((a, q) => a * BigInt(q), 1n) * n.cv));
  const mt = LP.text(`class <phi>8</phi>/<d>9</d>, at most three primes:  <n>${mem89.join(',  ')}</n>`, { x: 960, y: 960, size: 32 });
  s.say('Now grow the trees yourself. {@pick}Pick a class, watch the windows open, {@leaf}and see which leaves become members, {@cut}and which branches the second rule cuts away.');
  s.play(LP.fadeOut(beads, loss, ex87, hB, red, { dur: .5 }));
  s.play(LP.fadeIn(tA, { dur: .5 }));
  s.play(tA.to({ cutA: 1 }, { dur: 1 }), { at: 'pick', offset: .2 });
  s.play(LP.fadeOut(tA, { dur: .4 }), LP.create(tB, { dur: .2 }), { at: 'leaf', offset: -.3 });
  s.play(tB.to({ grow: 2.2 }, { dur: 1.6 }), tB.to({ tags: 2.2 }, { dur: 1.6 }).delay(.6), LP.fadeIn(mt).delay(1.4));
  s.play(tB.to({ cutA: 1 }, { dur: .9 }), { at: 'cut', offset: -.2 });
  s.activity({ id: 'A7', title: 'Branching explorer',
    prompt: 'Compare the classes <phi>5</phi>/<d>6</d>, <phi>8</phi>/<d>9</d> and <phi>3</phi>/<d>7</d>: which class is richest, and why?',
    controls: [{ type: 'stepper', id: 'd', label: 'row <d>d</d>', min: 3, max: 40, value: 6 }, { type: 'stepper', id: 'j', label: 'column <phi>j</phi>', min: 1, max: 39, value: 5 }, { type: 'buttons', id: 's', label: 'primes s \u2264', options: [2, 3], value: 3 }, { type: 'toggle', id: 'r2', label: 'apply rule (ii)', value: false, names: ['off', 'on'] }],
    demoSize: [1800, 900], demoHeight: 430,
    demo: (d, v) => { L6.overlayExtras('phi&cd=' + v.d + '&cj=' + v.j + '&cs=' + v.s, 'search this class in the Explorer'); const j = Math.min(v.j, v.d - 1); if (L6.gcd(v.d, j) !== 1) { d.add(LP.text(`<bad>gcd(${v.d}, ${j}) \u2260 1: there is no class ${j}/${v.d}</bad>`, { x: 900, y: 450, size: 48 })); return; }
      const T = L6.classTree(v.d, j, v.s, v.r2, 3000); const m = treeMob(T, { x: 900, y: 120, W: 1700, DY: v.s === 2 ? 340 : 300, d: v.d, j }); d.add(m); d.play(m.to({ grow: 2.2 }, { dur: 1.4 }), m.to({ tags: 2.2, cutA: v.r2 ? 1 : 0 }, { dur: 1.4 }).delay(.6)); },
    readout: v => { const j = Math.min(v.j, v.d - 1); if (L6.gcd(v.d, j) !== 1) return ''; const T = L6.classTree(v.d, j, v.s, v.r2, 3000); const mem = T.filter(n => n.comp === 'member' && !n.cut).map(n => L6.fmt(n.prefix.reduce((a, q) => a * BigInt(q), 1n) * n.cv)); const cut = T.filter(n => n.cut).length; return `class <phi>${j}</phi>/<d>${v.d}</d>, s \u2264 ${v.s}:  ${T.length - 1} prefixes,  <n>${mem.length} member${mem.length === 1 ? '' : 's'}</n>${mem.length ? ': <n>' + mem.slice(0, 8).join(', ') + (mem.length > 8 ? ', \u2026' : '') + '</n>' : ''}${v.r2 ? `,  <bad>${cut} cut by rule (ii)</bad>` : ''}`; },
    reveal: 'Classes with <phi>j</phi>/<d>d</d> near 1 have wide windows and many members (8/9 is the richest of the three). 3/7 has <phi>j</phi>/<d>d</d> < 1/2: no member with few primes. In the bands table, the classes with j/d < 1/2 and d \u2264 64 have only 4 members among 629 classes.',
    hold: 2 });
});
