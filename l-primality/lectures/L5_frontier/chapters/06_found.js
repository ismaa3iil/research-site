/* Chapter 6 — What was found (B6.1 - B6.15, activity A8) */
LP.chapter('06_found', { title: 'What was found', subtitle: '504 members, 46 complete rows, 18 open classes', kicker: 'Chapter 6' }, s => {
  const { C, util: U } = LP; const L5 = LP.L5; const J = L5.J, D = L5.D;
  s.card({ hold: .6 });
  const F = x => U.fmt(typeof x === 'string' ? BigInt(x) : x);

  // B6.1 — the fog lifts
  const map = L5.map({ x: 760, y: 560, scale: .8 });
  L5.drift(s, map);
  s.say('Now the map. {@r}The rows sixty-five to one hundred twenty-eight contain exactly five hundred four members with at most five prime factors: {@b}fourteen prime powers, eighty-four with two primes, three hundred four with three, sixty-seven with four, and thirty-five with five.');
  s.play(LP.fadeIn(map, { dur: .6 }));
  s.at('r');
  s.play(map.to({ lift: 1 }, { dur: 4, ease: 'linear' }));
  const seg = [[1, 14, C.dim, 'prime powers'], [2, 84, C.base, 'two primes'], [3, 304, C.n, 'three'], [4, 67, C.d, 'four'], [5, 35, C.bad, 'five']];
  let yy = 860; const H = 640 / 504;
  const segs = seg.map(([sN, v, c, l]) => { const h = v * H; const y = yy - h / 2; yy -= h; return { r: LP.rect({ x: 1560, y, w: 90, h: h - 2, r: 4, fill: c, stroke: null }), t: LP.text(`${v}  <dim>${l}</dim>`, { x: 1625, y: sN === 1 ? y + 14 : sN === 5 ? y - 6 : y, size: 30, anchor: 'l', color: c }) }; });
  const tot = LP.text('<n>504</n>', { x: 1560, y: 180, size: 48, weight: 700 });
  s.at('b');
  s.play(LP.stagger(.55, ...segs.map(g => LP.par(LP.growIn(g.r), LP.fadeIn(g.t, { from: 'left' })))), LP.fadeIn(tot).delay(2.6));
  s.badge('COMPUTED', '3 programs for s \u2264 4, 2 for s = 5');

  // B6.2 — the 256 classes with six or seven primes
  s.say('Of the two hundred fifty-six classes with six or seven primes, two hundred thirty-eight are empty: {@s}two hundred twenty-eight by search, five by search under a congruence, and five by congruences alone. {@o}Eighteen remain open, all with seven primes, j sixty-four, and K one.');
  s.play(LP.to(map, { opacity: .12 }, { dur: .5 }), LP.fadeOut(...segs.flatMap(g => [g.r, g.t]), tot, { dur: .4 }));
  const kind = i => i < 228 ? 0 : i < 233 ? 1 : i < 238 ? 2 : 3;
  const KC = [U.rgba(C.L, .55), '#3fb6a8', C.L, '#16203a'];
  const waf = LP.grid({ rows: 16, cols: 16, cell: 40, gap: 5, x: 640, y: 570, k: 0, labelSize: 28, fill: (i, j, k) => { const n = i * 16 + j; const t = kind(n); if (k < [1, 2, 3, 4][t] - .5) return '#1e2b47'; return KC[t]; }, label: (i, j, k) => { const n = i * 16 + j, t = kind(n); return k >= [1, 2, 3, 4][t] - .5 ? ['', 'm', 'P', '?'][t] : ''; } });
  const oRing = LP.custom((ctx, p) => { for (let n = 238; n < 256; n++) { const i = Math.floor(n / 16), j = n % 16; const x = -360 + j * 45 + 20, y = -360 + i * 45 + 20 - 2.5; ctx.globalAlpha = p._draw; LP.g.rrect(ctx, x - 20, y - 20 + 2.5, 40, 40, 4); ctx.strokeStyle = C.d; ctx.lineWidth = 3; ctx.stroke(); } }, { x: 640, y: 570, w: 715, h: 715 });
  const lg = [['228  by search', KC[0]], ['5  by search under a congruence', KC[1]], ['5  by congruences alone (PROVED)', KC[2]], ['18  open', C.d]].map(([t, c], i) => [LP.rect({ x: 1110, y: 360 + i * 110, w: 44, h: 44, r: 6, fill: i === 3 ? null : c, stroke: i === 3 ? C.d : null, width: 3 }), LP.text(t, { x: 1160, y: 360 + i * 110, size: 38, anchor: 'l' })]);
  s.play(LP.create(waf, { dur: .8 }));
  s.at('s');
  s.play(waf.to({ k: 1 }, { dur: 1.2 }), LP.fadeIn(...lg[0]));
  s.play(waf.to({ k: 2 }, { dur: .6 }), LP.fadeIn(...lg[1]));
  s.play(waf.to({ k: 3 }, { dur: .6 }), LP.fadeIn(...lg[2]));
  s.badge('PROVED', '5 classes by congruence alone');
  s.at('o');
  s.play(waf.to({ k: 4 }, { dur: .6 }), LP.create(oRing, { dur: .6 }), LP.fadeIn(...lg[3]));
  const oc = LP.text('all open classes: (<d>d</d>, <phi>64</phi>, 1, <n>7</n>)', { x: 1380, y: 820, size: 40, weight: 600 });
  s.play(LP.fadeIn(oc, { from: 'down' }));
  s.badge('OPEN', '18 classes');

  // B6.3 — complete and open rows on the map
  s.say('So forty-six rows are complete. {@l}The other eighteen, sixty-five to seventy-three, seventy-five, seventy-six, eighty-one, eighty-two, eighty-four, ninety-seven, ninety-eight, one hundred and one hundred six, {@k}are known completely below ten to the twenty-eighth.');
  s.play(LP.fadeOut(waf, oRing, ...lg.flat(), oc, { dur: .4 }), LP.to(map, { opacity: 1, x: 956, y: 520, scale: 1 }, { dur: .8 }));
  s.play(map.to({ done: 46 }, { dur: 2.2, ease: 'linear' }));
  s.at('l');
  s.play(map.to({ open: 18 }, { dur: 8, ease: 'linear' }));
  const capt = LP.text('<good>46 complete</good>  \u00b7  <d>18 complete below 10\u00b2\u2078</d>', { x: 956, y: 975, size: 40, weight: 600 });
  s.play(LP.fadeIn(capt, { from: 'down' }));
  s.badge('COMPUTED', 'paper C, Cor. 1.3');

  // B6.4 — composites against primes
  s.say('Below ten to the twenty-eighth there are exactly seven hundred thirty-two odd composites with index at most one hundred twenty-eight. {@p}Compare the primes: an estimated ten to the twenty-sixth of them. {@m}And among primes below a million, ninety-nine percent have base ten index at most one hundred twenty-eight.');
  s.play(LP.fadeOut(map, capt, { dur: .5 }));
  s.title('Below 10\u00b2\u2078: index at most 128');
  const ax = LP.axes({ x: 700, y: 590, w: 700, h: 600, xr: [0, 3], yr: [1, 1e27], ylog: true, xstep: 10, xfmt: () => '', ylabel: 'count', size: 28, yfmt: v => { const e = Math.round(Math.log10(v)); return e % 3 ? '' : e === 0 ? '1' : '10' + U.sup(e); } });
  const bComp = L5.axBar(ax, 1, 732, { color: C.bad, width: .7 }), bPr = L5.axBar(ax, 2, 1.576e26, { color: C.n, width: .7 });
  const lC = LP.text('<bad>composites: 732</bad>', { x: ax.p(1, 1)[0], y: ax.p(1, 1)[1] + 40, size: 32 });
  const lP = LP.text('<n>primes: \u2248 1.6\u00b710\u00b2\u2076</n>', { x: ax.p(2, 1)[0] + 40, y: ax.p(2, 1)[1] + 84, size: 32 });
  const nC = LP.text('<bad>732</bad>', { x: ax.p(1, 732)[0], y: ax.p(1, 732)[1] - 30, size: 40, weight: 700 });
  s.play(LP.create(ax, { dur: .6 }), LP.create(bComp, { dur: .8 }).delay(.3), LP.fadeIn(lC, nC).delay(.6));
  s.badge('COMPUTED', '234 + 498 = 732');
  s.at('p');
  s.play(LP.create(bPr, { dur: 1.6 }), LP.fadeIn(lP).delay(.8));
  s.badge('HEURISTIC', 'li(10\u00b2\u2078) estimate');
  const pie = LP.circle({ x: 1500, y: 560, r: 170, fill: C.L, stroke: C.L, width: 3, sweep: 2 * Math.PI * .9922 });
  const pieR = LP.circle({ x: 1500, y: 560, r: 170, stroke: C.dim, width: 2 });
  const pT = LP.text('<good>99.2 %</good>', { x: 1500, y: 560, size: 52, weight: 700 });
  const pL = LP.text('primes < 10\u2076 with base-10 index \u2264 128', { x: 1500, y: 790, size: 32, maxWidth: 760 });
  s.at('m');
  s.play(LP.create(pieR, { dur: .4 }), LP.create(pie, { dur: 1.4 }), LP.fadeIn(pT).delay(1), LP.fadeIn(pL));
  s.badge('COMPUTED', 'checks/c6');

  // B6.5 — the smallest five-prime member
  s.say('Meet the smallest five-prime member: fifty-two million, eighteen thousand, three hundred forty-one; {@f}three times twenty-three times thirty-one times eighty-three times two hundred ninety-three. {@l}Lambda is the least common multiple of two, twenty-two, thirty, eighty-two and two hundred ninety-two: one million, nine hundred seventy-five thousand, three hundred eighty.');
  s.clear({ dur: .5 });
  const thumb = L5.map({ x: 178, y: 106, scale: .2, labels: 0, lift: 1, done: 46, open: 18, fog: 1 });
  thumb.bind({ drift: t => t * .35 });
  const card1 = LP.rect({ x: 1060, y: 580, w: 1440, h: 760, r: 22, fill: '#16203a', stroke: C.dim, width: 2 });
  const ttl = LP.text('<n>52\u2009018\u2009341 = 3 \u00b7 23 \u00b7 31 \u00b7 83 \u00b7 293</n>', { x: 1060, y: 270, size: 52, weight: 700 });
  const P5 = [3, 23, 31, 83, 293];
  const pc = P5.map((p, i) => LP.text(`<n>${p}</n>`, { x: 620 + i * 220, y: 380, size: 48, weight: 600 }));
  const pm = P5.map((p, i) => LP.text(`<lam>${p - 1}</lam>`, { x: 620 + i * 220, y: 460, size: 44 }));
  const pmL = LP.text('<dim>p \u2212 1</dim>', { x: 500, y: 460, size: 32, anchor: 'r' });
  s.play(LP.fadeIn(thumb), LP.create(card1, { dur: .5 }), LP.write(ttl, { dur: 1 }), thumb.to({ hi: 79, hiAmt: 1 }, { dur: .6 }));
  s.at('f');
  s.play(LP.stagger(1.25, ...pc.map(t => LP.par(LP.fadeIn(t, { from: 'up' }), LP.indicate(t, { color: C.n, scale: 1.3 }).delay(.3)))));
  s.at('l');
  s.play(LP.fadeIn(pmL), LP.stagger(.9, ...pm.map(t => LP.par(LP.fadeIn(t, { from: 'up' }), LP.indicate(t, { color: C.lam, scale: 1.3 }).delay(.3)))));
  const lcm = LP.text('<lam>\u03bb = lcm(2, 22, 30, 82, 292) = 1\u2009975\u2009380</lam>', { x: 1060, y: 560, size: 46, weight: 600 });
  s.play(...pm.map(t => LP.to(t, { x: 1060, y: 560, opacity: 0 }, { dur: .8 })), LP.fadeOut(pmL, { dur: .5 }), LP.fadeIn(lcm).delay(.5));
  s.play(LP.indicate(lcm, { color: C.lam, scale: 1.05 }));

  // B6.6 — kappa, the index and j
  s.say('Its greatest common divisor with n minus one is exactly a third of lambda: {@g}six hundred fifty-eight thousand, four hundred sixty. {@k}So kappa is three, the best possible period is a third of lambda, and the index is seventy-nine. {@j}Phi over lambda is sixteen, so j is forty-eight.');
  const L6 = ['gcd(52\u2009018\u2009340, <lam>1\u2009975\u2009380</lam>) = <L>658\u2009460</L> = <lam>\u03bb</lam>/3', '\u03ba = 3,    <d>$d_\\lambda$ = 52\u2009018\u2009340 / 658\u2009460 = 79</d>', '<phi>H = \u03c6/\u03bb = 16,    j = 3 \u00b7 16 = 48</phi>'].map((t, i) => LP.text(t, { x: 1060, y: 650 + i * 80, size: 42 }));
  s.play(LP.indicate(ttl, { color: C.n, scale: 1.04, dur: 1.2 }), thumb.to({ hiAmt: .3 }, { dur: 1.2, ease: 'thereBack' }));
  s.at('g');
  s.play(LP.write(L6[0], { dur: .9 }));
  s.at('k');
  s.play(LP.write(L6[1], { dur: .9 }));
  s.at('j');
  s.play(LP.write(L6[2], { dur: .9 }));
  const tg = L5.tag(['79', '48', '1', '5'], { x: 2200, y: 900, k: 4, w: 560, h: 80, size: 40, labels: 0 });
  s.add(tg);
  s.play(LP.moveTo(tg, 1060, 900, { dur: .9, ease: 'out' }));

  // B6.7 — a Carmichael portrait
  s.say('A second portrait, ten digits long: three times seventeen times twenty-nine times three hundred seventeen times four thousand six hundred forty-three. {@k}Every p minus one divides n minus one, so this is a Carmichael number, {@l}and lambda fits into n minus one exactly one hundred six times.');
  s.play(LP.fadeOut(ttl, pc, pmL, lcm, L6, tg, { dur: .5 }), thumb.to({ hiAmt: 0 }, { dur: .4 }));
  const ttl2 = LP.text('<n>2\u2009176\u2009838\u2009049 = 3 \u00b7 17 \u00b7 29 \u00b7 317 \u00b7 4643</n>', { x: 1060, y: 270, size: 52, weight: 700 });
  const Q5 = [3, 17, 29, 317, 4643];
  const qm = Q5.map((p, i) => LP.text(`<lam>${p - 1}</lam>`, { x: 620 + i * 220, y: 390, size: 46 }));
  const nm1 = LP.text('<n>n \u2212 1 = 2\u2009176\u2009838\u2009048</n>', { x: 1060, y: 600, size: 48, weight: 600 });
  const ar = qm.map(t => LP.arrow([t.props.x, 425], [1060 + (t.props.x - 1060) * .3, 560], { color: C.L, width: 3 }));
  const tk = qm.map(t => LP.text('<good>\u2713</good>', { x: t.props.x, y: 335, size: 40 }));
  s.play(LP.write(ttl2, { dur: 1 }), thumb.to({ hi: 106, hiAmt: 1 }, { dur: .6 }));
  s.play(LP.stagger(.12, ...qm.map(t => LP.fadeIn(t, { from: 'up' }))), LP.fadeIn(nm1).delay(.5));
  s.at('k');
  s.play(LP.stagger(.2, ...ar.map((a, i) => LP.par(LP.create(a, { dur: .4 }), LP.fadeIn(tk[i]).delay(.3)))));
  const kor = LP.text('Korselt: every <n>p</n> \u2212 1 divides <n>n</n> \u2212 1  \u21d2  Carmichael', { x: 1060, y: 690, size: 38, color: C.L });
  s.play(LP.fadeIn(kor));
  const l106 = LP.text('<lam>\u03bb = 20\u2009536\u2009208</lam>,   <d>(n \u2212 1)/\u03bb = 106</d>,   \u03ba = 1', { x: 1060, y: 780, size: 44, weight: 600 });
  s.at('l');
  s.play(LP.write(l106, { dur: 1 }), LP.indicate(thumb, { color: C.d, scale: 1.04 }));
  s.badge('COMPUTED', 'checks/c1');

  // B6.8 — phi = 64 lambda
  s.say('It lives in row one hundred six, one of the open rows. {@p}And its phi is exactly sixty-four times its lambda. {@r}Remember that pattern: it is precisely what a missing member would have to look like.');
  const p64 = LP.text('<phi>\u03c6 = 1\u2009314\u2009317\u2009312 = </phi><phi>64</phi><phi> \u00b7 \u03bb</phi>', { x: 1060, y: 880, size: 48, weight: 700 });
  s.play(LP.indicate(l106, { color: C.d, scale: 1.04 }));
  s.at('p');
  s.play(LP.write(p64, { dur: 1 }));
  const b64 = p64.box();
  const s64 = LP.text('<phi>64</phi>', { x: b64.r - 105, y: 880, size: 48, weight: 700 });
  const sr = LP.surround(s64, { color: C.phi, pad: 8, follow: true });
  s.add(s64);
  s.play(LP.create(sr, { dur: .5 }));
  s.at('r');
  s.play(LP.moveTo(s64, 1830, 200, { dur: 1.2 }), LP.to(s64, { scale: 1.3 }, { dur: 1.2 }));

  // B6.9 — the 35 five-prime members
  s.say('Thirty-five members have five prime factors, spread over twenty-one rows, {@c}and twenty of them are Carmichael numbers. {@s}Only seven lie below ten to the twelfth, within reach of a sieve. {@b}The largest has thirty-eight digits, in row eighty-one, and its largest prime has sixteen digits.');
  s.play(LP.fadeOut(card1, ttl2, qm, nm1, ar, tk, kor, l106, p64, sr, thumb, { dur: .5 }), LP.to(s64, { opacity: .8 }, { dur: .5 }));
  s.title('The 35 members with five prime factors');
  const five = L5.members().filter(m => m[0] >= 65 && m[3] === 5);
  const isC = m => m[4] === 1 && !m[2].includes('^');
  const sax = LP.axes({ x: 960, y: 590, w: 1380, h: 600, xr: [64, 129], yr: [6, 40], xstep: 16, ystep: 4, xlabel: 'row d', ylabel: 'digits of n (log\u2081\u2080)', size: 28 });
  const fill = LP.custom((ctx, p) => { five.forEach((m, i) => { const u = U.stag(p._draw, i, five.length, 6); if (u <= 0) return; const [x, y] = sax.p(m[0], NT.log10(m[1])); const r = 10 * LP.ease.outBack(u); if (p.cm && isC(m)) LP.g.dot(ctx, x - p.x, y - p.y, r, C.bad); else { ctx.beginPath(); ctx.arc(x - p.x, y - p.y, r, 0, 2 * Math.PI); ctx.strokeStyle = C.bad; ctx.lineWidth = 3; ctx.stroke(); } }); }, { x: 960, y: 590, w: 1380, h: 600, cm: 0 });
  s.play(LP.create(sax, { dur: .7 }), LP.create(fill, { dur: 1.6 }).delay(.3));
  const nCar = five.filter(isC).length;
  const leg = LP.text(`<bad>\u25cf</bad> Carmichael (${nCar})   <bad>\u25cb</bad> others (${five.length - nCar})`, { x: 1250, y: 1010, size: 32 });
  s.at('c');
  s.play(fill.to({ cm: 1 }, { dur: .1 }), LP.fadeIn(leg));
  const hl = y => { const [x0, yy] = sax.p(64, y), [x1] = sax.p(129, y); return LP.line([x0, yy], [x1, yy], { color: C.dim, width: 3, dash: [12, 8] }); };
  const l12 = hl(12), l28 = hl(28);
  const t12 = LP.text('sieves: 10\u00b9\u00b2  (7 below)', { x: sax.p(128, 12)[0], y: sax.p(128, 12)[1] + 28, size: 30, color: C.dim, anchor: 'r' });
  const t28 = LP.text('10\u00b2\u2078  (6 above)', { x: sax.p(128, 28)[0], y: sax.p(128, 28)[1] - 28, size: 30, color: C.dim, anchor: 'r' });
  s.at('s');
  s.play(LP.create(l12), LP.fadeIn(t12), LP.create(l28).delay(.4), LP.fadeIn(t28).delay(.4));
  const top = five.reduce((a, b) => (BigInt(b[1]) > BigInt(a[1]) ? b : a));
  const [tx, ty] = sax.p(top[0], NT.log10(top[1]));
  const tl1 = LP.text('<n>37\u2009094\u2009342\u2009714\u2009724\u2009944\u2009092\u2009286\u2009024\u2009327\u2009043\u2009308\u2009521</n>', { x: tx + 30, y: ty - 4, size: 28, anchor: 'l' });
  const tl2 = LP.text('<n>= 83 \u00b7 3323 \u00b7 5\u2009522\u2009351 \u00b7 4\u2009937\u2009165\u2009743 \u00b7 4\u2009932\u2009845\u2009719\u2009603\u2009433</n>', { x: tx + 30, y: ty + 36, size: 28, anchor: 'l' });
  s.at('b');
  s.play(LP.fadeIn(tl1, tl2, { from: 'left', lag: .3 }));
  s.badge('COMPUTED', 'checks/c1');

  // B6.10 — the fullest and the thinnest row
  s.say('The fullest row is one hundred one, with twenty-nine members, completely determined. {@t}The thinnest known row is seventy-two: its only known member is seventy-one squared.');
  s.clear({ dur: .5, keep: [s64] });
  const map2 = L5.map({ x: 956, y: 540, lift: 1, done: 46, open: 18 });
  map2.bind({ drift: t => t * .35 });
  s.play(LP.fadeIn(map2, { dur: .5 }));
  s.zoomTo(map2.cellBox(101), { pad: 2.6, dur: 1.2 });
  const c101 = LP.text('<good>row 101: 29 members, complete</good>', { x: map2.cellPt(101)[0], y: map2.cellPt(101)[1] + 56, size: 9, bg: '#0d1321', pad: 3 });
  s.play(LP.fadeIn(c101), map2.to({ hi: 101, hiAmt: 1, hiColor: C.L }, { dur: .5 }));
  s.at('t');
  s.play(LP.fadeOut(c101, { dur: .3 }));
  s.zoomTo(map2.cellBox(72), { pad: 2.6, dur: 1.2 });
  const c72 = LP.text('<d>row 72: 5041 = 71\u00b2</d>', { x: map2.cellPt(72)[0], y: map2.cellPt(72)[1] + 56, size: 9, bg: '#0d1321', pad: 3 });
  s.play(LP.fadeIn(c72), map2.to({ hi: 72, hiAmt: 1, hiColor: C.d }, { dur: .5 }));
  s.badge('COMPUTED', 'checks/c1');

  // B6.11 — WANTED
  s.say('So what would a missing number look like? {@s}Seven primes force j to be sixty-four, and two to the sixth divides H, which divides sixty-four. {@h}So H is sixty-four and kappa is one: {@c}a Carmichael number, above ten to the twenty-eighth, with phi equal to sixty-four times lambda.');
  s.play(LP.fadeOut(c72, map2, { dur: .5 }));
  s.resetCamera({ dur: .6 });
  const frame = LP.rect({ x: 960, y: 560, w: 1560, h: 820, r: 10, fill: null, stroke: C.text, width: 3 });
  const wt = LP.text('<d>WANTED \u2014 or proved absent</d>', { x: 960, y: 200, size: 44, weight: 700 });
  const sil = U.range(7).map(i => LP.dot({ x: 330 + (i % 2) * 70, y: 300 + i * 80, r: 22, color: U.rgba(C.n, .6), halo: .5 }));
  s.play(LP.create(frame, { dur: .8 }), LP.fadeIn(wt, { from: 'up' }), LP.growIn(sil, { lag: .08 }));
  const dv = LP.tex(String.raw`\cn{s} = 7 \Rightarrow \cj{j} = 64, \qquad 2^6 \mid H \mid 64 \Rightarrow H = \pt{h}{64},\ \kappa = 1`, { x: 1060, y: 320, size: 52 });
  s.at('s');
  s.play(LP.write(dv, { dur: 1.6 }));
  const hb = dv.part('h').box();
  s.at('h');
  s.play(LP.moveTo(s64, hb.cx, hb.cy, { dur: 1 }), LP.to(s64, { scale: .95, opacity: 1 }, { dur: 1 }), LP.to(dv.part('h'), { opacity: 0 }, { dur: .3 }).delay(.7));
  const want = ['<bad>Carmichael number</bad>', '<n>n > 10\u00b2\u2078</n>', '<phi>\u03c6 = 64 \u00b7 \u03bb</phi>', '<lam>\u03bb</lam> = (<n>n</n> \u2212 1)/<d>d</d>'].map((t, i) => LP.text(`\u2022  ${t}`, { x: 560, y: 430 + i * 62, size: 40, anchor: 'l' }));
  s.at('c');
  s.play(LP.stagger(.4, ...want.map(t => LP.fadeIn(t, { from: 'left' }))));
  s.badge('PROVED', 'given the computations; paper C, Thm 1.5');

  // B6.12 — more clauses
  s.say('More: its index is one of the eighteen open rows. {@o}The odd parts of the p minus ones are pairwise coprime. {@f}At most one prime is one modulo four, exactly one if d is even. {@t}And if three divides d, exactly one prime is one modulo three.');
  const more = [`<d>d</d> \u2208 {${L5.openList}}`, 'odd parts of <n>p\u1d62</n> \u2212 1 pairwise coprime;  <n>p\u1d62</n> \u2224 <n>p\u2096</n> \u2212 1', 'at most one <n>p\u1d62</n> \u2261 1 (mod 4); exactly one if <d>d</d> even', '3 | <d>d</d>  \u21d2  exactly one <n>p\u1d62</n> \u2261 1 (mod 3)'].map((t, i) => LP.text(`\u2022  ${t}`, { x: 560, y: 700 + i * 58, size: 36, anchor: 'l' }));
  const icons = [LP.clock({ n: 4, R: 25, x: 1640, y: 816, labels: false, dotR: 7 }), LP.clock({ n: 3, R: 25, x: 1640, y: 876, labels: false, dotR: 7 })];
  s.play(LP.fadeIn(more[0], { from: 'left' }));
  s.at('o');
  s.play(LP.fadeIn(more[1], { from: 'left' }));
  s.at('f');
  s.play(LP.fadeIn(more[2], { from: 'left' }), LP.create(icons[0], { dur: .5 }));
  s.at('t');
  s.play(LP.fadeIn(more[3], { from: 'left' }), LP.create(icons[1], { dur: .5 }));
  s.badge('PROVED', 'given the computations');

  // B6.13 — the Carmichael tabulations
  s.say('Because every missing number would be a Carmichael number, there is an independent check. {@p}Pinch tabulated all Carmichael numbers below ten to the twenty-first, {@s}and Shallue and Webster went on to ten to the twenty-second and ten to the twenty-fourth: more than three hundred million numbers.');
  s.clear({ dur: .5 });
  s.title('Published tables of Carmichael numbers');
  const books = [['Pinch', '< 10\u00b2\u00b9', '20\u2009138\u2009200'], ['Shallue & Webster', '< 10\u00b2\u00b2', '49\u2009679\u2009870'], ['Shallue & Webster', '< 10\u00b2\u2074', '308\u2009279\u2009939']].map(([a, b, c], i) => { const x = 420 + i * 380; return [LP.rect({ x, y: 560, w: 330, h: 500, r: 12, fill: ['#2a3a5c', '#3b3150', '#3b3150'][i], stroke: C.dim, width: 2 }), LP.text(a, { x, y: 400, size: 32, weight: 600 }), LP.text(b, { x, y: 520, size: 40 }), LP.text(`<n>${c}</n>`, { x, y: 640, size: 40, weight: 700 })]; });
  const yr = e => 880 - (e - 20) / 8 * 640;
  const ruler = LP.line([1640, yr(20)], [1640, yr(28)], { color: C.dim, width: 4 });
  const rt = [20, 21, 22, 24, 28].map(e => LP.text(`10${U.sup(e)}`, { x: 1600, y: yr(e), size: 30, color: e === 28 ? C.n : C.dim, anchor: 'r' }));
  const shelf = LP.rect({ x: 1660, y: (yr(20) + yr(24)) / 2, w: 26, h: yr(20) - yr(24), r: 6, fill: U.rgba(C.phi, .6), stroke: null });
  const ours = LP.text('<n>our bound</n>', { x: 1680, y: yr(28), size: 30, anchor: 'l' });
  s.play(LP.create(ruler), LP.fadeIn(...rt, { lag: .05 }));
  s.at('p');
  s.play(LP.fadeIn(...books[0], { from: 'down' }), LP.growIn(shelf));
  s.at('s');
  s.play(LP.fadeIn(...books[1], { from: 'down' }), LP.fadeIn(...books[2], { from: 'down' }).delay(.5), LP.fadeIn(ours).delay(1));
  s.badge('LITERATURE', 'Pinch 2007; Shallue\u2013Webster');

  // B6.14 — matching Pinch's list
  s.say("Our rows contain thirty-four Carmichael numbers, {@p}including all twenty-five from Pinch's list with index sixty-five to ninety-nine, {@n}and nine more with index one hundred or above. {@c}A comparison with the big tables has not been made yet; it would test all our programs at once.");
  s.play(LP.fadeOut(...books.flat(), ruler, ...rt, shelf, ours, s.titleMob, { dur: .5 }));
  s.title('34 Carmichael numbers in rows 65\u2013128');
  const colA = U.range(25).map(i => LP.dot({ x: 520, y: 220 + i * 26, r: 9, color: C.bad }));
  const colB = U.range(25).map(i => LP.dot({ x: 1020, y: 220 + i * 26, r: 9, color: C.bad }));
  const hA = LP.text("Pinch's list, index 65\u201399: 25", { x: 520, y: 170, size: 32 }), hB = LP.text('our rows, index 65\u201399: 25', { x: 1020, y: 170, size: 32 });
  s.play(LP.growIn(colA, { lag: .02 }), LP.fadeIn(hA));
  s.at('p');
  const links = colA.map((a, i) => LP.line([530, a.props.y], [1010, colB[i].props.y], { color: C.L, width: 2 }));
  s.play(LP.growIn(colB, { lag: .02 }), LP.fadeIn(hB), LP.stagger(.03, ...links.map(l => LP.create(l, { dur: .3 }))).delay(.4));
  s.badge('COMPUTED', 'match with Pinch\u2019s list');
  const extra = [101, 101, 101, 102, 106, 106, 115, 115, 122].map((d, i) => LP.dot({ x: 1300 + (i % 3) * 150, y: 300 + Math.floor(i / 3) * 110, r: 12, color: C.bad, label: String(d), labelSize: 32, labelDir: 'right' }));
  const hx = LP.text('index \u2265 100: 9 more', { x: 1450, y: 210, size: 32 });
  s.at('n');
  s.play(LP.growIn(extra, { lag: .1 }), LP.fadeIn(hx));
  const da = LP.arrow([1450, 840], [1100, 760], { color: C.dim, width: 3, dash: [10, 8] });
  const dt = LP.text('comparison with the tables up to 10\u00b2\u2074: not yet made', { x: 1350, y: 900, size: 34, color: C.d });
  s.at('c');
  s.play(LP.create(da), LP.fadeIn(dt, { from: 'down' }));
  s.badge('OPEN', 'comparison with the tabulations');

  // B6.15 — the payoff
  s.say('And the payoff. {@i}If some base has a period dividing n minus one, with index at most one hundred twenty-eight, {@b}n is below ten to the twenty-eighth, and n is not in the table, then n is prime. {@c}In the complete rows, no size bound is needed.');
  s.clear({ dur: .5 });
  const th2 = L5.map({ x: 520, y: 560, scale: .52, lift: 1, done: 46, open: 18, labels: 0 });
  th2.bind({ drift: t => t * .35 });
  s.play(LP.fadeIn(th2));
  const GX = 1400;
  const bx = (y, txt, col, h = 110) => [LP.rect({ x: GX, y, w: 820, h, r: 18, fill: '#16203a', stroke: col, width: 3 }), LP.text(txt, { x: GX, y, size: 36 })];
  const G1 = bx(300, 'period <L>L</L> | <n>n</n> \u2212 1 with index <d>\u2264 128</d> in base <base>b</base>?', C.d);
  const G2 = bx(500, '<n>n</n> < 10\u00b2\u2078,  or  <d>d</d> a complete row?', C.L);
  const G3 = bx(700, 'in the table?', C.bad);
  const pr = LP.text('PRIME', { x: GX, y: 880, size: 60, weight: 700, color: C.L });
  const as = [[360, 440], [560, 640], [760, 840]].map(([a, b], i) => LP.arrow([GX, a], [GX, b], { color: i === 2 ? C.L : C.text }));
  const noT = LP.text('<good>no</good>', { x: GX + 40, y: 800, size: 32 });
  s.at('i');
  s.play(LP.fadeIn(...G1), LP.create(as[0]).delay(.4));
  s.at('b');
  s.play(LP.fadeIn(...G2), LP.create(as[1]).delay(.3), LP.fadeIn(...G3).delay(.5), LP.create(as[2]).delay(.8), LP.fadeIn(noT).delay(.9));
  s.play(LP.fadeIn(pr, { scale: .5 }));
  s.badge('PROVED', 'computer-assisted; paper C, Cor. 1.4');
  s.at('c');
  s.play(LP.indicate(G2[1], { color: C.L, scale: 1.05 }), th2.to({ bright: 1 }, { dur: 1, ease: 'thereBack' }));

  s.activity({
    id: 'frontier', title: 'Explore the frontier',
    prompt: 'Left: pick a row <d>d</d> to see what is known there. Right: test a number <n>n</n> with a base <base>b</base> \u2014 the widget computes the period, the index, and what the criterion concludes. Try <n>n = 4752717761</n> with <base>b</base> = 10, then 2, then 3.',
    controls: [{ type: 'slider', id: 'd', label: 'row <d>d</d>', min: 65, max: 128, value: 76 }, { type: 'number', id: 'n', label: '<n>n</n> (odd, < 9\u00b710\u00b9\u2075)', min: 3, max: 9e15, value: 4752717761 }, { type: 'stepper', id: 'b', label: 'base <base>b</base>', min: 2, max: 20, value: 10 }],
    demo: (dd, v) => {
      const m = L5.map({ x: 440, y: 250, scale: .44, lift: 1, done: 46, open: 18, labels: 0, hi: v.d, hiAmt: 1 }); dd.add(m);
      const mem = L5.members().filter(r => r[0] === v.d); const op = L5.isOpen(v.d);
      dd.add(LP.text(`row <d>${v.d}</d>: ${op ? `g(${v.d}) \u2265 ${mem.length}  (open class (${v.d}, 64, 1, 7))` : `g(${v.d}) = ${mem.length}, complete`}`, { x: 60, y: 510, size: 46, anchor: 'l', color: op ? C.d : C.L, maxWidth: 860 }));
      mem.slice(0, 4).forEach((r, i) => dd.add(LP.text(`${r[1].length > 22 ? r[1].slice(0, 20) + '\u2026' : r[1]} = ${r[2].replace(/\*/g, '\u00b7')}`, { x: 60, y: 600 + i * 66, size: 40, anchor: 'l', maxWidth: 860 })));
      if (mem.length > 4) dd.add(LP.text(`\u2026 ${mem.length - 4} more`, { x: 60, y: 600 + 4 * 66, size: 40, anchor: 'l', color: C.dim }));
      if (op) dd.add(LP.text(`missing members: Carmichael, 7 primes, > 10\u00b2\u2078${v.d % 2 === 0 ? '; exactly one p \u2261 1 mod 4' : ''}${v.d % 3 === 0 ? '; exactly one p \u2261 1 mod 3' : ''}`, { x: 60, y: 990, size: 36, anchor: 'l', color: C.d, maxWidth: 880 }));
      const n = Math.floor(v.n), b = v.b, out = [];
      if (n % 2 === 0 || n < 3) out.push('<bad>choose an odd n \u2265 3</bad>');
      else if (NT.gcd(b, n) !== 1) out.push(`<bad>gcd(${b}, n) > 1: n is composite</bad>`);
      else { const L = NT.order(b, n); out.push(`period of <base>${b}</base> mod n:  <L>L = ${U.fmt(L)}</L>`);
        if ((n - 1) % L !== 0) out.push('<bad>L does not divide n \u2212 1: n is composite (Fermat)</bad>');
        else { const d = (n - 1) / L; out.push(`index  <d>d = ${U.fmt(d)}</d>`);
          if (d > 128) out.push('<dim>d > 128: the criterion says nothing</dim>');
          else { const row = L5.rowOf(n); if (row) out.push(`<bad>in the table: row ${row} \u2014 composite</bad>`); else out.push('<good>not in the table, n < 10\u00b2\u2078: n is PRIME</good>'); } } }
      out.forEach((t, i) => dd.add(LP.text(t, { x: 980, y: 200 + i * 110, size: 50, anchor: 'l', maxWidth: 900 })));
    },
    readout: v => 'a period proves primality only when its index is small and the table is complete there',
    hold: 2,
  });
});
