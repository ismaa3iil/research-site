/* Chapter 8: half a loop. Midy's nines from the halfway seat (x^2 = 1, so x = -1 for a prime), the digit pairs
   from the threads, composites (91 passes, 21 fails: an extra square root of 1), cuts into q pieces and Phi_q(10^h). */
LP.chapter('08_midy', { title: "Half a loop: Midy's nines", subtitle: 'cut the repeating block and add the pieces' }, s => {
  const { C, util: U, L1, g } = LP; const clamp = U.clamp, FX = L1.FX;
  const shelf = L1.shelf(5, { pinA: 1 }); s.add(shelf);
  s.card({ hold: .3 });
  const scissors = (x, y0, y1) => LP.custom((ctx, q) => { const A = ctx.globalAlpha, y = U.lerp(y0, y1, q.u) - q.y; ctx.globalAlpha = A * clamp(q._draw * 3); ctx.setLineDash([8, 7]); g.line(ctx, 0, y0 - q.y, 0, y, { color: C.dim, width: 2 }); ctx.setLineDash([]); ctx.strokeStyle = C.text; ctx.lineWidth = 3; [[-1], [1]].forEach(([sg]) => { ctx.beginPath(); ctx.arc(sg * 14, y - 30, 10, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sg * 10, y - 22); ctx.lineTo(-sg * 6, y + 18); ctx.stroke(); }); ctx.globalAlpha = A; }, { x, y: (y0 + y1) / 2, w: 60, h: Math.abs(y1 - y0) + 80, u: 0 });
  const midy = (str, x, y, o = {}) => { const st = LP.digitStrip(str, { x, y, cell: o.cell || 64, size: o.size || 50 }); return st; };
  const cutAdd = (st, q, o = {}) => LP.seq(st.split(q, { dur: .5, gap: o.gap || 36 }), st.stack(q, { dur: .6, lag: .12 }), st.sum({ per: o.per || .3 }));

  /* ---------------------------------------------------------------- 8.1  cut in half and add: nines */
  const a1 = midy('142857', 480, 300), a2 = midy('076923', 1440, 300), a3 = midy('0588235294117647', 960, 640, { cell: 54, size: 42 });
  const sc1 = scissors(480, 220, 380), sc2 = scissors(1440, 220, 380), sc3 = scissors(960, 570, 710);
  const l1 = LP.tex(String.raw`\frac{1}{\cn{7}}`, { x: 220, y: 300, size: 56 }), l2 = LP.tex(String.raw`\frac{1}{\cn{13}}`, { x: 1180, y: 300, size: 56 }), l3 = LP.tex(String.raw`\frac{1}{\cn{17}}`, { x: 400, y: 640, size: 56 });
  s.say("One more gear, and it is the prettiest. {@c}Cut the block of one over seven in half. {s:142, 857|One four two, and eight five seven}. {@a}Add them: nine nine nine. {@t}One over thirteen: {s:076|zero seven six}, and {s:923|nine two three}. Again nine nine nine. {@s}One over seventeen: eight nines. {@w}Why?");
  s.play(LP.create(a1, { dur: .8 }), LP.fadeIn(l1));
  s.at('c'); s.play(LP.create(sc1, { dur: .2 }), LP.to(sc1, { u: 1 }, { dur: .7 }));
  s.play(LP.fadeOut(sc1, { dur: .3 }), a1.split(2, { dur: .5, gap: 40 }), a1.stack(2, { dur: .7, lag: .12 }).delay(.4));
  s.at('a'); s.play(a1.sum({ per: .32 }));
  s.at('t'); s.play(LP.create(a2, { dur: .6 }), LP.fadeIn(l2), LP.create(sc2, { dur: .2 }).delay(.5), LP.to(sc2, { u: 1 }, { dur: .6 }).delay(.6));
  s.play(LP.fadeOut(sc2, { dur: .2 }), cutAdd(a2, 2));
  s.at('s'); s.play(LP.create(a3, { dur: .7 }), LP.fadeIn(l3), LP.create(sc3, { dur: .2 }).delay(.3), LP.to(sc3, { u: 1 }, { dur: .4 }).delay(.35));
  s.play(LP.fadeOut(sc3, { dur: .2 }), cutAdd(a3, 2, { per: .08 }));
  s.at('w'); s.play(LP.indicate([a1.sumRow, a2.sumRow, a3.sumRow], { color: C.L, scale: 1.08 }));

  /* ---------------------------------------------------------------- 8.2  the halfway seat is minus one */
  const d7 = L1.dial({ n: 7, R: 300 });
  const half = d7.path([1, 3, 2, 6], { color: C.L });
  const [m6x, m6y] = d7.pt(6, 300 + 16 + 82);
  const m1 = LP.text('\u22121', { x: m6x - 20, y: m6y + 36, size: 40, color: C.L, weight: 700 });
  const h1 = LP.tex(String.raw`x = \cb{10}^{\cL{L}/2}`, { x: FX, y: 250, size: 58 });
  const h2 = LP.tex(String.raw`x^{2} = \cb{10}^{\cL{L}} \equiv 1`, { x: FX, y: 350, size: 58 });
  const h3 = LP.tex(String.raw`\cn{p} \mid (x-1)(x+1)`, { x: FX, y: 450, size: 58 });
  const h4 = LP.tex(String.raw`x \equiv 1`, { x: FX - 220, y: 580, size: 60 }), h4n = LP.text('home before <L>L</L>', { x: FX - 220, y: 660, size: 34, color: C.bad });
  const h5 = LP.tex(String.raw`x \equiv -1`, { x: FX + 200, y: 580, size: 60, color: C.L });
  const h4x = LP.cross(h4);
  s.say('Look at the hand halfway round. {@s}On the dial of seven, after three ticks, it stands at six: minus one. {@t}Two halves make a full loop, so the halfway seat x has x squared equal to one. {@m}Modulo a prime, x is then one or minus one. {@o}One would be too early. {@n}So, minus one.');
  s.play(LP.fadeOut(a1, a2, a3, l1, l2, l3, { dur: .6 }), LP.create(d7, { dur: 1 }).delay(.3));
  s.play(d7.showHand(1, { dur: .3 }), d7.light([1], C.L));
  s.at('s', -.6); s.play(LP.seq(d7.tick(half, 0, { light: C.L, dur: .55 }), d7.tick(half, 1, { light: C.L, dur: .55 }), d7.tick(half, 2, { light: C.L, dur: .55 }))); s.play(LP.fadeIn(m1, { scale: 1.5 }), d7.pulseSeat(6));
  s.at('t'); s.play(LP.write(h1)); s.play(LP.write(h2));
  s.at('m'); s.play(LP.write(h3)); s.play(LP.write(h4), LP.write(h5).delay(.3));
  s.at('o'); s.play(LP.create(h4x), LP.fadeIn(h4n));
  s.at('n'); s.play(LP.indicate(h5, { color: C.L, scale: 1.2 }));

  /* ---------------------------------------------------------------- 8.3  the mirror; the threads add to ten turns */
  const axis = LP.line([520, 160], [520, 840], { color: C.dim, width: 2, dash: [10, 8] });
  const pairs = [[1, 6], [3, 4], [2, 5]].map(([a, b]) => LP.line(d7.pt(a), d7.pt(b), { color: U.rgba(C.text, .7), width: 2.5 }));
  const U10 = 10, BX = 1060;
  const bars = LP.custom((ctx, q) => {
    const A = ctx.globalAlpha; ctx.globalAlpha = A * clamp(q._draw * 2);
    const bar = (x0, y, len, loose, col) => { for (let i = 0; i < len; i++) { const isL = i >= len - loose; g.panel(ctx, x0 + i * U10 - 960, y - 12 - 540, U10 - 1, 24, { r: 2, fill: isL ? C.d : col }); } for (let t = 7; t <= len; t += 7) g.line(ctx, x0 + t * U10 - 960, y - 22 - 540, x0 + t * U10 - 960, y + 22 - 540, { color: C.n, width: 3 }); };
    const yb = U.lerp(400, 300, q.join), xb = U.lerp(BX, BX + 30 * U10, q.join);
    bar(BX, 300, 30, 2, '#9fd8ee'); bar(xb, yb, 40, 5, '#7fc4dd');
    g.tex(ctx, String.raw`\cb{10}\cdot 3 = 30 = 4\cdot\cn{7}+2`, BX - 960, 250 - 540, 36, { anchor: 'l' }); if (q.join < .5) g.tex(ctx, String.raw`\cb{10}\cdot 4 = 40 = 5\cdot\cn{7}+5`, BX - 960, 450 - 540, 36, { anchor: 'l', alpha: 1 - q.join * 2 });
    if (q.join > .5) { ctx.globalAlpha = A * clamp(q.join * 2 - 1); g.text(ctx, '70 = 10 full turns', BX + 350 - 960, 360 - 540, { size: 34, color: C.n }); }
    if (q.lo > 0) { ctx.globalAlpha = A * q.lo; for (let i = 0; i < 7; i++) g.panel(ctx, BX + 200 + i * U10 * 2 - 960, 470 - 12 - 540, U10 * 2 - 2, 24, { r: 2, fill: C.d }); g.text(ctx, '2 + 5 = 7: one turn', BX + 450 - 960, 470 - 540, { size: 34, color: C.d, anchor: 'l' }); }
    ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1920, h: 1080, join: 0, lo: 0 });
  const m1f = LP.tex(String.raw`\cb{10}r + \cb{10}(\cn{n}-r) = \cb{10}\,\cn{n}`, { x: FX, y: 570, size: 44 });
  const m2f = LP.tex(String.raw`r' + (\cn{n}-r') = \cn{n}`, { x: FX, y: 640, size: 44 });
  const m3f = LP.tex(String.raw`a(r) + a(\cn{n}-r) = 9`, { x: FX, y: 720, size: 50 });
  const t7 = L1.tape({ str: '142857', x: 1240, y: 840, cell: 60, ch: 74, size: 48, k: 6 });
  s.say('So half a loop multiplies by minus one: it sends seat r to its mirror, n minus r. {@c}Compare the threads. {@t}Ten r and ten times n minus r make ten full turns together. {@l}Their loose ends make one turn. {@s}So the two digits add up to nine.');
  s.play(LP.fadeOut(h1, h2, h3, h4, h4n, h5, h4x, m1, half, { dur: .5 }), d7.hideHand(), LP.create(axis, { dur: .6 }));
  s.play(LP.create(pairs, { lag: .25, dur: .5 }));
  s.at('c'); s.play(LP.create(bars, { dur: .8 }));
  s.at('t'); s.play(LP.to(bars, { join: 1 }, { dur: 1.4 }), LP.write(m1f).delay(.6));
  s.at('l'); s.play(LP.to(bars, { lo: 1 }, { dur: .6 }), LP.write(m2f).delay(.3));
  s.at('s'); s.play(LP.write(m3f), LP.fadeIn(t7).delay(.3));
  s.play(LP.stagger(.35, [[0, 3], [1, 4], [2, 5]].map(([a, b], i) => LP.to(t7, { dc: U.range(6).map(j => j === a || j === b ? L1.T[i * 2] : (t7.props.dc ? t7.props.dc[j] : null)) }, { dur: .3 }))));

  /* ---------------------------------------------------------------- 8.4  Midy's theorem */
  const thm = LP.tex(String.raw`\cn{p} \text{ prime},\ \cL{L} = 2h:\qquad \cL{A_0} + \cL{A_1} = \cb{10}^{h} - 1`, { x: 960, y: 230, size: 60 });
  const thmB = LP.surround(thm, { pad: 22, color: C.L });
  const tname = LP.text("Midy's theorem", { x: 960, y: 330, size: 40, weight: 600 });
  const b11 = midy('09', 360, 560), b73 = midy('01369863', 960, 560, { cell: 58, size: 46 }), b101 = midy('0099', 1560, 560);
  const lb = [[360, '11'], [960, '73'], [1560, '101']].map(([x, n]) => LP.tex(String.raw`\frac{1}{\cn{${n}}}`, { x, y: 440, size: 50 }));
  s.say("Nine, nine, nine. {@m}This is Midy's theorem: if a prime has an even period, the two halves of its repeating block add up to a row of nines. {@f}We found it by looking at a hand that has gone halfway.");
  s.play(LP.fadeOut(d7, axis, pairs, bars, m1f, m2f, m3f, t7, { dur: .6 }));
  s.at('m', -.8); s.play(LP.write(thm, { dur: 1.3 }), LP.create(thmB).delay(1), LP.fadeIn(tname).delay(1.2));
  s.badge('PROVED', "Midy's theorem");
  s.at('f', -1); s.play(LP.create([b11, b73, b101], { dur: .6 }), LP.fadeIn(lb));
  s.play(cutAdd(b11, 2, { per: .25 }), cutAdd(b73, 2, { per: .2 }), cutAdd(b101, 2, { per: .25 }));

  /* ---------------------------------------------------------------- 8.5  composites: 91 passes; and 21? */
  const c91 = midy('010989', 480, 330), c21 = midy('047619', 1440, 330);
  const l91 = LP.tex(String.raw`\frac{1}{\cbad{91}}`, { x: 220, y: 330, size: 56 }), l21 = LP.tex(String.raw`\frac{1}{\cbad{21}}`, { x: 1180, y: 330, size: 56 });
  const tick91 = LP.text('\u2713', { x: 480 + 170, y: 520, size: 64, color: C.L, weight: 700 });
  const qm = LP.text('?', { x: 1440 + 10, y: 540, size: 80, color: C.n, weight: 700 });
  const hint = L1.dial({ n: 21, R: 130, x: 1440, y: 790, labels: false, numSize: 44 });
  s.say('And composites? {@n}One over ninety-one: {s:010|zero one zero}, and {s:989|nine eight nine}. Three nines. It works. {@y}Now you. One over twenty-one is {s:047, 619|zero four seven, six one nine}, repeating. {@p}Pause, and predict the sum of the halves before you add them.');
  s.play(LP.fadeOut(thm, thmB, tname, b11, b73, b101, lb, { dur: .6 }));
  s.at('n'); s.play(LP.create(c91, { dur: .5 }), LP.fadeIn(l91)); s.play(cutAdd(c91, 2)); s.play(LP.fadeIn(tick91, { scale: 1.5 }));
  s.at('y'); s.play(LP.create(c21, { dur: .5 }), LP.fadeIn(l21)); s.play(c21.split(2, { dur: .5, gap: 36 }), c21.stack(2, { dur: .6, lag: .12 }).delay(.4));
  s.at('p'); s.play(LP.fadeIn(qm), LP.create(hint, { dur: .8 }));
  s.predict({ question: 'One over <n>21</n> repeats <m>047619</m>. Predict: <m>047 + 619</m> = ?', choices: ['<m>999</m>', '<m>666</m>', '<m>1000</m>'], answer: 1, think: 5,
    feedback: ['That is what a prime would give. But 21 is not prime.', 'Yes: 666. The halves do not make nines.', 'Add the last digits: 7 + 9 = 16.'] });

  /* ---------------------------------------------------------------- 8.6  21 fails: an extra square root of one */
  const D21 = L1.dial({ n: 21, R: 300 });
  const p21 = D21.path([1, 10, 16, 13], { color: C.L });
  const D3 = L1.dial({ n: 3, R: 105, x: 1220, y: 300, lsize: 28, numSize: 44 }), D7b = L1.dial({ n: 7, R: 105, x: 1620, y: 300, lsize: 28, numSize: 44 });
  const sq = LP.tex(String.raw`13^{2} = 169 = 8\cdot\cn{21} + 1`, { x: FX, y: 540, size: 54 });
  const r21 = LP.tex(String.raw`x^{2}\equiv 1 \pmod{\cn{21}}:\quad x = 1,\ 8,\ 13,\ 20`, { x: FX, y: 650, size: 48, color: C.bad });
  const rule = LP.tex(String.raw`\text{halves give nines} \iff \cb{10}^{\cL{L}/2} \equiv -1 \pmod{\cn{n}}`, { x: FX, y: 790, size: 44 });
  const pin = L1.icon('pin', { x: shelf.slotPt(6)[0] + 6, y: shelf.slotPt(6)[1], size: 46, fixed: true, z: 45 });
  s.say('Six six six. {@h}The halfway seat is thirteen. {@s}Its square is one, yet it is neither one nor minus one. {@d}On the dial of three, the hand is at one; on the dial of seven, at minus one. Out of step. {@c}A composite has extra square roots of one, and through that crack we see that it is composite.');
  s.play(c21.sum({ per: .15, color: C.bad }), LP.fadeOut(qm, { dur: .3 }));
  s.play(LP.fadeOut(c91, c21, l91, l21, tick91, hint, { dur: .4 }), LP.create(D21, { dur: .7 }).delay(.2));
  s.at('h'); s.play(D21.showHand(1, { dur: .3 }), D21.light([1], C.L)); s.play(LP.seq(D21.tick(p21, 0, { light: C.L, dur: .4 }), D21.tick(p21, 1, { light: C.L, dur: .4 }), D21.tick(p21, 2, { light: C.bad, dur: .4 })), D21.pulseSeat(20, { dur: .6 }).delay(1.2));
  s.at('s'); s.play(LP.write(sq));
  s.at('d'); s.play(LP.create(D3, { dur: .6 }), LP.create(D7b, { dur: .6 }).delay(.2));
  s.play(D3.showHand(1, { dur: .3 }), D7b.showHand(6, { dur: .3 }), D3.light([1], C.L), D7b.light([6], C.L));
  s.at('c'); s.play(LP.growIn(pin, { dur: .01 }), LP.to(shelf, { pinA: 0 }, { dur: .2 }), LP.to(pin, { x: FX, y: 650, size: 110 }, { dur: 1 }));
  s.play(LP.fadeOut(pin, { dur: .3 }), LP.write(r21)); s.play(LP.write(rule, { dur: 1.2 }));
  s.badge('PROVED');

  /* ---------------------------------------------------------------- 8.7  more pieces */
  const s3 = midy('142857', 420, 380, { cell: 70, size: 56 });
  const g1 = LP.tex(String.raw`\cL{A} = A_0\,\cb{10}^{(q-1)h} + \cdots + A_{q-1} \;\equiv\; A_0 + \cdots + A_{q-1} \pmod{\cb{10}^{h}-1}`, { x: 1250, y: 300, size: 44 });
  const g2 = LP.tex(String.raw`\text{because } \cb{10}^{h} \equiv 1 \pmod{\cb{10}^{h}-1}`, { x: 1250, y: 395, size: 38, color: C.dim });
  const g3 = LP.tex(String.raw`\cL{A} = \frac{\cb{10}^{qh}-1}{\cn{n}} = \pt{f}{(\cb{10}^{h}-1)}\cdot\frac{1+\cb{10}^{h}+\cdots+\cb{10}^{(q-1)h}}{\cn{n}}`, { x: 1250, y: 560, size: 52 });
  s.say('You can cut into more pieces. {@o}One over seven in three: fourteen, twenty-eight, fifty-seven. Ninety-nine. {@g}In general, cut into q pieces of h digits. {@k}Adding the pieces keeps the remainder modulo h nines, just as adding digits keeps the remainder modulo nine.');
  s.play(LP.fadeOut(D21, D3, D7b, sq, r21, rule, { dur: .6 }), LP.create(s3, { dur: .5 }).delay(.4));
  s.at('o'); s.play(cutAdd(s3, 3, { per: .35 }));
  s.at('g'); s.play(LP.write(g1, { dur: 1.6 }));
  s.at('k'); s.play(LP.fadeIn(g2)); s.play(LP.write(g3, { dur: 1.4 })); s.play(LP.indicate(g3.part('f'), { color: C.L, scale: 1.15, glow: 24 }));

  /* ---------------------------------------------------------------- 8.8  the cyclotomic criterion; 77 */
  const k1 = LP.tex(String.raw`\cn{n} \mid 1+\cb{10}^{h}+\cdots+\cb{10}^{(q-1)h} = \Phi_{q}(\cb{10}^{h}) \qquad (q \text{ prime})`, { x: 960, y: 230, size: 56 });
  const k2 = LP.tex(String.raw`\cn{p}:\quad x=\cb{10}^{h}\not\equiv 1,\quad x^{q}\equiv 1,\quad \pt{a}{(x-1)}\,(1+x+\cdots+x^{q-1}) \equiv 0`, { x: 960, y: 350, size: 50 });
  const e2 = midy('012987', 560, 600), e3 = midy('012987', 1380, 600);
  const l77 = LP.tex(String.raw`\frac{1}{\cbad{77}} = 0.\overline{012987}`, { x: 960, y: 470, size: 50 });
  const no = LP.text('99 does not divide 117', { x: 1380, y: 880, size: 38, color: C.bad });
  s.say('So the pieces add up to a multiple of the nines exactly when n divides that long sum. {@q}For prime q, it is cyclotomic layer q, at ten to the h. {@a}A prime always passes. {@s}Seventy-seven passes with two pieces, {@f}and fails with three: one, twenty-nine, eighty-seven make one hundred seventeen.');
  s.play(LP.fadeOut(s3, g1, g2, g3, { dur: .6 }), LP.write(k1, { dur: 1.4 }).delay(.3));
  s.at('q'); s.play(LP.indicate(k1, { color: null, scale: 1.04 }));
  s.at('a'); s.play(LP.write(k2, { dur: 1.3 })); s.play(LP.create(LP.cross(k2.part('a'))));
  s.at('s'); s.play(LP.fadeIn(l77), LP.create(e2, { dur: .5 })); s.play(cutAdd(e2, 2, { per: .25 }));
  s.at('f'); s.play(LP.create(e3, { dur: .5 })); s.play(e3.split(3, { dur: .5, gap: 34 }), e3.stack(3, { dur: .6, lag: .12 }).delay(.4)); s.play(e3.sum({ per: .3, color: C.bad }), LP.fadeIn(no).delay(.6));
  s.badge('PROVED');
  s.play(L1.toShelf(shelf, 5, [960, 560]));

  s.activity({
    id: 'the-cutter', title: 'The cutter', demoHeight: 400,
    prompt: 'Choose <n>n</n> and a number of pieces <i>r</i>: the pieces of the block are added and compared with the row of nines. Can one failed cut prove that <n>n</n> is composite? Can passed cuts prove that <n>n</n> is prime?',
    controls: [{ type: 'buttons', id: 'n', label: '<n>n</n>', options: [7, 13, 17, 21, 73, 77, 91, 407], value: 77 }, { type: 'buttons', id: 'r', label: 'pieces', options: [2, 3, 4, 6, 8], value: 3 }],
    demo: (d, v) => {
      const e = L1.expand(v.n), A = e.per.join(''), L = A.length;
      d.add(LP.text(`1/<n>${v.n}</n> = 0.<L>${A}</L>\u2026   (period <L>${L}</L>)`, { x: 960, y: 90, size: 50, font: 'mono' }));
      if (L % v.r) { d.add(LP.text(`${v.r} does not divide the period ${L}: choose another number of pieces.`, { x: 960, y: 500, size: 46, color: C.dim })); return; }
      const st = LP.digitStrip(A, { x: 960, y: 420, cell: Math.min(80, 1500 / L), size: Math.min(60, 1100 / L) }); d.add(st);
      d.play(st.split(v.r, { dur: .5, gap: 30 })); d.play(st.stack(v.r, { dur: .6, lag: .1 })); d.play(st.sum({ per: .25, color: C.L }));
    },
    readout: v => { const e = L1.expand(v.n), A = e.per.join(''), L = A.length; if (L % v.r) return ''; const h = L / v.r; let S = 0n; for (let i = 0; i < v.r; i++) S += BigInt(A.slice(i * h, (i + 1) * h)); const N = 10n ** BigInt(h) - 1n; return `sum = ${S};  row of nines = ${N};  ` + (S % N === 0n ? `<L>sum = ${S / N} \u00d7 ${N}: passes</L>` : `<bad>not a multiple: fails</bad>`) + (v.r === L ? '  <dim>(r = L: this only says that 9 divides the digit sum)</dim>' : ''); },
    choices: ['yes / yes', 'yes / no', 'no / yes', 'no / no'], answer: 1,
    feedback: ['The second half is wrong: look at 91, which passes every cut.', 'Right. A prime passes every cut (the theorem), so one failure proves compositeness. But 91 = 7 \u00d7 13 passes every cut.', 'Backwards: a failure is a proof, a pass is not.', 'A failed cut does prove compositeness: primes always pass.'],
    reveal: 'Expected: 7, 13: 2, 3, 6 pass; 17: 2, 4, 8 pass; 73: 2, 4, 8 pass; 21: 2 fails (666); 77: 3 fails (117); 91: all pass; 407: 2 fails (459), 3 fails (81). In the Explorer: <m>explorer/index.html#decimal&n=77&b=10</m>',
    hold: 1.5,
  });
});
