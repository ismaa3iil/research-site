/* Chapter 1 (beats 1.1-1.4): period and index, d_lambda, the rows G(d) and the sets E(d). */
LP.chapter('01_recap', { title: 'Recap: where every odd number lives', subtitle: 'period, index, and the rows of the spectrum', kicker: 'Chapter 1' }, s => {
  const { C, util: U } = LP; const L4 = LP.L4, g = LP.g;
  s.card({ hold: .5 });
  // ---------------------------------------------------------------- 1.1 period and index
  s.title('Period and index');
  const div = LP.division({ n: 7, num: 1, steps: 12, x: 960, y: 300, size: 62, cell: 76 });
  const fd = LP.tex(String.raw`\cd{d} \;=\; \frac{\cn{n}-1}{\cL{L}}`, { x: 960, y: 610, size: 92 });
  const e7 = LP.tex(String.raw`\cn{7}:\quad \cL{L}=\cL{6},\qquad \cd{d} = \frac{6}{\cL{6}} = \cd{1}`, { x: 960, y: 830, size: 60 });
  const e13 = LP.tex(String.raw`\cn{13}:\quad \cL{L}=\cL{6},\qquad \cd{d} = \frac{12}{\cL{6}} = \cd{2}`, { x: 960, y: 830, size: 60 });
  s.say('A thirty-second recap. One over seven in base ten {@rep}repeats every six digits: the period L is the order of ten modulo seven. {@d}Divide n minus one by the period and you get the index. {@seven}For seven it is one; {@thirteen}for thirteen, period six, it is two.');
  s.play(LP.fadeIn(div, { dur: .4 }));
  s.play(div.to({ k: 12 }, { dur: 3.2, ease: 'linear' }));
  s.play(div.to({ cycle: 1 }, { dur: 1.2 }), { at: 'rep' });
  s.play(LP.write(fd, { dur: 1.2 }), { at: 'd' });
  s.play(LP.write(e7, { dur: 1 }), { at: 'seven' });
  const div13 = LP.division({ n: 13, num: 1, steps: 12, x: 960, y: 300, size: 62, cell: 76 });
  s.play(LP.fadeOut(div, { dur: .4 }), LP.fadeIn(div13, { dur: .4 }), LP.morph(e7, e13, { dur: 1 }), { at: 'thirteen', offset: -.3 });
  s.play(div13.to({ k: 12 }, { dur: 2, ease: 'linear' }));
  s.play(div13.to({ cycle: 1 }, { dur: 1 }));
  s.badge('PROVED', 'lecture 1');
  s.clear();
  // ---------------------------------------------------------------- 1.2 the least index d_lambda(n)
  s.title('The least index of a composite');
  const fl = LP.tex(String.raw`\cd{d_\lambda}(\cn{n}) \;=\; \frac{\cn{n}-1}{\gcd\bigl(\cn{n}-1,\ \lam(\cn{n})\bigr)}`, { x: 960, y: 270, size: 74 });
  const ex = LP.tex(String.raw`\pt{a}{\cbad{561}:\ \ \lam = 80,}\quad \pt{b}{\gcd(560,\,80) = 80,}\quad \pt{c}{\cd{d_\lambda} = \cd{7}}`, { x: 960, y: 430, size: 56 });
  const per = []; for (let b = 2; b <= 20; b++) per.push([b, U.gcd(b, 561) === 1 ? Number(NT.ord(b, 561)) : 0]);
  const strip = LP.custom((ctx, p) => {
    const n = per.length, W = p.w, cw = W / n, base = 230, H = 250, A = ctx.globalAlpha;
    g.line(ctx, -W / 2, base, W / 2, base, { color: C.dim, width: 2.5 });
    const y80 = base - H; g.line(ctx, -W / 2, y80, W / 2, y80, { color: U.rgba(C.lam, .6), width: 2, dash: [8, 8] }); g.text(ctx, '<lam>\u03bb = 80</lam>', W / 2 + 14, y80, { size: 30, anchor: 'l' });
    for (let i = 0; i < n; i++) {
      const [b, L] = per[i]; const x = -W / 2 + cw * (i + .5); const v = U.clamp((p.k - i) * 1.5);
      ctx.globalAlpha = A * U.clamp(v * 2 + .25); g.text(ctx, String(b), x, base + 34, { size: 30, color: L ? C.base : C.faint });
      if (!L || v <= 0) continue; ctx.globalAlpha = A * v; const hh = H * L / 80 * LP.ease.smooth(v); const best = 560 / L === 7 && p.best > 0;
      ctx.fillStyle = best ? U.mix(C.L, C.n, p.best) : U.rgba(C.L, .85); g.rrect(ctx, x - cw * .32, base - hh, cw * .64, hh, 6); ctx.fill();
      g.text(ctx, String(L), x, base - hh - 22, { size: 28, color: C.L });
      g.text(ctx, String(560 / L), x, base + 74, { size: 30, color: best ? C.n : C.d, weight: best ? 700 : 400 });
    }
    ctx.globalAlpha = A; g.text(ctx, 'base <base>b</base>', -W / 2 - 24, base + 34, { size: 30, anchor: 'r' }); g.text(ctx, 'period <L>L</L>', -W / 2 - 24, base - 120, { size: 30, anchor: 'r' }); g.text(ctx, 'index <d>560/L</d>', -W / 2 - 24, base + 74, { size: 30, anchor: 'r' });
    const kx = -W / 2 + cw * (U.clamp(p.k, 0, n - 1) + .5); ctx.globalAlpha = A * p.knob; g.line(ctx, -W / 2, base + 118, W / 2, base + 118, { color: C.faint, width: 6 }); g.dot(ctx, kx, base + 118, 14, C.base, 1);
    ctx.globalAlpha = A;
  }, { x: 1040, y: 560, w: 1300, h: 420, k: -1, knob: 0, best: 0 });
  s.say('A composite can play this game too, if we let the base vary. The smallest index any base can give an odd composite n {@f}is d lambda of n: n minus one, divided by its greatest common divisor with {@lam}Carmichael\u2019s lambda of n.');
  s.play(LP.fadeIn(strip, { dur: .4 }), strip.to({ knob: 1 }, { dur: .4 }));
  s.play(strip.to({ k: 8 }, { ease: 'linear' }), { until: 'f' });
  s.start(strip.to({ k: per.length - 1 }, { dur: 3.5, ease: 'linear' }));
  s.play(LP.write(fl, { dur: 1.4 }));
  s.at('lam');
  s.play(LP.write(ex.part('a'), { dur: .7 }));
  s.play(LP.write(ex.part('b'), { dur: .7 }));
  s.play(LP.write(ex.part('c'), { dur: .6 }), strip.to({ best: 1 }, { dur: .8 }));
  s.play(LP.indicate(ex.part('c'), { color: C.n, scale: 1.15 }));
  s.badge('PROVED', 'lecture 2');
  s.clear();
  // ---------------------------------------------------------------- 1.3 the rows G(d)
  const rows = {}; for (let d = 4; d <= 64; d++) rows[d] = L4.G(d);
  const lad = L4.ladder({ x: 560, y: 520, w: 780, h: 760, rows, occupied: 1, xmax: 16, xstep: 4, xlabel: 'size of n' });
  const items = [[7, 'G(<d>7</d>) = { 15, 561 }'], [9, 'G(<d>9</d>) = { 30\u2009889, 88\u2009561, 534\u2009061 }'], [13, 'G(<d>13</d>) = { 27, 126\u2009673, 1\u2009333\u2009333 }']];
  const lines = items.map(([d, t], i) => LP.text(t, { x: 1110, y: 250 + i * 70, size: 36, anchor: 'l', color: C.bad }));
  const somer = LP.note('Somer (1989): every row <d>G(d)</d> is finite.', { x: 1480, y: 560, w: 690, title: 'Theorem', color: C.L, size: 32 });
  const big = LP.note('largest member: <n>1\u2009208\u2009361\u2009237\u2009478\u2009669</n>\n= 53 \u00b7 653 \u00b7 26\u2009479 \u00b7 1\u2009318\u2009579,  <d>d = 49</d>', { x: 1480, y: 780, w: 690, title: 'through d \u2264 64: 234 numbers', color: C.base, size: 32 });
  const brace = LP.brace([975, 140, 975, 900], { label: '234', labelSize: 36, color: C.d });
  s.say('Every odd composite gets exactly one least index, so it sits on exactly one line, {@g}the row G of d. {@somer}Somer proved that every row is finite. And the table through sixty-four, computed and checked by three independent programs, {@n}holds just two hundred and thirty-four numbers.');
  s.play(LP.create(lad, { dur: 1.4 }));
  s.at('g');
  s.play(lad.to({ focus: 1, hi: [7] }, { dur: .5 }), LP.fadeIn(lines[0], { from: 'left' }));
  s.play(lad.to({ hi: [7, 9] }, { dur: .4 }), LP.fadeIn(lines[1], { from: 'left' }));
  s.play(lad.to({ hi: [7, 9, 13] }, { dur: .4 }), LP.fadeIn(lines[2], { from: 'left' }));
  s.play(LP.create(somer, { dur: .8 }), { at: 'somer' });
  s.badge('PROVED', 'Somer 1989, literature');
  s.play(lad.to({ focus: 0, hi: [49] }, { dur: .6 }), LP.create(brace, { dur: .6 }), LP.create(big, { dur: .9 }), { at: 'n', offset: -.5 });
  s.badge('COMPUTED', '3 programs, paper A');
  // ---------------------------------------------------------------- 1.4 G(d) inside E(d)
  s.say('One more convention. The row G of d holds the numbers whose least index is exactly d. {@E}The bigger set E of d holds every composite that has index d in some base. {@div}Those are the numbers whose least index divides d, and for which d divides n minus one.');
  s.play(LP.fadeOut(lines, somer, big, brace, { dur: .5 }), lad.to({ dmax: 16, xmax: 8, xstep: 2, hi: [7, 14], labelEvery: 1, dotR: 9 }, { dur: 1.4 }));
  const ptAt = (d, n) => { const lg = L4.log10(n); return [560 - 390 + lg / 8 * 780, 520 + 380 - (d - 4) / 12 * 760]; };
  const outer = LP.rect({ x: 1440, y: 560, w: 780, h: 520, r: 26, stroke: C.d, width: 3, fill: U.rgba(C.d, .06) });
  const inner = LP.rect({ x: 1440, y: 640, w: 560, h: 220, r: 20, stroke: C.bad, width: 3, fill: U.rgba(C.bad, .08) });
  const tO = LP.text('<d>E(d)</d>:  $d_\\lambda(n) \\mid d$  and  $d \\mid n-1$', { x: 1440, y: 360, size: 36 });
  const tI = LP.text('<bad>G(d)</bad>:  $d_\\lambda(n) = d$', { x: 1440, y: 600, size: 36 });
  const eg = LP.text('E(<d>14</d>) = { <n>15</n>, <bad>169</bad>, <n>561</n> }', { x: 1440, y: 690, size: 36 });
  s.play(LP.create(inner, { dur: .7 }), LP.fadeIn(tI));
  s.play(LP.create(outer, { dur: .8 }), LP.fadeIn(tO), { at: 'E' });
  const climb = [15, 561].map(n => { const [x, y] = ptAt(7, n); return LP.dot({ x, y, r: 11, color: C.n, halo: 1 }); });
  const arrs = [15, 561].map(n => { const [x1, y1] = ptAt(7, n), [x2, y2] = ptAt(14, n); return LP.curvedArrow([x1 + 18, y1 - 8], [x2 + 18, y2 + 8], { bend: -.35, color: C.n, dash: [8, 6], width: 3 }); });
  const inh = LP.text('<n>inherited</n> from row 7', { x: 600, y: (ptAt(7, 561)[1] + ptAt(14, 561)[1]) / 2, size: 32, anchor: 'l' });
  s.play(LP.growIn(climb, { lag: .1 }), { at: 'div' });
  s.play(LP.create(arrs, { dur: .8 }), ...climb.map(c => LP.shift(c, 0, ptAt(14, 15)[1] - ptAt(7, 15)[1], { dur: 1.2 })), LP.fadeIn(inh).delay(.4));
  s.play(LP.write(eg, { dur: .8 }));
  const inc = LP.text('$\\sum_{d \\le 64} e(d) = 351$  incidences', { x: 1440, y: 900, size: 38, color: C.d });
  s.play(LP.fadeIn(inc, { from: 'down' }), LP.indicate(eg, { color: C.n, scale: 1.06 }));
  s.badge('PROVED', 'definitions, paper A');
  s.wait(1.5);
});
