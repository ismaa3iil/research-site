/* Chapter 3 — The prime side: Artin's spectrum. Existential lines 1/phi(d); Artin's constant derived as a sieve;
   measured shares against the Wagstaff-Moree densities; base dependence; universality; prime mass through 64. */
LP.chapter('03_artin', { title: 'The prime side: Artin\u2019s spectrum', kicker: 'Chapter 3' }, s => {
  const { C, util: U, g } = LP; const L3 = LP.L3, D = L3.D;
  const GY = { x0: 160, x1: 1760, y: 720 };
  const keepT = () => ({ dur: .5, keep: s.titleMob });
  s.card({ hold: .4 });
  s.title('The prime side: Artin\u2019s spectrum');
  const X8 = '100000000', P8 = D.primes['10'][X8].primes; // 5 761 453

  // ---------------------------------------------------------------- 3.1
  s.say('Now the primes. Allow any base, and a prime p can sit on line d {@e}exactly when d divides p minus one. {@dir}By Dirichlet\u2019s theorem on primes in progressions, that happens for one in phi of d of all primes. {@inf}Every line is infinite.');
  const axis = L3.axis({ G: GY, lp: 'rb' });
  const ex = L3.bars(axis, D.exist, { H: 420, max: 1, color: C.n });
  s.play(LP.create(axis, { dur: 1 }));
  s.at('e');
  const dir = LP.tex(String.raw`\#\{\cn{p} \le x :\ \cd{d} \mid \cn{p}-1\} \;\sim\; \frac{1}{\cphi{\varphi(\cd{d})}}\,\pi(x)`, { x: 1060, y: 220, size: 60 });
  s.play(LP.write(dir, { dur: 1.4 }));
  s.at('dir');
  s.play(LP.create(ex, { dur: 4 }));
  s.badge('PROVED', 'Dirichlet');
  s.at('inf');
  const exl = LP.text('<n>height</n> = share of primes that can sit on line <d>d</d> in some base: <n>1</n>, <n>1</n>, <n>1/2</n>, <n>1/2</n>, <n>1/4</n>, \u2026', { x: 960, y: 880, size: 34 });
  s.play(LP.fadeIn(exl, { from: 'up' }), LP.indicate(ex, { color: C.n, scale: 1, glow: 24 }));

  // ---------------------------------------------------------------- 3.2
  s.say('That is the spectrum over all bases. {@f}A finer question fixes one base, say ten, and asks: for what share of primes is the period of one over p exactly p minus one? {@pr}These are the primes with ten as a primitive root.');
  s.play(ex.to({ outline: 1 }, { dur: .8 }), LP.fadeOut(exl, dir, { dur: .5 }));
  s.at('f');
  const b10 = L3.chip('<base>base b = 10</base>', { x: 250, y: 200, size: 40 });
  s.play(LP.fadeIn(b10, { from: 'left' }));
  const plist = [7, 11, 13, 17, 19, 23, 29, 31, 37, 41];
  const pchips = plist.map((p, i) => { const L = U.order(10, p), d = (p - 1) / L; return { p, L, d, m: L3.chip(d === 1 ? `<n>${p}</n> <L>L = ${L}</L> <good>\u2713</good>` : `<dim>${p}  d = ${d}</dim>`, { x: 200 + (i % 5) * 380, y: 330 + Math.floor(i / 5) * 90, size: 34 }) }; });
  const rays = [];
  const one = L3.bars(axis, [0.374], { H: 420, max: 1, color: C.n, bw: .8, glow: 1 });
  s.play(LP.stagger(.6, pchips.map(q => LP.fadeIn(q.m, { from: 'right', dist: 30 }))));
  s.at('pr');
  const anims = []; pchips.forEach((q, i) => { if (q.d !== 1) return; const b = q.m.box(); const r = L3.ray([b.cx, b.b], [axis.Xat(1), GY.y - 30], { color: C.n }); rays.push(r); anims.push(LP.create(r, { dur: .6 }).delay(i * .12)); });
  s.play(LP.par(...anims), LP.create(one, { dur: 1.2 }).delay(.5));
  s.play(LP.fadeOut(rays, { dur: .4 }));

  // ---------------------------------------------------------------- 3.3 (P2)
  s.say('Pause and predict. {@w}Among all primes, what fraction have ten as a primitive root, so that one over p has the longest possible period? {@h}One half? {@t}One third? {@x}Something stranger?');
  s.play(LP.fadeOut(pchips.map(q => q.m), { dur: .5 }), one.to({ opacity: .35 }, { dur: .5 }));
  s.at('w');
  const pq = LP.text('share of primes with <base>10</base> as a primitive root  =  <b>?</b>', { x: 960, y: 380, size: 48, color: C.text });
  s.play(LP.write(pq, { dur: 1.4 }));
  const pc = ['one half', 'one third', 'something stranger'].map((t, i) => L3.chip(t, { x: 480 + i * 480, y: 520, size: 40 }));
  s.at('h'); s.play(LP.fadeIn(pc[0], { from: 'up' }));
  s.at('t'); s.play(LP.fadeIn(pc[1], { from: 'up' }));
  s.at('x'); s.play(LP.fadeIn(pc[2], { from: 'up' }));
  s.at('end'); s.play(LP.fadeOut(pc, pq, { dur: .3 }));
  s.predict({ question: 'Among all primes, what fraction have <base>10</base> as a primitive root (index <d>d = 1</d>, the longest possible period)?', choices: ['1/2', '1/3', 'something stranger'], answer: 2,
    feedback: ['Too many: about 37 % of primes.', 'Close in size, but not a simple fraction.', 'Yes: Artin\u2019s constant, 0.3739558\u2026'], think: 3 });

  // ---------------------------------------------------------------- 3.4
  s.say('{@ar}Emil Artin guessed the answer in nineteen twenty-seven. {@q}For each prime q, ten fails to be a primitive root if p is one, modulo q, and ten is a q-th power. {@pr}That happens with probability one over q times q minus one.');
  s.clear(keepT());
  const QS = [2, 3, 5, 7, 11]; const W = 1200, SX = 520;
  const sieve = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, ox = 960, oy = 540;
    const left = SX - ox; let P = 1;
    for (let i = 0; i < QS.length; i++) {
      const q = QS[i], f = 1 / (q * (q - 1)); const y = 300 + i * 105 - oy; const u = U.clamp(p.k - i); if (u <= 0) continue;
      const absorbed = U.clamp(p.m - i); // 0: strip visible; 1: merged into the product bar
      ctx.globalAlpha = A * u * (1 - .75 * absorbed);
      g.text(ctx, `q = <n>${q}</n>`, left - 30, y, { size: 38, anchor: 'r', weight: 600 });
      ctx.fillStyle = U.rgba(C.n, .85); g.rrect(ctx, left, y - 26, W * u, 52, 8); ctx.fill();
      const c = U.clamp(p.cut - i); if (c > 0) { const w = W * f * c; ctx.fillStyle = C.bad; g.rrect(ctx, left + W - w, y - 26, w, 52, 6); ctx.fill(); ctx.globalAlpha = A * u * c * (1 - .75 * absorbed);
        g.text(ctx, `<bad>1/${q * (q - 1)}</bad>`, left + W + 24, y, { size: 38, anchor: 'l', weight: 700 }); }
    }
    // the product bar
    if (p.m > 0) { const y = 860 - oy; let Pm = 1, Pf = 1; const mi = Math.floor(p.m), fr = p.m - mi; for (let i = 0; i < Math.min(mi, QS.length); i++) Pm *= 1 - 1 / (QS[i] * (QS[i] - 1)); Pf = mi < QS.length ? Pm * (1 - fr / (QS[mi] * (QS[mi] - 1))) : Pm;
      let len = Pf; if (p.inf > 0) len = U.lerp(Pf, D.A, p.inf);
      ctx.globalAlpha = A * U.clamp(p.m * 3); ctx.strokeStyle = U.rgba(C.text, .35); ctx.lineWidth = 2; g.rrect(ctx, left, y - 32, W, 64, 10); ctx.stroke();
      ctx.fillStyle = C.n; g.rrect(ctx, left, y - 32, W * len, 64, 10); ctx.fill();
      const lab = p.inf > .5 ? `<b>A = 0.3739558\u2026</b>` : mi >= 1 ? `<b>${Pm.toFixed(4)}</b>` : '';
      g.text(ctx, `<n>${lab}</n>`, left + W * len + 24, y, { size: 44, anchor: 'l' });
      g.text(ctx, 'survivors', left - 30, y, { size: 38, anchor: 'r', color: C.n, weight: 600 }); }
    ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1500, h: 700, k: 0, cut: 0, m: 0, inf: 0 });
  const ar = LP.text('Emil Artin, 1927', { x: 960, y: 200, size: 44, color: C.dim });
  s.play(LP.fadeIn(ar, { from: 'up' }));
  s.badge('CONJECTURE', 'Artin, 1927');
  s.at('q');
  s.add(sieve);
  s.play(sieve.to({ k: 5 }, { dur: 2.4 }));
  s.at('pr');
  const prf = LP.tex(String.raw`\Pr\big[\,\cn{p} \equiv 1 \ (\mathrm{mod}\ q)\ \text{and}\ \cb{10} \text{ is a } q\text{th power}\,\big] \approx \frac{1}{q-1}\cdot\frac{1}{q}`, { x: 960, y: 200, size: 50 });
  s.play(LP.fadeOut(ar, { dur: .3 }), LP.write(prf, { dur: 1.4 }).delay(.45), sieve.to({ cut: 5 }, { dur: 2.6 }));
  s.badge('HEURISTIC', 'independence of the events');

  // ---------------------------------------------------------------- 3.5
  s.say('Multiply the survivals over all primes q and you get {@a}Artin\u2019s constant: the product of one minus one over q times q minus one. {@v}Its value is {s:0.3739558|zero point three seven three nine five five eight}.');
  s.play(sieve.to({ m: 5 }, { dur: 3.6, ease: 'linear' }));
  s.at('a');
  const Af = LP.tex(String.raw`A = \prod_{q\ \mathrm{prime}} \Bigl(1 - \frac{1}{q(q-1)}\Bigr)`, { x: 850, y: 186, size: 48 });
  s.play(LP.replace(prf, Af, { dur: .8 }));
  s.at('v');
  s.play(sieve.to({ inf: 1 }, { dur: 1.4 }));
  s.badge('COMPUTED', 'A over the primes below 10\u2077');
  s.wait(1.5);

  // ---------------------------------------------------------------- 3.6
  s.say('And the primes agree. {@c}Below one hundred million there are five million seven hundred sixty-one thousand primes, and ten is a primitive root for {@s}thirty-seven point four one percent of them. {@a}Artin\u2019s prediction: thirty-seven point four zero.');
  s.clear(keepT());
  const ax = LP.axes({ x: 980, y: 560, w: 1300, h: 560, xr: [1e4, 1e8], yr: [.36, .39], xlog: true, ystep: .005, xlabel: 'x', ylabel: 'share of primes p \u2264 x with index 1 in base 10', size: 30, yfmt: v => v.toFixed(3) });
  s.play(LP.create(ax, { dur: 1 }));
  const pts = D.snapshots.map(X => { const q = D.primes['10'][String(X)]; return [X, q.count_d[0] / q.primes]; });
  const Aline = ax.plot(() => D.A, { color: C.text, width: 2.5, dash: [10, 8] });
  const Alab = LP.text('<b>A = 0.37396</b>', { size: 34, anchor: 'l' }); { const [x, y] = ax.p(1.2e4, D.A); Alab.set({ x, y: y + 30 }); }
  s.at('c');
  const ser = ax.series(pts, { color: C.n, width: 4 }); const sc = ax.scatter(pts.map(q => [q[0], q[1], C.n, 10]), { r: 10 });
  s.play(LP.create(ser, { dur: 2.4 }), LP.create(sc, { dur: 2.4 }));
  s.at('s');
  const ro = LP.text(`observed <n><b>0.37409</b></n>   (${L3.fmt(2155288)} of ${L3.fmt(P8)} primes)`, { x: 980, y: 930, size: 36 });
  s.play(LP.fadeIn(ro, { from: 'up' }));
  s.badge('COMPUTED', 'primes below 10\u2078');
  s.at('a');
  s.play(LP.create(Aline, { dur: 1.2 }), LP.fadeIn(Alab));

  // ---------------------------------------------------------------- 3.7
  s.say('Is this a theorem? Not yet. {@h}In nineteen sixty-seven Christopher Hooley proved Artin\u2019s conjecture, but only by assuming the {@g}generalized Riemann hypothesis. {@w}Without that hypothesis, no single base is known to be a primitive root for infinitely many primes.');
  s.clear(keepT());
  const rung = (y, title, kind, note, sub) => { const card = LP.rect({ x: 960, y, w: 1560, h: 130, r: 18, fill: U.rgba(C.panel, .95), stroke: U.rgba(LP.STATUS[kind] || C.dim, .7), width: 3 });
    const t = LP.text(title, { x: 230, y: sub ? y - 16 : y, size: 44, anchor: 'l', weight: 600 }); const b = LP.badge(kind, note, { x: 1710, y, size: 30 }); const extra = sub ? LP.text(sub, { x: 230, y: y + 34, size: 30, anchor: 'l', color: C.dim }) : null; return [card, t, b].concat(extra ? [extra] : []); };
  const r1 = rung(300, 'Artin, 1927: the share is A', 'CONJECTURE', '');
  const r2 = rung(500, 'Hooley, 1967: Artin\u2019s conjecture is true', 'PROVED UNDER GRH', '', 'assuming the generalized Riemann hypothesis');
  const r3 = rung(700, 'Unconditionally: for every single base', 'OPEN', '');
  s.play(LP.stagger(.12, r1.map(m => LP.fadeIn(m, { from: 'right', dist: 60 }))));
  s.at('h'); s.play(LP.stagger(.12, r2.slice(0, 3).map(m => LP.fadeIn(m, { from: 'right', dist: 60 }))));
  s.at('g'); s.play(LP.write(r2[3], { dur: 1.2 }));
  s.at('w'); s.play(LP.stagger(.12, r3.map(m => LP.fadeIn(m, { from: 'right', dist: 60 }))));
  s.play(LP.indicate(r3[1], { color: C.bad, scale: 1.05 }));

  // ---------------------------------------------------------------- 3.8
  s.say('The best unconditional result, by Heath-Brown, says that at least one of two, three and five is a primitive root for infinitely many primes, {@k}but nobody knows which one.');
  s.play(LP.to(r1.concat(r2, r3), { opacity: .25 }, { dur: .6 }));
  const discs = [2, 3, 5].map((b, i) => LP.dot({ x: 760 + i * 200, y: 880, r: 52, color: C.base, halo: 0, label: '', z: 3 }));
  const dl = [2, 3, 5].map((b, i) => LP.text(String(b), { x: 760 + i * 200, y: 882, size: 56, weight: 800, color: C.bg0, z: 4 }));
  const qm = LP.text('?', { x: 1460, y: 880, size: 110, weight: 800, color: C.base });
  s.play(LP.growIn(discs, { lag: .15 }), LP.fadeIn(dl, { lag: .15 }));
  s.play(LP.stagger(.5, [0, 2, 1, 0, 2].map(i => LP.indicate(discs[i], { color: C.n, scale: 1.25, glow: 30, dur: .55 }))));
  s.at('k'); s.play(LP.fadeIn(qm, { scale: 2 }), LP.wiggle(qm).delay(.4));
  s.badge('LITERATURE', 'Heath-Brown, 1986');

  // ---------------------------------------------------------------- 3.9
  s.say('The same idea works for every index. {@w}Wagstaff, Murata, Lenstra and Moree worked out the density of primes of index d in base b, the near-primitive roots. {@t}For a typical base it is Artin\u2019s constant over d squared, {@c}times a small correction for each prime dividing d.');
  s.clear(keepT());
  const f1 = LP.tex(String.raw`\delta(\cb{b}, \cd{d}) = E(\cd{d}) \cdot c(\cb{b}, \cd{d})`, { x: 960, y: 260, size: 72 });
  const f2a = LP.tex(String.raw`E(\cd{d}) = \frac{A}{\cd{d}^{2}}`, { x: 960, y: 470, size: 80 });
  const f2 = LP.tex(String.raw`E(\cd{d}) = \frac{A}{\cd{d}^{2}} \prod_{q \mid \cd{d}} \frac{q^{2}-1}{q^{2}-q-1}`, { x: 960, y: 470, size: 80 });
  s.play(LP.write(f1, { dur: 1.6 }));
  s.at('w'); s.play(LP.indicate(f1, { color: C.n, scale: 1.05 }));
  s.badge('PROVED UNDER GRH', 'Wagstaff 1982; Moree');
  s.at('t'); s.play(LP.write(f2a, { dur: 1 }));
  s.at('c'); s.play(LP.morph(f2a, f2, { dur: 1.2 }));
  const ev = [1, 2, 3, 4, 5].map((d, i) => L3.chip(`<d>E(${d})</d> = ${D.E[d - 1].toFixed(3)}`, { x: 400 + i * 280, y: 720, size: 36 }));
  s.play(LP.stagger(.2, ev.map(c => LP.fadeIn(c, { from: 'up' }))));

  // ---------------------------------------------------------------- 3.10
  s.say('Why one over d squared? A prime of index d needs {@a}d to divide p minus one, which costs one over phi of d, {@b}and then ten must be a d-th power, which costs another one over d. {@c}Then the remaining index must be primitive, which is Artin\u2019s problem again.');
  s.clear(keepT());
  const st = [['<d>d</d> divides <n>p</n> \u2212 1', String.raw`\frac{1}{\cphi{\varphi(\cd{d})}}`], ['<base>10</base> is a <d>d</d>-th power mod <n>p</n>', String.raw`\frac{1}{\cd{d}}`], ['and nothing more', String.raw`\approx A\ \text{(type)}`]];
  const boxes = st.map(([t, f], i) => { const x = 380 + i * 580; return [LP.rect({ x, y: 450, w: 500, h: 330, r: 20, fill: U.rgba(C.panel, .95), stroke: U.rgba(C.text, .25), width: 2 }), LP.text(t, { x, y: 340, size: 38, maxWidth: 460 }), LP.tex(f, { x, y: 515, size: 72 })]; });
  const arrs = [0, 1].map(i => LP.arrow([380 + i * 580 + 255, 440], [380 + (i + 1) * 580 - 255, 440], { color: C.dim, width: 4 }));
  s.play(LP.stagger(.12, boxes[0].slice(0, 2).map(m => LP.fadeIn(m, { from: 'up' }))));
  s.at('a'); s.play(LP.write(boxes[0][2], { dur: .8 }));
  s.at('b'); s.play(LP.create(arrs[0]), LP.stagger(.12, boxes[1].map(m => LP.fadeIn(m, { from: 'up' }))).delay(.3));
  s.at('c'); s.play(LP.create(arrs[1]), LP.stagger(.12, boxes[2].map(m => LP.fadeIn(m, { from: 'up' }))).delay(.3));
  const prod = LP.tex(String.raw`\frac{1}{\cd{d}\,\cphi{\varphi(\cd{d})}} \times \bigl(\text{Artin-type product}\bigr) \;\approx\; \frac{A}{\cd{d}^{2}} \times \text{(correction)}`, { x: 960, y: 800, size: 58 });
  s.play(LP.write(prod, { dur: 1.6 }));
  s.badge('HEURISTIC', 'made exact under GRH');

  // ---------------------------------------------------------------- 3.11
  s.say('Now the full fixed-base spectrum. {@y}Each yellow bar is the share of primes below one hundred million with that index in base ten. {@w}The white ticks are the predictions. {@s}They sit on top of each other, line after line.');
  s.clear(keepT());
  const ax2 = L3.axis({ G: GY, lp: 'rb' });
  const obs10 = D.primes['10'][X8].count_d.map(c => c / P8);
  const LOG = { log: true, min: 1e-4, max: 1, H: 480 };
  const sb = L3.bars(ax2, obs10, Object.assign({ color: C.n }, LOG));
  const tk = L3.ticks(sb, D.delta['10']);
  const yl = LP.custom((ctx, p) => { const A = ctx.globalAlpha; ctx.globalAlpha = A * p._draw; for (let e = 0; e >= -4; e--) { const y = -((e + 4) / 4) * 480; g.line(ctx, 160 - 960, y, 1760 - 960, y, { color: C.faint, width: 1.5, dash: [4, 8] }); g.text(ctx, e === 0 ? '1' : '10' + U.sup(e), 150 - 960, y, { size: 30, color: C.dim, anchor: 'r' }); } ctx.globalAlpha = A; }, { x: 960, y: GY.y, w: 1700, h: 20 });
  b10.set({ x: 960 });
  s.play(LP.create(ax2, { dur: .8 }), LP.create(yl, { dur: .8 }), LP.fadeIn(b10, { from: 'left' }));
  s.at('y'); s.play(LP.create(sb, { dur: 3 }));
  s.badge('COMPUTED', 'primes below 10\u2078');
  s.at('w'); s.play(LP.create(tk, { dur: 1.3 }));
  const gb = LP.badge('PROVED UNDER GRH', 'white ticks', { x: 1810, y: 170, size: 28, fixed: true });
  s.play(LP.fadeIn(gb, { from: 'left' }));
  s.at('s');
  const labs = [1, 2, 4, 5].map(d => { const [x, y] = sb.topAt(d); return d === 1 ? LP.text(`<n>${obs10[0].toFixed(3)}</n>`, { x: x - 6, y: y - 52, size: 30, anchor: 'l' }) : LP.text(`<n>${obs10[d - 1].toFixed(3)}</n>`, { x: x + 46, y: y - 22, size: 30, anchor: 'l' }); });
  s.play(LP.stagger(.2, labs.map(l => LP.fadeIn(l, { from: 'down' }))));
  const dev = LP.text('largest deviation for <d>d</d> \u2264 12:  <b>1.5 %</b>  (<d>d</d> = 11)', { x: 1300, y: 960, size: 34, color: C.dim });
  s.play(LP.fadeIn(dev, { from: 'up' }));

  // ---------------------------------------------------------------- A2
  s.activity({
    id: 'base-spectrum', title: 'Spectrum of a base',
    prompt: 'Choose a base and a bound. Bars: measured share of primes by index; white ticks: the GRH prediction. <b>Find a base and an index where the bar vanishes.</b>',
    controls: [
      { type: 'buttons', id: 'b', label: 'base <base>b</base>', options: [10, 2, 3, 5, 7, 4], value: 10 },
      { type: 'slider', id: 'k', label: 'primes below <n>10^k</n>, k =', min: 4, max: 8, value: 8 },
    ],
    demo: (d, v) => {
      const X = String(10 ** v.k), q = D.primes[String(v.b)][X]; const a = L3.axis({ G: { x0: 160, x1: 1760, y: 820 }, lp: 'rb' }); d.add(a);
      const sh = q.count_d.map(c => c / q.primes);
      const bars = L3.bars(a, sh, { color: C.n, log: true, min: 1e-4, max: 1, H: 560 }); d.play(LP.create(bars, { dur: 1 }));
      if (D.delta[String(v.b)]) d.play(LP.create(L3.ticks(bars, D.delta[String(v.b)], { width: 9 }), { dur: .6 }));
      else d.add(LP.text('<dim>4 is a perfect square: no prediction ticks; it never has an odd index</dim>', { x: 960, y: 150, size: 40 }));
      const zero = []; for (let i = 0; i < 64; i++) if (q.count_d[i] === 0) zero.push(i + 1);
      d.add(LP.text(`<base>b = ${v.b}</base>   <n>${L3.fmt(q.primes)}</n> primes below 10${U.sup(v.k)}   empty lines: <bad>${zero.length ? zero.slice(0, 12).join(', ') + (zero.length > 12 ? ', \u2026' : '') : 'none'}</bad>`, { x: 960, y: 80, size: 50 }));
    },
    readout: v => { const q = D.primes[String(v.b)][String(10 ** v.k)]; const s1 = q.count_d.slice(0, 64).reduce((a, b) => a + b, 0) / q.primes; return `share on lines 1..64: <n>${(100 * s1).toFixed(2)} %</n>    share at <d>d = 1</d>: <n>${(100 * q.count_d[0] / q.primes).toFixed(2)} %</n>`; },
    choices: ['base 5, index 5', 'base 10, index 5', 'base 4, index 3', 'base 2, index 4'], answer: i => i === 0 || i === 2,
    reveal: 'Base 5 has no prime of index 5, 15, 25, \u2026 (any odd multiple of 5); base 4 = 2\u00b2 has no odd index at all. Explorer: <m>explorer/index.html#spectra</m>',
    feedback: ['Yes: if 5 divides the index then p \u2261 1 (mod 5), so 5 is a square mod p and the index is even. Index 15, 25, \u2026 vanish too.', 'Base 10 at index 5: about 1.9 % of primes. Look at base 5.', 'Yes: 4 = 2\u00b2 is a square, so every index in base 4 is even.', 'Base 2 at index 4: about 4.7 %.'],
    hold: 2, demoHeight: 360, demoSize: [1920, 950],
  });

  // ---------------------------------------------------------------- 3.12
  s.say('Look at index four. {@two}In base two the share is about four point seven percent; {@ten}in base ten, seven point one. {@q}The densities depend on the base, through the quadratic field of the square root of b.');
  s.clear(keepT());
  const G12 = { x0: 260, x1: 1660, y: 800 };
  const ax3 = L3.axis({ G: G12, lp: 'rb', dmax: 12, ticks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] });
  const o2 = D.primes['2'][X8].count_d.slice(0, 12).map(c => c / D.primes['2'][X8].primes), o10 = obs10.slice(0, 12);
  const LIN = { max: .38, H: 520, bw: .34 };
  const bb2 = L3.bars(ax3, o2, Object.assign({ color: C.base, dx: -26, outline: .6 }, LIN)), bb10 = L3.bars(ax3, o10, Object.assign({ color: C.n, dx: 26 }, LIN));
  const leg = LP.text('<base>\u25a0 base 2</base>     <n>\u25a0 base 10</n>     primes below 10\u2078', { x: 960, y: 200, size: 38 });
  s.play(LP.create(ax3, { dur: .6 }), LP.fadeIn(leg, { from: 'up' }), LP.create(bb2, { dur: .8 }).delay(.05), LP.create(bb10, { dur: .8 }).delay(.15));
  const circ = (d, lab, bars, col, dy = 0) => { const [x, y] = bars.topAt(d); return [LP.circle({ x, y: y - 6, r: 34, stroke: col, width: 4 }), LP.text(lab, { x, y: y - 70 - dy, size: 32, color: col, weight: 700 })]; };
  s.at('two'); const c2 = circ(4, '0.0467', bb2, C.base).concat(circ(8, '0.0352', bb2, C.base)); s.play(LP.create(c2, { lag: .15 }));
  s.at('ten'); const c10 = circ(4, '0.0714', bb10, C.n, 40).concat(circ(8, '0.0166', bb10, C.n, 80)); s.play(LP.create(c10, { lag: .15 }));
  s.at('q');
  const fq = LP.tex(String.raw`\delta(\cb{b}, \cd{d}) = E(\cd{d})\,\bigl(1 + \alpha\, B(\cb{b}, \cd{d})\bigr)`, { x: 960, y: 300, size: 60 });
  const fqn = LP.text('<dim>\u03b1 and B depend only on the squarefree part of b</dim>', { x: 960, y: 385, size: 34 });
  s.play(LP.write(fq, { dur: 1.3 }), LP.fadeIn(fqn).delay(.8));
  s.badge('PROVED UNDER GRH', 'Moree');

  // ---------------------------------------------------------------- 3.13
  s.say('The author found a clean rule. {@r}For any base that is not a perfect power and whose squarefree part is not one more than a multiple of four, every odd index has the universal density E of d. {@a}Bases two, three, seven and ten all agree there.');
  s.clear(keepT());
  const G25 = { x0: 240, x1: 1680, y: 800 };
  const ax4 = L3.axis({ G: G25, lp: 'rb', dmax: 25, ticks: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25] });
  const odd = d => d % 2 === 0;
  const BS = [[2, C.base, -21], [3, '#8FD8F0', -7], [7, '#3D8FB0', 7], [10, C.n, 21]];
  const ov = BS.map(([b, col, dx]) => L3.bars(ax4, D.primes[String(b)][X8].count_d.slice(0, 25).map(c => c / D.primes[String(b)][X8].primes), { color: col, dx, bw: .22, log: true, min: 1e-4, max: 1, H: 500, skip: odd }));
  const tkE = L3.ticks(L3.bars(ax4, D.E.slice(0, 25), { log: true, min: 1e-4, max: 1, H: 500 }), D.E.slice(0, 25).map((v, i) => (i % 2 === 0 ? v : 0)), { width: 4 });
  const leg4 = LP.text('odd indices only:  <base>\u25a0 2</base>  <base>\u25a0 3</base>  <base>\u25a0 7</base>  <n>\u25a0 10</n>   white: <b>E(d)</b>', { x: 960, y: 200, size: 36 });
  s.play(LP.create(ax4, { dur: .8 }), LP.fadeIn(leg4, { from: 'up' }));
  s.at('r'); s.play(LP.create(ov, { lag: .35, dur: 1.2 }));
  s.play(LP.stagger(1.3, ov.map(o => LP.indicate(o, { color: C.text, scale: 1, glow: 18, dur: 1.2 }))));
  s.at('a'); s.play(LP.to(ov, { dx: 0, bw: .5 }, { dur: 1.6 }), LP.create(tkE, { dur: 1.2 }).delay(1));
  const card = LP.text('odd-index universality:  <b>\u03b4(b, d) = E(d)</b> for odd <d>d</d>', { x: 960, y: 300, size: 42, bg: C.panel, pad: 18 });
  s.play(LP.fadeIn(card, { from: 'up' }));
  s.badge('PROVED UNDER GRH', 'toolbox, Corollary');

  // ---------------------------------------------------------------- 3.14
  s.say('And bases where it fails can fail completely. {@f}In base five, no prime at all has index five. {@w}Here is why: if five divides the index, then p is one modulo five, so five is a square modulo p, {@e}and the index must be even.');
  s.clear(keepT());
  const G20 = { x0: 240, x1: 1680, y: 820 };
  const ax5 = L3.axis({ G: G20, lp: 'rb', dmax: 20, ticks: [1, 2, 4, 5, 8, 10, 12, 15, 16, 20] });
  const o5 = D.primes['5'][X8].count_d.slice(0, 20).map(c => c / D.primes['5'][X8].primes);
  const b5 = L3.bars(ax5, o5, { color: C.n, log: true, min: 1e-4, max: 1, H: 380 });
  const l5 = L3.chip('<base>base b = 5</base>', { x: 250, y: 200, size: 40 });
  s.play(LP.create(ax5, { dur: .8 }), LP.fadeIn(l5, { from: 'left' }), LP.create(b5, { dur: 1.6 }).delay(.3));
  s.at('f');
  const gap5 = [5, 15].map(d => { const x = ax5.Xat(d); return [LP.rect({ x, y: G20.y - 190, w: 52, h: 380, r: 8, fill: U.rgba(C.bad, .08), stroke: C.bad, width: 2, dash: [8, 6] }), LP.text(`<bad>0</bad>`, { x, y: G20.y - 410, size: 40, weight: 800 })]; });
  const zero = LP.text(`<bad>0 of ${L3.fmt(P8)} primes</bad>`, { x: ax5.Xat(5) + 40, y: G20.y - 460, size: 34, anchor: 'l' });
  s.play(LP.create(gap5.flat(), { lag: .1 }), LP.fadeIn(zero, { from: 'down' }));
  s.at('w');
  const chain = LP.tex(String.raw`5 \mid \cd{d} \Rightarrow \cn{p} \equiv 1\ (\mathrm{mod}\ 5) \Rightarrow \Bigl(\tfrac{5}{\cn{p}}\Bigr) = \Bigl(\tfrac{\cn{p}}{5}\Bigr) = 1 \Rightarrow \cb{5} = x^{2} \Rightarrow \operatorname{ord}_{\cn{p}}\cb{5} \mid \tfrac{\cn{p}-1}{2} \Rightarrow 2 \mid \cd{d}`, { x: 960, y: 290, size: 46 });
  s.play(LP.write(chain, { dur: 3.2 }));
  s.at('e');
  s.badge('PROVED', 'quadratic reciprocity');
  const n4 = LP.text('<dim>likewise base 4 = 2\u00b2: never an odd index</dim>', { x: 1400, y: 920, size: 34 });
  s.play(LP.indicate(chain, { color: C.d, scale: 1.04 }), LP.fadeIn(n4, { from: 'right' }));

  // ---------------------------------------------------------------- 3.15
  s.say('Add the lines from one to sixty-four. {@t}In base ten, ninety-eight point four percent of all primes land there. {@m}Over all bases that are not perfect powers, the minimum is base two, with ninety-eight point two seven percent.');
  s.clear(keepT());
  const cum = []; let acc = 0; for (let d = 1; d <= 64; d++) { acc += D.E[d - 1]; cum.push([d, acc]); }
  const ob = []; let ao = 0; for (let d = 1; d <= 64; d++) { ao += obs10[d - 1]; ob.push([d, ao, C.n, d <= 12 || d % 4 === 0 ? 8 : 0]); }
  const ax6 = LP.axes({ x: 1000, y: 560, w: 1360, h: 560, xr: [0, 64], yr: [.3, 1], xstep: 8, ystep: .1, xlabel: 'D', ylabel: 'share of primes with index \u2264 D', size: 30 });
  const cv = ax6.plot(null, { pts: cum, color: C.text, width: 3.5 });
  const dots = ax6.scatter(ob.filter(q => q[3]), { r: 8 });
  s.play(LP.create(ax6, { dur: .7 }), LP.create(cv, { dur: 1.5 }).delay(.3), LP.create(dots, { dur: 1.5 }).delay(.5));
  const mk = [[8, '0.886'], [16, '0.941'], [32, '0.970']].map(([d, t]) => { const [x, y] = ax6.p(d, cum[d - 1][1]); return LP.text(t, { x, y: y + 44, size: 30, color: C.dim }); });
  s.at('t');
  s.play(LP.stagger(.2, mk.map(m => LP.fadeIn(m))));
  const end10 = LP.text('base 10:  <b>0.9841</b> predicted,  <n><b>0.9841</b></n> observed', { x: 1330, y: 760, size: 36 });
  s.play(LP.fadeIn(end10, { from: 'up' }), LP.indicate(dots, { color: C.n, scale: 1, glow: 20 }));
  s.badge('COMPUTED', 'primes below 10\u2078');
  s.at('m');
  const [mx, my] = ax6.p(64, .98271);
  const minm = LP.text('min over non-power bases:  <base><b>0.98271</b></base>  (b = 2)', { x: 1330, y: 830, size: 36 });
  const mdot = LP.dot({ x: mx, y: my, r: 12, color: C.base, halo: 1 });
  s.play(LP.growIn(mdot), LP.fadeIn(minm, { from: 'up' }));
  s.badge('PROVED UNDER GRH', 'toolbox, prime-mass minimum');

  // ---------------------------------------------------------------- 3.15b
  s.say('Let us be honest about the status. {@a}The existential spectrum, one over phi of d, is a theorem. {@b}Every fixed-base density is proved only under the generalized Riemann hypothesis. {@c}And the agreement up to one hundred million is an observation.');
  s.clear(keepT());
  const cards = [['$1/\\varphi(d)$, lines over all bases', 'PROVED', 'Dirichlet'], ['$\\delta(b, d)$ for one base', 'PROVED UNDER GRH', 'Hooley, Wagstaff, Moree'], ['counts to $10^8$ match to about 1 %', 'COMPUTED', 'base 2, 3, 5, 7, 10']].map(([t, k, n], i) => { const y = 330 + i * 190; return [LP.rect({ x: 960, y, w: 1400, h: 140, r: 18, fill: U.rgba(C.panel, .95), stroke: U.rgba(LP.STATUS[k], .7), width: 3 }), LP.text(t, { x: 300, y, size: 44, anchor: 'l' }), LP.badge(k, n, { x: 1630, y, size: 30 })]; });
  [null, 'b', 'c'].forEach((mk2, i) => { if (mk2) s.at(mk2); s.play(LP.stagger(.1, cards[i].map(m => LP.fadeIn(m, { from: 'right', dist: 120, dur: .6 })))); });

  // ---------------------------------------------------------------- 3.16
  s.say('One aside from the previous lecture: {@u}use two or three bases at once, and the combined index, n minus one over the least common multiple of the periods, is one for about seventy and eighty-six percent of primes. {@c}For a composite it never drops below d lambda.');
  s.play(LP.fadeOut(cards.flat(), { dur: .5 }));
  const ins = LP.rect({ x: 960, y: 560, w: 1300, h: 520, r: 24, fill: U.rgba(C.bg1, .97), stroke: U.rgba(C.text, .3), width: 2 });
  const ih = LP.text('combined index 1 in several bases  <dim>(primes 7 < p < 2\u00b710\u2076)</dim>', { x: 960, y: 360, size: 38 });
  const pb1 = LP.progress({ x: 1080, y: 470, w: 760, h: 46, value: .6981, fill: C.n, showValue: true, fmt: v => (100 * v).toFixed(1) + ' %', size: 34 });
  const pb2 = LP.progress({ x: 1080, y: 570, w: 760, h: 46, value: .858, fill: C.n, showValue: true, fmt: v => (100 * v).toFixed(1) + ' %', size: 34 });
  const pl1 = LP.text('<base>{2, 3}</base>', { x: 560, y: 470, size: 40, anchor: 'r' }), pl2 = LP.text('<base>{2, 3, 5}</base>', { x: 560, y: 570, size: 40, anchor: 'r' });
  s.play(LP.fadeIn(ins, { scale: .9 }), LP.fadeIn(ih).delay(.2), LP.fadeIn(pl1, pl2, { lag: .2 }).delay(.3));
  s.at('u'); s.play(LP.create(pb1, { dur: 2 }), LP.create(pb2, { dur: 2.2 }).delay(1.4));
  s.play(LP.indicate(pl1, { color: C.base, scale: 1.1, dur: 1.2 }), LP.indicate(pb1, { color: C.n, scale: 1.02, dur: 1.2 }));
  s.play(LP.indicate(pl2, { color: C.base, scale: 1.1, dur: 1.2 }), LP.indicate(pb2, { color: C.n, scale: 1.02, dur: 1.2 }));
  s.badge('COMPUTED', 'combined index');
  s.at('c');
  const cl = LP.tex(String.raw`\cbad{n}\ \text{composite}:\quad \frac{\cbad{n}-1}{\operatorname{lcm}(\cL{L_{b_1}}, \cL{L_{b_2}}, \ldots)} \;\ge\; \cd{d_\lambda(\cbad{n})} \;\ge\; 4`, { x: 960, y: 700, size: 50 });
  s.play(LP.write(cl, { dur: 1.4 }));
  s.badge('PROVED', 'lcm of orders divides \u03bb(n)');

  // ---------------------------------------------------------------- A3
  s.activity({
    id: 'density-machine', title: 'The density machine',
    prompt: 'Pick a base <base>b</base> and an index <d>d</d>. The machine builds $\\delta(b, d)$ factor by factor. <b>Which d \u2264 64 has the largest density after d = 1 in base 10?</b>',
    controls: [
      { type: 'stepper', id: 'b', label: 'base <base>b</base>', min: 2, max: 30, value: 10 },
      { type: 'slider', id: 'd', label: 'index <d>d</d>', min: 1, max: 64, value: 4 },
    ],
    demo: (dd, v) => {
      const b = v.b, d = v.d; const pp = NT.perfectPower(b).exp > 1;
      if (pp) { dd.add(LP.text(`<base>${b}</base> is a perfect power: its corrections are different (not built here).`, { x: 960, y: 540, size: 48 })); return; }
      const f = NT.factor(d); const E = NT.artinE(d), del = NT.artinDensity(b, d), corr = del / E; const sf = NT.squarefreePart(b);
      const lines = [[`Artin's constant`, `A = ${NT.ARTIN.toFixed(6)}`], [`\u00d7 1/d\u00b2`, `1/${d * d}`], [`\u00d7 Euler factors`, f.length ? f.map(([q]) => `(${q}\u00b2\u22121)/(${q}\u00b2\u2212${q}\u22121)`).join(' \u00b7 ') : '(none: d = 1)'], [`= E(d)`, E.toFixed(6)], [`\u00d7 correction, squarefree part ${sf}`, corr.toFixed(4)], [`= \u03b4(b, d)`, del.toFixed(6)]];
      lines.forEach(([a, c], i) => { const y = 170 + i * 120; const t1 = LP.text(a, { x: 820, y, size: 44, anchor: 'r', color: C.dim }); const t2 = LP.text(i === 5 ? `<n><b>${c}</b></n>` : i === 3 ? `<d>${c}</d>` : c, { x: 880, y, size: 48, anchor: 'l' }); dd.play(LP.fadeIn(t1, t2, { dur: .3 })); });
      const ob = D.primes[String(b)]; if (ob) { const q = ob[X8]; dd.add(LP.text(`observed below 10\u2078:  <n>${(q.count_d[d - 1] / q.primes).toFixed(6)}</n>`, { x: 960, y: 920, size: 44 })); }
    },
    readout: v => NT.perfectPower(v.b).exp > 1 ? '<dim>choose a base that is not a perfect power</dim>' : `\u03b4(${v.b}, ${v.d}) \u2248 <n>${(100 * NT.artinDensity(v.b, v.d)).toFixed(3)} %</n> of all primes`,
    check: { label: 'the index <d>d</d>', answer: 2, right: 'Yes: d = 2, with 0.280 of all primes in base 10.', wrong: 'Not that one: compare with d = 2.' },
    hold: 2,
  });
});
