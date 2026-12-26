/* Chapter 9: the open questions as invitations, the map of the whole series, one number in both spectra, credits. */
LP.chapter('09_close', { hold: true, title: 'Open questions, and the whole series', subtitle: 'from 1/7 to Lehmer\u2019s question' }, s => {
  const { C, util: U, g } = LP; const L6 = LP.L6;
  s.card({ hold: .4 });

  /* ---- 9.1  the white spaces of the map */
  s.title('The map, and its white spaces');
  const grid = L6.grid({ x: 330, y: 220, D: 24, cs: 30, members: L6.gridMembers(), shown: 0, star: 1, band1: .8, band2: .5, labSize: 28 });
  const Q = [
    ['Is some row finite?', 'OPEN', 'the model suggests all are: CONJECTURE'],
    ['Is some class infinite?', 'OPEN', ''],
    ['Are \u03a8(1) and \u03a8(2) empty?', 'OPEN', 'none with \u03c9 \u2264 7 or n \u2264 10\u00b9\u2076: COMPUTED\n\u03a8(2) empty: CONJECTURE (Ordowski)'],
    ['Is every row d \u2265 4 non-empty?', 'OPEN', 'true for d \u2264 4096: COMPUTED'],
    ['Exponent 1/2 instead of 2/3\nin the counting theorem?', 'OPEN', '2/3 is PROVED; 1/2 known for column 1']];
  const QY = [260, 400, 560, 730, 880];
  const qc = Q.map(([t, k, n], i) => LP.text(`<b>${t}</b>` + (n ? `\n<dim>${n}</dim>` : ''), { x: 1080, y: QY[i], size: 30, anchor: 'l', lineHeight: 1.3 }));
  const qb = Q.map(([t, k], i) => L6.badgeL(k, '', 1080 - 150, QY[i] - (Q[i][2] ? 18 : 0), { size: 28 }));
  const pins = [[12, 6], [20, 19], [14, 1], [24, 0], [3, 1]].map(([d, j], i) => { const p = j ? grid.cellPt(d, j) : grid.dLabPt(d); return LP.line(p, [1080 - 160, QY[i] - (Q[i][2] ? 18 : 0)], { color: U.rgba(C.bad, .55), width: 2.5, dash: [6, 6] }); });
  s.say('So here is the map, and its white spaces. {@q1}Is any row finite? {@q2}Is any class infinite? {@q3}Are columns one and two empty? {@q4}Does every row from four on have a member? {@q5}And can two thirds become one half in the counting theorem?');
  s.start(LP.create(grid, { dur: 1.2 }), grid.to({ shown: 280 }, { dur: 6 }).delay(.4));
  ['q1', 'q2', 'q3', 'q4', 'q5'].forEach((m, i) => { s.play(LP.fadeIn(qb[i], { from: 'left', dur: .4 }), LP.fadeIn(qc[i], { from: 'left' }), LP.create(pins[i], { dur: .5 }), { at: m, offset: -.2 }); if (i === 2) s.start(grid.to({ hiRow: 4, hiRowA: .8 }, { dur: .4 }), grid.to({ hiRow: 24 }, { dur: 6, ease: 'linear' }).delay(.4)); });
  s.play(grid.to({ band1: 1.4 }, { dur: .6 }), { at: 'q5' });
  s.wait(.5);

  /* ---- 9.2 - 9.5  the map of the series */
  const IS = [[300, 330, 'Lecture 1', 'The clockwork inside 1/n'], [960, 330, 'Lecture 2', 'Can a period prove primality?'], [1620, 330, 'Lecture 3', 'The index spectrum'], [1620, 760, 'Lecture 4', 'How rare?'], [960, 760, 'Lecture 5', 'Rows 65 to 128'], [300, 760, 'Lecture 6', 'The Euler-phi spectrum']];
  const pathPts = (() => { const o = []; for (let i = 0; i < IS.length - 1; i++) { const [x0, y0] = IS[i], [x1, y1] = IS[i + 1]; const cx = (x0 + x1) / 2 + (y1 - y0) * .18, cy = (y0 + y1) / 2 - (x1 - x0) * .1; for (let k = 0; k < 30; k++) { const u = k / 30, v = 1 - u; o.push([v * v * x0 + 2 * u * v * cx + u * u * x1, v * v * y0 + 2 * u * v * cy + u * u * y1]); } } o.push([IS[5][0], IS[5][1]]); return o; })();
  const at = u => { const f = U.clamp(u) * (pathPts.length - 1), i = Math.floor(f), r = f - i; const a = pathPts[i], b = pathPts[Math.min(pathPts.length - 1, i + 1)]; return [U.lerp(a[0], b[0], r), U.lerp(a[1], b[1], r)]; };
  const icon = (ctx, k, t, R) => {
    if (k === 0) { for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 7 + t * .5; g.dot(ctx, Math.cos(a) * R * .55, Math.sin(a) * R * .55, 9, i === 1 ? C.n : C.base); } g.text(ctx, '<L>142857</L>', 0, 6, { size: 30, weight: 700 }); }
    if (k === 1) { ctx.strokeStyle = C.dim; ctx.lineWidth = 6; ctx.strokeRect(-50, -60, 100, 120); const y = ((t * 40) % 160) - 80; g.text(ctx, '<bad>91</bad>', 0, y, { size: 32, weight: 700 }); g.text(ctx, '<base>base 10</base>', 0, R * .72, { size: 26 }); }
    if (k === 2) { const H = [80, 10, 8, 14, 7, 12, 9]; H.forEach((h, i) => { const hh = h * (1 + .06 * Math.sin(t * 2 + i)); ctx.fillStyle = i ? C.bad : C.n; ctx.fillRect(-70 + i * 20, 50 - hh, 14, hh); }); }
    if (k === 3) { const v = .55 + .4 * (1 - Math.exp(-((t * .4) % 6))); ctx.strokeStyle = C.dim; ctx.lineWidth = 3; ctx.strokeRect(-20, -70, 40, 130); ctx.fillStyle = C.L; ctx.fillRect(-16, 56 - 122 * v, 32, 122 * v); g.text(ctx, 'prob[n, d]', 0, R * .78, { size: 26, color: C.L }); }
    if (k === 4) { for (let i = 0; i < 7; i++) { const a = Math.PI + i * Math.PI / 6; g.dot(ctx, Math.cos(a) * 70, 20 + Math.sin(a) * 70 * .6, 13, C.n); } g.text(ctx, '<d>65 \u2026 128</d>', 0, 50, { size: 26 }); }
    if (k === 5) { for (let d = 2; d <= 7; d++) for (let j = 1; j < d; j++) { ctx.fillStyle = j === 1 ? U.rgba(C.bad, .5 + .3 * Math.sin(t * 3)) : '#3a5080'; ctx.fillRect(-60 + (j - 1) * 20, -60 + (d - 2) * 20, 17, 17); } }
  };
  const map = LP.custom((ctx, p, t) => { const A = ctx.globalAlpha, u = p._draw;
    ctx.globalAlpha = A * U.clamp(u * 2); ctx.beginPath(); pathPts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.strokeStyle = U.rgba(C.dim, .6); ctx.lineWidth = 5; ctx.setLineDash([12, 10]); ctx.stroke(); ctx.setLineDash([]);
    if (p.lit > .01) { ctx.beginPath(); const N = Math.floor(p.lit * (pathPts.length - 1)); for (let i = 0; i <= N; i++) { const [x, y] = pathPts[i]; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = C.n; ctx.lineWidth = 6; ctx.stroke(); }
    IS.forEach(([x, y, k, tt], i) => { const v = U.clamp(p.isl - i); if (v <= 0) return; ctx.globalAlpha = A * v; const R = 120; g.dot(ctx, x, y, R, i === 5 ? '#26304d' : '#1c2742'); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.strokeStyle = i === 5 ? C.phi : U.rgba(C.base, .7); ctx.lineWidth = 4; ctx.stroke(); ctx.save(); ctx.translate(x, y); icon(ctx, i, t, R); ctx.restore(); const ly = i < 3 ? y - R - 70 : y + R + 30; g.text(ctx, `<b>${k}</b>`, x, ly, { size: 30, color: C.n }); g.text(ctx, tt, x, ly + 36, { size: 28, color: C.text }); });
    if (p.train > .01) { ctx.globalAlpha = A; '142857'.split('').forEach((ch, i) => { const [x, y] = at(p.train - i * .012); g.dot(ctx, x, y, 20, U.rgba(C.L, .35), 1.5); g.text(ctx, ch, x, y + 1, { size: 30, weight: 700, color: C.L }); }); }
    ctx.globalAlpha = A; }, { x: 0, y: 0, w: 1920, h: 1080, isl: 0, lit: 0, train: 0, live: true });
  map.localBox = () => ({ l: 150, t: 130, r: 1770, b: 950 });
  s.say('Let us step back to where the series began. {@seven}One seventh: the digits {d:142857}. {@mach}Long division is a machine with finitely many states, so the digits must repeat, {@ord}and the period is the order of ten.');
  s.clear({ dur: .6 });
  s.zoomTo({ x: 300, y: 380, w: 420, h: 380 }, { pad: 1.2, max: 2.4, dur: .01 });
  s.play(LP.create(map, { dur: .6 }), map.to({ isl: 1 }, { dur: .8 }));
  s.wait(2.5);
  s.resetCamera({ dur: 2.6 });
  s.say('Then Fermat: {@p}the period of a prime divides p minus one, {@c}and composites can imitate this, as pseudoprimes. {@every}Every odd composite fools some base, {@least}and its least index, d lambda, places it in exactly one row.');
  s.start(s.camera.to({ zoom: 1.04, x: 990 }, { dur: 9, ease: 'inOut' }));
  s.play(map.to({ isl: 2, lit: .2 }, { dur: 1.2 }), { at: 'p', offset: -.3 });
  s.play(map.to({ isl: 3, lit: .4 }, { dur: 1.2 }), { at: 'least', offset: -.5 });
  s.say('Those rows are finite, and tiny next to the primes of small index, {@ev}so a small index is strong evidence of primality. {@cnt}Then we counted the rows, {@push}and pushed them to one hundred twenty-eight, where seven prime factors live.');
  s.start(s.camera.to({ zoom: 1, x: 960 }, { dur: 9, ease: 'inOut' }));
  s.play(map.to({ isl: 4, lit: .6 }, { dur: 1.2 }), { at: 'cnt', offset: -.4 });
  s.play(map.to({ isl: 5, lit: .8 }, { dur: 1.2 }), { at: 'push', offset: -.2 });
  s.say('Tonight we swapped elements for subgroups, lambda for phi, {@gain}and gained a second coordinate. {@q}And with it came a question from {s:1932|nineteen thirty-two}, sitting quietly in the first column.');
  s.play(map.to({ isl: 6, lit: 1 }, { dur: 1.4 }), { at: 'gain', offset: -.4 });
  s.play(map.to({ train: 1 }, { dur: 3.2, ease: 'inOut' }), { at: 'q', offset: -1.2 });
  s.wait(1.2);

  /* ---- 9.6  one number in both spectra */
  s.title('One number, two spectra');
  const lam = LP.custom((ctx, p) => { const A = ctx.globalAlpha, H = 660, N = 50, rh = H / N, u = p._draw;
    for (let d = 1; d <= N; d++) { const v = U.clamp(u * 1.4 - d / N * .4); if (v <= 0) continue; ctx.globalAlpha = A * v; const y = (d - .5) * rh; ctx.fillStyle = d === 1 ? U.rgba(C.n, .8) : 'rgba(58,80,128,0.55)'; ctx.fillRect(0, y - rh * .4, d === 1 ? 300 : 120 * (1 + .25 * Math.sin(d * 1.3)), rh * .8); if ([1, 7, 16, 32, 48].includes(d)) g.text(ctx, String(d), -14, y, { size: 28, color: C.d, anchor: 'r' }); }
    ctx.globalAlpha = A; g.text(ctx, '<lam>\u03bb-spectrum</lam>: row = <lam>d\u03bb</lam>', 120, -36, { size: 32 }); g.text(ctx, 'primes', 320, .5 * rh, { size: 28, color: C.n, anchor: 'l' }); }, { x: 300, y: 230, w: 400, h: 700 });
  lam.localBox = () => ({ l: -50, t: -60, r: 420, b: 670 });
  const lamY = d => 230 + (d - .5) * 660 / 50;
  const eg = L6.grid({ x: 1080, y: 250, D: 20, cs: 32, members: [{ d: 4, j: 3, n: 1729 }, { d: 7, j: 4, n: 561, color: C.bad }], shown: 0, star: 1, band1: .6, labSize: 28 });
  const egT = LP.text('<phi>\u03c6-spectrum</phi>: square (<d>d\u03c6</d>, <phi>j</phi>)', { x: 1380, y: 150, size: 32 });
  const dL1 = LP.dot({ x: 520, y: lamY(48), r: 12, color: C.n, halo: 1, label: '1729: row 48', labelSize: 30, labelDir: 'right' });
  const dL2 = LP.dot({ x: 520, y: lamY(7), r: 12, color: C.bad, halo: 1, label: '561: row 7', labelSize: 30, labelDir: 'right' });
  const [g1x, g1y] = eg.memberPt(0), [g2x, g2y] = eg.memberPt(1);
  const dG1 = LP.dot({ x: g1x, y: g1y, r: 10, color: C.n, halo: 1, label: '1729: (4, 3)', labelSize: 30, labelDir: 'right' });
  const dG2 = LP.dot({ x: g2x, y: g2y, r: 10, color: C.bad, halo: 1, label: '561: (7, 4)', labelSize: 30, labelDir: 'right' });
  const fin = LP.text('a row of the \u03bb-spectrum is finite', { x: 520, y: 935, size: 32, color: C.lam }), opn = LP.text('a row of the \u03c6-spectrum: finite? open', { x: 1400, y: 935, size: 32, color: C.phi });
  const op = L6.badgeL('OPEN', "Lehmer's column", 1500, 880);
  s.say('Every odd composite number has a place in both spectra: {@one}one row in the lambda spectrum, one square in the phi spectrum. {@fin}A row of the lambda spectrum is always finite; for the phi spectrum, that is an open question. {@pr}Primes alone sit at index one. {@l}Whether a composite can ever sit in Lehmer\'s column is still unknown. {@thanks}Thank you for coming along.');
  s.play(LP.fadeOut(map, { dur: .6 }), LP.create(lam, { dur: 1.2 }), LP.create(eg, { dur: 1.2 }), LP.fadeIn(egT));
  s.play(LP.growIn(dL1, dG1, { lag: .3 }), { at: 'one', offset: -.3 });
  s.play(LP.growIn(dL2, dG2, { lag: .3 }));
  s.play(LP.fadeIn(fin, opn, { lag: .4 }), { at: 'fin', offset: -.2 });
  s.play(eg.to({ star: .2 }, { dur: .3 }), { at: 'pr', offset: -.2 });
  s.play(eg.to({ star: 1 }, { dur: .5 }));
  s.play(eg.to({ band1: 1.5 }, { dur: .4 }), LP.fadeIn(op, { from: 'left' }), { at: 'l', offset: -.2 });
  s.play(eg.to({ band1: .8 }, { dur: .6 }));
  s.at('thanks', -.2);
  const fin1 = LP.text('L & Primality', { x: 960, y: 430, size: 96, weight: 700, fixed: true, z: 80 });
  const fin2 = LP.text('Research: Ismail Hammoudeh, papers A\u2013D and the toolbox paper\nData: spectral_collection', { x: 960, y: 600, size: 36, color: C.dim, align: 'center', fixed: true, z: 80 });
  const veil = LP.rect({ x: 960, y: 540, w: 1920, h: 1080, r: 0, fill: C.bg0, stroke: null, fixed: true, z: 79 });
  s.play(LP.fadeIn(veil, { dur: 1.2 }), LP.fadeIn(fin1, { dur: 1.2, scale: .9 }).delay(.6), LP.fadeIn(fin2, { dur: 1 }).delay(1.2));
  s.wait(5.5);
});
