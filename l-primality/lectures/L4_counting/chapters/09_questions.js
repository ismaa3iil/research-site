/* Chapter 9 (beats 9.1-9.2, activity A8): open questions, the ladder census, the road to lecture 5. */
LP.chapter('09_questions', { title: 'Questions, and the road to lecture 5', subtitle: 'what is still open', kicker: 'Chapter 9', hold: true }, s => {
  const { C, util: U } = LP; const L4 = LP.L4, g = LP.g, D = L4.D, CE = D.census;
  s.card({ hold: .5 });
  // ---------------------------------------------------------------- 9.1 four open questions
  s.title('Still open');
  const qs = ['N\u2082*(D) ~ 1.5985 D ?', 'the true order of N\u2083(D),\nand of all N(D) ?', 'are g\u2082*(d) and g\u2083(d)\nunbounded ?', 'infinitely many\nfour-prime chains ?'];
  const cards = qs.map((q, i) => { const x = 300 + i * 440; const r = LP.rect({ x, y: 540, w: 380, h: 300, r: 22, stroke: C.bad, width: 3, fill: U.rgba(C.panel, .9) }); const t = LP.text(q, { x, y: 540, size: 38, weight: 600 }); const b = LP.text('<b>OPEN</b>', { x, y: 430, size: 28, color: C.bg0, bg: C.bad, pad: 10 }); return [r, t, b]; });
  s.say('Still open: {@c1}prove that N two star of D is asymptotic to one point five nine eight five times D. {@c2}Find the true order of the three-prime count, and of all composites with index at most D. {@c3}Are the row counts unbounded? {@c4}Do chains of four primes keep coming?');
  cards.forEach((c, i) => s.play(LP.fadeIn(c, { from: 'down', dist: 120, dur: .6 }), LP.wiggle(c[0], { amp: .02 }).delay(.5), { at: 'c' + (i + 1) }));
  s.badge('OPEN', 'paper B, \u00a77');
  // ---------------------------------------------------------------- A8 ladder census
  const W = 1600, NB = 400, colMax = []; for (let i = 0; i < NB; i++) { let m = 0; const a = 4 + Math.floor(i * (CE.DM - 3) / NB), b = 4 + Math.floor((i + 1) * (CE.DM - 3) / NB); for (let d = a; d < b; d++) m = Math.max(m, CE.g3[d]); colMax.push(m); }
  L4.act(s, {
    id: 'ladder-census', title: 'Ladder census',
    prompt: 'Rows d = 4 \u2026 16\u2009384, every member with at most three primes. The strip shows each row\u2019s three-prime count; pick a rung, switch strata. <b>Which row has the most three-prime members?</b>',
    controls: [
      { type: 'slider', id: 'd', label: 'rung <d>d</d>', min: 4, max: 16384, value: 61 },
      { type: 'number', id: 'dn', label: 'or type <d>d</d>', min: 0, max: 16384, value: 0 },
      { type: 'toggle', id: 'w1', label: '\u03c9 = 1', value: true, names: ['off', 'on'] },
      { type: 'toggle', id: 'w2', label: '\u03c9 = 2', value: true, names: ['off', 'on'] },
      { type: 'toggle', id: 'w3', label: '\u03c9 = 3', value: true, names: ['off', 'on'] },
    ],
    demo: (dm, v) => {
      const d = v.dn >= 4 ? v.dn : v.d; const on = [0, v.w1, v.w2, v.w3];
      const strip = LP.custom((ctx) => { const x0 = -W / 2, H = 160, mx = 158; for (let i = 0; i < NB; i++) { const h = colMax[i] / mx * H; ctx.fillStyle = U.rgba(C.bad, .8); ctx.fillRect(x0 + i * W / NB, -h, W / NB - .5, h); } g.line(ctx, x0, 0, x0 + W, 0, { color: C.dim, width: 2 }); for (const t of [4, 4096, 8192, 12288, 16384]) g.text(ctx, String(t), x0 + (t - 4) / (CE.DM - 4) * W, 28, { size: 42, color: C.d }); const x = x0 + (d - 4) / (CE.DM - 4) * W; g.line(ctx, x, -H - 10, x, 8, { color: C.n, width: 3 }); g.text(ctx, 'three-prime members per row (maximum over each pixel column)', x0, -H - 26, { size: 42, color: C.dim, anchor: 'l' }); }, { x: 960, y: 250, w: W, h: 220 });
      dm.add(strip);
      const lo = Math.max(4, d - 8), hi = Math.min(CE.DM, lo + 16);
      const rows = LP.custom((ctx) => { const x0 = -760, rh = 34; for (let r = lo; r <= hi; r++) { const y = (r - lo) * rh - 8 * rh; const sel = r === d; g.text(ctx, String(r), x0 - 12, y, { size: sel ? 44 : 38, color: C.d, anchor: 'r', weight: sel ? 700 : 400 }); let x = x0; [[1, C.n], [2, C.d], [3, C.bad]].forEach(([w, c]) => { if (!on[w]) return; const k = [0, CE.g1[r], CE.g2[r], CE.g3[r]][w]; const len = Math.min(560, k * 3.4); ctx.fillStyle = U.rgba(c, sel ? 1 : .6); ctx.fillRect(x, y - 11, len, 22); x += len + (len ? 4 : 0); }); if (sel) g.line(ctx, x0 - 70, y + 11, x0 + 600, y + 11, { color: C.n, width: 2 }); } }, { x: 960, y: 640, w: 1600, h: 600 });
      dm.add(rows);
      const tot = (on[1] ? CE.g1[d] : 0) + (on[2] ? CE.g2[d] : 0) + (on[3] ? CE.g3[d] : 0);
      const mem = (CE.members[d] || []).filter(m => on[m[2]]);
      let txt = `<d>row ${d}</d>:  <n>\u03c9=1: ${CE.g1[d]}</n>   <d>\u03c9=2: ${CE.g2[d]}</d>   <bad>\u03c9=3: ${CE.g3[d]}</bad>` + (CE.empty.includes(d) ? '   <b>no member with at most three primes!</b>' : '');
      if (CE.members[d]) txt += '\n' + (mem.length ? mem.slice(0, 12).map(m => `${L4.group(m[0])} = ${m[1]}`).join('\n') + (mem.length > 12 ? `\n<dim>\u2026 and ${mem.length - 12} more</dim>` : '') : '<dim>(no member in the selected strata)</dim>');
      else txt += '\n<dim>member lists are loaded for d \u2264 1024 and the record row; counts are shown for every row</dim>';
      if (d <= 128) { const extra = L4.G(d).filter(n => !(CE.members[d] || []).some(m => m[0] === String(n))); if (extra.length) txt += `\n<phi>four or more primes: ${extra.map(n => L4.group(n)).join(', ')}</phi>`; }
      dm.add(LP.text(txt, { x: 1420, y: 640, size: 42, maxWidth: 760, align: 'left' }));
      void tot;
    },
    check: { label: 'the record row:', answer: 8641, right: 'Yes: d = 8641 holds 158 members with three primes. At the other end, 11 rows have no member at all with at most three primes: 135, 900, 2256, 2520, 3108, 3384, 3480, 4620, 6825, 9570, 16110.', wrong: 'Look at the tallest column of the strip and zoom in with the slider.' },
    hold: 1.5,
  });
  s.clear();
  // ---------------------------------------------------------------- 9.2 the road to lecture 5
  const rows = {}; for (let d = 4; d <= 128; d++) rows[d] = L4.G(d);
  const lad = L4.ladder({ x: 760, y: 500, w: 1100, h: 700, dmin: 4, dmax: 64, xmax: 40, xstep: 8, rows, labelEvery: 8, dotR: 4, occupied: 1, xlabel: 'size of n', sweep: 40 });
  const chainS = LP.custom((ctx, p, t) => { const A = ctx.globalAlpha; for (let i = 0; i < 7; i++) { const x = -270 + i * 90; ctx.globalAlpha = A * .5 * U.clamp(p._draw * 7 - i); ctx.strokeStyle = U.rgba(C.text, .7); ctx.lineWidth = 4; g.rrect(ctx, x - 40, -24 + (i % 2) * 8, 80, 48, 22); ctx.stroke(); } ctx.globalAlpha = A * p._draw; g.text(ctx, '?', 360, 0, { size: 80, weight: 700, color: C.d }); ctx.globalAlpha = A; }, { x: 1540, y: 200, w: 800, h: 140, scale: .75 });
  const next = LP.text('Lecture 5 \u2014 Rows 65 to 128: the seven-prime frontier', { x: 960, y: 1000, size: 46, weight: 700 });
  s.say('Next time we climb past sixty-four, {@up}to rows sixty-five through one hundred and twenty-eight, {@seven}where members can have up to seven prime factors and a search becomes a hunt. {@see}See you on the frontier.');
  s.play(LP.create(lad, { dur: 1.2 }));
  s.play(lad.to({ dmax: 128, labelEvery: 16 }, { dur: 2.4 }), { at: 'up' });
  s.play(LP.create(chainS, { dur: 1.6 }), { at: 'seven' });
  s.play(LP.write(next, { dur: 1.2 }), { at: 'seven', offset: 1.8 });
  // the lecture ends on a readable card, held (chapter option hold: true suppresses the final fade-out)
  s.at('see'); s.clear({ dur: .5 });
  s.card({ kicker: 'Next: Lecture 5', title: 'Rows 65 to 128', subtitle: 'the seven-prime frontier', keep: true, dur: 1.2 });
  s.wait(3.6);
});
