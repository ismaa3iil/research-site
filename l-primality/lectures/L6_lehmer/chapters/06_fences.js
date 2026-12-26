/* Chapter 6: the fences of paper D.  Fence 1 (j < d < c_s j), fence 2 (size), the d^3 + 1 ceiling for two primes
   with the curve q(p), activities A4 (two-prime curve) and A5 (hit the ceiling), fence 3 (counting). */
LP.chapter('06_fences', { title: 'Fences', subtitle: 'what paper D proves' }, s => {
  const { C, util: U, g } = LP; const L6 = LP.L6;
  s.card({ hold: .4 });

  /* ---- 6.1  three fences */
  s.title('Three fences');
  const grid = L6.grid({ x: 420, y: 200, D: 24, cs: 32, members: L6.gridMembers(), shown: 280, star: 1, band1: .6 });
  const fence = (i, head, sub, icon) => { const y = 300 + i * 190; const box = LP.text(`<b>${head}</b>\n<dim>${sub}</dim>`, { x: 1500, y, size: 38, bg: U.rgba(C.panel, .95), bgStroke: U.rgba(C.phi, .7), pad: 26, align: 'center', cw: 560, ch: 150 }); return [box]; };
  const F = [fence(0, 'Fence 1: where', 'how far below the diagonal'), fence(1, 'Fence 2: how big', 'the size of a member'), fence(2, 'Fence 3: how many', 'members up to x')];
  s.say("Lehmer's corner is one region of the grid. {@ask}Paper D asks the same questions everywhere. {@q1}How far below the diagonal can a number sit? {@q2}How big can it be? {@q3}How many are there? {@all}Three fences, all proved.");
  s.play(LP.create(grid, { dur: 1.4 }));
  s.play(LP.fadeIn(F[0][0], { from: 'right' }), grid.to({ wedgeJ: 3, wedgeHi: 5.6, wedgeA: 1 }, { dur: .8 }), { at: 'q1', offset: -.3 });
  s.play(LP.fadeIn(F[1][0], { from: 'right' }), { at: 'q2', offset: -.2 });
  s.play(LP.fadeIn(F[2][0], { from: 'right' }), { at: 'q3', offset: -.2 });
  const allB = L6.badgeL('PROVED', 'paper D, Theorems 1.2, 1.3', 1240, 880);
  s.play(LP.fadeIn(allB, { from: 'left' }), { at: 'all', offset: -.3 });

  /* ---- 6.2  fence 1: the product of 1 - 1/p */
  s.title('Fence 1: where');
  const e1 = LP.tex(String.raw`\pt{a}{\dfrac{\cphi{j}}{\cd{d}} = \dfrac{\ph(\cn{n})}{\cn{n}-1}} \pt{b}{\;>\; \dfrac{\ph(\cn{n})}{\cn{n}}} \pt{c}{\;=\; \prod_{p \mid \cn{n}} \Big(1-\frac{1}{p}\Big)}`, { x: 960, y: 290, size: 62 });
  const e2 = LP.tex(String.raw`\pt{d}{\;\ge\; \prod_{i \le s} \Big(1-\frac{1}{q_i}\Big)} \pt{e}{\;=\; \frac{1}{c_s}}, \qquad q_1 = 3,\ q_2 = 5,\ q_3 = 7, \ldots`, { x: 960, y: 470, size: 62 });
  ['b', 'c'].forEach(k => e1.part(k).set({ opacity: 0 })); ['d', 'e'].forEach(k => e2.part(k).set({ opacity: 0 }));
  const cs = LP.table({ rows: [['s', '2', '3', '4', '5', '6', '7'], ['c\u209b', '1.875', '2.1875', '2.40625', '2.607\u2026', '2.770\u2026', '2.924\u2026']], x: 960, y: 720, colW: [90, 170, 170, 190, 170, 170, 170], rowH: 66, size: 36, colColors: [C.text, C.d, C.d, C.d, C.d, C.d, C.d] });
  s.say('Fence one. {@a}Phi over n minus one is bigger than phi over n, {@c}which is the product of one minus one over p. {@s}With s prime factors, that product is smallest when the primes are three, five, seven, and so on. {@so}So j over d stays above a fixed bound.');
  s.play(LP.fadeOut(grid, ...F.flat(), allB, { dur: .5 }));
  s.play(LP.write(e1, { dur: 1.2 }), { at: 'a', offset: -.5 });
  s.play(LP.to(e1.part('b'), { opacity: 1 }, { dur: .6 }));
  s.play(LP.to(e1.part('c'), { opacity: 1 }, { dur: .7 }), { at: 'c', offset: -.2 });
  s.play(LP.write(e2, { dur: 1 }), { at: 's', offset: -.3 });
  s.play(LP.to(e2.part('d'), { opacity: 1 }, { dur: .7 }));
  s.play(LP.to(e2.part('e'), { opacity: 1 }, { dur: .6 }), { at: 'so', offset: -.3 });
  s.play(cs.reveal({ lag: .1 }));

  /* ---- 6.3  the wedge j < d < c_s j */
  const col3 = [9, 65, 21, 1729, 3201].map(n => { const A = NT.anatomy(n); return { d: A.dPhi, j: A.jPhi, n }; });
  const g3 = L6.grid({ x: 420, y: 200, D: 24, cs: 32, members: col3, shown: 0, star: 1, hiCol: 3, hiColA: 0 });
  const thBa = LP.tex(String.raw`\cphi{j} < \cd{d} < c_s\,\cphi{j}`, { x: 1500, y: 270, size: 84 });
  const thBaB = L6.badgeL('PROVED', 'paper D, Theorem 1.2(a)', 1250, 380);
  const wl = LP.text('column 3, two primes:  3 \u00d7 1.875 = 5.625', { x: 1500, y: 500, size: 36 });
  const wl2 = LP.text('three primes: 6.56     four primes: 7.22', { x: 1500, y: 560, size: 32, color: C.dim });
  const mem = LP.text('members of column 3: <n>9, 65, 1729</n> in row 4,\n<n>21, 3201</n> in row 5', { x: 1500, y: 680, size: 34, align: 'center' });
  s.say('Turn it around: {@d}d is less than c sub s times j. {@two}A number with two prime factors in column three lies in a row below five point six. {@rows}Rows four and five, and nothing else. {@wedge}The column is fenced into a wedge.');
  s.play(LP.fadeOut(e1, e2, cs, { dur: .5 }), LP.create(g3, { dur: 1.2 }));
  s.play(LP.write(thBa), LP.fadeIn(thBaB, { from: 'left' }).delay(.5), { at: 'd', offset: -.3 });
  s.play(g3.to({ hiColA: .7, wedgeJ: 3, wedgeHi: 3.5, wedgeA: 1 }, { dur: .3 }), { at: 'two', offset: -.2 });
  s.play(g3.to({ wedgeHi: 5.625 }, { dur: 1.2 }), LP.fadeIn(wl));
  s.play(g3.to({ shown: 5 }, { dur: 1.4 }), LP.fadeIn(mem), { at: 'rows', offset: -.3 });
  s.play(g3.to({ wedgeHi: 6.5625 }, { dur: .7 }), LP.fadeIn(wl2), { at: 'wedge', offset: -.4 });
  s.play(g3.to({ wedgeHi: 7.22 }, { dur: .7 }));
  s.play(g3.to({ wedgeA: 0, hiColA: 0, wedgeC: 2.40625, wedgeAllA: 1, wedgeJ1: 3 }, { dur: .3 }));
  s.play(g3.to({ wedgeJ1: 12 }, { dur: 2, ease: 'linear' }));
  s.wait(.8);

  /* ---- 6.4  fence 2: size */
  s.title('Fence 2: how big');
  const thBs = LP.tex(String.raw`\cn{n} \le (\cphi{j}+1)^{2^s} - (\cphi{j}+1)^{2^{s-1}}`, { x: 960, y: 260, size: 72 });
  const thBsB = L6.badgeL('PROVED', 'paper A, Theorem 4.2, after a lemma of Nielsen', 560, 370);
  const ruler = LP.custom((ctx, p) => { const A = ctx.globalAlpha, W = 1300, u = p._draw; const X = v => -W / 2 + W * v / 8;
    g.line(ctx, X(0), 0, X(0) + W * U.clamp(u * 1.4), 0, { color: C.dim, width: 3 }); for (let k = 0; k <= 8; k++) { ctx.globalAlpha = A * U.clamp(u * 2 - k / 10); g.line(ctx, X(k), -10, X(k), 10, { color: C.dim, width: 2.5 }); g.text(ctx, k === 0 ? '1' : k === 1 ? '10' : '10' + U.sup(k), X(k), 42, { size: 30, color: C.dim }); }
    const B = [[0.845, '7'], [2.413, '7 \u00b7 37 = 259'], [5.524, '7 \u00b7 37 \u00b7 1291 = 334 369']];
    B.forEach(([v, lab], i) => { const w = U.clamp(p.k - i); if (w <= 0) return; ctx.globalAlpha = A; const y = -70 - i * 90; g.rrect(ctx, X(0), y - 22, (X(v) - X(0)) * LP.ease.smooth(w), 44, 10); ctx.fillStyle = U.rgba([C.n, C.L, C.phi][i], .85); ctx.fill(); ctx.globalAlpha = A * U.clamp(w * 2 - 1); g.text(ctx, lab, X(v) + 16, y, { size: 32, anchor: 'l', color: [C.n, C.L, C.phi][i] }); });
    ctx.globalAlpha = A * U.clamp(p.br); g.text(ctx, 'about \u00d7 2 in the exponent at every step  (class <phi>5</phi>/<d>6</d>)', 0, -360, { size: 34, color: C.text }); ctx.globalAlpha = A; }, { x: 960, y: 820, w: 1400, h: 460, k: 0, br: 0 });
  ruler.localBox = () => ({ l: -700, t: -390, r: 700, b: 60 });
  const col3b = LP.text('column 3:  bound <b>240</b> for two primes (<n>21</n>, <n>65</n> below it),\n<b>65 280</b> for three primes (<n>1729</n>, <n>3201</n> below it)', { x: 960, y: 980, size: 30, align: 'center', color: C.dim });
  s.say('Fence two: size. {@st}A number with s prime factors in column j is less than j plus one, to the power two to the s. {@idea}The idea: the next prime is trapped in a window about as large as the product so far, {@sq}so the size roughly squares each step.');
  s.play(LP.fadeOut(g3, thBa, thBaB, wl, wl2, mem, { dur: .5 }));
  s.play(LP.write(thBs, { dur: 1.4 }), { at: 'st', offset: -.4 });
  s.play(LP.fadeIn(thBsB, { from: 'left' }));
  s.play(LP.create(ruler, { dur: 1 }), { at: 'idea', offset: -.4 });
  s.play(ruler.to({ k: 1 }, { dur: .6 }));
  s.play(ruler.to({ k: 2 }, { dur: .9 }));
  s.play(ruler.to({ k: 3, br: 1 }, { dur: 1.3 }), { at: 'sq', offset: -.4 });
  s.play(LP.fadeIn(col3b));

  /* ---- 6.5  finitely many per stratum */
  s.title('Fences 1 and 2 together');
  const card = LP.text('For each <b>s</b>: every row and every column\nholds only <b>finitely many</b> members with exactly <b>s</b> prime factors', { x: 960, y: 290, size: 44, align: 'center' });
  const cardB = L6.badgeL('PROVED', 'paper D, Theorem 1.2(a)', 760, 420);
  const cav = LP.text('<bad>but s is unbounded: finiteness of a whole row is NOT proved</bad>', { x: 960, y: 520, size: 40 });
  const layers = [2, 3, 4, 5, 6].map((k, i) => LP.text(`s = ${k}`, { x: 330 + i * 270, y: 720, size: 38, bg: U.rgba(C.panel, .95), bgStroke: U.rgba(C.d, .7), pad: 22, cw: 220, ch: 110 }));
  const dots = LP.text('\u2026 ?', { x: 1730, y: 720, size: 60, color: C.bad, weight: 700 });
  const fin = layers.map((m, i) => LP.text('finite', { x: 330 + i * 270, y: 810, size: 30, color: C.L }));
  s.say('Put the two fences together, {@ev}and every row and every column holds only finitely many numbers with a given number of prime factors. {@not}Not finitely many in total. {@fin}Finitely many with two primes, with three, and so on.');
  s.play(LP.fadeOut(thBs, thBsB, ruler, col3b, { dur: .5 }));
  s.play(LP.write(card, { dur: 1.4 }), { at: 'ev', offset: -.4 });
  s.play(LP.fadeIn(cardB, { from: 'left' }));
  s.play(LP.fadeIn(cav, { from: 'up' }), { at: 'not', offset: -.2 });
  s.play(LP.stagger(.35, ...layers.map((m, i) => LP.par(LP.fadeIn(m, { from: 'left' }), LP.fadeIn(fin[i]).delay(.2)))), { at: 'fin', offset: -.4 });
  s.play(LP.fadeIn(dots, { scale: .4 }), LP.wiggle(dots, { amp: .1 }).delay(.4));

  /* ---- 6.6  two primes: the d^3 + 1 ceiling */
  s.title('Two primes: a sharp ceiling');
  const thBb = LP.tex(String.raw`\cn{n} = \cn{p}\cn{q} \in \Phi(\cd{d}) \;\Rightarrow\; \cn{n} \le \cd{d}^3 + 1 = (\cd{d}+1)(\cd{d}^2-\cd{d}+1)`, { x: 960, y: 270, size: 62 });
  const thBbB = L6.badgeL('PROVED', 'paper D, Theorem 1.2(b)', 700, 380);
  const eqT = LP.text('equality exactly when <d>d</d> + 1 and <d>d</d>\u00b2 \u2212 <d>d</d> + 1 are both prime', { x: 960, y: 470, size: 38 });
  const cube = LP.custom((ctx, p) => { const A = ctx.globalAlpha, u = p._draw; const S = 220, k = .5, dx = S * k * .8, dy = -S * k * .55; const face = (pts, c) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = C.d; ctx.lineWidth = 3; ctx.stroke(); };
    ctx.globalAlpha = A * U.clamp(u * 2); face([[0, 0], [S, 0], [S, -S], [0, -S]], U.rgba(C.d, .25)); face([[S, 0], [S + dx, dy], [S + dx, -S + dy], [S, -S]], U.rgba(C.d, .4)); face([[0, -S], [S, -S], [S + dx, -S + dy], [dx, -S + dy]], U.rgba(C.d, .55));
    g.text(ctx, '<d>d</d>', S / 2, 34, { size: 36 }); g.text(ctx, '<d>d</d>\u00b3', S / 2, -S / 2, { size: 44, weight: 700 });
    ctx.globalAlpha = A * U.clamp(p.unit * 2); const s0 = 36, ox = S + dx + 30 + (1 - LP.ease.out(U.clamp(p.unit))) * 140; face([[ox, 0], [ox + s0, 0], [ox + s0, -s0], [ox, -s0]], U.rgba(C.n, .5)); g.text(ctx, '+ 1', ox + s0 + 40, -s0 / 2, { size: 36, color: C.n }); ctx.globalAlpha = A; }, { x: 760, y: 840, w: 520, h: 330, unit: 0 });
  cube.localBox = () => ({ l: -10, t: -320, r: 480, b: 50 });
  const ident = LP.tex(String.raw`\cd{d}^3 + 1 = (\cd{d}+1)(\cd{d}^2 - \cd{d} + 1)`, { x: 1430, y: 740, size: 56 });
  s.say('For two primes the ceiling becomes sharp. {@if}If p times q sits in row d, then p times q is at most d cubed plus one. {@eq}And equality holds exactly when d plus one, and d squared minus d plus one, are both prime.');
  s.play(LP.fadeOut(card, cardB, cav, ...layers, ...fin, dots, { dur: .5 }));
  s.play(LP.write(thBb, { dur: 1.6 }));
  s.play(LP.fadeIn(thBbB, { from: 'left' }), LP.create(cube, { dur: 1 }));
  s.play(cube.to({ unit: 1 }, { dur: .8 }), LP.write(ident).delay(.4));
  s.play(LP.fadeIn(eqT, { from: 'up' }), { at: 'eq', offset: -.2 });

  /* ---- 6.7  why: the curve q(p) for the class 8/9 */
  s.title('Why: the partner q is a function of p');
  const qf = LP.tex(String.raw`\cn{q}\,(c\,\cn{p} - \cd{d}) = \cd{d}\,(\cn{p}-1) - \cphi{j}, \qquad c = \cd{d} - \cphi{j}`, { x: 960, y: 230, size: 56 });
  const ax = LP.axes({ x: 900, y: 610, w: 1100, h: 480, xr: [9.5, 17.5], yr: [0, 800], xstep: 1, ystep: 200, xlabel: 'p', ylabel: 'n = p q   (class 8/9)', size: 30 });
  const curve = ax.plot(t => t * (9 * t - 17) / (t - 9), { color: C.phi, width: 5, x0: 10, x1: 17 });
  const pts = [[10, 730, C.d, '730 = 9\u00b3 + 1:  only if d + 1 = 10 were prime'], [11, 451, C.n, '<n>p = 11</n>:  q = 82/2 = 41,  <n>451 = 11 \u00d7 41</n>'], [13, 325, C.bad, '<bad>p = 13</bad>:  q = 100/4 = 25, not prime']];
  const pm = pts.map(([X, Y, c]) => { const [x, y] = ax.p(X, Y); return LP.dot({ x, y, r: 13, color: c, halo: .8 }); });
  pm[2].set({ color: C.bg0 }); const ring13 = LP.circle({ x: pm[2].props.x, y: pm[2].props.y, r: 13, stroke: C.bad, width: 4 });
  const pl = pts.map(([X, Y, c, t], i) => { const [x, y] = ax.p(X, Y); return LP.text(t, { x: x + 28, y: y - (i === 0 ? 0 : 34), size: 30, anchor: 'l', color: i === 0 ? C.d : C.text }); });
  s.say('Why? {@c}Write c for d minus j. {@eq}The equation becomes: q times the quantity c p minus d equals d times p minus one, minus j. {@fn}So q is a function of p, {@falls}the product falls as p grows, {@big}and the biggest product comes from the smallest allowed p.');
  s.play(LP.fadeOut(thBb, thBbB, eqT, cube, ident, { dur: .5 }));
  s.play(LP.write(qf, { dur: 1.6 }));
  s.play(LP.create(ax, { dur: .8 }), { at: 'fn', offset: -.4 });
  s.play(LP.create(curve, { dur: 1.6 }), { at: 'falls', offset: -.5 });
  s.play(LP.growIn(pm[1]), LP.fadeIn(pl[1]), LP.create(ring13, { dur: .4 }), LP.growIn(pm[2]), LP.fadeIn(pl[2]));
  s.play(LP.growIn(pm[0]), LP.fadeIn(pl[0]), { at: 'big', offset: -.2 });
  s.play(LP.indicate(pm[0], { color: C.d, scale: 1.6 }));

  /* ---- 6.8  c = 1: the ceiling attained */
  s.title('When the ceiling is reached');
  const gd = L6.grid({ x: 420, y: 200, D: 24, cs: 32, members: [{ d: 4, j: 3, n: 65 }, { d: 6, j: 5, n: 217 }, { d: 16, j: 15, n: 4097 }], shown: 0, star: 1, diag: .6 });
  const cards = [['4', '5 \u00d7 13 = 65 = 4\u00b3 + 1'], ['6', '7 \u00d7 31 = 217 = 6\u00b3 + 1'], ['16', '17 \u00d7 241 = 4097 = 16\u00b3 + 1']].map(([d, t], i) => LP.text(`<d>d = ${d}</d>:  <n>${t}</n>`, { x: 1500, y: 300 + i * 100, size: 38, bg: U.rgba(C.panel, .95), bgStroke: U.rgba(C.n, .5), pad: 18 }));
  const pn = LP.text('<lam>their lambda index is d\u00b2: 16, 36, 256.\nIn the lambda spectrum two-prime members\nare only quadratic in d.</lam>', { x: 1500, y: 700, size: 34, align: 'center' });
  const pnB = L6.badgeL('PROVED', 'paper D, Section 3; paper A, Prop. 2.4', 1180, 850);
  s.say('For c equal to one, {@p}the smallest allowed p is d plus one, and then q is d squared minus d plus one. {@r4}Row four: five times thirteen, sixty-five. {@r6}Row six: seven times thirty-one. {@r16}Row sixteen: seventeen times two hundred forty-one. {@all}All exactly d cubed plus one.');
  s.play(LP.fadeOut(qf, ax, ...pm, ring13, ...pl, { dur: .5 }), LP.create(gd, { dur: 1.2 }));
  const land = (i, at) => { const [x, y] = gd.memberPt(i); const c = cards[i].box(); const dt = LP.dot({ x: c.l + 20, y: c.cy, r: 10, color: C.n, halo: 1 }); s.play(LP.fadeIn(cards[i], { from: 'right' }), { at, offset: -.3 }); s.play(LP.growIn(dt, { dur: .2 })); s.play(L6.fly(dt, x, y, { dur: 1 })); s.play(gd.to({ shown: i + 1 }, { dur: .2 }), LP.fadeOut(dt, { dur: .2 })); };
  land(0, 'r4'); land(1, 'r6'); land(2, 'r16');
  s.play(LP.fadeIn(pn), LP.fadeIn(pnB, { from: 'left' }).delay(.4), gd.to({ diag: 1 }, { dur: .6 }), { at: 'all', offset: -.3 });

  /* ---- 6.9  activities A4 and A5 */
  s.title('Play with the curve');
  const two = (d, j) => { const c = d - j, lo = Math.ceil((d + 1) / c), hi = (d + j) / c, out = []; for (let p = lo; p < hi; p++) { if (!NT.isPrime(p) || d % p === 0) continue; const num = d * (p - 1) - j, den = c * p - d; const q = num % den === 0 ? num / den : null; const mem = q && q > p && NT.isPrime(q) && NT.dPhi(p * q) === d && NT.jPhi(p * q) === j; out.push({ p, num, den, q, mem }); } return { c, lo, hi, out }; };
  const curveMob = (d, j, o = {}) => LP.custom((ctx, p) => {
    const T = two(d, j), A = ctx.globalAlpha, W = p.W || 1100, H = p.H || 420, u = p._draw; const c = T.c; const f = t => t * (d * t - d - j) / (c * t - d);
    const x0 = Math.min(T.lo, (d + 1) / c) - .5, x1 = Math.max(T.hi + .5, x0 + 2); const yMax = f((d + 1) / c) * 1.12; const X = t => -W / 2 + (t - x0) / (x1 - x0) * W, Y = v => H / 2 - v / yMax * H;
    g.line(ctx, -W / 2, H / 2, W / 2, H / 2, { color: C.dim, width: 3 }); g.line(ctx, -W / 2, H / 2, -W / 2, -H / 2, { color: C.dim, width: 3 });
    ctx.globalAlpha = A * .5; ctx.fillStyle = U.rgba(C.phi, .12); ctx.fillRect(X((d + 1) / c), -H / 2, X(T.hi) - X((d + 1) / c), H); ctx.globalAlpha = A;
    g.text(ctx, `window [${L6.fmt(+((d + 1) / c).toFixed(2))}, ${L6.fmt(+T.hi.toFixed(2))})`, 0, -H / 2 - 30, { size: 30, color: C.phi });
    ctx.beginPath(); const N = 160; for (let i = 0; i <= N * U.clamp(u); i++) { const t = (d + 1) / c + (T.hi - (d + 1) / c) * i / N; const v = f(t); i ? ctx.lineTo(X(t), Y(v)) : ctx.moveTo(X(t), Y(v)); } ctx.strokeStyle = C.phi; ctx.lineWidth = 4; ctx.stroke();
    const step = Math.max(1, Math.round((x1 - x0) / 10)); for (let t = Math.ceil(x0); t <= x1; t += step) g.text(ctx, String(t), X(t), H / 2 + 30, { size: 26, color: C.dim });
    g.text(ctx, L6.fmt(Math.round(yMax / 1.12)), -W / 2 - 12, Y(yMax / 1.12), { size: 26, color: C.dim, anchor: 'r' });
    T.out.forEach((q, i) => { const v = U.clamp((p.k === undefined ? 99 : p.k) - i); if (v <= 0) return; const xx = X(q.p), yy = Y(q.p * q.num / q.den); ctx.globalAlpha = A * v; if (q.mem) g.dot(ctx, xx, yy, 12, C.n, .8); else { ctx.beginPath(); ctx.arc(xx, yy, 12, 0, 7); ctx.strokeStyle = C.bad; ctx.lineWidth = 4; ctx.stroke(); }
      const lbl = q.mem ? `<n>p = ${q.p}: q = ${q.q}, n = ${L6.fmt(q.p * q.q)}</n>` : q.q ? `<bad>p = ${q.p}: q = ${q.q} = ${L6.facStr(NT.factorString(q.q, '*'))}</bad>` : `<bad>p = ${q.p}: q = ${q.num}/${q.den}</bad>`; g.text(ctx, lbl, W / 2 + 30, -H / 2 + 20 + i * 46, { size: 28, anchor: 'l' }); ctx.globalAlpha = A; });
    if (!T.out.length) g.text(ctx, '<dim>no prime candidate in the window</dim>', 0, 0, { size: 32 });
  }, Object.assign({ w: 1600, h: 520, k: 99 }, o));
  const cv = curveMob(16, 15, { x: 640, y: 560, W: 760, H: 400, k: 0 }); cv.localBox = () => ({ l: -400, t: -260, r: 1150, b: 240 });
  const strip = LP.custom((ctx, p) => { const A = ctx.globalAlpha; [[4, 5, 13, 1], [6, 7, 31, 1], [8, 9, 57, 0], [16, 17, 241, 1], [18, 19, 307, 1]].forEach(([d, a, b, ok], i) => { const v = U.clamp(p.k - i); if (v <= 0) return; ctx.globalAlpha = A * v; const x = -720 + i * 360; g.panel(ctx, x - 160, -50, 320, 100, { fill: U.rgba(C.panel, .95), stroke: ok ? U.rgba(C.L, .8) : U.rgba(C.bad, .8) }); g.text(ctx, `<d>d = ${d}</d>:  ${a}, ${b}${d === 8 ? ' = 3 \u00b7 19' : ''}`, x, -14, { size: 28 }); g.text(ctx, ok ? `<good>${L6.fmt(d * d * d + 1)} = d\u00b3 + 1</good>` : '<bad>fails</bad>', x, 26, { size: 28 }); }); ctx.globalAlpha = A; }, { x: 960, y: 900, w: 1800, h: 110, k: 0 });
  s.say('Play with the curve. {@ch}Choose a row and a column, and see the window of allowed primes, the curve, {@which}and which candidates give a prime partner. {@hunt}Then hunt for rows where the ceiling, d cubed plus one, is reached.');
  s.play(LP.fadeOut(gd, ...cards, pn, pnB, { dur: .5 }));
  s.play(LP.create(cv, { dur: 1.4 }), { at: 'ch', offset: -.4 });
  s.play(cv.to({ k: 4 }, { dur: 2.6, ease: 'linear' }), { at: 'which', offset: -.3 });
  s.play(LP.create(strip, { dur: .2 }), strip.to({ k: 5 }, { dur: 2.6, ease: 'linear' }), { at: 'hunt', offset: -.3 });
  s.activity({ id: 'A4', title: 'The two-prime curve',
    prompt: 'Choose a class <phi>j</phi>/<d>d</d>. For which classes is the window empty, or without members?',
    controls: [{ type: 'slider', id: 'd', label: 'row <d>d</d>', min: 4, max: 200, value: 16 }, { type: 'slider', id: 'j', label: 'column <phi>j</phi>', min: 1, max: 199, value: 15 }],
    demoSize: [1000, 560], demoHeight: 430,
    demo: (d, v) => { L6.overlayExtras('phi&cd=' + v.d + '&cj=' + Math.min(v.j, v.d - 1) + '&cs=2', 'search this class in the Explorer'); const j = Math.min(v.j, v.d - 1); if (L6.gcd(v.d, j) !== 1) { d.add(LP.text(`<bad>gcd(${v.d}, ${j}) \u2260 1: there is no class ${j}/${v.d}</bad>`, { x: 500, y: 280, size: 30 })); return; } const m = curveMob(v.d, j, { x: 320, y: 300, W: 420, H: 380, k: 0 }); d.add(m); d.play(m.to({ k: 12 }, { dur: 2, ease: 'linear' })); },
    readout: v => { const j = Math.min(v.j, v.d - 1); if (L6.gcd(v.d, j) !== 1) return ''; const c = v.d - j; return `class <phi>${j}</phi>/<d>${v.d}</d>:  c = ${c},  window length (j \u2212 1)/c = ${((j - 1) / c).toFixed(2)};  ceiling (d+1)(j\u00b2+d)/c\u00b2 = ${L6.fmt(Math.floor((v.d + 1) * (j * j + v.d) / (c * c)))}`; },
    reveal: 'The window [(d+1)/c, (d+j)/c) has length (j \u2212 1)/c. Near the diagonal (c = 1) it is long and full of candidates; far from it (c = d \u2212 j large) it holds one candidate or none, and most classes have no two-prime member at all.',
    hold: 2 });
  const okD = []; for (let dd = 3; dd <= 128; dd++) if (NT.isPrime(dd + 1) && NT.isPrime(dd * dd - dd + 1)) okD.push(dd);
  s.activity({ id: 'A5', title: 'Hit the ceiling',
    prompt: 'Type a row <d>d</d>. When are <d>d</d> + 1 and <d>d</d>\u00b2 \u2212 <d>d</d> + 1 both prime, so that <n>d\u00b3 + 1</n> lands in the cell (<d>d</d>, <d>d</d> \u2212 1)? Predict how many <d>d</d> \u2264 128 work.',
    controls: [{ type: 'number', id: 'd', label: 'row <d>d</d>', min: 2, max: 100000, value: 18 }],
    demoSize: [1000, 400], demoHeight: 300,
    demo: (d, v) => { const D = Math.round(v.d), a = D + 1, b = D * D - D + 1, pa = NT.isPrime(a), pb = NT.isPrime(b); const ln = (t, y, c) => d.add(LP.text(t, { x: 500, y, size: 34, color: c })); ln(`<d>d + 1</d> = ${L6.fmt(a)}  ${pa ? '<good>prime</good>' : `<bad>= ${L6.facStr(NT.factorString(a, '*'))}</bad>`}`, 80); ln(`<d>d\u00b2 \u2212 d + 1</d> = ${L6.fmt(b)}  ${pb ? '<good>prime</good>' : `<bad>= ${L6.facStr(NT.factorString(b, '*'))}</bad>`}`, 150);
      if (pa && pb) { const t = LP.text(`<n>n = ${L6.fmt(a)} \u00d7 ${L6.fmt(b)} = ${L6.fmt(BigInt(D) ** 3n + 1n)} = d\u00b3 + 1</n>  in (<d>${D}</d>, <phi>${D - 1}</phi>)`, { x: 500, y: 250, size: 32 }); d.play(LP.fadeIn(t, { from: 'down' })); } else ln('<dim>the ceiling is not reached in this row</dim>', 250, C.dim); },
    check: { label: 'how many d \u2264 128?', answer: 16, right: `Sixteen: d = ${okD.join(', ')}. Infinitely many? That would follow from Schinzel's hypothesis H: a conjecture (paper D, Remark 3.3); unconditionally unknown.`, wrong: 'Not quite. Try a few rows, or count the pattern: d + 1 must be prime, so d is even.' },
    hold: 2 });

  /* ---- 6.10  fence 3: counting */
  s.title('Fence 3: how many');
  const thC = LP.tex(String.raw`\#\{\cn{n} \le x:\ \ph(\cn{n}) \mid \cphi{j}(\cn{n}-1)\} \le \big(\tau(\cphi{j})(1+\log x) + 4\cphi{j} + 2\big)\,x^{2/3} \quad (x \ge \cphi{j}^6)`, { x: 960, y: 240, size: 48 });
  const thCB = L6.badgeL('PROVED', 'paper D, Theorem 1.3 (Theorem C)', 560, 330);
  const ax2 = LP.axes({ x: 980, y: 660, w: 1150, h: 460, xr: [10, 1e16], yr: [1, 1e16], xlog: true, ylog: true, xlabel: 'x', ylabel: 'count up to x', size: 28, xfmt: v => { const e = Math.round(Math.log10(v)); return e % 3 ? '' : '10' + U.sup(e); }, yfmt: v => { const e = Math.round(Math.log10(v)); return e % 4 ? '' : e === 0 ? '1' : '10' + U.sup(e); } });
  const half = ax2.plot(x => x / 2, { color: C.dim, width: 4 });
  const bnd = ax2.plot(x => Math.pow(x, 2 / 3) * Math.log(x), { color: C.phi, width: 5 });
  const c3 = [9, 21, 65, 1729, 3201, 4125441, 380655711289345];
  const step = ax2.series(c3.flatMap((v, i) => [[v, Math.max(1, i)], [v, i + 1]]).concat([[1e16, 7]]), { color: C.n, width: 5 });
  const lh = LP.text('odd numbers  x/2', { size: 30, color: C.dim }), lb = LP.text('$x^{2/3} \\log x$', { size: 30, color: C.phi }), lc = LP.text('column 3: 7 members up to 10\u00b9\u2076', { size: 30, color: C.n });
  { const [a, b] = ax2.p(1e13, 5e12); lh.set({ x: a, y: b - 34 }); const [c, d] = ax2.p(1e14, Math.pow(1e14, 2 / 3) * Math.log(1e14)); lb.set({ x: c + 20, y: d + 40 }); const [e, f] = ax2.p(1e12, 7); lc.set({ x: e, y: f - 34 }); }
  s.say('Fence three counts. {@up}Up to x, the number of composites in a fixed row or a fixed column is at most a constant times x to the power two thirds, times the log of x. {@sl}Out of x over two odd numbers, that is a vanishing sliver.');
  s.play(LP.fadeOut(cv, strip, { dur: .5 }));
  s.play(LP.write(thC, { dur: 1.8 }));
  s.play(LP.fadeIn(thCB, { from: 'left' }), LP.create(ax2, { dur: .8 }));
  s.play(LP.create(bnd, { dur: 1.2 }), LP.fadeIn(lb));
  s.play(LP.create(half, { dur: 1 }), LP.fadeIn(lh), { at: 'sl', offset: -.4 });
  s.play(LP.create(step, { dur: 1.2 }), LP.fadeIn(lc));
  { const [x1, y1] = ax2.p(1e15, 5e14), [x2, y2] = ax2.p(1e15, 9); const gap = LP.arrow([x1 + 40, y1 + 10], [x2 + 40, y2 - 16], { color: C.d, width: 4, both: true }); const gl = LP.text('a vanishing sliver', { x: x1 - 150, y: (y1 + y2) / 2, size: 32, color: C.d }); s.play(LP.create(gap, { dur: .8 }), LP.fadeIn(gl)); s.play(LP.indicate(gl, { color: C.d, scale: 1.1 })); }

  /* ---- 6.11  the proof idea */
  s.clear({ dur: .5 });
  s.title('Fence 3: the idea of the proof');
  const pL = LP.text('<b>Case 1:</b>  the largest prime <n>p</n> > $x^{1/3}$\n\n<n>n</n> = m \u00b7 <n>p</n>,  m < $x^{2/3}$\n<n>p</n> \u2212 1 divides <phi>j</phi>(m \u2212 1)\n\nm and a divisor of <phi>j</phi>(m \u2212 1) decide <n>p</n>:\nabout $x^{2/3} \\log x$ choices', { x: 540, y: 470, size: 34, bg: U.rgba(C.panel, .95), bgStroke: U.rgba(C.phi, .7), pad: 30, cw: 760, ch: 480, align: 'left' });
  const pR = LP.text('<b>Case 2:</b>  all prime powers \u2264 $x^{1/3}$\n\nmultiply them one at a time until a divisor\nm of <n>n</n> lies in ($x^{1/3}$, $x^{2/3}$]\n\nthen k = <n>n</n>/m lies in one residue class\nmodulo \u03c6(m)/gcd(\u03c6(m), <phi>j</phi>)', { x: 1380, y: 470, size: 34, bg: U.rgba(C.panel, .95), bgStroke: U.rgba(C.phi, .7), pad: 30, cw: 760, ch: 480, align: 'left' });
  const blocks = LP.custom((ctx, p) => { const A = ctx.globalAlpha; const ws = [60, 90, 50, 110, 70]; let x = 0; ws.forEach((w, i) => { const v = U.clamp(p.k - i); if (v <= 0) return; ctx.globalAlpha = A * v; g.rrect(ctx, x, -24, w * LP.ease.out(v) - 4, 48, 8); ctx.fillStyle = U.rgba([C.n, C.L, C.base, C.phi, C.lam][i], .85); ctx.fill(); x += w; }); ctx.globalAlpha = A; g.line(ctx, 160, -44, 160, 44, { color: C.d, width: 3, dash: [6, 5] }); g.line(ctx, 330, -44, 330, 44, { color: C.d, width: 3, dash: [6, 5] }); g.text(ctx, '$x^{1/3}$', 160, 66, { size: 28, color: C.d }); g.text(ctx, '$x^{2/3}$', 330, 66, { size: 28, color: C.d }); }, { x: 1180, y: 790, w: 400, h: 130, k: 0 });
  blocks.localBox = () => ({ l: 0, t: -50, r: 400, b: 90 });
  const tot = LP.text('total:  O($x^{2/3} \\log x$)', { x: 540, y: 790, size: 40, weight: 700, color: C.phi });
  const q74 = LP.text('<dim>for column 1, Pomerance (and Luca and Pomerance) reached the exponent 1/2;\nfor general j this is open (paper D, Question 7.4)</dim>', { x: 960, y: 905, size: 28, align: 'center' });
  s.say('Split on the largest prime p. {@c1}If it exceeds the cube root of x, then p minus one divides j times m minus one, where m is the rest, {@dec}so m and a divisor decide p. {@c2}Otherwise a medium divisor m exists, {@res}and the rest lies in one residue class.');
  s.play(LP.fadeIn(pL, { from: 'left' }), { at: 'c1', offset: -.4 });
  s.play(LP.fadeIn(tot), LP.indicate(pL, { color: null, scale: 1.03 }), { at: 'dec' });
  s.play(LP.fadeIn(pR, { from: 'right' }), { at: 'c2', offset: -.4 });
  s.play(LP.create(blocks, { dur: .3 }), blocks.to({ k: 4 }, { dur: 1.8, ease: 'linear' }));
  s.play(LP.fadeIn(q74), LP.indicate(pR, { color: null, scale: 1.03 }), { at: 'res' });
  s.play(LP.indicate(tot, { color: C.phi, scale: 1.1 }));
});
