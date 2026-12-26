/* Chapter 3: phi(n)/(n-1) = j/d, the Euler index, the address machine, uniqueness, classes, 1729 (P1), A1. */
LP.chapter('03_grid', { title: 'The Euler grid', subtitle: 'rows, columns, and a unique address' }, s => {
  const { C, util: U, g } = LP; const L6 = LP.L6;
  s.card({ hold: .4 });

  /* ---- 3.1  phi against n - 1 */
  s.title("Euler's phi against n \u2212 1");
  const SQ = 64;
  const rowsOf = (n, y0) => LP.custom((ctx, p) => {
    const m = n - 1, x0 = -m * SQ / 2, A = ctx.globalAlpha; const units = []; const non = []; for (let a = 1; a <= m; a++) (L6.gcd(a, n) === 1 ? units : non).push(a);
    for (let a = 1; a <= m; a++) { const u = U.clamp(p._draw * 1.4 * m - (a - 1) * .4) ; if (u <= 0) continue; const x = x0 + (a - 1) * SQ; ctx.globalAlpha = A * Math.min(1, u); g.rrect(ctx, x + 3, -SQ - 10, SQ - 6, SQ - 6, 8); ctx.fillStyle = '#24314f'; ctx.fill(); ctx.strokeStyle = U.rgba(C.text, .7); ctx.lineWidth = 2; ctx.stroke(); g.text(ctx, String(a), x + SQ / 2, -SQ / 2 - 13, { size: 30, color: L6.gcd(a, n) === 1 ? C.text : U.mix(C.text, C.bad, p.redA) }); }
    ctx.globalAlpha = A * U.clamp(p.uA); units.forEach((a, i) => { const xs = x0 + (a - 1) * SQ, xt = x0 + i * SQ; const x = U.lerp(xs, xt, LP.ease.smooth(U.clamp(p.slide))); g.rrect(ctx, x + 3, 10, SQ - 6, SQ - 6, 8); ctx.fillStyle = U.rgba(C.phi, .85); ctx.fill(); g.text(ctx, String(a), x + SQ / 2, 10 + SQ / 2 - 3, { size: 30, color: C.bg0, weight: 600 }); });
    if (p.gapA > .01 && non.length) { ctx.globalAlpha = A * p.gapA; const xg = x0 + units.length * SQ, w = non.length * SQ; ctx.save(); g.rrect(ctx, xg + 3, 10, w - 6, SQ - 6, 8); ctx.clip(); ctx.fillStyle = U.rgba(C.bad, .18); ctx.fillRect(xg, 10, w, SQ); ctx.strokeStyle = U.rgba(C.bad, .8); ctx.lineWidth = 3; for (let k = -SQ; k < w + SQ; k += 16) { ctx.beginPath(); ctx.moveTo(xg + k, 10 + SQ); ctx.lineTo(xg + k + SQ, 10); ctx.stroke(); } ctx.restore(); }
    ctx.globalAlpha = A * U.clamp(p._draw * 2); g.text(ctx, `<n>n</n> \u2212 1 = ${m}`, x0 - 24, -SQ / 2 - 10, { size: 36, anchor: 'r' }); ctx.globalAlpha = A * U.clamp(p.uA); g.text(ctx, `<phi>\u03c6(${n}) = ${units.length}</phi>`, x0 - 24, 10 + SQ / 2, { size: 36, anchor: 'r' }); ctx.globalAlpha = A;
  }, { x: 1080, y: y0, w: 14 * SQ + 300, h: 2 * SQ + 30, uA: 0, slide: 0, gapA: 0, redA: 0 });
  const r13 = rowsOf(13, 400), r15 = rowsOf(15, 700);
  const gapL = LP.text('numbers sharing a factor with <n>15</n>:  <bad>3, 5, 6, 9, 10, 12</bad>', { x: 1080, y: 850, size: 38 });
  s.say("Today we use Euler's phi instead of lambda. {@phi}Phi of n counts the units, the numbers below n that are prime to it. {@cmp}Compare it with n minus one. {@pr}For a prime the two are equal. {@co}For a composite, phi is always smaller.");
  s.play(LP.create(r13, { dur: 1.6 }));
  s.play(r13.to({ uA: 1 }, { dur: .8 }));
  s.play(LP.indicate(r13, { color: null, scale: 1.04 }), { at: 'pr' });
  s.play(LP.create(r15, { dur: 1.2 }), { at: 'co', offset: -.8 });
  s.play(r15.to({ redA: 1, uA: 1 }, { dur: .6 }));
  s.play(r15.to({ slide: 1 }, { dur: 1 }));
  s.play(r15.to({ gapA: 1 }, { dur: .6 }), LP.fadeIn(gapL, { from: 'up' }));
  s.wait(.6);

  /* ---- 3.2  the Euler index and its numerator */
  s.title('The Euler index');
  const def = LP.tex(String.raw`\cd{d_\varphi(\cn{n})} = \dfrac{\cn{n}-1}{\pt{g1}{\gcd(\cn{n}-1,\ph(\cn{n}))}},\qquad \cphi{j_\varphi(\cn{n})} = \dfrac{\ph(\cn{n})}{\pt{g2}{\gcd(\cn{n}-1,\ph(\cn{n}))}}`, { x: 960, y: 330, size: 60 });
  const fr = LP.tex(String.raw`\dfrac{\ph(\cn{n})}{\cn{n}-1} = \dfrac{\cphi{j}}{\cd{d}}`, { x: 960, y: 590, size: 88 });
  const sn1 = LP.text('prime:  <phi>j</phi> = <d>d</d> = 1', { x: 620, y: 800, size: 40, color: C.dim }), sn2 = LP.text('composite:  1 \u2264 <phi>j</phi> < <d>d</d>', { x: 1300, y: 800, size: 40, color: C.dim });
  s.say('So the fraction, phi over n minus one, is one for primes and less than one for composites. {@red}Reduce it to lowest terms, j over d. {@den}The denominator d is the Euler index, d phi of n. {@num}The numerator is j phi of n.');
  s.play(LP.fadeOut(r13, r15, gapL, { dur: .5 }));
  s.play(LP.write(fr, { dur: 1.2 }));
  s.play(LP.fadeIn(sn1, sn2, { lag: .4 }));
  s.at('red', -.2);
  s.play(LP.write(def, { dur: 1.8 }));
  const h1 = LP.highlight(def.part('g1'), { color: C.phi }), h2 = LP.highlight(def.part('g2'), { color: C.phi });
  s.play(LP.fadeIn(h1, h2, { dur: .5 }), { at: 'den', offset: -.5 });
  s.play(LP.indicate(def.part([0, 6]), { color: C.d, scale: 1.12 }));
  s.play(LP.indicate(fr.part([0, 1]), { color: null, scale: 1 }), { at: 'num' });

  /* ---- 3.3  the address machine */
  const order = [15, 561, 9, 65, 1729, 99, 341];
  const all = L6.gridMembers(); const extra = { 99: { d: 49, j: 30, n: 99 }, 341: { d: 17, j: 15, n: 341 } };
  const feat = order.map(n => all.find(m => m.n === n) || extra[n]); const rest = all.filter(m => !order.includes(m.n));
  const grid = L6.grid({ x: 420, y: 200, D: 24, cs: 32, members: feat.concat(rest), star: 0 });
  const mach = { x: 1530, y: 520 };
  const panel = L6.panel({ x: mach.x, y: mach.y, w: 600, h: 640, color: C.phi });
  const mTitle = LP.text('the address machine', { x: mach.x, y: mach.y - 280, size: 34, color: C.dim });
  const inN = LP.text('<n>n = 15</n>', { x: mach.x, y: mach.y - 210, size: 52, weight: 700 });
  const lab = ['<phi>\u03c6(n)</phi>', 'n \u2212 1', 'gcd'].map((t, i) => LP.text(t, { x: mach.x - 140, y: mach.y - 110 + i * 70, size: 38, anchor: 'r' }));
  const val = ['8', '14', '2'].map((t, i) => LP.text(t, { x: mach.x - 100, y: mach.y - 110 + i * 70, size: 40, anchor: 'l', weight: 600, color: i === 0 ? C.phi : C.text }));
  const fracM = L6.frac({ x: mach.x, y: mach.y + 190, num: '4', den: '7', size: 64 });
  const addr = LP.text('row <d>7</d>, column <phi>4</phi>', { x: mach.x, y: mach.y + 290, size: 38 });
  s.title('An address for every odd composite');
  s.say('Watch fifteen. {@phi}Phi is eight, n minus one is fourteen, the common factor is two, {@fr}so the fraction is four sevenths. {@go}Fifteen goes to row seven, column four. {@c}And five hundred sixty-one, the first Carmichael number, lands in the very same square.');
  s.play(LP.fadeOut(def, fr, sn1, sn2, h1, h2, { dur: .5 }));
  s.play(LP.create(grid, { dur: 1.4 }), LP.create(panel, { dur: .8 }), LP.fadeIn(mTitle, inN, ...lab, { lag: .1 }));
  s.play(LP.fadeIn(val, { lag: .5, from: 'left' }), { at: 'phi', offset: -.2 });
  s.play(LP.create(fracM, { dur: .6 }), LP.fadeIn(addr), { at: 'fr' });
  const flyDot = (n, i, label) => { const [x, y] = grid.memberPt(i); const dt = LP.dot({ x: mach.x, y: mach.y + 190, r: 10, color: C.n, halo: 1, label, labelSize: 30, labelDir: 'left' }); return [dt, x, y]; };
  const [d15, x15, y15] = flyDot(15, 0, '15');
  s.play(LP.growIn(d15, { dur: .3 }), { at: 'go', offset: -.4 });
  s.play(L6.fly(d15, x15, y15, { dur: 1.2, bend: .3 }));
  s.play(grid.to({ shown: 1 }, { dur: .2 }), LP.indicate(d15, { color: C.n, scale: 1.6 }));
  s.at('c', -.3);
  s.play(LP.retext(inN, '<n>n = 561</n>'), LP.retext(val[0], '320'), LP.retext(val[1], '560'), LP.retext(val[2], '80'), LP.fadeOut(addr, { dur: .3 }));
  s.play(LP.to(fracM, { opacity: 1 }, { dur: .1 }), LP.indicate(fracM, { color: null, scale: 1.12 }));
  const [d561, x561, y561] = flyDot(561, 1, '561');
  d561.set({ labelDir: 'right' });
  s.play(LP.growIn(d561, { dur: .3 }));
  s.play(L6.fly(d561, x561, y561, { dur: 1.2, bend: .3 }));
  const cellH = LP.surround(grid.cellBox(7, 4), { pad: 6, color: C.n, r: 6 });
  s.play(grid.to({ shown: 2 }, { dur: .2 }), LP.create(cellH, { dur: .4 }));
  s.play(LP.indicate(cellH, { color: C.n, scale: 1.4 }));

  /* ---- 3.4  why the address is unique */
  const pr = LP.text('all primes', { x: 0, y: 0, size: 30, color: C.n, anchor: 'r' });
  { const [sx, sy] = grid.cellPt(1, 1); pr.set({ x: sx - 30, y: sy }); }
  const above = LP.text('<dim>above the diagonal:\n\u03c6(n) is never bigger than n \u2212 1</dim>', { x: 1500, y: 280, size: 34, align: 'center' });
  const pT = LP.text('rows <d>\u03a6(d)</d> and columns <phi>\u03a8(j)</phi>:\ntwo partitions of the odd composites', { x: 1500, y: 600, size: 38, align: 'center' });
  const pB = L6.badgeL('PROVED', 'paper D, Definition 1.1', 1240, 720);
  s.say('Why is the address unique? {@red}Because a reduced fraction is unique. {@below}And because j is smaller than d, every composite falls strictly below the diagonal. {@rows}So the rows partition the odd composites, {@cols}and so do the columns. {@one}Every odd composite has one row and one column.');
  s.play(LP.fadeOut(panel, mTitle, inN, ...lab, ...val, fracM, d15, d561, cellH, { dur: .6 }));
  s.play(grid.to({ diagLine: 1 }, { dur: 1.2 }), { at: 'below', offset: -.3 });
  s.play(grid.to({ above: 1, star: 1 }, { dur: .8 }), LP.fadeIn(above, pr, { lag: .3 }));
  s.at('rows', -.3);
  s.play(grid.to({ hiRow: 2, hiRowA: 1 }, { dur: .3 }));
  s.play(grid.to({ hiRow: 24 }, { dur: 2.2, ease: 'linear' }), LP.fadeIn(pT, { dur: .8 }));
  s.play(grid.to({ hiRowA: 0, hiCol: 1, hiColA: 1 }, { dur: .3 }), { at: 'cols', offset: -.2 });
  s.play(grid.to({ hiCol: 23 }, { dur: 2, ease: 'linear' }), LP.fadeIn(pB, { from: 'left' }));
  s.play(grid.to({ hiColA: 0 }, { dur: .4 }));

  /* ---- 3.5  classes: one equation per square */
  const eq = LP.tex(String.raw`\cd{d}\,\ph(\cn{n}) = \cphi{j}\,(\cn{n}-1),\quad \gcd(\cd{d},\cphi{j}) = 1`, { x: 1500, y: 300, size: 50, fixed: true });
  const eq4 = LP.tex(String.raw`\cd{4}\,\ph(\cn{n}) = \cphi{3}\,(\cn{n}-1)`, { x: 1500, y: 300, size: 58, fixed: true });
  const cls = LP.text('class <phi>3</phi>/<d>4</d>', { size: 15, color: C.text, weight: 700 });
  { const b = grid.cellBox(4, 3); cls.set({ x: b.cx + 48, y: b.cy - 16 }); }
  s.say('Rows by d, columns by j, and in each square the class j over d: {@eq}all the composites solving d times phi of n equals j times n minus one. {@many}Many squares, one equation each.');
  s.play(LP.fadeOut(above, pT, pB, pr, { dur: .5 }), grid.to({ above: .4 }, { dur: .5 }));
  s.play(LP.write(eq), { at: 'eq', offset: -.6 });
  s.play(LP.fadeOut(s.titleMob, { dur: .3 }));
  s.zoomTo(LP.unionBox([grid.cellBox(2, 1), grid.cellBox(7, 5)]), { pad: 1.2, max: 3.2, dur: 1.4 });
  s.play(grid.to({ shown: 4 }, { dur: .8 }), LP.fadeIn(cls, { dur: .5 }));
  s.play(LP.morph(eq, eq4, { dur: 1.1 }), { at: 'many', offset: -.3 });
  s.play(LP.fadeOut(cls, { dur: .3 }));
  s.resetCamera({ dur: 1.2 });
  s.title('An address for every odd composite');

  /* ---- 3.6  pause and predict */
  const q1 = LP.tex(String.raw`\cn{1729} = 7 \cdot 13 \cdot 19`, { x: 1500, y: 430, size: 60 });
  const q2 = LP.tex(String.raw`\ph(\cn{1729}) = 6 \cdot 12 \cdot 18 = \cphi{1296}`, { x: 1500, y: 540, size: 54 });
  const qm = LP.text('?', { x: 900, y: 420, size: 160, weight: 700, color: C.d });
  s.say('Here is a puzzle. {@n}{s:1729|Seventeen twenty-nine} is seven times thirteen times nineteen. {@p}Its phi is six times twelve times eighteen.');
  s.play(LP.fadeOut(eq4, { dur: .4 }), LP.write(q1), { at: 'n', offset: -.3 });
  s.play(LP.write(q2), { at: 'p', offset: -.2 });
  s.play(LP.fadeIn(qm, { scale: .3, dur: .7 }), LP.wiggle(qm, { amp: .12, dur: 1.2 }).delay(.7));
  s.predict({ id: 'P1', question: '<n>1729</n> = 7 \u00b7 13 \u00b7 19 and <phi>\u03c6(1729)</phi> = 6 \u00b7 12 \u00b7 18 = <phi>1296</phi>.\nWhere on the grid does <n>1729</n> land?', choices: ['(<d>d</d>, <phi>j</phi>) = (4, 3)', '(5, 4)', '(7, 4)', '(48, 36)'], answer: 0, think: 4,
    feedback: ['Yes: 1296/1728 = 3/4, the cell of 9 and 65.', 'Not quite: 91 lives there. Reduce 1296/1728.', 'That is the cell of 15 and 561. Reduce 1296/1728.', '48 is its lambda index, not its phi index. Reduce 1296/1728.'],
    say: 'Pause and predict: where on the grid does it land? Take a moment before I fill it in.' });

  /* ---- 3.7  1729 and the quarter of non-units */
  const f1729 = LP.tex(String.raw`\dfrac{\cphi{1296}}{1728} = \dfrac{\cphi{3}}{\cd{4}}`, { x: 1500, y: 270, size: 68 });
  const t432 = LP.text('\u00f7 432', { x: 1500, y: 175, size: 34, color: C.dim });
  s.say('{s:1296|Twelve ninety-six} over {s:1728|seventeen twenty-eight} is three quarters. {@join}{s:1729|Seventeen twenty-nine} joins sixty-five and nine in row four, column three. {@love}Here is a lovely way to see it: {@q}exactly one quarter of the numbers below each of them share a factor with it.');
  s.play(LP.fadeOut(q1, q2, qm, { dur: .4 }), LP.write(f1729), LP.fadeIn(t432, { from: 'down' }).delay(.6));
  const [x1729, y1729] = grid.memberPt(4); const dt1729 = LP.dot({ x: 1500, y: 360, r: 10, color: C.n, halo: 1, label: '1729', labelSize: 30, labelDir: 'right' });
  s.play(LP.growIn(dt1729, { dur: .3 }), { at: 'join', offset: -.5 });
  s.play(L6.fly(dt1729, x1729, y1729, { dur: 1.3, bend: .25 }));
  s.play(grid.to({ shown: 5 }, { dur: .2 }));
  const lbl = [[9, 6, 2], [65, 48, 16], [1729, 1296, 432]];
  const BW = 520, BX = 1200;
  const bars = lbl.map(([n, u, nu], i) => LP.custom((ctx, p) => { const A = ctx.globalAlpha, w = BW * p._draw; g.rrect(ctx, 0, -26, Math.max(1, w * .75), 52, 8); ctx.fillStyle = U.rgba(C.phi, .85); ctx.fill(); if (w > BW * .75) { g.rrect(ctx, BW * .75 + 4, -26, w - BW * .75 - 4, 52, 8); ctx.fillStyle = U.rgba(C.bad, .85); ctx.fill(); } ctx.globalAlpha = A * U.clamp(p._draw * 2 - 1); g.text(ctx, L6.fmt(u), BW * .375, 0, { size: 30, color: C.bg0, weight: 700 }); g.text(ctx, L6.fmt(nu), BW * .875 + 2, 0, { size: 30, color: C.bg0, weight: 700 }); g.text(ctx, `<n>${n}</n>`, -16, 0, { size: 34, anchor: 'r', weight: 700 }); ctx.globalAlpha = A; }, { x: BX + 110, y: 440 + i * 92, w: BW, h: 56 }));
  bars.forEach(b => { b.localBox = () => ({ l: -110, t: -28, r: BW, b: 28 }); });
  const qline = LP.line([BX + 110 + BW * .75 + 2, 395], [BX + 110 + BW * .75 + 2, 650], { color: C.text, width: 2.5, dash: [8, 6] });
  const qbr = LP.brace([BX + 110 + BW * .75 + 4, 400, BX + 110 + BW, 400], { side: 'above', label: '<bad>\u00bc</bad>', labelSize: 40, color: C.bad });
  const legend = LP.text('<phi>units</phi>   <bad>share a factor with n</bad>', { x: 1530, y: 690, size: 30 });
  const lem = LP.tex(String.raw`\cn{n} \in \Phi(\cd{d},\cd{d}-1) \iff \big(\cn{n}-1-\ph(\cn{n})\big) \mid (\cn{n}-1)`, { x: 1510, y: 760, size: 34 });
  const lemB = L6.badgeL('PROVED', 'paper D, Lemma 2.6', 1250, 850);
  s.play(LP.fadeOut(f1729, t432, { dur: .5 }), { at: 'love', offset: -.3 });
  s.play(LP.create(bars, { lag: .35, dur: .9 }));
  s.play(LP.create(qline, { dur: .6 }), LP.create(qbr, { dur: .6 }), LP.fadeIn(legend), { at: 'q' });
  s.play(LP.write(lem), grid.to({ diag: 1 }, { dur: 1 }));
  s.play(LP.fadeIn(lemB, { from: 'left' }), LP.indicate(dt1729, { color: C.n, scale: 1.5 }));
  s.wait(1.2);

  /* ---- 3.8  activity A1: the address machine */
  s.say('Try it yourself. {@type}Type any odd composite number into the address machine, and watch where it lands. {@t99}Try ninety-nine, {@t341}try three hundred forty-one, try your own year of birth if it is odd and composite.');
  s.play(LP.fadeOut(...bars, qline, qbr, legend, lem, lemB, dt1729, { dur: .5 }), grid.to({ diag: 0, above: 0, diagLine: .5 }, { dur: .5 }));
  s.play(LP.create(panel, { dur: .6 }), LP.fadeIn(mTitle, ...lab, { lag: .05 }));
  inN.set({ str: '<n>n = 99</n>' }); val[0].set({ str: '60' }); val[1].set({ str: '98' }); val[2].set({ str: '2' }); fracM.set({ num: '30', den: '49' }); addr.set({ str: 'row <d>49</d>, column <phi>30</phi>' });
  s.play(LP.fadeIn(inN, ...val, { lag: .15 }), { at: 'type' });
  s.play(LP.create(fracM, { dur: .5 }), LP.fadeIn(addr));
  /* 99 sits in row 49: the grid extends */
  s.play(grid.to({ D: 50, cs: 15.4 }, { dur: 1.6 }), { at: 't99', offset: -.4 });
  const [x99, y99] = grid.memberPt(5); const d99 = LP.dot({ x: mach.x, y: mach.y + 190, r: 9, color: C.n, halo: 1, label: '99', labelSize: 30, labelDir: 'right' });
  s.play(LP.growIn(d99, { dur: .3 }));
  s.play(L6.fly(d99, x99, y99, { dur: 1.1 }));
  s.play(grid.to({ shown: 6 }, { dur: .2 }));
  s.play(LP.retext(inN, '<n>n = 341</n>'), LP.retext(val[0], '300'), LP.retext(val[1], '340'), LP.retext(val[2], '20'), LP.retext(addr, 'row <d>17</d>, column <phi>15</phi>'), LP.to(fracM, { num: '15', den: '17' }, { dur: .6 }), { at: 't341', offset: -.4 });
  const [x341, y341] = grid.memberPt(6); const d341 = LP.dot({ x: mach.x, y: mach.y + 190, r: 9, color: C.n, halo: 1, label: '341', labelSize: 30, labelDir: 'right' });
  s.play(LP.growIn(d341, { dur: .3 }));
  s.play(L6.fly(d341, x341, y341, { dur: 1.1 }), grid.to({ shown: 7 }, { dur: .2 }).delay(1));

  s.activity({ id: 'A1', title: 'Address machine',
    prompt: 'Type an odd number <n>n</n> (up to 10\u00b9\u2075). Find three different numbers in the same cell.',
    controls: [{ type: 'number', id: 'n', label: 'odd <n>n</n>', min: 3, max: 999999999999999, value: 99 }],
    demoSize: [1000, 560], demoHeight: 470,
    demo: (d, v) => {
      L6.overlayExtras('live&n=' + v.n, 'open n in the Explorer');
      const n = Math.round(v.n); const bad = n < 9 || n % 2 === 0;
      let A = null; if (!bad) A = L6.address(n);
      const dd = A ? (A.prime ? 1 : A.d) : 24; const Dv = Math.min(400, Math.max(24, dd + 2)); const cs = 470 / Dv;
      const gr = L6.grid({ x: 90, y: 60, D: Dv, cs, members: A && !A.prime && dd <= 400 ? [{ d: dd, j: A.j, n }] : [], star: 1, labSize: 22, diagLine: .5 });
      d.add(gr);
      const P = L6.panel({ x: 790, y: 280, w: 380, h: 500, color: C.phi }); d.add(P);
      if (bad) { d.add(LP.text('<bad>choose an odd number \u2265 9</bad>', { x: 790, y: 280, size: 30 })); return; }
      const L = [`<n>n = ${L6.fmt(n)}</n>`, A.prime ? '<n>prime</n>' : `= ${L6.facStr(A.fac)}`, `<phi>\u03c6(n) = ${L6.fmt(A.phi)}</phi>`, `n \u2212 1 = ${L6.fmt(A.nm1)}`, `gcd = ${L6.fmt(A.g)}`];
      L.forEach((t, i) => d.add(LP.text(t, { x: 790, y: 72 + i * 50, size: i ? 32 : 38, weight: i ? 400 : 700, maxWidth: 370, align: 'center' })));
      const fm = L6.frac({ x: 790, y: 385, num: A.prime ? '1' : L6.fmt(A.j), den: A.prime ? '1' : L6.fmt(A.d), size: 40 }); d.add(fm);
      d.add(LP.text(A.prime ? 'primes: <d>d</d> = <phi>j</phi> = 1' : `(<d>d</d>, <phi>j</phi>) = (<d>${L6.fmt(A.d)}</d>, <phi>${L6.fmt(A.j)}</phi>)`, { x: 790, y: 480, size: 32 }));
      const tgt = A.prime ? gr.cellPt(1, 1) : dd <= 400 ? gr.memberPt(0) : [90 + 200, 60 + 470];
      const dot = LP.dot({ x: 790, y: 380, r: 8, color: C.n, halo: 1 }); d.add(dot);
      d.play(L6.fly(dot, tgt[0], tgt[1], { dur: 1 }));
      if (!A.prime && dd > 400) d.play(LP.fadeIn(LP.text(`row ${L6.fmt(dd)} is far below this picture`, { x: 300, y: 545, size: 24, color: C.d })));
      else if (!A.prime) d.play(gr.to({ shown: 1 }, { dur: .2 }));
    },
    readout: v => { const n = Math.round(v.n); if (n < 9 || n % 2 === 0) return '<dim>odd numbers from 9 on</dim>'; const A = L6.address(n); if (A.prime) return `<n>${L6.fmt(n)}</n> is prime: it sits at the star, <d>d</d> = <phi>j</phi> = 1.`; return `<d>d\u03c6 = ${L6.fmt(A.d)}</d>,  <phi>j = ${L6.fmt(A.j)}</phi>,  and in the \u03bb-spectrum <lam>d\u03bb = ${L6.fmt(A.dl)}</lam>`; },
    reveal: 'Hint: try the squares of primes. Where is <n>p\u00b2</n>? (Answer: at (<d>p + 1</d>, <phi>p</phi>): 9, 25, 49 at (4, 3), (6, 5), (8, 7).) Second hint: try 15 and 561, or 9, 65 and 1729.',
    hold: 2 });
});
