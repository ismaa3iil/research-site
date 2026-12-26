/* Chapter 6: unrolling. The period modulo p^2: the tower of floors, one lap lifts by k = the repetend mod p,
   L(p^2) = p L(p) or L(p); stuck primes (Wieferich) 3, 487, 56598313 in base 10; lambda(p^k) = phi(p^k). */
LP.chapter('06_wieferich', { title: 'Unrolling: prime powers and Wieferich', subtitle: 'a tower of floors above every seat' }, s => {
  const { C, util: U, L1, g } = LP; const clamp = U.clamp, FX = L1.FX, TAU = Math.PI * 2;
  const shelf = L1.shelf(3, { pinA: 1 }); s.add(shelf);
  s.card({ hold: .3 });

  /* ---------------------------------------------------------------- 6.1  seven and seven are not coprime */
  const N7 = 7, CS7 = 74, G0 = [520 - 3.5 * CS7, 470 - 3.5 * CS7];
  const g49 = LP.custom((ctx, q) => {
    const A = ctx.globalAlpha, ox = G0[0] - 960, oy = G0[1] - 540; ctx.globalAlpha = A * clamp(q._draw * 1.5);
    for (let r = 0; r < N7; r++) for (let c = 0; c < N7; c++) { const on = r === c && r <= q.k; g.panel(ctx, ox + c * CS7 + 3, oy + r * CS7 + 3, CS7 - 6, CS7 - 6, { r: 8, fill: on ? U.rgba(C.n, .35) : U.rgba(C.panel2, .8), stroke: U.mix(U.rgba(C.dim, .5), C.bad, q.crack), width: 2 }); if (on) g.text(ctx, String(r), ox + c * CS7 + CS7 / 2, oy + r * CS7 + CS7 / 2, { size: 32, weight: 700 }); }
    if (q.k < 7 && q.k >= 0) { const x = Math.floor(q.k), u = LP.ease.inOut(q.k - x); g.dot(ctx, ox + (x + .5 + u) * CS7, oy + (x + .5 + u) * CS7, 13, C.n, 1.2); }
    if (q.crack > 0) { ctx.globalAlpha = A * q.crack; ctx.strokeStyle = C.bad; ctx.lineWidth = 4; ctx.beginPath(); const pts = [[0, 40], [90, 150], [60, 260], [170, 330], [150, 450], [260, 518]]; pts.forEach(([x, y], i) => i ? ctx.lineTo(ox + x, oy + y * q.crack) : ctx.moveTo(ox + x, oy + y)); ctx.stroke(); ctx.beginPath(); [[518, 60], [420, 170], [470, 280], [360, 380], [400, 518]].forEach(([x, y], i) => i ? ctx.lineTo(ox + x, oy + y * q.crack) : ctx.moveTo(ox + x, oy + y)); ctx.stroke(); }
    g.text(ctx, '<dim>row</dim> x mod <n>7</n>,  <dim>column</dim> x mod <n>7</n>', ox + 3.5 * CS7, oy + 7 * CS7 + 46, { size: 32 });
    ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1920, h: 1080, k: -1, crack: 0 });
  const e49 = L1.expand(49), dig49 = e49.per.join('');
  const head49 = LP.tex(String.raw`\frac{1}{\cn{49}} = 0.0204081632\ldots`, { x: 1400, y: 470, size: 64 });
  const curtain = LP.rect({ x: 1400 + 110, y: 470, w: 640, h: 150, r: 16, fill: '#1a2540', stroke: C.faint, width: 2, opacity: 0 });
  s.say('One kind of modulus is left: powers of a prime. {@g}The Chinese grid does not help, because seven and seven are not coprime. {@o}One over seven has period six. {@p}Pause and predict: what is the period of one over forty-nine? Six? Thirty-six? Forty-two? Forty-nine?');
  s.at('g'); s.play(LP.create(g49, { dur: .8 }), LP.to(g49, { k: 7 }, { dur: 3.6, ease: 'linear' }).delay(.5));
  s.play(LP.to(g49, { crack: 1 }, { dur: .8 }));
  s.at('o'); s.play(LP.write(head49, { dur: 1.2 }));
  s.at('p'); s.play(LP.indicate(head49, { color: C.n, scale: 1.05 }));
  s.predict({ question: 'One over seven has period <L>6</L>. What is the period of one over <n>49</n>?', choices: ['6', '36', '42', '49'], answer: 2, think: 6,
    feedback: ['It is longer: 1/49 does not repeat after 020408.', '36 = 6 \u00d7 6 is not even a divisor of \u03c6(49) = 42.', 'Yes: 42 = 7 \u00d7 6.', 'A period is at most n \u2212 1 = 48, and here it divides \u03c6(49) = 42.'] });

  /* ---------------------------------------------------------------- 6.2  forty-two digits */
  const DW = 58, DX0 = 960 - 10.5 * DW, R1 = 360, R2 = 460;
  const wall = LP.custom((ctx, q) => {
    const A = ctx.globalAlpha; ctx.globalAlpha = A * clamp(q._draw * 2);
    for (let i = 0; i < 42; i++) { const u = clamp(q.k - i); if (u <= 0) break; const r = i < 21 ? 0 : 1, c = i % 21; ctx.globalAlpha = A * u; g.text(ctx, dig49[i], DX0 + (c + .5) * DW - 960, (r ? R2 : R1) - 540, { size: 54, font: 'mono', weight: 600, color: C.L }); }
    for (let j = 0; j < 6; j++) { const u = clamp(q.fr - j); if (u <= 0) break; ctx.globalAlpha = A * u; const c = j < 5 ? C.base : C.d; g.panel(ctx, DX0 + 2 * j * DW - 960 + 3, R1 - 540 - 40, 2 * DW - 6, 80, { r: 10, fill: null, stroke: c, width: 3 }); g.text(ctx, j < 5 ? String(2 ** j).padStart(2, '0') : '64 + carry', DX0 + (2 * j + 1) * DW - 960, R1 - 540 - 70, { size: 30, color: c }); }
    ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1920, h: 1080, k: 0, fr: 0 });
  const br42 = LP.brace([DX0 + 6, R2 + 44, DX0 + 21 * DW - 6, R2 + 44], { label: '42 = 7 \u00d7 6', labelSize: 40, color: C.L });
  const m100 = LP.tex(String.raw`100 \equiv 2 \pmod{\cn{49}}`, { x: 960, y: 700, size: 60 });
  s.say('Forty-two. {@s}And look at how it starts: {d:02}, {d:04}, {d:08}, sixteen, thirty-two. {@m}The powers of two march past, because one hundred leaves the remainder two, modulo forty-nine. {@w}But why six times seven? For that, we unroll the dial.');
  s.play(LP.fadeOut(g49, { dur: .5 }), LP.to(head49, { y: 200 }, { dur: .8 }), LP.create(wall, { dur: .3 }).delay(.35), LP.to(wall, { k: 42 }, { dur: 1, ease: 'linear' }).delay(.4));
  s.at('s'); s.play(LP.to(wall, { fr: 6 }, { dur: 3.2, ease: 'linear' }));
  s.at('m'); s.play(LP.write(m100));
  s.at('w'); s.play(LP.create(br42));

  /* ---------------------------------------------------------------- 6.3  the tower of floors */
  const tw = L1.tower({ p: 7, F: 7, t: 0, ext: 0, flatR: 280, flatY: 500, y: 560, h: 760 });
  const path6 = L1.towerPath(10, 7, 6);
  const f1 = LP.tex(String.raw`\cb{10}^{6} = 1 + \cn{7}\cdot 142857`, { x: FX, y: 360, size: 56 });
  const f2 = LP.tex(String.raw`142857 = \cn{7}\cdot 20408 + 1`, { x: FX, y: 470, size: 56 });
  const f3 = LP.tex(String.raw`\cb{10}^{6} \equiv 1 + \cn{7} = 8 \pmod{\cn{49}}`, { x: FX, y: 600, size: 60 });
  const flr = LP.text('seat <n>1</n>, floor <L>1</L>', { x: FX, y: 720, size: 44 });
  s.say('A number modulo forty-nine is a seat modulo seven plus a floor, zero to six: a tower with seven floors. {@s}Start at seat one, ground floor. {@t}After six ticks, the hand is above seat one again. On which floor? {@c}Ten to the sixth, modulo forty-nine, is eight. {@f}Seat one, first floor.');
  s.play(LP.fadeOut(wall, br42, m100, head49, { dur: .6 }), LP.create(tw, { dur: 1 }));
  s.play(LP.to(tw, { t: 1 }, { dur: 1.4 }), LP.to(tw, { ext: 1 }, { dur: 1.4 }).delay(.6), LP.to(tw, { labs: 1 }, { dur: .6 }).delay(1.8));
  tw.set({ path: path6 });
  s.at('s'); s.play(LP.to(tw, { handA: 1 }, { dur: .4 }));
  s.at('t'); s.play(LP.to(tw, { pk: 6 }, { dur: 4, ease: 'linear' }));
  s.at('c'); s.play(LP.write(f1)); s.play(LP.write(f2)); s.play(LP.write(f3));
  s.at('f'); s.play(LP.fadeIn(flr), LP.to(tw, { hot: 1, hotA: 1 }, { dur: .6, ease: 'thereBack' }));

  /* ---------------------------------------------------------------- 6.4  seven laps: the tower closes */
  const lapC = LP.counter({ x: FX, y: 420, value: 1, size: 120, color: C.L, prefix: 'lap ' });
  const laps = LP.tex(String.raw`1 \to 8 \to 15 \to 22 \to 29 \to 36 \to 43 \to 1`, { x: FX, y: 590, size: 50 });
  const tot = LP.tex(String.raw`7 \times \cL{6} = \cL{42}`, { x: FX, y: 730, size: 72 });
  s.say('One lap lifts the hand by one floor. {@n}The next lap multiplies by eight once more: fifteen, twenty-two, twenty-nine, thirty-six, forty-three, {@s}and with the seventh lap, back to one. {@c}The tower closes. Seven laps of six ticks: forty-two.');
  s.play(LP.fadeOut(f1, f2, f3, flr, { dur: .5 }), LP.to(tw, { pathA: .15, handA: 0 }, { dur: .5 }), LP.to(tw, { strobe: 1 }, { dur: .3 }), LP.fadeIn(lapC));
  s.at('n'); s.play(LP.to(tw, { strobe: 6 }, { dur: 4, ease: t => Math.floor(t * 5) / 5 + LP.ease.smooth(clamp((t * 5 % 1) * 2)) / 5 }), LP.count(lapC, 6, { dur: 4, ease: 'linear' }), LP.write(laps, { dur: 3 }));
  s.at('s'); s.play(LP.to(tw, { ret: 1 }, { dur: 1 }), LP.count(lapC, 7, { dur: .3 }));
  s.at('c'); s.play(LP.write(tot));

  /* ---------------------------------------------------------------- 6.5  the general lift */
  const h1 = LP.tex(String.raw`\cb{10}^{\cL{L}} = 1 + k\,\cn{p}`, { x: 960, y: 220, size: 60 });
  const h2 = LP.tex(String.raw`(1+k\cn{p})^{j} = 1 + jk\cn{p} + \pt{ub}{\underbrace{\cdots}_{\text{multiples of } \cn{p}^2}}`, { x: 960, y: 330, size: 60 });
  const h3 = LP.tex(String.raw`\text{home} \iff \cn{p} \mid jk`, { x: 960, y: 460, size: 56 });
  const bl = LP.tex(String.raw`\cn{p}\nmid k:\quad \cL{L}(\cn{p}^2) = \cn{p}\,\cL{L}(\cn{p})`, { x: 520, y: 570, size: 50 });
  const brr = LP.tex(String.raw`\cn{p}\mid k:\quad \cL{L}(\cn{p}^2) = \cL{L}(\cn{p})`, { x: 1400, y: 570, size: 50 });
  const mt1 = L1.tower({ p: 7, F: 7, cx: 520, gy: 900, dy: 34, rx: 170, ry: 36, x: 520, y: 780, w: 420, h: 300, strobe: 0, labSeat: 1 });
  const mt2 = L1.tower({ p: 7, F: 7, cx: 1400, gy: 900, dy: 34, rx: 170, ry: 36, x: 1400, y: 780, w: 420, h: 300, path: U.range(43).map(i => [U.orbit(10, 7, 1, false)[i % 6], 0]), handA: 1, pathA: 0 });
  s.say('In general, one lap brings us to one plus k times p. {@j}After j laps, to one plus j k p, because the other terms contain p squared. {@h}Home means p divides j times k. {@t}Two cases. {@a}If p does not divide k, we need p laps. {@b}If it does, the hand never climbs.');
  s.play(LP.fadeOut(tw, lapC, laps, tot, { dur: .6 }), LP.write(h1).delay(.3));
  s.at('j'); s.play(LP.write(h2, { dur: 1.3 })); s.play(LP.to(h2.part('ub'), { opacity: .3 }, { dur: .6 }));
  s.at('h'); s.play(LP.write(h3));
  s.at('a'); s.play(LP.write(bl), LP.create(mt1, { dur: .6 }), LP.to(mt1, { strobe: 6 }, { dur: 2.4, ease: 'linear' }).delay(.6));
  s.at('b'); s.play(LP.write(brr), LP.create(mt2, { dur: .6 }), LP.to(mt2, { pk: 18 }, { dur: 4, ease: 'linear' }).delay(.4));
  s.badge('PROVED');

  /* ---------------------------------------------------------------- 6.6  k is the repetend: stuck primes */
  const boxF = LP.tex(String.raw`\cn{n}\cdot\pt{A}{\cL{A}} = \cb{10}^{\cL{L}} - 1`, { x: 560, y: 240, size: 64 });
  const boxR = LP.surround(boxF, { pad: 22, color: C.L });
  const kp = LP.tex(String.raw`\pt{A}{k}\,\cn{p} = \cb{10}^{\cL{L}} - 1`, { x: 560, y: 380, size: 64 });
  const st = LP.text('stuck  \u21d4  <n>p</n> divides its own block', { x: 560, y: 490, size: 44 });
  const t3 = LP.tex(String.raw`\frac{1}{\cn{3}} = 0.\overline{\cL{3}}, \qquad \cn{3} \mid \cL{3}`, { x: 560, y: 600, size: 58 });
  const t9 = LP.tex(String.raw`\frac{1}{\cn{9}} = 0.\overline{\cL{1}}`, { x: 560, y: 750, size: 58 });
  const t7 = LP.tex(String.raw`\cn{7} \nmid 142857`, { x: 560, y: 875, size: 48, color: C.dim });
  const tw3 = L1.tower({ p: 3, F: 3, cx: 1420, gy: 820, dy: 150, rx: 260, ry: 64, x: 1420, y: 600, w: 700, h: 640, labs: 1, labSeat: 1, path: [[1, 0], [1, 0]], handA: 1 });
  s.say('And k is an old friend: {@k}k times p is ten to the L, minus one, so k is the repeating block. {@s}The hand is stuck exactly when p divides its own block. {@o}One over three is zero point three, repeating. {@b}Its block, three, is divisible by three: stuck. {@n}So one over nine has period one, too.');
  s.play(LP.fadeOut(h1, h2, h3, bl, brr, mt1, mt2, { dur: .6 }), LP.write(boxF).delay(.3), LP.create(boxR).delay(.8));
  s.at('k'); s.play(LP.write(kp)); s.play(LP.indicate([boxF.part('A'), kp.part('A')], { color: C.L, scale: 1.3 }));
  s.at('s'); s.play(LP.fadeIn(st));
  s.at('o'); s.play(LP.write(t3), LP.create(tw3, { dur: 1 }));
  s.at('b'); s.play(LP.indicate(t3, { color: C.bad, scale: 1.06 }), LP.to(tw3, { pk: 1 }, { dur: .8 }), LP.to(tw3, { hot: 0, hotA: 1 }, { dur: .8, ease: 'thereBack' }));
  s.at('n'); s.play(LP.write(t9)); s.play(LP.fadeIn(t7));

  /* ---------------------------------------------------------------- 6.7  487 divides its own block */
  const e487 = L1.expand(487), D487 = e487.per; const rem = [0]; D487.forEach(d => rem.push((rem[rem.length - 1] * 10 + d) % 487));
  const WX = 130, WY = 190, CW = 21, RHt = 37;
  const wall487 = LP.custom((ctx, q) => {
    const A = ctx.globalAlpha; ctx.globalAlpha = A * clamp(q._draw * 1.2);
    for (let i = 0; i < 486; i++) { const r = Math.floor(i / 27), c = i % 27; const done = i < q.k; ctx.globalAlpha = A * U.stag(q._draw, i, 486, 60); g.text(ctx, String(D487[i]), WX + c * CW + CW / 2 - 960, WY + r * RHt - 540, { size: 30, font: 'mono', color: done ? C.L : C.dim }); }
    if (q.k > 0 && q.k < 486) { const r = Math.floor(q.k / 27); ctx.globalAlpha = A * .8; g.panel(ctx, WX - 8 - 960, WY + r * RHt - 20 - 540, 27 * CW + 16, 40, { r: 8, fill: U.rgba(C.n, .14), stroke: C.n, width: 2 }); }
    ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1920, h: 1080, k: 0 });
  const remC = LP.counter({ x: 1360, y: 330, size: 84, value: 0, color: C.n }); remC.bind({ value: t => rem[Math.min(486, Math.floor(wall487.at(t).k))] });
  const remL = LP.text('<dim>block mod</dim> <n>487</n>', { x: 1360, y: 240, size: 36 });
  const z = LP.tex(String.raw`\cn{487} \mid \cL{A} \;\Longrightarrow\; \cL{L}_{\cb{10}}(\cn{487}^2) = 486`, { x: 1360, y: 470, size: 50 });
  const inst = LP.tex(String.raw`\text{instead of } 486\cdot 487 = 236682`, { x: 1360, y: 560, size: 42, color: C.dim });
  const sbar = LP.custom((ctx, q) => { const A = ctx.globalAlpha; ctx.globalAlpha = A * clamp(q._draw * 2); g.tex(ctx, String.raw`1/\cn{487}^2`, -230, 0, 40, { anchor: 'r' }); g.panel(ctx, -200, -20, 110, 40, { r: 6, fill: C.L }); g.text(ctx, '486', -70, 0, { size: 34, color: C.L, anchor: 'l' }); if (q.tick > 0) g.text(ctx, '\u2713', 20, 0, { size: 56, color: C.L, weight: 700, alpha: q.tick }); ctx.globalAlpha = A; }, { x: 1440, y: 680, w: 560, h: 70, tick: 0 });
  const list = LP.text('stuck in base <base>10</base>:  <n>3</n>,  <n>487</n>,  <n>56 598 313</n>', { x: 1360, y: 800, size: 40 });
  s.say('The next stuck prime is four hundred eighty-seven. {@b}Its block has four hundred eighty-six digits, {@m}and that monster is a multiple of four hundred eighty-seven. {@s}Second mystery solved. {@t}A third: {s:56 598 313|fifty-six million, five hundred ninety-eight thousand, three hundred thirteen}. {@c}Our computer search below sixty million found just these three.');
  s.play(LP.fadeOut(boxF, boxR, kp, st, t3, t9, t7, tw3, { dur: .6 }));
  s.at('b'); s.play(LP.create(wall487, { dur: 2 }), LP.fadeIn(remL, remC));
  s.at('m'); s.play(LP.to(wall487, { k: 486 }, { dur: 3, ease: 'inOut' }));
  s.play(LP.indicate(remC, { color: C.L, scale: 1.3, dur: .6 }), LP.write(z, { dur: .7 }));
  s.at('s'); s.play(LP.fadeIn(inst), LP.create(sbar, { dur: .4 }), LP.to(sbar, { tick: 1 }, { dur: .3 }).delay(.3));
  s.at('t'); s.play(LP.fadeIn(list, { from: 'up' }));
  s.at('c'); s.badge('COMPUTED', 'all primes below 6\u00b710\u2077, one program');
  s.play(LP.indicate(list, { color: null, scale: 1.05 }));

  /* ---------------------------------------------------------------- 6.8  Wieferich primes; climbing powers */
  const LX0 = 300, LX1 = 1620, lg = v => LX0 + (LX1 - LX0) * Math.log10(v) / Math.log10(6e7);
  const lines = LP.custom((ctx, q) => {
    const A = ctx.globalAlpha; [[300, 'base <base>10</base>', [3, 487, 56598313]], [470, 'base <base>2</base>', [1093, 3511]]].forEach(([y, lab, ms], r) => {
      const u = clamp(q._draw * 1.5 - r * .3); if (u <= 0) return; ctx.globalAlpha = A * u; const Y = y - 540; g.line(ctx, LX0 - 960, Y, LX0 + (LX1 - LX0) * u - 960, Y, { color: C.dim, width: 3 }); g.text(ctx, lab, LX0 - 30 - 960, Y, { size: 36, anchor: 'r' });
      for (let e = 0; e <= 7; e++) { const x = lg(10 ** e) - 960; if (lg(10 ** e) > LX0 + (LX1 - LX0) * u) break; g.line(ctx, x, Y - 10, x, Y + 10, { color: C.dim, width: 2 }); g.tex(ctx, e ? `10^{${e}}` : '1', x, Y + 40, 30, { color: C.dim }); }
      ms.forEach((m, i) => { const v = clamp(q.mk * 3 - i - r * 1.5); if (v <= 0) return; ctx.globalAlpha = A * v; g.dot(ctx, lg(m) - 960, Y, 12, C.n, 1); g.text(ctx, U.fmt(m), lg(m) - 960, Y - 40, { size: 32, color: C.n, weight: 600 }); });
    }); ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1920, h: 1080, mk: 0 });
  const wn = LP.text('Wieferich primes', { x: 960, y: 190, size: 46, weight: 600 });
  const infq = LP.text('infinitely many?', { x: 1250, y: 590, size: 40 });
  const ob = LP.badge('OPEN', '', { x: 1580, y: 590, fixed: false });
  const lad7 = LP.tex(String.raw`\cn{7},\ \cn{7}^2,\ \cn{7}^3,\ \cn{7}^4:\quad \cL{6},\ \cL{42},\ \cL{294},\ \cL{2058}`, { x: 720, y: 720, size: 48 });
  const lad3 = LP.tex(String.raw`\cn{3},\ \cn{3}^2,\ \cn{3}^3,\ \cn{3}^4,\ \cn{3}^5:\quad \cL{1},\ \cL{1},\ \cL{3},\ \cL{9},\ \cL{27}`, { x: 720, y: 830, size: 48 });
  const t27 = LP.tex(String.raw`\frac{1}{\cn{27}} = 0.\overline{\cL{037}}`, { x: 1530, y: 830, size: 52 });
  s.say('They are called Wieferich primes, here for base ten. {@two}In base two, the same search finds only one thousand ninety-three and three thousand five hundred eleven. {@inf}Are there infinitely many? Nobody knows. {@cl}For all other primes, the hand climbs, and then climbs again at every further power.');
  s.play(LP.fadeOut(wall487, remC, remL, z, inst, sbar, list, { dur: .6 }), LP.fadeIn(wn).delay(.3), LP.create(lines, { dur: 1.4 }).delay(.3), LP.to(lines, { mk: 1 }, { dur: 1 }).delay(1));
  s.at('two'); s.play(LP.to(lines, { mk: 2 }, { dur: 1.2 }));
  s.at('inf'); s.play(LP.fadeIn(infq), LP.fadeIn(ob, { from: 'left' }).delay(.3));
  s.at('cl'); s.play(LP.write(lad7, { dur: 1.2 })); s.play(LP.write(lad3, { dur: 1.2 }), LP.write(t27).delay(.6));

  /* ---------------------------------------------------------------- 6.9  being stuck is no obstacle: lambda(p^k) = phi(p^k) */
  const gp = LP.tex(String.raw`(g+\cn{p})^{\cn{p}-1} \equiv g^{\cn{p}-1} \pt{s}{\,-\,\cn{p}\,g^{\cn{p}-2}} \pmod{\cn{p}^2}`, { x: 960, y: 210, size: 56 });
  const nz = LP.text('not 0 modulo <n>p</n>\u00b2', { x: 1350, y: 290, size: 34, color: C.base });
  const P29 = 29n, f43 = Number(((43n ** 28n - 1n) / P29) % P29), f14 = Number(((14n ** 28n - 1n) / P29) % P29);
  const tA = L1.tower({ p: 29, F: 29, cx: 420, gy: 830, dy: 12, rx: 170, ry: 34, x: 420, y: 640, w: 420, h: 480, path: [[1, 0], [1, f14]], handA: 1, pathA: .8, ringA: .8 });
  const tB = L1.tower({ p: 29, F: 29, cx: 960, gy: 830, dy: 12, rx: 170, ry: 34, x: 960, y: 640, w: 420, h: 480, path: [[1, 0], [1, f43]], handA: 1, pathA: .8, ringA: .8 });
  const lA = LP.text(`<base>g</base> = 14: one lap, floor <L>${f14}</L>`, { x: 420, y: 905, size: 34 });
  const lB = LP.text(`<base>g + p</base> = 43: one lap, floor <L>${f43}</L>`, { x: 960, y: 905, size: 34 });
  const sum1 = LP.tex(String.raw`\lam(\cn{p}^{k}) = \ph(\cn{p}^{k}) = \cn{p}^{k-1}(\cn{p}-1) \quad (\cn{p} \text{ odd})`, { x: 1530, y: 480, size: 38 });
  const sum2 = LP.tex(String.raw`\lam(2)=1,\ \lam(4)=2,\ \lam(2^{k})=2^{k-2}\ (k\ge 3)`, { x: 1530, y: 590, size: 38 });
  const sum3 = LP.tex(String.raw`\lam(mn)=\operatorname{lcm}\bigl(\lam(m),\lam(n)\bigr)`, { x: 1530, y: 700, size: 38 });
  const sum3b = LP.text('for coprime <i>m</i>, <i>n</i>', { x: 1530, y: 770, size: 32, color: C.dim });
  const sumBox = LP.rect({ x: 1530, y: 620, w: 700, h: 400, r: 18, stroke: C.lam, width: 2, fill: U.rgba(C.panel, .6) });
  s.say('And if we may choose the base, being stuck is no obstacle. {@g}If a primitive root g is stuck, then g plus p is not. {@s}So for every odd prime power, some hand visits all units in one loop: lambda equals phi. {@k}With that, lambda is known for every number.');
  s.play(LP.fadeOut(lines, wn, infq, ob, lad7, lad3, t27, { dur: .6 }), LP.write(gp, { dur: 1.4 }).delay(.3));
  s.at('g'); s.play(LP.recolor(gp.part('s'), C.base), LP.indicate(gp.part('s'), { color: C.base, scale: 1.15 }), LP.fadeIn(nz), LP.create(tA, { dur: .8 }), LP.create(tB, { dur: .8 }).delay(.2));
  s.play(LP.to(tA, { pk: 1 }, { dur: 1 }), LP.to(tB, { pk: 1 }, { dur: 1.4 }), LP.fadeIn(lA, lB, { lag: .4 }));
  s.at('s'); s.play(LP.create(sumBox, { dur: .6 }), LP.write(sum1, { dur: 1 }));
  s.badge('PROVED');
  s.at('k'); s.play(LP.write(sum2), LP.write(sum3).delay(.5), LP.fadeIn(sum3b).delay(.9));
  s.play(L1.toShelf(shelf, 3, [960, 560]));

  s.activity({
    id: 'climb-the-tower', title: 'Climb the tower', demoHeight: 420,
    prompt: 'Choose a pair (<n>p</n>, <base>b</base>). One lap is <L>L</L>(<n>p</n>) ticks. On which floor does the hand arrive? Find all the stuck pairs: what is the period modulo <n>p</n>\u00b2 in both cases?',
    controls: [{ type: 'buttons', id: 'pr', label: 'pair', options: ['(3,2)', '(3,10)', '(5,2)', '(5,7)', '(7,10)', '(7,18)', '(11,10)', '(11,3)', '(13,10)', '(13,19)'], value: '(7,10)' },
      { type: 'stepper', id: 'laps', label: 'laps', min: 0, max: 13, value: 1 }],
    demo: (d, v) => {
      const [p, b] = v.pr.slice(1, -1).split(',').map(Number); const L = U.order(b, p); const laps = Math.min(v.laps, p);
      const T = L1.tower({ p, F: p, cx: 700, gy: 900, dy: Math.min(105, 720 / p), rx: 330, ry: 70, x: 700, y: 540, w: 900, h: 1000, labs: 1, labSeat: 1, path: L1.towerPath(b, p, L * Math.max(1, laps)), handA: 1, pathA: .45 });
      d.add(T); const fl = Number(((BigInt(b) ** BigInt(L) - 1n) / BigInt(p)) % BigInt(p));
      d.add(LP.text(`<L>L</L>(${p}) = <L>${L}</L>`, { x: 1500, y: 300, size: 60 }), LP.text(`one lap: floor <L>${fl}</L>`, { x: 1500, y: 420, size: 60 }), LP.text(fl === 0 ? '<bad>stuck</bad>' : 'climbs', { x: 1500, y: 540, size: 60 }));
      if (laps) d.play(LP.to(T, { pk: L * laps }, { dur: Math.min(6, .4 * L * laps), ease: 'linear' }));
    },
    readout: v => { const [p, b] = v.pr.slice(1, -1).split(',').map(Number); const L = U.order(b, p); const fl = Number(((BigInt(b) ** BigInt(L) - 1n) / BigInt(p)) % BigInt(p)); return `period mod <n>${p}</n> = <L>${L}</L>; floor after one lap = ${fl}` + (v.laps >= 1 ? `; period mod <n>${p * p}</n> = <L>${U.order(b, p * p)}</L>` : ''); },
    check: { label: 'how many of the ten pairs are stuck?', answer: 5, right: 'Yes: (3,10), (5,7), (7,18), (11,3), (13,19). Stuck: L(p\u00b2) = L(p). Climbing: L(p\u00b2) = p\u00b7L(p).', wrong: 'Not yet: try every pair with one lap.' },
    reveal: '(3,2) 2\u21926; (3,10) 1\u21921; (5,2) 4\u219220; (5,7) 4\u21924; (7,10) 6\u219242; (7,18) 3\u21923; (11,10) 2\u219222; (11,3) 5\u21925; (13,10) 6\u219278; (13,19) 12\u219212.',
    hold: 1.5,
  });
});
