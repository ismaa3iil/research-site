/* Chapter 1 (cold open): 65 -> phi(65)/64 = 3/4 -> an address (4, 3) on the Euler grid; Lehmer's empty column. */
LP.chapter('01_open', { title: 'One fraction, one address', hold: false }, s => {
  const { C, util: U } = LP; const L6 = LP.L6;

  /* ---- 1.1  the units of 65 */
  const n65 = LP.text('65', { x: 560, y: 210, size: 120, weight: 700, color: C.n });
  const num = (i, j) => i * 8 + j + 1; const NEU = '#24314f', DARK = '#121a2c';
  const blk = LP.grid({ rows: 8, cols: 8, cell: 66, gap: 8, r: 8, x: 560, y: 630, labelSize: 30, label: (i, j) => num(i, j),
    fill: (i, j, k) => { const a = num(i, j), m5 = a % 5 === 0, m13 = a % 13 === 0;
      if (m5) return k < 1 ? U.mix(NEU, C.bad, k) : U.mix(C.bad, DARK, U.clamp(k - 1));
      if (m13) return k < 2 ? NEU : k < 3 ? U.mix(NEU, C.bad, k - 2) : U.mix(C.bad, DARK, U.clamp(k - 3));
      return k < 4 ? NEU : U.mix(NEU, C.phi, U.clamp(k - 4)); } });
  const cnt = LP.counter({ x: 1340, y: 380, value: 64, size: 130, color: C.phi });
  const cntL = LP.text('numbers from 1 to 64\nthat share no factor with <n>65</n>', { x: 1340, y: 510, size: 36, color: C.dim, align: 'center' });
  const tag5 = LP.text('multiples of <n>5</n>: 12', { x: 1340, y: 620, size: 36, color: C.bad });
  const tag13 = LP.text('multiples of <n>13</n>: 4', { x: 1340, y: 676, size: 36, color: C.bad });
  s.say('Here is sixty-five. {@count}Count the numbers from one to sixty-four that share no factor with it. {@f48}There are forty-eight. {@frac}So forty-eight out of sixty-four: three quarters. Hold on to that fraction. It is going to tell us where sixty-five lives.');
  s.play(LP.fadeIn(n65, { scale: .4, dur: .9 }));
  s.play(LP.create(blk, { dur: 1.4 }), { at: 'count', offset: -.4 });
  s.play(LP.fadeIn(cnt, cntL, { lag: .2 }));
  s.play(blk.to({ k: 1 }, { dur: .8 }), LP.fadeIn(tag5));
  s.play(blk.to({ k: 2 }, { dur: .6 }), LP.count(cnt, 52, { dur: .8 }));
  s.play(blk.to({ k: 3 }, { dur: .8 }), LP.fadeIn(tag13));
  s.play(blk.to({ k: 4 }, { dur: .6 }), LP.count(cnt, 48, { dur: .8 }));
  s.at('f48');
  s.play(blk.to({ k: 5 }, { dur: 1 }), LP.indicate(cnt, { color: C.phi, scale: 1.15 }));
  const f = LP.tex(String.raw`\pt{a}{\dfrac{\ph(\cn{65})}{\cn{65}-1}} \pt{e1}{=} \pt{b}{\dfrac{\cphi{48}}{64}} \pt{e2}{=} \pt{c}{\dfrac{\cphi{3}}{\cd{4}}}`, { x: 1340, y: 800, size: 72 });
  f.part('c').set({ opacity: 0 }); f.part('e2').set({ opacity: 0 });
  s.play(LP.fadeOut(tag5, tag13, { dur: .4 }), LP.write(f), { at: 'frac', offset: -.6 });
  const div16 = LP.text('\u00f7 16', { size: 34, color: C.dim });
  { const b = f.part('e2').box(); div16.set({ x: b.cx, y: f.box().t - 26 }); }
  s.play(LP.to([f.part('e2'), f.part('c')], { opacity: 1 }, { dur: .8 }), LP.fadeIn(div16, { from: 'down' }));
  s.play(LP.indicate(f.part('c'), { color: C.d, scale: 1.2 }));

  /* ---- 1.2  the address */
  const G0 = L6.gridMembers(1e4); const i65 = G0.findIndex(m => m.n === 65);
  const first = [G0[i65]].concat(G0.filter((m, i) => i !== i65 && m.d <= 12)), later = G0.filter(m => m.d > 12);
  const grid = L6.grid({ x: 470, y: 232, D: 12, cs: 62, members: first.concat(later), labSize: 30 });
  const jd = LP.tex(String.raw`\dfrac{\cphi{j}}{\cd{d}} = \dfrac{\cphi{3}}{\cd{4}}`, { x: 1500, y: 300, size: 76 });
  s.say('Write the reduced fraction as j over d. {@grid}Put d down the side and j along the top, and sixty-five gets a square of its own: {@sq}row four, column three. {@every}Every odd composite number gets exactly one such square.');
  s.play(LP.fadeOut(blk, cnt, cntL, div16, { dur: .6 }), LP.fadeOut(n65, { dur: .6 }));
  s.play(LP.morph(f, jd, { dur: 1.2 }), LP.create(grid, { dur: 2.4 }).delay(.2));
  const three = LP.text('3', { size: 76, color: C.phi, weight: 600 }), four = LP.text('4', { size: 76, color: C.d, weight: 600 });
  { const b3 = jd.box(); three.set({ x: b3.r - 26, y: b3.t + 32 }); four.set({ x: b3.r - 26, y: b3.b - 30 }); }
  const [jx, jy] = grid.jLabPt(3), [dx, dy] = grid.dLabPt(4);
  s.at('sq', -.3);
  s.play(LP.fadeIn(three, four, { dur: .2 }));
  s.play(L6.fly(three, jx, jy, { dur: 1, bend: -.2 }), L6.fly(four, dx, dy, { dur: 1, bend: .25 }), LP.to([three, four], { scale: .4 }, { dur: 1 }));
  s.play(LP.fadeOut(three, four, { dur: .3 }), grid.to({ hiRow: 4, hiRowA: 1, hiCol: 3, hiColA: 1 }, { dur: .5 }));
  const [mx, my] = grid.memberPt(0);
  const dot65 = LP.dot({ x: mx, y: my - 300, r: 9, color: C.n, halo: 1, label: '65', labelSize: 34, labelDir: 'right' });
  s.play(LP.fadeIn(dot65, { dur: .2 }), LP.to(dot65, { y: my }, { dur: .9, ease: 'outBounce' }));
  s.play(grid.to({ shown: 1, hiRowA: 0, hiColA: 0 }, { dur: .5 }));
  s.at('every', -.2);
  s.play(grid.to({ shown: first.length, recent: 3 }, { dur: first.length * .16, ease: 'linear' }));
  s.play(grid.to({ recent: 0 }, { dur: .4 }));
  s.wait(.8);

  /* ---- 1.3  Lehmer's column */
  const lf = LP.tex(String.raw`\ph(\cn{n}) \mid \cn{n}-1\ ?`, { x: 1500, y: 470, size: 80 });
  const op = L6.badgeL('OPEN', 'since 1932', 1310, 590);
  const t1 = LP.text("The Euler-phi spectrum\nand Lehmer's problem", { x: 1500, y: 770, size: 52, weight: 700, align: 'center' });
  const t2 = LP.text('Lecture 6 of L & Primality', { x: 1500, y: 880, size: 32, color: C.dim });
  s.say('Now look at the first column. {@col}To land there, a composite number would need its phi to divide n minus one. {@yr}In {s:1932|nineteen thirty-two}, Lehmer asked whether that ever happens. {@nobody}Nobody knows. {@tonight}Tonight we see the whole grid around that empty column.');
  s.play(grid.to({ D: 24, cs: 32, x: 470, y: 192, shown: first.length + later.length }, { dur: 3, ease: 'inOut' }), LP.fadeOut(jd, { dur: .6 }));
  s.play(grid.to({ band1: 1 }, { dur: .8 }), { at: 'col', offset: -.2 });
  s.play(LP.write(lf));
  s.play(LP.fadeIn(op, { from: 'left' }), { at: 'yr' });
  s.play(grid.to({ band1: .35 }, { dur: .45 }), { at: 'nobody' });
  s.play(grid.to({ band1: 1 }, { dur: .45 }));
  s.play(LP.fadeIn(t1, { from: 'up', dur: 1 }), LP.fadeIn(t2, { dur: 1 }).delay(.5), { at: 'tonight', offset: -.4 });
  s.play(grid.to({ band1: .5 }, { dur: .8 }));
  s.play(grid.to({ band1: 1 }, { dur: .8 }));
});
