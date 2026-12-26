/* Chapter 2: digit strips (split, stack, add with carries), a pause-and-predict card, a necklace,
   a table with a sweep and row highlights, a 4800-cell heat-map grid, and a camera zoom. */
LP.chapter('02_midy', { title: "Midy's trick", subtitle: 'split the period, add the pieces' }, s => {
  const { C, util: U } = LP;
  s.title("Midy's trick");
  const st = LP.digitStrip('142857', { y: 430, cell: 90, size: 60 });
  s.say('Split the repetend of one seventh in half, {@add}and add the halves.');
  s.play(LP.create(st, { dur: .8 }));
  s.play(st.split(2, { dur: .6 }), { at: 'add' });
  s.play(st.stack(2, { dur: .7, lag: .15 }));
  s.play(st.sum({ per: .32 }));
  s.play(LP.create(LP.surround(st.sumRow, { pad: 8, color: C.L }), { dur: .5 }));

  s.say('Nine nine nine. In thirds: fourteen plus twenty-eight plus fifty-seven {@n99}is ninety-nine.');
  const st3 = LP.digitStrip('142857', { x: 1340, y: 430, cell: 78, size: 52 });
  s.play(st.to({ x: 520 }, { dur: .7 }), LP.create(st3, { dur: .5 }));
  s.play(st3.split(3, { gap: 34 }));
  s.play(st3.stack(3, { lag: .15, dur: .8 }));
  s.play(st3.sum({ per: .4 }));
  s.badge('PROVED', "Midy's theorem");

  s.predict({ question: 'One thirteenth repeats <m>076923</m>. Split it in half and add. What do you get?', think: 2,
    say: 'Your turn: one thirteenth repeats {d:076923}. Predict the sum of its halves.', choices: ['<m>999</m>', '<m>1000</m>', '<m>998</m>'], answer: 0,
    feedback: ['Yes: 076 + 923 = 999.', 'Close, but there is no carry out of 076 + 923.', 'Check the last place: 6 + 3 = 9.'] });
  s.clear();

  s.say('Nine nine nine. Multiply the cyclic number by three, {@rot}and its necklace turns.');
  const pal = [C.base, C.lam, C.L, C.d, C.phi, C.n, C.bad, C.text, '#9aa5b9', '#6ad1c9'];
  const dg = [1, 4, 2, 8, 5, 7];
  const nk = LP.beads({ colors: dg.map(d => pal[d]), labels: dg, x: 600, y: 580, R: 230, r: 52, size: 54 });
  const eq = LP.tex(String.raw`\cn{142857} \times 3 = \cn{428571}`, { x: 1400, y: 580, size: 76 });
  s.play(LP.create(nk, { dur: .7 }));
  s.play(LP.write(eq), { at: 'rot' });
  s.play(nk.to({ spin: -Math.PI / 3 }, { dur: 1.3 }));
  s.clear();

  s.title('Periods of primes in base 10');
  s.say('A table of period and index. Seven, seventeen and nineteen have {@sw}index one. Here is the index for forty bases {@grid}and a hundred and twenty primes.');
  const rows = [['p', 'L', 'd']].concat([3, 7, 11, 13, 17, 19, 31, 37].map(p => { const L = U.order(10, p); return [p, L, (p - 1) / L]; }));
  const tab = LP.table({ rows, x: 330, y: 600, colW: 120, rowH: 66, size: 38, colColors: [C.n, C.L, C.d] });
  s.play(tab.reveal({ lag: .06 }));
  s.at('sw');
  s.play(LP.stagger(.25, tab.highlightRow(2, C.L), tab.highlightRow(5, C.L), tab.highlightRow(6, C.L)));
  const P = []; for (let p = 3; P.length < 120; p += 2) if (U.isPrime(p)) P.push(p);
  const idx = []; for (let b = 2; b <= 41; b++) idx.push(P.map(p => b % p === 0 ? 0 : (p - 1) / U.order(b, p)));
  const dc = d => d === 1 ? C.n : d === 2 ? C.d : d === 3 ? C.lam : d === 4 ? C.phi : U.mix('#3b5b8a', '#1a2440', Math.min(1, (d - 5) / 20));
  const grid = LP.grid({ rows: 40, cols: 120, cell: 9, gap: 2, x: 1215, y: 610, fill: (i, j, k) => { const d = idx[i][j]; const c = d ? dc(d) : '#0b101c'; return k > 0 && i !== 8 ? U.mix(c, '#141c30', k * .8) : c; } });
  const gl = LP.text('bases 2 to 41  \u00d7  the first 120 odd primes', { x: 1215, y: 330, size: 32, color: C.dim });
  const key = LP.text('<n>\u25a0</n> d = 1   <d>\u25a0</d> d = 2   <lam>\u25a0</lam> d = 3   <phi>\u25a0</phi> d = 4', { x: 1215, y: 885, size: 32 });
  s.at('grid');
  s.play(LP.create(grid, { dur: 1.3 }), LP.fadeIn(gl, key, { lag: .3 }));
  s.say('Dim every row but base ten, {@zoom}and zoom in.');
  s.play(grid.to({ k: 1 }, { dur: .8 }), LP.fadeOut(gl, key, tab, s.titleMob, { dur: .6 }));
  s.at('zoom');
  s.zoomTo(LP.unionBox([grid.cellBox(6, 40), grid.cellBox(10, 75)]), { pad: 1.1, dur: 1.3, max: 3.2 });
  s.wait(.7);
  s.resetCamera({ dur: .9 });
});
