/* Chapter 2 — An address for every odd number: d_lambda(n), genuine and inherited lines, the partition. */
LP.chapter('02_address', { title: 'An address for every odd number', kicker: 'Chapter 2' }, s => {
  const { C, util: U, g } = LP; const L3 = LP.L3, D = L3.D, G = L3.G;
  s.card({ hold: .4 });
  s.title('An address for every odd number');

  // ---------------------------------------------------------------- 2.1
  s.say('Here is the first surprise. {@e}Every odd composite number is a pseudoprime in some number system. {@n}Take nine. In base ten it fails nothing: {@t}ten is one more than nine, so one ninth is zero point one one one, period one.');
  const big = LP.text('Every odd composite is a pseudoprime in some base.', { x: 960, y: 250, size: 52, weight: 700, color: C.text });
  s.play(LP.write(big, { dur: 1.4 }));
  s.at('n');
  const nine = LP.tex(String.raw`\cbad{9}`, { x: 330, y: 560, size: 220 });
  s.play(LP.growIn(nine, { dur: .7 }), big.to({ opacity: .55 }, { dur: .5 }));
  s.at('t');
  const div9 = LP.division({ n: 9, num: 1, steps: 9, x: 1150, y: 450, size: 64, cell: 74 });
  s.play(LP.fadeIn(div9, { dur: .3 }), div9.to({ k: 9 }, { dur: 2.4, ease: 'linear' }));
  s.play(div9.to({ cycle: 1 }, { dur: .8 }));
  const r9 = LP.tex(String.raw`\cb{10} \equiv 1 \pmod{\cbad 9}, \qquad \cL{L} = 1 \mid 8, \qquad \cd{d} = 8`, { x: 1150, y: 680, size: 56 });
  const tag9 = L3.chip('<bad>base 10: index 8</bad>', { x: 1150, y: 810, size: 38 });
  s.play(LP.write(r9, { dur: 1.2 }));
  s.play(LP.fadeIn(tag9, { from: 'up' }));

  // ---------------------------------------------------------------- 2.1b
  s.say('In fact every odd composite passes the Fermat test in at least one base. {@b}Take the base n minus one, which is minus one modulo n. {@two}Its period is two, and two always divides n minus one.');
  s.clear({ dur: .5, keep: s.titleMob });
  const g1 = LP.tex(String.raw`\cb{b} = \cbad{n} - 1 \equiv -1 \pmod{\cbad{n}}`, { x: 960, y: 260, size: 70 });
  const g2 = LP.tex(String.raw`(-1)^2 = 1 \quad\Longrightarrow\quad \cL{L} = 2 \;\mid\; \cbad{n} - 1`, { x: 960, y: 400, size: 70 });
  const fl = LP.text('every odd composite <bad>n</bad> passes the Fermat test in at least one base', { x: 960, y: 165, size: 40, color: C.dim });
  s.play(LP.fadeIn(fl, { from: 'up' }));
  s.at('b'); s.play(LP.write(g1, { dur: 1.1 }));
  s.at('two'); s.play(LP.write(g2, { dur: 1.1 }));
  s.badge('PROVED', 'n > 3 odd');
  const ex = [[9, 8], [15, 14], [91, 90]].map(([n, b], i) => {
    const t = LP.tex(String.raw`\cbad{${n}},\ \text{base } \cb{${b}}:\ \ \cL{L} = ${U.order(b, n)} \mid ${n - 1}`, { x: 360 + i * 600, y: 620, size: 48 });
    const c = LP.text('<bad>pseudoprime in this base</bad>', { x: 360 + i * 600, y: 700, size: 32 });
    return [t, c];
  });
  s.play(LP.stagger(.5, ex.map(([t, c]) => LP.par(LP.fadeIn(t, { scale: 1.3, dur: .45 }), LP.fadeIn(c, { from: 'up' }).delay(.2)))));
  s.play(LP.stagger(.2, ex.map(([t]) => LP.indicate(t, { color: C.bad, scale: 1.08 }))));

  // ---------------------------------------------------------------- 2.2
  s.say('Is there a base that does better for nine? {@e}Try base eight: eight is minus one, modulo nine, so its period is two, and two divides eight. Index four. {@q}Can any base give a period longer than two that still divides eight?');
  s.clear({ dur: .5, keep: s.titleMob });
  const ck = LP.clock({ n: 9, R: 230, x: 560, y: 545, labels: 'in', size: 38 });
  s.play(LP.create(ck, { dur: 1.2 }));
  const nonU = [0, 3, 6], units = [1, 2, 4, 5, 7, 8];
  s.play(LP.to(nonU.map(r => ck.dot(r)), { opacity: .25 }, { dur: .5 }));
  s.at('e');
  const w8 = ck.walk([1, 8, 1], { per: .6, color: C.L });
  s.play(w8);
  const ordLab = {}; for (const r of units) { const [x, y] = ck.pt(r, 230 + 72); ordLab[r] = LP.text(`<L>ord ${U.order(r, 9)}</L>`, { x, y, size: 32 }); }
  const panel = LP.tex(String.raw`\cbad{n} - 1 = 8`, { x: 1340, y: 270, size: 68 });
  s.play(LP.fadeIn(ordLab[8], { from: 'up' }), LP.write(panel));
  s.at('q');
  s.play(LP.stagger(.35, [1, 2, 4, 5, 7].map(r => LP.par(LP.indicate(ck.dot(r), { color: C.L, scale: 1.5, dur: .6 }), LP.fadeIn(ordLab[r], { dur: .4 })))));
  const bad = [2, 4, 5, 7];
  const note = LP.text('<dim>grey: order does not divide 8</dim>', { x: 1340, y: 380, size: 36 });
  s.play(ck.mark([1, 8], C.L), LP.to(bad.map(r => ck.dot(r)), { opacity: .35 }, { dur: .6 }), LP.to(bad.map(r => ordLab[r]), { opacity: .4 }, { dur: .6 }), LP.fadeIn(note));

  // ---------------------------------------------------------------- 2.3
  s.say('No. The orders modulo nine are one, two, three and six, and only one and two divide eight. {@lam}The longest admissible period is the greatest common divisor of n minus one and {@c}Carmichael\u2019s lambda of n, the largest order there is.');
  const l9 = LP.tex(String.raw`\lam(\cbad 9) = \clam{6}`, { x: 1340, y: 530, size: 68 });
  const l9n = LP.text('every order divides <lam>\u03bb(n)</lam>,\nand <lam>\u03bb(n)</lam> itself occurs', { x: 1340, y: 640, size: 34, color: C.dim, align: 'center' });
  s.play(LP.stagger(.15, units.map(r => LP.indicate(ordLab[r], { color: C.L, scale: 1.2, dur: .5 }))));
  s.at('lam');
  const Lmax = LP.tex(String.raw`\cL{L_{\max}} = \gcd(\cbad{n}-1,\ \lam(\cbad{n})) = \gcd(8, \clam 6) = \cL{2}`, { x: 1340, y: 820, size: 50 });
  s.play(LP.write(Lmax, { dur: 1.4 }));
  s.at('c');
  s.play(LP.write(l9, { dur: .8 }), LP.fadeIn(l9n, { from: 'up' }));
  s.badge('PROVED', 'paper A, Lemma 2.1');

  // ---------------------------------------------------------------- 2.4
  s.say('Dividing n minus one by that longest period gives the least index n can have, in any base. {@w}We write it d lambda of n. {@f}For nine it is four. Every odd composite gets one such number. {@a}It is its address.');
  s.clear({ dur: .5, keep: s.titleMob });
  const def = LP.tex(String.raw`\cd{d_\lambda(\cn{n})} = \dfrac{\cn{n}-1}{\gcd(\cn{n}-1,\ \lam(\cn{n}))}`, { x: 960, y: 300, size: 80 });
  const defBox = LP.surround(def, { pad: 26, color: C.d });
  s.play(LP.write(def, { dur: 2.2 }), LP.create(defBox).delay(1.6));
  s.at('w'); s.play(LP.indicate(def, { color: C.d, scale: 1.06 }));
  const axis = L3.axis({ prism: .6 });
  const n94 = LP.text('<bad>9</bad>  \u2192  <d>4</d>', { x: 1560, y: 470, size: 52 });
  s.at('f');
  s.play(LP.create(axis, { dur: .9 }), LP.fadeIn(n94, { from: 'left' }));
  const pin9 = L3.pin(axis, 4, '9');
  s.play(L3.drop(pin9));
  s.at('a');
  s.play(LP.indicate(n94, { color: C.d }));

  // ---------------------------------------------------------------- 2.5
  s.say('Ninety-one: {@l}lambda is twelve, the greatest common divisor of ninety and twelve is six, so d lambda is fifteen. {@c}Five hundred sixty-one, the first Carmichael number: lambda is eighty, which divides five hundred sixty, {@s}so d lambda is only seven.');
  s.play(def.to({ y: 190, scale: .62 }, { dur: .7 }), LP.fadeOut(n94, { dur: .4 }));
  const w91 = LP.tex(String.raw`\cbad{91} = 7\cdot 13:\quad \lam = \clam{12},\quad \gcd(90, \clam{12}) = \cL{6},\quad \cd{d_\lambda} = \cd{15}`, { x: 960, y: 330, size: 50 });
  const w561 = LP.tex(String.raw`\cbad{561} = 3\cdot 11\cdot 17:\quad \lam = \clam{80} \mid 560,\quad \cd{d_\lambda} = \cd{7}`, { x: 960, y: 440, size: 50 });
  s.at('l'); s.play(LP.write(w91, { dur: 2.2 }));
  const pin91 = L3.pin(axis, 15, '91'); s.play(L3.drop(pin91));
  s.at('c'); s.play(LP.write(w561, { dur: 2 }));
  s.at('s');
  const pin561 = L3.pin(axis, 7, '561', { level: 1 }); s.play(L3.drop(pin561));
  s.badge('COMPUTED', 'NT.anatomy');

  // ---------------------------------------------------------------- 2.5b  (one composite finds its best liar)
  const N = 1045; const lamN = NT.lambda(N), Ls = NT.gcd(N - 1, lamN), dl = (N - 1) / Ls; // 180, 36, 29
  const scan = []; for (let b = 2; b <= 23; b++) { if (U.gcd(b, N) !== 1) { scan.push({ b, kind: 'gcd' }); continue; } const L = U.order(b, N); scan.push({ b, L, kind: (N - 1) % L === 0 ? 'liar' : 'caught', d: (N - 1) % L === 0 ? (N - 1) / L : null }); }
  const kOf = b => scan.findIndex(q => q.b === b) + 1;
  s.say('Watch one composite find its address. {@n}Take ten forty-five, five times eleven times nineteen, and try base after base. {@m}Most bases catch it at once. {@b12}Base twelve lets it pass, at index eighty-seven. {@b21}Base twenty-one does better: fifty-eight. {@b23}Base twenty-three has the longest admissible period, thirty-six, {@land}and ten forty-five lands on line twenty-nine.');
  s.play(LP.fadeOut(w91, w561, def, defBox, { dur: .5 }));
  const hN = LP.tex(String.raw`\cbad{1045} = 5\cdot 11\cdot 19, \qquad \lam(\cbad{1045}) = \clam{180}`, { x: 960, y: 190, size: 54 });
  s.at('n'); s.play(LP.write(hN, { dur: 1.2 }));
  const dial = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, n = scan.length, cw = 70, x0 = -(n - 1) * cw / 2;
    for (let i = 0; i < n; i++) { const q = scan[i], x = x0 + i * cw, u = U.clamp(p.k - i); const appear = U.clamp(p._draw * 1.5 - i / n * .5); if (appear <= 0) continue;
      let fill = C.panel2, st = U.rgba(C.text, .25), tc = C.text;
      if (u > 0) { if (q.kind === 'gcd') { fill = U.mix(C.panel2, '#0b101c', u); tc = C.dim; } else if (q.kind === 'caught') { fill = U.mix(C.panel2, U.mix(C.bad, C.panel2, .55), u); st = U.rgba(C.bad, .7 * u); } else { fill = U.mix(C.panel2, U.mix(C.d, C.panel2, .35), u); st = C.d; tc = C.bg0; } }
      ctx.globalAlpha = A * appear; g.panel(ctx, x - 30, -30, 60, 60, { r: 10, fill, stroke: st, width: 2 }); g.text(ctx, String(q.b), x, 1, { size: 30, weight: 700, color: u > .5 && q.kind === 'liar' ? C.bg0 : tc });
      if (u > .5) { ctx.globalAlpha = A * appear * U.clamp(u * 2 - 1); const t = q.kind === 'gcd' ? '<dim>gcd</dim>' : q.kind === 'caught' ? '<bad>\u2717</bad>' : `<d>${q.d}</d>`; g.text(ctx, t, x, 58, { size: 30, weight: 700 }); } }
    ctx.globalAlpha = A; g.text(ctx, 'base', x0 - 50, 1, { size: 32, color: C.base, anchor: 'r' });
    // the readout for the current base
    const i = Math.min(n - 1, Math.max(0, Math.ceil(p.k) - 1)); if (p.k > .2) { const q = scan[i]; const t = q.kind === 'gcd' ? `<base>b = ${q.b}</base> shares a factor with 1045` : q.kind === 'caught' ? `<base>b = ${q.b}</base>:  <L>L = ${q.L}</L>  does not divide 1044  <bad>\u2192 caught</bad>` : `<base>b = ${q.b}</base>:  <L>L = ${q.L}</L>  divides 1044  <d>\u2192 index ${q.d}</d>`; g.text(ctx, t, 0, 140, { size: 40 }); }
  }, { x: 960, y: 300, w: 1640, h: 140, k: 0 });
  s.play(LP.create(dial, { dur: 1 }));
  s.at('m');
  s.play(dial.to({ k: kOf(11) }, { until: 'b12', ease: 'linear' }));
  s.play(dial.to({ k: kOf(12) }, { dur: .5 }));
  const off87 = LP.text('<bad>87 \u25b6</bad>', { x: 1830, y: 700, size: 36, weight: 700 });
  s.play(LP.fadeIn(off87, { from: 'left' }));
  s.play(dial.to({ k: kOf(20) }, { until: 'b21', ease: 'linear' }));
  const pinN = L3.pin(axis, 58, '1045', { level: 2, color: C.bad });
  s.play(dial.to({ k: kOf(21) }, { dur: .5 }), L3.drop(pinN), LP.fadeOut(off87, { dur: .5 }));
  s.play(dial.to({ k: kOf(22) }, { until: 'b23', ease: 'linear' }));
  s.play(dial.to({ k: kOf(23) }, { dur: .5 }));
  s.at('land');
  s.play(pinN.to({ d: dl }, { dur: 1.4, ease: 'inOut' }));
  const fin = LP.tex(String.raw`\cL{\operatorname{ord}_{1045}(\cb{23})} = \cL{36} = \gcd(1044, \clam{180}), \qquad \cd{d_\lambda(1045)} = \cd{29}`, { x: 960, y: 515, size: 46 });
  s.play(LP.write(fin, { dur: 1.2 }), LP.indicate(pinN, { color: C.d, scale: 1.2 }));

  // ---------------------------------------------------------------- A1
  s.activity({
    id: 'find-address', title: 'Find the address',
    prompt: 'Type an odd number (up to $10^{12}$) or pick one. The panel shows where it lives. <b>Can you find an odd composite with address less than 4?</b>',
    controls: [
      { type: 'buttons', id: 'pick', label: 'try', options: [25, 45, 341, 1105, 1729, 9999, 'my n'], value: 341 },
      { type: 'number', id: 'n', label: 'my <n>n</n>', min: 3, max: 1e12, value: 91 },
    ],
    demo: (d, v) => {
      let n = v.pick === 'my n' ? Math.round(v.n) : v.pick; if (n % 2 === 0) n += 1;
      const A = NT.anatomy(n); const ax = L3.axis({ prism: 0 }); d.add(ax);
      if (A.prime) { const bar = L3.bars(ax, [1], { H: 260, max: 1, glow: 1 }); d.play(LP.create(bar, { dur: .8 })); d.add(LP.text(`<n>${n}</n> is prime:  <d>$d_\\lambda$ = 1</d>`, { x: 960, y: 230, size: 56 })); return; }
      const dl = A.dLambda, lst = NT.divisors(A.Lstar).map(r => dl * r);
      if (dl <= 64) { const p = L3.pin(ax, dl, String(n)); d.play(L3.drop(p)); lst.filter(x => x > dl && x <= 64).forEach((x, i) => { const q = L3.pin(ax, x, '', { hollow: 1, level: 0 }); d.play(L3.drop(q, { dur: .5 })); }); }
      else d.add(LP.text(`<bad>${n}</bad>  lives at <d>${L3.fmt(dl)}</d>, far beyond 64  \u25b6`, { x: 1300, y: 715, size: 46 }));
      d.add(LP.text(`<bad>${L3.fmt(n)}</bad> = ${A.factorString}`, { x: 960, y: 170, size: 64 }));
      d.add(LP.text(`<lam>\u03bb = ${L3.fmt(A.lambda)}</lam>    <phi>\u03c6 = ${L3.fmt(A.phi)}</phi>    gcd(n \u2212 1, \u03bb) = <L>${L3.fmt(A.Lstar)}</L>    <d>$d_\\lambda$ = ${L3.fmt(dl)}</d>`, { x: 960, y: 300, size: 52 }));
      d.add(LP.text(`all its indices: <d>${lst.slice(0, 10).map(L3.fmt).join(', ')}${lst.length > 10 ? ', \u2026' : ''}</d>`, { x: 960, y: 420, size: 48 }));
    },
    readout: v => { let n = v.pick === 'my n' ? Math.round(v.n) : v.pick; if (n % 2 === 0) return `<dim>${n} is even: the next odd number, ${n + 1}, is shown.</dim>`; const A = NT.anatomy(n); return A.prime ? `<n>${n}</n> is prime: its only address is <d>1</d>.` : `best liar base <base>${NT.bestLiar(n).b}</base> has period <L>${L3.fmt(A.Lstar)}</L> \u2192 address <d>${L3.fmt(A.dLambda)}</d>` + (A.carmichael ? '  <dim>(a Carmichael number)</dim>' : ''); },
    check: (() => { let tries = 0, msg = ''; return { label: 'an odd composite with address below 4', answer: x => { tries++; x = Math.round(x); if (!(x >= 9) || x % 2 === 0 || NT.isPrime(x)) msg = 'Type an odd composite number.'; else { const dl = NT.dLambda(x); msg = `address $d_\\lambda$(${x}) = ${L3.fmt(dl)}: not below 4.`; } if (tries >= 3) msg += '  No one can: rows 1, 2 and 3 are empty. We prove it in chapter 4.'; return false; }, get wrong() { return msg; }, right: '' }; })(),
    reveal: 'No odd composite has address 1, 2 or 3: the least is <bad>9</bad> with address <d>4</d>. (Explorer: <m>explorer/index.html#live</m>)',
    hold: 2, demoHeight: 360, demoSize: [1920, 840],
  });

  // ---------------------------------------------------------------- 2.6
  s.play(LP.fadeOut(dial, hN, fin, { dur: .5 }));
  s.say('A composite can sit on more than one line. {@n}In base ten, nine has index eight, not four. {@m}The indices of n in all bases are exactly the multiples of d lambda that divide n minus one. {@g}The least one is its genuine line; the others are inherited.');
  const arc = (a, b, lev = 0) => LP.custom((ctx, p) => { const xa = axis.Xat(a) - 960, xb = axis.Xat(b) - 960, y = 52 + lev * 92 + 34 + 11; ctx.globalAlpha *= .8; g.curve(ctx, [xa, y + 14], [(xa + xb) / 2, y + 90 + (xb - xa) * .15], [xb, y + 14], p._draw, { color: C.bad, width: 3, dash: [8, 7], head: 14 }); }, { x: 960, y: G.y, w: 100, h: 100 });
  s.at('n');
  const h9 = L3.pin(axis, 8, '9*', { hollow: 1 });
  s.play(LP.create(arc(4, 8), { dur: .8 }), L3.drop(h9).delay(.5));
  s.at('m');
  const thm = LP.tex(String.raw`\{\text{indices of } \cn{n}\} = \{\, \cd{d_\lambda(n)}\cdot r \;:\; r \mid \gcd(\cn{n}-1, \lam(\cn{n})) \,\}`, { x: 960, y: 260, size: 60 });
  s.play(LP.write(thm, { dur: 1.6 }));
  s.badge('PROVED', 'paper A, Theorem A');
  const inh561 = [14, 28, 35, 56].map(x => L3.pin(axis, x, x === 35 ? '561*' : '', { hollow: 1, level: 1 }));
  const inhN = L3.pin(axis, 58, '', { hollow: 1, level: 2 });
  s.at('g');
  s.play(LP.stagger(.25, inh561.map(p => L3.drop(p, { dur: .6 }))), L3.drop(inhN, { dur: .6 }).delay(1));
  const cap = LP.text('<bad>\u25cf</bad> solid = genuine     <bad>\u25cb</bad> hollow = inherited', { x: 960, y: 400, size: 36, color: C.dim });
  s.play(LP.fadeIn(cap, { from: 'up' }));

  // ---------------------------------------------------------------- 2.7
  s.say('So the genuine lines split the odd composites into separate rows, written {s:G of d|gee of dee}, and each composite sits in exactly one. {@b}Base ten put five hundred sixty-one at thirty-five, an inherited line; {@g}its genuine line, seven, needs another base, like five.');
  const part = LP.tex(String.raw`\{\text{odd composites}\} = \bigsqcup_{\cd{d} \ge 4} G(\cd{d})`, { x: 960, y: 260, size: 66 });
  s.play(LP.fadeOut(thm, cap, { dur: .4 }), LP.write(part, { dur: 1.3 }).delay(.3));
  s.badge('PROVED', 'paper A, Theorem A');
  const sn1 = LP.text(`<bad>561</bad> in base <base>10</base>:  <L>L = ${U.order(10, 561)}</L>,  <d>d = ${560 / U.order(10, 561)}</d>  <dim>(inherited)</dim>`, { x: 560, y: 420, size: 36 });
  const sn2 = LP.text(`<bad>561</bad> in base <base>5</base>:  <L>L = ${U.order(5, 561)}</L>,  <d>d = ${560 / U.order(5, 561)}</d>  <dim>(genuine)</dim>`, { x: 1360, y: 420, size: 36 });
  s.at('b'); s.play(LP.fadeIn(sn1, { from: 'up' }), LP.indicate(inh561[2], { color: C.bad, scale: 1.3 }));
  s.at('g'); s.play(LP.fadeIn(sn2, { from: 'up' }), LP.indicate(pin561, { color: C.d, scale: 1.3 }));

  // ---------------------------------------------------------------- 2.8
  s.say('For primes the same formula gives d lambda equal to one, because lambda of p is p minus one. {@c}And for a composite, lambda is less than n minus one, so the address is more than one. {@l}That is Lambert\u2019s criterion in its cleanest form.');
  const pr = LP.tex(String.raw`\cn{p}\ \text{prime}:\quad \lam(\cn{p}) = \cn{p}-1 \;\Longrightarrow\; \cd{d_\lambda} = 1`, { x: 960, y: 250, size: 60 });
  s.play(LP.fadeOut(part, sn1, sn2, { dur: .4 }), LP.write(pr, { dur: 1.3 }).delay(.3));
  const ybar = L3.bars(axis, [1], { H: 150, max: 1, glow: 1 });
  s.play(LP.create(ybar, { dur: .8 }));
  s.at('c');
  const crit = LP.tex(String.raw`\cn{n}\ \text{is prime} \iff \cd{d_\lambda(\cn{n})} = 1`, { x: 1100, y: 400, size: 66 });
  s.play(LP.write(crit, { dur: 1.1 }));
  s.at('l');
  s.play(LP.create(LP.surround(crit, { pad: 20, color: C.n })), LP.indicate(ybar, { color: C.n, scale: 1.05, glow: 30 }));
  s.badge('PROVED', 'paper A, \u00a72');

  // ---------------------------------------------------------------- 2.9  (P1)
  s.say('Pause and predict. Look at the odd composites below ten million: {@c}more than four million of them. {@q}How many do you think have an address of sixty-four or less? A million? A thousand?');
  s.clear({ dur: .5, keep: s.titleMob });
  const cnt = LP.counter({ x: 960, y: 470, value: 0, size: 130, color: C.bad, fmt: v => L3.fmt(Math.round(v)) });
  const cl = LP.text('odd composites below <b>10\u2077</b>', { x: 960, y: 330, size: 48, color: C.text });
  s.play(LP.fadeIn(cl, { from: 'up' }));
  s.at('c'); s.play(LP.fadeIn(cnt), LP.count(cnt, 4335421, { dur: 2.2 }));
  s.at('q');
  const chips = ['about a million', 'about a thousand', 'fewer than 200'].map((t, i) => L3.chip(t, { x: 480 + i * 480, y: 700, size: 40 }));
  s.play(LP.stagger(.25, chips.map(c => LP.fadeIn(c, { from: 'up' }))));
  s.at('end'); s.play(LP.fadeOut(chips, cnt, cl, { dur: .3 }));
  s.predict({ question: 'Of the 4 335 421 odd composites below 10\u2077, how many have an address $d_\\lambda$ of 64 or less?', choices: ['about a million', 'about a thousand', 'fewer than 200'], answer: 2,
    feedback: ['Far fewer.', 'Still far fewer.', 'Yes: just 187.'], think: 3 });

  // ---------------------------------------------------------------- 2.10
  s.say('Only one hundred eighty-seven. {@h}Half of all odd composites land at an address of about a million or beyond. {@e}The low addresses are almost empty, and the next three chapters explain why.');
  s.clear({ dur: .4, keep: s.titleMob });
  const H = D.hist; const mx0 = Math.max(...H.counts); const lx = v => 160 + v / 7 * 1600; // log10 d -> stage x
  const logAx = LP.custom((ctx, p) => {
    const u = p._draw, A = ctx.globalAlpha, ox = 960;
    g.line(ctx, 130 - ox, 0, 130 - ox + (1650) * u, 0, { color: C.text, width: 4 });
    for (let e = 0; e <= 7; e++) { const x = lx(e) - ox; ctx.globalAlpha = A * U.clamp(u * 2 - e / 7); g.line(ctx, x, -12, x, 12, { color: C.d, width: 3 }); g.text(ctx, e === 0 ? '1' : e === 1 ? '10' : '10' + U.sup(e), x, -36, { size: 32, color: C.d, weight: 600 }); }
    ctx.globalAlpha = A; g.text(ctx, 'index <d>$d_\\lambda$</d>, log scale', 130 - ox, 64, { size: 32, anchor: 'l', color: C.d });
    if (p.pr > 0) { ctx.globalAlpha = A * p.pr; const x = lx(0) - ox; const h = 664578 / mx0 * 280 * p.pr; ctx.fillStyle = U.rgba(C.n, .25); g.rrect(ctx, x - 16, -h - 4, 32, h + 4, 6); ctx.fill(); ctx.fillStyle = C.n; g.rrect(ctx, x - 10, -h, 20, h, 4); ctx.fill(); g.text(ctx, '<n>all 664 578 primes below 10\u2077 sit at <b>1</b></n>', x + 34, -h + 10, { size: 36, anchor: 'l' }); }
    // shaded band d <= 64
    if (p.band > 0) { ctx.globalAlpha = A * p.band; ctx.fillStyle = U.rgba(C.d, .16); ctx.fillRect(lx(0) - ox, 6, lx(Math.log10(64)) - lx(0), 300); g.line(ctx, lx(Math.log10(64)) - ox, -20, lx(Math.log10(64)) - ox, 306, { color: C.d, width: 2, dash: [8, 6] }); g.text(ctx, '<d>d \u2264 64</d>', (lx(0) + lx(Math.log10(64))) / 2 - ox, 330, { size: 32 }); }
    // histogram below the axis
    const mx = Math.max(...H.counts); ctx.globalAlpha = A;
    for (let i = 0; i < H.counts.length; i++) { const v = H.counts[i]; if (!v) continue; const k = U.clamp(p.k * H.counts.length - i); if (k <= 0) continue; const x0 = lx(H.edges[i]) - ox + 2, x1 = lx(H.edges[i + 1]) - ox - 2, h = Math.max(1.5, v / mx * 280) * LP.ease.smooth(k); ctx.fillStyle = C.bad; g.rrect(ctx, x0, 8, x1 - x0, h, 3); ctx.fill(); }
    if (p.sliver > 0) { ctx.globalAlpha = A * p.sliver; const x = (lx(0) + lx(Math.log10(64))) / 2 - ox; g.text(ctx, '<bad><b>187</b></bad>', x, 160, { size: 56 }); g.arrow(ctx, x + 40, 130, lx(1.7) - ox, 14, { color: C.bad, width: 3, head: 14 }); }
    if (p.med > 0) { ctx.globalAlpha = A * p.med; const x = lx(Math.log10(1037261)) - ox; g.line(ctx, x, -120, x, 300, { color: C.text, width: 2, dash: [6, 6] }); g.text(ctx, 'median \u2248 <b>1 037 261</b>', x - 20, -130, { size: 36, anchor: 'r' }); }
    ctx.globalAlpha = A;
  }, { x: 960, y: 520, w: 1700, h: 700, k: 0, band: 0, sliver: 0, med: 0, pr: 0 });
  s.play(LP.create(logAx, { dur: .6 }), logAx.to({ k: 1 }, { dur: 1.8 }).delay(.3));
  s.at('h'); s.play(logAx.to({ med: 1 }, { dur: .8 }));
  s.at('e'); s.play(logAx.to({ band: 1 }, { dur: .8 }));
  s.play(logAx.to({ pr: 1 }, { dur: 1.2 }));
  s.play(logAx.to({ sliver: 1 }, { dur: .6 }));
  s.badge('COMPUTED', 'all odd composites below 10\u2077');
});
