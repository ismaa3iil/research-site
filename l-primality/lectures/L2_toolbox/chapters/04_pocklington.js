/* Chapter 4 - Pocklington: a net of residue classes (beats 4.1 - 4.11, activity "Pocklington net") */
LP.chapter('04_pocklington', { title: 'A net of residue classes', subtitle: 'Pocklington, the leak, Proth, and the cube root', kicker: 'Chapter 4' }, s => {
  const { C, util: U, g } = LP; const L2 = LP.L2; const TAU = Math.PI * 2;
  s.card({ hold: .3 });

  /* 4.1 a part is enough */
  s.title('Pocklington\u2019s theorem');
  s.say('Lucas needs the complete factorization of n minus one. {@part}Often we know only a part of it. {@pock}Pocklington\u2019s theorem says: a part is enough, {@sqrt}if it is larger than the square root of n.');
  const bar = LP.rect({ x: 960, y: 300, w: 1300, h: 90, r: 14, fill: U.rgba(C.n, .18), stroke: C.n, width: 3 });
  const barL = LP.tex(String.raw`\cn{n}-1`, { x: 960, y: 300, size: 60 });
  s.play(LP.create(bar, { dur: .8 }), LP.write(barL));
  const Fb = LP.rect({ x: 310 + 380, y: 300, w: 760, h: 90, r: 14, fill: U.rgba(C.L, .35), stroke: C.L, width: 3 });
  const Rb = LP.rect({ x: 1070 + 270, y: 300, w: 540, h: 90, r: 14, fill: U.rgba(C.dim, .25), stroke: C.dim, width: 3, dash: [10, 8] });
  const FL = LP.tex(String.raw`\cL{F}\ \text{(factored)}`, { x: 690, y: 300, size: 52 });
  const RL = LP.tex(String.raw`\cdim{R}\ \text{(unknown)}`, { x: 1340, y: 300, size: 52 });
  s.play(LP.fadeOut(bar, barL, { dur: .4 }), LP.fadeIn(Fb, Rb, { dur: .6 }), LP.write(FL, RL), { at: 'part' });
  const st1 = LP.tex(String.raw`\cn{n}-1=\cL{F}\cdot R,\qquad \cL{F}\ \ge\ \sqrt{\cn{n}},`, { x: 960, y: 520, size: 60 });
  const st2 = LP.tex(String.raw`\text{for each prime } q\mid \cL{F}\text{ a base } \cb{b}:\quad \cb{b}^{\cn{n}-1}\equiv1,\quad \gcd\!\big(\cb{b}^{(\cn{n}-1)/q}-1,\ \cn{n}\big)=1`, { x: 960, y: 640, size: 54 });
  const st3 = LP.tex(String.raw`\Longrightarrow\quad \cn{n}\ \text{is prime}`, { x: 960, y: 770, size: 66 });
  s.play(LP.write(st1, { dur: 1.2 }), { at: 'pock', offset: -.2 });
  s.play(LP.write(st2, { dur: 1.8 }));
  s.play(LP.write(st3, { dur: .8 }), LP.indicate(Fb, { color: C.L, scale: 1.03 }), { at: 'sqrt', offset: -.3 });
  s.badge('PROVED', 'Pocklington; toolbox T18');

  /* 4.2 the heart: every prime factor is forced */
  s.say('This idea is the heart of the lecture. {@p}Let p be any prime factor of n. {@g}A gcd of one means b to the n minus one over q is not one modulo p. {@full}So the period modulo p contains the full power of q, {@div}and divides p minus one.');
  s.play(LP.fadeOut(Fb, Rb, FL, RL, st1, st2, st3, { dur: .5 }));
  s.title('Every prime factor is forced');
  const big = L2.ring({ n: 72, R: 230, r: 7, x: 420, y: 470, fill: () => U.rgba(C.n, .8) });
  const bigL = LP.text('<n>n</n>', { x: 420, y: 470, size: 80, weight: 700 });
  const small = L2.ring({ n: 18, R: 120, r: 12, x: 420, y: 470, k: 0, fill: (i, p) => i < p.k ? C.L : U.rgba(C.n, .35) });
  small.set({ x: 420, y: 470, opacity: 0 });
  const smallL = LP.text('<n>p ?</n>', { x: 420, y: 470, size: 56, weight: 700 });
  s.play(LP.create(big, { dur: 1 }), LP.fadeIn(bigL));
  s.play(LP.fadeOut(bigL, { dur: .3 }), big.to({ x: 330, y: 470, opacity: .5 }, { dur: .6 }), LP.to(small, { x: 720, y: 560, opacity: 1 }, { dur: .7 }), LP.fadeIn(smallL.set({ x: 720, y: 560 })));
  const chain = [
    String.raw`\gcd\!\big(\cb{b}^{(\cn{n}-1)/q}-1,\ \cn{n}\big)=1\ \Rightarrow\ \cb{b}^{(\cn{n}-1)/q}\not\equiv 1 \pmod{\cn{p}}`,
    String.raw`\cb{b}^{\cn{n}-1}\equiv 1 \pmod{\cn{p}}\ \Rightarrow\ \cL{\operatorname{ord}_{p}(b)}\mid \cn{n}-1,\ \ \text{but}\ \nmid \tfrac{\cn{n}-1}{q}`,
    String.raw`\Rightarrow\ q^{e}\mid \cL{\operatorname{ord}_{p}(b)}\mid \cn{p}-1\qquad (q^{e}\,\Vert\,\cn{n}-1)`,
    String.raw`\Rightarrow\ \cn{p}\equiv 1 \pmod{q^{e}}`];
  const cm = chain.map((c, i) => LP.tex(c, { x: 1340, y: 260 + i * 170, size: i === 3 ? 66 : 46 }));
  const ca = [0, 1, 2].map(i => LP.arrow([1340, 300 + i * 170], [1340, 390 + i * 170], { color: C.dim, width: 3 }));
  s.play(LP.write(cm[0], { dur: 1.4 }), { at: 'g', offset: -.4 });
  s.play(LP.create(ca[0], { dur: .3 }), LP.write(cm[1], { dur: 1.3 }));
  s.play(small.to({ k: 18 }, { dur: 1.4, ease: 'linear' }), LP.create(ca[1], { dur: .3 }), LP.write(cm[2], { dur: 1.2 }), { at: 'full', offset: -.3 });
  s.play(LP.create(ca[2], { dur: .3 }), LP.write(cm[3], { dur: 1 }), { at: 'div' });
  s.play(LP.create(LP.surround(cm[3], { color: C.L, pad: 16 }), { dur: .6 }));

  /* 4.3 1801 */
  s.clear();
  s.title('A net for 1801');
  s.say('So each successful test forces every prime factor into a residue class, {@net}and several tests force it into the intersection. {@watch}Watch this on eighteen hundred and one. {@fac}Eighteen hundred is two cubed, times three squared, times five squared. {@F}Take F equal to seventy-two.');
  const ps = NT.primesUpTo(42); if (ps.length !== 13) throw new Error('primes to 42');
  if (NT.factorString(1800, '*') !== '2^3*3^2*5^2') throw new Error('1800');
  const a1 = LP.tex(String.raw`\cn{1801}-1=1800=2^{3}\cdot 3^{2}\cdot 5^{2}`, { x: 960, y: 260, size: 70 });
  const a2 = LP.tex(String.raw`\cL{F}=2^{3}\cdot 3^{2}=72\ >\ \sqrt{1801}\approx 42.4`, { x: 960, y: 380, size: 70 });
  const v1 = LP.circle({ x: 830, y: 600, r: 230, fill: U.rgba(C.L, .12), stroke: C.L, width: 3 }), v2 = LP.circle({ x: 1090, y: 600, r: 230, fill: U.rgba(C.base, .12), stroke: C.base, width: 3 });
  const v1l = LP.text('$\\cL{p\\equiv 1 \\bmod q_1^{e_1}}$', { x: 728, y: 600, size: 33 }), v2l = LP.text('$\\cb{p\\equiv 1 \\bmod q_2^{e_2}}$', { x: 1192, y: 600, size: 33 });
  const v3l = LP.text('both', { x: 960, y: 600, size: 38, weight: 700 });
  s.play(LP.create(v1, { dur: .8 }), LP.fadeIn(v1l));
  s.play(LP.create(v2, { dur: .8 }), LP.fadeIn(v2l), { at: 'net', offset: -.3 });
  s.play(LP.fadeIn(v3l), LP.indicate(v3l, { color: C.n, scale: 1.3 }));
  s.play(LP.fadeOut(v1, v2, v1l, v2l, v3l, { dur: .5 }), { at: 'watch' });
  s.play(LP.write(a1, { dur: 1.3 }));
  s.play(LP.write(a2, { dur: 1.2 }), { at: 'F', offset: -.3 });
  const TX = i => 960 + (i - 6) * 128, TY = 640;
  const tiles = ps.map((p, i) => { const r = LP.rect({ x: TX(i), y: TY, w: 108, h: 108, r: 14, fill: U.rgba(C.n, .16), stroke: C.n, width: 3 }); const t = LP.text(`<n>${p}</n>`, { x: TX(i), y: TY, size: 44, weight: 700 }); return [r, t]; });
  const tl = LP.text('<dim>suspects for the smallest prime factor: the 13 primes below \u221a1801</dim>', { x: 960, y: 760, size: 34 });
  s.play(LP.fadeIn(tiles.flat(), { lag: .04, from: 'up' }), LP.fadeIn(tl));

  /* 4.4 the sieve */
  s.say('Base eleven. {@m1}Eleven to the nine hundred is minus one, so the gcd is one: {@mod8}every prime factor is one modulo eight. {@two}Only seventeen and forty-one survive. {@m2}Eleven to the six hundred gives gcd one again: {@mod9}every prime factor is one modulo nine.');
  if (NT.modpow(11, 900, 1801) !== 1800 || NT.modpow(11, 600, 1801) !== 1727 || NT.gcd(1726, 1801) !== 1) throw new Error('1801 base 11');
  s.play(LP.fadeOut(a1, a2, tl, { dur: .4 }), LP.shift(tiles.flat(), 0, 200, { dur: .7 }));
  const con = LP.console({ x: 960, y: 300, w: 1100, h: 330, title: 'Pocklington, n = 1801, base 11', size: 32 });
  s.play(LP.fadeIn(con, { from: 'up' }));
  s.play(con.cmd('11^1800 mod 1801'), con.print('1', { color: C.L }).delay(.2));
  s.play(con.cmd('11^900 mod 1801'), con.print('1800  (= -1),  gcd(1799, 1801) = 1', { color: C.L }).delay(.2), { at: 'm1', offset: -.3 });
  const drop = (i, extra = 0) => LP.par(LP.to(tiles[i], { stroke: C.bad, color: C.bad }, { dur: .25 }), LP.to(tiles[i], { dy: 120 + extra, opacity: 0 }, { dur: .8, ease: 'in' }).delay(.3));
  const keep8 = ps.map(p => p % 8 === 1);
  s.play(LP.stagger(.08, ps.map((p, i) => keep8[i] ? LP.to(tiles[i][0], { stroke: C.L, fill: U.rgba(C.L, .25) }, { dur: .3 }) : drop(i))), { at: 'mod8', offset: -.2 });
  const l8 = LP.text('<L>p \u2261 1 (mod 8)</L>', { x: 960, y: 700, size: 40, weight: 600 });
  s.play(LP.fadeIn(l8), { at: 'two' });
  s.play(con.cmd('11^600 mod 1801'), con.print('1727,  gcd(1726, 1801) = 1', { color: C.L }).delay(.2), { at: 'm2', offset: -.3 });
  const ov = ps.map((p, i) => p % 9 === 1 ? LP.rect({ x: TX(i), y: TY + 200, w: 124, h: 124, r: 18, fill: U.rgba(C.base, .25), stroke: C.base, width: 3, dash: [8, 6] }) : null).filter(Boolean);
  const l9 = LP.text('<base>p \u2261 1 (mod 9): only 19 and 37</base>', { x: 960, y: 700, size: 38 });
  s.play(LP.fadeIn(ov, { lag: .1 }), LP.fadeOut(l8, { dur: .3 }), LP.fadeIn(l9), { at: 'mod9', offset: -.3 });
  const i17 = ps.indexOf(17), i41 = ps.indexOf(41);
  s.play(drop(i17), drop(i41).delay(.15));
  s.badge('COMPUTED', 'c02');

  /* 4.5 the wall */
  s.say('Together: one modulo seventy-two. {@small}The smallest possible prime factor is seventy-three, beyond the square root of eighteen hundred and one. {@must}But a composite must have a prime factor below its square root. {@prime}So eighteen hundred and one is prime.');
  s.play(LP.fadeOut(con, l9, ov, { dur: .5 }));
  const nl = LP.numberLine({ x: 960, y: 560, len: 1500, min: 0, max: 80, step: 5, labelStep: 10, size: 32 });
  s.play(LP.create(nl, { dur: .9 }));
  const wx = nl.p(Math.sqrt(1801))[0];
  const wall = LP.rect({ x: wx, y: 470, w: 16, h: 220, r: 4, fill: C.n, stroke: null });
  const wallL = LP.text('<n>\u221a1801 \u2248 42.4</n>', { x: wx, y: 330, size: 38, weight: 600 });
  s.play(LP.growIn(wall), LP.fadeIn(wallL));
  const g1 = LP.dot({ x: nl.p(1)[0], y: 560, r: 14, color: C.L, label: '1', labelSize: 34 }), g73 = LP.dot({ x: nl.p(73)[0], y: 560, r: 16, color: C.L, halo: 1, label: '73', labelSize: 40 });
  const cls = LP.text('<L>1 (mod 72)</L>', { x: nl.p(37)[0], y: 690, size: 40, weight: 600 });
  const hop = LP.curvedArrow([nl.p(1)[0], 540], [nl.p(73)[0], 540], { bend: -.18, color: C.L, width: 4 });
  s.play(LP.growIn(g1), LP.fadeIn(cls), { at: 'small', offset: -.6 });
  s.play(LP.create(hop, { dur: 1 }), LP.growIn(g73).delay(.8));
  s.play(LP.indicate(wall, { color: C.n, scale: 1.1 }), { at: 'must' });
  const stamp = L2.stamp('1801 is PRIME', { x: 960, y: 830, color: C.L, size: 64 });
  s.play(L2.stampIn(stamp), { at: 'prime', offset: -.2 });
  s.badge('PROVED', 'mechanism; numbers COMPUTED (c02)');

  /* 4.6 the leak */
  s.clear();
  s.title('When the gcd is not one: the leak');
  s.say('And if a gcd is not one? {@prop}Then the gcd is a proper factor of n: the test leaks. {@take}Take the Carmichael number five hundred sixty-one in base two, {@five}and the test for five: two to the one hundred twelve, minus one.');
  if (NT.modpow(2, 112, 561) !== 103 || NT.gcd(102, 561) !== 51) throw new Error('leak');
  const lk = LP.tex(String.raw`\gcd\!\big(\cb{2}^{560/5}-1,\ \cn{561}\big)`, { x: 960, y: 250, size: 72 });
  s.play(LP.write(lk, { dur: 1.2 }));
  s.play(LP.indicate(lk, { color: C.bad, scale: 1.06 }), { at: 'prop' });
  const con2 = LP.console({ x: 960, y: 420, w: 760, h: 150, title: 'base 2', size: 34 });
  s.play(LP.fadeIn(con2), con2.cmd('2^112 mod 561'), con2.print('103', { color: C.text }).delay(.2), { at: 'five', offset: -.2 });
  const cks = [3, 11, 17].map((p, i) => { const r = NT.modpow(2, 112, p); const c = LP.clock({ n: p, R: p === 3 ? 90 : 150, x: 420 + i * 540, y: 720, labels: 'in', dotR: p === 3 ? 30 : 22, size: 24 }); return { p, r, c, lab: LP.text(`2\u00b9\u00b9\u00b2 \u2261 ${r} (mod <n>${p}</n>)`, { x: 420 + i * 540, y: 920, size: 36 }) }; });
  s.play(LP.create(cks.map(x => x.c), { lag: .2, dur: .9 }));
  s.play(LP.stagger(.3, cks.map(x => LP.par(x.c.mark([x.r], x.r === 1 ? C.L : C.bad, { dur: .4 }), LP.fadeIn(x.lab, { from: 'up' })))));

  /* 4.7 the factors disagree */
  s.say('Modulo three and modulo seventeen the power is one; {@eleven}modulo eleven it is four. {@gcd}So the gcd is three times seventeen, fifty-one, and the factorization falls out. {@leak}The leak happens whenever the prime factors disagree about the period.');
  s.play(LP.to([cks[0].c.ringMob, cks[2].c.ringMob], { color: C.L, glow: 20 }, { dur: .5 }));
  s.play(LP.to(cks[1].c.ringMob, { color: C.bad, glow: 20 }, { dur: .5 }), { at: 'eleven', offset: -.2 });
  const res = LP.tex(String.raw`\gcd(\cb{2}^{112}-1,\ 561)=\cbad{51}=\cn{3}\cdot\cn{17}`, { x: 960, y: 440, size: 64 });
  s.play(LP.fadeOut(con2, { dur: .3 }), LP.write(res, { dur: 1.2 }), { at: 'gcd', offset: -.3 });
  s.play(LP.create(LP.surround(res, { color: C.bad, pad: 14 }), { dur: .5 }));
  const ords = LP.tex(String.raw`\operatorname{ord}_{3}2=2,\qquad \operatorname{ord}_{11}2=\pt{t}{1}\pt{f}{0}\ (\text{has the }5),\qquad \operatorname{ord}_{17}2=8`, { x: 960, y: 300, size: 52 });
  if (NT.order(2, 3) !== 2 || NT.order(2, 11) !== 10 || NT.order(2, 17) !== 8) throw new Error('orders');
  s.play(LP.fadeOut(lk, { dur: .3 }), LP.write(ords, { dur: 1.3 }), { at: 'leak', offset: -.5 });
  s.play(LP.indicate(cks[1].c, { color: null, scale: 1.08 }));
  s.badge('COMPUTED', 'c02');

  /* 4.8 Proth */
  s.clear();
  s.title('Proth numbers');
  s.say('A famous special case: Proth numbers, {@f}k times two to the m, plus one, with k below two to the m. {@one}The power of two exceeds the square root, so one test decides. {@ex}One hundred thirteen is seven times sixteen plus one, {@pw}and three to the fifty-six is minus one.');
  if (NT.modpow(3, 56, 113) !== 112 || NT.modpow(3, 1664, 3329) !== 3328) throw new Error('proth');
  const pf = LP.tex(String.raw`\cn{N}=k\cdot \cL{2^{m}}+1,\qquad k<2^{m}`, { x: 960, y: 260, size: 76 });
  s.play(LP.write(pf, { dur: 1.2 }));
  const pbar = LP.rect({ x: 960, y: 420, w: 1000, h: 60, r: 10, fill: U.rgba(C.n, .15), stroke: C.n, width: 2 });
  const pF = LP.rect({ x: 960 - 500 + 300, y: 420, w: 600, h: 60, r: 10, fill: U.rgba(C.L, .4), stroke: C.L, width: 2 });
  const pFl = LP.text('<L>2\u1d50  (more than half the digits)</L>', { x: 760, y: 420, size: 32, weight: 600 });
  s.play(LP.create(pbar), LP.create(pF).delay(.3), LP.fadeIn(pFl).delay(.5), { at: 'one', offset: -.3 });
  const e1 = LP.tex(String.raw`113=7\cdot \cL{2^{4}}+1`, { x: 560, y: 620, size: 66 });
  const c1 = LP.console({ x: 1360, y: 620, w: 700, h: 140, title: 'one test', size: 34 });
  s.play(LP.write(e1, { dur: .9 }), { at: 'ex', offset: -.3 });
  s.play(LP.fadeIn(c1), c1.cmd('3^56 mod 113'), c1.print('112  (= -1)  -> prime', { color: C.L }).delay(.2), { at: 'pw', offset: -.4 });
  const e2 = LP.tex(String.raw`3329=13\cdot \cL{2^{8}}+1`, { x: 560, y: 830, size: 66 });
  const c2 = LP.console({ x: 1360, y: 830, w: 700, h: 140, title: 'one test', size: 34 });
  s.play(LP.write(e2, { dur: .9 }), LP.fadeIn(c2), c2.cmd('3^1664 mod 3329'), c2.print('3328  (= -1)  -> prime', { color: C.L }).delay(.2));
  s.badge('PROVED', 'Proth = a case of Pocklington; COMPUTED');

  /* 4.9 the cube root */
  s.clear();
  s.title('Stopping at the cube root');
  s.say('We can even stop at the cube root, with one more step, {@bls}due to Brillhart, Lehmer and Selfridge. {@w}Write n in base F, with digits c two, c one, and one. {@d}If c one squared minus four c two is not a square, n is prime.');
  const b1 = LP.tex(String.raw`\cn{n}^{1/3}<\cL{F}<\sqrt{\cn{n}},\qquad \text{every prime factor}\equiv 1 \pmod{\cL{F}}`, { x: 960, y: 260, size: 58 });
  s.play(LP.write(b1, { dur: 1.4 }));
  /* the base-F odometer */
  const odo = (vals, x, y) => vals.map((v, i) => { const r = LP.rect({ x: x + (i - 1) * 230, y, w: 200, h: 150, r: 18, fill: '#101a30', stroke: C.base, width: 3 }); const t = LP.tex(v, { x: x + (i - 1) * 230, y, size: 64 }); const l = LP.tex([String.raw`\cL{F}^{2}`, String.raw`\cL{F}^{1}`, String.raw`\cL{F}^{0}`][i], { x: x + (i - 1) * 230, y: y - 110, size: 40, color: C.dim }); return [r, t, l]; });
  const od = odo(['c_2', 'c_1', '1'], 960, 500);
  s.play(LP.fadeIn(od.flat(), { lag: .08, from: 'up' }), { at: 'w', offset: -.3 });
  const b2 = LP.tex(String.raw`\cn{n}=c_2\,\cL{F}^{2}+c_1\,\cL{F}+1`, { x: 960, y: 690, size: 62 });
  s.play(LP.write(b2, { dur: 1 }));
  const b3 = LP.tex(String.raw`c_1^{2}-4c_2\ \ne\ \square\quad\Longrightarrow\quad \cn{n}\ \text{prime}`, { x: 960, y: 830, size: 66 });
  s.play(LP.write(b3, { dur: 1.2 }), { at: 'd', offset: -.2 });
  s.badge('PROVED', 'BLS 1975; toolbox cube-root test');

  /* 4.10 why: the digits of a product */
  s.say('Why? A composite n would be a product of two factors, {@ab}a F plus one and b F plus one. {@mult}Multiplied out, its base F digits are {@dig}a times b, and a plus b. {@sq}Then c one squared minus four c two is a minus b, squared.');
  s.play(LP.fadeOut(b1, b3, { dur: .4 }), LP.to(b2, { y: 250 }, { dur: .6 }));
  const p1 = LP.tex(String.raw`(\pt{a}{a}\cL{F}+1)(\pt{b}{b}\cL{F}+1)`, { x: 960, y: 830, size: 66 });
  s.play(LP.write(p1, { dur: 1 }), { at: 'ab', offset: -.3 });
  const p2 = LP.tex(String.raw`(a\cL{F}+1)(b\cL{F}+1)=\pt{ab}{ab}\,\cL{F}^{2}+\pt{s}{(a+b)}\,\cL{F}+1`, { x: 960, y: 830, size: 66 });
  s.play(LP.morph(p1, p2, { dur: 1.2 }), { at: 'mult', offset: -.2 });
  const ab = LP.tex('ab', { x: p2.part('ab').box().cx, y: p2.part('ab').box().cy, size: 66 }), apb = LP.tex('a+b', { x: p2.part('s').box().cx, y: p2.part('s').box().cy, size: 66 });
  s.play(LP.to(ab, { x: od[0][1].props.x, y: 500, color: C.n }, { dur: 1 }), LP.to(apb, { x: od[1][1].props.x, y: 500, color: C.n }, { dur: 1 }), LP.fadeOut(od[0][1], od[1][1], { dur: .5 }), { at: 'dig', offset: -.3 });
  const p3 = LP.tex(String.raw`c_1^{2}-4c_2=(a+b)^{2}-4ab=\pt{sq}{(a-b)^{2}}`, { x: 960, y: 690, size: 66 });
  s.play(LP.fadeOut(p2, { dur: .3 }), LP.write(p3, { dur: 1.3 }), { at: 'sq', offset: -.5 });
  s.play(LP.indicate(p3.part('sq'), { color: C.n, scale: 1.2, glow: 30 }));

  /* 4.11 an example from decimals: 239 */
  s.clear();
  s.title('Proved by its period: 239');
  s.say('An example from decimals. {@p}One over two hundred thirty-nine has period seven, {@w}and two hundred thirty-nine is four times forty-nine, plus six times seven, plus one. {@d}Six squared minus sixteen is twenty, not a square. {@pr}So two hundred thirty-nine is prime, proved by its period.');
  if (NT.period(239) !== 7 || 4 * 49 + 6 * 7 + 1 !== 239) throw new Error('239');
  const rep = NT.expand(239).rep.join(''); if (rep !== '0041841') throw new Error('1/239');
  const ds = LP.digitStrip(rep, { x: 1180, y: 250, cell: 76, size: 52, fill: U.rgba(C.L, .2) });
  const dl = LP.tex(String.raw`\frac{1}{\cn{239}}=0.\overline{\cL{0041841}}`, { x: 400, y: 250, size: 64 });
  s.play(LP.write(dl, { dur: 1 }), LP.create(ds, { dur: .9 }));
  const L7 = LP.tex(String.raw`\cL{L}=7=\cL{F}:\qquad 7^{2}=49<\cn{239}<343=7^{3}`, { x: 960, y: 400, size: 58 });
  s.play(LP.write(L7, { dur: 1.2 }));
  const od2 = odo(['4', '6', '1'], 960, 610);
  const w2 = LP.tex(String.raw`\cn{239}=4\cdot 7^{2}+6\cdot 7+1`, { x: 960, y: 790, size: 62 });
  s.play(LP.fadeIn(od2.flat(), { lag: .06, from: 'up' }), LP.write(w2, { dur: 1 }), { at: 'w', offset: -.2 });
  const dd = LP.tex(String.raw`6^{2}-4\cdot 4=20,\qquad \sqrt{20}=4.47\ldots`, { x: 960, y: 900, size: 60 });
  s.play(LP.write(dd, { dur: 1.1 }), { at: 'd', offset: -.3 });
  const no = LP.cross(dd, { color: C.bad });
  s.play(LP.create(no, { dur: .4 }), LP.wiggle(dd));
  s.play(LP.uncreate(no, { dur: .3 }), LP.indicate(dd, { color: C.L, scale: 1.05 }));
  const st = L2.stamp('PRIME (from the period)', { x: 1460, y: 610, color: C.L, size: 40 });
  s.play(L2.stampIn(st), { at: 'pr', offset: -.3 });
  s.badge('COMPUTED', 'c03');
  /* case file */
  s.play(LP.fadeOut(od2.flat(), w2, dd, L7, dl, { dur: .4 }), LP.to(st, { x: 1200, y: 560, scale: 1.2 }, { dur: .6 }), LP.to(ds, { x: 1200, y: 380 }, { dur: .6 }));
  const cf = L2.caseFile(3, { add: true });
  s.play(cf.show());
  s.play(cf.add());

  /* Activity A3: Pocklington net */
  s.activity({ demoHeight: 375,
    id: 'pocklington-net', title: 'Pocklington net',
    prompt: 'Enter an odd <n>n</n> up to 10\u2076 and choose how many prime powers of <n>n</n> \u2212 1 to use (smallest primes first). Each successful test removes the prime tiles outside the forced class <L>1 mod F</L>. When <L>F</L> passes \u221a<n>n</n> the wall turns green; between the cube root and the square root the cube-root step decides.',
    controls: [
      { type: 'number', id: 'n', label: '<n>n</n>', min: 5, max: 1000000, value: 1801 },
      { type: 'stepper', id: 'k', label: 'prime powers used', min: 0, max: 8, value: 2 },
      { type: 'buttons', id: 'ord', label: 'order', options: ['small q first', 'large q first'], value: 'small q first' },
    ],
    demo: (d, v) => {
      const n = v.n % 2 ? v.n : v.n + 1; const fm = NT.factor(n - 1).slice(); if (v.ord !== 'small q first') fm.reverse();
      const use = fm.slice(0, v.k).map(x => x[0]); const res = NT.pocklington(n, use);
      const lim = Math.floor(Math.sqrt(n)); const P = NT.primesUpTo(lim).filter(p => p > 2 || n % 2 === 0).slice(0, 180);
      const cols = Math.min(18, Math.max(6, Math.ceil(Math.sqrt(P.length * 2.2)))); const cw = Math.min(230, 1700 / cols); const rows = Math.ceil(P.length / cols);
      let F = 1; const steps = [];
      for (const q of use) { const pp = res.per.find(x => x.q === q); if (!pp || !pp.ok) break; F *= pp.qe; steps.push(F); }
      const tiles = P.map((p, i) => { const x = 960 + (i % cols - (cols - 1) / 2) * cw, y = 400 + Math.floor(i / cols) * Math.min(170, cw * .8); const r = LP.rect({ x, y, w: cw * .85, h: Math.min(150, cw * .7), r: 14, fill: U.rgba(C.n, .15), stroke: C.n, width: 3 }); const t = LP.text(`<n>${p}</n>`, { x, y, size: Math.max(30, Math.min(72, cw * .36)), weight: 700 }); return { p, r, t }; });
      d.add(tiles.map(x => [x.r, x.t]).flat());
      for (const Fk of steps) d.play(LP.par(tiles.filter(x => x.p % Fk !== 1 % Fk && x.r.props.opacity > 0).map(x => LP.to([x.r, x.t], { opacity: .12 }, { dur: .5 }))));
      const verdict = res.verdict === 'composite' ? (res.factor ? `LEAK: factor ${res.factor} found` : 'composite: Fermat fails') : res.verdict === 'prime' ? (res.F2 ? 'F > \u221an: n is PRIME' : 'cube-root step: n is PRIME') : (res.cube ? 'cube-root step: discriminant is a square, no conclusion' : 'F below the cube root: no conclusion yet');
      const col = res.verdict === 'prime' ? C.L : res.verdict === 'composite' ? C.bad : C.d;
      const wall = LP.rect({ x: 960, y: 220, w: 1500, h: 26, r: 13, fill: U.rgba(col, .35), stroke: col, width: 2 }); d.play(LP.fadeIn(wall));
      d.play(LP.fadeIn(LP.text(`F = ${res.F}   \u221an \u2248 ${Math.sqrt(n).toFixed(1)}   \u221bn \u2248 ${Math.cbrt(n).toFixed(1)}   ${verdict}`, { x: 960, y: 120, size: 50, weight: 700, color: col, maxWidth: 1850 })));
    },
    readout: v => { const n = v.n % 2 ? v.n : v.n + 1; const fm = NT.factor(n - 1); return `<n>${n}</n> \u2212 1 = ${NT.formatFactors(fm)} \u00b7 ` + (NT.isPrime(n) ? '<L>n is prime</L>' : `<bad>n = ${NT.factorString(n)}</bad>`) + ' \u00b7 ' + (() => { const r = NT.pocklington(n, (v.ord === 'small q first' ? fm : fm.slice().reverse()).slice(0, v.k).map(x => x[0])); return r.cube ? `cube root: c\u2082 = ${r.cube.c2}, c\u2081 = ${r.cube.c1}, c\u2081\u00b2 \u2212 4c\u2082 = ${r.cube.disc}${r.cube.square ? ' (a square)' : ' (not a square)'}` : `F = ${r.F}: ${r.verdict}`; })(); },
    question: 'With <n>n</n> = 1801, which single prime power of <n>n</n> \u2212 1 reaches Pocklington\u2019s bound <L>F</L> \u2265 \u221a<n>n</n> on its own?',
    choices: ['8', '9', '25', 'none of them'], answer: 3,
    feedback: ['8 < 42.4: the class 1 mod 8 still contains 17 and 41.', '9 < 42.4: 19 and 37 remain.', '25 < 42.4, so the bound is not met. (Try it in the net, though: the class 1 mod 25 contains no prime below 42.4, since 26 is not prime, so one tiny trial division finishes the proof.)', 'Right: 8, 9 and 25 are all below \u221a1801 \u2248 42.4. The smallest working pair is 8\u00b79 = 72; also 8\u00b725 = 200 and 9\u00b725 = 225.'],
  });
});
