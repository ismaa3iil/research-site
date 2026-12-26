/* Chapter 0 — Cold open: a prism for numbers. The odd numbers 3..199 fly through a prism and land on the
   spectrometer at their index: primes stack at d = 1, composites scatter below the axis (or fly off past 64). */
LP.chapter('00_open', { title: 'A prism for numbers', kicker: 'Cold open' }, s => {
  const { C, util: U, g } = LP; const L3 = LP.L3, D = L3.D, G = L3.G;
  const E = D.emission; // [n, d_lambda, prime]
  const axis = L3.axis({ prism: 0 });

  // stacking levels for composites that share a line
  const lev = {}; const level = E.map(([n, d, pr]) => { if (pr || d > 64) return 0; lev[d] = (lev[d] || 0); return lev[d]++; });
  const LAB = { 9: 0, 25: 1, 15: 0, 21: 1 };
  const sched = E.map(() => Infinity), fl = E.map(() => .9);
  const stream = LP.custom((ctx, p, t) => {
    const A = ctx.globalAlpha, ox = 960, oy = G.y; const px = 115 - ox;
    let primes = 0, comps = 0, low = 0;
    const X1 = L3.X(1, 64) - ox;
    // landed objects first
    for (let i = 0; i < E.length; i++) {
      const a = t - sched[i]; if (!(a >= fl[i])) continue; const [n, d, pr] = E[i];
      if (pr) { primes++; continue; }
      comps++; if (d <= 64) { low++; const x = L3.X(d, 64) - ox, y = 52 + level[i] * 50; const f = U.clamp((a - fl[i]) / .25); ctx.globalAlpha = A * (.55 + .45 * f); ctx.globalAlpha = A * .3 * f; g.line(ctx, x, y, x, y + 40 * f, { color: C.bad, width: 12 }); ctx.globalAlpha = A * (.6 + .4 * f); g.line(ctx, x, y, x, y + 40 * f, { color: C.bad, width: 6 }); }
      else { const f = U.clamp(1 - (a - fl[i]) / 1.2); if (f > 0) { ctx.globalAlpha = A * f * .5; g.line(ctx, px + 40, 30, 960, 90, { color: C.bad, width: 2 }); } }
    }
    ctx.globalAlpha = A;
    // the prime bar at d = 1
    if (primes) { const h = primes * 5; ctx.fillStyle = U.rgba(C.n, .25); g.rrect(ctx, X1 - 15, -h - 4, 30, h + 4, 6); ctx.fill(); ctx.fillStyle = C.n; g.rrect(ctx, X1 - 9, -h, 18, h, 4); ctx.fill();
      g.text(ctx, String(primes), X1, -h - 34, { size: 40, color: C.n, weight: 700 }); }
    // labels of the four named composites
    for (let i = 0; i < E.length; i++) { const [n, d, pr] = E[i]; if (!(n in LAB)) continue; const a = t - sched[i]; if (!(a >= fl[i])) continue;
      const x = L3.X(d, 64) - ox; const y = 52 + 40 + 36 + LAB[n] * 40; ctx.globalAlpha = A * U.clamp((a - fl[i]) / .4) * p.labs; if (p.hl > 0) { ctx.globalAlpha *= 1; g.dot(ctx, x, y, 24 * p.hl, U.rgba(C.bad, .25), 1.5 * p.hl); } g.text(ctx, String(n), x, y, { size: 32, color: C.bad, weight: 700 }); }
    ctx.globalAlpha = A;
    // items in flight
    for (let i = 0; i < E.length; i++) {
      const a = t - sched[i]; if (!(a >= 0 && a < fl[i])) continue; const [n, d, pr] = E[i]; const col = pr ? C.n : C.bad; const u = a / fl[i];
      if (u < .45) { const v = LP.ease.inOut(u / .45); const x = -1010 + (px + 1010) * v, y = -30 * Math.sin(Math.PI * v); g.dot(ctx, x, y, 22, col, .8); g.text(ctx, String(n), x, y + 1, { size: n > 99 ? 22 : 28, color: C.bg0, weight: 700 }); }
      else { const v = LP.ease.out((u - .45) / .55); let tx, ty; if (pr) { tx = X1; ty = -primes * 5 - 8; } else if (d <= 64) { tx = L3.X(d, 64) - ox; ty = 52; } else { tx = 1000; ty = 90; }
        const x = px + 40 + (tx - px - 40) * v, y = (pr ? -20 : 20) * Math.sin(Math.PI * v) + ty * v; ctx.globalAlpha = A * .4; g.line(ctx, px + 40, 0, x, y, { color: col, width: 3 }); ctx.globalAlpha = A; g.dot(ctx, x, y, 7, col, 1.2); }
    }
    // the red tally
    if (p.tally > 0) { ctx.globalAlpha = A * p.tally; g.text(ctx, `<bad>odd composites so far: <b>${comps}</b></bad>   <dim>·</dim>   <bad>landed in 1..64: <b>${low}</b></bad>`, 1760 - ox, 330, { size: 36, anchor: 'r' }); }
    ctx.globalAlpha = A;
  }, { x: 960, y: G.y, w: 1700, h: 700, live: true, labs: 1, tally: 0, tick: 0, hl: 0 });

  // ---------------------------------------------------------------- 0.1
  s.say('Imagine a prism, not for light, but for numbers. Every odd number that goes in comes out as one bright line, at one position on a screen. {@w}Watch the first few.', { lead: .3 });
  s.play(LP.create(axis, { dur: 1.2 }), s.camera.to({ x: 560, y: 600, zoom: 1.9 }, { dur: 1.6 }));
  s.play(axis.to({ prism: 1 }, { dur: .6 }));
  s.add(stream);
  for (let i = 0; i < 7; i++) { sched[i] = s.t + i * .95; fl[i] = 1.2; }
  s.play(LP.to(stream, { tick: 1 }, { dur: 7 * .95 + 1.2, ease: 'linear' }));

  // ---------------------------------------------------------------- 0.2
  s.say('The primes all pile up at position one. The others, the composite numbers, scatter: nine lands at four, fifteen at seven, twenty-one at ten, twenty-five at six. {@fast}Faster now.');
  // slow part: 17 .. 27 land one by one while the four named composites are read out
  let T = s.t;
  for (let i = 7; i < 12; i++) { sched[i] = T; fl[i] = 1.1; T += .85; }
  s.start(LP.to(stream, { tick: 2 }, { dur: T - s.t + 1.2, ease: 'linear' }));
  s.start(LP.to(stream, { hl: 1 }, { dur: 1.2, ease: 'thereBack' }).delay(T - s.t + 1.2));
  s.at('fast', -.7);
  // fast part: from 29 on, accelerating; the camera pulls back to the whole screen
  T = Math.max(s.t, T);
  for (let i = 12; i < E.length; i++) { const k = i - 12; sched[i] = T; fl[i] = U.lerp(1.0, .6, Math.min(1, k / 20)); T += U.lerp(.26, .035, Math.min(1, k / 25)); }
  const total = T - s.t + .7;
  s.start(s.camera.to({ x: 960, y: 540, zoom: 1 }, { dur: 2.4, ease: 'inOut' }));
  s.start(LP.to(stream, { tally: 1 }, { dur: .8 }).delay(total - 2.4));
  s.play(LP.to(stream, { tick: 3 }, { dur: total, ease: 'linear' }));
  // ---------------------------------------------------------------- 0.3
  s.say('Where a number lands is called its index. Today we build this whole spectrum, and we will see a startling contrast: the composites that land near the left are so few that, through position sixty-four, {@all}we can list every single one of them.');
  const title = LP.text('The index spectrum: where every odd number lives', { x: 960, y: 200, size: 64, weight: 700, z: 5, fixed: true });
  const sub = LP.text('Lecture 3  ·  L & Primality', { x: 960, y: 282, size: 36, color: C.dim, z: 5, fixed: true });
  s.start(s.camera.to({ zoom: .93 }, { dur: 9, ease: 'inOut' }));
  s.play(LP.to([stream, axis], { opacity: .35 }, { dur: 1 }), LP.write(title, { dur: 1.4 }), LP.fadeIn(sub, { from: 'down' }).delay(.9));
  s.at('all');
  s.play(LP.to([stream, axis], { opacity: .8 }, { dur: .8 }), LP.indicate(stream, { scale: 1, color: C.bad, glow: 16, dur: 1.2 }));
  const w = title.box().w; const k = 46 / 64;
  s.play(LP.fadeOut(sub, { dur: .4 }), title.to({ x: 110 + w * k / 2, y: 92, scale: k, color: C.dim }, { dur: 1 }));
  s.wait(.4);
});
