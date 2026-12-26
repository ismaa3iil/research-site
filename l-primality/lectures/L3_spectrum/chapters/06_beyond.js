/* Chapter 6 — Sequences, beyond 64, and the spectral gap. */
LP.chapter('06_beyond', { title: 'Sequences, beyond 64, and the spectral gap', kicker: 'Chapter 6' }, s => {
  const { C, util: U, g } = LP; const L3 = LP.L3, D = L3.D, M = L3.members;
  const keepT = () => ({ dur: .5, keep: s.titleMob });
  s.card({ hold: .4 });
  s.title('Sequences, beyond 64, and the spectral gap');

  // ---------------------------------------------------------------- 6.1  three ticker tapes
  const S1 = U.range(30).map(i => NT.dLambda(i + 2)); // n = 2, 3, ...
  const S2 = D.g.slice(0, 30);
  const S3 = []; for (let d = 4; d <= 33; d++) { const r = M.filter(m => m.d === d).map(m => Number(m.n)); S3.push(r.length ? Math.min(...r) : null); }
  const tape = (vals, y, col, lab, sub) => LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, cw = 150, x0 = -790 + p.sc * -cw * 0; let k = 0;
    g.text(ctx, lab, -880, -62, { size: 34, anchor: 'l', weight: 700, color: col }); g.text(ctx, sub, -880 + LP.textWidth(lab, 34, { weight: 700 }) + 20, -62, { size: 30, anchor: 'l', color: C.dim });
    ctx.save(); ctx.beginPath(); ctx.rect(-890, -36, 1780, 72); ctx.clip();
    for (let i = 0; i < vals.length; i++) { const x = -880 + i * cw + cw / 2 - p.sc * cw; const u = U.clamp(p._draw * vals.length / 6 - i / 6); if (u <= 0 || x < -960 || x > 960) continue; ctx.globalAlpha = A * u; g.panel(ctx, x - cw / 2 + 6, -32, cw - 12, 64, { r: 10, fill: C.panel2, stroke: U.rgba(col, .5), width: 2 }); g.text(ctx, vals[i] === null ? '\u2014' : L3.fmt(vals[i]), x, 1, { size: String(vals[i]).length > 5 ? 30 : 36, weight: 700, color: col, font: 'mono' }); }
    ctx.restore(); ctx.globalAlpha = A;
  }, { x: 960, y, w: 1800, h: 140, sc: 0 });
  s.say('The table gives new integer sequences. {@a}The index of n: one, one, three, one, five, one, seven, four, nine. {@b}The row sizes: zero, zero, zero, one, one, one, two, one, three. {@c}And the least members: nine, sixty-six hundred and one, twenty-five, fifteen, forty-nine.');
  const t1 = tape(S1, 300, C.d, 'index of n', '(n = 2, 3, 4, \u2026)'), t2 = tape(S2, 530, C.bad, 'row sizes', '(d = 1, 2, 3, \u2026)'), t3 = tape(S3, 760, C.bad, 'least members', '(d = 4, 5, 6, \u2026)');
  const sqh = LP.text('<b>new integer sequences from the table</b>', { x: 960, y: 172, size: 42 });
  s.play(LP.fadeIn(sqh, { from: 'up' }));
  s.at('a'); s.play(LP.create(t1, { dur: 1.6 }));
  s.start(t1.to({ sc: 5 }, { dur: 11, ease: 'linear' }));
  s.at('b'); s.play(LP.create(t2, { dur: 1.6 }));
  s.start(t2.to({ sc: 4 }, { dur: 8, ease: 'linear' }));
  s.at('c'); s.play(LP.create(t3, { dur: 1.6 }));
  s.start(t3.to({ sc: 2 }, { dur: 4.5, ease: 'linear' }));
  s.badge('COMPUTED', 'not in the OEIS (Dec. 2026)');
  s.wait(1.5);

  // ---------------------------------------------------------------- 6.2
  s.say('The first odd composite missing from the table is one hundred thirty-five, with index sixty-seven. {@b}Beyond line sixty-four, members can have up to seven prime factors, and the search becomes much harder.');
  s.clear(keepT());
  const odd = D.odd1e4.filter(([n]) => n <= 135);
  const seq = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, cw = 110, per = 13; for (let i = 0; i < odd.length; i++) { const [n, d] = odd[i]; const u = U.clamp(p._draw * odd.length / 4 - i / 4); if (u <= 0) continue; const r = Math.floor(i / per), c = i % per; const x = -660 + c * cw, y = -130 + r * 100; const miss = d > 64;
      ctx.globalAlpha = A * u; g.panel(ctx, x - 48, y - 34, 96, 68, { r: 10, fill: miss ? U.rgba(C.bad, .15) : C.panel2, stroke: miss ? C.bad : U.rgba(C.text, .2), width: miss ? 3 : 2 }); g.text(ctx, String(n), x, y + 1, { size: 34, weight: 700, color: miss ? C.bad : C.text });
      if (miss && p.flag > 0) { ctx.globalAlpha = A * p.flag; g.text(ctx, '<bad><b>index 67</b></bad>', x, y + 64, { size: 32 }); } }
    ctx.globalAlpha = A;
  }, { x: 960, y: 420, w: 1500, h: 360, flag: 0 });
  s.play(LP.create(seq, { dur: 3 }));
  s.play(seq.to({ flag: 1 }, { dur: .6 }), LP.indicate(seq, { color: C.bad, scale: 1.02 }));
  const ax6 = L3.axis({ G: { x0: 160, x1: 1760, y: 780 }, dmax: 70, ticks: [1, 16, 32, 48, 64] });
  const l65 = LP.custom((ctx, p) => { const x = L3.X(65, 70, ax6.G) - 960; g.line(ctx, x, -120, x, 60 * p._draw, { color: C.phi, width: 3, dash: [10, 8] }); g.text(ctx, '<phi>beyond 64: s \u2264 7</phi>', x - 12, -140, { size: 32, anchor: 'r' }); }, { x: 960, y: 780, w: 200, h: 200 });
  s.at('b'); s.play(LP.create(ax6, { dur: .8 }), LP.create(l65, { dur: .8 }).delay(.5));

  // ---------------------------------------------------------------- 6.2b
  s.say('Read that sequence once more. {@e}Every odd composite up to one hundred thirty-three has index at most sixty-four. {@c}The small composites crowd the low lines; the big ones flee to huge indices. {@o}Only two hundred thirty-four ever stay.');
  s.clear(keepT());
  const sax = LP.axes({ x: 990, y: 560, w: 1500, h: 620, xr: [0, 10000], yr: [1, 1e4], ylog: true, xstep: 2000, xlabel: 'odd composite n', ylabel: 'address d\u03bb(n), log scale', size: 30 });
  const band = sax.plot(() => 64, { color: C.d, width: 2.5, dash: [10, 8], fill: U.rgba(C.d, .12) });
  const pts = D.odd1e4.map(([n, d]) => [n, d, d <= 64 ? C.bad : U.rgba(C.bad, .45), d <= 64 ? 6 : 3.2]);
  const sc = sax.scatter(pts, { r: 4 });
  s.play(LP.create(sax, { dur: .8 }), LP.create(band, { dur: .8 }));
  s.at('e'); s.play(LP.create(sc, { dur: 3.5 }));
  s.badge('COMPUTED', 'odd composites below 10\u2074');
  const lbl = LP.text('<bad><b>106</b></bad> of the <bad>3771</bad> odd composites below 10\u2074 have <d>d\u03bb \u2264 64</d>', { x: 1000, y: 200, size: 36, bg: U.rgba(C.bg0, .85), pad: 12 });
  s.at('c'); s.play(LP.fadeIn(lbl, { from: 'up' }), LP.indicate(band, { color: C.d, scale: 1, glow: 20 }));
  s.at('o'); s.play(LP.indicate(lbl, { color: C.bad, scale: 1.04 }));

  // ---------------------------------------------------------------- 6.3
  s.say('Forty-six of the rows from sixty-five to one hundred twenty-eight are now complete; {@r}row one hundred one has twenty-nine members. {@q}And row one hundred thirty-five has no member below ten to the twentieth. Is it empty? Nobody knows.');
  s.clear(keepT());
  const R = NTDATA.lambda.rows; const gv = R.map(r => r.g); for (let d = 129; d <= 135; d++) gv.push(0);
  const ax7 = L3.axis({ G: { x0: 160, x1: 1760, y: 760 }, dmax: 64, ticks: [1, 16, 32, 48, 64, 96, 101, 128] });
  const gb = L3.bars(ax7, gv, { color: C.bad, max: 30, H: 420, bw: .66, colors: R.map(r => r.complete ? C.bad : U.rgba(C.bad, .45)).concat(new Array(7).fill(C.bad)) });
  const hatchNote = LP.text('<bad>\u25a0</bad> complete row     <bad>\u25a1</bad><dim> faint: members with \u2264 5 primes known, row not closed</dim>', { x: 960, y: 920, size: 30 });
  s.play(LP.create(ax7, { dur: .8 }), LP.create(gb, { dur: 1.4 }));
  s.play(ax7.to({ dmax: 135 }, { dur: 2.4, ease: 'inOut' }), LP.fadeIn(hatchNote).delay(1));
  s.badge('COMPUTED', 'paper C (rows 65..128)');
  s.at('r');
  const r101 = LP.custom((ctx, p, t) => { const [x, y] = gb.topAt(101, t); ctx.globalAlpha *= p._draw; g.text(ctx, '<bad><b>29</b></bad>', x - 960, y - 540 - 28, { size: 36 }); }, { x: 960, y: 540, w: 10, h: 10 });
  s.play(LP.create(r101, { dur: .5 }));
  s.at('q');
  const q135 = LP.custom((ctx, p, t) => { const a = ax7.at(t); const x = L3.X(135, a.dmax, ax7.G) - 960; const A = ctx.globalAlpha; ctx.globalAlpha = A * p._draw; ctx.setLineDash([8, 6]); ctx.strokeStyle = C.text; ctx.lineWidth = 3; g.rrect(ctx, x - 14, -260, 28, 260, 6); ctx.stroke(); ctx.setLineDash([]); g.text(ctx, '?', x, -300, { size: 64, weight: 800 }); g.text(ctx, '135', x, 40, { size: 30, color: C.d, weight: 600 }); g.text(ctx, 'no member below 10\u00b2\u2070', x - 30, -380, { size: 32, anchor: 'r' }); ctx.globalAlpha = A; }, { x: 960, y: 760, w: 100, h: 300 });
  s.play(LP.create(q135, { dur: .8 }));
  const ob = LP.badge('OPEN', 'is row 135 empty?', { x: 1810, y: 170, size: 28, fixed: true }); s.play(LP.fadeIn(ob, { from: 'left' }));

  // ---------------------------------------------------------------- 6.4
  s.say('Next time we count: how many composites live on a line, how big they can get, and the probability that an n with a small index is prime. {@k}Here is the picture to keep in mind.');
  s.clear(keepT());
  const GK = { x0: 250, x1: 1760, y: 620 };
  const kax = L3.axis({ G: GK, prism: 1, lp: 'none' });
  const pc = D.primes['10']['100000000'].count_d;
  const yb = L3.bars(kax, pc, { color: C.n, glow: .6, log: true, min: 1, max: 1e7, H: 420 });
  const dots = LP.custom((ctx, p) => { const A = ctx.globalAlpha; for (let i = 0; i < 64; i++) { const c = D.e[i]; const x = L3.X(i + 1, 64, GK) - 960; for (let k = 0; k < c; k++) { const u = U.clamp(p._draw * 11 - i / 8 - k * .15); if (u <= 0) continue; ctx.globalAlpha = A * u; g.dot(ctx, x, 80 + k * 12.5 - 150, 6, C.bad, .7); } } ctx.globalAlpha = A; }, { x: 960, y: GK.y + 150, w: 1520, h: 300 });
  const pulse = LP.custom((ctx, p, t) => { const A = ctx.globalAlpha; for (let i = 0; i < 64; i++) { const [x, y] = yb.topAt(i + 1); const w = .5 + .5 * Math.sin(t * 2.2 - i * .35); ctx.globalAlpha = A * p._draw * w * .55; g.dot(ctx, x - 960, y - GK.y, 14, C.n, 1.4); } ctx.globalAlpha = A; }, { x: 960, y: GK.y, w: 1520, h: 20, live: true });
  s.play(LP.create(kax, { dur: .8 }), LP.create(yb, { dur: 2 }), LP.create(dots, { dur: 2 }).delay(.6));
  s.at('k'); s.play(LP.create(pulse, { dur: 1.2 }), LP.indicate(dots, { color: C.bad, scale: 1, glow: 16, dur: 1.4 }));

  // ---------------------------------------------------------------- 6.5
  s.say('Every odd number has one address. {@p}The primes fill every line, in proportions Artin predicted. {@c}The composites are spread thin, and below sixty-four they are just two hundred thirty-four. {@g}That gap is the index spectrum.');
  const lp = LP.text('<n>primes: every line, in Artin\u2019s proportions</n>', { x: 960, y: 190, size: 40, fixed: true });
  const lc = LP.text('<bad>composites: 234 below line 64, for ever</bad>', { x: 960, y: 960, size: 40, fixed: true });
  s.at('p'); s.play(LP.fadeIn(lp, { from: 'up' }));
  s.at('c'); s.play(LP.fadeIn(lc, { from: 'down' }));
  s.at('g');
  s.play(s.camera.to({ zoom: .55 }, { dur: 2.6, ease: 'inOut' }), LP.to([kax, yb, dots, pulse], { glow: 10 }, { dur: 2 }));
  const nxt = LP.text('Lecture 4:  <b>How rare? Counting on a spectral line</b>', { x: 960, y: 540, size: 56, fixed: true, bg: U.rgba(C.bg0, .94), pad: 28 });
  s.play(LP.fadeIn(nxt, { scale: .9, dur: 1 }), LP.to([lp, lc, kax, yb, dots, pulse], { opacity: .25 }, { dur: 1 }));
  s.wait(3.6); // the closing card stays readable for well over 3 s before the fade
});
