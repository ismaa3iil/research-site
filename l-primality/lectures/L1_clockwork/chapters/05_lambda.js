/* Chapter 5: dials inside the dial. Orders modulo mn are lcm's; Carmichael's lambda; primitive roots modulo p (trays by
   order, the phi-sum); fifteen has no primitive root; powers of two; 561; the chain L | lambda | phi. */
LP.chapter('05_lambda', { title: "Dials inside the dial: Carmichael's lambda", subtitle: 'a composite dial is several small dials, ticking together' }, s => {
  const { C, util: U, L1, g } = LP; const clamp = U.clamp, FX = L1.FX, TAU = Math.PI * 2;
  const shelf = L1.shelf(2); s.add(shelf);
  s.card({ hold: .3 });

  /* ---------------------------------------------------------------- 5.1  the watch lid opens */
  const big = L1.dial({ n: 407, R: 300, x: 520, y: 520, labels: false, sr: 2.4 });
  const D11 = L1.dial({ n: 11, R: 165, x: 1200, y: 360, lsize: 28, numSize: 56 });
  const D37 = L1.dial({ n: 37, R: 165, x: 1600, y: 360, labels: false, numSize: 56 });
  const lid = LP.custom((ctx, q) => {
    const A = ctx.globalAlpha, w = Math.cos(q.open * Math.PI / 2); if (w < .01) return; const R = 330;
    ctx.save(); ctx.translate(-R, 0); ctx.scale(w, 1); ctx.translate(R, 0); ctx.globalAlpha = A * clamp(q._draw * 2);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); const G2 = ctx.createRadialGradient(-80, -90, 40, 0, 0, R); G2.addColorStop(0, '#2a3a5c'); G2.addColorStop(1, '#141d33'); ctx.fillStyle = G2; ctx.fill(); ctx.strokeStyle = C.dim; ctx.lineWidth = 4; ctx.stroke();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, R - 30 - i * 14, 0, TAU); ctx.strokeStyle = U.rgba(C.dim, .35); ctx.lineWidth = 2; ctx.stroke(); }
    g.text(ctx, '<n>407</n>', 0, -10, { size: 96, weight: 700 }); g.text(ctx, '= <n>11</n> \u00d7 <n>37</n>', 0, 80, { size: 46 });
    ctx.restore(); ctx.globalAlpha = A;
  }, { x: 520, y: 520, w: 680, h: 680, open: 0 });
  const gears = LP.custom((ctx, q) => {
    const A = ctx.globalAlpha; ctx.globalAlpha = A * clamp(q._draw * 1.5);
    const teeth = (cx, cy, R, n, rot) => { ctx.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = rot + Math.PI * i / n, r = i % 2 ? R + 12 : R; ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } ctx.strokeStyle = U.rgba(C.dim, .55); ctx.lineWidth = 2; ctx.stroke(); };
    teeth(520 - 960, 520 - 540, 336, 72, q.spin * .3); teeth(925 - 960, 455 - 540, 34, 10, -q.spin * 3);
    ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1800, h: 1000, spin: 0 });
  const o407 = [1, 10, 100, 186, 232, 285, 1];
  const pBig = big.path(o407, { color: C.L, width: 3 }), p11 = D11.path([1, 10, 1, 10, 1, 10, 1], { color: C.L }), p37 = D37.path([1, 10, 26, 1, 10, 26, 1], { color: C.L });
  s.say('The grid says more: {@s}the dial of a composite number is secretly several smaller dials, running side by side. {@t}Take four hundred seven, eleven times thirty-seven. {@o}One tick multiplies by ten on the large dial and, at the same moment, on both small ones.');
  s.play(LP.create(big, { dur: 1 }), LP.create(lid, { dur: .8 }).delay(.4));
  s.at('t'); s.play(LP.to(lid, { open: 1 }, { dur: 1.4, ease: 'inOut' }), LP.to(big, { opacity: .6 }, { dur: 1 }));
  s.play(LP.create(D11, { dur: .9 }), LP.create(D37, { dur: .9 }).delay(.2), LP.create(gears, { dur: .9 }).delay(.3));
  s.play(big.showHand(1, { dur: .3 }), D11.showHand(1, { dur: .3 }), D37.showHand(1, { dur: .3 }));
  const tickAll = (j, dur = .7) => LP.par(big.tick(pBig, j, { dur, light: C.L }), D11.tick(p11, j, { dur, light: C.L }), D37.tick(p37, j, { dur, light: C.L }), LP.to(gears, { spin: .3 * (j + 1) }, { dur }));
  s.at('o'); s.play(tickAll(0, .9));

  /* ---------------------------------------------------------------- 5.2  lamps: both home together */
  const lamps = LP.custom((ctx, q) => {
    const A = ctx.globalAlpha, x0 = 1130 - 960, dx = 92, ys = [700 - 540, 800 - 540]; ctx.globalAlpha = A * clamp(q._draw * 2);
    g.text(ctx, '<n>11</n>', x0 - 70, ys[0], { size: 40, weight: 600 }); g.text(ctx, '<n>37</n>', x0 - 70, ys[1], { size: 40, weight: 600 });
    for (let t = 0; t <= 6; t++) { g.text(ctx, String(t), x0 + t * dx, 620 - 540, { size: 30, color: C.dim }); [2, 3].forEach((L, r) => { const on = t <= q.k + .01 && t % L === 0; const u = on ? clamp((q.k - t) * 4 + 1) : 0; g.dot(ctx, x0 + t * dx, ys[r], 22, on ? U.mix(C.panel2, C.n, u) : C.panel2, on ? .8 * u : 0); ctx.strokeStyle = U.rgba(C.dim, .7); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x0 + t * dx, ys[r], 22, 0, TAU); ctx.stroke(); }); }
    if (q.frame > 0) { ctx.globalAlpha = A * q.frame; g.panel(ctx, x0 + 6 * dx - 40, ys[0] - 42, 80, ys[1] - ys[0] + 84, { r: 16, fill: null, stroke: C.L, width: 4 }); g.text(ctx, '<L>both home</L>', x0 + 6 * dx, ys[1] + 74, { size: 32 }); }
    g.text(ctx, '<dim>tick</dim>', x0 - 70, 620 - 540, { size: 30 });
    ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1920, h: 1080, k: 0, frame: 0 });
  s.say('On the dial of eleven, the hand is home every two ticks. {@t}On the dial of thirty-seven, every three. {@w}When are both home together? {@a}After two ticks, only the first. {@b}After three, only the second. {@s}After six, both. {@h}And both at home means: the large hand is at home.');
  s.play(LP.create(lamps, { dur: .8 }), LP.to(lamps, { k: 1 }, { dur: .3 }));
  s.at('w'); s.play(D11.pulseSeat(1, { dur: .8 }), D37.pulseSeat(1, { dur: .8 }).delay(.3), LP.indicate([D11.hand, D37.hand], { color: null, scale: 1.05, dur: .8 }));
  s.at('a', -.9); s.play(tickAll(1), LP.to(lamps, { k: 2 }, { dur: .3 }).delay(.6));
  s.at('b', -.9); s.play(tickAll(2), LP.to(lamps, { k: 3 }, { dur: .3 }).delay(.6));
  s.at('s', -.3); s.play(LP.seq(...[3, 4, 5].map(j => LP.par(tickAll(j, .55), LP.to(lamps, { k: j + 1 }, { dur: .25 }).delay(.4))))); 
  s.play(LP.to(lamps, { frame: 1 }, { dur: .5 }));
  s.at('h'); s.play(big.pulseSeat(1, { dur: 1 }), LP.to(big, { opacity: 1 }, { dur: .6 }), LP.indicate(big.ring, { color: C.L, scale: 1.03, dur: 1 }));

  /* ---------------------------------------------------------------- 5.3  the period of a product is an lcm */
  const lcmF = LP.tex(String.raw`\cL{L}_{\cb{b}}(mn)=\operatorname{lcm}\bigl(\cL{L}_{\cb{b}}(m),\,\cL{L}_{\cb{b}}(n)\bigr)`, { x: FX, y: 300, size: 54 });
  const lcmC = LP.text('for $\\gcd(m,n)=1$', { x: FX, y: 380, size: 36, color: C.dim });
  const ex407 = LP.tex(String.raw`\cL{L}_{\cb{10}}(\cn{407}) = \operatorname{lcm}(\cL{2},\cL{3}) = \cL{6}`, { x: FX, y: 490, size: 54 });
  const ex91 = LP.tex(String.raw`\cL{L}_{\cb{10}}(\cn{91}) = \operatorname{lcm}(\cL{6},\cL{6}) = \cL{6}, \;\text{ not } 36`, { x: FX, y: 600, size: 50 });
  const t407 = L1.tape({ str: '002457002457', x: 1060, y: 760, cell: 60, ch: 76, size: 50, braces: [[0, 5, 'L = 6'], [6, 11, 'L = 6']] });
  s.say('So the period of a product of coprime factors is the least common multiple of their periods. {@n}Not the product of the periods; the least common multiple. {@i}And one over four hundred and seven indeed repeats after six digits: {d:002}, {d:457}.');
  s.play(LP.fadeOut(D11, D37, gears, lamps, { dur: .6 }));
  s.play(LP.write(lcmF, { dur: 1.3 }), LP.fadeIn(lcmC).delay(.8));
  s.badge('PROVED');
  s.at('n'); s.play(LP.write(ex407)); s.play(LP.write(ex91));
  s.at('i'); s.play(L1.print(t407, 12, { dur: 2.2, from: big.pt(1) }), LP.to(t407, { bk: 2 }, { dur: .8 }).delay(1.8));

  s.activity({
    id: 'two-hands', title: 'Two hands', demoHeight: 420,
    prompt: 'Pick two different primes and type the period of 1/(<n>p</n><n>q</n>) before you look. The lamps show when both hands are home. Challenge: find a pair with period <L>48</L>.',
    controls: [
      { type: 'buttons', id: 'p', label: '<n>p</n>', options: [3, 7, 11, 13, 17, 37, 41, 73, 101], value: 11 },
      { type: 'buttons', id: 'q', label: '<n>q</n>', options: [3, 7, 11, 13, 17, 37, 41, 73, 101], value: 37 },
    ],
    demo: (d, v) => {
      const P = v.p, Q = v.q; if (P === Q) { d.add(LP.text('Pick two <i>different</i> primes.', { x: 960, y: 540, size: 60 })); return; }
      const Lp = U.order(10, P), Lq = U.order(10, Q), M = U.lcm(Lp, Lq);
      const DP = L1.dial({ n: P, R: 230, x: 480, y: 340, labels: P <= 21, lsize: 32 }), DQ = L1.dial({ n: Q, R: 230, x: 1440, y: 340, labels: Q <= 21, lsize: 32 }); d.add(DP, DQ);
      const sp = U.orbit(10, P, 1, true), sq = U.orbit(10, Q, 1, true); const seqP = U.range(M + 1).map(t => sp[t % Lp]), seqQ = U.range(M + 1).map(t => sq[t % Lq]);
      const pp = DP.path(seqP.slice(0, Lp + 1), { color: C.L }), pq = DQ.path(seqQ.slice(0, Lq + 1), { color: C.L });
      const per = Math.min(.5, 7 / M), x0 = 260, W = 1400, dx = W / Math.max(1, M);
      const lam = LP.custom((ctx, q) => { for (let t = 0; t <= M; t++) { const x = x0 + t * dx - 960; [Lp, Lq].forEach((L, r) => { const on = t <= q.k + .01 && t % L === 0; g.dot(ctx, x, (r ? 940 : 830) - 540, Math.min(18, dx * .42), on ? (t === M && t > 0 ? C.L : C.n) : C.panel2); }); } g.text(ctx, `<n>${P}</n>`, x0 - 70 - 960, 830 - 540, { size: 40 }); g.text(ctx, `<n>${Q}</n>`, x0 - 70 - 960, 940 - 540, { size: 40 }); }, { x: 960, y: 540, w: 1920, h: 1080, k: 0 });
      d.add(lam); d.play(DP.showHand(1, { dur: .1 }), DQ.showHand(1, { dur: .1 }));
      for (let t = 0; t < M; t++) d.play(DP.tick(pp, t % Lp, { dur: per, light: C.L, draw: t < Lp }), DQ.tick(pq, t % Lq, { dur: per, light: C.L, draw: t < Lq }), LP.to(lam, { k: t + 1 }, { dur: per * .3 }).delay(per * .7));
    },
    readout: v => v.p === v.q ? '' : `<L>L</L>(${v.p}) = <L>${U.order(10, v.p)}</L>, <L>L</L>(${v.q}) = <L>${U.order(10, v.q)}</L>  \u00b7  both home first after <L>${U.lcm(U.order(10, v.p), U.order(10, v.q))}</L> ticks`,
    check: { label: 'period of 1/(pq)', answer: (x, v) => v.p !== v.q && x === U.lcm(U.order(10, v.p), U.order(10, v.q)), right: 'Yes: the least common multiple of the two periods.', wrong: 'Not yet: when are both lamps lit together?' },
    reveal: 'Period 48: <n>7</n> and <n>17</n>, <n>13</n> and <n>17</n>, or <n>17</n> and <n>37</n> (periods 6 and 16, 6 and 16, 16 and 3).',
    hold: 1.5,
  });

  /* ---------------------------------------------------------------- 5.4  Carmichael's lambda: the best hand */
  const lamDef = LP.tex(String.raw`\lam(\cn{n}) = \max_{\gcd(\cb{b},\cn{n})=1} \cL{L}_{\cb{b}}(\cn{n})`, { x: FX, y: 300, size: 64 });
  const pd = L1.dial({ n: 11, R: 300 });
  const bw = LP.counter({ x: FX - 20, y: 560, value: 10, size: 110, color: C.base, prefix: 'b = ', anchor: 'c' });
  const lw = LP.counter({ x: FX - 20, y: 690, value: 2, size: 72, color: C.L, prefix: 'L = ', anchor: 'c' });
  const crown = LP.custom((ctx, q) => { ctx.globalAlpha *= clamp(q._draw * 1.5); ctx.beginPath(); ctx.moveTo(-60, 30); ctx.lineTo(-70, -30); ctx.lineTo(-30, 0); ctx.lineTo(0, -45); ctx.lineTo(30, 0); ctx.lineTo(70, -30); ctx.lineTo(60, 30); ctx.closePath(); ctx.fillStyle = C.lam; ctx.fill(); [-70, 0, 70].forEach((x, i) => g.dot(ctx, x, [-30, -45, -30][i], 8, C.lam)); }, { x: 520, y: 120, w: 160, h: 100 });
  const qp = LP.tex(String.raw`\lam(\cn{p}) = \;?`, { x: FX, y: 850, size: 60 });
  s.say('Now let the base vary too. {@q}What is the longest period n can show, in any base? {@c}This is Carmichael\'s lambda. {@b}On every small dial, choose the best hand, and take the least common multiple. {@p}So, how good is the best hand on a prime dial?');
  s.play(LP.fadeOut(big, lcmF, lcmC, ex407, ex91, t407, { dur: .6 }));
  s.at('q'); s.play(LP.create(pd, { dur: 1 }), LP.fadeIn(bw, lw));
  s.at('c'); s.start(LP.write(lamDef, { dur: 1.2 }));
  const hands = [[10, U.orbit(10, 11, 1, true)], [3, U.orbit(3, 11, 1, true)], [2, U.orbit(2, 11, 1, true)]];
  let prev = null; s.play(pd.showHand(1, { dur: .3 }));
  hands.forEach(([b, orb], i) => { const r = pd.run(orb, { per: Math.min(.3, 1.8 / orb.length), color: i === 2 ? C.lam : C.L, light: i === 2 ? C.lam : C.L }); s.play(LP.count(bw, b, { dur: .01 }), LP.count(lw, orb.length - 1, { dur: .01 }), LP.indicate([bw, lw], { color: null, scale: 1.15, dur: .5 }), prev ? LP.to(prev, { alpha: 0 }, { dur: .4 }) : LP.pause(0), pd.clearSeats({ dur: .3 })); s.play(r.anim); prev = r.path; });
  s.play(LP.growIn(crown), LP.recolor(lw, C.lam));
  s.at('p'); s.play(LP.write(qp));

  /* ---------------------------------------------------------------- 5.5  primitive roots: trays by order */
  const ORD = [1, 2, 3, 4, 6, 12], OC = { 1: C.text, 2: C.base, 3: C.n, 4: C.phi, 6: L1.T[1], 12: C.lam };
  const byOrd = { 1: [1], 2: [12], 3: [3, 9], 4: [5, 8], 6: [4, 10], 12: [2, 6, 7, 11] };
  const TXS = [210, 450, 690, 960, 1235, 1580], TY = 690, slotW = 92;
  const trayW = k => Math.max(2, byOrd[k].length) * slotW + 34;
  const trays = LP.custom((ctx, q) => { const A = ctx.globalAlpha; ctx.globalAlpha = A * clamp(q._draw * 1.5); ORD.forEach((k, i) => { const w = trayW(k), x = TXS[i] - 960, y = TY - 540; g.panel(ctx, x - w / 2, y - 100, w, 200, { r: 16, fill: U.rgba(C.panel, .7), stroke: U.rgba(OC[k], .8), width: 3 }); g.text(ctx, `order <b>${k}</b>`, x, y - 130, { size: 32, color: OC[k] }); }); ctx.globalAlpha = A; }, { x: 960, y: 540, w: 1920, h: 1080, z: -1 });
  const covers = LP.custom((ctx, q) => { const A = ctx.globalAlpha; ORD.forEach((k, i) => { const a = q.cov[i]; if (a <= 0) return; const w = trayW(k), x = TXS[i] - 960, y = TY - 540; ctx.globalAlpha = A * a; g.panel(ctx, x - w / 2 + 4, y - 96, w - 8, 192, { r: 14, fill: '#162037', stroke: null }); g.text(ctx, '?', x, y, { size: 56, color: C.faint, weight: 700 }); }); ctx.globalAlpha = A; }, { x: 960, y: 540, w: 1920, h: 1080, z: 10, cov: new Array(6).fill(0) });
  const slot = (k, j, row = 0) => { const i = ORD.indexOf(k), n = Math.max(2, byOrd[k].length); return [TXS[i] - (n - 1) * slotW / 2 + j * slotW, TY - 45 + row * 95]; };
  const dT = L1.dial({ n: 13, R: 128, x: 960, y: 250, lsize: 28, numSize: 46 });
  const seatTok = {}; U.range(1, 13).forEach(r => { const [x, y] = dT.pt(r); seatTok[r] = L1.token(r, { x, y, size: 38, stroke: OC[ORD.find(k => byOrd[k].includes(r))], opacity: 0, pad: 12 }); });
  s.say('Perfect. {@e}For every prime there is a base whose hand visits every seat in one single loop. {@c}It is called a primitive root. {@w}Here is why, on the dial of thirteen. {@g}Give every seat a colour by its own order: how many ticks until that hand comes home?');
  s.play(LP.fadeOut(pd, bw, lw, crown, lamDef, { dur: .6 }), LP.fadeOut(qp, { dur: .6 }));
  s.badge('PROVED', 'primitive roots modulo p');
  s.at('c'); s.play(LP.create(dT, { dur: 1 }));
  s.at('w'); s.play(LP.create(trays, { dur: 1 }));
  s.at('g');
  s.play(LP.stagger(.12, U.range(1, 13).map(r => { const k = ORD.find(k => byOrd[k].includes(r)), j = byOrd[k].indexOf(r); const [x, y] = slot(k, j); return LP.seq(LP.to(seatTok[r], { opacity: 1 }, { dur: .1 }), LP.par(LP.to(seatTok[r], { x, y }, { dur: .8 }), dT.light([r], OC[k], { dur: .3 }))); })));
  s.play(LP.to(covers, { cov: [1, 1, 1, 0, 1, 1] }, { dur: .7 }));

  /* ---------------------------------------------------------------- 5.6  a tray is empty or holds phi(k) */
  const pc = L1.dial({ n: 4, R: 90, x: 1640, y: 300, labels: false, num: '', sr: 30 });
  const pw = [5, 12, 8, 1].map((v, i) => { const [x, y] = pc.pt(i === 3 ? 0 : i + 1); return L1.token(v, { x, y, size: 38, stroke: C.phi, pad: 12 }); });
  const pwl = [1, 2, 3, 4].map((j, i) => { const [x, y] = pc.pt(i === 3 ? 0 : i + 1, 140); return LP.tex(String.raw`g^{${j}}`, { x, y, size: 34, color: C.dim }); });
  const x4 = LP.tex(String.raw`x^{4} \equiv 1 \pmod{\cn{13}}`, { x: 330, y: 240, size: 52 });
  const most = LP.text('has at most 4 solutions', { x: 330, y: 320, size: 36 });
  const why = LP.para('each root r splits off a factor x \u2212 r; modulo a prime a product is 0 only if a factor is 0', { x: 330, y: 420, maxWidth: 560, size: 30, color: C.dim });
  const card = LP.tex(String.raw`\#\{\text{order } k\} \in \{\,0,\ \ph(k)\,\}`, { x: 1500, y: 470, size: 50 });
  s.say('Suppose seat g has order k. {@p}Then k different powers of g solve x to the k equals one. {@a}Modulo a prime, such an equation has at most k solutions, so there are no others. {@f}Exactly phi of k of these powers have order k. {@s}So each tray is empty, or holds phi of k.');
  s.play(LP.indicate(seatTok[5], { color: C.phi, scale: 1.3 }));
  s.at('p'); s.play(LP.create(pc.ring, { dur: .6 }), LP.stagger(.3, pw.map((t, i) => LP.fadeIn(t, pwl[i], { scale: 1.6 }))));
  s.play(LP.write(x4));
  s.at('a'); s.play(LP.fadeIn(most)); s.play(LP.fadeIn(why));
  s.at('f'); s.play(LP.to([pw[1], pw[3]], { opacity: .3 }, { dur: .6 }), LP.to([pwl[1], pwl[3]], { opacity: .3 }, { dur: .6 }), LP.indicate([pw[0], pw[2]], { color: C.L, scale: 1.25 }));
  s.at('s'); s.play(LP.write(card));

  /* ---------------------------------------------------------------- 5.7  the twelfths: no tray may stay empty */
  const fr = U.range(1, 13).map(k => { const gg = U.gcd(k, 12), a = k / gg, b = 12 / gg; return { k, a, b }; });
  const FY = 498, fx = i => 150 + i * 147;
  const fracA = fr.map((f, i) => LP.tex(String.raw`\tfrac{${f.k}}{12}`, { x: fx(i), y: FY, size: 46 }));
  const fracB = fr.map((f, i) => LP.tex(f.b === 1 ? '1' : String.raw`\tfrac{${f.a}}{\pt{den}{${f.b}}}`, { x: fx(i), y: FY, size: 46 }));
  const fracC = fr.map(f => slot(f.b, fr.filter(h => h.b === f.b).indexOf(f), 1));
  const sum1 = LP.tex(String.raw`1+1+2+2+2+4 = 12`, { x: 560, y: 880, size: 50 });
  const sum2 = LP.tex(String.raw`\sum_{k \mid \cn{p}-1} \ph(k) = \cn{p}-1`, { x: 1350, y: 880, size: 50 });
  const lp = LP.tex(String.raw`\lam(\cn{p}) = \cn{p}-1`, { x: 1560, y: 230, size: 62 });
  s.say('Now write down the fractions one twelfth, two twelfths, up to twelve twelfths, and reduce them. {@d}Denominator k appears exactly phi of k times. {@s}So the phis of the divisors of twelve add up to twelve. {@t}Twelve seats, twelve places: no tray may stay empty. {@l}In particular, not the last one.');
  s.play(LP.fadeOut(pc.ring, pw, pwl, x4, most, why, card, { dur: .5 }), LP.to(covers, { cov: [1, 1, 1, 1, 1, 1] }, { dur: .5 }));
  s.play(LP.stagger(.05, fracA.map(f => LP.write(f, { dur: .4 }))));
  s.play(LP.stagger(.05, fracA.map((f, i) => LP.morph(f, fracB[i], { dur: .6 }))));
  s.at('d'); s.play(LP.stagger(.06, fracB.map((f, i) => LP.moveTo(f, fracC[i][0], fracC[i][1], { dur: .7 }))), LP.to(covers, { cov: new Array(6).fill(.75) }, { dur: .6 }));
  s.at('s'); s.play(LP.write(sum1)); s.play(LP.write(sum2));
  s.at('t'); s.play(LP.to(covers, { cov: [0, 0, 0, 0, 0, .75] }, { dur: .8 }));
  s.at('l'); s.play(LP.to(covers, { cov: new Array(6).fill(0) }, { dur: .8 }), LP.indicate(byOrd[12].map(r => seatTok[r]), { color: C.lam, scale: 1.25 }));
  s.play(dT.clearSeats({ dur: .3 }), dT.showHand(1, { dur: .3 }));
  s.play(dT.run(U.orbit(2, 13, 1, true), { per: .14, color: C.lam, light: C.lam }).anim);
  s.play(LP.write(lp));

  /* ---------------------------------------------------------------- 5.8  fifteen: no single loop */
  const BL = [[1, 7, 4, 13], [11, 2, 14, 8]], OR15 = { 1: 1, 7: 4, 4: 2, 13: 4, 11: 2, 2: 4, 14: 2, 8: 4 };
  const BX = 300, BYY = 320, CS = 160;
  const cellC = (r, c) => [BX + (c + .5) * CS, BYY + (r + .5) * CS];
  const block = LP.custom((ctx, q) => {
    const A = ctx.globalAlpha, ox = BX - 960, oy = BYY - 540; ctx.globalAlpha = A * clamp(q._draw * 1.5);
    g.text(ctx, '<dim>mod</dim> <n>3</n>', ox - 70, oy - 40, { size: 32 }); g.text(ctx, '<dim>mod</dim> <n>5</n>:', ox + 4 * CS / 2, oy - 44, { size: 32, color: C.dim });
    [1, 2].forEach((r, i) => g.text(ctx, String(r), ox - 40, oy + (i + .5) * CS, { size: 36, color: C.dim })); [1, 2, 4, 3].forEach((c, j) => g.text(ctx, String(c), ox + (j + .5) * CS, oy - 4, { size: 32, color: C.dim }));
    BL.forEach((row, i) => row.forEach((v, j) => { const x = ox + j * CS, y = oy + i * CS; const red = [1, 4, 11, 14].includes(v) ? q.red : 0; const lit = q.lit[i * 4 + j];
      g.panel(ctx, x + 6, y + 6, CS - 12, CS - 12, { r: 14, fill: U.mix(U.rgba(C.phi, .35), U.rgba(C.bad, .55), red), stroke: lit > 0 ? U.mix(C.phi, C.base, lit) : U.rgba(C.phi, .8), width: lit > 0 ? 5 : 2 });
      g.text(ctx, String(v), x + CS / 2, y + CS / 2 - 6, { size: 58, weight: 700 }); if (q.ordA > 0) g.text(ctx, `<dim>order</dim> <lam>${OR15[v]}</lam>`, x + CS / 2, y + CS - 28, { size: 28, alpha: q.ordA }); }));
    ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1920, h: 1080, red: 0, ordA: 0, lit: new Array(8).fill(0) });
  const tok15 = LP.dot({ x: cellC(0, 0)[0], y: cellC(0, 0)[1] - 6, r: 14, color: C.base, halo: 1.2 });
  const walk15 = [[0, 0], [1, 1], [0, 2], [1, 3], [0, 0]];
  const ph15 = LP.tex(String.raw`\ph(\cn{15}) = 8`, { x: FX + 60, y: 330, size: 60 });
  const la15 = LP.tex(String.raw`\lam(\cn{15}) = \operatorname{lcm}(\lam(\cn{3}),\lam(\cn{5})) = \operatorname{lcm}(2,4) = 4`, { x: FX + 40, y: 450, size: 46 });
  const sq15 = LP.tex(String.raw`\cbad{x^{2}\equiv 1 \pmod{15}}:\quad x = 1,\,4,\,11,\,14`, { x: FX + 40, y: 640, size: 50 });
  const pin = L1.icon('pin', { x: 1500, y: 760, size: 120, fixed: true, z: 45 });
  s.say('Fifteen is different. {@u}Its eight units form a clock of two seats times a clock of four. {@b}The best hand is home after four ticks; nobody needs eight. {@x}And x squared equals one has four solutions: one, four, eleven, fourteen. {@r}Remember that. It will break something later.');
  s.play(LP.fadeOut(dT, trays, covers, fracB, sum1, sum2, lp, Object.values(seatTok), { dur: .6 }));
  s.at('u'); s.play(LP.create(block, { dur: 1 })); s.play(LP.write(ph15));
  s.at('b'); s.play(LP.growIn(tok15, { dur: .3 }));
  s.play(LP.seq(...walk15.slice(1).map(([r, c], i) => LP.par(LP.to(tok15, { x: cellC(r, c)[0], y: cellC(r, c)[1] - 6 }, { dur: .6 }), LP.to(block, { lit: (() => { const a = new Array(8).fill(0); walk15.slice(0, i + 2).forEach(([rr, cc]) => a[rr * 4 + cc] = 1); return a; })() }, { dur: .3 }).delay(.3)))));
  s.play(LP.to(block, { ordA: 1 }, { dur: .6 }), LP.write(la15, { dur: 1.2 }));
  s.at('x'); s.play(LP.to(block, { red: 1 }, { dur: .6 }), LP.write(sq15, { dur: 1 }), LP.fadeOut(tok15, { dur: .3 }));
  s.at('r'); s.play(LP.growIn(pin, { dur: .5 }));
  s.play(LP.to(pin, { x: shelf.slotPt(6)[0] + 6, y: shelf.slotPt(6)[1], size: 46 }, { dur: 1 }));
  s.play(LP.hide(pin), LP.to(shelf, { pinA: 1 }, { dur: .2 }));

  /* ---------------------------------------------------------------- 5.9  powers of two */
  const t1 = LP.tex(String.raw`1^2,\ 3^2,\ 5^2,\ 7^2 = 1,\ 9,\ 25,\ 49 \equiv 1 \pmod{\cn{8}}`, { x: 620, y: 250, size: 46 });
  const t2 = LP.tex(String.raw`(2m+1)^2 = 4\,m(m+1)+1, \qquad m(m+1) \text{ even}`, { x: 620, y: 350, size: 44 });
  const t3 = LP.tex(String.raw`(1+2^{j}m)^2 = 1+2^{j+1}\,(m+2^{j-1}m^2)`, { x: 620, y: 470, size: 46 });
  const t4 = LP.tex(String.raw`x^{2} \equiv 1\ (\cn{8}),\quad x^{4} \equiv 1\ (\cn{16}),\quad x^{8} \equiv 1\ (\cn{32}),\quad x^{16} \equiv 1\ (\cn{64})`, { x: 620, y: 580, size: 36 });
  const tab2 = LP.table({ rows: [['n', '2', '4', '8', '16', '32'], ['\u03c6', '1', '2', '4', '8', '16'], ['\u03bb', '1', '2', '2', '4', '8']], x: 1530, y: 330, colW: [90, 80, 80, 80, 80, 80], rowH: 66, size: 38, header: true });
  const l2 = LP.tex(String.raw`\lam(2^{k}) = 2^{k-2} \quad (k\ge 3)`, { x: 1530, y: 560, size: 52 });
  const l2n = LP.text('attained by <base>b</base> = 5', { x: 1530, y: 640, size: 34, color: C.dim });
  const odd = LP.text('<n>n</n> is odd in this series; this is for completeness.', { x: 960, y: 860, size: 34, color: C.dim });
  s.say('Powers of two have a quirk. {@s}The square of any odd number is one more than a multiple of eight. {@e}So on the dial of eight, every hand is home after two ticks. {@d}Each doubling of the modulus costs one more squaring. {@f}From eight on, lambda is half of phi.');
  s.play(LP.fadeOut(block, ph15, la15, sq15, { dur: .6 }));
  s.at('s'); s.play(LP.write(t1, { dur: 1.2 })); s.play(LP.write(t2, { dur: 1 }));
  s.at('e'); s.play(tab2.reveal({ lag: .1 }));
  s.at('d'); s.play(LP.write(t3, { dur: 1.1 })); s.play(LP.write(t4, { dur: 1.2 }));
  s.at('f'); s.play(LP.write(l2), tab2.highlightRow(2, C.lam)); s.play(LP.fadeIn(l2n), LP.fadeIn(odd));
  s.badge('PROVED');

  /* ---------------------------------------------------------------- 5.10  561 = 3 x 11 x 17 */
  const XS = [420, 960, 1500];
  const ds = [3, 11, 17].map((p, i) => L1.dial({ n: p, R: 130, x: XS[i], y: 300, lsize: 28, numSize: 48 }));
  const rowPhi = LP.tex(String.raw`\ph(\cn{561}) = \pt{a}{2}\cdot\pt{b}{10}\cdot\pt{c}{16} = 320`, { x: 960, y: 560, size: 54 });
  const rowLam = LP.tex(String.raw`\lam(\cn{561}) = \operatorname{lcm}(\pt{a}{2},\pt{b}{10},\pt{c}{16}) = 80`, { x: 960, y: 660, size: 54 });
  const rowL = LP.tex(String.raw`\cL{L}_{\cb{10}}(\cn{561}) = \operatorname{lcm}(\pt{a}{\cL{1}},\pt{b}{\cL{2}},\pt{c}{\cL{16}}) = \cL{16}`, { x: 960, y: 760, size: 54 });
  [rowPhi, rowLam].forEach((r, k) => ['a', 'b', 'c'].forEach(p => r.part(p).set({ color: k ? C.lam : C.phi })));
  const t561 = L1.tape({ str: '0017825311942959', x: 600, y: 880, cell: 45, ch: 62, size: 40 });
  s.say('Put it together for five hundred sixty-one: three times eleven times seventeen. {@p}Phi multiplies: two times ten times sixteen, three hundred twenty. {@l}Lambda takes the least common multiple: eighty. {@b}In base ten, the three hands have periods one, two and sixteen. {@s}So the period is sixteen.');
  s.play(LP.fadeOut(t1, t2, t3, t4, tab2, l2, l2n, odd, { dur: .6 }));
  s.play(LP.create(ds, { lag: .2, dur: .9 }));
  s.at('p'); s.play(L1.flyParts(rowPhi, ['a', 'b', 'c'].map((p, i) => [p, [XS[i], 300]]), { dur: 1, lag: .15 }));
  s.at('l'); s.play(L1.flyParts(rowLam, ['a', 'b', 'c'].map((p, i) => [p, [XS[i], 300]]), { dur: 1, lag: .15 }));
  s.at('b'); s.play(...ds.map(d => d.showHand(1, { dur: .3 })));
  s.play(...ds.map((d, i) => d.run(U.orbit(10, [3, 11, 17][i], 1, true), { per: [2.4, 1.2, .15][i], light: C.L }).anim), L1.flyParts(rowL, ['a', 'b', 'c'].map((p, i) => [p, [XS[i], 300]]), { dur: 1, lag: .15 }).delay(1));
  s.at('s'); s.play(L1.print(t561, 16, { dur: 2 }), LP.indicate(rowL, { color: C.L, scale: 1.05 }));

  /* ---------------------------------------------------------------- 5.11  the chain; 560 = 7 x 80 */
  const chain = LP.tex(String.raw`\cL{L}_{\cb{b}}(\cn{n}) \;\mid\; \lam(\cn{n}) \;\mid\; \ph(\cn{n})`, { x: 960, y: 230, size: 70 });
  const SCL = 4, X0 = 320;
  const nest = LP.custom((ctx, q) => {
    const A = ctx.globalAlpha, x0 = X0 - 960, rows = [[320, C.phi, 1], [80, C.lam, 4], [16, C.L, 20]];
    rows.forEach(([v, c, cnt], r) => { const u = clamp(q.k - r); if (u <= 0) return; const y = 350 + r * 64 - 540; for (let i = 0; i < cnt; i++) { const w = v * SCL, x = x0 + i * w; if (x - x0 > 1280 * u) break; ctx.globalAlpha = A * u; g.panel(ctx, x + 2, y - 22, w - 4, 44, { r: 6, fill: U.rgba(c, .75) }); }
      ctx.globalAlpha = A * u; g.text(ctx, String(v), x0 + 1300, y, { size: 36, color: c, anchor: 'l', weight: 600 }); });
    const u2 = clamp(q.k2); if (u2 > 0) { const y = 760 - 540, w = 80 * 2; for (let i = 0; i < 7; i++) { const uu = clamp(u2 * 7 - i); if (uu <= 0) break; ctx.globalAlpha = A * uu; g.panel(ctx, x0 + i * w + 2, y - 22, w - 4, 44, { r: 6, fill: U.rgba(C.lam, .75) }); g.text(ctx, '80', x0 + i * w + w / 2, y + 1, { size: 30, color: C.bg0, weight: 700 }); } ctx.globalAlpha = A * u2; ctx.strokeStyle = C.n; ctx.lineWidth = 3; ctx.strokeRect(x0, y - 30, 560 * 2, 60); g.text(ctx, '<n>560</n>', x0 + 1140, y, { size: 36, anchor: 'l', weight: 600 }); }
    ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1920, h: 1080, k: 0, k2: 0 });
  const note = LP.text('every divisor of $\\lambda(n)$ is a period in some base (replace <base>b</base> by a power of <base>b</base>)', { x: 960, y: 590, size: 32, color: C.dim });
  const f560 = LP.tex(String.raw`\cn{561} - 1 = 7\cdot 80`, { x: 760, y: 860, size: 62 });
  const n561 = LP.text('561', { x: 1400, y: 860, size: 92, weight: 700, color: C.n });
  s.say('Always the same chain: the period divides lambda, and lambda divides phi. {@c}And a coincidence for your pocket: five hundred sixty is seven times eighty. {@s}So in every base prime to it, the period divides n minus one, as if this number were prime. {@n}It is not. Lecture two starts there.');
  s.play(LP.fadeOut(ds, rowPhi, rowLam, rowL, t561, { dur: .6 }));
  s.play(LP.write(chain, { dur: 1.2 }), LP.to(nest, { k: 3 }, { dur: 2.4, ease: 'linear' }).delay(.4));
  s.badge('PROVED');
  s.play(LP.fadeIn(note));
  s.at('c'); s.play(LP.to(nest, { k2: 1 }, { dur: 2, ease: 'linear' })); s.play(LP.write(f560));
  s.at('s'); s.play(LP.fadeIn(n561, { scale: 1.4 }), LP.to(n561, { glow: 24 }, { dur: .6 }));
  s.at('n'); s.play(LP.seq(LP.recolor(n561, C.bad, { dur: .15 }), LP.recolor(n561, C.n, { dur: .15 }), LP.recolor(n561, C.bad, { dur: .15 }), LP.recolor(n561, C.n, { dur: .1 }), LP.recolor(n561, C.bad, { dur: .3 })), LP.wiggle(n561));
  s.play(L1.toShelf(shelf, 2, [1400, 600]));
});
