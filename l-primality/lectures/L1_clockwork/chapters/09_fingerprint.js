/* Chapter 9: the fingerprint. The six gears mount around the dial of 7; the index d = (n-1)/L; 21 is composite
   because 6 does not divide 20; 91 looks perfectly prime: 15 equal loops of 6. Lecture 2 continues from here. */
LP.chapter('09_fingerprint', { title: 'The fingerprint', subtitle: 'the number of loops gets a name' }, s => {
  const { C, util: U, L1, g } = LP; const clamp = U.clamp, FX = L1.FX, TAU = Math.PI * 2;
  const shelf = L1.shelf(6); s.add(shelf);
  s.card({ hold: .3 });

  /* ---------------------------------------------------------------- 9.1  close the case: six gears */
  const D = L1.dial({ n: 7, R: 200, x: 960, y: 540, labels: false });
  const pos = i => [960 + 395 * Math.cos(-Math.PI / 2 + TAU * i / 6), 540 + 395 * Math.sin(-Math.PI / 2 + TAU * i / 6) * .92];
  const gearIcon = kind => LP.custom((ctx, q) => { const A = ctx.globalAlpha; ctx.globalAlpha = A * clamp(q._draw * 2); ctx.save(); ctx.rotate(q.spin); ctx.beginPath(); const n = 14, R = q.size * .62; for (let i = 0; i <= 2 * n; i++) { const a = Math.PI * i / n, r = i % 2 ? R + 12 : R; ctx.lineTo(r * Math.cos(a), r * Math.sin(a)); } ctx.closePath(); ctx.fillStyle = U.rgba(C.panel, .9); ctx.fill(); ctx.strokeStyle = U.rgba(C.dim, .9); ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore(); L1.drawIcon(ctx, kind, q.size); ctx.globalAlpha = A; }, { x: shelf.slotPt(0)[0], y: shelf.slotPt(0)[1], w: 110, h: 110, size: 50, spin: 0, fixed: true, z: 45 });
  const gears = L1.KINDS.map((k, i) => { const m = gearIcon(k); m.set({ x: shelf.slotPt(i)[0], y: shelf.slotPt(i)[1], opacity: 0 }); return m; });
  const names = ['the period', 'phi', 'lambda', 'prime powers', 'primes by period', 'the nines'];
  const nameT = gears.map((m, i) => { const [x, y] = pos(i); return LP.text(names[i], { x, y: y + 118, size: 32, color: C.dim }); });
  s.say('Close the case. {@o}It was one hand, multiplying. {@l}Its loop is the period. {@g}The good seats are phi. {@b}The best hand is lambda. {@t}The tower explains prime powers, {@s}the layers sort the primes by period, {@m}and half a loop makes the nines.');
  s.play(LP.create(D, { dur: 1 }));
  s.at('o'); s.play(D.showHand(1, { dur: .3 })); s.start(D.run(U.orbit(10, 7, 1, true), { per: .35, light: C.L }).anim);
  ['l', 'g', 'b', 't', 's', 'm'].forEach((mk, i) => { const [x, y] = pos(i); s.at(mk, -.2); s.play(LP.to(gears[i], { opacity: 1 }, { dur: .01 }), LP.to(shelf, { out: i + 1 }, { dur: .01 }), LP.to(gears[i], { x, y, size: 120 }, { dur: 1, ease: 'inOut' }), LP.fadeIn(nameT[i]).delay(.7)); });
  s.play(LP.to(gears, { spin: 2 }, { dur: 1.6, ease: 'inOut' }), LP.to(D.hand, { pos: 15 }, { dur: 1.6, ease: 'inOut' }));
  s.wait(.2);
  s.play(LP.fadeOut(gears, nameT, { dur: 1 }));

  /* ---------------------------------------------------------------- 9.2  the index d */
  const dF = LP.tex(String.raw`\cd{d} = \frac{\cn{n}-1}{\cL{L}}`, { x: 960, y: 210, size: 96 });
  const spec = [[7, 400, '6/6 = 1'], [13, 960, '12/6 = 2'], [41, 1520, '40/5 = 8']];
  const ds = spec.map(([n, x]) => L1.dial({ n, R: 190, x, y: 560, labels: false, numSize: 56 }));
  const ix = spec.map(([n, x, t]) => { const [a, b] = t.split(' = '); return LP.tex(String.raw`${a.replace('/', '\\,/\\,')} = \cd{${b}}`, { x, y: 850, size: 56 }); });
  const cnt = spec.map(([n, x]) => LP.counter({ x, y: 560, value: 0, size: 72, color: C.d }));
  s.say('And now the hero returns. {@f}For a prime, the number of loops is p minus one, divided by the period. {@n}We give it a name: the index, d. {@s}Seven has index one. {@t}Thirteen has index two. {@o}Forty-one has index eight.');
  s.play(LP.to(D, { scale: .55, x: 400, y: 560, opacity: 0 }, { dur: 1 }), LP.write(dF, { dur: 1.2 }).delay(.4), LP.create(ds, { lag: .2, dur: .9 }).delay(1));
  s.at('n'); s.play(LP.indicate(dF, { color: C.d, scale: 1.1, dur: 1 }));
  ['s', 't', 'o'].forEach((mk, i) => { const lps = L1.loops(10, spec[i][0]); s.at(mk, -.2); s.play(LP.to(ds[i].seats, { numA: 0 }, { dur: .3 }), LP.fadeIn(cnt[i], { dur: .2 }), LP.stagger(Math.min(.35, 2 / lps.length), lps.map((lp, j) => LP.par(ds[i].drawLoop(lp, { color: L1.T[j % 8], dur: .4, width: 3 }).anim, LP.count(cnt[i], j + 1, { dur: .2 })))), LP.write(ix[i]).delay(.6)); });

  /* ---------------------------------------------------------------- 9.3  every odd n: 21 and 91 */
  const a1 = LP.tex(String.raw`\cn{n} = \cbad{21}:\quad \cL{L} = 6,\quad 20 \,/\, 6 \text{ is not whole}`, { x: 540, y: 330, size: 46 });
  const a2 = LP.text('<bad>\u21d2 composite</bad>, without finding a factor', { x: 540, y: 420, size: 40 });
  const a3 = LP.text('because <L>L</L> divides <n>p</n> \u2212 1 for every prime (chapter 3)', { x: 540, y: 490, size: 32, color: C.dim });
  const b1 = LP.tex(String.raw`\frac{1}{\cn{91}} = 0.\overline{\cL{010989}}, \qquad \cL{L} = 6`, { x: 1420, y: 330, size: 50 });
  const b2 = LP.tex(String.raw`90 \,/\, 6 = \cd{15}`, { x: 1420, y: 450, size: 66 });
  const b3 = LP.text('?', { x: 1640, y: 450, size: 80, color: C.n, weight: 700 });
  const d21 = L1.dial({ n: 21, R: 150, x: 540, y: 740, labels: false, numSize: 52, numColor: C.bad }), d91 = L1.dial({ n: 91, R: 150, x: 1420, y: 740, labels: false, numSize: 52 });
  s.say('But the formula makes sense for every odd n, whenever the division comes out whole. {@t}Twenty-one: twenty divided by six. It does not. {@s}So twenty-one cannot be prime, and we know that without finding a factor. {@n}Ninety-one: ninety divided by six is fifteen. {@c}It comes out.');
  s.play(LP.fadeOut(ds, ix, cnt, { dur: .6 }), LP.to(dF, { y: 150, size: 70 }, { dur: .8 }), LP.create(d21, { dur: .8 }).delay(.5), LP.create(d91, { dur: .8 }).delay(.8));
  s.at('t'); s.play(LP.write(a1, { dur: 1.2 }));
  s.play(...L1.loops(10, 21, { all: true }).map((lp, j) => d21.drawLoop(lp, { color: lp.length > 2 ? L1.T[j % 8] : C.bad, dur: .5, width: 2.5 }).anim));
  s.at('s'); s.play(LP.fadeIn(a2)); s.play(LP.fadeIn(a3));
  s.at('n'); s.play(LP.write(b1, { dur: 1 }));
  s.start(LP.stagger(.04, L1.loops(10, 91, { all: true }).map((lp, j) => d91.drawLoop(lp, { color: L1.T[j % 8], dur: .3, width: 2 }).anim)));
  s.at('c', -.3); s.play(LP.write(b2, { dur: .7 }), LP.fadeIn(b3, { scale: 1.6 }).delay(.5));

  /* ---------------------------------------------------------------- 9.4  three dials without names */
  const trio = [[73, 400], [91, 960], [89, 1520]];
  const td = trio.map(([n, x]) => L1.dial({ n, R: 220, x, y: 480, labels: false, num: '' }));
  const tix = trio.map(([n, x]) => LP.tex(String.raw`\cd{${(n - 1) / U.order(10, n)}}`, { x, y: 790, size: 64 }));
  const tnm = trio.map(([n, x]) => LP.text(String(n), { x, y: 480, size: 72, weight: 700, color: n === 91 ? C.bad : C.n }));
  const lens = LP.custom((ctx, q) => { const A = ctx.globalAlpha; ctx.globalAlpha = A * clamp(q._draw * 2); const x = U.lerp(-560, 560, q.u); ctx.beginPath(); ctx.arc(x, 0, 120, 0, TAU); ctx.strokeStyle = C.text; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = U.rgba(C.base, .06); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + 85, 85); ctx.lineTo(x + 170, 170); ctx.lineWidth = 14; ctx.stroke(); ctx.globalAlpha = A; }, { x: 960, y: 480, w: 1500, h: 420, u: 0 });
  s.play(LP.fadeOut(dF, a1, a2, a3, b1, b2, b3, d21, d91, { dur: .5 }), ...td.map((d, i) => LP.par(LP.create(d, { dur: .7 }), LP.stagger(Math.min(.08, 1.2 / L1.loops(10, trio[i][0], { all: true }).length), L1.loops(10, trio[i][0], { all: true }).map((lp, j) => d.drawLoop(lp, { color: L1.T[j % 8], dur: .4, width: 2.2 }).anim)).delay(.4)).delay(.3)));

  s.activity({
    id: 'who-is-composite', title: 'Who is composite?',
    prompt: 'Three dials without names, every loop drawn. Look at the loops, test the halves for nines, then vote: which dial belongs to a composite number?',
    controls: [{ type: 'buttons', id: 'show', label: 'show', options: ['loops', 'halves'], value: 'loops' }],
    demo: (d, v) => {
      trio.forEach(([n, x], i) => { const DD = L1.dial({ n, R: 250, x, y: 470, labels: false, num: String.fromCharCode(65 + i), numColor: C.text }); d.add(DD); L1.loops(10, n, { all: true }).forEach((lp, j) => { const P = DD.path(lp, { color: L1.T[j % 8], width: 2, k: lp.length - 1, fillA: 1 }); });
        const A = L1.expand(n).per.join(''), h = A.length / 2; const sum = (BigInt(A.slice(0, h)) + BigInt(A.slice(h))).toString();
        d.add(LP.text(v.show === 'loops' ? `<d>${L1.loops(10, n, { all: true }).length}</d> loops of <L>${U.order(10, n)}</L>` : `halves add to <L>${sum.length > 9 ? sum.length + ' nines' : sum}</L>`, { x, y: 820, size: 44 })); });
    },
    choices: ['A', 'B', 'C'], answer: 1,
    feedback: ['A is 73, a prime: 9 loops of 8.', 'Yes: B is 91 = 7 \u00d7 13. No test on these dials can tell B from a prime: equal loops, whole index, perfect nines.', 'C is 89, a prime: 2 loops of 44.'],
    hold: 5, badge: 'Guess: which dial is composite?',
  });
  s.say('Three dials, without names. {@t}Two belong to primes, one to a composite. {@a}All loops are equal, all divisions come out, all halves make nines. {@w}Which one is the impostor? {@m}The one in the middle.');
  s.at('t'); s.play(LP.indicate(td, { color: null, scale: 1.03 }));
  s.at('a'); s.play(LP.write(tix, { lag: .25 }));
  s.at('w'); s.play(LP.create(lens, { dur: .3 }), LP.to(lens, { u: 1 }, { dur: 1.6, ease: 'inOut' }));
  s.at('m', -.3); s.play(LP.fadeOut(lens, { dur: .3 }), td[1].light(U.range(91), C.bad, { lag: 0, dur: .6 }), LP.to(td[1].paths, { alpha: .45 }, { dur: .6 }), LP.fadeIn(tnm, { lag: .2, scale: 1.4 }));
  s.wait(1.4);

  /* ---------------------------------------------------------------- 9.5  ninety-one: how can a period lie so well? */
  const big = td[1];
  const s7 = L1.dial({ n: 7, R: 150, x: 700, y: 520 }), s13 = L1.dial({ n: 13, R: 150, x: 1220, y: 520 });
  const p7 = s7.path(U.range(7).map(j => U.powmod(10, j, 7)), { color: C.L }), p13 = s13.path(U.range(7).map(j => U.powmod(10, j, 13)), { color: C.L });
  const id91 = LP.tex(String.raw`\cn{91} = \Phi_{6}(\cb{10}) = \cn{7}\cdot\cn{13}`, { x: 960, y: 880, size: 62 });
  const nxt = LP.text('Next:  <b>Can a period prove primality?</b>', { x: 960, y: 420, size: 60 });
  const cred = LP.text('L & Primality \u00b7 research by Ismail Hammoudeh', { x: 960, y: 520, size: 38, color: C.dim });
  s.say('Ninety-one. Ninety seats, fifteen loops, all of size six. {@m}We have met it before: the whole sixth layer, seven times thirteen. {@h}How can a period lie so well? {@w}And when may we trust it? {@n}That is the next lecture: can a period prove primality?');
  s.play(LP.fadeOut(td[0], td[2], tix, tnm, { dur: .6 }), LP.to(big, { x: 960, y: 520, scale: 1.45 }, { dur: 1.2 }), big.clearSeats({ dur: .8 }), LP.to(big.paths, { alpha: 1 }, { dur: .8 }));
  s.play(LP.stagger(.05, big.paths.map(p => LP.to(p, { fillA: 1 }, { dur: .3, ease: 'thereBack' }))));
  s.at('m'); s.play(LP.to(big, { opacity: .12 }, { dur: .7 }), LP.create(s7, { dur: .8 }), LP.create(s13, { dur: .8 }), LP.write(id91).delay(.5));
  s.play(s7.showHand(1, { dur: .3 }), s13.showHand(1, { dur: .3 }));
  s.at('h', -.5); s.play(LP.seq(...U.range(6).map(j => LP.par(s7.tick(p7, j, { dur: .42, light: C.L }), s13.tick(p13, j, { dur: .42, light: C.L }), j === 2 ? LP.par(s7.pulseSeat(6), s13.pulseSeat(12)) : LP.pause(0)))));
  s.play(s7.pulseSeat(1), s13.pulseSeat(1));
  s.at('w'); s.play(LP.fadeOut(s7, s13, { dur: .7 }), LP.to(big, { opacity: 1 }, { dur: .8 }), LP.to(big.seats, { num: '91' }, { dur: .4 }), LP.indicate(big.seats, { color: null, scale: 1.03 }));
  s.at('n'); s.play(LP.to(big, { opacity: 0, scale: 1.2 }, { dur: 1 }), LP.fadeOut(id91, { dur: .6 }), LP.write(nxt, { dur: 1 }).delay(.6), LP.fadeIn(cred).delay(1.2));
  s.wait(3.6);
});
