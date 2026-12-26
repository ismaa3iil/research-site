/* Chapter 7: the computations of paper D: search trees, complete strata, the census to 10^16 (P3), complete
   columns, columns 1 and 2, the unfinished eighth prime, rows to 4096 and the comparison of spectra; A6. */
LP.chapter('07_census', { title: 'The computations', subtitle: 'strata, census, columns' }, s => {
  const { C, util: U, g } = LP; const L6 = LP.L6; const DEC = L6.data.decades;
  s.card({ hold: .4 });

  /* ---- 7.1  two programs and a search tree */
  s.title('Searching a class as a tree');
  s.badge('COMPUTED', '2 programs');
  const tr = LP.tree({ label: '5/6', color: C.phi, children: [{ label: '7', color: C.n, children: [{ label: '31', color: C.n }, { label: '37', color: C.n }, { label: '41' }, { label: '\u2026 71' }] }, { label: '11', color: C.n, children: [{ label: '13' }, { label: '\u2026 23' }] }, { label: '13', color: C.n, children: [{ label: '17' }, { label: '19' }] }] }, { x: 540, y: 560, dx: 150, dy: 210, r: 40, size: 32 });
  const rule = LP.text('<b>rules</b> (paper D, Proposition 6.1)\n\u2022 next prime  <n>p</n> > a/\u0394\n\u2022 <n>p</n>\u1d57 b > (<n>p</n> \u2212 1)\u1d57 a   (t primes still to come)\n\u2022 last prime = (a \u2212 c)/\u0394, forced', { x: 1480, y: 420, size: 32, bg: U.rgba(C.panel, .95), bgStroke: U.rgba(C.phi, .6), pad: 26, align: 'left', lineHeight: 1.5 });
  const pg1 = LP.text('program 1: the \u03bb-search with \u03bb switched off', { x: 1520, y: 610, size: 30, color: C.base, bg: U.rgba(C.panel, .9), pad: 14 });
  const pg2 = LP.text('program 2: new recursion, proved primes only', { x: 1520, y: 680, size: 30, color: C.L, bg: U.rgba(C.panel, .9), pad: 14 });
  const tok1 = LP.dot({ r: 12, color: C.base, halo: 1 }), tok2 = LP.dot({ r: 12, color: C.L, halo: 1 });
  s.say('Fences tell us where to look. {@two}Paper D then looks, with two programs written independently. {@tree}Each searches a class, j over d with s primes, as a tree: {@small}choose the smallest prime, then the next, each in a window, {@last}and the last prime is forced.');
  s.play(LP.fadeIn(pg1, pg2, { lag: .3, from: 'right' }), { at: 'two', offset: -.3 });
  s.play(tr.grow({ per: .45 }), { at: 'tree', offset: -.4 });
  s.play(LP.fadeIn(rule, { from: 'right' }), { at: 'small', offset: -.4 });
  { const path = id => { const n = tr.node(id); return [n.box().cx, n.box().cy]; }; const [r0x, r0y] = path(0), [a1x, a1y] = path(1), [b2x, b2y] = path(3);
    tok1.set({ x: r0x, y: r0y }); tok2.set({ x: r0x, y: r0y });
    s.play(LP.fadeIn(tok1, tok2), { at: 'last', offset: -.6 });
    s.play(LP.to(tok1, { x: a1x, y: a1y }, { dur: .8 }), LP.to(tok2, { x: path(5)[0], y: path(5)[1] }, { dur: .8 }));
    s.play(LP.to(tok1, { x: b2x, y: b2y }, { dur: .8 }), LP.to(tok2, { x: path(8)[0], y: path(8)[1] }, { dur: .8 }), LP.indicate(tr.node(3), { color: C.n })); }

  /* ---- 7.2  complete strata */
  s.title('First result: complete strata');
  const seg = [[1, 35, C.n], [2, 373, C.base], [3, 1290, C.L], [4, 1852, C.phi]];
  const SB = LP.custom((ctx, p) => { const A = ctx.globalAlpha, W = 1400, tot = 3550; let x = -W / 2; seg.forEach(([om, v, col], i) => { const u = U.clamp(p._draw * 4 - i); if (u <= 0) return; const w = W * v / tot * LP.ease.smooth(u); g.rrect(ctx, x, -40, Math.max(2, w - 3), 80, 8); ctx.fillStyle = U.rgba(col, .9); ctx.fill(); ctx.globalAlpha = A * U.clamp(u * 2 - 1); if (w > 120) g.text(ctx, `\u03c9 = ${om}:  ${L6.fmt(v)}`, x + w / 2, 0, { size: 30, color: C.bg0, weight: 700 }); else g.text(ctx, `\u03c9 = 1: ${v}`, x, -66, { size: 28, color: col, anchor: 'l' }); ctx.globalAlpha = A; x += w; }); }, { x: 960, y: 420, w: 1400, h: 100 });
  const tot = LP.counter({ x: 1700, y: 300, value: 0, size: 64, color: C.text, prefix: '' });
  const sbl = LP.text('rows <d>d \u2264 128</d>, at most four prime factors', { x: 260, y: 300, size: 36, anchor: 'l' });
  const b5 = LP.text('rows <d>d \u2264 64</d>, five primes:  <b>696</b> members', { x: 960, y: 610, size: 38, bg: U.rgba(C.panel, .9), bgStroke: U.rgba(C.lam, .7), pad: 20 });
  const b6 = LP.text('rows <d>d \u2264 9</d>, up to six primes:  <b>68</b> members  (paper D, Appendix A)', { x: 960, y: 720, size: 38, bg: U.rgba(C.panel, .9), bgStroke: U.rgba(C.d, .7), pad: 20 });
  const stB = L6.badgeL('COMPUTED', 'both programs; 38 245 classes for s \u2264 4', 560, 840);
  s.say('First result: complete strata. {@all}For every row up to one hundred twenty-eight, all members with at most four prime factors are known: {@n1}thirty-five prime powers, {@n2}three hundred seventy-three with two primes, {@n3}one thousand two hundred ninety with three, {@n4}and one thousand eight hundred fifty-two with four.');
  s.play(LP.fadeOut(tr, rule, pg1, pg2, tok1, tok2, { dur: .5 }));
  s.play(LP.fadeIn(sbl, tot));
  s.play(LP.create(SB, { dur: 6.5, ease: 'linear' }), LP.count(tot, 3550, { dur: 6.5, ease: 'linear' }), { at: 'n1', offset: -.3 });
  s.play(LP.fadeIn(b5, { from: 'up' }), LP.fadeIn(b6, { from: 'up' }).delay(.5), LP.fadeIn(stB, { from: 'left' }).delay(1));

  /* ---- 7.3  the census */
  s.title('Second result: the census to 10\u00b9\u2076');
  s.badge('COMPUTED', 'both programs; sieves to 10\u00b9\u00b9, 10\u00b9\u00b2');
  const cp = L6.censusPlot({ x: 640, y: 560, W: 900, H: 560, sweep: 0, line: 1 });
  const decBars = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, W = 640, H = 420, n = Math.round(p.slots), bw = W / n; const mx = 360;
    g.line(ctx, -W / 2, H / 2, W / 2, H / 2, { color: C.dim, width: 3 });
    for (let k = 1; k <= 16; k++) { const u = U.clamp(p.k - (k - 1)); if (u <= 0) continue; const x = -W / 2 + (k - 1) * bw; const v = DEC.new[k - 1]; const h = H * v / mx * LP.ease.smooth(u);
      if (p.stackA > .01) { let y = H / 2; for (let om = 1; om <= 7; om++) { const c = (DEC.by_omega[String(k)] || {})[String(om)] || 0; const hh = H * c / mx * LP.ease.smooth(u); ctx.fillStyle = U.rgba(L6.OMC[om], .9 * p.stackA + .0); ctx.fillRect(x + 2, y - hh, bw - 4, hh); y -= hh; } ctx.globalAlpha = A * (1 - p.stackA); }
      g.rrect(ctx, x + 2, H / 2 - h, bw - 4, h, 3); ctx.fillStyle = U.rgba(C.d, .85); ctx.fill(); ctx.globalAlpha = A;
      if (k % 3 === 1 || k === 16) g.text(ctx, '10' + U.sup(k), x + bw / 2, H / 2 + 28, { size: 26, color: C.dim }); }
    if (p.future > .01) { ctx.globalAlpha = A * p.future; const x0 = -W / 2 + 16 * bw; ctx.fillStyle = 'rgba(124,135,156,0.16)'; ctx.fillRect(x0, -H / 2, W / 2 - x0, H); g.text(ctx, '?', (x0 + W / 2) / 2, -40, { size: 120, weight: 700, color: C.d }); g.text(ctx, '10\u00b3\u2070', W / 2 - 20, H / 2 + 28, { size: 26, color: C.dim }); ctx.globalAlpha = A; }
    if (p.ghost > .01) { ctx.globalAlpha = A * p.ghost; for (let k = 17; k <= 30; k++) { const x = -W / 2 + (k - 1) * bw; const v = 270 + 18 * Math.sin(k * 1.7); const h = H * v / mx; ctx.setLineDash([6, 5]); ctx.strokeStyle = C.d; ctx.lineWidth = 2; ctx.strokeRect(x + 3, H / 2 - h, bw - 6, h); ctx.setLineDash([]); } ctx.globalAlpha = A; }
    g.text(ctx, 'new members per decade', 0, -H / 2 - 40, { size: 30, color: C.dim });
  }, { x: 1460, y: 540, w: 700, h: 520, k: 0, slots: 16, stackA: 0, future: 0, ghost: 0 });
  decBars.localBox = () => ({ l: -330, t: -270, r: 330, b: 250 });
  const cum = LP.counter({ x: 1460, y: 880, value: 0, size: 54, color: C.n, suffix: ' members' });
  s.say('Second, the census: {@ev}every odd composite up to ten to the sixteenth with Euler index at most one hundred twenty-eight. {@out}Out of five million billion odd numbers, there are exactly {s:3851|three thousand eight hundred fifty-one}. {@watch}Watch them arrive, decade by decade.');
  s.play(LP.fadeOut(SB, tot, sbl, b5, b6, stB, { dur: .5 }));
  s.play(LP.create(cp, { dur: 1 }), LP.create(decBars, { dur: 1 }), LP.fadeIn(cum), { at: 'ev', offset: -.2 });
  s.play(cp.to({ sweep: 16 }, { dur: 16 * 1.2, ease: 'linear' }), decBars.to({ k: 16 }, { dur: 16 * 1.2, ease: 'linear' }), LP.count(cum, 3851, { dur: 16 * 1.2, ease: 'linear' }), { at: 'out', offset: -1 });
  s.play(cp.to({ line: 0 }, { dur: .4 }), LP.indicate(cum, { color: C.n, scale: 1.12 }));

  /* ---- 7.4  the bumps by number of prime factors */
  const leg = LP.custom((ctx, p) => { ctx.globalAlpha *= U.clamp(p._draw * 2); for (let om = 1; om <= 7; om++) { const x = (om - 4) * 112; g.dot(ctx, x - 44, 0, 11, L6.OMC[om]); g.text(ctx, `\u03c9 = ${om}`, x + 10, 0, { size: 26 }); } }, { x: 640, y: 940, w: 820, h: 40 });
  const bump = [[4, '\u03c9 = 2: 113', 2], [7, '\u03c9 = 3: 231', 3], [12, '\u03c9 = 4: 190', 4], [16, '\u03c9 = 5: 143', 5]];
  s.say('Look at the colours. {@two}Two-prime numbers fade out by ten to the seventh. {@three}Three primes peak around ten to the seventh, then fade. {@four}Four primes take over, then five. {@each}Each kind makes a bump, and the next kind replaces it.');
  s.play(decBars.to({ stackA: 1 }, { dur: 1.2 }), LP.create(leg, { dur: .6 }), LP.fadeOut(cum, { dur: .4 }));
  const bl = bump.map(([k, t, om]) => { const bx = 1460 - 320 + (k - .5) * 40 + ({ 4: -40, 7: 14 }[k] || 0); return LP.text(t, { x: bx, y: 230, size: 28, color: L6.OMC[om], weight: 700 }); });
  s.play(LP.fadeIn(bl[0], { from: 'down' }), cp.to({ om: 2 }, { dur: .1 }), { at: 'two', offset: -.2 });
  s.play(LP.fadeIn(bl[1], { from: 'down' }), cp.to({ om: 3 }, { dur: .1 }), { at: 'three', offset: -.2 });
  s.play(LP.fadeIn(bl[2], { from: 'down' }), cp.to({ om: 4 }, { dur: .1 }), { at: 'four', offset: -.2 });
  s.play(LP.fadeIn(bl[3], { from: 'down' }), cp.to({ om: 5 }, { dur: .1 }), { at: 'four', offset: 1.2 });
  s.play(cp.to({ om: 0 }, { dur: .1 }), { at: 'each' });
  { bl.forEach((b, i) => { const k = bump[i][0]; }); }

  /* ---- 7.5  pause and predict */
  s.play(decBars.to({ slots: 30, future: 1 }, { dur: 1.2 }), LP.fadeOut(...bl, { dur: .4 }));
  s.predict({ id: 'P3', question: 'The new members per decade stay between about 250 and 350.\nIf we could go on to <n>10\u00b3\u2070</n>, would the supply dry up?', choices: ['falls to zero', 'stays roughly flat', 'grows'], answer: 1, think: 4,
    feedback: ['That is what a finite row eventually must do, but not soon: see the model.', 'That is what the model of the next chapter says.', 'The model says no: each new omega brings a bump of about the same size.'],
    say: 'Pause and predict. The new members per decade stay between about two hundred fifty and three hundred fifty. If we could go on to ten to the thirtieth, would the supply dry up?' });

  /* ---- 7.6  the answer of the model */
  const hB = L6.badgeL('HEURISTIC', 'paper D, Section 7', 1150, 840);
  const cap76 = LP.text('the same picture would appear\nif rows were infinite with few members per stratum', { x: 1460, y: 930, size: 30, color: C.dim, align: 'center' });
  s.say('The model of the next chapter says: {@flat}roughly flat, for a very long time, because each new number of prime factors brings its own bump. {@why}And that is exactly why a census cannot tell a finite row from an infinite one.');
  s.play(decBars.to({ ghost: 1 }, { dur: 1.2 }), { at: 'flat', offset: -.3 });
  s.play(LP.fadeIn(hB, { from: 'left' }));
  s.play(LP.fadeIn(cap76), LP.fadeOut(leg, { dur: .3 }), { at: 'why', offset: -.3 });
  s.badge('COMPUTED', 'both programs');

  /* ---- 7.7  complete columns */
  s.title('Third result: complete columns');
  const gc = L6.grid({ x: 300, y: 290, D: 24, cs: 27, members: L6.gridMembers(), shown: 280, star: 1, labSize: 28 });
  const caps = LP.custom((ctx, p) => { const A = ctx.globalAlpha, cs = 27; [[7, '\u03c9 \u2264 6: columns up to 7', C.d], [25, '\u03c9 \u2264 5: columns up to 25', C.lam], [54, '\u03c9 \u2264 4: columns up to 54', C.phi]].forEach(([J, t, col], i) => { const u = U.clamp(p.k - i); if (u <= 0) return; ctx.globalAlpha = A * u; const y = -i * 40; const w = Math.min(J, 23.6) * cs * LP.ease.smooth(u); g.rrect(ctx, 0, y - 12, w, 24, 8); ctx.fillStyle = U.rgba(col, .8); ctx.fill(); if (J > 23) { g.arrow(ctx, w - 4, y, w + 34, y, { color: col, width: 4 }); } g.text(ctx, t, Math.min(J, 23.6) * cs + (J > 23 ? 50 : 14), y, { size: 28, color: col, anchor: 'l' }); }); ctx.globalAlpha = A; }, { x: 300, y: 222, w: 900, h: 120, k: 0 });
  caps.localBox = () => ({ l: 0, t: -100, r: 1100, b: 14 });
  const c3 = [['9', 4], ['21', 5], ['65', 4], ['1729', 4], ['3201', 5], ['4 125 441', 5], ['380 655 711 289 345', 4], ['8 865 261 438 527 900 000 001', 5], ['45 287 766 652 680 529 218 561', 5], ['1 219 339 644 281 511 103 954 945', 4]];
  const drawer = LP.text('<b>column 3</b>, at most six primes:\n' + c3.map(([n, d]) => `<n>${n}</n>   <dim>row</dim> <d>${d}</d>`).join('\n'), { x: 1480, y: 600, size: 30, align: 'right', bg: U.rgba(C.panel, .95), bgStroke: U.rgba(C.phi, .7), pad: 24, lineHeight: 1.42 });
  s.say('Third, the columns. {@f1}Because of fence one, a column with few prime factors involves only a few rows. {@up}So columns up to fifty-four are complete for four primes, {@c25}up to twenty-five for five, {@c7}up to seven for six. {@c3}Column three has ten members with at most six primes.');
  s.play(LP.fadeOut(cp, decBars, hB, cap76, { dur: .5 }));
  s.play(LP.create(gc, { dur: 1 }));
  s.play(gc.to({ hiCol: 3, hiColA: 1 }, { dur: .5 }), gc.to({ wedgeC: 2.92357, wedgeAllA: .7, wedgeJ1: 7 }, { dur: 1.2 }));
  s.play(LP.create(caps, { dur: .2 }), caps.to({ k: 1 }, { dur: .8 }), { at: 'up', offset: -.4 });
  s.play(caps.to({ k: 2 }, { dur: .8 }), { at: 'c25', offset: -.3 });
  s.play(caps.to({ k: 3 }, { dur: .8 }), { at: 'c7', offset: -.3 });
  s.play(gc.to({ wedgeAllA: 0 }, { dur: .4 }), LP.fadeIn(drawer, { from: 'right', dur: .9 }), { at: 'c3', offset: -.3 });

  /* ---- 7.8  columns 1 and 2 */
  const f78 = L6.texOr(String.raw`\ph(\cn{n}) \mid 2(\cn{n}-1),\ \cn{n} \text{ odd composite} \;\Rightarrow\; \omega(\cn{n}) \ge 8,\ \ \cn{n} > 10^{16}`, '<phi>\u03c6(n)</phi> | 2(<n>n</n> \u2212 1), <n>n</n> odd composite  \u21d2  \u03c9(<n>n</n>) \u2265 8,  <n>n</n> > 10\u00b9\u2076', { x: 1340, y: 420, size: 38 });
  const t78 = LP.text('<bad>\u03a8(1), \u03a8(2)</bad>: no member with \u03c9 \u2264 7 (both programs);\nno member \u2264 10\u00b9\u2076 (census)', { x: 1300, y: 560, size: 32, align: 'center' });
  const b78 = L6.badgeL('COMPUTED', '2 programs', 1110, 660);
  const n78 = LP.text('<dim>for column 1 alone, the literature already gives \u03c9 \u2265 14;\nnew here: column 2</dim>', { x: 1300, y: 780, size: 30, align: 'center' });
  s.say('And columns one and two? {@both}Both programs searched every class they could reach with up to seven prime factors, {@nothing}and found nothing. {@so}So a composite with phi dividing twice n minus one has at least eight prime factors and is larger than ten to the sixteenth.');
  s.play(LP.fadeOut(drawer, caps, { dur: .5 }), gc.to({ hiColA: 0, band1: 1, band2: 1 }, { dur: .6 }));
  s.play(LP.fadeIn(t78, { from: 'up' }), { at: 'both', offset: -.2 });
  s.play(gc.to({ band1: .5, band2: .5 }, { dur: .4 }), { at: 'nothing' });
  s.play(gc.to({ band1: 1, band2: 1 }, { dur: .4 }));
  s.play(LP.write(f78, { dur: 1.6 }), { at: 'so', offset: -.3 });
  s.play(LP.fadeIn(b78, { from: 'left' }), LP.fadeIn(n78).delay(.4));

  /* ---- 7.9  the honest edge: eight primes */
  s.title('The honest edge of the map');
  const tb = LP.table({ rows: [['class', 's = 8'], ['1/2', 'not finished'], ['2/3', 'not finished'], ['1/3', 'excluded by the gauge, rule (iii)'], ['2/5', 'excluded by the gauge, rule (iii)']], x: 960, y: 520, colW: [200, 620], rowH: 76, size: 38, colColors: [C.phi, C.text] });
  const note79 = LP.text('<dim>the first program stopped after 30 000 s on each of 1/2 and 2/3</dim>', { x: 960, y: 820, size: 32 });
  const ob = L6.badgeL('OPEN', 'eight prime factors in 1/2 and 2/3', 640, 900);
  s.say('What is not done: eight prime factors. {@nei}Neither program finished the classes one half and two thirds with eight primes, even after many hours. {@hon}That is the honest edge of the map.');
  s.play(LP.fadeOut(gc, f78, t78, b78, n78, { dur: .5 }));
  s.play(tb.reveal({ lag: .12 }));
  s.play(tb.highlightRow(1, C.bad), tb.highlightRow(2, C.bad).delay(.2), LP.fadeIn(note79));
  s.play(tb.highlightRow(3, C.L), tb.highlightRow(4, C.L).delay(.2), LP.fadeIn(ob, { from: 'left' }), { at: 'hon', offset: -.3 });

  /* ---- 7.10  rows to 4096 and the two spectra */
  s.title('Two more facts');
  const strip = LP.custom((ctx, p) => { const A = ctx.globalAlpha, W = 1600, w = W / 4093; for (let d = 4; d <= 4096; d++) { const x = -W / 2 + (d - 4) * w; const f = (d - 4) / 4092; const on = d === 1170 ? p.gap : U.clamp((p.k - f) * 30); ctx.fillStyle = on > 0 ? U.mix('#24314f', C.L, on) : '#24314f'; ctx.fillRect(x, -30, Math.max(w, .5), 60); }
    ctx.globalAlpha = A; g.text(ctx, 'rows <d>d</d> = 4 \u2026 4096', -W / 2, -62, { size: 30, anchor: 'l' }); const x1170 = -W / 2 + 1166 * w; g.line(ctx, x1170, 34, x1170, 70, { color: C.bad, width: 3 }); g.text(ctx, '<d>1170</d>', x1170, 92, { size: 28 }); }, { x: 960, y: 290, w: 1640, h: 200, k: 0, gap: 0 });
  const t1170 = LP.text('<n>192 105 950 401 = 2339 \u00d7 2521 \u00d7 32 579</n>  in row <d>1170</d>, just above 10\u00b9\u00b9', { x: 960, y: 440, size: 34 });
  const cB = L6.badgeL('COMPUTED', 'paper D, Theorem 1.4(d)', 1080, 200);
  const cmp = LP.barChart({ x: 960, y: 760, w: 1300, h: 260, size: 28, log: true, min: 100, max: 200000, showValues: true, data: [[64, 948, 225], [128, 2499, 671], [4096, 153799, 53745]].flatMap(([D, a, b]) => [{ label: `d\u03c6 \u2264 ${D}`, value: a, color: C.phi }, { label: `d\u03bb \u2264 ${D}`, value: b, color: C.lam }]), fmt: v => L6.fmt(Math.round(v)) });
  const cmpT = LP.text('odd composites below 10\u00b9\u00b9 (log scale)', { x: 960, y: 560, size: 30, color: C.dim });
  s.say('Two more facts. {@rows}Every row from four to four thousand ninety-six has a member. {@hold}Row eleven seventy was the last holdout below ten to the eleventh, {@one}and it has one just above. {@crowd}And the Euler rows are far more crowded than the lambda rows.');
  s.play(LP.fadeOut(tb, note79, ob, { dur: .5 }));
  s.play(LP.create(strip, { dur: .3 }), strip.to({ k: 1.05 }, { dur: 3, ease: 'linear' }), { at: 'rows', offset: -.3 });
  s.play(LP.fadeIn(cB, { from: 'left' }));
  s.play(strip.to({ gap: 1 }, { dur: .8 }), LP.fadeIn(t1170, { from: 'up' }), { at: 'one', offset: -.3 });
  s.play(LP.fadeIn(cmpT), LP.create(cmp, { dur: 1.6 }), { at: 'crowd', offset: -.3 });

  /* ---- 7.11  activity A6 */
  s.title('Explore the census');
  const cpa = L6.censusPlot({ x: 760, y: 560, W: 1000, H: 600, sweep: 16 });
  const call = LP.text('<n>1729</n> = 7 \u00d7 13 \u00d7 19\n(<d>d</d>, <phi>j</phi>) = (<d>4</d>, <phi>3</phi>),   <lam>d\u03bb = 48</lam>', { x: 1600, y: 600, size: 34, align: 'center', bg: U.rgba(C.panel, .95), bgStroke: U.rgba(C.n, .7), pad: 22 });
  s.say('Explore the census. {@scr}Scrub through the decades, {@flt}filter by the number of prime factors, {@pt}and look up a point for its factorization and its address. {@crowd}Find the most crowded square.');
  s.play(LP.fadeOut(strip, t1170, cB, cmp, cmpT, { dur: .5 }));
  s.play(LP.create(cpa, { dur: 1 }));
  s.play(cpa.to({ sweep: 8, line: 1 }, { dur: 1.2 }), { at: 'scr', offset: -.2 });
  s.play(cpa.to({ sweep: 16, line: 0 }, { dur: 1.2 }));
  s.play(cpa.to({ om: 4 }, { dur: .1 }), { at: 'flt' });
  s.wait(.8); s.play(cpa.to({ om: 0 }, { dur: .1 }));
  s.play(cpa.to({ hl: '1729' }, { dur: .1 }), LP.fadeIn(call, { from: 'right' }), { at: 'pt', offset: -.2 });
  s.activity({ id: 'A6', title: 'Census time-lapse',
    prompt: 'The 3851 odd composites up to 10\u00b9\u2076 with <d>d\u03c6</d> \u2264 128. Which cells of the grid are most crowded, and why?',
    controls: [{ type: 'slider', id: 'dec', label: 'up to 10^k, k =', min: 1, max: 16, value: 16 }, { type: 'buttons', id: 'om', label: '\u03c9', options: ['all', 1, 2, 3, 4, 5, 6, 7], value: 'all' }, { type: 'slider', id: 'dm', label: 'rows up to', min: 8, max: 128, step: 8, value: 128 },
      { type: 'buttons', id: 'view', label: 'view', options: ['scatter', 'grid d \u2264 24'], value: 'scatter' }, { type: 'number', id: 'n', label: 'look up <n>n</n> (0 = none)', min: 0, max: 1e16, value: 1729 }],
    demoSize: [1000, 560], demoHeight: 400,
    demo: (d, v) => { L6.overlayExtras('phi&d=4&j=3', 'the full \u03c6-spectrum in the Explorer'); const om = v.om === 'all' ? 0 : v.om;
      if (v.view === 'scatter') { const m = L6.censusPlot({ x: 520, y: 290, W: 820, H: 440, sweep: v.dec, om, dmax: v.dm, hl: v.n ? String(v.n) : '', r: 2.6 }); d.add(m); }
      else { const ms = L6.census().filter(q => q.d <= 24 && q.lg <= v.dec && (!om || q.om === om)).map(q => ({ d: q.d, j: q.j, n: q.n, om: q.om })); const gr = L6.grid({ x: 330, y: 60, D: 24, cs: 20, members: ms, shown: ms.length, star: 1, labSize: 22, colorBy: 1 }); d.add(gr); d.add(LP.text(`${ms.length} members with <d>d</d> \u2264 24`, { x: 800, y: 280, size: 28 })); } },
    readout: v => { if (!v.n) return ''; const q = L6.census().find(z => z.n === String(v.n)); if (!q) return `<dim>${L6.fmt(v.n)} is not in the census (d\u03c6 > 128 or not an odd composite \u2264 10\u00b9\u2076)</dim>`; return `<n>${L6.fmt(q.n)}</n> = ${L6.facStr(q.f)}:  (<d>d</d>, <phi>j</phi>) = (<d>${q.d}</d>, <phi>${q.j}</phi>),  <lam>d\u03bb = ${q.dl}</lam>,  \u03c9 = ${q.om}`; },
    choices: ['the diagonal cells (<d>d</d>, <d>d</d> \u2212 1)', 'column 3', 'the cells far below the diagonal'], answer: 0,
    feedback: ['Yes: 152 of the 280 members with d \u2264 24 sit on the diagonal, because j/d near 1 leaves room for many prime factors. These are also the classes the model of chapter 8 expects to be the richest.', 'Column 3 has only 7 members up to 10\u00b9\u2076.', 'No: far below the diagonal j/d is small, and fence 1 leaves room for few prime factors.'],
    hold: 2 });
});
