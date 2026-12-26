/* Chapter 0 — The edge of the map (B0.1, B0.2) */
LP.chapter('00_edge', { title: 'The edge of the map', kicker: 'Lecture 5' }, s => {
  const { C, util: U } = LP; const L5 = LP.L5;

  // B0.1
  const map = L5.map({ a: 0, fog: 0 });
  const cnt = LP.counter({ x: 1720, y: 92, value: 0, size: 44, color: C.n, anchor: 'r' });
  const cntL = LP.text('numbers mapped', { x: 1580, y: 92, size: 32, color: C.dim, anchor: 'r' });
  s.say('Every odd composite number has an address: one row in a table, numbered by an index. {@m}The rows up to sixty-four have been mapped completely. {@n}Two hundred thirty-four numbers, and not one is missing. {@e}Today we cross the edge of that map.', { lead: .5 });
  s.add(map);
  L5.drift(s, map);
  s.play(map.to({ fog: 1 }, { dur: 2.2 }), LP.fadeIn(cntL, cnt, { dur: .6 }));
  s.at('m');
  s.play(map.to({ a: 1 }, { dur: 4.2, ease: 'linear' }), LP.count(cnt, 234, { dur: 4.2, ease: 'linear' }));
  s.at('n');
  s.play(LP.indicate(cnt, { color: C.n, scale: 1.2 }));
  const edge = LP.line([150, 530], [1760, 530], { color: C.text, width: 3 });
  const l64 = LP.text('row 64', { x: 1780, y: 500, size: 32, color: C.dim, anchor: 'l' });
  const l65 = LP.text('row 65', { x: 1780, y: 560, size: 32, color: C.dim, anchor: 'l' });
  s.at('e');
  s.play(LP.create(edge, { dur: 1.4 }), LP.fadeIn(l64, l65, { from: 'left', lag: .2 }));
  s.play(map.to({ bright: 1 }, { dur: 1.2, ease: 'thereBack' }));

  // B0.2
  s.say('Beyond row sixty-four a number can have up to seven different prime factors, {@x}and the search space explodes. {@t}This is the story of that expedition: what it took, what was found, and where exactly the unexplored territory begins.');
  s.start(LP.fadeOut(cnt, cntL, l64, l65, { dur: .5 }));
  s.panTo(956, 700, { zoom: 1.15, dur: 6, start: true });
  const P = U.range(7).map(i => LP.dot({ x: 1840 + i * 12, y: 560, opacity: 0, r: 13, color: C.n, halo: .8, label: `p${'\u2081\u2082\u2083\u2084\u2085\u2086\u2087'[i]}`, labelSize: 32 }));
  const strip = LP.rect({ x: 960, y: 625, w: 760, h: 150, r: 18, fill: 'rgba(13,19,33,0.82)', stroke: null });
  s.play(LP.fadeIn(strip, { dur: .4 }));
  s.add(...P);
  s.play(LP.stagger(.12, ...P.map((d, i) => LP.to(d, { x: 700 + i * 86.7, opacity: 1 }, { dur: 1.1, ease: 'out' }))));
  const br = LP.brace([1240, 600, 680, 600], { label: 'up to 7 primes', labelSize: 36, color: C.bad });
  s.play(LP.create(br, { dur: .7 }));
  s.at('x');
  s.play(LP.stagger(.05, ...P.map(d => LP.indicate(d, { color: C.n, scale: 1.5, dur: .6 }))));
  const panel = LP.rect({ x: 956, y: 760, w: 1300, h: 190, r: 22, fill: 'rgba(13,19,33,0.86)', stroke: C.faint, width: 2 });
  const t1 = LP.text('Rows 65 to 128: the seven-prime frontier', { x: 956, y: 730, size: 64, weight: 700 });
  const t2 = LP.text('Lecture 5 \u2014 paper C', { x: 956, y: 805, size: 36, color: C.dim });
  s.at('t');
  s.play(LP.fadeIn(panel, { dur: .5 }), LP.write(t1, { dur: 1.2 }), LP.fadeIn(t2, { dur: .6 }).delay(.8));
  s.wait(3);
  s.play(LP.fadeOut(panel, t1, t2, { dur: .6 }));
  s.resetCamera({ dur: 1.5 });
  s.play(LP.fadeOut(P, br, strip, { dur: .5 }));
});
