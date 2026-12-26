/* Chapter 0 (beats 0.1-0.3): a conveyor of odd composites, the census on the spectral ladder, the rain of primes. */
LP.chapter('00_cold_open', { title: 'How rare? Counting on a spectral line', kicker: 'Lecture 4', subtitle: 'how many pseudoprimes a line holds, and how large they get' }, s => {
  const { C, util: U } = LP; const L4 = LP.L4;
  // ---------------------------------------------------------------- 0.1 conveyor of odd composites
  const comps = []; for (let n = 9; comps.length < 420; n += 2) if (!U.isPrime(n)) comps.push(n);
  const flash = { 9: ['0.', '1', '11…', 1], 21: ['0.', '047619', '047619…', 6], 33: ['0.', '03', '0303…', 2] };
  const SP = 210;
  const belt = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha; const i0 = Math.max(0, Math.floor(p.s - 6)), i1 = Math.min(comps.length - 1, Math.ceil(p.s + 6));
    for (let i = i0; i <= i1; i++) {
      const x = (i - p.s) * SP; if (Math.abs(x) > 1000) continue; const n = comps[i];
      const fade = clamp01(1 - Math.abs(x) / 980);
      for (let k = 0; k < (p.blur > 0 ? 6 : 1); k++) { ctx.globalAlpha = A * fade * (k ? .14 * p.blur : 1) * p._draw; LP.g.text(ctx, String(n), x + k * 34 * p.blur, 80, { size: 64, weight: 700, color: C.bad }); }
      const f = flash[n]; if (f && p.blur < .2) { const v = clamp01(1 - Math.abs(x) / 230); if (v > 0) { ctx.globalAlpha = A * v; LP.g.text(ctx, `1/${n} = ${f[0]}<L>${f[1]}</L><dim>${f[2]}</dim>`, x, -60, { size: 46, font: 'mono' }); const w1 = LP.textWidth(`1/${n} = ${f[0]}`, 46, { font: 'mono' }), w2 = LP.textWidth(f[1], 46, { font: 'mono' }), wt = LP.textWidth(`1/${n} = ${f[0]}${f[1]}${f[2]}`, 46, { font: 'mono' }); const xl = x - wt / 2 + w1; LP.g.line(ctx, xl, -28, xl + w2, -28, { color: C.L, width: 5 }); LP.g.text(ctx, `period <L>${f[3]}</L>`, xl + w2 / 2, 8, { size: 34 }); } }
    }
    ctx.globalAlpha = A;
  }, { x: 960, y: 520, w: 1920, h: 360, s: -4.6, blur: 0 });
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const cap = LP.text('every odd composite <bad>n</bad>', { x: 960, y: 300, size: 40, color: C.dim });
  s.say('Here is a strange census. Take every odd number that is not prime, from nine up to infinity, and ask one question about each: {@q}how long is the period of its reciprocal, compared with the longest period a prime of that size could have?');
  s.play(LP.fadeIn(belt, { dur: .6 }), LP.fadeIn(cap, { dur: 1 }).delay(.5));
  s.play(belt.to({ s: 5.6 }, { dur: 10.5, ease: 'linear' }));
  s.play(belt.to({ s: 400, blur: 1 }, { dur: 4, ease: 'in' }), LP.fadeOut(cap, { dur: 1.5 }));
  // ---------------------------------------------------------------- 0.2 the ladder fills
  const rows = {}; for (let d = 4; d <= 64; d++) rows[d] = L4.G(d);
  const logs = []; for (let d = 4; d <= 64; d++) for (const n of rows[d]) logs.push(L4.log10(n)); logs.sort((a, b) => a - b);
  const lad = L4.ladder({ x: 820, y: 500, w: 1240, h: 760, rows, sweep: 0, cursor: 0, occupied: 1, xlabel: 'size of n (log scale)' });
  const cnt = LP.counter({ x: 1690, y: 470, value: 0, size: 130, color: C.n });
  const cl = LP.text('composites with\nindex d \u2264 64', { x: 1690, y: 600, size: 34, color: C.dim });
  cnt.bind({ value: t => { const sw = lad.at(t).sweep; let k = 0; while (k < logs.length && logs[k] <= sw + .35) k++; return k; } });
  s.say('Sort them by that ratio, the index. Something remarkable happens. {@empty}Lines with a small index are almost empty. Through index sixty-four, only {@n}two hundred and thirty-four composites exist, in any number system, {@far}however far you search.');
  s.play(LP.fadeOut(belt, { dur: .5 }), LP.create(lad, { dur: 1.6 }));
  s.play(LP.fadeIn(cnt, cl, { lag: .2 }), lad.to({ cursor: 1 }, { dur: .4 }));
  s.play(lad.to({ sweep: 2.2 }, { ease: 'linear' }), { until: 'empty' });
  s.play(lad.to({ sweep: 15.3 }, { ease: 'inOut' }), { until: 'far' });
  s.play(lad.to({ sweep: 16.4 }, { dur: 2.2, ease: 'out' }), LP.indicate(cnt, { color: C.n, scale: 1.12 }), { at: 'far', offset: -.3 });
  s.badge('COMPUTED', '3 programs, paper A');
  // ---------------------------------------------------------------- 0.3 rain of primes, three questions
  s.say('Primes, by contrast, {@rain}flood those same lines. Today\u2019s question is quantitative. {@q1}How many composites have index at most D, {@q2}how large can they be, {@q3}and what is the chance that a number with a small index is prime?');
  s.play(lad.to({ cursor: 0 }, { dur: .4 }), LP.fadeOut(cnt, cl, { dur: .5 }));
  s.play(lad.to({ rain: 1 }, { dur: 3, ease: 'linear' }), { at: 'rain' });
  s.play(lad.to({ dotR: 8 }, { dur: .5 }));
  const q = [['How many?', C.d], ['How large?', C.n], ['How likely prime?', C.L]].map(([t, c], i) => LP.text(t, { x: 960, y: 360 + i * 150, size: 84, weight: 700, color: c }));
  s.play(LP.fadeOut(lad, { dur: .6 }), LP.write(q[0], { dur: .7 }).delay(.3), { at: 'q1', offset: -.4 });
  s.play(LP.write(q[1], { dur: .7 }), { at: 'q2' });
  s.play(LP.write(q[2], { dur: .8 }), { at: 'q3' });
  s.wait(.6);
  s.clear({ dur: .5 });
  s.card({ hold: 1.6 });
});
