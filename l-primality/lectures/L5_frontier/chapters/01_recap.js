/* Chapter 1 — What we already know (B1.1 - B1.6, activity A1) */
LP.chapter('01_recap', { title: 'What we already know', subtitle: 'periods, indices, and the map through row 64', kicker: 'Chapter 1' }, s => {
  const { C, util: U } = LP; const L5 = LP.L5;
  s.card({ hold: .6 });
  const map = L5.map({ x: 300, y: 200, scale: .25, labels: 0 });
  s.play(LP.fadeIn(map, { dur: .6 }));
  L5.drift(s, map);

  // B1.1 — the period
  const tape = L5.tape('1 \u00f7 7 = 0.142857142857142\u2026', { x: 1110, y: 330, w: 1000, size: 60, hls: [[10, 16, C.L], [16, 22, C.L]] });
  s.say('Divide one by seven, {@d}and the digits repeat every six places. {@L}That repeat length is the period, L: the smallest power of the base that is congruent to one, modulo n. {@p}For a prime p, the period always divides p minus one.');
  s.add(tape);
  s.at('d');
  s.play(tape.to({ k: 26 }, { dur: 3, ease: 'linear' }));
  const b1 = LP.brace([L5.tapeX(tape, 16) - 4, 380, L5.tapeX(tape, 10) + 4, 380], { label: '<L>L = 6</L>', labelSize: 40, color: C.L });
  const u2 = LP.line([L5.tapeX(tape, 16) + 4, 382], [L5.tapeX(tape, 22) - 4, 382], { color: C.L, width: 4 });
  s.play(tape.to({ hlOn: 1 }, { dur: .5 }), LP.create(b1, { dur: .7 }));
  s.play(LP.create(u2, { dur: .5 }));
  const f1 = LP.tex(String.raw`\cb{10}^{\cL{L}} \equiv 1 \pmod{\cn{n}}`, { x: 1110, y: 620, size: 80 });
  s.at('L');
  s.play(LP.write(f1, { dur: 1.2 }));
  const f1b = LP.tex(String.raw`\cb{10}^{\cL{L}} \equiv 1 \pmod{\cn{p}}`, { x: 1110, y: 620, size: 80 });
  const f2 = LP.tex(String.raw`\cL{L} \;\mid\; \cn{p}-1`, { x: 1110, y: 790, size: 80 });
  const tag66 = LP.text('<L>6</L>  divides  <n>7</n> \u2212 1 = 6', { x: 1110, y: 900, size: 36, color: C.dim });
  s.at('p');
  s.play(LP.morph(f1, f1b, { dur: .9 }));
  s.play(LP.write(f2, { dur: 1 }), LP.fadeIn(tag66, { from: 'up' }).delay(.6));
  s.badge('PROVED', 'Fermat');

  // B1.2 — the index
  s.say('So we measure how far the period falls short. {@d}The index d is n minus one, divided by L. {@s}Seven has index one in base ten: the longest possible period. {@c}A composite number never reaches index one, in any base.');
  s.play(LP.fadeOut(tape, b1, u2, f1b, f2, tag66, { dur: .5 }));
  const fd = LP.tex(String.raw`\cd{d} = \dfrac{\cn{n}-1}{\cL{L}}`, { x: 1110, y: 360, size: 96 });
  s.at('d');
  s.play(LP.write(fd, { dur: 1.3 }));
  const f7 = LP.tex(String.raw`\cn{7}:\quad \cd{d} = \dfrac{6}{\cL{6}} = \cd{1}`, { x: 1110, y: 600, size: 72 });
  s.at('s');
  s.play(LP.write(f7, { dur: 1.2 }));
  s.play(LP.indicate(f7, { color: C.d, scale: 1.08 }));
  const comp = LP.text('composite <bad>n</bad>:  <d>d</d> \u2265 2 in every base', { x: 1110, y: 820, size: 44, color: C.bad, weight: 600 });
  s.at('c');
  s.play(LP.fadeIn(comp, { from: 'right', dist: 300, dur: .6 }));
  s.play(LP.wiggle(comp, { amp: .03, dur: .6 }));

  // B1.3 — d_lambda
  s.say("For a composite n, the best any base can do is set by Carmichael's lambda, {@l}the longest period possible modulo n. {@g}The least index over all bases is d lambda: n minus one, divided by the greatest common divisor of n minus one and lambda of n.");
  s.play(LP.fadeOut(fd, f7, comp, { dur: .5 }));
  const fl = LP.tex(String.raw`\cd{d_{\lambda}}(\cn{n}) = \dfrac{\cn{n}-1}{\gcd\bigl(\cn{n}-1,\ \lam(\cn{n})\bigr)}`, { x: 1110, y: 330, size: 76 });
  s.play(LP.write(fl, { dur: 1.6 }));
  const X0 = 560, G = 180;
  const barN = LP.rect({ x: X0 + 540, y: 600, w: 1080, h: 50, r: 8, fill: U.rgba(C.n, .25), stroke: C.n, width: 3 });
  const labN = LP.text('<n>n \u2212 1</n>', { x: X0 - 24, y: 600, size: 38, anchor: 'r' });
  const barL = LP.rect({ x: X0 + 360, y: 720, w: 720, h: 50, r: 8, fill: U.rgba(C.lam, .25), stroke: C.lam, width: 3 });
  const labL = LP.text('<lam>\u03bb(n)</lam>', { x: X0 - 24, y: 720, size: 38, anchor: 'r' });
  s.at('l');
  s.play(LP.create(barN, { dur: .8 }), LP.fadeIn(labN), LP.create(barL, { dur: .8 }).delay(.3), LP.fadeIn(labL).delay(.3));
  const seg = LP.rect({ x: X0 + G / 2, y: 840, w: G, h: 44, r: 6, fill: U.rgba(C.d, .55), stroke: C.d, width: 3 });
  const segL = LP.text('gcd', { x: X0 + G / 2, y: 840, size: 32, weight: 600 });
  s.at('g');
  s.play(LP.fadeIn(seg, segL, { from: 'down' }));
  const copies = U.range(6).map(i => LP.rect({ x: X0 + G / 2 + i * G, y: 600, w: G - 6, h: 44, r: 6, fill: U.rgba(C.d, .35), stroke: C.d, width: 2.5 }));
  const ticks = U.range(6).map(i => LP.text(String(i + 1), { x: X0 + G / 2 + i * G, y: 540, size: 34, color: C.d, weight: 700 }));
  const lcopies = U.range(4).map(i => LP.rect({ x: X0 + G / 2 + i * G, y: 720, w: G - 6, h: 44, r: 6, fill: U.rgba(C.d, .25), stroke: U.rgba(C.d, .7), width: 2 }));
  s.play(LP.stagger(.32, ...copies.map((c, i) => LP.par(LP.fadeIn(c, { from: 'down', dist: 240, dur: .45 }), LP.fadeIn(ticks[i], { dur: .3 }).delay(.3)))));
  s.play(LP.stagger(.15, ...lcopies.map(c => LP.fadeIn(c, { from: 'down', dist: 120, dur: .35 }))));
  const dl = LP.text('number of copies of the gcd in <n>n \u2212 1</n> = <d>$d_\\lambda$</d>', { x: 1100, y: 930, size: 38 });
  s.play(LP.fadeOut(seg, segL, { dur: .3 }), LP.fadeIn(dl, { from: 'up' }));

  // B1.4 — 561
  s.say('Take five hundred sixty-one, three times eleven times seventeen. {@b}In base ten its period is sixteen, so its index is thirty-five. {@l}But lambda is eighty, which divides five hundred sixty. {@s}So some base reaches period eighty, and the least index is seven.');
  s.play(LP.fadeOut(fl, barN, labN, barL, labL, copies, ticks, lcopies, dl, { dur: .5 }));
  const cd = L5.card({ x: 1110, y: 560, w: 1000, title: '561 = 3 \u00b7 11 \u00b7 17', tsize: 52, lh: 92, size: 44, lines: [
    'base <base>10</base>:   <L>L = 16</L>,   <d>d</d> = 560 / 16 = <d>35</d>',
    '<lam>\u03bb(561) = lcm(2, 10, 16) = 80</lam>',
    'gcd(560, <lam>80</lam>) = 80',
    '<d>$d_\\lambda$</d> = 560 / 80 = <d>7</d>'] });
  s.play(LP.create(cd.panel, { dur: .6 }), LP.write(cd.title, { dur: .7 }));
  s.at('b');
  s.play(LP.write(cd.lines[0], { dur: .9 }));
  s.at('l');
  s.play(LP.write(cd.lines[1], { dur: .9 }));
  s.play(LP.write(cd.lines[2], { dur: .7 }));
  s.at('s');
  s.play(LP.write(cd.lines[3], { dur: .7 }));
  const b35 = cd.lines[0].box(), b7 = cd.lines[3].box();
  const t35 = LP.text('<d>35</d>', { x: b35.r - 26, y: b35.cy, size: 44, weight: 600 });
  s.add(t35);
  s.play(LP.moveTo(t35, b7.r - 14, b7.cy, { dur: 1 }), LP.to(t35, { opacity: 0 }, { dur: 1, ease: 'in' }), LP.to(cd.lines[3], { scale: 1.25 }, { dur: .8 }).delay(.4));
  s.badge('COMPUTED', 'checks/c1, c7');

  // B1.5 — the rows G(d)
  s.say('Collect the odd composites with least index d into a row, G of d. {@e}Every odd composite lives in exactly one row, {@f}and Somer proved that each row is finite. {@r}The rows through sixty-four hold two hundred thirty-four numbers, none with more than four prime factors.');
  const red = LP.dot({ x: 1110, y: 560, r: 16, color: C.bad, halo: 1 });
  s.play(LP.to(cd.all, { scale: .7, opacity: 0 }, { dur: .6 }), LP.growIn(red).delay(.3), map.to({ x: 956, y: 540, scale: 1, labels: 1 }, { dur: 1.2 }));
  s.remove(...cd.all);
  const [cx7, cy7] = map.cellPt(7);
  s.play(LP.along(red, u => [U.lerp(1110, cx7, u), U.lerp(560, cy7, u) - 260 * Math.sin(Math.PI * u)], { dur: 1 }), map.to({ hi: 7, hiAmt: 1 }, { dur: .3 }).delay(.8));
  s.play(LP.fadeOut(red, { dur: .3 }), map.to({ hiAmt: 0 }, { dur: .5 }));
  const fG = LP.tex(String.raw`G(\cd{d}) = \{\, \cn{n} \text{ odd composite} : \cd{d_{\lambda}}(\cn{n}) = \cd{d} \,\}`, { x: 760, y: 82, size: 50 });
  s.at('e');
  s.play(LP.write(fG, { dur: 1.3 }));
  s.at('f');
  s.badge('PROVED', 'Somer; explicit bound in paper A');
  s.play(map.to({ bright: 1 }, { dur: 1.4, ease: 'thereBack' }));
  const big = LP.text('largest:  <n>1\u2009208\u2009361\u2009237\u2009478\u2009669 = 53 \u00b7 653 \u00b7 26\u2009479 \u00b7 1\u2009318\u2009579</n>   (row 49)', { x: 956, y: 965, size: 34 });
  s.at('r');
  s.play(LP.fadeIn(big, { from: 'down' }), map.to({ hi: 49, hiAmt: 1 }, { dur: .5 }));
  s.play(map.to({ hiAmt: .3 }, { dur: .6, ease: 'thereBack' }), map.to({ hiAmt: 1 }, { dur: .6 }).delay(.6));
  s.badge('COMPUTED', '3 programs');

  // B1.6 — the primality test
  s.say('That finiteness is a primality test. {@i}If n has a period with index at most sixty-four, and n is not one of those two hundred thirty-four numbers, then n is prime. {@d}Pushing the map to row one hundred twenty-eight doubles the reach of that test.');
  s.play(LP.fadeOut(fG, big, { dur: .4 }), map.to({ x: 530, y: 560, scale: .56, hiAmt: 0 }, { dur: 1.1 }));
  const GX = 1440;
  const nIn = LP.text('<n>n</n>', { x: GX, y: 210, size: 56, weight: 700 });
  const box1 = LP.rect({ x: GX, y: 380, w: 620, h: 130, r: 18, fill: '#16203a', stroke: C.d, width: 3 });
  const tb1 = LP.text('index \u2264', { x: GX - 122, y: 380, size: 40, anchor: 'r' }); const tb1b = LP.text('in some base?', { x: GX + 2, y: 380, size: 40, anchor: 'l' });
  const n64 = LP.text('<d>64</d>', { x: GX - 62, y: 380, size: 44, weight: 700 });
  const box2 = LP.rect({ x: GX, y: 590, w: 620, h: 110, r: 18, fill: '#16203a', stroke: C.bad, width: 3 });
  const tb2 = LP.text('one of the <bad>234</bad>?', { x: GX, y: 590, size: 40 });
  const prime = LP.text('PRIME', { x: GX, y: 790, size: 56, weight: 700, color: C.L });
  const a0 = LP.arrow([GX, 245], [GX, 310], { color: C.text });
  const a1 = LP.arrow([GX, 448], [GX, 532], { color: C.text });
  const a2 = LP.arrow([GX, 648], [GX, 748], { color: C.L });
  const yes1 = LP.text('yes', { x: GX + 44, y: 490, size: 32, color: C.dim });
  const no2 = LP.text('no', { x: GX + 40, y: 698, size: 32, color: C.L });
  s.play(LP.fadeIn(nIn, { from: 'up' }), LP.create(a0));
  s.at('i');
  s.play(LP.create(box1, { dur: .6 }), LP.fadeIn(tb1, tb1b, n64), LP.create(a1).delay(.4), LP.fadeIn(yes1).delay(.5));
  s.play(LP.create(box2, { dur: .6 }), LP.fadeIn(tb2), LP.create(a2).delay(.5), LP.fadeIn(no2).delay(.6));
  s.play(LP.fadeIn(prime, { scale: .5 }), LP.along(nIn, u => [GX, 210 + 580 * u], { dur: 1.6, ease: 'inOut' }), LP.to(nIn, { opacity: 0 }, { dur: .4 }).delay(1.3));
  s.badge('PROVED', 'computer-assisted');
  s.at('d');
  s.play(LP.to(n64, { scale: 0 }, { dur: .25, ease: 'in' }));
  s.play(LP.retext(n64, '<d>128</d>', { dur: .1 }), LP.to(n64, { scale: 1, x: GX - 60 }, { dur: .3, ease: 'outBack' }).delay(.05), map.to({ bright: 1.2 }, { dur: 1.2 }));
  s.play(LP.indicate(n64, { color: C.d, scale: 1.3 }));

  s.activity({
    id: 'find-address', title: 'Find the address',
    prompt: 'Pick an odd composite <n>n</n> (or type your own below 10\u00b9\u00b2). The panel computes its least index <d>d\u03bb(n)</d> and compares it with the base-10 index. Which preset already has base-10 index equal to its least index?',
    controls: [
      { type: 'buttons', id: 'pick', label: 'preset', options: ['9', '91', '561', '651', '5041', 'my n'], value: '561' },
      { type: 'number', id: 'n', label: 'my <n>n</n>', min: 9, max: 999999999999, value: 1105 },
    ],
    demo: (d, v) => {
      const n = v.pick === 'my n' ? Math.floor(v.n) : Number(v.pick);
      const m = L5.map({ x: 480, y: 540, scale: .56, labels: 1 });
      d.add(m);
      const out = []; let dl = 0;
      if (n % 2 === 0 || n < 9) out.push('<bad>choose an odd number \u2265 9</bad>');
      else if (NT.isPrime(n)) out.push(`<n>${U.fmt(n)}</n> is prime: it has no row (index 1 is possible).`);
      else {
        const A = NT.anatomy(n); dl = A.dLambda;
        const lamParts = NT.lambdaSteps(n).map(q => q.value).join(', ');
        const L = NT.gcd(n, 10) === 1 ? NT.order(10, n) : null;
        out.push(`<n>${U.fmt(n)} = ${A.factorString}</n>`);
        out.push(`<lam>\u03bb = lcm(${lamParts}) = ${U.fmt(A.lambda)}</lam>`);
        out.push(`gcd(n \u2212 1, \u03bb) = ${U.fmt(A.Lstar)}`);
        out.push(`least index  <d>d\u03bb = ${U.fmt(dl)}</d>`);
        if (L === null) out.push('<dim>base 10: n shares a factor with 10</dim>');
        else out.push(`base <base>10</base>: period <L>${U.fmt(L)}</L>, ` + ((n - 1) % L === 0 ? `index <d>${U.fmt((n - 1) / L)}</d>` : '<dim>L does not divide n \u2212 1</dim>'));
        if (dl <= 128) { m.set({ pick: dl, pickAmt: 1, clear: dl > 64 ? dl : 0 }); if (dl > 64) out.push('<d>row ' + dl + ': today\u2019s territory</d>'); }
        else out.push('<dim>row ' + dl + ' lies beyond the map (d > 128)</dim>');
      }
      out.forEach((t, i) => d.add(LP.text(t, { x: 990, y: 230 + i * 104, size: 56, anchor: 'l', maxWidth: 900 })));
    },
    choices: ['9', '91', '561'], answer: 1,
    feedback: ['9 has base-10 period 1 (index 8), but its least index is 4.', 'Yes: 91 has base-10 period 6, index 15 \u2014 and d\u03bb(91) = 15.', '561 improves from base-10 index 35 to least index 7.'],
    reveal: 'Presets 651 (row 65) and 5041 = 71\u00b2 (row 72) land in the fog: today\u2019s territory. (Explorer: explorer/index.html#live&n=651)',
    demoHeight: 520, hold: 2,
  });
});
