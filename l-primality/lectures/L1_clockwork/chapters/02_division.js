/* Chapter 2: long division is a clock. School division of 1/7, the machine, the dial and the hand, the thread,
   the loop, pigeonhole, tails (1/12), the coprimality theorem, period = order, n A = 10^L - 1, cyclic numbers, bases. */
LP.chapter('02_division', { title: 'Long division is a clock', subtitle: 'a remainder goes in, a digit and a remainder come out' }, s => {
  const { C, util: U, L1, g } = LP; const clamp = U.clamp;
  const shelf = L1.shelf(0); s.add(shelf);
  s.card({ hold: .3 });

  /* ---------------------------------------------------------------- 2.1  school long division */
  const X0 = 330, Y0 = 300, CW = 60, RH = 64;
  const cx = c => X0 + c * CW - 960, ry = r => Y0 + r * RH - 540;
  const school = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, k = p.k, sz = 54; const dimc = a => U.mix(C.text, C.faint, p.dim * a);
    const T = (str, c, r, col, a = 1, o = {}) => { if (a <= 0) return; ctx.globalAlpha = A * clamp(a); g.text(ctx, str, cx(c), ry(r), Object.assign({ size: sz, color: col, font: 'mono', weight: 600 }, o)); };
    const d0 = clamp(p._draw * 2);
    T('7', -2.1, 0, U.mix(C.n, C.faint, p.dim), d0);
    ctx.globalAlpha = A * d0; ctx.strokeStyle = dimc(1); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx(-1.3), ry(.55)); ctx.quadraticCurveTo(cx(-.95), ry(0), cx(-1.3), ry(-.55)); ctx.lineTo(cx(6.6), ry(-.55)); ctx.stroke();
    T('1', 0, 0, dimc(1), d0); T('.', .5, 0, dimc(1), d0); for (let c = 1; c <= 6; c++) T('0', c, 0, dimc(1), d0);
    const ph = (i, f) => clamp((k - (i - 1) - f) * 6);    // appearance of an element of step i at fraction f
    T('0.', -.1, -1.15, dimc(1), ph(1, .2), {}); 
    const Q = [1, 4, 2], S = ['7', '28', '14'], R = [3, 2, 6];
    for (let i = 1; i <= 3; i++) {
      const c = i, r = 2 * i - 1;  // subtrahend row r, remainder row r+1, digit column c
      T(String(Q[i - 1]), c, -1.15, U.mix(C.text, C.faint, p.dim), ph(i, .3));
      T('\u2212', c - S[i - 1].length + .35, r, dimc(1), ph(i, .45), { size: 44 });
      T(S[i - 1], c - (S[i - 1].length - 1) / 2, r, dimc(1), ph(i, .45));
      const ru = ph(i, .6); if (ru > 0) { ctx.globalAlpha = A * ru; ctx.strokeStyle = dimc(1); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx(c - 1.5), ry(r + .5)); ctx.lineTo(cx(c - 1.5) + (CW * 2) * ru, ry(r + .5)); ctx.stroke(); }
      T(String(R[i - 1]), c, r + 1, C.L, ph(i, .75));
      if (i < 3) T('0', c + 1, r + 1, dimc(1), ph(i + 1, .05));
      const cu = clamp(p.circ - (i - 1)); if (cu > 0) { ctx.globalAlpha = A * cu; ctx.strokeStyle = C.L; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(cx(c), ry(r + 1), 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cu); ctx.stroke(); }
    }
    const cu0 = clamp(p.circ0); if (cu0 > 0) { ctx.globalAlpha = A * cu0; ctx.strokeStyle = C.L; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(cx(0), ry(0), 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cu0); ctx.stroke(); }
    ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1920, h: 1080, k: 0, circ: 0, circ0: 0, dim: 0 });
  const remAt = i => i === 0 ? [X0, Y0] : [X0 + i * CW, Y0 + 2 * i * RH];
  const KX = 880; const keepHead = LP.text('what we keep', { x: KX, y: 232, size: 34, color: C.L });
  const keep = [1, 3, 2, 6].map((v, i) => { const [x, y] = remAt(i); return L1.token(v, { x, y, size: 44, opacity: 0 }); });
  const keepTo = i => [KX, 310 + i * 92];
  s.say('Divide one by seven, the way you learned at school. {@s1}Bring down a zero: ten. Seven goes once, remainder three. {@s2}Bring down a zero: thirty. Seven goes four times, remainder two. {@s3}Then twenty: twice, remainder six. {@w}Watch what we write down, and watch what we keep.');
  s.play(LP.create(school, { dur: 1 }), LP.fadeIn(keepHead).delay(.6));
  s.play(LP.to(school, { circ0: 1 }, { dur: .5 }), LP.to(keep[0], { opacity: 1 }, { dur: .3 }), LP.to(keep[0], { x: keepTo(0)[0], y: keepTo(0)[1] }, { dur: .8 }).delay(.3));
  for (let i = 1; i <= 3; i++) {
    s.at('s' + i);
    s.play(LP.to(school, { k: i }, { dur: 2.2, ease: 'linear' }));
    s.play(LP.to(school, { circ: i }, { dur: .45 }), LP.to(keep[i], { opacity: 1 }, { dur: .25 }), LP.to(keep[i], { x: keepTo(i)[0], y: keepTo(i)[1] }, { dur: .8 }).delay(.25));
  }
  s.at('w'); s.play(LP.indicate(keep, { color: C.L, scale: 1.15, dur: 1 }));

  /* ---------------------------------------------------------------- 2.2  the machine */
  const MX = 1380, MY = 430;
  const machine = LP.rect({ x: MX, y: MY, w: 560, h: 240, r: 28, stroke: C.base, width: 3, fill: U.rgba(C.panel, .85) });
  const mlab = LP.text('machine', { x: MX, y: MY - 158, size: 34, color: C.base, weight: 600 });
  const inTok = L1.token(3, { x: keepTo(1)[0], y: keepTo(1)[1] });
  const inner = LP.tex(String.raw`\cb{10}\cdot \cL{3} = \cn{7}\cdot 4 + \cL{2}`, { x: MX, y: MY, size: 58 });
  const outDigit = LP.text('4', { x: MX, y: MY + 90, size: 64, weight: 700, font: 'mono' });
  const outTok = L1.token(2, { x: MX + 220, y: MY });
  const rule = LP.tex(String.raw`\cb{10}\,\cL{r} = \cn{n}\,a + \cL{r'}`, { x: MX, y: MY, size: 66 });
  s.say('For its next step the machine needs only the current remainder. {@nd}Not the digits already written. {@in}A remainder goes in; {@out}a digit and a new remainder come out. {@rule}One rule: multiply by ten, then take away as many sevens as you can.');
  s.play(LP.to(school, { dim: 1 }, { dur: 1 }), LP.create(machine, { dur: .8 }), LP.fadeIn(mlab).delay(.3));
  s.at('nd'); s.play(LP.indicate(keep, { color: C.L, scale: 1.1, dur: .8 }));
  s.at('in'); s.play(LP.fadeIn(inTok, { dur: .2 }), LP.to(inTok, { x: MX - 300, y: MY }, { dur: .8 }));
  s.play(LP.to(inTok, { x: MX - 220, opacity: 0 }, { dur: .4 }), LP.write(inner, { dur: .9 }));
  s.at('out');
  s.play(LP.fadeIn(outDigit, { dur: .2 }), LP.to(outDigit, { y: MY + 250 }, { dur: .8, ease: 'in' }), LP.fadeIn(outTok, { dur: .2 }), LP.to(outTok, { x: MX + 360 }, { dur: .8 }));
  s.at('rule');
  s.play(LP.morph(inner, rule, { dur: 1.2 }), LP.fadeOut(outDigit, outTok, { dur: .5 }));
  s.play(LP.to(rule, { y: 200, size: 60 }, { dur: .9 }), LP.fadeOut(machine, mlab, { dur: .6 }));

  /* ---------------------------------------------------------------- 2.3  seat the remainders around a dial */
  const dial = L1.dial({ n: 7, R: 300 });
  dial.seats.set({ so: new Array(7).fill(0) });
  const tape = L1.tape({ str: '142857', x: 1060, y: 780, cell: 64, ch: 82, size: 54 });
  const p7 = dial.path([1, 3, 2, 6, 4, 5, 1], { color: C.L });
  const mapsto = LP.tex(String.raw`\cL{r} \;\mapsto\; \cb{10}\,\cL{r} \bmod \cn{7}`, { x: L1.FX, y: 320, size: 60 });
  s.say('So let us seat the remainders around a dial. {@seven}Seven seats, numbered zero to six, and one hand that points at the current remainder. {@one}It starts at one, because we are dividing one. {@tick}Every tick multiplies by ten and wraps around the dial.');
  s.play(LP.fadeOut(school, keepHead, { dur: .6 }), LP.create(dial.ring, { dur: 1 }));
  s.play(LP.stagger(.25, keep.map((t, i) => LP.to(t, { x: dial.pt([1, 3, 2, 6][i])[0], y: dial.pt([1, 3, 2, 6][i])[1], scale: .7 }, { dur: .9 }))));
  s.play(LP.fadeOut(keep, { dur: .3 }), dial.seatProp('so', [1, 3, 2, 6], 1, { lag: 0, dur: .3 }));
  s.at('seven'); s.play(dial.seatProp('so', [0, 4, 5], 1, { lag: .2, dur: .4 }));
  s.at('one'); s.play(dial.showHand(1), dial.light([1], C.L));
  s.at('tick'); s.play(dial.tick(p7, 0, { dur: .8, light: C.L, tape, ti: 0 }), LP.fadeIn(tape, { dur: .01 }));
  s.play(LP.write(mapsto, { dur: 1 }));

  /* ---------------------------------------------------------------- 2.4  the thread: digit = full turns, remainder = end point */
  const TH = '#9fd8ee', UNITPX = 22, SX = 1100, SY = 520, [DX, DY] = L1.DL;
  const thread = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, u = p.u, Rs = 250; ctx.globalAlpha = A * clamp(p._draw * 2);
    // straight part (what is not yet wound)
    const x0 = SX + u * UNITPX - 960, x1 = SX + 30 * UNITPX - 960, y = SY - 540;
    if (x1 - x0 > 1) { g.line(ctx, x0, y, x1, y, { color: TH, width: 6 }); for (let i = Math.ceil(u); i <= 30; i++) { const x = SX + i * UNITPX - 960; g.line(ctx, x, y - 10, x, y + 10, { color: TH, width: 2 }); } }
    // wound part: a spiral inside the dial, starting at seat 0, clockwise, shrinking 12 px per turn
    if (u > 0) { ctx.beginPath(); const N = Math.ceil(u * 12); for (let i = 0; i <= N; i++) { const q = u * i / N, a = 2 * Math.PI * q / 7, r = Rs - 12 * q / 7; const X = DX - 960 + r * Math.sin(a), Y = DY - 540 - r * Math.cos(a); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); } ctx.strokeStyle = TH; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
      for (let i = 1; i <= Math.floor(u); i++) { const a = 2 * Math.PI * i / 7, r = Rs - 12 * i / 7; g.dot(ctx, DX - 960 + r * Math.sin(a), DY - 540 - r * Math.cos(a), i % 7 ? 3.5 : 7, i % 7 ? TH : C.n); }
      const a = 2 * Math.PI * u / 7, r = Rs - 12 * u / 7; g.dot(ctx, DX - 960 + r * Math.sin(a), DY - 540 - r * Math.cos(a), 10, TH, 1.2); }
    ctx.globalAlpha = A;
  }, { x: 960, y: 540, w: 1920, h: 1080, u: 0 });
  const tlab = LP.tex(String.raw`\cb{10}\cdot \cL{3} = 30`, { x: SX + 15 * UNITPX, y: SY - 70, size: 54 });
  const turns = LP.counter({ x: DX, y: DY + 4, size: 84, value: 0, color: C.text });
  turns.bind({ value: t => Math.floor(thread.at(t).u / 7 + 1e-6) });
  const turnLab = LP.text('full turns', { x: DX, y: DY + 70, size: 30, color: C.dim });
  s.say('And the digit? {@t}Take a thread ten times as long as the remainder, and wind it around the dial. {@w}From three: thirty units, four full turns, two left over. {@d}The full turns are the digit. {@e}Where the thread ends is the next seat.');
  s.play(LP.fadeOut(mapsto, rule, { dur: .4 }));
  s.at('t'); s.play(LP.create(thread, { dur: .5 }), LP.write(tlab));
  s.play(LP.to(dial.seats, { numA: 0 }, { dur: .4 }), LP.fadeIn(turns, turnLab));
  s.at('w'); s.play(LP.to(thread, { u: 30 }, { dur: 3.4, ease: 'inOut' }));
  s.play(dial.pulseSeat(2, { dur: .9 }));
  s.at('d');
  const tc = tape.cellPt(1);
  s.play(LP.to(turns, { x: tc[0], y: tc[1], size: 42 }, { dur: 1 }), LP.fadeOut(turnLab, { dur: .4 }));
  s.play(LP.hide(turns), LP.to(tape, { k: 2 }, { dur: .05 }));
  s.at('e');
  s.play(LP.fadeOut(thread, tlab, { dur: .6 }), dial.tick(p7, 1, { dur: .8, light: C.L }), LP.to(dial.seats, { numA: 1 }, { dur: .5 }));

  /* ---------------------------------------------------------------- 2.5  let it run */
  s.say('Now let it run. {@w}One, three, two, six, four, five, and back to one. {@h}The hand has returned to its first seat. Since the seat is all the machine remembers, everything must now repeat. {@r}One four two, eight five seven, for ever.');
  s.play(dial.handTo(1, { dur: .7 }), LP.to(p7, { alpha: 0 }, { dur: .5 }), LP.to(tape, { cell: 42, size: 40, ch: 60 }, { dur: .01 }).delay(.4), L1.retape(tape, '142857142857142857', { braces: [[0, 5, 'L = 6'], [6, 11, 'L = 6'], [12, 17, 'L = 6']] }), dial.clearSeats());
  s.play(dial.light([1], C.L, { dur: .2 }));
  s.at('w', -.1);
  const run5 = dial.run([1, 3, 2, 6, 4, 5, 1], { per: .55, light: C.L, tape, ti: 0 });
  s.play(run5.anim);
  s.at('h'); s.play(dial.pulseSeat(1, { dur: 1 }));
  s.at('r', -.3);
  const fast = [1, 3, 2, 6, 4, 5, 1, 3, 2, 6, 4, 5, 1];
  s.play(dial.run(fast, { per: .2, path: run5.path, draw: false, light: false, tape, ti: 6, ease: 'linear' }).anim);
  s.play(LP.to(tape, { bk: 3 }, { dur: 1.2, ease: 'linear' }));

  /* ---------------------------------------------------------------- 2.6  pigeonhole: at most n - 1 ticks */
  const d17 = L1.dial({ n: 17, R: 300, labels: false });
  const o17 = L1.orbit(10, 17);
  const tk = LP.counter({ x: L1.FX - 70, y: 330, size: 110, value: 0, color: C.n, anchor: 'r' });
  const tkl = LP.text('ticks', { x: L1.FX - 40, y: 340, size: 44, color: C.dim, anchor: 'l' });
  const most = LP.tex(String.raw`\text{at most } \cn{n}-1 \text{ ticks}`, { x: L1.FX, y: 470, size: 54 });
  const Lle = LP.tex(String.raw`\cL{L} \le \cn{n}-1`, { x: L1.FX, y: 600, size: 66 });
  const tape17 = L1.tape({ str: '0588235294117647', x: 1040, y: 800, cell: 46, ch: 62, size: 42 });
  s.say('Must this always happen? {@d}A dial with n seats has only n minus one besides zero. {@a}After that many ticks at the latest, the hand must sit down somewhere it has been before. {@s}So the decimal either stops or repeats, and the period is always shorter than n.');
  s.play(LP.fadeOut(dial, tape, { dur: .6 }));
  s.play(LP.create(d17, { dur: 1.1 }), LP.fadeIn(tk, tkl));
  s.at('d', -.4); s.play(d17.showHand(1, { dur: .2 }), d17.light([1], C.L, { dur: .2 }), LP.fadeIn(tape17, { dur: .01 }));
  const r17 = d17.run(o17, { per: .25, light: C.L, tape: tape17, ti: 0, width: 3 });
  s.play(r17.anim, LP.count(tk, 16, { dur: .25 * 16, ease: 'linear' }));
  s.at('a', -.2); s.play(LP.write(most), d17.pulseSeat(1, { dur: 1 }));
  s.at('s'); s.play(LP.write(Lle));

  /* ---------------------------------------------------------------- 2.7  one over twelve: a tail, then a loop */
  const d12 = L1.dial({ n: 12, R: 300 });
  const tape12 = L1.tape({ str: '08333', x: 1060, y: 780, cell: 64, ch: 82, size: 54, dc: [C.dim, C.dim, C.L, C.L, C.L] });
  const p12 = d12.path([1, 10, 4, 4], { color: C.L, segc: [C.dim, C.dim, C.L] });
  const chain = LP.tex(String.raw`\pt{a}{1} \;\to\; \pt{b}{10} \;\to\; \pt{c}{4}\;\pt{d}{\circlearrowleft}`, { x: L1.FX, y: 330, size: 84 });
  s.say('It returns, yes, but where? {@t}Try one over twelve: zero point zero eight three three three. {@h}The hand goes from one to ten, from ten to four, {@s}and stays there. {@n}Seat one is never visited again: a tail, then a loop.');
  s.play(LP.fadeOut(d17, tk, tkl, most, Lle, tape17, { dur: .6 }));
  s.play(LP.create(d12, { dur: 1 }));
  s.at('t'); s.play(d12.showHand(1, { dur: .3 }), d12.light([1], C.dim), LP.fadeIn(tape12, { dur: .01 }));
  s.at('h'); s.play(d12.tick(p12, 0, { dur: .7, light: C.dim, tape: tape12, ti: 0 }), d12.tick(p12, 1, { dur: .7, light: C.L, tape: tape12, ti: 1 }).delay(.9));
  s.at('s'); s.play(d12.tick(p12, 2, { dur: .7, tape: tape12, ti: 2 }), LP.wiggle(d12.hand, { amp: .02 }));
  s.play(L1.print(tape12, 5, { dur: .8, from: d12.pt(4) }));
  s.at('n');
  s.play(LP.write(chain, { dur: 1.1 }));
  const bt = LP.brace(LP.unionBox([chain.part('a').box(), chain.part('b').box()]), { label: 'tail', color: C.dim, labelSize: 38 });
  const bl = LP.brace(LP.unionBox([chain.part('c').box(), chain.part('d').box()]), { label: 'loop', color: C.L, labelSize: 38 });
  s.play(LP.create(bt), LP.create(bl).delay(.4), LP.recolor(chain.part('a'), C.dim), LP.recolor(chain.part('b'), C.dim), LP.recolor(chain.part('c'), C.L), LP.recolor(chain.part('d'), C.L));

  /* ---------------------------------------------------------------- 2.8  a tail needs a collision */
  const e1 = LP.tex(String.raw`\cb{10}\cdot 10 \equiv \cb{10}\cdot 4 \pmod{\cn{12}}`, { x: L1.FX, y: 330, size: 54 });
  const e2 = LP.tex(String.raw`\cn{12} \mid \cb{10}\cdot(10-4) = 60`, { x: L1.FX, y: 430, size: 54 });
  const e3 = LP.tex(String.raw`\cn{12} \nmid 6`, { x: L1.FX, y: 520, size: 54 });
  const e4 = LP.tex(String.raw`\cn{12} = \pt{a}{2}\cdot 6, \qquad \cb{10} = \pt{b}{2}\cdot 5`, { x: L1.FX, y: 610, size: 54 });
  const e5 = LP.tex(String.raw`\cn{n} \mid \pt{t}{\cb{10}}\,(r-s)`, { x: L1.FX, y: 730, size: 58 });
  const e6 = LP.tex(String.raw`\gcd(\cn{n},\cb{10})=1:\quad \cn{n}\mid r-s \;\Rightarrow\; r = s`, { x: L1.FX, y: 840, size: 54 });
  s.say('A tail needs a collision: one seat, reached from two different seats. {@f}Here, four is reached from ten, and from four itself. {@m}Then ten times the difference is a multiple of n, although the difference is not. {@g}That can only happen if n shares a factor with ten.');
  s.play(LP.fadeOut(chain, bt, bl, tape12, { dur: .5 }));
  s.at('f'); s.play(LP.to(p12, { segc: [C.dim, C.bad, C.bad] }, { dur: .6 }), d12.light([4], C.bad), LP.write(e1));
  s.at('m'); s.play(LP.write(e2)); s.play(LP.write(e3, { dur: .7 }));
  s.at('g'); s.play(LP.write(e4)); s.play(LP.recolor(e4.part('a'), C.bad), LP.recolor(e4.part('b'), C.bad), LP.indicate([e4.part('a'), e4.part('b')], { color: C.bad, scale: 1.4 }));
  const cr5 = LP.cross(e5.part('t')); s.play(LP.write(e5)); s.play(LP.create(cr5), LP.write(e6).delay(.3));

  /* ---------------------------------------------------------------- 2.9  the first theorem */
  const d21 = L1.dial({ n: 21, R: 245, x: 390, y: 500 });
  const d12b = L1.dial({ n: 12, R: 165, x: 945, y: 520, lsize: 28 });
  const a21 = d21.allArrows(10, { color: C.L, alpha: .55, width: 2.2 });
  const a12 = d12b.allArrows(10, { color: C.L, alpha: .55, width: 2.2, hot: [0, 2, 4, 6, 8, 10] });
  const thm = LP.tex(String.raw`\tfrac{1}{\cn{n}}\ \text{purely periodic} \iff \gcd(\cn{n},\cb{10})=1`, { x: 1500, y: 330, size: 48 });
  const half = LP.tex(String.raw`\pt{l}{\cb{10}^{k}} = \pt{r}{\cn{n}\,m}\; \pt{one}{+\;1}`, { x: 1500, y: 560, size: 66 });
  const halfNote = LP.text('<bad>2</bad> or <bad>5</bad> divides both $10^k$ and $n\\,m$, but not 1', { x: 1500, y: 670, size: 34, color: C.dim });
  s.say('So here is a first theorem. {@a}If n has no factor two and no factor five, every seat has exactly one arrow in and one arrow out. {@b}No tails, only loops: the decimal repeats from the first digit. {@c}If n has such a factor, the hand never returns to one.');
  s.play(LP.fadeOut(d12, e1, e2, e3, e4, e5, e6, cr5, { dur: .6 }));
  s.play(LP.create(d21, { dur: 1 }), LP.create(d12b, { dur: 1 }).delay(.2));
  s.at('a'); s.play(LP.create(a21, { dur: 1.6 }), LP.create(a12, { dur: 1.6 }).delay(.3));
  s.play(LP.to(a12, { hotA: 1 }, { dur: .6 }), d12b.light([0, 2, 4, 6, 8, 10], C.bad, { lag: .05 }));
  s.at('b'); s.play(LP.write(thm, { dur: 1.3 }));
  s.badge('PROVED');
  s.at('c'); s.play(LP.write(half)); s.play(LP.recolor(half.part('l'), C.bad), LP.recolor(half.part('r'), C.bad), LP.fadeIn(halfNote));
  s.play(LP.wiggle(half.part('one'), { amp: .25, dur: 1 }), LP.indicate(half.part('one'), { color: C.text, scale: 1.4, dur: 1 }));

  s.activity({
    id: 'division-machine', title: 'The division machine',
    prompt: 'Move <n>n</n> and watch the hand. Find three numbers whose decimal has a tail and three without. What do the numbers <i>with</i> a tail have in common?',
    controls: [{ type: 'slider', id: 'n', label: 'modulus <n>n</n>', min: 2, max: 60, value: 12 }],
    demo: (d, v) => {
      const n = v.n, e = L1.expand(n), seq = e.rem.concat([e.back]);
      const D = L1.dial({ n, R: 370, x: 520, y: 540, labels: n <= 24, lsize: 34 });
      const segc = seq.slice(1).map((r, j) => j < e.i0 ? C.dim : C.L);
      const P = D.path(seq, { color: C.L, segc });
      const digs = e.pre.concat(e.per).join('');
      const T = L1.tape({ str: digs.slice(0, 14), x: 1000, y: 280, cell: 62, ch: 84, size: 58, dc: digs.split('').map((_, i) => i < e.pre.length ? C.dim : C.L) });
      d.add(D, T);
      d.add(LP.text(`1/<n>${n}</n> = 0.` + (e.pre.length ? `<dim>${e.pre.join('')}</dim>` : '') + `<L>${e.per.join('').slice(0, 24)}</L>${e.per.length > 24 ? '\u2026' : ''}<L>${e.per.join('').slice(0, Math.min(6, e.per.length))}</L>\u2026`, { x: 1000, y: 470, size: 60, anchor: 'l', font: 'mono', maxWidth: 880 }));
      d.add(LP.text(e.pre.length ? `tail: <dim>${e.pre.length} digit${e.pre.length > 1 ? 's' : ''}</dim>   loop: <L>${e.per.length}</L>` + (e.back === 0 ? '  (the decimal stops: the loop is seat 0)' : '') : `no tail: the loop of length <L>${e.per.length}</L> starts at once`, { x: 1000, y: 640, size: 52, anchor: 'l', maxWidth: 880 }));
      d.play(D.showHand(1, { dur: .2 }));
      const per = Math.min(.45, 9 / seq.length);
      for (let j = 0; j < seq.length - 1; j++) d.play(D.tick(P, j, { dur: per, light: j + 1 < e.i0 ? C.dim : C.L, tape: j < 14 ? T : null, ti: 0 }));
    },
    choices: ['even', 'divisible by 2 or by 5', 'not prime'], answer: 1,
    feedback: ['Not only even ones: 1/15 = 0.0666\u2026 has a tail, and 15 is odd.', 'Yes. A tail appears exactly when n shares a factor 2 or 5 with 10.', 'No: 1/21 = 0.047619 047619\u2026 has no tail, though 21 = 3 \u00d7 7. (And 1/8 = 0.125 stops: its loop is seat 0.)'],
    reveal: 'A tail appears exactly for <n>n</n> divisible by 2 or 5. In the Explorer: <m>explorer/index.html#decimal&n=12&b=10</m>',
    hold: 1.5,
  });

  /* ---------------------------------------------------------------- 2.10  period = multiplicative order */
  const D7 = L1.dial({ n: 7, R: 300 });
  const seq7 = [1, 3, 2, 6, 4, 5];
  const pw = seq7.map((r, k) => { const [x, y] = D7.pt(r, 300 + 16 + 100); return LP.tex(String.raw`\cb{10}^{${k}}`, { x, y, size: 44 }); });
  const [x1, y1] = D7.pt(1, 416);
  const pw6 = LP.tex(String.raw`= \cb{10}^{\cL{6}}`, { x: x1 + 110, y: y1, size: 44 });
  const ordA = LP.tex(String.raw`\cL{L}_{\cb{10}}(\cn{n}) = \min\{\,k\ge 1 : \cb{10}^{k} \equiv 1 \!\!\pmod{\cn{n}}\,\}`, { x: L1.FX + 40, y: 420, size: 50 });
  const ordB = LP.tex(String.raw`= \pt{o}{\operatorname{ord}_{\cn{n}}(\cb{10})}`, { x: L1.FX + 40, y: 540, size: 60 });
  s.say('The period now gets its proper name. {@k}After k ticks, the hand stands at ten to the power k, modulo n. {@L}The period L is the first k for which ten to the power k is congruent to one. {@o}That is the multiplicative order of ten, modulo n. The period is an order.');
  s.play(LP.fadeOut(d21, d12b, thm, half, halfNote, { dur: .6 }));
  s.play(LP.create(D7, { dur: 1 }));
  s.at('k'); s.play(D7.showHand(1, { dur: .3 }), D7.light([1], C.L), LP.write(pw[0], { dur: .4 }));
  const p10 = D7.path([1, 3, 2, 6, 4, 5, 1], { color: C.L });
  for (let j = 0; j < 6; j++) s.play(D7.tick(p10, j, { dur: .55, light: C.L }), j < 5 ? LP.write(pw[j + 1], { dur: .4 }).delay(.3) : LP.write(pw6, { dur: .5 }).delay(.3));
  s.at('L'); s.play(LP.write(ordA, { dur: 1.4 }));
  const obr = LP.brace(ordB.part('o'), { label: 'multiplicative order', labelSize: 36, color: C.L }); s.at('o'); s.play(LP.write(ordB)); s.play(LP.create(obr));
  s.badge('PROVED');

  /* ---------------------------------------------------------------- 2.11  n A = 10^L - 1 */
  const dg = '142857142857';
  const r1 = LP.tex(String.raw`\cb{10}^{6}\cdot\frac{1}{\cn{7}} = 142857\pt{dot}{.}` + dg.split('').map((c, i) => `\\pt{x${i}}{\\cL{${c}}}`).join('') + String.raw`\pt{xe}{\ldots}`, { x: 900, y: 330, size: 64 });
  const r2 = LP.tex(String.raw`\frac{1}{\cn{7}} = 0\pt{dot}{.}` + dg.split('').map((c, i) => `\\pt{y${i}}{\\cL{${c}}}`).join('') + String.raw`\pt{ye}{\ldots}`, { x: 900, y: 460, size: 64 });
  r2.shift(r1.part('dot').box().cx - r2.part('dot').box().cx, 0);
  const minus = LP.tex('-', { x: r1.box().l - 10, y: 460, size: 64 });
  const bar = LP.line([r1.box().l - 40, 535], [r1.box().r + 10, 535], { color: C.dim, width: 3 });
  const r3 = LP.tex(String.raw`(\cb{10}^{6}-1)\cdot\frac{1}{\cn{7}} = \cL{142857}`, { x: 960, y: 640, size: 64 });
  const nA = LP.tex(String.raw`\cn{n}\cdot \cL{A} = \cb{10}^{\cL{L}} - 1`, { x: 960, y: 640, size: 96 });
  const nAbox = LP.surround(nA, { pad: 26, color: C.L });
  const nines = LP.tex(String.raw`\cn{7}\times \cL{142857} = 999999`, { x: 960, y: 820, size: 64 });
  s.say('One line of algebra belongs here. {@A}Call the repeating block A. {@s}Shift the decimal by L places and subtract: {@c}the endless tails cancel. {@r}What remains says: n times A equals ten to the L, minus one. {@n}A row of nines. Seven times {s:142857|one four two, eight five seven}: six nines.');
  s.play(LP.fadeOut(D7, pw, pw6, ordA, ordB, obr, { dur: .6 }));
  s.at('A'); s.play(LP.write(r2, { dur: 1.2 }));
  s.at('s'); s.play(LP.write(r1, { dur: 1.2 }), LP.fadeIn(minus), LP.create(bar).delay(.6));
  s.at('c');
  s.play(LP.stagger(.13, dg.split('').map((_, i) => LP.seq(LP.par(LP.indicate(r1.part('x' + i), { color: C.L, scale: 1.3, dur: .35 }), LP.indicate(r2.part('y' + i), { color: C.L, scale: 1.3, dur: .35 })), LP.par(LP.to(r1.part('x' + i), { opacity: 0 }, { dur: .3 }), LP.to(r2.part('y' + i), { opacity: 0 }, { dur: .3 }))))), LP.to([r1.part('xe'), r2.part('ye')], { opacity: 0 }, { dur: .4 }).delay(1.5));
  s.play(LP.write(r3, { dur: 1 }));
  s.at('r'); s.play(LP.fadeOut(r1, r2, minus, bar, { dur: .5 }), LP.morph(r3, nA, { dur: 1.2 }));
  s.play(LP.create(nAbox, { dur: .6 }));
  s.at('n'); s.play(LP.write(nines, { dur: 1.1 }));

  /* ---------------------------------------------------------------- 2.12  the party trick: 2/7 is the same loop, entered elsewhere */
  const DC = L1.dial({ n: 7, R: 300 });
  const ord = [1, 3, 2, 6, 4, 5];
  const tint = r => L1.T[ord.indexOf(r)];
  const loopC = DC.path([1, 3, 2, 6, 4, 5, 1], { color: C.L, segc: ord.map(tint), width: 5 });
  const chordDigit = ord.map(r => { const a = DC.pt(r), b = DC.pt(U.mod(10 * r, 7)); return LP.text(String(Math.floor(10 * r / 7)), { x: a[0] * .7 + b[0] * .3, y: a[1] * .7 + b[1] * .3, size: 40, weight: 700, font: 'mono', color: tint(r), bg: U.rgba(C.bg0, .92), pad: 8 }); });
  const rowsT = [], rowsL = [];
  for (let k = 1; k <= 6; k++) {
    const y = 225 + (k - 1) * 100; const e = L1.expand(7, 10, k);
    const digs = e.per.join(''); const rem = e.rem;
    rowsT.push(L1.tape({ str: digs, x: 1290, y, cell: 58, ch: 70, size: 46, dc: rem.map(tint) }));
    rowsL.push(LP.tex(String.raw`\tfrac{${k}}{\cn{7}} = 0.`, { x: 1270, y, size: 54, anchor: 'r' }));
  }
  s.say('This explains a famous party trick. {@d}Double {s:142857|one four two, eight five seven}: {s:285714|two eight five, seven one four}. {@t}Triple it: {s:428571|four two eight, five seven one}. {@s}The same digits, rotated. {@c}Of course! Two over seven is the same loop, entered at a different seat.');
  s.play(LP.fadeOut(nA, nAbox, nines, { dur: .5 }));
  s.play(LP.create(DC, { dur: .9 }), LP.to(loopC, { k: 6 }, { dur: 1.2, ease: 'linear' }).delay(.4), LP.fadeIn(chordDigit, { lag: .1 }).delay(.8), LP.fadeIn(rowsL[0]), LP.to(rowsT[0], { k: 6 }, { dur: .9, ease: 'linear' }).delay(.5));
  const runFrom = (k, per) => { const seq = U.orbit(10, 7, k, true); return LP.seq(DC.showHand(k, { dur: .25 }), ...seq.slice(0, -1).map((r, j) => LP.par(DC.handTo(seq[j + 1], { dur: per, cw: true }), LP.anim(per, (t0, D) => { const T = rowsT[k - 1]; LP.ensureOn(T, t0); const [fx, fy] = DC.pt(r); LP.stepProp(T, 'fx', t0, fx); LP.stepProp(T, 'fy', t0, fy); LP.tween(T, 'k', t0, D, j + 1, { from: j, ease: 'linear' }); }, [rowsT[k - 1]])))); };
  s.at('d'); s.play(LP.fadeIn(rowsL[1], { dur: .3 }), runFrom(2, .45));
  s.at('t'); s.play(LP.fadeIn(rowsL[2], { dur: .3 }), runFrom(3, .4));
  s.at('s'); s.play(LP.fadeIn(rowsL.slice(3), { lag: .6, dur: .3 }), LP.seq(runFrom(4, .1), runFrom(5, .1), runFrom(6, .1)));
  s.at('c'); s.play(LP.indicate(rowsT.map(t => t), { color: null, scale: 1.04, dur: .9 }), DC.pulseSeat(2, { dur: 1 }));

  /* ---------------------------------------------------------------- 2.13  other bases */
  const bases = [2, 8, 3, 10], XS = [330, 750, 1170, 1590];
  const bd = bases.map((b, i) => L1.dial({ n: 7, R: 150, x: XS[i], y: 440, lsize: 28, numSize: 52 }));
  const bh = bases.map((b, i) => LP.tex(String.raw`\cb{b = ${b}}`, { x: XS[i], y: 210, size: 52 }));
  const exp = bases.map(b => L1.expand(7, b));
  const bdig = bases.map((b, i) => LP.tex(String.raw`0.\overline{${exp[i].per.join('')}}`, { x: XS[i], y: 690, size: 48 }));
  const bL = bases.map((b, i) => LP.tex(String.raw`\cL{L = ${exp[i].per.length}}`, { x: XS[i], y: 770, size: 48 }));
  const same = LP.tex(String.raw`\cb{10} \equiv \cb{3} \pmod{\cn{7}}`, { x: 1380, y: 870, size: 56 });
  const Lb = LP.tex(String.raw`\cL{L}_{\cb{b}}(\cn{n})`, { x: 560, y: 870, size: 64 });
  s.say('Nothing here needed ten. {@b}In any base b, the hand multiplies by b instead. {@two}In base two, one over seven repeats after three digits. {@eight}In base eight, the hand never moves. {@three}And base three walks exactly like base ten, {@same}because on this dial, ten and three are the same seat.');
  s.play(LP.fadeOut(DC, chordDigit, rowsT, rowsL, { dur: .6 }));
  s.play(LP.create(bd, { lag: .15, dur: 1 }), LP.fadeIn(bh, { lag: .15 }));
  s.at('b'); s.play(...bd.map(D => D.showHand(1, { dur: .3 })), ...bd.map(D => D.light([1], C.L)));
  const runs = bases.map((b, i) => bd[i].run(L1.orbit(b, 7), { per: .45, light: C.L }));
  s.at('two'); s.play(runs[0].anim, LP.write(bdig[0]).delay(.5), LP.write(bL[0]).delay(.8));
  s.at('eight'); s.play(runs[1].anim, LP.wiggle(bd[1].hand, { amp: .03 }), LP.write(bdig[1]).delay(.3), LP.write(bL[1]).delay(.5));
  s.at('three'); s.play(runs[2].anim, runs[3].anim, LP.write(bdig[2]).delay(1.5), LP.write(bL[2]).delay(1.8), LP.write(bdig[3]).delay(1.6), LP.write(bL[3]).delay(1.9));
  s.at('same'); s.play(LP.to(bd[2], { x: XS[3] }, { dur: 1.2 }), LP.fadeOut(bh[2], bdig[2], bL[2], { dur: .5 }), LP.to(bd[2].seats, { numA: 0 }, { dur: .5 }));
  s.play(LP.write(same), LP.write(Lb).delay(.3), LP.indicate(bd[3].paths[0], { color: null, scale: 1.06 }));
  s.wait(.8);
});
