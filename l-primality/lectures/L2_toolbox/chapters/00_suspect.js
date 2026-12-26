/* Chapter 0 - Cold open: the suspect (beats 0.1 - 0.4) */
LP.chapter('00_suspect', { title: 'The suspect', subtitle: 'a number that claims to be prime', kicker: 'Chapter 0' }, s => {
  const { C, util: U, g } = LP; const L2 = LP.L2;

  /* 0.1 the suspect walks in; the tape of 1/1111111 */
  const sus = LP.text('<n>1 111 111</n>', { x: 960, y: 330, size: 150, weight: 700 });
  const bubble = LP.custom((ctx, p) => {
    const d = p._draw; ctx.globalAlpha *= U.clamp(d * 2);
    g.panel(ctx, -170, -54, 340, 108, { r: 40, fill: '#E8ECF4' });
    ctx.beginPath(); ctx.moveTo(-110, 50); ctx.lineTo(-150, 96); ctx.lineTo(-60, 52); ctx.closePath(); ctx.fillStyle = '#E8ECF4'; ctx.fill();
    g.text(ctx, 'I am prime.', 0, 2, { size: 46, weight: 700, color: C.bg0, reveal: U.clamp(d * 1.6 - .3) });
  }, { x: 1450, y: 150, w: 360, h: 200 });
  const digits = '0000009'.repeat(4);
  const tape = LP.custom((ctx, p) => {
    const cw = 40, pw = LP.layoutText('1 \u00f7 <n>1 111 111</n> = 0.', { size: 54 }).w + 14, x0 = -(pw + digits.length * cw + 50) / 2 + pw; const A = ctx.globalAlpha;
    g.text(ctx, '1 \u00f7 <n>1 111 111</n> = 0.', x0 - 12, 0, { size: 54, anchor: 'r' });
    for (let i = 0; i < digits.length; i++) { const u = U.clamp(p.k - i); if (u <= 0) break; ctx.globalAlpha = A * LP.ease.out(u); const inBlock = Math.floor(i / 7) < p.br; g.text(ctx, digits[i], x0 + i * cw + cw / 2, -(1 - LP.ease.out(u)) * 18, { size: 54, font: 'mono', weight: 600, color: digits[i] === '9' ? C.L : inBlock ? U.mix(C.text, C.L, .35) : C.text }); }
    ctx.globalAlpha = A; if (p.k >= digits.length) g.text(ctx, '\u2026', x0 + digits.length * cw + 26, 0, { size: 54, color: C.dim });
    for (let b = 0; b < 4; b++) { const u = U.clamp(p.br - b); if (u <= 0) break; const a = x0 + b * 7 * cw + 6, e = x0 + (b + 1) * 7 * cw - 6; ctx.globalAlpha = A; g.line(ctx, a, 46, a + (e - a) * LP.ease.out(u), 46, { color: C.L, width: 5 }); g.line(ctx, a, 36, a, 56, { color: C.L, width: 4 }); if (u > .9) g.line(ctx, e, 36, e, 56, { color: C.L, width: 4 }); }
    if (p.lab > 0) { ctx.globalAlpha = A * p.lab; for (let b = 0; b < 4; b++) g.text(ctx, '<L>L = 7</L>', x0 + (b + .5) * 7 * cw, 92, { size: 34, weight: 600 }); }
    ctx.globalAlpha = A;
  }, { x: 960, y: 640, w: 1720, h: 200, k: 0, br: 0, lab: 0 });
  LP.layoutText('1 \u00f7 <n>1 111 111</n> = 0.', { size: 54 });

  s.say('A number walks into the room and says: {@prime}I am prime. You cannot factor it; it is far too large. {@watch}But you can watch its reciprocal. One over the number, written in decimals, {@rep}starts repeating. The length of that repeating block is {@ev}your only evidence.');
  s.play(LP.fadeIn(sus, { from: 'right', dist: 900, dur: 1.4 }));
  s.play(LP.create(bubble, { dur: .8 }), { at: 'prime', offset: -.2 });
  s.play(LP.wiggle(sus, { amp: .03, dur: .7 }));
  s.at('watch');
  s.play(LP.fadeIn(tape, { dur: .5 }));
  s.play(tape.to({ k: digits.length }, { dur: digits.length / 12, ease: 'linear' }), tape.to({ br: 4 }, { dur: digits.length / 12 + .2, ease: 'linear' }).delay(.55));
  s.at('ev');
  s.play(tape.to({ lab: 1 }, { dur: .8 }));
  s.badge('COMPUTED', 'period 7');

  /* 0.2 the honest witness 1/7 */
  s.say('Here is a famous honest witness. {@seven}One over seven is zero point {d:142}, {d:857}, repeating. {@six}The period is six, which is seven minus one: {@max}as long as a period modulo seven can possibly be. Hold on to that coincidence. {@proof}It will become a proof.', { spoken: 'Here is a famous honest witness. {@seven}One over seven is zero point one four two, eight five seven, repeating. {@six}The period is six, which is seven minus one: {@max}as long as a period modulo seven can possibly be. Hold on to that coincidence. {@proof}It will become a proof.' });
  s.play(LP.fadeOut(bubble, tape, { dur: .5 }), sus.to({ x: 250, y: 150, scale: .38, opacity: .45 }, { dur: 1 }));
  const f7 = LP.tex(String.raw`\frac{1}{\cn{7}} = 0.\overline{\cL{142857}}`, { x: 1330, y: 440, size: 110 });
  const ring = LP.beads({ colors: new Array(6).fill(C.L), labels: [1, 4, 2, 8, 5, 7], x: 560, y: 580, R: 270, r: 64, size: 60 });
  const seven = LP.text('<n>7</n>', { x: 560, y: 580, size: 150, weight: 700 });
  const fL = LP.tex(String.raw`\cL{L} = 6 \pt{m}{\;=\; \cn{7} - 1}`, { x: 1330, y: 720, size: 100 });
  s.at('seven');
  s.play(LP.write(f7, { dur: 1.2 }), LP.create(ring, { dur: 1.6 }), LP.growIn(seven, { dur: .7 }).delay(.4));
  s.play(ring.to({ spin: TAUQ(1) }, { dur: 2.2, ease: 'inOut' }), { at: 'six', offset: -.4 });
  s.play(LP.write(fL, { dur: .9 }), { at: 'six' });
  s.play(LP.indicate(fL.part('m'), { color: C.n, scale: 1.15 }), { at: 'max' });
  s.play(LP.indicate(fL.part('m'), { color: C.n, scale: 1.15 }));
  const sur = LP.surround(fL, { color: C.L, pad: 18 });
  s.play(LP.create(sur, { dur: .7 }), { at: 'proof', offset: -.2 });
  function TAUQ(k) { return k * Math.PI * 2; }

  /* 0.3 suspicious or innocent: the log bar */
  s.say('Our suspect, {s:1 111 111|one million one hundred eleven thousand one hundred eleven}, has {@p7}period seven: {@tiny}tiny compared with the number itself. Suspicious, or innocent? {@today}Today we find out what a period can prove, what it cannot, and what it costs to find.');
  s.play(LP.fadeOut(f7, ring, seven, fL, sur, { dur: .5 }));
  s.play(sus.to({ x: 1190, y: 250, scale: .75, opacity: 1 }, { dur: 1 }));
  const bar = L2.logRuler({ x: 1190, y: 560, len: 1300, lo: 0, hi: 7 });
  s.play(LP.create(bar, { dur: 1.2 }));
  const [t7a, t7b] = L2.tick(bar.p(7), '<L>7</L>', C.L, { len: 70, size: 40 });
  const [tna, tnb] = L2.tick(bar.p(1111111), '<n>1 111 111</n>', C.n, { len: 70, size: 40 });
  const gap = LP.rect({ x: (bar.p(7)[0] + bar.p(1111111)[0]) / 2, y: 560, w: bar.p(1111111)[0] - bar.p(7)[0], h: 40, r: 6, fill: U.rgba(C.dim, .22), stroke: null, z: -1 });
  const gapL = LP.tex(String.raw`\cn{1\,111\,111}\,/\,\cL{7}\approx 158\,730`, { x: gap.props.x, y: 740, size: 60, color: C.dim });
  s.play(LP.create([t7a], { dur: .5 }), LP.fadeIn(t7b, { from: 'down' }), { at: 'p7' });
  s.play(LP.create([tna], { dur: .5 }), LP.fadeIn(tnb, { from: 'down' }), { at: 'tiny', offset: -.2 });
  s.play(LP.create(gap, { dur: .8 }), LP.fadeIn(gapL));
  const cf = L2.caseFile(0, { add: true, x: 262 });
  s.at('today');
  s.play(cf.show());
  s.play(cf.add());

  /* 0.4 the plan: road map */
  s.say('The plan. {@liars}First the liars, which pass the obvious test without being prime. {@cert}Then certificates that cannot be fooled. {@hard}Then the hard questions: {@q1}why a known period is weak evidence, {@q2}what a period costs, {@q3}and how several number systems can rescue the test.');
  s.play(cf.hide(), LP.fadeOut(bar, t7a, t7b, tna, tnb, gap, gapL, sus, { dur: .6 }));
  const names = ['Recap', 'The liars', 'Lucas', 'Pocklington', 'Halfway test', 'Ladders for every q', 'Weak evidence', 'Price of a period', 'The rescue', 'Decision map'];
  const X = i => 190 + i * 171, Y = 600;
  s.title('The plan');
  const road = LP.line([110, Y], [1810, Y], { color: C.dim, width: 6 });
  const st = names.map((nm, i) => LP.dot({ x: X(i), y: Y, r: 16, color: i >= 6 && i <= 8 ? C.d : C.text }));
  const lb = names.map((nm, i) => LP.text(`<dim>${i + 1}</dim>  ${nm}`, { x: X(i), y: Y + (i % 2 ? 100 : -100), size: 34, weight: 600, maxWidth: 250, color: i >= 6 && i <= 8 ? C.d : C.text }));
  const tok = LP.dot({ x: 110, y: Y, r: 20, color: C.n, halo: 1.5, z: 5 });
  s.play(LP.create(road, { dur: .8 }), LP.growIn(st, { lag: .06, dur: .4 }), LP.fadeIn(lb, { lag: .06, dur: .5 }));
  s.play(LP.growIn(tok, { dur: .4 }));
  s.play(tok.to({ x: X(1) }, { dur: .8 }), LP.indicate(lb[1], { color: C.bad }).delay(.6), { at: 'liars' });
  s.play(tok.to({ x: X(4) }, { dur: 1.2 }), LP.indicate([lb[2], lb[3], lb[4], lb[5]], { color: C.L, scale: 1.1 }).delay(.6), { at: 'cert' });
  const glow = [6, 7, 8].map(i => LP.highlight(lb[i], { color: C.d, pad: 10 }));
  const hq = LP.brace([X(6) - 110, Y - 175, X(8) + 110, Y - 175], { side: 'above', label: 'the hard questions', labelSize: 38, color: C.d });
  s.play(LP.fadeIn(glow, { lag: .15 }), LP.to(st.slice(6, 9), { glow: 26 }, { dur: .6 }), LP.create(hq, { dur: .8 }), { at: 'hard' });
  s.play(tok.to({ x: X(6) }, { dur: .8 }), { at: 'q1' });
  s.play(tok.to({ x: X(7) }, { dur: .6 }), { at: 'q2' });
  s.play(tok.to({ x: X(8) }, { dur: .6 }), { at: 'q3' });
  s.play(LP.indicate(lb[8], { color: C.n, scale: 1.15 }));
});
