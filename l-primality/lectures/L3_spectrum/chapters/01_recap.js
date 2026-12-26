/* Chapter 1 — Recap: period, Fermat, index. */
LP.chapter('01_recap', { title: 'Recap: period, Fermat, index', kicker: 'Chapter 1' }, s => {
  const { C, util: U } = LP; const L3 = LP.L3;
  s.card({ hold: .4 });
  s.title('Recap: period, Fermat, index');

  // ---------------------------------------------------------------- 1.1
  s.say('First, a one-minute recap. Divide one by seven in base ten: {@d}one seventh equals zero point one four two eight five seven, repeating. {@p}The block of six digits is the period. Its length, L, is six.');
  const div = LP.division({ n: 7, num: 1, steps: 12, x: 680, y: 400, size: 64, cell: 74 });
  const clock = LP.clock({ n: 7, R: 200, x: 1570, y: 420, labels: 'out', size: 36 });
  s.play(LP.fadeIn(div, { dur: .8, from: 'left' }), LP.create(clock, { dur: 2.2 }));
  s.at('d');
  const orb = [1, 3, 2, 6, 4, 5, 1, 3, 2, 6, 4, 5, 1];
  s.play(div.to({ k: 12 }, { dur: 5, ease: 'linear' }), clock.walk(orb, { per: .41, color: C.n }));
  s.at('p');
  const L6 = LP.tex(String.raw`\cL{L} = \cL{6}`, { x: 700, y: 600, size: 72 });
  s.play(div.to({ cycle: 1 }, { dur: 1.2 }), LP.indicate(clock.dot(1), { color: C.L, scale: 1.5 }));
  s.play(LP.write(L6, { dur: .8 }));

  // ---------------------------------------------------------------- 1.2
  s.say('The period is the number of steps until {@f}ten to the power L is congruent to one, modulo n. That is the multiplicative order of the base. {@b}In any base b, L is the order of b modulo n.');
  const hops = LP.text('<L>6 hops</L> back to 1', { x: 1570, y: 690, size: 40 });
  s.play(LP.fadeIn(hops, { from: 'up' }));
  s.at('f');
  const f1 = LP.tex(String.raw`\cb{10}^{\cL{6}} \equiv 1 \pmod{\cn{7}}`, { x: 960, y: 520, size: 76 });
  const fx = LP.tex(String.raw`\cb{10}^{\cL{6}} - 1 = 999999 = \cn{7}\cdot 142857`, { x: 960, y: 660, size: 60 });
  s.play(div.to({ y: 270, scale: .72 }, { dur: .8 }), clock.to({ x: 1650, y: 300, scale: .6 }, { dur: .8 }), LP.fadeOut(L6, { dur: .4 }), LP.replace(hops, f1, { dur: 1 }));
  s.play(LP.write(fx, { dur: 1.2 }));
  s.at('b');
  const f2 = LP.tex(String.raw`\cL{L} = \cL{L_{\cb{b}}(\cn{n})} = \operatorname{ord}_{\cn{n}}(\cb{b}), \qquad \cb{b}^{\cL{L}} \equiv 1 \pmod{\cn{n}}`, { x: 960, y: 850, size: 66 });
  s.play(LP.write(f2, { dur: 1.4 }), LP.to([f1, fx], { opacity: .6 }, { dur: .6 }));
  s.play(LP.create(LP.surround(f2, { pad: 22, color: C.L })));

  // ---------------------------------------------------------------- 1.3
  s.say('{@fe}Fermat\u2019s little theorem says that for a prime p, the period always divides p minus one. {@q}So the quotient, p minus one, divided by L, is a whole number. {@d}We call it the index, d.');
  s.clear({ dur: .5, keep: s.titleMob });
  const fer = LP.tex(String.raw`\cn{p}\ \text{prime} \quad\Longrightarrow\quad \cL{L} \,\mid\, \cn{p}-1`, { x: 960, y: 250, size: 72 });
  s.play(LP.write(fer, { dur: 1.2 }));
  s.badge('PROVED', 'Fermat');
  s.at('q');
  const dq = LP.tex(String.raw`\pt{d}{\cd{d}} = \dfrac{\cn{n}-1}{\cL{L}}`, { x: 560, y: 560, size: 110 });
  s.play(LP.write(dq, { dur: 1.2 }));
  s.at('d');
  const rows = [['n', 'L', 'd']].concat([7, 13, 41].map(p => { const L = U.order(10, p); return [p, L, (p - 1) / L]; }));
  const tab = LP.table({ rows, x: 1380, y: 600, colW: 150, rowH: 82, size: 48, colColors: [C.n, C.L, C.d] });
  s.play(LP.indicate(dq.part('d'), { color: C.d, scale: 1.3 }), tab.reveal({ lag: .1 }));

  // ---------------------------------------------------------------- 1.4
  s.say('{@one}Index one is the best case: the period is as long as it can be, and then, as Lambert noticed in seventeen sixty-nine, n must be prime. {@ft}The test that checks whether L divides n minus one is the Fermat test.');
  s.at('one');
  s.play(tab.highlightRow(1, C.n));
  const lam = LP.text('<d>d = 1</d>  $\\Longrightarrow$  <n>n</n> is prime   <dim>(Lambert 1769, Lucas)</dim>', { x: 960, y: 250, size: 48 });
  s.play(LP.fadeOut(fer, { dur: .4 }), LP.fadeIn(lam, { from: 'down' }).delay(.3), LP.indicate(tab.cell(1, 2), { color: C.n, scale: 1.4 }));
  s.badge('PROVED', 'Lambert, Lucas');
  s.at('ft');
  const ftest = LP.tex(String.raw`\cb{b}^{\cn{n}-1} \equiv 1 \pmod{\cn{n}}`, { x: 1080, y: 850, size: 68 });
  const ftl = LP.text('Fermat test', { size: 40, color: C.dim, anchor: 'r' }); ftl.set({ x: 700, y: 850 });
  const tick = LP.text('<good>\u2713</good>', { x: 1450, y: 850, size: 60 });
  s.play(LP.fadeIn(ftl, { from: 'left' }), LP.write(ftest, { dur: 1 }));
  s.play(LP.growIn(tick));

  // ---------------------------------------------------------------- 1.5
  s.say('{@c}But composites can pass it too. Ninety-one is seven times thirteen, and {@t}ten to the ninetieth is one, modulo ninety-one. {@p}The period of one ninety-first is six, so in base ten {@i}its index is fifteen. Ninety-one is a pseudoprime.');
  s.clear({ dur: .5, keep: s.titleMob });
  const n91 = LP.tex(String.raw`\cbad{91} = \cn{7}\cdot\cn{13}`, { x: 960, y: 240, size: 84 });
  s.play(LP.write(n91, { dur: 1 }));
  s.at('t');
  const t91 = LP.tex(String.raw`\cb{10}^{\cbad{90}} \equiv 1 \pmod{\cbad{91}}`, { x: 960, y: 400, size: 72 });
  s.play(LP.write(t91, { dur: 1 }));
  s.at('p');
  const div91 = LP.division({ n: 91, num: 1, steps: 12, x: 960, y: 600, size: 58, cell: 70, showRem: false });
  s.play(LP.fadeIn(div91, { dur: .3 }), div91.to({ k: 12 }, { dur: 2.2, ease: 'linear' }));
  s.play(div91.to({ cycle: 1 }, { dur: .8 }));
  s.at('i');
  const d91 = LP.tex(String.raw`\cd{d} = \dfrac{90}{\cL{6}} = \cd{15}`, { x: 760, y: 820, size: 70 });
  const stamp = LP.text('PSEUDOPRIME, BASE 10', { x: 1380, y: 820, size: 40, weight: 800, color: C.bad, bg: LP.util.rgba(C.bad, .12), pad: 18, rot: -.08 });
  s.play(LP.write(d91, { dur: 1 }));
  s.play(LP.fadeIn(stamp, { scale: 1.8, dur: .45 }), LP.wiggle(stamp, { amp: .04 }).delay(.45));
  s.badge('COMPUTED', '10^90 mod 91 = 1');

  // ---------------------------------------------------------------- 1.6
  s.say('So the index of a pseudoprime is never one, but it can be small. {@q}The question of this lecture: how small, and how often? {@w}The answer splits the odd numbers into two worlds.');
  s.clear({ dur: .5, keep: s.titleMob });
  const qa = LP.text('index <d>d</d> = ?', { x: 560, y: 520, size: 56 }), qb = LP.text('index <d>d</d> = ?', { x: 1360, y: 520, size: 56 });
  const ha = LP.text('primes', { x: 560, y: 420, size: 60, weight: 700, color: C.n }), hb = LP.text('composites', { x: 1360, y: 420, size: 60, weight: 700, color: C.bad });
  s.play(LP.fadeIn(ha, hb, { from: 'up', lag: .2 }));
  s.at('q');
  s.play(LP.write(qa, qb, { lag: .3 }));
  s.at('w');
  const axis = L3.axis();
  s.play(LP.create(axis, { dur: 1 }), ha.to({ x: 960, y: 330 }, { dur: 1.2 }), qa.to({ x: 960, y: 410, opacity: 0 }, { dur: 1.2 }), hb.to({ x: 960, y: 840 }, { dur: 1.2 }), qb.to({ x: 960, y: 900, opacity: 0 }, { dur: 1.2 }));
  const up = LP.arrow([960, 560], [960, 380], { color: C.n, width: 5 }), dn = LP.arrow([960, 690], [960, 790], { color: C.bad, width: 5 });
  s.play(LP.create(up, dn, { lag: .2 }));
});
