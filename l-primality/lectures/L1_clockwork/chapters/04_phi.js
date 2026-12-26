/* Chapter 4: good seats. The dial of 21 breaks into unequal loops; units and Euler's phi; Euler's theorem;
   phi of prime powers; the Chinese remainder theorem as a diagonal walk on a grid and a torus; phi is multiplicative. */
LP.chapter('04_phi', { title: "Good seats: Euler's phi", subtitle: 'the seats that can come home' }, s => {
  const { C, util: U, L1, g } = LP; const clamp = U.clamp, FX = L1.FX, TAU = Math.PI * 2;
  const shelf = L1.shelf(1); s.add(shelf);
  s.card({ hold: .3 });

  /* ---------------------------------------------------------------- 4.1  twenty-one breaks the rule */
  const d21 = L1.dial({ n: 21, R: 300 });
  const tape = L1.tape({ str: '047619', x: 1130, y: 300, cell: 64, ch: 82, size: 54 });
  const tl = LP.tex(String.raw`\tfrac{1}{\cn{21}} = 0.`, { x: 1110, y: 300, size: 52, anchor: 'r' });
  const bad = LP.tex(String.raw`20 \,/\, \cL{6} = 3.33\ldots`, { x: FX - 40, y: 440, size: 60 });
  const xmark = LP.text('\u2717', { x: FX + 230, y: 440, size: 72, color: C.bad, weight: 700 });
  const sizes = LP.text('loop sizes:  <L>6</L>, <dim>6, 6, 1, 1</dim>', { x: FX, y: 560, size: 44 });
  const L1s = [1, 10, 16, 13, 4, 19, 1], L2s = [2, 20, 11, 5, 8, 17, 2], L3s = [3, 9, 6, 18, 12, 15, 3];
  s.say('Now let us break it. {@t}Twenty-one is three times seven. Its dial has twenty seats besides zero, {@h}and the hand comes home after six ticks. {@b}But six does not divide twenty. So what became of our equal loops? {@e}Let us start the hand everywhere, and look.');
  s.play(LP.create(d21, { dur: 1 }), LP.fadeIn(tl));
  s.at('h'); s.play(d21.showHand(1, { dur: .3 }), d21.light([1], C.L));
  const r1 = d21.run(L1s, { per: .42, light: C.L, tape, ti: 0 }); s.play(r1.anim);
  s.at('b'); s.play(LP.write(bad)); s.play(LP.fadeIn(xmark, { scale: 1.6 }));
  s.at('e');
  const g2 = d21.drawLoop(L2s, { color: C.dim, dur: 1.1 }), g3 = d21.drawLoop(L3s, { color: C.dim, dur: 1.1 }), g7 = d21.drawLoop([7, 7], { color: C.dim, dur: .4 }), g14 = d21.drawLoop([14, 14], { color: C.dim, dur: .4 });
  s.play(LP.stagger(.5, g2.anim, g3.anim, g7.anim, g14.anim), d21.light(L2s.concat(L3s, [7, 14]), C.dim, { lag: .08 }), d21.hideHand());
  s.play(LP.fadeIn(sizes));

  /* ---------------------------------------------------------------- 4.2  share a factor, or coprime */
  const units = [1, 2, 4, 5, 8, 10, 11, 13, 16, 17, 19, 20];
  const lab1 = LP.text('<bad>share a factor with 21</bad>', { x: FX, y: 680, size: 42 });
  const lab2 = LP.text('<phi>coprime to 21</phi>', { x: FX, y: 760, size: 42 });
  s.say('Multiples of seven do not move at all: {@sv}seventy wraps around to seven. {@th}Multiples of three run in a loop of their own. {@sh}These seats share a factor with twenty-one, and no loop can carry them to one. {@g}The other seats behave perfectly: two loops of six.');
  s.play(LP.fadeOut(bad, xmark, { dur: .4 }));
  s.at('sv'); s.play(d21.light([7, 14], C.bad), d21.seatProp('ss', [7, 14], .7), LP.recolor(g7.path, C.bad), LP.recolor(g14.path, C.bad));
  s.at('th'); s.play(d21.light([3, 6, 9, 12, 15, 18], U.rgba(C.bad, .55)), LP.to(g3.path, { color: U.rgba(C.bad, .6), segc: new Array(6).fill(U.rgba(C.bad, .6)) }, { dur: .5 }));
  s.at('sh'); s.play(LP.fadeIn(lab1));
  s.at('g'); s.play(d21.light(units, C.phi, { lag: .05 }), LP.to(g2.path, { color: L1.T[1], segc: new Array(6).fill(L1.T[1]) }, { dur: .6 }), LP.fadeIn(lab2), LP.indicate([r1.path, g2.path], { color: null, scale: 1.04 }));

  /* ---------------------------------------------------------------- 4.3  units and phi */
  const cnt = LP.counter({ x: FX - 40, y: 380, value: 0, size: 110, color: C.phi, anchor: 'r' });
  const phi21 = LP.tex(String.raw`\ph(\cn{21}) = 12`, { x: FX, y: 380, size: 84 });
  const def = LP.tex(String.raw`\ph(\cn{n}) = \#\{\,1\le a\le \cn{n} : \gcd(a,\cn{n})=1\,\}`, { x: FX, y: 540, size: 52 });
  const rings = L1.twoRings({ n: 21, seats: units, m: 10, x: 520, y: 500, Rin: 190, Rout: 320, dr: 23, size: 28, litColor: C.phi });
  s.say('These good seats are called units. {@c}They are the numbers you can cancel, or divide by, modulo n. {@p}Their number is Euler\'s phi function: phi of twenty-one is twelve. {@w}And on the units, everything we proved for primes works word for word: {@s}the shuffling, the cancelling, the equal loops.');
  s.play(LP.fadeOut(lab1, lab2, sizes, tape, tl, g3.path, g7.path, g14.path, { dur: .5 }), d21.seatProp('so', [0, 3, 6, 7, 9, 12, 14, 15, 18], 0, { lag: .04 }));
  s.at('c'); s.play(LP.fadeIn(cnt), LP.stagger(.22, units.map((u, i) => LP.par(d21.pulseSeat(u, { dur: .4 }), LP.count(cnt, i + 1, { dur: .2 })))));
  s.at('p'); s.play(LP.fadeOut(cnt, { dur: .3 }), LP.write(phi21));
  s.play(LP.write(def, { dur: 1.2 }));
  s.at('w'); s.play(LP.fadeOut(d21, { dur: .5 }), LP.create(rings, { dur: .8 }).delay(.3));
  s.at('s'); s.play(LP.to(rings, { k: 12 }, { dur: 3.2, ease: 'linear' }));

  /* ---------------------------------------------------------------- 4.4  Euler's theorem */
  const fe = LP.tex(String.raw`\cb{a}^{\pt{e}{\cn{p}-1}} \equiv 1 \pmod{\pt{m}{\cn{p}}}`, { x: FX, y: 380, size: 84 });
  const eu = LP.tex(String.raw`\cb{a}^{\pt{e}{\ph(\cn{n})}} \equiv 1 \pmod{\pt{m}{\cn{n}}}`, { x: FX, y: 380, size: 84 });
  const ebox = LP.surround(eu, { pad: 26, color: C.phi });
  const ecap = LP.text("Euler's theorem  \u00b7  <base>a</base> coprime to <n>n</n>", { x: FX, y: 510, size: 36, color: C.dim });
  const Ld = LP.tex(String.raw`\cL{L}_{\cb{b}}(\cn{n}) \mid \ph(\cn{n})`, { x: FX, y: 650, size: 72 });
  const ex = LP.tex(String.raw`\cL{6} \mid 12`, { x: FX, y: 770, size: 60, color: C.dim });
  s.say('The same proof gives Euler\'s theorem: {@e}for a coprime to n, a to the power phi of n is congruent to one, modulo n. {@L}So the period of one over n divides phi of n. {@p}For a prime, every seat is good, phi is p minus one, and we are back at Fermat.');
  s.play(LP.fadeOut(phi21, def, { dur: .5 }), LP.write(fe, { dur: 1 }));
  s.at('e'); s.play(LP.morph(fe, eu, { dur: 1.2 })); s.play(LP.create(ebox), LP.fadeIn(ecap));
  s.badge('PROVED');
  s.at('L'); s.play(LP.write(Ld)); s.play(LP.fadeIn(ex));
  s.at('p'); s.play(LP.indicate(eu.part('e'), { color: C.n, scale: 1.25, dur: 1.2 }));

  /* ---------------------------------------------------------------- 4.5  phi of a prime power: cross out */
  const g25 = LP.grid({ rows: 5, cols: 5, cell: 104, gap: 10, x: 520, y: 520, r: 10, k: 0, labelSize: 44,
    fill: (i, j, k) => k < .5 ? C.panel2 : j === 4 ? U.rgba(C.bad, .25) : U.mix(C.panel2, C.phi, clamp(k - .5) * 2 * .75), label: (i, j) => String(5 * i + j + 1) });
  const strike = LP.line([520 + 2 * 114, 520 - 300], [520 + 2 * 114, 520 + 300], { color: C.bad, width: 7 });
  const p25 = LP.tex(String.raw`\ph(\cn{25}) = 25 - 5 = 20`, { x: FX, y: 330, size: 64 });
  const ppk = LP.tex(String.raw`\ph(\cn{p}^{k}) = \cn{p}^{k} - \cn{p}^{k-1} = \cn{p}^{k-1}(\cn{p}-1)`, { x: FX, y: 480, size: 58 });
  const p27 = LP.tex(String.raw`\ph(\cn{27}) = 27 - 9 = 18`, { x: FX, y: 610, size: 46, color: C.dim });
  const rowsNote = LP.text('<n>p</n> columns, $p^{k-1}$ rows, last column struck', { x: FX, y: 720, size: 34, color: C.dim });
  s.say('How do we find phi without inspecting every seat? {@pp}For a prime power, cross out. {@w}Write one to twenty-five in rows of five. {@o}Only multiples of five share a factor: one per row. {@t}Twenty-five minus five is twenty. {@g}In general, p to the k, minus p to the k minus one.');
  s.play(LP.fadeOut(rings, fe, eu, ebox, ecap, Ld, ex, { dur: .6 }), LP.create(g25, { dur: 1.4 }).delay(.4));
  s.at('o'); s.play(LP.create(strike, { dur: .7 }), LP.to(g25, { k: 1.5 }, { dur: 1.2 }));
  s.at('t'); s.play(LP.write(p25));
  s.at('g'); s.play(LP.write(ppk, { dur: 1.3 })); s.play(LP.fadeIn(p27), LP.fadeIn(rowsNote));
  s.badge('PROVED');

  /* ---------------------------------------------------------------- 4.6  the Chinese remainder theorem: a diagonal walk */
  const GX = 1050, GY = 300, CS = 130, GR = 3, GC = 5;
  const crt = LP.custom((ctx, q) => {
    const A = ctx.globalAlpha, ox = GX - 960, oy = GY - 540, W = GC * CS, H = GR * CS, d = clamp(q._draw * 1.5);
    for (let r = 0; r < GR; r++) for (let c = 0; c < GC; c++) {
      const x = ox + c * CS, y = oy + r * CS; let fill = U.rgba(C.panel2, .8);
      const gone = (r === 0 || c === 0) ? q.strike : 0; const isU = r && c;
      if (isU && q.unit > 0) fill = U.mix(fill, U.rgba(C.phi, .55), q.unit); if (gone > 0) fill = U.mix(fill, U.rgba(C.bad, .3), gone);
      ctx.globalAlpha = A * d * (1 - .6 * gone); g.panel(ctx, x + 4, y + 4, CS - 8, CS - 8, { r: 12, fill, stroke: U.rgba(C.dim, .6), width: 2 });
    }
    ctx.globalAlpha = A * d;
    for (let r = 0; r < GR; r++) g.text(ctx, String(r), ox - 34, oy + r * CS + CS / 2, { size: 32, color: C.dim });
    for (let c = 0; c < GC; c++) g.text(ctx, String(c), ox + c * CS + CS / 2, oy - 30, { size: 32, color: C.dim });
    g.text(ctx, '<dim>row:</dim> x mod <n>3</n>', ox - 34, oy + H + 44, { size: 32, anchor: 'l' }); g.text(ctx, '<dim>column:</dim> x mod <n>5</n>', ox + W, oy + H + 44, { size: 32, anchor: 'r' });
    for (let x = 0; x < 15; x++) { if (q.k < x - .02) break; const r = x % 3, c = x % 5; const gone = (r === 0 || c === 0) ? q.strike : 0; ctx.globalAlpha = A * clamp((q.k - x + .1) * 4) * (1 - .7 * gone); const hot = q.hot === x ? q.hotA : 0; g.text(ctx, String(x), ox + c * CS + CS / 2, oy + r * CS + CS / 2, { size: 50, weight: 700, color: hot ? U.mix(C.text, C.n, hot) : C.text }); }
    if (q.mixA > 0) { ctx.globalAlpha = A * q.mixA; [[1, 0], [0, 1]].forEach(([r, c]) => g.panel(ctx, ox + c * CS + 6, oy + r * CS + 6, CS - 12, CS - 12, { r: 12, fill: null, stroke: C.base, width: 5 })); }
    if (q.tgtA > 0) { ctx.globalAlpha = A * q.tgtA; g.panel(ctx, ox + 4 * CS + 6, oy + 2 * CS + 6, CS - 12, CS - 12, { r: 12, fill: U.rgba(C.n, .25 * q.tgtFill), stroke: C.n, width: 5 }); }
    if (q.k > 0 && q.k < 15 && q.tok > 0) { // the token, with a ghost when it wraps
      const x = Math.floor(q.k), u = LP.ease.inOut(q.k - x), r = x % 3, c = x % 5; const px = ox + (c + .5 + u) * CS, py = oy + (r + .5 + u) * CS;
      ctx.save(); ctx.beginPath(); ctx.rect(ox, oy, W, H); ctx.clip(); ctx.globalAlpha = A * q.tok;
      for (const [sx, sy] of [[0, 0], [-W, 0], [0, -H], [-W, -H]]) g.dot(ctx, px + sx, py + sy, 16, C.n, 1.2);
      ctx.restore();
    }
    ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1920, h: 1080, k: 0, tok: 1, strike: 0, unit: 0, mixA: 0, tgtA: 0, tgtFill: 0, hot: -1, hotA: 0 });
  const d15 = L1.dial({ n: 15, R: 290 });
  s.say('For different primes we need a beautiful old idea: {@c}the Chinese remainder theorem. {@g}Draw a grid with three rows and five columns, {@w}and walk diagonally, one down and one to the right, wrapping at the edges. {@x}Step number x lands in row x modulo three, column x modulo five.');
  s.play(LP.fadeOut(g25, strike, p25, ppk, p27, rowsNote, { dur: .6 }));
  s.at('c'); s.play(LP.create(d15, { dur: 1 }));
  s.at('g'); s.play(LP.create(crt, { dur: 1 }), d15.showHand(0, { dur: .4 }));
  s.at('w'); s.play(LP.to(crt, { k: 4.99 }, { dur: 4.2, ease: 'linear' }), LP.to(d15.hand, { pos: 4.99 }, { dur: 4.2, ease: 'linear' }), d15.light([0, 1, 2, 3, 4], C.n, { lag: 4.2 / 5 }));
  s.at('x'); s.play(LP.to(crt, { k: 7 }, { dur: 1.8, ease: 'linear' }), LP.to(d15.hand, { pos: 7 }, { dur: 1.8, ease: 'linear' }), d15.light([5, 6, 7], C.n, { lag: .6 }));

  /* ---------------------------------------------------------------- 4.7  every cell exactly once; the torus */
  const TC = [1400, 520];
  const torus = LP.custom((ctx, q) => {
    const A = ctx.globalAlpha, r = q.roll, a = clamp(r), b = clamp(r - 1); const W = U.lerp(GC * CS, 2 * Math.PI * 230, b), H = U.lerp(GR * CS, 2 * Math.PI * 90, a);
    const cx = U.lerp(GX + GC * CS / 2, TC[0], a) - 960, cy = U.lerp(GY + GR * CS / 2, TC[1], a) - 540; const tau = U.lerp(0, 1.05, b), sp = q.spin;
    const P = (u, v) => { let X = W * (u - .5), Y, Z; if (a < 1e-3) { Y = H * (v - .5); Z = 0; } else { const rho = H / (2 * Math.PI * a), ph = 2 * Math.PI * a * (v - .5); Y = rho * Math.sin(ph); Z = rho * Math.cos(ph) - rho; }
      if (b > 1e-3) { const Rb = W / (2 * Math.PI * b), ps = 2 * Math.PI * b * (u - .5) + sp; const X2 = (Rb - Z) * Math.sin(ps), Z2 = Rb - (Rb - Z) * Math.cos(ps) - Rb * b; X = X2; Z = Z2; }
      return [cx + X, cy + Y * Math.cos(tau) - Z * Math.sin(tau), Y * Math.sin(tau) + Z * Math.cos(tau)]; };
    const seg = (pts, col, w) => { for (let i = 1; i < pts.length; i++) { const [x0, y0, z0] = pts[i - 1], [x1, y1, z1] = pts[i]; const z = (z0 + z1) / 2; const al = clamp(.55 + z / 300, .18, 1); ctx.globalAlpha = A * al; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); } };
    for (let c = 0; c <= GC; c++) seg(U.range(41).map(i => P(c / GC, i / 40)), U.rgba(C.dim, .9), 2);
    for (let rr = 0; rr <= GR; rr++) seg(U.range(81).map(i => P(i / 80, rr / GR)), U.rgba(C.dim, .9), 2);
    const th = []; for (let i = 0; i <= 600; i++) { const x = 15 * i / 600; const u = ((x + .5) / 5) % 1, v = ((x + .5) / 3) % 1; th.push([u, v]); }
    let cur = []; for (let i = 0; i < th.length; i++) { if (i && (Math.abs(th[i][0] - th[i - 1][0]) > .5 || Math.abs(th[i][1] - th[i - 1][1]) > .5)) { if (b < .999) { seg(cur, C.n, 4); cur = []; } } cur.push(P(th[i][0], th[i][1])); } seg(cur, C.n, 4);
    for (let x = 0; x < 15; x++) { const [px, py, pz] = P((x % 5 + .5) / 5, (x % 3 + .5) / 3); ctx.globalAlpha = A * clamp(.6 + pz / 300, .25, 1); g.dot(ctx, px, py, 7, C.n); }
    ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1920, h: 1080, roll: 0, spin: 0 });
  const once = LP.tex(String.raw`\cn{3} \mid x-y,\;\; \cn{5}\mid x-y \;\Longrightarrow\; \cn{15} \mid x-y`, { x: 520, y: 540, size: 50 });
  s.say('Can a cell be hit twice? {@d}If two numbers shared a cell, their difference would be a multiple of three and of five, hence of fifteen. Too large. {@f}So fifteen steps fill fifteen cells, each exactly once. {@t}Glue the edges, and one single thread covers a doughnut.');
  s.at('d'); s.play(LP.fadeOut(d15, { dur: .6 }), LP.write(once, { dur: 1.4 }).delay(.4));
  s.at('f'); s.play(LP.to(crt, { k: 15 }, { dur: 3.4, ease: 'linear' }));
  s.badge('PROVED');
  s.at('t', -.5); s.play(LP.to(crt, { _fade: 0 }, { dur: .4 }), LP.fadeIn(torus, { dur: .3 }));
  s.play(LP.to(torus, { roll: 2 }, { dur: 2.8, ease: 'inOut' }));
  s.start(LP.to(torus, { spin: Math.PI / 2 }, { dur: 3, ease: 'inOut' }));

  /* ---------------------------------------------------------------- 4.8  the way back: mixers */
  const mx = LP.tex(String.raw`\pt{a}{2}\cdot\pt{m1}{\cb{10}} + \pt{b}{4}\cdot\pt{m2}{\cb{6}} = 44 \equiv \pt{r}{\cn{14}} \pmod{15}`, { x: 520, y: 400, size: 54 });
  const gl = LP.tex(String.raw`x \equiv \cb{10}\,a + \cb{6}\,b \pmod{15}`, { x: 520, y: 560, size: 50 });
  const gc = LP.tex(String.raw`\text{for } x\equiv a \!\!\pmod{3},\; x\equiv b \!\!\pmod{5}`, { x: 520, y: 640, size: 40, color: C.dim });
  const chk = LP.tex(String.raw`\cn{14} = 3\cdot4+2 = 5\cdot2+4`, { x: 520, y: 760, size: 46 });
  const cellC = (r, c) => [GX + (c + .5) * CS, GY + (r + .5) * CS];
  const copies = [...[0, 1].map(() => L1.token(10, { stroke: C.base, size: 40 })), ...[0, 1, 2, 3].map(() => L1.token(6, { stroke: C.base, size: 40 }))];
  copies.forEach((t, i) => { const [x, y] = i < 2 ? cellC(1, 0) : cellC(0, 1); t.set({ x, y, opacity: 0 }); });
  s.say('So a number modulo fifteen is just a pair of remainders. {@r}And the way back has a recipe. {@t}Ten has the remainders one, zero. {@s}Six has zero, one. {@p}For the pair two, four, take two tens and four sixes: forty-four. {@m}Modulo fifteen, fourteen.');
  s.play(LP.to(torus, { roll: 0, spin: 0 }, { dur: 2.6, ease: 'inOut' }), LP.fadeOut(once, { dur: .5 }));
  s.play(LP.to(crt, { _fade: 1 }, { dur: .4 }), LP.fadeOut(torus, { dur: .4 }));
  s.at('r'); s.play(LP.write(gl), LP.fadeIn(gc).delay(.4));
  s.at('t'); s.play(LP.to(crt, { mixA: 1, hot: 10, hotA: 1 }, { dur: .6 }));
  s.at('s'); s.play(LP.to(crt, { hot: 6 }, { dur: .3 }), LP.to(crt, { tgtA: 1 }, { dur: .5 }).delay(.6), LP.to(crt, { tgtFill: 1 }, { dur: .6, ease: 'thereBack' }).delay(1.1));
  s.at('p');
  s.play(LP.stagger(.18, copies.map((t, i) => LP.seq(LP.to(t, { opacity: 1 }, { dur: .15 }), LP.to(t, { x: 140 + i * 72, y: 260, scale: .8 }, { dur: .7 })))));
  s.play(LP.write(mx, { dur: 1.2 }), LP.fadeOut(copies, { dur: .6 }).delay(.6));
  s.at('m'); s.play(LP.to(crt, { tgtFill: 1, hot: 14, hotA: 1 }, { dur: .6 }), LP.indicate(mx.part('r'), { color: C.n, scale: 1.3 }));
  s.play(LP.write(chk));

  s.activity({
    id: 'find-the-cell', title: 'Find the cell',
    prompt: 'The grid is covered. Mix the two <base>mixers</base> to reach the yellow target cell: choose how many of mixer 1 and of mixer 2. Then: would this work on a 4 by 6 grid?',
    controls: [
      { type: 'buttons', id: 'g', label: 'grid', options: ['3 \u00d7 5', '4 \u00d7 7', '4 \u00d7 6'], value: '3 \u00d7 5' },
      { type: 'stepper', id: 'a', label: 'mixer 1', min: 0, max: 6, value: 0 },
      { type: 'stepper', id: 'b', label: 'mixer 2', min: 0, max: 6, value: 0 },
    ],
    demo: (d, v) => {
      const [R, Cc] = v.g === '3 \u00d7 5' ? [3, 5] : v.g === '4 \u00d7 7' ? [4, 7] : [4, 6]; const N = R * Cc, cs = Math.min(230, 1500 / Cc, 860 / R), x0 = 960 - Cc * cs / 2, y0 = 560 - R * cs / 2;
      const M1 = U.range(N).find(x => x % R === 1 && x % Cc === 0), M2 = U.range(N).find(x => x % R === 0 && x % Cc === 1);
      const tgt = R === 3 ? [2, 4] : [3, 5]; const coprime = U.gcd(R, Cc) === 1; const x = coprime ? (v.a * M1 + v.b * M2) % N : null;
      const reach = new Set(); for (let t = 0; t < N; t++) reach.add(`${t % R},${t % Cc}`);
      const cells = LP.custom((ctx, q) => { for (let r = 0; r < R; r++) for (let c = 0; c < Cc; c++) { const X = x0 + c * cs - 960, Y = y0 + r * cs - 540; const val = U.range(N).find(t => t % R === r && t % Cc === c); const isT = coprime && r === tgt[0] && c === tgt[1]; const hit = coprime && x !== null && x % R === r && x % Cc === c; const mix = coprime && (val === M1 || val === M2);
        const fill = !coprime ? (reach.has(`${r},${c}`) && val !== undefined && val < N * q.k / 1 ? U.rgba(C.n, .45) : C.panel2) : hit ? (isT ? U.rgba(C.L, .6) : U.rgba(C.base, .4)) : isT ? U.rgba(C.n, .3) : C.panel2;
        g.panel(ctx, X + 4, Y + 4, cs - 8, cs - 8, { r: 10, fill, stroke: mix ? C.base : isT ? C.n : U.rgba(C.dim, .6), width: mix || isT ? 5 : 2 });
        const show = mix || hit || (!coprime && val !== undefined && val < N * q.k); if (show && val !== undefined) g.text(ctx, String(val), X + cs / 2, Y + cs / 2, { size: cs * .38, weight: 700 }); } }, { x: 960, y: 540, w: 1920, h: 1080, k: 0 });
      d.add(cells); if (!coprime) d.play(LP.to(cells, { k: 1 }, { dur: 3, ease: 'linear' }));
    },
    readout: v => { const [R, Cc] = v.g === '3 \u00d7 5' ? [3, 5] : v.g === '4 \u00d7 7' ? [4, 7] : [4, 6]; if (U.gcd(R, Cc) !== 1) return `<bad>4 and 6 share the factor 2: the diagonal walk reaches only 12 of the 24 cells, and there are no mixers.</bad>`; const N = R * Cc; const M1 = U.range(N).find(x => x % R === 1 && x % Cc === 0), M2 = U.range(N).find(x => x % R === 0 && x % Cc === 1); const x = (v.a * M1 + v.b * M2) % N; const tgt = R === 3 ? [2, 4] : [3, 5]; const ok = x % R === tgt[0] && x % Cc === tgt[1];
      return `${v.a}\u00b7<base>${M1}</base> + ${v.b}\u00b7<base>${M2}</base> = ${v.a * M1 + v.b * M2} \u2261 <n>${x}</n> (mod ${N}): row ${x % R}, column ${x % Cc}` + (ok ? '  <L>\u2713 target!</L>' : ''); },
    choices: ['yes', 'no'], answer: 1,
    feedback: ['Press the 4 \u00d7 6 grid: the walk returns after 12 steps and half of the cells stay empty.', 'Right: 4 and 6 share the factor 2. The theorem needs coprime sides.'],
    hold: 1.5,
  });

  /* ---------------------------------------------------------------- 4.9  phi is multiplicative */
  const f1 = LP.tex(String.raw`\ph(\cn{15}) = \ph(\cn{3})\,\ph(\cn{5}) = 2\cdot 4 = 8`, { x: 520, y: 400, size: 56 });
  const f2 = LP.tex(String.raw`\ph(mn) = \ph(m)\,\ph(n) \quad \text{if } \gcd(m,n)=1`, { x: 520, y: 540, size: 48 });
  const f3 = LP.tex(String.raw`\ph(\cn{n}) = \prod_{\cn{p}^{k}\,\|\,\cn{n}} \cn{p}^{k-1}(\cn{p}-1)`, { x: 520, y: 700, size: 56 });
  s.say('Now phi is easy. {@c}A number is coprime to fifteen when it avoids row zero and column zero. {@s}Strike them out. {@t}Two rows times four columns remain: eight units. {@m}So phi multiplies, whenever the two factors have no prime in common. {@a}With prime powers, that gives phi of every number.');
  s.play(LP.fadeOut(mx, gl, gc, chk, { dur: .5 }), LP.to(crt, { mixA: 0, tgtA: 0, hotA: 0 }, { dur: .5 }));
  s.at('s'); s.play(LP.to(crt, { strike: 1 }, { dur: 1 }));
  s.at('t'); s.play(LP.to(crt, { unit: 1 }, { dur: .8 }), LP.write(f1, { dur: 1.2 }));
  s.at('m'); s.play(LP.write(f2, { dur: 1.2 }));
  s.badge('PROVED');
  s.at('a'); s.play(LP.write(f3, { dur: 1.2 }));
  s.play(L1.toShelf(shelf, 1, [1375, 495]));
});
