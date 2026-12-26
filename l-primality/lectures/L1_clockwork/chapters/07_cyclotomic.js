/* Chapter 7: sorting primes by period. n | 10^L - 1 = 9 R_L; roots of unity sorted by order give the cyclotomic
   layers; Phi_k(10) holds exactly the primes of period k (plus intruders dividing k); 11111 = 41 x 271; the table;
   Kamada's tables; Bang-Zsigmondy. */
LP.chapter('07_cyclotomic', { title: 'Sorting primes by period', subtitle: 'here is a period: which primes have it?' }, s => {
  const { C, util: U, L1, g } = LP; const clamp = U.clamp, FX = L1.FX, TAU = Math.PI * 2;
  const shelf = L1.shelf(4, { pinA: 1 }); s.add(shelf);
  s.card({ hold: .3 });
  const OCOL = { 1: C.text, 2: C.base, 3: C.n, 4: C.phi, 6: C.L, 12: C.lam, 5: C.L };
  /* roots of unity on the unit circle: 1 at the right, counter-clockwise; a hand multiplies by zeta^m */
  const roots = (o) => LP.custom((ctx, q) => {
    const A = ctx.globalAlpha, n = q.n, R = q.R, d = clamp(q._draw * 1.4); ctx.globalAlpha = A * d * q.axA;
    g.line(ctx, -R - 70, 0, R + 70, 0, { color: U.rgba(C.dim, .6), width: 2 }); g.line(ctx, 0, -R - 70, 0, R + 70, { color: U.rgba(C.dim, .6), width: 2 });
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU * d); ctx.strokeStyle = U.rgba(C.dim, .85); ctx.lineWidth = 3; ctx.stroke();
    const pt = k => [R * Math.cos(TAU * k / n), -R * Math.sin(TAU * k / n)]; const ordOf = k => n / U.gcd(k, n);
    if (q.m >= 0 && q.hk > 0) { const m = q.m, L = ordOf(m); const steps = Math.min(q.hk, L); ctx.globalAlpha = A; ctx.strokeStyle = C.L; ctx.lineWidth = 4; ctx.beginPath(); const p0 = pt(0); ctx.moveTo(p0[0], p0[1]); for (let j = 1; j <= Math.floor(steps); j++) { const p = pt(j * m); ctx.lineTo(p[0], p[1]); } const fr = steps - Math.floor(steps); if (fr > 0) { const a = pt(Math.floor(steps) * m), b = pt((Math.floor(steps) + 1) * m); ctx.lineTo(U.lerp(a[0], b[0], fr), U.lerp(a[1], b[1], fr)); } ctx.stroke();
      const ang = TAU * m * steps / n; ctx.globalAlpha = A; g.line(ctx, 0, 0, R * .93 * Math.cos(ang), -R * .93 * Math.sin(ang), { color: C.base, width: 7 }); g.dot(ctx, 0, 0, 8, C.base); }
    for (let k = 0; k < n; k++) { const u = U.stag(d, k, n, 3); if (u <= 0) continue; const [x, y] = pt(k); const oc = OCOL[ordOf(k)] || C.L; const c = q.dimOne && k === 0 ? C.dim : U.mix(C.n, oc, q.oc); ctx.globalAlpha = A * u * (q.hide && q.hide.includes(k) ? 0 : 1); g.dot(ctx, x, y, 16, c, k === q.m ? 1.2 : .4); if (q.labA > 0) { const lab = q.labs[k]; if (lab) { const lx = x * 1.2 + (x > 1 ? 24 : x < -1 ? -24 : 0), ly = y * 1.2 + (y > 1 ? 14 : y < -1 ? -14 : 0); if (/^\d+$/.test(lab)) g.text(ctx, lab, lx, ly, { size: 34, color: c, alpha: q.labA }); else g.tex(ctx, lab, lx, ly, 34, { color: c, alpha: q.labA }); } } }
    if (q.ordA > 0) for (let k = 0; k < n; k++) { const [x, y] = pt(k); ctx.globalAlpha = A * q.ordA; g.text(ctx, String(ordOf(k)), x * .78, y * .78, { size: 30, color: OCOL[ordOf(k)] || C.L, weight: 700 }); }
    ctx.globalAlpha = A;
  }, Object.assign({ x: 520, y: 470, w: 860, h: 860, n: 6, R: 290, m: -1, hk: 0, oc: 0, labA: 0, labs: [], ordA: 0, axA: 1, dimOne: false, hide: null }, o));

  /* ---------------------------------------------------------------- 7.1  turn the question around */
  const nA = LP.tex(String.raw`\cn{n}\cdot\cL{A} = \cb{10}^{\cL{L}} - 1`, { x: 960, y: 300, size: 80 });
  const nAb = LP.surround(nA, { pad: 24, color: C.L });
  const nines = LP.tex(String.raw`\cn{n} \mid \cb{10}^{\cL{L}} - 1 = \underbrace{99\ldots9}_{\cL{L}} = 9\cdot\underbrace{11\ldots1}_{\cL{L}} = 9\,R_{\cL{L}}`, { x: 960, y: 480, size: 64 });
  const rep = LP.text('$R_L$: a <b>repunit</b>, a row of <L>L</L> ones', { x: 960, y: 620, size: 40, color: C.dim });
  const ar1 = LP.tex(String.raw`\cn{n} \;\longrightarrow\; \cL{L}`, { x: 960, y: 780, size: 76 });
  const ar2 = LP.tex(String.raw`\cL{L} \;\longrightarrow\; \cn{?}`, { x: 960, y: 780, size: 76 });
  s.say('Now turn the question around. {@n}Not: here is a number, what is its period? {@b}But: here is a period, which primes have it? {@d}If the period is L, n divides ten to the L, minus one: a row of L nines. {@r}That is nine times a row of L ones, a repunit.');
  s.play(LP.write(nA), LP.create(nAb).delay(.6));
  s.at('n'); s.play(LP.write(ar1));
  s.at('b'); s.play(LP.morph(ar1, ar2, { dur: 1 }));
  s.at('d'); s.play(LP.fadeOut(nAb, { dur: .3 }), LP.write(nines, { dur: 1.6 }));
  s.at('r'); s.play(LP.fadeIn(rep), LP.indicate(nines, { color: null, scale: 1.04 }));

  /* ---------------------------------------------------------------- 7.2  six nines: who really has period six? */
  const f6 = LP.tex(String.raw`999999 = 3^{3}\cdot \cn{7}\cdot 11\cdot \cn{13}\cdot 37`, { x: 960, y: 230, size: 66 });
  const PR = [3, 7, 11, 13, 37], XS = [260, 610, 960, 1310, 1660];
  const ds = PR.map((p, i) => L1.dial({ n: p, R: 110, x: XS[i], y: 540, labels: p <= 13, lsize: 28, numSize: 44 }));
  const Ls = PR.map(p => U.order(10, p));
  const Lt = PR.map((p, i) => LP.tex(String.raw`\cL{L = ${Ls[i]}}`, { x: XS[i], y: 740, size: 48 }));
  s.say('Try six. {@p}The primes in six nines are three, seven, eleven, thirteen and thirty-seven. {@b}But three has period one, eleven has period two, and thirty-seven has period three. {@c}They only came along because one, two and three divide six. {@s}We need a sieve that sorts by exact period.');
  s.play(LP.fadeOut(nA, nines, rep, ar2, { dur: .4 }), LP.write(f6, { dur: .7 }).delay(.15));
  s.at('p'); s.play(LP.create(ds, { lag: .15, dur: .8 }));
  s.play(...ds.map(d => d.showHand(1, { dur: .3 })));
  s.at('b'); const runs = ds.map((d, i) => d.run(U.range(7).map(j => U.powmod(10, j, PR[i])), { per: .55, light: C.L, close: false })); s.play(...runs.map(r => r.anim), LP.write(Lt, { lag: .2 }).delay(1));
  s.at('c'); s.play(...[0, 2, 4].map(i => LP.indicate(Lt[i], { color: C.bad, scale: 1.3 })));
  s.at('s'); s.play(...[0, 2, 4].map(i => LP.to([ds[i], Lt[i]], { opacity: .3 }, { dur: .8 })), ...[0, 2, 4].map(i => LP.shift([ds[i], Lt[i]], 0, 150, { dur: .8 })));

  /* ---------------------------------------------------------------- 7.3  the sieve from geometry: roots of unity */
  const R6 = roots({ n: 6, labs: ['1', '\\zeta', '\\zeta^2', '-1', '\\zeta^4', '\\zeta^5'] });
  const x6 = LP.tex(String.raw`x^{6} = 1`, { x: FX, y: 300, size: 80 });
  const turn = LP.text('multiplying by a root is <b>turning</b>', { x: FX, y: 440, size: 40, color: C.dim });
  const ordT = LP.counter({ x: FX, y: 620, value: 0, size: 72, color: C.L, prefix: 'ticks: ' });
  s.say('The sieve comes from geometry. {@x}Write x instead of ten, and solve x to the sixth equals one in complex numbers: {@s}six points, evenly spaced on a circle. {@d}Another dial! Multiplying is turning. {@o}And each point has its own order: how many ticks until it comes home?');
  s.play(LP.fadeOut(f6, ds, Lt, { dur: .6 }), LP.write(x6).delay(.4));
  s.at('x'); s.play(LP.indicate(x6, { color: null, scale: 1.08 }), LP.create(R6, { dur: 1.4 }));
  s.at('s'); s.play(LP.to(R6, { labA: 1 }, { dur: .6 }));
  s.at('d'); s.play(LP.fadeIn(turn));
  s.at('o'); s.play(LP.fadeIn(ordT));
  [[1, 6], [2, 3], [3, 2], [0, 1]].forEach(([m, L]) => { s.play(LP.to(R6, { m, hk: 0 }, { dur: .01 }), LP.count(ordT, 0, { dur: .01 })); s.play(LP.to(R6, { hk: L }, { dur: .35 * L + .2, ease: 'linear' }), LP.count(ordT, L, { dur: .35 * L + .2, ease: 'linear' })); });

  /* ---------------------------------------------------------------- 7.4  layers: cyclotomic polynomials */
  const fac = LP.tex(String.raw`x^{6}-1 = \pt{f1}{(x-1)}\,\pt{f2}{(x+1)}\,\pt{f3}{(x^{2}+x+1)}\,\pt{f6}{(x^{2}-x+1)}`, { x: FX - 20, y: 330, size: 42 });
  const labsP = {}; const genF = LP.tex(String.raw`x^{n}-1 = \prod_{k \mid n} \Phi_{k}(x)`, { x: FX, y: 590, size: 60 });
  s.say('One has order one. {@m}Minus one, order two. {@t}These two, order three. {@s}And these two, order six. {@c}Collect the factors by order, and x to the sixth minus one splits into four layers. {@l}The layers are called cyclotomic polynomials: one for each order.');
  s.play(LP.fadeOut(x6, turn, ordT, { dur: .5 }), LP.to(R6, { m: -1, hk: 0 }, { dur: .3 }), LP.to(R6, { oc: .01 }, { dur: .01 }));
  const ordAt = { 1: [0], 2: [3], 3: [2, 4], 6: [1, 5] };
  s.play(LP.to(R6, { ordA: 1 }, { dur: .6 }));
  s.at('m', -.1); s.play(LP.to(R6, { oc: 1 }, { dur: 1.5 }));
  s.at('c');
  const fly = []; [1, 2, 3, 6].forEach(k => ordAt[k].forEach(i => { const x = 520 + 290 * Math.cos(TAU * i / 6), y = 470 - 290 * Math.sin(TAU * i / 6); const d = LP.dot({ x, y, r: 16, color: OCOL[k], halo: .6 }); fly.push([d, k]); }));
  fac.set({ opacity: 0 });
  s.play(LP.stagger(.15, fly.map(([d, k]) => { const b = fac.part('f' + k).box(); return LP.seq(LP.show(d), LP.to(d, { x: b.cx, y: b.cy }, { dur: .9 }), LP.fadeOut(d, { dur: .3 })); })), LP.to(fac, { opacity: 1 }, { dur: .8 }).delay(1));
  [1, 2, 3, 6].forEach(k => { const b = fac.part('f' + k).box(); labsP[k] = LP.tex(String.raw`\Phi_{${k}}`, { x: b.cx, y: b.b + 44, size: 44, color: OCOL[k] }); s.start(LP.recolor(fac.part('f' + k), OCOL[k]).delay(.4)); });
  s.at('l'); s.play(LP.fadeIn([1, 2, 3, 6].map(k => labsP[k]), { lag: .2, from: 'up' }));
  s.play(LP.write(genF));
  s.badge('PROVED');

  /* ---------------------------------------------------------------- 7.5  ten back in */
  const vals = { 1: 9, 2: 11, 3: 111, 6: 91 }; const valsT = {};
  [1, 2, 3, 6].forEach(k => { const b = labsP[k].box(); valsT[k] = LP.tex(String.raw`\Phi_{${k}}(\cb{10}) = ${vals[k]}`, { x: FX - 190 + 380 * ([1, 2, 3, 6].indexOf(k) % 2), y: 420 + 66 * Math.floor([1, 2, 3, 6].indexOf(k) / 2), size: 44, color: OCOL[k] }); });
  const prod = LP.tex(String.raw`9\cdot 11\cdot 111\cdot 91 = 999999`, { x: FX, y: 600, size: 56 });
  const split = LP.tex(String.raw`91 = \cn{7}\cdot\cn{13}`, { x: FX, y: 760, size: 72 });
  const sfr = LP.surround(split, { pad: 20, color: C.L });
  const s7 = L1.dial({ n: 7, R: 70, x: FX - 320, y: 760, labels: false, numSize: 36 }), s13 = L1.dial({ n: 13, R: 70, x: FX + 320, y: 760, labels: false, numSize: 36 });
  s.say('Now put ten back in. {@v}Nine, times eleven, times one hundred eleven, times ninety-one. {@t}Together, six nines. {@s}And the sixth layer, ninety-one, is seven times thirteen. {@e}Exactly the two primes of period six. The geometry of the circle has sorted the primes.');
  s.play(LP.fadeOut(genF, { dur: .4 }));
  s.at('v', -.4); s.play(LP.fadeOut([1, 2, 3, 6].map(k => labsP[k]), { dur: .3 })); s.play(LP.stagger(.4, [1, 2, 3, 6].map(k => LP.fadeIn(valsT[k], { from: 'up' }))));
  s.at('t'); s.play(LP.write(prod));
  s.at('s'); s.play(LP.write(split)); s.play(LP.create(sfr));
  s.at('e'); s.play(LP.create(s7, { dur: .6 }), LP.create(s13, { dur: .6 }), LP.indicate(valsT[6], { color: C.L, scale: 1.2 }));
  s.play(s7.drawLoop(U.orbit(10, 7, 1, true), { dur: .8 }).anim, s13.drawLoop(U.orbit(10, 13, 1, true), { dur: .8 }).anim, s13.drawLoop(U.orbit(10, 13, 2, true), { dur: .8, color: L1.T[1] }).anim);

  /* ---------------------------------------------------------------- 7.6  the first mystery solved: period five */
  const R5 = roots({ n: 5, oc: 1, dimOne: true, x: 520, y: 470 });
  const p5 = LP.tex(String.raw`\Phi_{5}(x) = x^{4}+x^{3}+x^{2}+x+1`, { x: FX, y: 260, size: 54 });
  const p510 = LP.tex(String.raw`\Phi_{5}(\cb{10}) = 11111`, { x: FX, y: 370, size: 60 });
  const big = LP.tex(String.raw`11111 = \cL{41}\times\cL{271}`, { x: FX, y: 530, size: 92 });
  const m41 = LP.tex(String.raw`\frac{1}{\cn{41}} = 0.\overline{\cL{02439}}`, { x: FX - 60, y: 700, size: 58 });
  const m271 = LP.tex(String.raw`\frac{1}{\cn{271}} = 0.\overline{\cL{00369}}`, { x: FX - 60, y: 875, size: 58 });
  const ticks = [m41, m271].map(m => LP.text('\u2713', { x: m.box().r + 50, y: m.props.y, size: 64, color: C.L, weight: 700 }));
  s.say('And the first mystery? Period five. {@f}The fifth layer, at ten, is eleven thousand one hundred eleven. {@w}Which is forty-one times two hundred seventy-one. {@u}A number has only one factorization into primes. So these are all the primes of period five. {@e}For ever.');
  s.play(LP.fadeOut(R6, fac, valsT[1], valsT[2], valsT[3], valsT[6], prod, split, sfr, s7, s13, { dur: .6 }));
  s.play(LP.create(R5, { dur: 1.2 }), LP.write(p5).delay(.4));
  s.at('f'); s.play(LP.write(p510));
  s.at('w'); s.play(LP.write(big, { dur: 1.2 }));
  s.at('u'); s.play(LP.fadeIn(m41, { from: 'down' }), LP.fadeIn(m271, { from: 'down' }).delay(.3));
  s.at('e'); s.play(LP.growIn(ticks, { lag: .3 }), LP.indicate(big, { color: C.L, scale: 1.08, dur: 1.2 }));
  s.wait(2);

  /* ---------------------------------------------------------------- 7.7  why p sits in layer k */
  const slabs = LP.custom((ctx, q) => { const A = ctx.globalAlpha; [1, 2, 3, 6].forEach((k, i) => { const y = 760 - i * 150 - 540, u = U.stag(q._draw, i, 4, 2); if (u <= 0) return; ctx.globalAlpha = A * u; const hot = k === 3 ? q.hot3 : k === 6 ? q.hot6 : 0; g.panel(ctx, -280, y - 55, 560, 110, { r: 18, fill: U.mix(U.rgba(C.panel2, .8), U.rgba(k === 3 ? C.bad : C.L, .45), hot), stroke: OCOL[k], width: 3 }); g.tex(ctx, String.raw`\Phi_{${k}}(\cb{10}) = ${vals[k]}`, -150, y, 44, { color: OCOL[k] }); }); ctx.globalAlpha = A; }, { x: 520, y: 540, w: 600, h: 620, hot3: 0, hot6: 0 });
  const tok = L1.token('p, period 6', { x: 1000, y: 160, size: 38, stroke: C.n, color: C.n });
  const w3 = LP.tex(String.raw`\cn{p}\mid\Phi_{3}(\cb{10}) \;\Rightarrow\; \cn{p}\mid \cb{10}^{3}-1`, { x: FX, y: 430, size: 52 });
  const early = LP.text('home too early', { x: FX, y: 520, size: 40, color: C.bad });
  const sits = LP.text('<n>p</n> sits in layer <L>6</L>', { x: FX, y: 680, size: 48 });
  s.say('Let us be careful. {@i}If p has period k, it divides ten to the k, minus one, so it divides one of the layers. {@n}Not a lower layer d, for then the hand would have been home after d ticks. {@s}So p must sit in layer k.');
  s.play(LP.fadeOut(R5, p5, p510, big, m41, m271, ticks, { dur: .6 }));
  s.at('i'); s.play(LP.create(slabs, { dur: 1 }), LP.fadeIn(tok, { from: 'up' }).delay(.5));
  s.at('n'); s.play(LP.to(tok, { x: 760, y: 310 }, { dur: .8 }), LP.write(w3).delay(.4));
  s.play(LP.to(slabs, { hot3: 1 }, { dur: .3 }), LP.to(tok, { x: 1000, y: 200 }, { dur: .7, ease: 'outBack' }), LP.fadeIn(early));
  s.at('s'); s.play(LP.to(slabs, { hot3: 0 }, { dur: .3 }), LP.to(tok, { x: 760, y: 160 }, { dur: .8 }), LP.to(slabs, { hot6: 1 }, { dur: .5 }).delay(.6), LP.fadeIn(sits).delay(.6));

  /* ---------------------------------------------------------------- 7.8  intruders divide k */
  const q1 = LP.tex(String.raw`\Phi_{k}(\cb{10}) \;\Big|\; \frac{\cb{10}^{k}-1}{\cb{10}^{e}-1} = 1+\cb{10}^{e}+\cb{10}^{2e}+\cdots+\cb{10}^{k-e}`, { x: 960, y: 230, size: 50 });
  const q2 = LP.tex(String.raw`\equiv\; 1 + 1 + 1 + \cdots + 1 \;=\; \tfrac{k}{e} \pmod{\cn{p}}`, { x: 960, y: 350, size: 50 });
  const q3 = LP.tex(String.raw`\Longrightarrow\quad \cn{p} \mid \tfrac{k}{e}, \;\text{ so } \cn{p}\mid k`, { x: 960, y: 460, size: 50 });
  const ex111 = LP.tex(String.raw`111 = \pt{t}{3}\cdot\pt{u}{37}`, { x: 760, y: 590, size: 64 });
  const exN = LP.text('<bad>3 divides k = 3</bad>:  an intruder', { x: 1300, y: 592, size: 38 });
  const stmt = LP.tex(String.raw`\cn{p} \text{ has period } \cL{k} \iff \cn{p}\mid\Phi_{\cL{k}}(\cb{10}) \text{ and } \cn{p}\nmid \cL{k}`, { x: 960, y: 760, size: 54 });
  const stB = LP.surround(stmt, { pad: 24, color: C.L });
  s.say('Conversely, can layer k hold a prime of smaller period e? {@d}Divide ten to the k, minus one, by ten to the e, minus one. {@q}The quotient is a sum of k over e terms, each congruent to one. {@p}So p divides k over e. {@o}The only intruders divide k, like the three in one hundred eleven.');
  s.play(LP.fadeOut(slabs, tok, w3, early, sits, { dur: .6 }));
  s.at('d'); s.play(LP.write(q1, { dur: 1.6 }));
  s.at('q'); s.play(LP.write(q2, { dur: 1.2 }));
  s.at('p'); s.play(LP.write(q3));
  s.at('o'); s.play(LP.write(ex111)); s.play(LP.recolor(ex111.part('t'), C.bad), LP.recolor(ex111.part('u'), C.L), LP.fadeIn(exN));
  s.play(LP.write(stmt, { dur: 1.3 }), LP.create(stB).delay(1));
  s.badge('PROVED');

  /* ---------------------------------------------------------------- 7.9  the dictionary: period in, primes out */
  const TAB = [[1, '9', '3'], [2, '11', '11'], [3, '111', '37  <bad>[3]</bad>'], [4, '101', '101'], [5, '11111', '41, 271'], [6, '91', '7, 13'], [7, '1111111', '239, 4649'], [8, '10001', '73, 137'], [9, '1001001', '333667  <bad>[3]</bad>'], [10, '9091', '9091'],
    [11, '11111111111', '21649, 513239'], [12, '9901', '9901'], [13, '1111111111111', '53, 79, 265371653'], [14, '909091', '909091'], [15, '90090991', '31, 2906161'], [16, '100000001', '17, 5882353'], [17, '11111111111111111', '2071723, 5363222357'], [18, '999001', '19, 52579'], [19, '1111111111111111111', '<L>itself: prime</L>'], [20, '99009901', '3541, 27961']];
  const TY0 = 250, RHh = 64, TOP = 290, BOT = 900;
  const table = LP.custom((ctx, q) => {
    const A = ctx.globalAlpha, d = clamp(q._draw * 1.3); ctx.globalAlpha = A * d;
    g.text(ctx, '<d>k</d>', 330 - 960, TY0 - 540, { size: 36, weight: 600 }); g.tex(ctx, String.raw`\Phi_{k}(\cb{10})`, 720 - 960, TY0 - 540, 40); g.text(ctx, 'primes of period <d>k</d>', 1370 - 960, TY0 - 540, { size: 36, weight: 600 });
    g.line(ctx, 260 - 960, TY0 + 30 - 540, 1700 - 960, TY0 + 30 - 540, { color: C.dim, width: 2.5 });
    ctx.save(); ctx.beginPath(); ctx.rect(240 - 960, TOP - 540, 1480, BOT - TOP); ctx.clip();
    TAB.forEach(([k, v, pr], i) => { const y = TOP + 34 + (i - q.scroll) * RHh; if (y < TOP - 40 || y > BOT + 40) return; const u = U.stag(d, i, 20, 4) * clamp((BOT - y) / 60) * clamp((y - TOP) / 30); const hi = q.hi.includes(k) ? q.hiA : 0; ctx.globalAlpha = A * u;
      if (hi > 0) { ctx.globalAlpha = A * hi; g.panel(ctx, 250 - 960, y - 30 - 540, 1460, 60, { r: 10, fill: U.rgba(C.L, .18), stroke: U.rgba(C.L, .7), width: 2 }); ctx.globalAlpha = A * u; }
      g.text(ctx, `<d>${k}</d>`, 330 - 960, y - 540, { size: 34, weight: 600 }); g.text(ctx, v, 720 - 960, y - 540, { size: 34, font: 'mono' }); g.text(ctx, pr, 1370 - 960, y - 540, { size: 34, color: C.n, font: 'mono' }); });
    ctx.restore(); ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1500, h: 760, scroll: 0, hi: [], hiA: 0 });
  s.say('Factoring these layers gives a dictionary: period in, primes out. {@f}Period four belongs to one hundred one, alone. {@e}Period eight to seventy-three and one hundred thirty-seven. {@n}And period nineteen has a single owner: the number written with nineteen ones. {@p}It is prime.');
  s.play(LP.fadeOut(q1, q2, q3, ex111, exN, stmt, stB, { dur: .6 }));
  s.play(LP.create(table, { dur: 1.6 }));
  s.badge('COMPUTED', 'every factor tested');
  s.at('f'); s.play(LP.to(table, { hi: [4], hiA: 1 }, { dur: .5 }));
  s.at('e'); s.play(LP.to(table, { hiA: 0 }, { dur: .2 })); s.play(LP.to(table, { hi: [8], hiA: 1 }, { dur: .4 }));
  s.at('n', -.4); s.play(LP.to(table, { hiA: 0 }, { dur: .2 }), LP.to(table, { scroll: 10 }, { dur: 1.6 }));
  s.play(LP.to(table, { hi: [19], hiA: 1 }, { dur: .4 }));
  s.at('p'); s.play(LP.indicate(table, { color: null, scale: 1.02 }));

  /* ---------------------------------------------------------------- 7.10  Kamada's tables: two kinds of unresolved entries */
  const strip = LP.custom((ctx, q) => {
    const A = ctx.globalAlpha, N = 26; ctx.globalAlpha = A * clamp(q._draw * 1.5);
    for (let i = 0; i < N; i++) { const z = i / N, sc = 1 / (1 + z * 4 * q.depth); const y = (-330 + i * 60) * sc * .8 + 40, w = 1500 * sc, h = 38 * sc; ctx.globalAlpha = A * clamp(q._draw * 2) * (1 - z * .6); const sp = (i * 37) % 11; g.panel(ctx, -w / 2, y - h / 2, w * .1, h, { r: 4, fill: U.rgba(C.d, .5) }); g.panel(ctx, -w / 2 + w * .12, y - h / 2, w * (.25 + sp * .03), h, { r: 4, fill: U.rgba(C.dim, .45) }); g.panel(ctx, -w / 2 + w * (.4 + sp * .03), y - h / 2, w * .3, h, { r: 4, fill: U.rgba(C.n, .25) }); }
    ctx.globalAlpha = A;
  }, { x: 960, y: 380, w: 1600, h: 620, depth: 0 });
  const rowC = LP.text('<b>C</b>  composite cofactor', { x: 330, y: 650, size: 40, anchor: 'l', bg: U.rgba(C.panel2, .95), pad: 16 });
  const rowP = LP.text('<b>P</b>  probable prime', { x: 330, y: 800, size: 40, anchor: 'l', bg: U.rgba(C.panel2, .95), pad: 16 });
  const tg = (str, x, y, col) => LP.text(str, { x, y, size: 32, color: col, bgStroke: col, bg: U.rgba(col, .12), pad: 12, anchor: 'l' });
  const tC1 = tg('period k: known', 900, 650, C.L), tC2 = tg('composite: known', 1220, 650, C.bad), tC3 = tg('factors: unknown', 1530, 650, C.n);
  const tP1 = tg('period k: known', 900, 800, C.L), tP2 = tg('passes every test', 1220, 800, C.base), tP3 = tg('proof: open', 1530, 800, C.n);
  s.say('Makoto Kamada keeps large public tables of such factorizations: a dictionary of periods. {@u}For large k, two kinds of entries remain unresolved. {@c}Some factors are known to be composite, but nobody has split them yet. {@p}Others pass every test of primality, but no proof is known. {@b}In both cases the period is known exactly. {@l}Lecture two lives in that strange situation.');
  s.play(LP.to(table, { opacity: 0, scale: .6 }, { dur: 1.2 }), LP.create(strip, { dur: 1.2 }).delay(.4), LP.to(strip, { depth: 1 }, { dur: 2.5 }).delay(.6));
  s.badge('LITERATURE', "Kamada's tables");
  s.at('c'); s.play(LP.fadeIn(rowC, { from: 'left' }), LP.fadeIn(tC2, tC3, { lag: .4 }).delay(.5));
  s.at('p'); s.play(LP.fadeIn(rowP, { from: 'left' }), LP.fadeIn(tP2, tP3, { lag: .4 }).delay(.5));
  s.at('b'); s.play(LP.fadeIn(tC1, tP1, { scale: 1.3, lag: .2 }));
  s.at('l'); s.play(LP.indicate([tC1, tP1], { color: C.L, scale: 1.1 }));

  /* ---------------------------------------------------------------- 7.11  Bang and Zsigmondy: a new prime for every k */
  const cells = LP.grid({ rows: 20, cols: 100, cell: 13, gap: 2, x: 960, y: 520, k: 0, r: 2, fill: (i, j, k) => (i * 100 + j) < k ? C.L : C.panel2 });
  const kc = LP.counter({ x: 960, y: 220, size: 64, value: 0, prefix: 'k \u2264 ', color: C.L });
  const bz = LP.text('For every <d>k</d> \u2265 1 some prime has period exactly <d>k</d> in base <base>10</base>.', { x: 960, y: 760, size: 42 });
  const foot = LP.text('in base <base>2</base>, <d>k</d> = 6 fails: $\\Phi_6(2)=3$, and 3 already has period 2', { x: 960, y: 850, size: 32, color: C.dim });
  s.say('Does every period have at least one prime of its own? {@y}In base ten, yes: that is a theorem of Bang and Zsigmondy. {@q}We quote it without proof. {@c}We checked the first two thousand layers: each one brings a new prime.');
  s.play(LP.fadeOut(table, strip, rowC, rowP, tC1, tC2, tC3, tP1, tP2, tP3, { dur: .6 }), LP.create(cells, { dur: .8 }).delay(.4));
  s.at('y'); s.play(LP.fadeIn(bz)); s.badge('LITERATURE', 'Bang, Zsigmondy');
  s.at('q'); s.play(LP.fadeIn(foot));
  s.at('c'); s.play(LP.fadeIn(kc), LP.to(cells, { k: 2000 }, { dur: 4, ease: 'in' }), LP.count(kc, 2000, { dur: 4, ease: 'in' }));
  L1.chip(s, 'COMPUTED', 'k \u2264 2000', 160);
  s.play(L1.toShelf(shelf, 4, [960, 520]));

  /* ---------------------------------------------------------------- activity 7: the layers of twelve */
  const tested = new Set();
  s.activity({
    id: 'layers-of-twelve', title: 'Build the layers of twelve', demoHeight: 420,
    prompt: 'The twelve 12th roots of unity sit on a dial. Run the hand of a point: how many ticks until it comes home? Each tested point drops into the tray of its order.',
    controls: [{ type: 'slider', id: 'j', label: 'point', min: 0, max: 11, value: 1 }, { type: 'buttons', id: 'act', label: 'trays', options: ['collect', 'clear'], value: 'collect' }],
    demo: (d, v) => {
      if (v.act === 'clear') tested.clear(); else tested.add(v.j);
      const ordOf = k => 12 / U.gcd(k, 12), L = ordOf(v.j);
      const RR = roots({ n: 12, R: 330, x: 480, y: 540, oc: 1, m: v.j, labs: U.range(12).map(String), labA: 1 }); d.add(RR);
      const ORD = [1, 2, 3, 4, 6, 12];
      ORD.forEach((k, i) => { const y = 140 + i * 145; d.add(LP.rect({ x: 1420, y, w: 760, h: 110, r: 16, stroke: OCOL[k], fill: U.rgba(C.panel, .7), width: 3 })); d.add(LP.text(`order ${k}`, { x: 1080, y, size: 50, color: OCOL[k], anchor: "l" })); const got = U.range(12).filter(j => tested.has(j) && ordOf(j) === k); d.add(LP.text(got.join('   '), { x: 1340, y, size: 56, weight: 700, anchor: 'l' })); });
      if (tested.size === 12) d.add(LP.text('$\\Phi_{12}(x) = x^4 - x^2 + 1$, and $\\Phi_{12}(10) = 9901$, a prime', { x: 960, y: 1030, size: 40, color: C.L }));
      d.play(LP.to(RR, { hk: L }, { dur: .45 * L + .2, ease: 'linear' }));
    },
    readout: v => `point <b>${v.j}</b> comes home after <L>${12 / U.gcd(v.j, 12)}</L> tick${12 / U.gcd(v.j, 12) > 1 ? 's' : ''} \u00b7 tested so far: ${tested.size} of 12`,
    check: { label: 'How many primes have period twelve?', answer: 1, right: 'One: 9901. You have seen these tray sizes before: 1, 1, 2, 2, 2, 4, the trays of the dial of 13.', wrong: 'Look at the layer: Phi_12(10) = 9901. Is it prime?' },
    reveal: 'Trays: 1: {0}; 2: {6}; 3: {4, 8}; 4: {3, 9}; 6: {2, 10}; 12: {1, 5, 7, 11}. In the Explorer: <m>explorer/index.html#cyclo&k=12</m>',
    hold: 1.5,
  });
});
