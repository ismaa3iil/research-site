/* Chapter 2: recap of periods, Fermat, lambda and the index d_lambda; the lambda spectrum turns into the row axis. */
LP.chapter('02_recap', { title: 'Recap: periods, Fermat, lambda', subtitle: 'and the index d\u03bb' }, s => {
  const { C, util: U, g } = LP; const L6 = LP.L6;
  s.card({ hold: .4 });
  s.title('Recap');

  /* ---- 2.1  one seventh */
  const div = LP.division({ n: 7, num: 1, steps: 12, x: 960, y: 300, size: 64, cell: 76 });
  const clock = LP.clock({ n: 7, R: 190, x: 560, y: 720, labels: 'out', size: 34 });
  const f10 = LP.tex(String.raw`\cb{10}^{\cL{6}} \equiv 1 \pmod{\cn{7}}`, { x: 1340, y: 720, size: 84 });
  const per = LP.text('period <L>L = 6</L>', { x: 1340, y: 850, size: 44 });
  s.say('A quick recap for anyone joining here. {@div}One seventh in decimals repeats the block {d:142857}, forever. {@len}The length of that block, six, is the period L. {@clk}It is the number of steps until ten to the power L is congruent to one, modulo seven.');
  s.play(LP.fadeIn(div, { dur: .5 }), div.to({ k: 2 }, { dur: 1.6 }));
  s.play(div.to({ k: 12 }, { dur: 4, ease: 'linear' }), { at: 'div', offset: -.3 });
  s.play(div.to({ cycle: 1 }, { dur: 1.2 }), { at: 'len', offset: -.3 });
  s.play(LP.create(clock, { dur: 1 }), { at: 'clk', offset: -.6 });
  s.play(clock.walk([1, 3, 2, 6, 4, 5, 1], { per: .5, color: C.base }));
  s.play(LP.write(f10), LP.fadeIn(per).delay(.5));

  /* ---- 2.2  Fermat and the chain L | lambda | phi */
  s.say('For a prime p, {@fer}Fermat\'s little theorem says the period always divides p minus one. {@comp}For a composite n, the longest period any base can have is lambda of n, Carmichael\'s function, {@exp}the exponent of the group of units.');
  s.play(LP.fadeOut(div, clock, per, { dur: .5 }), LP.to(f10, { x: 1500, y: 230, scale: .62 }, { dur: .8 }));
  const fer = LP.tex(String.raw`\cL{L} \mid \cn{p}-1`, { x: 560, y: 250, size: 84 });
  const bP = L6.badgeL('PROVED', "Fermat's little theorem", 340, 360);
  s.play(LP.write(fer), { at: 'fer' });
  s.play(LP.fadeIn(bP, { from: 'left' }));
  const rc = [[C.L, 70, 'L'], [C.lam, 135, '\u03bb'], [C.phi, 200, '\u03c6']].map(([c, r, l], i) => LP.circle({ x: 960, y: 640, r, stroke: c, width: 6, fill: U.rgba(c, .07) }));
  const rl = [[C.L, 0, 'L'], [C.lam, 103, '\u03bb'], [C.phi, 168, '\u03c6']].map(([c, r, l]) => LP.text(l, { x: 960, y: 640 - r, size: 44, color: c, weight: 700 }));
  s.play(LP.create(rc, { lag: .3, dur: .9 }), LP.fadeIn(rl, { lag: .3 }), { at: 'comp', offset: -.3 });
  s.wait(.3);
  const chain = LP.tex(String.raw`\pt{L}{\cL{L_{\cb{b}}(\cn{n})}} \mid \pt{l}{\lam(\cn{n})} \mid \pt{p}{\ph(\cn{n})}`, { x: 960, y: 640, size: 88 });
  const ps = ['L', 'l', 'p'].map(k => chain.part(k).box());
  s.play(...rc.map((c, i) => LP.to(c, { x: ps[i].cx, y: ps[i].cy, r: 22, opacity: 0 }, { dur: 1.2 })), ...rl.map((t, i) => LP.to(t, { x: ps[i].cx, y: ps[i].cy, opacity: 0 }, { dur: 1.2 })), LP.write(chain, { dur: 1.4 }).delay(.4));
  const ex = LP.tex(String.raw`\cn{561}:\quad \cL{L_{\cb{10}} = 16} \;\mid\; \clam{\lambda = 80} \;\mid\; \cphi{\varphi = 320}`, { x: 960, y: 840, size: 58 });
  s.play(LP.fadeIn(ex, { from: 'right' }), { at: 'exp' });
  s.play(LP.indicate(chain.part('l'), { color: C.lam, scale: 1.15 }));
  s.wait(1);

  /* ---- 2.3  the index d_lambda */
  s.say('A composite n fools the Fermat test in base b {@div}when its period divides n minus one. The quotient, n minus one over the period, {@idx}is the index. {@least}The smallest index any base can reach is d lambda of n.');
  s.play(LP.fadeOut(fer, bP, chain, ex, f10, ...rc, ...rl, { dur: .5 }));
  const ind = LP.tex(String.raw`\cd{d} = \dfrac{\cn{n}-1}{\cL{L_{\cb{b}}(\cn{n})}}`, { x: 960, y: 300, size: 76 });
  const dlf = LP.tex(String.raw`\cd{d_\lambda(\cn{n})} = \dfrac{\cn{n}-1}{\gcd\!\big(\cn{n}-1,\ \lam(\cn{n})\big)}`, { x: 960, y: 300, size: 76 });
  s.play(LP.write(ind));
  s.play(LP.indicate(ind.part([0, 1]), { color: C.d, scale: 1.4 }), { at: 'idx' });
  s.play(LP.morph(ind, dlf, { dur: 1.2 }), { at: 'least', offset: -.3 });
  const card = (x, txt) => LP.text(txt, { x, y: 560, size: 40, bg: U.rgba(C.panel, .95), bgStroke: U.rgba(C.lam, .6), pad: 26, align: 'center', lineHeight: 1.5 });
  const c91 = card(560, '<n>91</n> = 7 \u00b7 13\n$\\lambda(91) = \\clam{12}$,  $\\gcd(90, 12) = 6$\n$\\cd{d_\\lambda} = 90/6 = 15$');
  const c561 = card(1360, '<n>561</n> = 3 \u00b7 11 \u00b7 17\n$\\lambda(561) = \\clam{80}$,  $\\gcd(560, 80) = 80$\n$\\cd{d_\\lambda} = 560/80 = 7$');
  const nl = LP.numberLine({ x: 960, y: 830, len: 1500, min: 0, max: 40, step: 5, size: 30 });
  s.play(LP.fadeIn(c91, c561, { from: 'up', lag: .4, dur: .8 }));
  s.play(LP.create(nl, { dur: .8 }));
  const d7 = LP.dot({ x: nl.p(7)[0], y: nl.p(7)[1], r: 13, color: C.d, halo: 1, label: '561', labelSize: 30 }), d15 = LP.dot({ x: nl.p(15)[0], y: nl.p(15)[1], r: 13, color: C.d, halo: 1, label: '91', labelSize: 30 });
  s.play(LP.growIn(d15, d7, { lag: .3 }));

  /* ---- 2.4  the lambda spectrum */
  const H = [430, 26, 22, 34, 18, 30, 24, 27, 15, 22, 17, 21, 13, 19, 14, 17];
  const spec = LP.custom((ctx, p) => {
    const bw = 52, u = p._draw, A = ctx.globalAlpha;
    g.line(ctx, -8, 0, 16 * bw * Math.min(1, u * 1.5) + 8, 0, { color: C.dim, width: 3 });
    for (let i = 0; i < 16; i++) { const v = U.clamp(u * 1.6 - i * .04); if (v <= 0) continue; const h = H[i] * LP.ease.smooth(v) * p.hk; const x = i * bw + 6; ctx.fillStyle = i ? U.rgba(C.bad, .9) : C.n; g.rrect(ctx, x, -h, bw - 12, h, 6); ctx.fill();
      ctx.globalAlpha = A * U.clamp(v * 2) * p.labA; g.text(ctx, String(i + 1), x + (bw - 12) / 2, 30, { size: 28, color: i ? C.d : C.n, rot: -p.rot }); ctx.globalAlpha = A; }
    ctx.globalAlpha = A * p.txtA * U.clamp(u * 2 - 1); g.text(ctx, 'primes', 6 + (bw - 12) / 2, -H[0] - 30, { size: 34, color: C.n, weight: 700, rot: -p.rot }); g.text(ctx, 'composites: finite rows', 3.5 * bw, -90, { size: 30, color: C.bad, anchor: 'l', rot: -p.rot }); g.text(ctx, 'index  d\u03bb', 8 * bw, 66, { size: 32, color: C.d, rot: -p.rot }); ctx.globalAlpha = A;
  }, { x: 160, y: 820, w: 1700, h: 900, hk: 1, labA: 1, txtA: 1 });
  spec.localBox = p => ({ l: -10, t: -H[0] - 60, r: 16 * 52 + 10, b: 90 });
  const st = [['each row is finite', 'PROVED', 'Somer 1989'], ['rows d \u2264 64 complete', 'COMPUTED', 'paper A'], ['rows 65 to 128:\n18 open classes', 'COMPUTED', 'paper C']];
  const stT = st.map((q, i) => LP.text(q[0], { x: 1180, y: 330 + i * 190, size: 38, anchor: 'tl' }));
  const stB = st.map((q, i) => L6.badgeL(q[1], q[2], 1180, 330 + i * 190 + (i === 2 ? 120 : 72)));
  s.say('Primes have index one, and only primes. {@rows}Composite numbers sit in rows of index two, three, four and so on, {@fin}and each such row is finite: Somer\'s theorem. {@ear}The earlier lectures listed every row up to sixty-four, {@c}and the rows to one hundred twenty-eight but for eighteen open classes.');
  s.play(LP.fadeOut(dlf, c91, c561, nl, d7, d15, { dur: .5 }));
  s.play(LP.create(spec, { dur: 2.2 }));
  s.play(LP.fadeIn(stT[0], stB[0], { lag: .2 }), { at: 'fin', offset: -.2 });
  s.play(LP.fadeIn(stT[1], stB[1], { lag: .2 }), { at: 'ear' });
  s.play(LP.fadeIn(stT[2], stB[2], { lag: .2 }), { at: 'c' });
  s.wait(.4);

  /* the bar turns into the row axis of the next chapter */
  s.say('Today we add a second coordinate. {@turn}The index becomes the row, and a new number, j, gives the column.');
  s.play(LP.fadeOut(...stT, ...stB, { dur: .5 }));
  s.play(spec.to({ txtA: 0 }, { dur: .5 }), LP.fadeOut(s.titleMob, { dur: .5 }));
  s.play(spec.to({ rot: Math.PI / 2, x: 300, y: 170, scale: .85, hk: .2 }, { dur: 1.8 }), { at: 'turn', offset: -.8 });
  /* a faint Euler grid grows out of the new row axis: row d centre = 170 + .85 ((d - 1) 52 + 26) */
  const cs = 52 * .85, pre = L6.grid({ x: 318, y: 170 + .85 * 26 + cs * .5, D: 16, cs, dLab: 0, lab: 1, labSize: 30 });
  const jl = LP.text('a second coordinate:  column  <phi>j</phi>  \u2192', { x: 1430, y: 330, size: 42 });
  const rowl = LP.text('the index becomes the row  <d>d</d>  \u2193', { x: 1430, y: 430, size: 42 });
  const prl = LP.text('primes', { x: 380, y: 112, size: 34, color: C.n, weight: 700, anchor: 'l' });
  s.play(LP.create(pre, { dur: 1.6 }), LP.fadeIn(prl, rowl, { lag: .3 }));
  s.play(LP.fadeIn(jl, { from: 'left' }), pre.to({ hiCol: 3, hiColA: 1 }, { dur: .6 }));
  s.play(pre.to({ hiCol: 7, hiRow: 9, hiRowA: 1 }, { dur: .8 }));
});
