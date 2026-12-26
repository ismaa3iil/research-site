/* Chapter 8 - The price of a period (beats 8.1 - 8.12, activity "Race chart") */
LP.chapter('08_price', { title: 'The price of a period', subtitle: 'what it costs to find L, against what it costs to test primality', kicker: 'Chapter 8' }, s => {
  const { C, util: U, g } = LP; const L2 = LP.L2; const TAU = Math.PI * 2;
  const T = (LP.L2data && LP.L2data.c05) || { naive: [], bsgs: [], order: [], mr: [], bpsw: [], factor: [] };
  const card = LP.titleCard({ kicker: 'Question 2', title: 'What does a period cost?', subtitle: 'from counting steps to quantum computers' });

  /* 8.1 naive stepping */
  s.play(LP.create(card, { dur: 1.3 }));
  s.say('The second hard question: how do you find L at all? {@div}The simplest way is to run the long division and count until the remainder returns to one. {@steps}That takes L steps, and L can be as large as n. {@ten}Ten digits means billions of steps.');
  s.play(LP.fadeOut(card, { dur: .5 }), { at: 'div', offset: -.4 });
  s.title('Naive stepping');
  const div = LP.division({ n: 17, steps: 18, x: 960, y: 300, size: 54, cell: 66 });
  const cnt = LP.counter({ x: 960, y: 470, value: 0, size: 72, color: C.d, prefix: 'steps: ' });
  s.play(LP.fadeIn(div), LP.fadeIn(cnt));
  s.play(div.to({ k: 18 }, { dur: 4.5, ease: 'linear' }), LP.count(cnt, 16, { dur: 4.2, ease: 'linear' }), { at: 'steps', offset: -2.6 });
  const res = LP.note('full-period prime with <n>9</n> digits: <b>5.0 s</b>\nwith <n>10</n> digits: <b>13.6 s</b>\n<dim>compiled loop, one core of this machine</dim>', { x: 1440, y: 760, w: 640, title: 'COMPUTED (c05)', color: C.base, size: 34 });
  const gr = LP.axes({ x: 560, y: 760, w: 640, h: 220, xr: [1, 12], yr: [1, 1e12], ylog: true, xstep: 1, xlabel: 'digits', ylabel: 'steps', size: 28 });
  const grl = gr.plot(x => Math.pow(10, x), { color: C.bad, width: 4 });
  s.play(LP.create(gr, { dur: .8 }), LP.create(grl, { dur: 1.6 }), LP.fadeIn(res, { from: 'right' }), { at: 'ten', offset: -.6 });
  s.badge('COMPUTED', 'c05');

  /* 8.2 baby-step giant-step */
  s.clear();
  s.title('Baby steps and giant steps');
  s.say('Baby-step giant-step trades memory for time. {@baby}Store the first square root of n powers of b: the baby steps. {@giant}Then jump ahead by the square root of n at a time, the giant steps, {@land}until you land on a stored value. {@two}About two square roots of n operations.');
  const bs = NT.orderBSGS(10, 97); if (bs.L !== 96 || bs.baby !== 10 || bs.giant !== 10) throw new Error('bsgs 97');
  const M = 10, J = 10 * M - 96;
  const cir = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, R = 330; const pt = e => { const a = -Math.PI / 2 + TAU * (e % 96) / 96; return [R * Math.cos(a), R * Math.sin(a)]; };
    for (let e = 0; e < 96; e++) { const [x, y] = pt(e); const isB = e < M && p.baby > e; g.dot(ctx, x, y, isB ? 11 : 6, isB ? C.base : U.rgba(C.text, .35)); }
    ctx.globalAlpha = A; for (let i = 1; i <= Math.floor(p.giant); i++) { const [x0, y0] = pt((i - 1) * M), [x1, y1] = pt(i * M); g.curve(ctx, [x0, y0], [(x0 + x1) * .62, (y0 + y1) * .62], [x1, y1], 1, { color: C.d, width: 4, head: 14 }); }
    const fr = p.giant % 1; if (fr > 0) { const i = Math.floor(p.giant) + 1; const [x0, y0] = pt((i - 1) * M), [x1, y1] = pt(i * M); g.curve(ctx, [x0, y0], [(x0 + x1) * .62, (y0 + y1) * .62], [x1, y1], fr, { color: C.d, width: 4, head: 14 }); }
    if (p.match > 0) { const [x, y] = pt(J); ctx.globalAlpha = A * p.match; g.dot(ctx, x, y, 22, C.L, 1.6); }
    ctx.globalAlpha = A; g.text(ctx, '<n>powers of 10 mod 97</n>', 0, 0, { size: 36 });
    g.text(ctx, '<base>10\u2070</base>', pt(0)[0], pt(0)[1] - 34, { size: 30 });
  }, { x: 600, y: 560, w: 800, h: 800, baby: 0, giant: 0, match: 0 });
  LP.layoutText('<n>powers of 10 mod 97</n>', { size: 36 }); LP.layoutText('<base>10\u2070</base>', { size: 30 });
  s.play(LP.create(cir, { dur: .8 }));
  const shelf = U.range(M).map(j => { const v = NT.modpow(10, j, 97); const r = LP.rect({ x: 1180 + (j % 5) * 140, y: 330 + Math.floor(j / 5) * 130, w: 120, h: 100, r: 12, fill: U.rgba(C.base, .15), stroke: C.base, width: 2.5 }); const t = LP.text(`<base>j=${j}</base>\n${v}`, { x: r.props.x, y: r.props.y, size: 30, align: 'center' }); return [r, t]; });
  s.play(cir.to({ baby: M }, { dur: 2.2, ease: 'linear' }), LP.stagger(.2, shelf.map(x => LP.fadeIn(x, { from: 'left', dur: .3 }))), { at: 'baby', offset: -.3 });
  s.play(cir.to({ giant: 10 }, { dur: 4, ease: 'linear' }), { at: 'giant', offset: -.3 });
  const gl = LP.tex(String.raw`\cb{10}^{\,10\cdot 10}=\cb{10}^{\,4}\ \Rightarrow\ \cL{L}=k\,m-j=100-4=96`, { x: 1400, y: 680, size: 42 });
  s.play(cir.to({ match: 1 }, { dur: .5 }), LP.to(shelf[J], { fill: U.rgba(C.L, .4), stroke: C.L }, { dur: .4 }), LP.write(gl, { dur: 1.2 }), { at: 'land', offset: -.3 });
  const bc = LP.note('13-digit prime: <b>1.6 s</b> <dim>(pure Python)</dim>', { x: 1460, y: 860, w: 620, title: 'COMPUTED (c05)', color: C.base, size: 34 });
  s.play(LP.fadeIn(bc, { from: 'right' }), { at: 'two', offset: -.3 });
  s.badge('LITERATURE', 'Shanks; about \u221aL operations');

  /* 8.3 rho and kangaroo */
  s.clear();
  s.title('Rho, kangaroos, and no shortcut');
  s.say('Pollard\u2019s rho and kangaroo methods do the same with almost no memory, {@walk}walking pseudo-randomly until the path bites its own tail. {@suth}Sutherland\u2019s methods often do better, {@poly}but no classical method is known that runs in time polynomial in the number of digits.');
  const rhoPts = []; for (let i = 0; i <= 60; i++) { if (i < 24) rhoPts.push([-40 + i * 3 + 30 * Math.sin(i * .7), 330 - i * 11 + 10 * Math.cos(i * .9)]); else { const a = (i - 24) / 36 * TAU + Math.PI * .5; rhoPts.push([30 + 150 * Math.cos(a) - 0, -70 - 150 * Math.sin(a) + 0]); } }
  const rho = LP.custom((ctx, p) => { const A = ctx.globalAlpha; const n = Math.floor(p.k); for (let i = 0; i < Math.min(n, rhoPts.length); i++) { const [x, y] = rhoPts[i]; g.dot(ctx, x, y, 9, i >= 24 ? C.d : C.base); if (i > 0) g.line(ctx, rhoPts[i - 1][0], rhoPts[i - 1][1], x, y, { color: U.rgba(C.text, .4), width: 2 }); } if (p.k >= rhoPts.length) { ctx.globalAlpha = A * U.clamp(p.k - rhoPts.length); g.line(ctx, rhoPts[rhoPts.length - 1][0], rhoPts[rhoPts.length - 1][1], rhoPts[24][0], rhoPts[24][1], { color: C.d, width: 4 }); g.text(ctx, '<d>\u03c1</d>', 260, -260, { size: 120, weight: 700 }); } ctx.globalAlpha = A; }, { x: 620, y: 560, w: 700, h: 800, k: 0 });
  LP.layoutText('<d>\u03c1</d>', { size: 120, weight: 700 });
  s.play(LP.fadeIn(rho, { dur: .2 }), rho.to({ k: rhoPts.length + 1 }, { dur: 6, ease: 'linear' }));
  const rc = LP.text('\u2248 \u221aL group operations, little memory', { x: 1360, y: 420, size: 44 });
  s.play(LP.fadeIn(rc, { from: 'up' }));
  const sc = LP.text('<dim>Sutherland 2007: often about the cube root of L</dim>', { x: 1360, y: 540, size: 40 });
  const pc = LP.text('<bad>no general polynomial-time classical method known</bad>', { x: 1360, y: 660, size: 40, maxWidth: 900 });
  s.play(LP.fadeIn(sc, { from: 'up' }), { at: 'suth', offset: -.3 });
  s.play(LP.fadeIn(pc, { from: 'up' }), { at: 'poly', offset: -.3 });
  s.badge('LITERATURE', 'Pollard 1975, 1978; Sutherland 2007');

  /* 8.4 with the factorization of a multiple */
  s.clear();
  s.title('If a multiple of L is factored: a few powers');
  s.say('There is a much faster way, if you know a multiple of L and its factorization. {@p}For a prime n, that multiple is n minus one. {@strip}Strip prime factors one at a time, while the power stays one. {@few}A handful of modular powers gives the exact order.');
  const divs = []; for (let b = 0; b <= 1; b++) for (let a = 0; a <= 5; a++) divs.push([a, b]);
  const val = ([a, b]) => 2 ** a * 3 ** b;
  const nodes = divs.map(d => ({ id: String(val(d)), x: -500 + d[0] * 200 + d[1] * 60, y: 130 - d[1] * 260, label: String(val(d)) }));
  const edges = []; for (const [a, b] of divs) { if (a < 5) edges.push([String(val([a, b])), String(val([a + 1, b]))]); if (b < 1) edges.push([String(val([a, b])), String(val([a, b + 1]))]); }
  const hs = LP.graph({ x: 760, y: 470, nodes, edges, r: 38, size: 32, edgeColor: C.faint }); hs.set({ scale: .85 });
  s.play(LP.create(hs, { dur: 1.2 }));
  s.play(LP.to(hs.node('96'), { stroke: C.n, fill: U.rgba(C.n, .25) }, { dur: .4 }), LP.indicate(hs.node('96'), { color: C.n, scale: 1.2 }), { at: 'p', offset: -.2 });
  const jump = (a, b) => LP.curvedArrow(hs.node(a), hs.node(b), { bend: .3, color: C.base, width: 5, gap: 8 });
  const j1 = jump('96', '48'), j2 = jump('96', '32');
  const con = LP.console({ x: 1520, y: 330, w: 680, h: 300, title: 'order of 10 mod 97', size: 30 });
  s.play(LP.fadeIn(con), { at: 'strip', offset: -.4 });
  s.play(LP.create(j1, { dur: .5 }), con.cmd('10^48 mod 97'), con.print('96  (\u2260 1): 2 stays', { color: C.d }).delay(.1));
  s.play(LP.create(j2, { dur: .5 }), con.cmd('10^32 mod 97'), con.print('61  (\u2260 1): 3 stays', { color: C.d }).delay(.1));
  s.play(con.print('ord_97(10) = 96', { color: C.L }), LP.to(hs.node('96'), { stroke: C.L, fill: U.rgba(C.L, .35), glow: 22 }, { dur: .4 }));
  const c7 = LP.clock({ n: 7, R: 150, x: 1520, y: 760, labels: 'in', dotR: 26, size: 26 });
  if (NT.modpow(10, 3, 7) !== 6 || NT.modpow(10, 2, 7) !== 2) throw new Error('ord 7');
  const t7 = LP.text('<n>mod 7</n>: start at 6;  10\u00b3 = 6 \u2260 1,  10\u00b2 = 2 \u2260 1  \u21d2  ord = <L>6</L>', { x: 900, y: 960 - 60, size: 34 });
  s.play(LP.create(c7, { dur: .6 }), { at: 'few', offset: -.5 });
  s.play(LP.create(LP.curvedArrow(c7.pt(1, 120), c7.pt(6, 120), { bend: .3, color: C.base, width: 5 }), { dur: .5 }), LP.fadeIn(t7));
  const mc = LP.note('order via factoring <i>p</i> \u2212 1, 60-digit prime: median <b>0.2 s</b>', { x: 560, y: 790, w: 760, title: 'COMPUTED (c05)', color: C.base, size: 32 });
  s.play(LP.fadeIn(mc, { from: 'left' }));
  s.badge('PROVED', 'method; values COMPUTED (c02, c09)');

  /* 8.5 composite modulus: factoring */
  s.clear();
  s.title('For a composite modulus: factor first');
  s.say('For a composite modulus comes the catch. {@lam}The useful multiple is lambda of n, {@fac}and to get lambda you must factor n, and then every p minus one. {@down}Finding a period modulo an unfactored composite comes down to factoring.');
  const steps = ['<n>n</n>', '<bad>factor n</bad>', '<n>p\u2081, p\u2082, \u2026</n>', 'factor each $\\cn{p_i}-1$', '<lam>\u03bb(n)</lam> = lcm(\u2026)', 'strip primes', '<L>L</L>'];
  const bx = steps.map((t, i) => { const x = 170 + i * 263, y = 520; const r = LP.rect({ x, y, w: 220, h: 120, r: 16, fill: '#16223b', stroke: i === 1 ? C.bad : C.dim, width: 3 }); const tt = LP.text(t, { x, y, size: 32, maxWidth: 200, align: 'center' }); return [r, tt]; });
  const ar = steps.slice(1).map((_, i) => LP.arrow([170 + i * 263 + 112, 520], [170 + (i + 1) * 263 - 112, 520], { color: C.dim, width: 3, head: 14, gap: 0 }));
  s.play(LP.stagger(.25, bx.map((b, i) => LP.par(LP.fadeIn(b, { from: 'up', dur: .4 }), i ? LP.create(ar[i - 1], { dur: .3 }) : LP.pause(0)))));
  s.play(LP.to(bx[1][0], { w: 300, h: 190, fill: U.rgba(C.bad, .22), glow: 30 }, { dur: 1 }), LP.indicate(bx[1][1], { color: C.bad, scale: 1.3 }), { at: 'fac', offset: -.3 });
  const dn = LP.text('<bad>the expensive part</bad>', { x: 433, y: 700, size: 40, weight: 700 });
  s.play(LP.fadeIn(dn, { from: 'up' }), { at: 'down' });
  s.badge('PROVED', 'factorization \u21d2 order');

  /* 8.6 how hard is factoring */
  s.clear();
  s.title('How hard is factoring?');
  s.say('How hard is factoring? {@td}Trial division and Pollard\u2019s rho cost about the square root of the smallest prime factor, or worse. {@ecm}Lenstra\u2019s elliptic curve method is sub-exponential in the size of that factor; {@sv}the quadratic and number field sieves, in the size of n.');
  const mcards = [
    ['trial division', String.raw`\approx \cn{p}`], ['Pollard rho', String.raw`\approx \sqrt{\cn{p}}`],
    ['ECM (Lenstra)', String.raw`\exp\big((\sqrt2+o(1))\sqrt{\ln \cn{p}\,\ln\ln \cn{p}}\big)`],
    ['quadratic sieve', String.raw`\exp\big((1+o(1))\sqrt{\ln \cn{n}\,\ln\ln \cn{n}}\big)`],
    ['number field sieve', String.raw`\exp\big(((64/9)^{1/3}+o(1))(\ln \cn{n})^{1/3}(\ln\ln \cn{n})^{2/3}\big)`]];
  const mc2 = mcards.map(([n, f], i) => { const y = 240 + i * 150; const r = LP.rect({ x: 960, y, w: 1600, h: 124, r: 16, fill: '#141f36', stroke: U.rgba(i < 2 ? C.d : C.phi, .7), width: 2.5 }); const t = LP.text(n, { x: 220, y, size: 40, weight: 600, anchor: 'l' }); const ff = LP.tex(f, { x: 1220, y, size: i < 2 ? 56 : 44 }); return [r, t, ff]; });
  s.play(LP.stagger(.3, mc2.slice(0, 2).map(c => LP.fadeIn(c, { from: 'left', dur: .5 }))));
  s.play(LP.fadeIn(mc2[2], { from: 'left', dur: .5 }), { at: 'ecm', offset: -.3 });
  s.play(LP.stagger(.4, mc2.slice(3).map(c => LP.fadeIn(c, { from: 'left', dur: .5 }))), { at: 'sv', offset: -.3 });
  s.badge('LITERATURE', 'standard heuristic estimates (GNFS: toolbox)');

  /* 8.7 order finding gives factoring */
  s.clear();
  s.title('The tie runs both ways');
  s.say('The tie runs the other way too. {@if}If you could find periods modulo n, you could factor n. {@half}Find the period of a base and look at the halfway power, as with three hundred forty-one: {@root}an extra square root of one hands you the factors.');
  if (NT.order(2, 341) !== 10) throw new Error('ord 341');
  const o1 = LP.tex(String.raw`\operatorname{ord}_{\cn{341}}(\cb{2})=\cL{10}`, { x: 560, y: 380, size: 70 });
  const o2 = LP.tex(String.raw`\cb{2}^{5}=32,\qquad 32^{2}\equiv 1`, { x: 560, y: 540, size: 70 });
  const o3 = LP.tex(String.raw`\gcd(31,341)=\cn{31},\qquad \gcd(33,341)=\cn{11}`, { x: 560, y: 700, size: 60 });
  s.play(LP.write(o1, { dur: 1 }));
  s.play(LP.write(o2, { dur: 1 }), { at: 'half', offset: -.3 });
  s.play(LP.write(o3, { dur: 1.2 }), { at: 'root', offset: -.3 });
  const fl = LP.text('order finding \u21d2 factoring\n<dim>(Miller\u2019s reduction, randomized)</dim>', { x: 1400, y: 540, size: 46, align: 'center', bg: '#141f36', pad: 30 });
  s.play(LP.fadeIn(fl, { from: 'right' }));
  s.badge('PROVED', 'the gcd step; LITERATURE: success \u2265 1/2 per base');

  /* 8.8 Shor */
  s.clear();
  s.title('Shor: quantum period finding');
  s.say('That is exactly what Shor\u2019s quantum algorithm does. {@q}A quantum computer can find periods in time polynomial in the number of digits, {@gcd}and the classical gcd step turns the period into factors. {@cl}On classical hardware, order finding and factoring remain equally hard.');
  const wave = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, W = 1400, H = 320, Lp = 10, N = 600; ctx.beginPath();
    for (let i = 0; i <= N; i++) { const x = i / N; let v = 0; const K = 2 + Math.round(p.sharp * 30); for (let k = 0; k < K; k++) v += Math.cos(TAU * k * Lp * x); v = Math.abs(v) / K; const X = -W / 2 + x * W, Y = H / 2 - Math.pow(v, 1 + p.sharp) * H * (1 - p.coll * .0); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }
    ctx.strokeStyle = U.mix(C.base, C.L, p.coll); ctx.lineWidth = 4; ctx.stroke();
    for (let k = 0; k <= Lp; k++) { const X = -W / 2 + k / Lp * W; ctx.globalAlpha = A * p.sharp * .6; g.line(ctx, X, H / 2 + 10, X, H / 2 + 30, { color: C.L, width: 3 }); }
    ctx.globalAlpha = A; g.text(ctx, 'peaks at multiples of <L>1/L</L>', 0, H / 2 + 70, { size: 36, alpha: p.sharp });
  }, { x: 960, y: 480, w: 1450, h: 460, sharp: 0, coll: 0 });
  LP.layoutText('peaks at multiples of <L>1/L</L>', { size: 36 });
  s.play(LP.create(wave, { dur: .6 }));
  s.play(wave.to({ sharp: 1 }, { dur: 3 }), { at: 'q', offset: -.4 });
  const Lg = LP.text('<L>L</L>', { x: 960, y: 480, size: 160, weight: 700 });
  s.play(LP.to(wave, { opacity: .25 }, { dur: .6 }), LP.growIn(Lg), { at: 'gcd', offset: -.5 });
  const gb = LP.text('gcd( <base>b</base>^(<L>L</L>/2) \u00b1 1, <n>n</n> )  \u2192  factors', { x: 960, y: 820, size: 44 });
  s.play(LP.fadeIn(gb, { from: 'up' }));
  const sh = LP.text('<dim>Shor 1994/1997: quantum period finding, polynomial time</dim>', { x: 960, y: 920, size: 32 });
  s.play(LP.fadeIn(sh), { at: 'cl', offset: -.3 });
  s.badge('LITERATURE', 'Shor 1994/1997');

  /* 8.9 deciding primality is easy */
  s.clear();
  s.title('Deciding primality is easy');
  s.say('Now the contrast: deciding primality is easy. {@mr}A Miller-Rabin round costs about the cube of the number of digits. {@bpsw}Baillie {s:PSW|P S W} adds a Lucas test, and no composite is known to fool it. {@ec}{s:ECPP|E C P P} and {s:AKS|A K S} give proofs in polynomial time.');
  const gc = [['Miller\u2013Rabin', 'about D\u00b3 per base (schoolbook arithmetic)'], ['BPSW', 'one strong test + one strong Lucas test; no counterexample known'], ['ECPP', 'a certificate; heuristically about D\u2074 to D\u2075'], ['AKS', 'deterministic; about D\u2076 (improved form)']].map(([n, d], i) => { const x = 520 + (i % 2) * 880, y = 380 + Math.floor(i / 2) * 300; const r = LP.rect({ x, y, w: 800, h: 240, r: 20, fill: U.rgba(C.L, .08), stroke: C.L, width: 3 }); const a = LP.text(`<L>${n}</L>`, { x, y: y - 50, size: 52, weight: 700 }); const b = LP.text(d, { x, y: y + 40, size: 34, maxWidth: 700, align: 'center' }); return [r, a, b]; });
  s.play(LP.fadeIn(gc[0], { scale: .8 }));
  s.play(LP.fadeIn(gc[1], { scale: .8 }), { at: 'bpsw', offset: -.3 });
  s.play(LP.stagger(.3, [gc[2], gc[3]].map(c => LP.fadeIn(c, { scale: .8 }))), { at: 'ec', offset: -.3 });
  s.badge('LITERATURE', 'standard estimates; AKS polynomial: toolbox');

  /* 8.10 panel A: asymptotic estimates */
  s.clear();
  s.title('The race, as formulas');
  s.say('Here is the race on one chart: operations against digits, on a logarithmic scale, {@est}from standard estimates in the literature. {@n}Naive stepping climbs a straight wall, {@sq}the square-root methods half as steep, {@sv}the sieves bend, {@pr}and the primality tests barely leave the floor.');
  const AX = LP.axes({ x: 790, y: 560, w: 1180, h: 640, xr: [1, 300], yr: [0, 160], xstep: 50, ystep: 20, xlabel: 'digits D of n', ylabel: 'log\u2081\u2080(operations)', size: 30 });
  const ln10 = Math.LN10; const lnN = D => D * ln10;
  const curves = [
    ['naive 10^D', C.bad, D => D, null], ['square root 10^(D/2)', C.d, D => D / 2, null],
    ['ECM, p \u2248 \u221an', C.lam, D => { const lp = lnN(D) / 2; return Math.sqrt(2 * lp * Math.log(lp)) / ln10; }, null],
    ['quadratic sieve', C.phi, D => Math.sqrt(lnN(D) * Math.log(lnN(D))) / ln10, null],
    ['number field sieve', '#9d6fd6', D => 1.923 * Math.cbrt(lnN(D)) * Math.pow(Math.log(lnN(D)), 2 / 3) / ln10, null],
    ['Miller\u2013Rabin D\u00b3', C.L, D => 3 * Math.log10(D), null], ['ECPP D\u2074', '#a6d68f', D => 4 * Math.log10(D), null], ['AKS D\u2076', '#c9e8b9', D => 6 * Math.log10(D), null]];
  const plots = curves.map(([n, c, f]) => AX.plot(x => f(x), { color: c, width: 4, dash: [12, 8], x0: 1, x1: 300 }));
  const labs = curves.map(([n, c], i) => LP.text(`<b>\u2014</b> ${n}`, { x: 1420, y: 300 + i * 66, size: 32, color: c, anchor: 'l' }));
  const hdr = LP.text('<dim>asymptotic estimates, not measurements (constants set to 1)</dim>', { x: 790, y: 175, size: 32 });
  s.play(LP.create(AX, { dur: .8 }), LP.fadeIn(hdr));
  s.badge('LITERATURE', 'asymptotic formulas');
  s.play(LP.create(plots[0], { dur: 1.2 }), LP.fadeIn(labs[0]), { at: 'n', offset: -.2 });
  s.play(LP.create(plots[1], { dur: 1.2 }), LP.fadeIn(labs[1]), { at: 'sq', offset: -.2 });
  s.play(LP.create(plots.slice(2, 5), { lag: .5, dur: 1.2 }), LP.fadeIn(labs.slice(2, 5), { lag: .5 }), { at: 'sv', offset: -.2 });
  s.play(LP.create(plots.slice(5), { lag: .4, dur: 1 }), LP.fadeIn(labs.slice(5), { lag: .4 }), { at: 'pr', offset: -.2 });

  /* 8.11 panel B: measured */
  s.clear();
  s.title('The race, as measured on this computer');
  s.say('And here is what I measured on this computer, on one core, in seconds, {@sep}on a separate panel, because real programs have constants the formulas ignore. {@list}Stepping, baby steps and giant steps, factoring, {@pt}and primality tests up to a thousand digits.');
  const BX = LP.axes({ x: 790, y: 570, w: 1180, h: 620, xr: [1, 1000], yr: [1e-6, 1e2], xlog: true, ylog: true, xlabel: 'digits', ylabel: 'seconds', size: 30 });
  const ser = [['naive stepping', C.bad, T.naive], ['baby-step giant-step', C.d, T.bsgs], ['order via p \u2212 1', C.base, T.order], ['factoring semiprimes', C.phi, T.factor], ['one Miller\u2013Rabin round', C.L, T.mr], ['BPSW', '#c9e8b9', T.bpsw]];
  const scs = ser.map(([n, c, d]) => BX.scatter(d.map(([x, y]) => [x, y, c, 9]), { r: 9 }));
  const lns = ser.map(([n, c, d]) => BX.series(d, { color: U.rgba(c, .55), width: 2.5 }));
  const sl = ser.map(([n, c], i) => LP.text(`<b>\u25cf</b> ${n}`, { x: 1420, y: 330 + i * 70, size: 32, color: c, anchor: 'l' }));
  const minute = BX.plot(() => 60, { color: C.dim, width: 2.5, dash: [10, 8] });
  const ml = LP.text('<dim>one minute</dim>', { x: BX.p(300, 60)[0], y: BX.p(300, 60)[1] - 26, size: 30 });
  s.play(LP.create(BX, { dur: .8 }), LP.create(minute, { dur: .8 }), LP.fadeIn(ml));
  s.badge('COMPUTED', 'c05, c05b: this machine, one core');
  s.play(LP.stagger(.6, [0, 1].map(i => LP.par(LP.create(scs[i], { dur: .8 }), LP.create(lns[i], { dur: .8 }), LP.fadeIn(sl[i])))), { at: 'list', offset: -.4 });
  s.play(LP.stagger(.6, [2, 3].map(i => LP.par(LP.create(scs[i], { dur: .8 }), LP.create(lns[i], { dur: .8 }), LP.fadeIn(sl[i])))));
  s.play(LP.stagger(.6, [4, 5].map(i => LP.par(LP.create(scs[i], { dur: .8 }), LP.create(lns[i], { dur: .8 }), LP.fadeIn(sl[i])))), { at: 'pt', offset: -.3 });

  /* 8.12 the lesson */
  s.say('The lesson for our toolbox: {@never}never compute a period just to feed it into a primality test. {@free}The toolbox shines when the period comes for free, from the structure of the problem, as in the repunit tables.');
  const panelA = [AX, hdr, ...labs]; const panelB = [BX, ml, ...sl];
  s.play(LP.fadeOut(labs, sl, hdr, ml, { dur: .3 }), BX.to({ x: 1400, y: 560, scale: .5 }, { dur: 1 }));
  AX.set({ x: 520, y: 560, scale: .5 });
  s.play(LP.fadeIn(AX, { dur: .6 }));
  const ban = LP.text('\u201cThe toolbox assumes that the exact order L is already known.\u201d', { x: 960, y: 230, size: 44, weight: 600, bg: U.rgba(C.n, .12), pad: 22 });
  s.play(LP.fadeIn(ban, { from: 'up' }), { at: 'never', offset: -.3 });
  const cf = L2.caseFile(6, { add: true, x: 262, y: 600, h: 640 });
  s.play(LP.fadeOut(AX, { dur: .4 }), { at: 'free', offset: -.4 });
  s.play(cf.show());
  s.play(cf.add());

  /* Activity A7: race chart */
  s.activity({ demoHeight: 450,
    id: 'race-chart', title: 'Race chart',
    prompt: 'Drag the digits slider over the formulas; switch to the measured panel; or let your own browser race: naive stepping on a full-period prime of 5\u20137 digits, and one Miller\u2013Rabin round on a 300-digit prime. At how many digits does naive stepping overtake one second in your browser?',
    controls: [
      { type: 'slider', id: 'D', label: 'digits D', min: 1, max: 300, value: 40 },
      { type: 'buttons', id: 'panel', label: 'panel', options: ['formulas', 'measured'], value: 'formulas' },
      { type: 'buttons', id: 'run', label: 'your browser', options: ['off', 'run here'], value: 'off' },
    ],
    demo: (d, v) => {
      if (v.panel === 'formulas') {
        const ax = LP.axes({ x: 900, y: 560, w: 1400, h: 700, xr: [1, 300], yr: [0, 160], xstep: 50, ystep: 20, xlabel: 'digits D', ylabel: 'log10(operations)', size: 30 }); d.add(ax);
        curves.forEach(([n, c, f]) => ax.plot(x => f(x), { color: c, width: 4, dash: [12, 8] }));
        const x = ax.p(v.D, 0)[0]; d.add(LP.line([x, 210], [x, 910], { color: C.n, width: 3 }));
        curves.forEach(([n, c, f], i) => { const y = Math.min(f(v.D), 160); const [px, py] = ax.p(v.D, y); d.add(LP.dot({ x: px, y: py, r: 9, color: c })); });
        d.play(ax.to({ _draw: 1 }, { dur: .01 }));
      } else {
        const ax = LP.axes({ x: 900, y: 560, w: 1400, h: 700, xr: [1, 1000], yr: [1e-6, 1e2], xlog: true, ylog: true, xlabel: 'digits', ylabel: 'seconds', size: 30 }); d.add(ax);
        ser.forEach(([n, c, dd]) => { ax.scatter(dd.map(([x, y]) => [x, y, c, 9])); ax.series(dd, { color: U.rgba(c, .5), width: 2.5 }); });
        if (v.run === 'run here') { const r = L2.browserRace(); ax.scatter(r.pts.map(([x, y]) => [x, y, C.n, 13])); d.add(LP.text(`<n>your browser</n>: naive ${r.naiveD} digits ${r.naiveS.toExponential(2)} s; MR, 300 digits ${r.mrS.toExponential(2)} s`, { x: 960, y: 150, size: 34 })); }
        d.play(ax.to({ _draw: 1 }, { dur: .01 }));
      }
    },
    readout: v => { if (v.panel === 'formulas') return `D = ${v.D}: ` + curves.map(([n, c, f]) => `${n} \u2248 10^${f(v.D).toFixed(1)}`).join(' \u00b7 '); if (v.run !== 'run here') return 'Measured on the author\u2019s machine (c05, c05b). Choose \u201crun here\u201d to add your browser\u2019s dots.'; const r = L2.browserRace(); const per = r.naiveS / r.naiveSteps; const Dstar = Math.log10(1 / per); return `your browser: ${(per * 1e9).toFixed(1)} ns per step \u2192 one second at about ${Dstar.toFixed(1)} digits (a full period of 10^D steps)`; },
    reveal: 'On this machine compiled stepping needed 5 s at 9 digits and 13.6 s at 10 digits; a browser loop with exact integer arithmetic is slower, so expect one second near 8 digits. One Miller\u2013Rabin round on 300 digits stays in the milliseconds. <dim>Explorer: explorer/index.html#race</dim>',
  });
});
