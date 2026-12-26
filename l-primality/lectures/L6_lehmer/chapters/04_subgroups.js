/* Chapter 4: elements versus subgroups.  The units mod 65 as a 4 x 12 CRT torus, element orders, the subgroup of
   order 16, d_phi | d_lambda, Theorem A with examples, the proof with three bars, activity A2. */
LP.chapter('04_subgroups', { title: 'Elements versus subgroups', subtitle: 'why two indices differ' }, s => {
  const { C, util: U, g } = LP; const L6 = LP.L6;
  s.card({ hold: .4 });

  /* ---- 4.1  two indices of 65 */
  s.title('Two indices of 65');
  const n65 = LP.text('65', { x: 960, y: 260, size: 110, weight: 700, color: C.n });
  const scale = LP.custom((ctx, p) => { const u = p._draw, A = ctx.globalAlpha; ctx.globalAlpha = A * U.clamp(u * 2); const a = p.tilt; g.line(ctx, 0, -20, 0, 210, { color: C.dim, width: 8 }); ctx.beginPath(); ctx.moveTo(-70, 230); ctx.lineTo(70, 230); ctx.lineTo(0, 190); ctx.closePath(); ctx.fillStyle = C.dim; ctx.fill(); const L = 330, cx = Math.cos(a) * L, cy = Math.sin(a) * L; g.line(ctx, -cx, -20 - cy, cx, -20 + cy, { color: C.text, width: 7 }); g.dot(ctx, 0, -20, 12, C.text);
    const pan = (x, y, txt, col) => { g.line(ctx, x, y, x - 80, y + 120, { color: C.dim, width: 2.5 }); g.line(ctx, x, y, x + 80, y + 120, { color: C.dim, width: 2.5 }); g.rrect(ctx, x - 130, y + 120, 260, 22, 10); ctx.fillStyle = C.dim; ctx.fill(); g.text(ctx, txt, x, y + 80, { size: 50, color: col, weight: 700 }); };
    pan(-cx, -20 - cy, '<d>d\u03c6 = 4</d>', C.d); pan(cx, -20 + cy, '<lam>d\u03bb = 16</lam>', C.lam); ctx.globalAlpha = A; }, { x: 960, y: 560, w: 900, h: 520, tilt: 0 });
  s.say('Sixty-five sits in row four of the new grid. {@lam}But in the lambda spectrum its index is sixteen. {@two}Two different numbers, both called an index. {@what}What is the difference? It is the difference between elements and subgroups.');
  s.play(LP.fadeIn(n65, { scale: .5 }), LP.create(scale, { dur: 1 }));
  s.play(scale.to({ tilt: .22 }, { dur: 1.4, ease: 'outBack' }), { at: 'lam', offset: -.2 });
  s.play(LP.indicate(n65, { color: C.n, scale: 1.12 }), { at: 'two' });
  s.play(scale.to({ tilt: .16 }, { dur: .5 }), { at: 'what' });
  s.play(scale.to({ tilt: .22 }, { dur: .6, ease: 'outBack' }));

  /* ---- 4.2  the units of 65 as a 4 x 12 torus */
  const UG = L6.unitGroup(65); const cw = 108, rh = 60;
  const units = []; for (let a = 1; a < 65; a++) if (a % 5 && a % 13) units.push(a);
  const flatP = a => { const [c, r] = UG.coords(a); return [(c - 1.5) * cw, (r - 5.5) * rh]; };
  const torP = a => { const [c, r] = UG.coords(a); const th = 2 * Math.PI * r / 12, ph = 2 * Math.PI * c / 4, R = 290, rr = 105; const rad = R + rr * Math.cos(ph); return [rad * Math.sin(th) * .42 + rr * Math.sin(ph) * .9, -rad * Math.cos(th), Math.sin(th)]; };
  const ORD = [1, 2, 3, 4, 6, 12]; const ordCol = q => U.mix('#6b7a9c', C.lam, ORD.indexOf(q) / 5);
  const pow2 = []; { let x = 1; for (let k = 0; k <= 12; k++) { pow2.push(x); x = x * 2 % 65; } }
  const sub = units.filter(a => UG.inSub(a));
  const blk = a => { const [c, r] = UG.coords(a); return [760 + c * 86, -200 + (r / 3) * 86]; };
  const tor = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, u = p._draw, T = LP.ease.smooth(U.clamp(p.torus));
    const pts = units.map((a, i) => { const f = flatP(a), q = torP(a); return { a, i, x: U.lerp(f[0], q[0], T), y: U.lerp(f[1], q[1], T), z: q[2] * T, o: UG.ord(a) }; });
    pts.sort((P, Q) => P.z - Q.z);
    ctx.globalAlpha = A * (1 - T) * U.clamp(u * 2 - .5) * p.axA;
    [1, 2, 4, 3].forEach((v, c) => g.text(ctx, String(v), (c - 1.5) * cw, -6 * rh - 26, { size: 30, color: C.n }));
    for (let r = 0; r < 12; r++) g.text(ctx, String(NT.modpow(2, r, 13)), -2 * cw - 30, (r - 5.5) * rh, { size: 28, color: C.n, anchor: 'r' });
    g.text(ctx, 'a mod 5', 0, -6 * rh - 70, { size: 30, color: C.dim }); g.text(ctx, 'a mod 13', -2 * cw - 30, -6 * rh - 26, { size: 28, color: C.dim, anchor: 'r' });
    const pidx = new Map(); pow2.forEach((a, k) => { if (!pidx.has(a)) pidx.set(a, k); });
    for (const P of pts) { const v = U.clamp(u * 1.6 - P.i / units.length * .6); if (v <= 0) continue; let fill = '#2a3a5c';
      if (p.ordA > .01) fill = U.mix(fill, ordCol(P.o), p.ordA);
      if (p.pathA > .01 && pidx.has(P.a) && pidx.get(P.a) <= p.pathU) fill = U.mix(fill, C.lam, p.pathA);
      if (p.subA > .01) fill = UG.inSub(P.a) ? U.mix(fill, C.phi, p.subA) : U.mix(fill, '#151d31', p.subA * .7);
      const sc = 1 + .18 * P.z; const r = 26 * sc * (v < 1 ? LP.ease.outBack(v) : 1); ctx.globalAlpha = A * Math.min(1, v * 2) * (1 - .35 * T * (1 - P.z) / 2);
      g.dot(ctx, P.x, P.y, r, fill); if (p.labA * (1 - T) > .02) { ctx.globalAlpha *= p.labA * (1 - T); g.text(ctx, String(P.a), P.x, P.y + 1, { size: 28, weight: 600, color: LP.lum(fill) > .55 ? C.bg0 : C.text }); }
      if (p.showOrd > .01 && UG.inSub(P.a)) { ctx.globalAlpha = A * p.showOrd; g.text(ctx, String(P.o), P.x + 34, P.y - 20, { size: 28, color: C.n, weight: 700 }); } }
    if (p.pathA > .01) { ctx.globalAlpha = A * p.pathA; ctx.strokeStyle = C.lam; ctx.lineWidth = 4; const N = Math.floor(p.pathU); for (let k = 0; k < Math.min(12, Math.ceil(p.pathU)); k++) { const [x0, y0] = flatP(pow2[k]), [x1, y1] = flatP(pow2[k + 1]); if (Math.abs(x1 - x0) > cw * 1.5 || Math.abs(y1 - y0) > rh * 1.5) continue; const f = k < N ? 1 : p.pathU - N; g.line(ctx, x0, y0, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, { color: C.lam, width: 4 }); } }
    if (p.fly > .01) { const F = LP.ease.smooth(U.clamp(p.fly)); for (const a of sub) { const f = flatP(a), b = blk(a); const x = U.lerp(f[0], b[0], F), y = U.lerp(f[1], b[1], F); ctx.globalAlpha = A * U.clamp(p.fly * 3); g.dot(ctx, x, y, 30, C.phi); g.text(ctx, String(a), x, y + 1, { size: 28, weight: 700, color: C.bg0 }); if (F > .95) { ctx.globalAlpha = A * U.clamp((F - .95) * 20); g.text(ctx, String(UG.ord(a)), x + 36, y - 24, { size: 28, color: C.n, weight: 700 }); } }
      if (F > .9) { ctx.globalAlpha = A * U.clamp((F - .9) * 10); g.rrect(ctx, 760 - 52, -200 - 52, 3 * 86 + 104, 3 * 86 + 104, 16); ctx.strokeStyle = C.phi; ctx.lineWidth = 4; ctx.stroke(); } }
    ctx.globalAlpha = A;
  }, { x: 480, y: 575, w: 600, h: 780, torus: 0, ordA: 0, pathU: 0, pathA: 0, subA: 0, labA: 1, showOrd: 0, fly: 0, axA: 1 });
  tor.localBox = p => ({ l: -2 * cw - 90, t: -6 * rh - 90, r: 2 * cw + 50, b: 6 * rh + 10 });
  const crt = LP.text('<n>a</n> \u2194 (<n>a</n> mod 5, <n>a</n> mod 13)', { x: 1380, y: 300, size: 40 });
  const cyc = LP.tex(String.raw`(\mathbb{Z}/65)^\times \;\cong\; C_4 \times C_{12}`, { x: 1380, y: 400, size: 60 });
  const legend = LP.custom((ctx, p) => { ctx.globalAlpha *= U.clamp(p._draw * 2); g.text(ctx, 'order of the element', 0, -50, { size: 32, color: C.dim }); ORD.forEach((q, i) => { const x = (i - 2.5) * 86; g.dot(ctx, x, 10, 22, ordCol(q)); g.text(ctx, String(q), x, 10, { size: 28, color: C.bg0, weight: 700 }); }); }, { x: 1380, y: 560, w: 560, h: 130 });
  s.title('The 48 units modulo 65');
  s.say('Here are the forty-eight units modulo sixty-five, {@crt}arranged by the Chinese remainder theorem: {@cols}four columns for the residue modulo five, {@rows}twelve rows for the residue modulo thirteen. {@tor}The group is a four by twelve torus.');
  s.play(LP.fadeOut(n65, scale, { dur: .5 }));
  s.play(LP.create(tor, { dur: 2 }), LP.fadeIn(crt, { from: 'right' }).delay(1.2));
  s.play(LP.write(cyc), { at: 'rows' });
  s.play(tor.to({ torus: 1 }, { dur: 1.6 }), { at: 'tor', offset: -.3 });
  s.play(tor.to({ torus: 0 }, { dur: 1.4 }));
  s.play(tor.to({ ordA: 1 }, { dur: .8 }), LP.create(legend, { dur: .6 }));
  s.wait(1);

  /* ---- 4.3  element orders */
  const ordC = LP.counter({ x: 1100, y: 250, value: 0, size: 64, color: C.lam, prefix: 'order ' });
  const hist = LP.barChart({ x: 1430, y: 560, w: 640, h: 300, size: 30, data: [1, 2, 3, 4, 6, 12, 16].map((q, i) => ({ label: q === 16 ? '16?' : String(q), value: [1, 3, 2, 12, 6, 24, 0][i], color: q === 16 ? C.bad : ordCol(q) })) });
  const htl = LP.text('how many units have each order', { x: 1430, y: 340, size: 32, color: C.dim });
  const no16 = LP.text('<bad>none of\norder 16</bad>', { x: 1745, y: 590, size: 30, align: 'center' });
  const f43a = LP.tex(String.raw`\text{largest element order} = \lam(\cn{65}) = \clam{12}`, { x: 1400, y: 820, size: 46 });
  const f43b = LP.tex(String.raw`\gcd(64, \clam{12}) = 4, \qquad \cd{d_\lambda} = 64/4 = \cd{16}`, { x: 1400, y: 900, size: 46 });
  s.say('An element of order k is a unit whose powers return to one after k steps. {@two}Here the largest order is twelve. {@no}No element has order sixteen. {@best}Sixty-four over sixteen is four, the best an element can do. {@why}That is why d lambda of sixty-five is sixteen.');
  s.play(LP.fadeOut(crt, cyc, legend, { dur: .5 }), tor.to({ ordA: .35 }, { dur: .5 }));
  s.play(LP.fadeIn(ordC), tor.to({ pathA: 1 }, { dur: .3 }));
  s.play(tor.to({ pathU: 12 }, { dur: 4.2, ease: 'linear' }), LP.count(ordC, 12, { dur: 4.2, ease: 'linear' }), { at: 'two', offset: -1.8 });
  s.play(LP.fadeIn(htl), LP.create(hist, { dur: 1.2 }), { at: 'no', offset: -.6 });
  s.play(LP.fadeIn(no16, { from: 'up' }), LP.indicate(no16, { color: C.bad }));
  s.play(LP.write(f43a), { at: 'best', offset: -.4 });
  s.play(LP.write(f43b), { at: 'why', offset: -.4 });

  /* ---- 4.4  a subgroup of order 16 */
  const subT = LP.text('a subgroup of order <phi>16</phi> = 64/4', { x: 1500, y: 260, size: 42 });
  const subT2 = LP.text('it is $C_4 \\times C_4$, not cyclic:\nevery element has order 1, 2 or 4', { x: 1500, y: 880, size: 34, color: C.dim, align: 'center' });
  s.title('A subgroup, but no element');
  s.say('Now ask for a subgroup of order sixteen instead. {@div}Sixteen divides forty-eight, so one exists: {@these}these sixteen units, a four by four block. {@ord}Every one of them has order at most four. {@sub}A subgroup, but no element.');
  s.play(LP.fadeOut(ordC, hist, htl, no16, f43a, f43b, { dur: .5 }), tor.to({ pathA: 0, ordA: 0 }, { dur: .5 }));
  s.play(tor.to({ subA: 1 }, { dur: .8 }), { at: 'these', offset: -.4 });
  s.play(tor.to({ fly: 1 }, { dur: 1.8 }), LP.fadeIn(subT, { from: 'down' }).delay(1));
  s.play(LP.fadeIn(subT2), tor.to({ showOrd: 0 }, { dur: .1 }), { at: 'ord', offset: -.2 });
  s.play(LP.indicate(subT, { color: C.phi, scale: 1.08 }), { at: 'sub' });

  /* ---- 4.5  the distinction */
  s.title('Elements and subgroups');
  const cardL = LP.text('<lam><b>d\u03bb(n)</b></lam>\nthe least <d>d</d> for which\nsome <b>element</b> has order\n(n \u2212 1)/<d>d</d>', { x: 560, y: 380, size: 40, align: 'center', bg: U.rgba(C.panel, .95), bgStroke: U.rgba(C.lam, .8), pad: 34, lineHeight: 1.45 });
  const cardR = LP.text('<phi><b>d\u03c6(n)</b></phi>\nthe least <d>d</d> for which\nsome <b>subgroup</b> has order\n(n \u2212 1)/<d>d</d>', { x: 1360, y: 380, size: 40, align: 'center', bg: U.rgba(C.panel, .95), bgStroke: U.rgba(C.phi, .8), pad: 34, lineHeight: 1.45 });
  const chain = LP.tex(String.raw`\cd{d_\varphi(\cn{n})} \mid \clam{d_\lambda(\cn{n})} \mid \text{every base index of } \cn{n}`, { x: 960, y: 680, size: 60 });
  const lemB = L6.badgeL('PROVED', 'paper D, Lemma 2.1', 700, 780);
  const why = LP.text('<dim>a finite abelian group has subgroups of every order dividing \u03c6,\nbut elements only of orders dividing \u03bb</dim>', { x: 960, y: 880, size: 32, align: 'center' });
  s.say('That is the whole distinction. {@el}d lambda is the least d for which some element has order n minus one over d. {@sg}d phi is the least d for which some subgroup has that order. {@ea}Subgroups are easier to find than elements, {@div}so d phi divides d lambda.');
  s.play(LP.fadeOut(tor, subT, subT2, { dur: .6 }));
  s.play(LP.fadeIn(cardL, { from: 'left' }), { at: 'el', offset: -.3 });
  s.play(LP.fadeIn(cardR, { from: 'right' }), { at: 'sg', offset: -.3 });
  s.play(LP.write(chain), { at: 'div', offset: -1 });
  s.play(LP.fadeIn(lemB, { from: 'left' }), LP.fadeIn(why).delay(.4));

  /* ---- 4.6  Theorem A */
  s.title('The exact relation');
  const thA = LP.tex(String.raw`\cd{d_\varphi(\cn{n})} = \dfrac{\clam{d_\lambda(\cn{n})}}{\gcd\!\big(\clam{d_\lambda(\cn{n})},\,H\big)}, \qquad H = \dfrac{\ph(\cn{n})}{\lam(\cn{n})}`, { x: 960, y: 290, size: 62 });
  const thB = L6.badgeL('PROVED', 'paper D, Theorem 1.1 (Theorem A)', 600, 420);
  const tab = LP.table({ rows: [['n', 'd\u03bb', 'H = \u03c6/\u03bb', 'gcd(d\u03bb, H)', 'd\u03c6'], ['65', '16', '48/12 = 4', '4', '4'], ['1729', '48', '1296/36 = 36', '12', '4'], ['561', '7', '320/80 = 4', '1', '7']], x: 960, y: 680, colW: [180, 150, 330, 300, 150], rowH: 70, size: 38, colColors: [C.n, C.lam, C.text, C.text, C.d] });
  s.say('The exact relation is a single formula. {@H}Let H be phi over lambda. {@then}Then d phi equals d lambda divided by the greatest common divisor of d lambda and H. {@ex}For sixty-five, H is four, and sixteen over four is four.');
  s.play(LP.fadeOut(cardL, cardR, chain, lemB, why, { dur: .5 }));
  s.play(LP.write(thA, { dur: 1.8 }));
  s.play(LP.fadeIn(thB, { from: 'left' }));
  s.play(tab.reveal({ lag: .15 }), { at: 'ex', offset: -.6 });
  s.play(tab.highlightRow(1, C.n));
  s.play(LP.indicate(tab.cell(2, 4), { color: C.d }), LP.indicate(tab.cell(3, 4), { color: C.d }).delay(.4));

  /* ---- 4.7  the proof in three bars (n = 1729: L = 36, d_lambda = 48, kappa = 1, H = 36) */
  s.title('The proof in three bars: n = 1729');
  const BW = 24, X0 = 330;
  const bars = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, rows = [['n \u2212 1', 48, C.text, 0], ['\u03bb', 1, C.lam, 130], ['\u03c6', 36, C.phi, 260]];
    rows.forEach(([lab, k, col, y], ri) => { const v = U.clamp(p._draw * 1.5 - ri * .25); if (v <= 0) return; ctx.globalAlpha = A * U.clamp(v * 2); g.text(ctx, lab, -24, y, { size: 40, color: col, anchor: 'r', weight: 600 });
      for (let i = 0; i < k; i++) { if (i / k > v) break; const grp = Math.floor(i / 12); const gc = p.grp > .01 && ri !== 1 ? U.mix(U.rgba(col, .25), grp % 2 ? U.rgba(C.d, .55) : U.rgba(C.n, .55), p.grp) : U.rgba(col, .25); g.rrect(ctx, i * BW + 1, y - 26, BW - 2, 52, 5); ctx.fillStyle = gc; ctx.fill(); ctx.strokeStyle = C.L; ctx.lineWidth = 2; ctx.stroke(); }
      ctx.globalAlpha = A * U.clamp(v * 2 - 1); g.text(ctx, ri === 0 ? `<d>d\u03bb</d> \u00b7 <L>L</L> = 48 \u00b7 36` : ri === 1 ? `<lam>\u03ba</lam> \u00b7 <L>L</L> = 1 \u00b7 36` : `H \u00b7 <lam>\u03ba</lam> \u00b7 <L>L</L> = 36 \u00b7 36`, k * BW + 24, y, { size: 34, anchor: 'l' }); });
    if (p.grp > .01) { ctx.globalAlpha = A * p.grp; for (let q = 0; q < 4; q++) g.text(ctx, '12 <L>L</L>', (q * 12 + 6) * BW, -60, { size: 30, color: C.d }); for (let q = 0; q < 3; q++) g.text(ctx, '12 <L>L</L>', (q * 12 + 6) * BW, 320, { size: 30, color: C.d }); }
    ctx.globalAlpha = A;
  }, { x: X0, y: 420, w: 1500, h: 400, grp: 0 });
  bars.localBox = () => ({ l: -90, t: -90, r: 48 * BW + 330, b: 340 });
  const gL = LP.tex(String.raw`g = \gcd(\clam{d_\lambda}\cL{L},\; H\clam{\kappa}\cL{L}) = \cL{L}\,\gcd(\clam{d_\lambda}, H\clam{\kappa}) = \cL{L}\,\gcd(\clam{d_\lambda}, H)`, { x: 960, y: 230, size: 46 });
  const kap = LP.text('because  gcd(<lam>d\u03bb</lam>, <lam>\u03ba</lam>) = 1', { x: 1500, y: 300, size: 30, color: C.dim });
  const res = LP.tex(String.raw`\cd{d_\varphi} = \dfrac{\cn{n}-1}{g} = \dfrac{48\,\cL{L}}{12\,\cL{L}} = \cd{4}`, { x: 960, y: 880, size: 56 });
  s.say('The proof is three bars. {@cut}Cut n minus one into d lambda pieces of length L. {@lk}Lambda is kappa pieces, phi is H times kappa pieces. {@com}Their common part is L times the greatest common divisor of d lambda and H, {@since}since d lambda shares no factor with kappa.');
  s.play(LP.fadeOut(thA, thB, tab, { dur: .5 }));
  s.play(LP.create(bars, { dur: 3.2 }));
  s.play(LP.write(gL, { dur: 1.6 }), { at: 'com', offset: -.4 });
  s.play(bars.to({ grp: 1 }, { dur: 1 }));
  s.play(LP.fadeIn(kap, { from: 'up' }), { at: 'since', offset: -.2 });
  s.play(LP.write(res));

  /* ---- 4.8  activity A2 */
  s.title('Elements or subgroups?');
  const UG91 = L6.unitGroup(91), UG561 = L6.unitGroup(561);
  const m91 = L6.unitsMob(UG91, { x: 520, y: 560, W: 560, H: 680, labA: 1 });
  const m561 = L6.unitsMob(UG561, { x: 1380, y: 560, W: 820, H: 560, labA: 0 });
  const t91 = LP.text('<n>91</n> = 7 \u00b7 13:  $C_6 \\times C_{12}$\n<lam>d\u03bb = 15</lam>,  <d>d\u03c6 = 5</d>', { x: 520, y: 170, size: 34, align: 'center' });
  const t561 = LP.text('<n>561</n> = 3 \u00b7 11 \u00b7 17:  $C_2 \\times C_{10} \\times C_{16}$\n<lam>d\u03bb = 7</lam> = <d>d\u03c6 = 7</d>', { x: 1380, y: 170, size: 34, align: 'center' });
  s.say('Explore the units yourself. {@pick}Pick a modulus, choose an element to trace its powers, {@sw}and switch on the largest subgroup whose order divides n minus one. {@see}See when the two indices agree, and when they come apart.');
  s.play(LP.fadeOut(bars, gL, kap, res, { dur: .5 }));
  s.play(LP.create(m91, { dur: 1.2 }), LP.fadeIn(t91));
  s.play(m91.to({ pathOf: 3, pathA: 1 }, { dur: .1 }), m91.to({ pathU: 6 }, { dur: 1.6, ease: 'linear' }));
  s.play(m91.to({ subA: 1, pathA: 0 }, { dur: .8 }), { at: 'sw', offset: .4 });
  s.play(LP.create(m561, { dur: 1.2 }), LP.fadeIn(t561), { at: 'see', offset: -.4 });
  s.play(m561.to({ subA: 1 }, { dur: .8 }));
  const ex = [21, 65, 91, 105, 561, 1105, 1729];
  s.activity({ id: 'A2', title: 'Elements or subgroups',
    prompt: 'Find an <n>n</n> where <d>d\u03c6</d> = <lam>d\u03bb</lam>, and one where they differ.',
    controls: [{ type: 'buttons', id: 'pick', label: '<n>n</n>', options: ex, value: 65 }, { type: 'number', id: 'own', label: 'or type <n>n</n> (\u2264 10\u2075, 0 = use the list)', min: 0, max: 100000, value: 0 },
      { type: 'number', id: 'a', label: 'element <n>a</n>', min: 1, max: 100000, value: 2 }, { type: 'buttons', id: 'show', label: 'show', options: ['powers of a', 'best element', 'best subgroup'], value: 'powers of a' }],
    demoSize: [1000, 560], demoHeight: 430,
    demo: (d, v) => {
      L6.overlayExtras(null);
      const n = v.own >= 9 ? Math.round(v.own) : v.pick; const msg = t => d.add(LP.text(t, { x: 500, y: 280, size: 30, color: C.bad, maxWidth: 800, align: 'center' }));
      if (n % 2 === 0 || n < 9) return msg('choose an odd composite number from 9 on');
      if (NT.isPrime(n)) return msg(`${n} is prime: one cyclic group, both indices are 1`);
      const G = L6.unitGroup(n); if (!G.ok) return msg('this picture needs at most three prime factors');
      const mob = L6.unitsMob(G, { x: 330, y: 290, W: 620, H: 520, labA: 1 }); d.add(mob); const txt = [];
      const a = Math.round(v.a); const ok = L6.gcd(a % n, n) === 1 && a % n !== 0;
      const sh = v.show; const info = [];
      const anims = [LP.pause(0)]; if (sh === 'powers of a') { if (ok) { const o = G.ord(a % n); anims.push(mob.to({ pathOf: a % n, pathA: 1 }, { dur: .1 }), mob.to({ pathU: o }, { dur: Math.min(3, .25 * o + .5), ease: 'linear' })); info.push(`order of <n>${a % n}</n>: <lam>${o}</lam>`); } else info.push(`<bad>${a} is not a unit mod ${n}</bad>`); }
      if (sh === 'best element') { anims.push(mob.to({ pathOf: G.bestL, pathA: 1, pathCol: C.lam }, { dur: .1 }), mob.to({ pathU: G.Ls }, { dur: Math.min(3, .25 * G.Ls + .5), ease: 'linear' })); info.push(`element <n>${G.bestL}</n> of order <lam>${G.Ls}</lam>`, `= (n \u2212 1)/<lam>d\u03bb</lam>`); }
      if (sh === 'best subgroup') { anims.push(mob.to({ subA: 1 }, { dur: .8 })); info.push(`subgroup of order <phi>${G.G}</phi>`, `= (n \u2212 1)/<d>d\u03c6</d>`); }
      const lines = [`<n>n = ${n}</n> = ${L6.facStr(NT.factorString(n, '*'))}`, `\u03c6 = ${G.phi},  \u03bb = ${G.lam}`, `<lam>d\u03bb = ${G.dl}</lam>,  <d>d\u03c6 = ${G.dp}</d>`, `H = ${G.H},  gcd(d\u03bb, H) = ${L6.gcd(G.dl, G.H)}`].concat(info);
      lines.forEach((t, i) => txt.push(LP.text(t, { x: 820, y: 70 + i * 56, size: 30, maxWidth: 340, align: 'center' })));
      txt.forEach(m => d.add(m)); d.play(...anims);
    },
    readout: v => { const n = v.own >= 9 ? Math.round(v.own) : v.pick; if (n % 2 === 0 || n < 9 || NT.isPrime(n)) return ''; const A = NT.anatomy(n); return A.dPhi === A.dLambda ? `<good>equal:</good> gcd(<lam>d\u03bb</lam>, H) = 1, so <d>d\u03c6</d> = <lam>d\u03bb</lam> = ${A.dPhi}` : `<bad>different:</bad> gcd(<lam>${A.dLambda}</lam>, ${A.H}) = ${L6.gcd(A.dLambda, A.H)} > 1, so <d>d\u03c6 = ${A.dPhi}</d> < <lam>d\u03bb = ${A.dLambda}</lam>`; },
    reveal: 'Below 50 000, 13 601 of the 19 867 odd composites have <d>d\u03c6</d> = <lam>d\u03bb</lam> (561 and 1105 among them); 21, 65, 91, 105 and 1729 are examples where they differ.',
    hold: 2 });
});
