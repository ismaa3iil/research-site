/* Chapter 1: title card, long-division tape, remainder clock with a walk, counter, formulas with a part,
   brace, status badge, and a live-clock activity. */
LP.chapter('01_clockwork', { title: 'The clockwork inside 1/7', subtitle: 'long division is a finite machine' }, s => {
  const { C, util: U } = LP;
  s.card({ hold: .3 });

  s.say('Divide one by seven. Each step multiplies the remainder by ten {@go}and keeps what is left over.');
  const div = LP.division({ n: 7, num: 1, steps: 12, y: 380, size: 72, cell: 84 });
  s.play(LP.fadeIn(div, { dur: .5 }));
  s.play(div.to({ k: 12 }, { dur: 5, ease: 'linear' }));

  s.say('After six steps the remainder one comes back, so everything {@rep}repeats. The period is six.');
  s.play(div.to({ cycle: 1 }, { dur: 1.4 }), { at: 'rep' });
  s.badge('PROVED', 'pigeonhole principle');

  s.say('Put the remainders on a clock. The walk hops from one {@w}to three, two, six, four, five, and back to one.');
  s.play(div.to({ y: 190, scale: .62 }, { dur: 1 }));
  const clock = LP.clock({ n: 7, R: 250, x: 600, y: 650 });
  const steps = LP.counter({ x: 1380, y: 560, value: 0, size: 120, color: C.L });
  const lab = LP.text('hops', { size: 44, color: C.dim }).nextTo(steps, 'below', 16);
  s.play(LP.create(clock, { dur: 1.2 }), LP.fadeIn(steps, lab, { lag: .15 }));
  s.at('w');
  s.play(clock.walk([1, 3, 2, 6, 4, 5, 1], { per: .52 }), LP.count(steps, 6, { dur: 3.1, ease: 'linear' }));
  s.play(LP.indicate(clock.dot(1), { color: C.L, scale: 1.4 }));

  s.say('In symbols: ten to the sixth is congruent to one, modulo seven, and six is the {@ord}multiplicative order of ten.');
  s.play(LP.fadeOut(steps, lab, { dur: .4 }));
  const f1 = LP.tex(String.raw`\cb{10}^{\cL{6}} \equiv 1 \pmod{\cn{7}}`, { x: 1400, y: 470, size: 76 });
  s.play(LP.write(f1));
  const f2 = LP.tex(String.raw`\cL{L} = \pt{ord}{\operatorname{ord}_{\cn{7}}}(\cb{10}) = \cL{6}`, { x: 1400, y: 640, size: 76 });
  s.at('ord');
  s.play(LP.write(f2));
  const br = LP.brace(f2.part('ord'), { label: 'multiplicative order', labelSize: 36, color: C.L });
  s.play(LP.create(br), LP.indicate(f2.part('ord'), { color: C.L }));

  s.activity({
    id: 'clock-walk', title: 'Walk the remainders',
    prompt: 'Set a modulus <n>n</n> and a base <base>b</base>; each hop multiplies by <base>b</base>. Find an <n>n</n> below 40 whose base-10 walk visits every non-zero remainder.',
    controls: [
      { type: 'slider', id: 'n', label: 'modulus <n>n</n>', min: 3, max: 40, value: 13 },
      { type: 'stepper', id: 'b', label: 'base <base>b</base>', min: 2, max: 12, value: 10 },
    ],
    demo: (d, v) => {
      const c = LP.clock({ n: v.n, R: 400, x: 960, y: 540, labels: v.n <= 24 ? 'in' : 'out' });
      d.add(c);
      if (U.gcd(v.b, v.n) === 1) d.play(c.walk(U.orbit(v.b, v.n, 1), { per: Math.min(.5, 6 / v.n) }));
    },
    readout: v => { if (U.gcd(v.b, v.n) !== 1) return `<bad>gcd(${v.b}, ${v.n}) \u2260 1: the walk falls into 0 and never returns to 1.</bad>`; const L = U.order(v.b, v.n); return `period <L>L = ${L}</L>  \u00b7  ${v.n - 1} non-zero remainders  \u00b7  ${L === v.n - 1 ? '<good>every one visited!</good>' : `<dim>(n \u2212 1)/L = ${+((v.n - 1) / L).toFixed(2)}</dim>`}`; },
    reveal: 'In base 10: <n>7, 17, 19, 23, 29</n> \u2014 all prime. For them 10 is a <i>primitive root</i>: index one.',
    hold: 1.5,
  });
});
