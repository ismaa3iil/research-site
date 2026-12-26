/* Chapter 5: Lehmer's column (phi(n) | n - 1), what is known, the three rules, the mod-3 argument (P2),
   column 2 (Ordowski), activity A3 "build a Lehmer number". */
LP.chapter('05_lehmer', { title: "Lehmer's column, and its neighbour", subtitle: '\u03c6(n) divides n \u2212 1 ?' }, s => {
  const { C, util: U, g } = LP; const L6 = LP.L6;
  s.card({ hold: .4 });

  /* ---- 5.1  column 1 */
  s.title("Lehmer's column");
  const grid = L6.grid({ x: 420, y: 200, D: 24, cs: 32, members: L6.gridMembers(), shown: 280, star: 1, band1: 0 });
  const lf = LP.tex(String.raw`\ph(\cn{n}) \mid \cn{n}-1\ ?`, { x: 1500, y: 330, size: 86 });
  const opB = L6.badgeL('OPEN', 'since 1932', 1320, 450);
  const lit = LP.text('D. H. Lehmer, 1932', { x: 1500, y: 560, size: 36, color: C.dim }); const litB = L6.badgeL('LITERATURE', 'as reported in paper D', 1270, 630);
  const spot = LP.circle({ r: 26, stroke: C.n, width: 4, fill: U.rgba(C.n, .15) }); { const [x, y] = grid.cellPt(2, 1); spot.set({ x, y }); }
  s.say('Back to the first column. {@col}A composite in column one would have phi of n dividing n minus one. {@yr}In {s:1932|nineteen thirty-two} Lehmer asked: does such a number exist? {@pr}Primes do it trivially. {@co}For composites, not a single example is known.');
  s.play(LP.create(grid, { dur: 1.4 }));
  s.play(grid.to({ band1: 1 }, { dur: .8 }), LP.write(lf), { at: 'col', offset: -.3 });
  s.play(LP.fadeIn(lit, litB, { lag: .3 }), { at: 'yr' });
  s.play(grid.to({ star: .3 }, { dur: .3 }), { at: 'pr' });
  s.play(grid.to({ star: 1 }, { dur: .4 }));
  s.play(LP.create(spot, { dur: .4 }), { at: 'co', offset: -.6 });
  { const [x, y] = grid.cellPt(24, 1); s.play(LP.to(spot, { y }, { dur: 3, ease: 'inOut' }), LP.fadeIn(opB, { from: 'left' }).delay(1)); }
  s.play(LP.fadeOut(spot, { dur: .4 }));

  /* ---- 5.2 / 5.3  the ladder of known results */
  const LX = 1240; const rail = LP.line([LX - 40, 190], [LX - 40, 900], { color: C.dim, width: 4 });
  const rungs = [
    'Lehmer 1932: squarefree,  $\\omega(n) \\ge 7$',
    'Cohen and Hagis 1980:  $\\omega(n) \\ge 14$',
    'Hagis 1988:  if $3 \\mid n$,  $\\omega(n) \\ge 298\\,848$',
    'Burcsi, Czirbusz, Farkas 2011:\nif $3 \\mid n$,  $\\omega(n) \\ge 4 \\cdot 10^7$',
    'Burek and \u017bmija 2019:\n$n < 2^{2^{\\omega(n)}} - 2^{2^{\\omega(n)-1}}$  <dim>(improving\nPomerance 1977)</dim>',
    'Luca and Pomerance 2011: at most\n$x^{1/2}/(\\log x)^{1/2+o(1)}$ solutions up to $x$'];
  const RY = [215, 300, 385, 480, 620, 790];
  const rT = rungs.map((t, i) => LP.text(t, { x: LX, y: RY[i], size: 30, anchor: 'l', lineHeight: 1.3 }));
  const ticks = RY.map(y => LP.dot({ x: LX - 40, y, r: 9, color: C.dim }));
  const ladB = L6.badgeL('LITERATURE', 'as reported in paper D', LX - 60, 950);
  const stamp = LP.text('no solution known', { x: 1500, y: 520, size: 60, weight: 800, color: C.bad, rot: -.18, bgStroke: C.bad, pad: 20, bg: U.rgba(C.bg0, .85) });
  s.say('What is known comes from simple facts with sharp consequences. {@l}Lehmer showed that a solution has no square factor and at least seven prime factors. {@ch}Cohen and Hagis raised that to fourteen. {@h}If three divides it, Hagis, {@b}and later Burcsi, Czirbusz and Farkas, pushed it to forty million prime factors.');
  s.play(LP.fadeOut(lf, opB, lit, litB, { dur: .5 }), LP.fadeOut(s.titleMob, { dur: .5 }), LP.create(rail, { dur: .8 }));
  s.play(LP.growIn(ticks[0]), LP.fadeIn(rT[0], { from: 'left' }), { at: 'l', offset: -.2 });
  s.play(LP.growIn(ticks[1]), LP.fadeIn(rT[1], { from: 'left' }), { at: 'ch', offset: -.2 });
  s.play(LP.growIn(ticks[2]), LP.fadeIn(rT[2], { from: 'left' }), { at: 'h', offset: -.2 });
  s.play(LP.growIn(ticks[3]), LP.fadeIn(rT[3], { from: 'left' }), { at: 'b', offset: -.2 });
  s.play(LP.fadeIn(ladB, { from: 'left' }));
  s.say('There are size bounds too: {@bz}{s:Burek and Żmija|Burek and Zmija} bound a solution by two to the power two to the power omega. {@lp}And Luca and Pomerance showed that up to x there are at most about the square root of x solutions. {@no}Bounds, but not a single example.');
  s.play(LP.growIn(ticks[4]), LP.fadeIn(rT[4], { from: 'left' }), { at: 'bz', offset: -.2 });
  s.play(LP.growIn(ticks[5]), LP.fadeIn(rT[5], { from: 'left' }), { at: 'lp', offset: -.2 });
  s.play(LP.to([...rT, ...ticks, rail], { opacity: .35 }, { dur: .6 }), { at: 'no', offset: -.3 });
  s.play(LP.fadeIn(stamp, { scale: 1.6, dur: .6 }), grid.to({ band1: .4 }, { dur: .4 }));
  s.play(grid.to({ band1: 1 }, { dur: .5 }));

  /* ---- 5.4  three elementary facts: (i), (ii) */
  s.title('Three facts, true in every square');
  const r1 = LP.tex(String.raw`\text{(i)}\quad \gcd(\cn{n}, \cd{d}) = 1`, { x: 140, y: 290, size: 58, anchor: 'l' });
  const r1w = LP.text('because <d>d</d> divides <n>n</n> \u2212 1', { x: 1000, y: 290, size: 36, color: C.dim, anchor: 'l' });
  const r2 = LP.tex(String.raw`\text{(ii)}\quad p \mid \cn{n},\ p \nmid \cphi{j} \;\Rightarrow\; p^2 \nmid \cn{n}\ \text{ and no prime } q \mid \cn{n} \text{ has } q \equiv 1 \pmod{p}`, { x: 140, y: 430, size: 50, anchor: 'l' });
  const rB = L6.badgeL('PROVED', 'paper D, Theorem 1.1 (valuations)', 140, 530);
  const t5 = LP.dot({ x: 760, y: 740, r: 48, color: C.n, label: null }), t11 = LP.dot({ x: 1160, y: 740, r: 48, color: C.n });
  const l5 = LP.text('5', { x: 760, y: 742, size: 46, weight: 700, color: C.bg0 }), l11 = LP.text('11', { x: 1160, y: 742, size: 46, weight: 700, color: C.bg0 });
  const bad = LP.line([812, 740], [1108, 740], { color: C.bad, width: 7 });
  const why11 = LP.text('11 \u2212 1 = 10 is a multiple of 5', { x: 960, y: 650, size: 34, color: C.bad });
  const cap = LP.text('5 and 11 cannot both divide a Lehmer number', { x: 960, y: 860, size: 38 });
  s.say('Where do these come from? {@three}Three elementary facts, true in every square of the grid. {@i}First, n is prime to d. {@ii}Second, a prime factor of n that does not divide j occurs only once, {@q}and no other prime factor is one more than a multiple of it.');
  s.play(LP.fadeOut(rail, stamp, ladB, ...rT, ...ticks, { dur: .6 }));
  s.play(grid.to({ band1: 1.4 }, { dur: .5 }), { at: 'three', offset: -.2 });
  s.play(grid.to({ band1: .8 }, { dur: .8 }));
  s.play(LP.fadeOut(grid, { dur: .6 }), LP.write(r1).delay(.3), { at: 'i', offset: -.8 });
  s.play(LP.fadeIn(r1w, { from: 'left' }));
  s.play(LP.write(r2, { dur: 1.8 }), { at: 'ii', offset: -.3 });
  s.play(LP.fadeIn(rB, { from: 'left' }));
  s.play(LP.growIn(t5, t11, { lag: .2 }), LP.fadeIn(l5, l11).delay(.3), { at: 'q', offset: -.3 });
  s.play(LP.create(bad, { dur: .6 }), LP.fadeIn(why11, { from: 'down' }));
  s.play(LP.fadeIn(cap), LP.wiggle(bad, { amp: .02 }));

  /* ---- 5.5  (iii) and the gauge */
  const r3 = LP.tex(String.raw`\text{(iii)}\quad \prod_{p \mid \cn{n}} \Big(1-\frac{1}{p}\Big) < \frac{\cphi{j}}{\cd{d}}`, { x: 140, y: 290, size: 56, anchor: 'l' });
  const PR = [5, 7, 11, 13, 17, 19, 23];
  const gauge = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, H = 560, u = p._draw; const k = p.k; const use = PR.filter((q, i) => i < Math.floor(k) && !(q === 11 && p.strike > .5));
    let prod = 1; PR.forEach((q, i) => { if (i >= k) return; if (q === 11 && p.strike > .5) return; const f = Math.min(1, k - i); prod *= 1 - f / q; });
    ctx.globalAlpha = A * U.clamp(u * 2); g.rrect(ctx, -50, -H, 100, H, 14); ctx.fillStyle = '#1b2640'; ctx.fill(); ctx.strokeStyle = C.dim; ctx.lineWidth = 2; ctx.stroke();
    const h = H * prod * U.clamp(u * 1.5); const col = prod < .5 ? C.L : C.phi; g.rrect(ctx, -46, -h, 92, h, 12); ctx.fillStyle = U.rgba(col, .85); ctx.fill();
    g.line(ctx, -90, -H / 2, 90, -H / 2, { color: C.bad, width: 3, dash: [10, 8] }); g.text(ctx, '<phi>j</phi>/<d>d</d> = 1/2', 104, -H / 2, { size: 32, anchor: 'l', color: C.bad });
    g.text(ctx, '1', -70, -H, { size: 28, color: C.dim, anchor: 'r' }); g.text(ctx, '0', -70, 0, { size: 28, color: C.dim, anchor: 'r' });
    g.text(ctx, prod.toFixed(3), 0, -h - 28, { size: 36, weight: 700, color: col });
    PR.forEach((q, i) => { const v = U.clamp(k - i); if (v <= 0) return; const x = -520 + (i % 4) * 100, y = -H + 40 + Math.floor(i / 4) * 110; ctx.globalAlpha = A * v; const st = q === 11 && p.strike > .01; g.dot(ctx, x, y, 36, st ? U.mix(C.n, '#3a2a30', p.strike) : C.n); g.text(ctx, String(q), x, y + 1, { size: 34, weight: 700, color: C.bg0 }); if (st) { ctx.globalAlpha = A * p.strike; g.line(ctx, x - 40, y + 40, x + 40, y - 40, { color: C.bad, width: 6 }); } });
    ctx.globalAlpha = A * U.clamp(k - 6.5) * (1 - p.strike); g.text(ctx, 'crosses \u00bd at the 7th prime', -340, -H + 290, { size: 32, color: C.L });
    ctx.globalAlpha = A * p.strike; g.text(ctx, '<bad>but 11 \u2261 1 (mod 5): rule (ii)</bad>', -340, -H + 290, { size: 32 }); g.text(ctx, 'and the gauge rises again', -340, -H + 340, { size: 32, color: C.phi });
    ctx.globalAlpha = A;
  }, { x: 1180, y: 900, w: 1300, h: 640, k: 0, strike: 0 });
  gauge.localBox = () => ({ l: -580, t: -640, r: 300, b: 10 });
  s.say('Third, the product of one minus one over p, over the prime factors, is less than j over d. {@one}For column one, row two, that product must fall below one half. {@fast}Small primes push it down fast. {@but}But the second rule keeps forbidding them.');
  s.play(LP.fadeOut(r1, r1w, r2, rB, t5, t11, l5, l11, bad, why11, cap, { dur: .5 }));
  s.play(LP.write(r3, { dur: 1.4 }));
  s.play(LP.create(gauge, { dur: .8 }), { at: 'one', offset: -.4 });
  s.play(gauge.to({ k: 7 }, { dur: 4.2, ease: 'linear' }), { at: 'fast', offset: -.3 });
  s.play(gauge.to({ strike: 1 }, { dur: 1.2 }), { at: 'but', offset: -.2 });
  s.wait(.6);

  /* ---- 5.6  pause and predict */
  s.predict({ id: 'P2', question: 'Can <n>3</n> divide an odd composite <n>n</n> with <n>n</n> \u2212 1 = 2 <phi>\u03c6(n)</phi>?', choices: ['yes', 'no'], answer: 1, think: 4,
    feedback: ['Hint: if 3 divides n, what are the other prime factors modulo 3? (Rule ii.)', 'Right: work modulo 3 and the two sides disagree.'],
    say: 'Pause and predict: could three divide a composite with n minus one equal to two phi of n? Use the second rule, and work modulo three.' });

  /* ---- 5.7  the mod 3 argument */
  s.title('Why 3 never divides a member of row 2');
  const D57 = [
    String.raw`\cn{3} \mid \cn{n},\ \cn{3} \nmid \cphi{j} = 1 \;\Rightarrow\; \text{no prime } q \mid \cn{n} \text{ with } q \equiv 1 \pmod 3`,
    String.raw`\text{so every other prime factor is } \equiv 2, \text{ and } p - 1 \equiv 1 \pmod 3`,
    String.raw`\ph(\cn{n}) = 2 \cdot \prod (p-1) \equiv 2, \qquad 2\,\ph(\cn{n}) \equiv 1 \pmod 3`,
    String.raw`\cn{n} - 1 \equiv -1 \equiv 2 \pmod 3`];
  const L57 = D57.map((t, i) => LP.tex(t, { x: 150, y: 250 + i * 120, size: 46, anchor: 'l' }));
  const contra = LP.text('1 \u2260 2:  contradiction', { x: 1250, y: 610, size: 46, weight: 700, color: C.bad });
  const cons = LP.text('so a member of row 2 uses primes \u2265 5 only, and the gauge needs \u2265 7 of them', { x: 960, y: 800, size: 36 });
  const consB = L6.badgeL('PROVED', 'paper D, Section 5', 760, 880);
  s.say('No. {@a}If three divides n, every other prime factor is two modulo three, {@b}so each of them, minus one, is one modulo three. {@c}Then two phi of n is one modulo three. {@d}But n minus one is two modulo three. {@e}So in row two, three never appears.');
  s.play(LP.fadeOut(r3, gauge, { dur: .5 }));
  s.play(LP.write(L57[0], { dur: 1.4 }), { at: 'a', offset: -.3 });
  s.play(LP.write(L57[1], { dur: 1.2 }), { at: 'b', offset: -.3 });
  s.play(LP.write(L57[2], { dur: 1.2 }), { at: 'c', offset: -.3 });
  s.play(LP.write(L57[3], { dur: 1 }), { at: 'd', offset: -.2 });
  s.play(LP.fadeIn(contra, { scale: 1.4 }), LP.indicate(L57[2], { color: null, scale: 1.04 }));
  s.play(LP.fadeIn(cons, { from: 'up' }), LP.fadeIn(consB, { from: 'left' }).delay(.4), { at: 'e', offset: -.2 });
  s.wait(1);

  /* ---- 5.8  column 2 */
  s.title('Column 2: Ordowski\u2019s conjecture');
  const grid2 = L6.grid({ x: 420, y: 200, D: 24, cs: 32, members: L6.gridMembers(), shown: 280, star: 1, band1: 1 });
  const c2f = LP.tex(String.raw`\ph(\cn{n}) \mid 2(\cn{n}-1)\ ?`, { x: 1500, y: 300, size: 72 });
  const c2B = L6.badgeL('CONJECTURE', 'Ordowski, OEIS A160595', 1200, 410);
  const c2n = LP.text('cells only in odd rows:  gcd(<d>d</d>, 2) = 1', { x: 1500, y: 520, size: 34, color: C.dim });
  const c2p = LP.text('outside the class <phi>2</phi>/<d>3</d>, a member of column 2\nhas at least 9 prime factors;\nin the class <phi>2</phi>/<d>5</d>, at least 38', { x: 1500, y: 680, size: 34, align: 'center' });
  const c2pB = L6.badgeL('PROVED', 'paper D, Section 5', 1290, 830);
  s.say('Next door is column two: {@f}phi of n divides twice n minus one. {@o}A conjecture of Ordowski, recorded in the OEIS, says it is empty for odd n too. {@same}The same rules apply: column two is just as hard to enter, {@no}and nobody has entered it.');
  s.play(LP.fadeOut(...L57, contra, cons, consB, { dur: .5 }));
  s.play(LP.create(grid2, { dur: 1.2 }));
  s.play(grid2.to({ band2: 1 }, { dur: .8 }), LP.write(c2f), { at: 'f', offset: -.2 });
  s.play(LP.fadeIn(c2B, { from: 'left' }), { at: 'o' });
  s.play(LP.fadeIn(c2n), grid2.to({ band2: .4 }, { dur: .4 }));
  s.play(grid2.to({ band2: 1 }, { dur: .4 }));
  s.play(LP.fadeIn(c2p, { from: 'up' }), { at: 'same' });
  s.play(LP.fadeIn(c2pB, { from: 'left' }), grid2.to({ band1: .4, band2: .4 }, { dur: .5 }), { at: 'no', offset: -.3 });
  s.play(grid2.to({ band1: 1, band2: 1 }, { dur: .6 }));

  /* ---- 5.9  activity A3: build a Lehmer number */
  s.title('Build a Lehmer number');
  const SHELF = NT.primesUpTo(89).filter(p => p > 2);
  const lab = (chosen, j, d, o = {}) => LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, u = p._draw; const ch = (p.chosen || chosen).slice(0, Math.floor(p.k === undefined ? 99 : p.k));
    const sel = new Set(ch); const per = Math.ceil(SHELF.length / 2);
    if (!p.noShelf) SHELF.forEach((q, i) => { const x = -440 + (i % per) * 74, y = -230 + Math.floor(i / per) * 74; const v = U.clamp(u * 2 - i / SHELF.length); ctx.globalAlpha = A * v; const on = sel.has(q); const forb = d % q === 0; g.dot(ctx, x, y, 30, on ? C.n : forb ? '#3a2a30' : '#2a3a5c'); g.text(ctx, String(q), x, y + 1, { size: 26, weight: 700, color: on ? C.bg0 : forb ? C.bad : C.text }); });
    // web of chosen primes on an arc
    const m = ch.length; const pos = ch.map((q, i) => { const a = Math.PI * (1.08 + .84 * (m > 1 ? i / (m - 1) : .5)); return [-50 + 250 * Math.cos(a), (p.noShelf ? 130 : 250) + 140 * Math.sin(a)]; });
    ctx.globalAlpha = A; let bad = 0;
    for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) { const P = ch[a], Q = ch[b]; if (P < Q && Q % P === 1 && j % P !== 0) { bad++; g.line(ctx, pos[a][0], pos[a][1], pos[b][0], pos[b][1], { color: C.bad, width: 4 }); } }
    ch.forEach((q, i) => { g.dot(ctx, pos[i][0], pos[i][1], 26, C.n); g.text(ctx, String(q), pos[i][0], pos[i][1] + 1, { size: 24, weight: 700, color: C.bg0 }); });
    // gauge
    let prod = 1; for (const q of ch) prod *= 1 - 1 / q; const H = 380, gx = 380, gy = 280; const tgt = j / d;
    g.rrect(ctx, gx - 40, gy - H, 80, H, 12); ctx.fillStyle = '#1b2640'; ctx.fill(); ctx.strokeStyle = C.dim; ctx.lineWidth = 2; ctx.stroke();
    const ok = prod < tgt; const col = ok ? C.L : C.phi; g.rrect(ctx, gx - 36, gy - H * prod, 72, H * prod, 10); ctx.fillStyle = U.rgba(col, .85); ctx.fill();
    g.line(ctx, gx - 70, gy - H * tgt, gx + 70, gy - H * tgt, { color: C.bad, width: 3, dash: [10, 8] }); g.text(ctx, `<phi>${j}</phi>/<d>${d}</d>`, gx + 80, gy - H * tgt, { size: 30, anchor: 'l', color: C.bad });
    g.text(ctx, prod.toFixed(4), gx, gy - H * prod - 24, { size: 30, weight: 700, color: col });
    g.text(ctx, bad ? `<bad>${bad} forbidden pair${bad > 1 ? 's' : ''}</bad>` : (m ? '<good>no forbidden pair</good>' : '<dim>choose primes</dim>'), -50, p.noShelf ? 280 : 300, { size: 32 });
    ctx.globalAlpha = A;
  }, Object.assign({ x: 500, y: 300, w: 1000, h: 760 }, o));
  const LAB = lab([5, 7, 11, 13, 17, 19, 23], 1, 2, { x: 960, y: 560, k: 0, scale: 1.22 });
  LAB.localBox = () => ({ l: -480, t: -270, r: 460, b: 330 });
  s.say('Now try to build a Lehmer number yourself. {@pick}Pick primes, watch the gauge, {@red}and watch the red lines of the forbidden pairs. {@feel}You will feel how tight this corner of the grid is.');
  s.play(LP.fadeOut(grid2, c2f, c2B, c2n, c2p, c2pB, { dur: .5 }));
  s.play(LP.create(LAB, { dur: 1 }));
  s.play(LAB.to({ k: 7 }, { dur: 4, ease: 'linear' }), { at: 'pick', offset: -.3 });
  s.play(LP.indicate(LAB, { color: null, scale: 1.02 }), { at: 'feel' });
  const chosen = new Set();
  const CLS = { '1/2': [1, 2], '1/3': [1, 3], '2/3': [2, 3], '2/5': [2, 5] };
  s.activity({ id: 'A3', title: 'Build a Lehmer number',
    prompt: 'Click primes to put them into <n>n</n>. Get the gauge under the line with no red line. How few primes can do it for the class <phi>1</phi>/<d>2</d>?',
    controls: [{ type: 'buttons', id: 'cls', label: 'class', options: ['1/2', '1/3', '2/3', '2/5'], value: '1/2' },
      { type: 'buttons', id: 'p', label: 'add / remove', options: SHELF, value: null, fmt: v => { if (chosen.has(v)) chosen.delete(v); else chosen.add(v); return ''; } },
      { type: 'buttons', id: 'clr', label: ' ', options: ['clear all', 'greedy chain'], value: null, fmt: v => { chosen.clear(); if (v === 'greedy chain') [5, 7, 13, 17, 19, 23, 37, 59, 67, 73, 83].forEach(q => chosen.add(q)); return ''; } }],
    demoSize: [1000, 480], demoHeight: 300,
    demo: (d, v) => { L6.overlayExtras('phi&j=1', 'Lehmer\u2019s column in the Explorer'); const [j, dd] = CLS[v.cls]; const ch = [...chosen].sort((a, b) => a - b); const m = lab(ch, j, dd, { x: 500, y: 150, chosen: ch, noShelf: 1 }); m.localBox = () => ({ l: -480, t: -110, r: 460, b: 300 }); d.add(m); },
    readout: v => { const [j, dd] = CLS[v.cls]; const ch = [...chosen].sort((a, b) => a - b); if (!ch.length) return '<dim>no primes yet</dim>'; let n = 1n, ph = 1n; for (const q of ch) { n *= BigInt(q); ph *= BigInt(q - 1); } const r = Number(n - 1n) / Number(ph); const forb = ch.filter(q => dd % q === 0); return `<n>n = ${L6.fmt(n)}</n>   <phi>\u03c6(n) = ${L6.fmt(ph)}</phi>   (n \u2212 1)/\u03c6(n) = ${r.toFixed(4)}  (target ${dd}/${j} = ${(dd / j).toFixed(4)})` + (forb.length ? `   <bad>${forb.join(', ')} divides d: rule (i)</bad>` : '') + (j === 1 && dd === 2 && chosen.has(3) ? '   <bad>3 is impossible here (the mod 3 argument)</bad>' : ''); },
    check: { label: 'fewest primes for 1/2', answer: x => x === 7 || x === 11, right: 'Seven if you ignore the congruence rule (5, 7, 11, ..., 23). Respecting it, the greedy chain 5, 7, 13, 17, 19, 23, 37, 59, 67, 73, 83 needs eleven. And even then the equation itself must hold exactly, which nobody has managed: the proven bound is fourteen primes.', wrong: 'Count again: with the primes from 5 upwards the gauge needs a few more. Try the button "greedy chain".' },
    hold: 2 });
});
