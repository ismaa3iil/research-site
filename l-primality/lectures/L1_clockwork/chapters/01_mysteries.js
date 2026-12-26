/* Chapter 1: two small mysteries (1/41 and its partner 271; the stuck period of 1/487^2), then the dial opens. */
LP.chapter('01_mysteries', { title: 'Two small mysteries' }, s => {
  const { C, util: U, L1 } = LP;

  /* ---------------------------------------------------------------- 1.1  one over forty-one */
  s.say('Divide one by forty-one. {@go}You get zero point, {d:02439}, and then {d:02439} again, and again, for ever. {@five}Five digits on repeat. Nothing alarming so far. {@q}But inside this little rhythm hides a question that sounds impossible to answer.', { lead: .3 });
  const frac = LP.tex(String.raw`\frac{1}{\pt{p}{\cn{41}}} = 0.`, { x: 140, y: 520, size: 120, anchor: 'l' });
  const fb = frac.box();
  const str = '024390243902439';
  const stream = L1.tape({ str, x: fb.r + 8, y: 528, cell: 56, size: 84, ch: 100, cells: false, braceColor: C.L, bsize: 44, braces: [[0, 4, '5'], [5, 9, '5'], [10, 14, '5']] });
  const more = LP.text('\u2026', { x: fb.r + 8 + 15 * 56 + 40, y: 540, size: 84, color: C.dim });
  s.play(LP.write(frac, { dur: 1.2 }));
  s.at('go', .4);
  s.play(LP.to(stream, { k: 15 }, { dur: 15 * .15, ease: 'linear' }), LP.fadeIn(more).delay(2.1));
  s.at('five');
  s.play(LP.to(stream, { bk: 3 }, { dur: 1.5, ease: 'linear' }));
  s.at('q');
  s.play(LP.shift([frac, stream, more], 0, -280, { dur: 1.2 }));

  /* ---------------------------------------------------------------- 1.2  which other primes have period five? */
  const P = []; for (let p = 3; P.length < 60; p += 2) if (p !== 5 && U.isPrime(p)) P.push(p);
  const i271 = P.indexOf(271);
  const fpos = i => [210 + Math.floor(i / 3) * 132, 560 + (i % 3) * 118];
  const rnd = U.rng(5); const some = new Set(); while (some.size < 5) some.add(Math.floor(rnd() * 20));
  const field = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha;
    P.forEach((q, i) => {
      if (i === i271) return; const [x, y] = fpos(i); const X = x - p.drift - 960, Y = y - 680; if (X < -1100 || X > 1100) return;
      const fl = (some.has(i) ? p.fA : 0) + p.fAll * (.5 + .5 * Math.sin(i * 2.3)); const a = (.42 + .5 * Math.min(1, fl)) * (1 - p.gone);
      ctx.globalAlpha = A * a * Math.min(1, p._draw * 1.5); LP.g.text(ctx, String(q), X, Y, { size: 46, color: U.mix(C.n, '#fff', Math.min(1, fl) * .5), weight: 600 });
    });
    ctx.globalAlpha = A;
  }, { x: 960, y: 680, w: 1720, h: 360, drift: 0, fA: 0, fAll: 0, gone: 0 });
  const [x271, y271] = fpos(i271);
  const t271 = LP.text('271', { x: x271, y: y271, size: 46, color: C.n, weight: 600, opacity: .42 });
  t271.bind({ dx: t => -field.at(t).drift });
  s.say('Which other primes repeat after exactly five digits? {@h}A handful? {@inf}Infinitely many? {@ans}The answer: exactly one more. {@two}Two hundred seventy-one. Not one that we happen to have found so far; one, for ever. {@end}By the end of this lecture, that will be a one-line calculation.');
  s.play(LP.create(field, { dur: 1 }), LP.fadeIn(t271));
  s.start(LP.to(field, { drift: 1160 }, { dur: 12, ease: 'inOut' }));
  s.at('h'); s.play(LP.to(field, { fA: 1 }, { dur: .35, ease: 'thereBack' }), LP.to(field, { fA: 1 }, { dur: .35, ease: 'thereBack' }).delay(.4));
  s.at('inf'); s.play(LP.to(field, { fAll: 1 }, { dur: 1, ease: 'thereBack' }));
  s.at('ans'); s.play(LP.to(field, { gone: 1 }, { dur: 1.2 }), LP.to(t271, { opacity: 1, color: C.L }, { dur: .8 }), LP.recolor(frac.part('p'), C.L, { dur: .8 }));
  s.at('two');
  s.play(LP.to(t271, { x: 960 + 1160, y: 560, size: 110, glow: 18 }, { dur: 1.2 }));
  const f271 = LP.tex(String.raw`\frac{1}{\cL{271}} = 0.\overline{\cL{00369}}`, { x: 960, y: 740, size: 76 });
  s.play(LP.write(f271, { dur: 1.2 }));
  const tag = LP.text('period <L>5</L>:  <L>41</L>, <L>271</L>.  Complete list.', { x: 960, y: 870, size: 40, bg: U.rgba(C.panel, .9), pad: 18 });
  s.at('end', -.4); s.play(LP.fadeIn(tag, { from: 'up' }));
  s.wait(1.4);
  s.play(LP.fadeOut(tag));

  /* ---------------------------------------------------------------- 1.3  the second mystery: 1/487^2 */
  s.clear({ dur: .6 });
  const UNIT = 96, X0 = 330, clamp = U.clamp;
  const row = (p, L, y, o = {}) => LP.custom((ctx, q) => {
    const A = ctx.globalAlpha, X = X0 - 960, H = 44;
    ctx.globalAlpha = A * clamp(q._draw * 2);
    LP.g.tex(ctx, String.raw`1/\cn{${p}}`, X - 30, -32, 44, { anchor: 'r' });
    LP.g.tex(ctx, String.raw`1/\cn{${p}}^2`, X - 30, 32, 44, { anchor: 'r' });
    const w1 = UNIT * q.up; if (w1 > 0) { LP.g.panel(ctx, X, -30 - H / 2, w1, H, { r: 6, fill: C.L }); }
    if (q.up > .7) LP.g.text(ctx, String(L), X + UNIT + 16, -30, { size: 38, color: C.L, anchor: 'l', alpha: clamp(q.up * 3 - 2) });
    const w2 = UNIT * q.low; if (w2 > 0) { LP.g.panel(ctx, X, 32 - H / 2, w2, H, { r: 6, fill: U.mix(C.L, C.bad, q.red * .0) }); ctx.strokeStyle = C.bg0; ctx.lineWidth = 3; for (let c = 1; c < q.low - .05; c++) { ctx.beginPath(); ctx.moveTo(X + c * UNIT, 32 - H / 2); ctx.lineTo(X + c * UNIT, 32 + H / 2); ctx.stroke(); } }
    if (q.lab > 0) LP.g.text(ctx, q.red > .5 ? `<bad>${o.lab}</bad>` : o.lab, X + w2 + 18, 32, { size: 38, color: q.red > 0 ? U.mix(C.L, C.bad, q.red) : C.L, anchor: 'l', alpha: q.lab });
    if (q.qa > 0) LP.g.text(ctx, '?', X + w2 + 130, 30, { size: 70, color: C.bad, weight: 700, alpha: q.qa });
    ctx.globalAlpha = A;
  }, { x: 960, y, w: 1560, h: 150, up: 0, low: 0, lab: 0, red: 0, qa: 0 });
  const r7 = row(7, 6, 220, { lab: '42 = 7 \u00d7 6' }), r11 = row(11, 2, 420, { lab: '22 = 11 \u00d7 2' }), r13 = row(13, 6, 620, { lab: '78 = 13 \u00d7 6' }), r487 = row(487, 486, 830, { lab: '486' });
  s.say('Second mystery. One over seven repeats after six digits. {@sq}One over seven squared needs forty-two, seven times as many. {@pp}Prime after prime behaves like that. {@b}But one over four hundred eighty-seven repeats after four hundred eighty-six digits, {@its}and its square? {@also}Also four hundred eighty-six. {@stuck}Something got stuck.');
  s.play(LP.create(r7, { dur: .4 }), LP.to(r7, { up: 1 }, { dur: .7 }));
  s.at('sq'); s.play(LP.to(r7, { low: 7 }, { dur: 2.2, ease: 'inOut' }), LP.to(r7, { lab: 1 }, { dur: .5 }).delay(1.9));
  s.at('pp');
  s.play(LP.create(r11, { dur: .3 }), LP.to(r11, { up: 1 }, { dur: .5 }), LP.to(r11, { low: 11 }, { dur: 1.6 }).delay(.5), LP.to(r11, { lab: 1 }, { dur: .4 }).delay(2),
    LP.create(r13, { dur: .3 }).delay(.5), LP.to(r13, { up: 1 }, { dur: .5 }).delay(.5), LP.to(r13, { low: 13 }, { dur: 1.7 }).delay(1), LP.to(r13, { lab: 1 }, { dur: .4 }).delay(2.6));
  s.at('b'); s.play(LP.create(r487, { dur: .4 }), LP.to(r487, { up: 1 }, { dur: .8 }));
  s.at('its'); s.play(LP.to(r487, { low: 1.18 }, { dur: 1.2, ease: 'out' }));
  s.at('also'); s.play(LP.to(r487, { low: 1 }, { dur: .5, ease: 'outBounce' }), LP.to(r487, { lab: 1 }, { dur: .4 }));
  s.at('stuck'); s.play(LP.to(r487, { red: 1, qa: 1 }, { dur: .6 }), LP.wiggle(r487, { amp: .012, dur: .8 }));

  /* ---------------------------------------------------------------- 1.4  the machine: a clock that multiplies */
  const dial = L1.dial({ n: 7, R: 300, x: 960, y: 590, labels: false });
  const title = LP.text('The clockwork inside 1/<n>n</n>', { x: 960, y: 128, size: 72, weight: 700 });
  const sub = LP.text('L & Primality, Lecture 1', { x: 960, y: 205, size: 38, color: C.dim });
  const shelf = L1.shelf(0);
  s.say('Both mysteries come from one small machine, hidden inside every fraction. {@clock}It is a clock. Not a clock that adds, like the one on your wall, {@mult}but one that multiplies. {@open}Let us open the case, gear by gear, and derive everything we need from school arithmetic.');
  s.play(LP.to([r7, r11, r13, r487], { x: 960, y: 590, scale: .08, opacity: 0 }, { dur: 1.3, ease: 'inOut' }), LP.create(dial, { dur: 1.6 }).delay(.5));
  s.at('clock');
  s.play(dial.showHand(1, { dur: .4 }));
  s.at('mult');
  s.play(dial.run([1, 3, 2, 6, 4, 5, 1], { per: .22, light: C.L }).anim);
  s.at('open', -.6);
  s.play(LP.write(title, { dur: 1 }), LP.fadeIn(sub, { from: 'up' }).delay(.5), LP.create(shelf, { dur: 1.4 }).delay(.8));
  s.play(LP.indicate(dial.seats, { color: null, scale: 1.04, dur: 1.2 }));
  s.wait(.6);
});
