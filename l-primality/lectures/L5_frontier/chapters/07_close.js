/* Chapter 7 — Closing the gap (B7.1 - B7.3) */
LP.chapter('07_close', { title: 'Closing the gap', subtitle: 'three open questions', kicker: 'Chapter 7' }, s => {
  const { C, util: U } = LP; const L5 = LP.L5; const D = L5.D;
  s.card({ hold: .6 });

  // B7.1 — the 18 open cells leave the map
  const map = L5.map({ x: 956, y: 540, lift: 1, done: 46, open: 18 });
  L5.drift(s, map);
  const tiles = D.open.map((d, i) => { const [x, y] = map.cellPt(d); const t = LP.rect({ x, y, w: 88, h: 88, r: 8, fill: '#1b2742', stroke: C.d, width: 3.5, dash: [9, 6] }); const l = LP.text(`<d>${d}</d>`, { x, y: y - 14, size: 30, weight: 700 }); const q = LP.text('<d>?</d>', { x, y: y + 22, size: 30, weight: 700 }); return { t, l, q, x, y, i }; });
  const ringPos = i => [960 + (i - 8.5) * 98, 200 + 26 * Math.cos(Math.PI * (i - 8.5) / 9)];
  s.say('What would close the gap? {@t}Three questions remain. {@a}Is there a Carmichael number with seven prime factors and index at most one hundred twenty-eight? {@b}Is there a further congruence that kills some of the eighteen classes? {@c}Or a smarter search that finishes them?');
  s.play(LP.fadeIn(map, { dur: .5 }));
  s.add(...tiles.flatMap(o => [o.t, o.l, o.q]));
  s.play(map.to({ gone: 1, dimUpper: 1 }, { dur: .6 }), LP.stagger(.04, ...tiles.map(o => { const [x, y] = ringPos(o.i); return LP.par(LP.shift([o.t, o.l, o.q], x - o.x, y - o.y, { dur: 1.2 })); })));
  s.play(LP.to(map, { opacity: .15 }, { dur: .5 }));
  const qs = ['Is there a Carmichael number with 7 primes and index \u2264 128?', 'A further congruence that kills some of the 18 classes?', 'A smarter search that finishes them?'];
  const cards = qs.map((q, i) => { const x = 960 + (i - 1) * 570, y = 600; return [LP.rect({ x, y, w: 530, h: 330, r: 18, fill: '#16203a', stroke: C.d, width: 2.5 }), LP.text(q, { x, y: y - 24, size: 42, maxWidth: 460, weight: 600 }), LP.text('<d>OPEN</d>', { x, y: y + 120, size: 32, weight: 700 })]; });
  s.at('a');
  s.play(LP.fadeIn(...cards[0], { from: 'down', dist: 80 }));
  s.badge('OPEN', 'paper C \u00a77');
  s.at('b');
  s.play(LP.fadeIn(...cards[1], { from: 'down', dist: 80 }));
  s.at('c');
  s.play(LP.fadeIn(...cards[2], { from: 'down', dist: 80 }));

  // B7.2 — six primes forced, seven primes free
  s.say('Remainders modulo three and four were enough for six primes, because they forced a residue on every prime. {@s}For seven primes, the recursion already knows everything those rules say. {@n}A new idea is needed, perhaps one designed for Carmichael numbers whose phi over lambda is a power of two.');
  s.play(LP.fadeOut(...cards.flat(), { dur: .4 }), LP.to(tiles.flatMap(o => [o.t, o.l, o.q]), { opacity: 0 }, { dur: .4 }));
  const c6 = LP.clock({ n: 3, R: 150, x: 560, y: 520, labels: 'in', size: 40, dotR: 36 }), c7 = LP.clock({ n: 3, R: 150, x: 1360, y: 520, labels: 'in', size: 40, dotR: 36 });
  const b6 = U.range(6).map(k => { const [x, y] = c6.pt(2, 150 + 56 + k * 40); return LP.dot({ x, y, r: 14, color: C.n, halo: .5 }); });
  const b7 = U.range(7).map(k => LP.dot({ x: 1360, y: 520, r: 14, color: U.rgba(C.n, .7) }));
  const tr = LP.tracker(0);
  b7.forEach((b, k) => b.bind({ x: t => 1360 + (230 + 25 * Math.sin(k)) * Math.cos(tr.at(t).v * (.6 + .13 * k) + k * .9), y: t => 520 + (230 + 25 * Math.sin(k)) * Math.sin(tr.at(t).v * (.6 + .13 * k) + k * .9) }));
  const l6 = LP.text('<good>six primes: forced  \u2713</good>', { x: 560, y: 860, size: 38 }), l7 = LP.text('<dim>seven primes: nothing new</dim>', { x: 1360, y: 860, size: 38 });
  s.play(LP.create(c6, { dur: .7 }), LP.growIn(b6, { lag: .06 }).delay(.3), LP.fadeIn(l6).delay(.6));
  s.at('s');
  s.play(LP.create(c7, { dur: .7 }), LP.fadeIn(b7, { lag: .05 }), LP.fadeIn(l7).delay(.5), tr.to({ v: 6 }, { dur: 5, ease: 'linear' }));
  const fq = LP.tex(String.raw`\ph(\cn{n})\,/\,\lam(\cn{n}) = 2^{6}`, { x: 900, y: 220, size: 72 });
  const bulb = LP.custom((ctx, p) => { ctx.globalAlpha *= p._draw; ctx.strokeStyle = C.n; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -16, 36, Math.PI * .8, Math.PI * 2.2); ctx.lineTo(14, 30); ctx.lineTo(-14, 30); ctx.closePath(); ctx.stroke(); LP.g.line(ctx, -12, 42, 12, 42, { color: C.n, width: 4 }); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .55; LP.g.line(ctx, 52 * Math.cos(a), -16 + 52 * Math.sin(a), 70 * Math.cos(a), -16 + 70 * Math.sin(a), { color: C.n, width: 3 }); } }, { x: 1380, y: 210, w: 150, h: 150 });
  s.at('n');
  s.play(LP.write(fq, { dur: 1.2 }), LP.create(bulb, { dur: .8 }).delay(.6), tr.to({ v: 9 }, { dur: 3, ease: 'linear' }));
  s.badge('OPEN', 'a new idea is needed');

  // B7.3 — the band, and the next lecture
  s.say('The fog has shrunk to a narrow band: eighteen classes, empty below ten to the twenty-eighth. {@n}Next time we change the lens. Instead of lambda we use Euler\'s phi, {@l}and meet a famous open problem of Lehmer: can phi of n divide n minus one, when n is composite?');
  s.play(LP.fadeOut(c6, c7, b6, b7, l6, l7, fq, bulb, { dur: .5 }));
  s.play(LP.to(map, { opacity: 1, dimUpper: 0 }, { dur: .6 }), LP.to(tiles.flatMap(o => [o.t, o.l, o.q]), { opacity: 1 }, { dur: .4 }));
  s.play(LP.stagger(.04, ...tiles.map(o => { const [x, y] = ringPos(o.i); return LP.shift([o.t, o.l, o.q], o.x - x, o.y - y, { dur: 1.1 }); })));
  s.play(map.to({ gone: 0, band: .55 }, { dur: .4 }), LP.fadeOut(tiles.flatMap(o => [o.t, o.l, o.q]), { dur: .8 }));
  s.badge('COMPUTED', 'no member below 10\u00b2\u2078');
  s.at('n');
  s.panTo(956, 540, { zoom: .8, dur: 2, start: true });
  const lamT = LP.tex(String.raw`\lam`, { x: 956, y: 60, size: 90 }), phT = LP.tex(String.raw`\ph`, { x: 956, y: 60, size: 90 });
  s.play(LP.fadeIn(lamT, { from: 'up' }));
  s.play(LP.morph(lamT, phT, { dur: 1.2 }));
  s.at('l');
  s.play(LP.fadeOut(map, phT, { dur: .6 }));
  s.resetCamera({ dur: .5 });
  const end1 = LP.text('Next: <b>Lecture 6</b> \u2014 The Euler-phi spectrum and Lehmer\u2019s problem', { x: 960, y: 420, size: 52, weight: 600 });
  const end2 = LP.tex(String.raw`\ph(\cn{n}) \mid \cn{n} - 1\ ?`, { x: 960, y: 600, size: 96 });
  s.play(LP.fadeIn(end1, { from: 'up' }), LP.write(end2, { dur: 1.4 }).delay(.5));
  s.play(LP.indicate(end2, { color: C.phi, scale: 1.08 }));
  s.wait(3.5);
});
