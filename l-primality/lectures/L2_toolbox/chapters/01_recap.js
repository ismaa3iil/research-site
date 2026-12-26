/* Chapter 1 - Recap: the clockwork in sixty seconds (beats 1.1 - 1.4) */
LP.chapter('01_recap', { title: 'The clockwork in sixty seconds', subtitle: 'a recap of lecture 1', kicker: 'Chapter 1' }, s => {
  const { C, util: U } = LP; const L2 = LP.L2;
  s.card({ hold: .3 });

  /* 1.1 long division is a walk on a clock */
  s.title('Long division is a machine');
  s.say('A quick recap of lecture one. Long division of one by n is a machine: {@hop}the remainder is multiplied by ten and reduced modulo n. {@rep}The digits repeat exactly when the remainder comes back to one. {@ord}So the period is the multiplicative order of ten modulo n.');
  const ck = LP.clock({ n: 7, R: 250, x: 470, y: 520, labels: 'in', dotR: 40, size: 40 });
  const walk = [1, 3, 2, 6, 4, 5, 1];
  const strip = LP.digitStrip('142857', { x: 470, y: 900, cell: 78, size: 52 });
  const rule = LP.text('<n>r</n> \u2192 <base>10</base>\u00b7<n>r</n> mod <n>7</n>     digit = \u230a<base>10</base><n>r</n>/<n>7</n>\u230b', { x: 1300, y: 300, size: 44 });
  s.play(LP.create(ck, { dur: 1.1 }), LP.fadeIn(rule, { from: 'down' }));
  s.at('hop');
  s.play(ck.walk(walk, { per: .62, color: C.base }), LP.stagger(.62, strip.cellsArr.map(c => LP.fadeIn(c, { from: 'up', dist: 30, dur: .4 }))).delay(.45));
  s.play(LP.indicate(ck.dot(1), { color: C.L, scale: 1.35 }), LP.to(strip.cellsArr, { bg: U.rgba(C.L, .25) }, { dur: .5 }), { at: 'rep' });
  const f1 = LP.tex(String.raw`\cL{L} = \cL{L}_{\cb{b}}(\cn{n}) = \operatorname{ord}_{\cn{n}}(\cb{b})`, { x: 1300, y: 520, size: 72 });
  const f1b = LP.text('the least <L>L</L> with $\\cb{b}^{\\cL{L}}\\equiv 1 \\pmod{\\cn{n}}$', { x: 1300, y: 660, size: 44 });
  s.play(LP.write(f1, { dur: 1.2 }), { at: 'ord' });
  s.play(LP.fadeIn(f1b, { from: 'up' }));
  s.badge('PROVED', 'lecture 1');

  /* 1.2 Fermat; units of 9 */
  s.say('Fermat\u2019s little theorem says that for a prime p, every base not divisible by p satisfies {@f}b to the power p minus one, congruent to one. {@div}So the period divides p minus one. {@units}The units modulo n form a group with phi of n elements.');
  s.play(LP.fadeOut(ck, strip, rule, f1, f1b, { dur: .5 }));
  s.title('Fermat, and the units');
  const fF = LP.tex(String.raw`\cb{b}^{\,\cn{p}-1}\equiv 1 \pmod{\cn{p}}`, { x: 560, y: 420, size: 84 });
  const fD = LP.tex(String.raw`\cL{L}\ \mid\ \cn{p}-1`, { x: 560, y: 600, size: 84 });
  s.play(LP.write(fF, { dur: 1.1 }));
  s.play(LP.indicate(fF, { color: null, scale: 1.06 }), { at: 'f' });
  s.play(LP.write(fD, { dur: .8 }), { at: 'div' });
  const c9 = LP.clock({ n: 9, R: 250, x: 1380, y: 540, labels: 'in', dotR: 38, size: 38 });
  const ph9 = LP.counter({ x: 1380, y: 540, value: 0, size: 70, color: C.phi, prefix: '', suffix: '' });
  const ph9l = LP.tex(String.raw`\ph(9) = 6`, { x: 1380, y: 880, size: 64 });
  s.play(LP.create(c9, { dur: 1 }), { at: 'units', offset: -.6 });
  s.play(c9.mark([1, 2, 4, 5, 7, 8], C.phi, { lag: .14 }), LP.fadeIn(ph9), LP.count(ph9, 6, { dur: .95, ease: 'linear' }));
  s.play(LP.write(ph9l, { dur: .7 }));

  /* 1.3 lambda, CRT */
  s.say('Carmichael\u2019s lambda of n is the exponent of that group: {@long}the longest period any base can have modulo n. {@chain}Every period divides lambda, and lambda divides phi. {@crt}And by the Chinese remainder theorem, the order modulo n is the least common multiple of the orders modulo its prime power factors.');
  s.play(LP.fadeOut(fF, fD, c9, ph9, ph9l, { dur: .5 }));
  s.title('Carmichael\u2019s lambda');
  const chain = LP.tex(String.raw`\cL{L_{b}(n)}\ \mid\ \lam(\cn{n})\ \mid\ \ph(\cn{n})`, { x: 960, y: 300, size: 92 });
  s.play(LP.write(chain, { dur: 1.3 }));
  s.play(LP.indicate(chain, { color: null, scale: 1.06 }), { at: 'chain' });
  const ex = LP.tex(String.raw`\cn{91}=7\cdot13:\quad \lam(91)=\operatorname{lcm}(6,12)=12,\quad \ph(91)=72`, { x: 960, y: 450, size: 60 });
  s.play(LP.write(ex, { dur: 1.3 }));
  const grid = LP.grid({ rows: 7, cols: 13, cell: 46, gap: 6, x: 960, y: 740 });
  // the diagonal walk k -> (k mod 7, k mod 13): cells light up as the walk passes
  grid.fill = (i, j, kk) => { const x = crt(i, j); if (x >= kk) return C.panel2; const a = kk - x; return a < 1.2 ? C.n : a < 8 ? U.mix(C.n, C.base, (a - 1.2) / 6.8) : U.rgba(C.base, .55); };
  function crt(i, j) { for (let x = 0; x < 91; x++) if (x % 7 === i && x % 13 === j) return x; return 0; }
  const gl = LP.text('<dim>x mod 7 (rows) \u00d7 x mod 13 (columns): every x below 91 once</dim>', { x: 960, y: 960, size: 30 });
  s.play(LP.create(grid, { dur: .8 }), LP.fadeIn(gl), { at: 'crt', offset: -.8 });
  s.play(grid.to({ k: 91 }, { dur: 4, ease: 'linear' }));

  /* 1.4 Midy and the index */
  s.say('One more piece: Midy\u2019s theorem. Split the period of one over seven in halves: {@add}{d:142} plus {d:857} is {d:999}, {@why}because ten cubed is minus one modulo seven. {@d}And the index, n minus one over L, measures how far a period falls short.', { spoken: 'One more piece: Midy\u2019s theorem. Split the period of one over seven in halves: {@add}one four two plus eight five seven is nine nine nine, {@why}because ten cubed is minus one modulo seven. {@d}And the index, n minus one over L, measures how far a period falls short.' });
  s.play(LP.fadeOut(chain, ex, grid, gl, { dur: .5 }));
  s.title('Midy\u2019s theorem, and the index');
  const st = LP.digitStrip('142857', { x: 560, y: 470, cell: 96, size: 66 });
  s.play(LP.create(st, { dur: .7 }));
  s.play(st.split(2, { dur: .6 }), { at: 'add', offset: -.4 });
  s.play(st.stack(2, { dur: .7, lag: .15 }));
  s.play(st.sum({ per: .32 }));
  const fm = LP.tex(String.raw`\cb{10}^{3}\equiv -1 \pmod{\cn{7}}`, { x: 1380, y: 420, size: 76 });
  s.play(LP.write(fm), LP.create(LP.surround(st.sumRow, { pad: 8, color: C.L })), { at: 'why' });
  const fd = LP.tex(String.raw`\cd{d}=\dfrac{\cn{n}-1}{\cL{L}}`, { x: 1380, y: 700, size: 96 });
  const box = LP.surround(fd, { color: C.d, pad: 26, width: 4 });
  s.play(LP.write(fd, { dur: 1 }), { at: 'd' });
  s.play(LP.create(box, { dur: .6 }), LP.indicate(fd, { color: C.d, scale: 1.08 }));
});
