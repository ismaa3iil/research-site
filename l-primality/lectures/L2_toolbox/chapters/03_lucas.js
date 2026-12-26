/* Chapter 3 - Lucas: a full period is a confession (beats 3.1 - 3.6, activity "Lucas certificate builder") */
LP.chapter('03_lucas', { title: 'A full period is a confession', subtitle: 'Lucas\u2019s converse of Fermat', kicker: 'Chapter 3' }, s => {
  const { C, util: U, g } = LP; const L2 = LP.L2; const TAU = Math.PI * 2;
  s.card({ hold: .3 });

  /* 3.1 the statement */
  s.title('Lucas\u2019s converse of Fermat');
  s.say('Liars can pass Fermat\u2019s test. {@one}But there is one thing no composite can fake: a full period. {@if}If some base has period exactly n minus one, then n is prime. {@lucas}This is the converse of Fermat\u2019s theorem, due to Lucas.');
  const f1 = LP.tex(String.raw`\exists\,\cb{b}:\ \ \pt{full}{\cL{L}_{\cb{b}}(\cn{n})=\cn{n}-1}\quad\iff\quad \cn{n}\ \text{prime}`, { x: 960, y: 500, size: 84 });
  const liar = LP.text('<bad>a liar can fake</bad>  <L>L</L> | <n>n</n> \u2212 1', { x: 960, y: 330, size: 44 });
  s.play(LP.fadeIn(liar, { from: 'up' }));
  s.play(LP.write(f1, { dur: 1.6 }), { at: 'one', offset: -.2 });
  s.play(LP.to(liar, { opacity: .35 }, { dur: .4 }), LP.indicate(f1.part('full'), { color: C.L, scale: 1.1 }), { at: 'if' });
  const fr = LP.surround(f1, { color: C.L, pad: 30, width: 4 });
  s.play(LP.create(fr, { dur: .8 }), { at: 'lucas' });
  s.badge('PROVED', 'Lucas criterion, toolbox T6');

  /* 3.2 the counting proof: pigeonholes */
  s.say('The proof is counting. {@cyc}The powers of b form a cycle of length L, all of them units. {@phi}There are only phi of n units, and for a composite, phi of n is less than n minus one. {@fit}A cycle of length n minus one cannot fit.');
  s.play(LP.fadeOut(f1, fr, liar, { dur: .5 }));
  s.title('The proof is counting');
  const orb2 = U.orbit(2, 91, 1);       // 1, 2, 4, ..., 46, 1  (period 12)
  const ck = LP.clock({ n: 91, R: 280, x: 470, y: 560, labels: false, dotR: 6 });
  s.play(LP.create(ck, { dur: 1 }));
  s.play(ck.walk(orb2, { per: .3, color: C.base }), { at: 'cyc', offset: -.2 });
  const cy = LP.text(`<base>powers of 2 mod 91: a cycle of length</base> <L>${orb2.length - 1}</L>`, { x: 470, y: 920, size: 34 });
  s.play(LP.fadeIn(cy));
  /* the pigeonholes: 72 unit slots; 90 beads try to fit */
  const pig = (n, cols, rows, slots, beads, x, y) => LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, cw = 58, ch = 58, W = cols * cw, H = rows * ch, x0 = -W / 2, y0 = -H / 2;
    ctx.globalAlpha = A * U.clamp(p._draw * 2); g.panel(ctx, x0 - 16, y0 - 16, W + 32, H + 32, { r: 16, fill: U.rgba(C.phi, .08), stroke: U.rgba(C.phi, .7), width: 3 });
    for (let i = 0; i < slots; i++) { const cx = x0 + (i % cols + .5) * cw, cy2 = y0 + (Math.floor(i / cols) + .5) * ch; ctx.beginPath(); ctx.arc(cx, cy2, 20, 0, TAU); ctx.strokeStyle = U.rgba(C.phi, .6); ctx.lineWidth = 2.5; ctx.stroke(); }
    ctx.globalAlpha = A;
    // beads start on a ghost circle (to the left) and fly into the slots; extra ones spill below
    const gx = p.gx, gy = p.gy, gR = p.gR;
    for (let k = 0; k < beads; k++) {
      const a = -Math.PI / 2 + TAU * k / beads; const sx = gx + gR * Math.cos(a), sy = gy + gR * Math.sin(a);
      const w = U.clamp((p.u * (beads + 18) - k) / 18); const e = LP.ease.inOut(w);
      let tx, ty, col = p.good ? C.L : C.base;
      if (k < slots) { tx = x0 + (k % cols + .5) * cw; ty = y0 + (Math.floor(k / cols) + .5) * ch; }
      else { const j = k - slots; tx = x0 + 40 + (j % 9) * 58; ty = H / 2 + 60 + Math.floor(j / 9) * 50 + 40 * LP.ease.in(U.clamp(p.drop)); col = U.mix(col, C.bad, U.clamp(w * 2 - 1)); }
      const X = sx + (tx - sx) * e, Y = sy + (ty - sy) * e;
      if (p.u > 0 || p.ghost) { ctx.globalAlpha = A * (p.u > 0 ? 1 : p.ghost * .35); g.dot(ctx, X, Y, p.u > 0 ? 16 : 8, col); }
    }
    ctx.globalAlpha = A;
  }, { x, y, w: cols * 58 + 40, h: rows * 58 + 200, u: 0, drop: 0, ghost: 0, good: 0, gx: 470 - x, gy: 560 - y, gR: 330 });
  const box91 = pig(91, 9, 8, 72, 90, 1340, 470);
  const lab91 = LP.tex(String.raw`\ph(\cn{91})=72\ <\ 90`, { x: 1340, y: 160, size: 60 });
  s.play(LP.create(box91, { dur: .8 }), LP.write(lab91), { at: 'phi', offset: -.4 });
  s.play(box91.to({ ghost: 1 }, { dur: .6 }));
  const spill = LP.text('<bad>18 beads have no slot</bad>', { x: 1340, y: 915, size: 36, weight: 600 });
  s.play(box91.to({ u: 1 }, { dur: 3, ease: 'linear' }), { at: 'fit', offset: -.6 });
  s.play(box91.to({ drop: 1 }, { dur: .5 }), LP.fadeIn(spill));
  /* the prime 97: 96 powers of 10 fill 96 slots */
  s.say('Then for ninety-seven: {@fill}the ninety-six powers of ten fill all ninety-six slots exactly.', { lead: .2 });
  s.play(LP.fadeOut(box91, lab91, spill, ck, cy, { dur: .5 }));
  const ck97 = LP.clock({ n: 97, R: 280, x: 470, y: 560, labels: false, dotR: 6 });
  const box97 = pig(97, 12, 8, 96, 96, 1310, 480); box97.set({ gx: 470 - 1310, gy: 560 - 480, gR: 280, good: 1 });
  const lab97 = LP.tex(String.raw`\ph(\cn{97})=96=\cn{97}-1`, { x: 1310, y: 160, size: 60 });
  s.play(LP.create(ck97, { dur: .8 }), LP.create(box97, { dur: .8 }), LP.write(lab97));
  s.play(box97.to({ u: 1 }, { dur: 3, ease: 'linear' }), { at: 'fill', offset: -.3 });
  s.play(LP.indicate(box97, { color: null, scale: 1.03 }));

  /* 3.3 the refined form, Hasse diagram of 96 */
  s.clear();
  s.title('We need not walk the whole cycle');
  s.say('We need not walk the whole cycle. {@cond}It is enough that b to the n minus one is one, while b to the n minus one over q is not one, for each prime q dividing n minus one. {@then}Then the order is no proper divisor.');
  const f3 = LP.tex(String.raw`\cb{b}^{\cn{n}-1}\equiv1,\qquad \cb{b}^{(\cn{n}-1)/q}\not\equiv1\ \ \text{for every prime } q\mid \cn{n}-1\quad\Rightarrow\quad \cL{L}=\cn{n}-1`, { x: 960, y: 220, size: 54 });
  s.play(LP.write(f3, { dur: 2 }));
  const divs = []; for (let b = 0; b <= 1; b++) for (let a = 0; a <= 5; a++) divs.push([a, b]);
  const val = ([a, b]) => 2 ** a * 3 ** b;
  const hx = a => -500 + a * 200, hy = b => 150 - b * 260;
  const nodes = divs.map(d => ({ id: String(val(d)), x: hx(d[0]) + d[1] * 60, y: hy(d[1]), label: String(val(d)) }));
  const edges = []; for (const [a, b] of divs) { if (a < 5) edges.push([String(val([a, b])), String(val([a + 1, b]))]); if (b < 1) edges.push([String(val([a, b])), String(val([a, b + 1]))]); }
  const hasse = LP.graph({ x: 960, y: 640, nodes, edges, r: 40, size: 34, edgeColor: C.faint });
  s.play(LP.create(hasse, { dur: 1.6 }), { at: 'cond', offset: 1.5 });
  const hl = LP.text('<dim>divisors of 96 = 2\u2075\u00b73, an arrow = one more prime factor</dim>', { x: 960, y: 960, size: 32 });
  s.play(LP.fadeIn(hl));
  const below = (d, a0, b0) => d[0] <= a0 && d[1] <= b0;
  s.play(LP.to(hasse.node('48'), { stroke: C.d, fill: U.rgba(C.d, .25) }, { dur: .4 }), LP.to(hasse.node('32'), { stroke: C.d, fill: U.rgba(C.d, .25) }, { dur: .4 }), { at: 'then', offset: -.3 });
  const eUnder = hasse.edges.filter(e => { const A = divs.find(d => String(val(d)) === e.a), Bd = divs.find(d => String(val(d)) === e.b); return (below(A, 4, 1) && below(Bd, 4, 1)) || (below(A, 5, 0) && below(Bd, 5, 0)); });
  s.play(LP.stagger(.04, eUnder.map(e => LP.to(e, { color: C.d }, { dur: .3 }))));
  const mx = LP.text('<d>every proper divisor lies below 48 or below 32</d>', { x: 960, y: 330, size: 36 });
  s.play(LP.fadeIn(mx, { from: 'up' }));

  /* 3.4 a worked certificate for 97 */
  s.say('A worked certificate for ninety-seven, in base ten. {@f}Ninety-six is two to the fifth times three. {@a}Ten to the ninety-six is one. {@b}Ten to the forty-eight is ninety-six, that is minus one, not one. {@c}Ten to the thirty-two is sixty-one, not one. {@p}Ninety-seven is prime.');
  if (NT.modpow(10, 96, 97) !== 1 || NT.modpow(10, 48, 97) !== 96 || NT.modpow(10, 32, 97) !== 61) throw new Error('97 certificate');
  s.play(LP.fadeOut(f3, mx, hl, { dur: .4 }), hasse.to({ x: 1350, y: 420, scale: .72 }, { dur: .9 }));
  const con = LP.console({ x: 470, y: 420, w: 760, h: 330, title: 'certificate for 97, base 10', size: 32 });
  s.play(LP.fadeIn(con, { from: 'left' }));
  const rep97 = NT.expand(97, 10, 96).rep.join(''); if (rep97.length !== 96) throw new Error('1/97');
  const tick = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha; ctx.save(); ctx.beginPath(); ctx.rect(-p.w / 2, -50, p.w, 100); ctx.clip();
    const cw = 34; const off = p.k * cw;
    g.text(ctx, '1/<n>97</n> = 0.', -p.w / 2 + 10, 0, { size: 44, anchor: 'l' });
    for (let i = 0; i < 140; i++) { const x = -p.w / 2 + 210 + i * cw - off; if (x < -p.w / 2 + 200 || x > p.w / 2) continue; const j = i % 96; g.text(ctx, rep97[j], x, 0, { size: 44, font: 'mono', color: i >= 96 ? C.dim : C.L }); }
    ctx.restore(); ctx.globalAlpha = A; g.text(ctx, '<L>period 96</L>', p.w / 2 - 10, 54, { size: 30, anchor: 'r' });
  }, { x: 960, y: 880, w: 1700, h: 140, k: 0 });
  LP.layoutText('1/<n>97</n> = 0.', { size: 44 }); LP.layoutText('<L>period 96</L>', { size: 30 });
  s.play(con.cmd('96 = 2^5 * 3'), { at: 'f', offset: -.3 });
  s.start(LP.fadeIn(tick, { dur: .4 }), tick.to({ k: 100 }, { dur: 9, ease: 'linear' }));
  s.play(con.cmd('10^96 mod 97'), con.print('1', { color: C.L }).delay(.2), { at: 'a', offset: -.5 });
  s.play(con.cmd('10^48 mod 97'), con.print('96  (= -1, not 1)', { color: C.d }).delay(.2), { at: 'b', offset: -.5 });
  s.play(LP.to(hasse.node('48'), { stroke: C.bad, fill: U.rgba(C.bad, .3) }, { dur: .3 }));
  s.play(con.cmd('10^32 mod 97'), con.print('61  (not 1)', { color: C.d }).delay(.2), { at: 'c', offset: -.5 });
  s.play(LP.to(hasse.node('32'), { stroke: C.bad, fill: U.rgba(C.bad, .3) }, { dur: .3 }));
  const rest = nodes.map(n => n.id).filter(id => id !== '96' && id !== '48' && id !== '32');
  s.play(LP.stagger(.03, rest.map(id => LP.to(hasse.node(id), { opacity: .35 }, { dur: .3 }))), LP.to(hasse.edges, { opacity: .3 }, { dur: .4 }));
  s.play(LP.to(hasse.node('96'), { stroke: C.L, fill: U.rgba(C.L, .35), glow: 24 }, { dur: .5 }), { at: 'p', offset: -.4 });
  const stamp = L2.stamp('PRIME \u2014 base 10, 96 = 2\u2075\u00b73', { x: 1350, y: 690, color: C.L, size: 52 });
  s.play(L2.stampIn(stamp));
  s.badge('COMPUTED', 'c02');

  /* 3.5 Pratt's tree */
  s.say('The certificate needs the primes two and three to be prime themselves, {@same}and we can certify those the same way. {@tree}Following the chain down gives a tree of small checks: Pratt\u2019s certificate. {@every}Every prime has a short proof of this kind.');
  s.play(LP.fadeOut(con, hasse, stamp, tick, { dur: .5 }));
  s.title('Pratt\u2019s certificate');
  const tr = LP.tree({ label: '97', color: C.L, children: [{ label: '2', color: C.L }, { label: '3', color: C.L }] }, { x: 760, y: 470, dx: 420, dy: 260, r: 56, size: 50 });
  const n0 = LP.text('<dim>base 10:</dim> 10\u2079\u2076 = 1, 10\u2074\u2078 \u2260 1, 10\u00b3\u00b2 \u2260 1', { x: 1360, y: 340, size: 36 });
  const n2 = LP.text('<dim>2: prime (trivial)</dim>', { x: 550, y: 790, size: 34 });
  const n3 = LP.text('<dim>3, base 2:</dim> 2\u00b9 = 2 \u2260 1, 2\u00b2 = 1', { x: 1060, y: 790, size: 34 });
  s.play(tr.grow({ per: .5 }));
  s.play(LP.fadeIn(n0, n2, n3, { lag: .3, from: 'up' }), { at: 'tree', offset: -.4 });
  s.play(LP.to(Object.values(tr.nodes), { glow: 26, fill: U.rgba(C.L, .25) }, { dur: .6 }), { at: 'every' });
  s.badge('LITERATURE', 'Pratt 1975');

  s.activity({ demoHeight: 500,
    id: 'lucas-builder', title: 'Lucas certificate builder',
    prompt: 'Choose a prime <n>p</n> and a base <base>b</base>. For each prime <i>q</i> of <n>p</n> \u2212 1 the power <base>b</base>^((<n>p</n> \u2212 1)/<i>q</i>) must not be 1. Find the smallest base that certifies <n>97</n>.',
    controls: [
      { type: 'number', id: 'p', label: 'prime <n>p</n>', min: 3, max: 10000, value: 97 },
      { type: 'stepper', id: 'b', label: 'base <base>b</base>', min: 2, max: 60, value: 2 },
    ],
    demo: (d, v) => {
      const p = v.p, b = v.b % p === 0 ? v.b + 1 : v.b;
      if (!NT.isPrime(p)) { const t = LP.text(`<n>${p}</n> is not prime: ${NT.factorString(p)}. Lucas certifies only primes.`, { x: 960, y: 540, size: 52 }); d.play(LP.fadeIn(t)); return; }
      const rec = (q, depth) => { if (q < 3) return { label: String(q), color: C.L }; const qs = NT.factor(q - 1).map(x => x[0]); const g0 = depth === 0 ? b : NT.primitiveRoot(q); const ok = qs.every(r => NT.modpow(g0, (q - 1) / r, q) !== 1); return { label: depth === 0 ? `${q} (b=${g0})` : `${q} (${g0})`, color: ok ? C.L : C.bad, children: depth < 3 ? qs.map(r => rec(r, depth + 1)) : [] }; };
      const spec = rec(p, 0); const tr2 = LP.tree(spec, { x: 960, y: 520, dx: 300, dy: 240, r: 64, size: 48 }); tr2.fit(1800, 900); d.play(tr2.grow({ per: .35 }));
    },
    readout: v => {
      const p = v.p, b = v.b; if (!NT.isPrime(p)) return `<bad>${p} is composite</bad>`;
      if (b % p === 0) return 'b is a multiple of p';
      const qs = NT.factor(p - 1); const parts = qs.map(([q]) => { const x = NT.modpow(b, (p - 1) / q, p); return `q = ${q}: ${b}^${(p - 1) / q} mod ${p} = ${x === 1 ? '<bad>1</bad>' : '<L>' + x + '</L>'}`; });
      const ok = qs.every(([q]) => NT.modpow(b, (p - 1) / q, p) !== 1);
      return `${p} \u2212 1 = ${NT.factorString(p - 1)} \u00b7 ` + parts.join(' \u00b7 ') + ' \u2192 ' + (ok ? `<L>period ${p - 1}: ${p} is prime</L>` : `<bad>${b} is not a primitive root; try another base</bad>`);
    },
    check: { label: 'Smallest base that certifies 97:', answer: 5, right: 'Yes: 5 is the least primitive root of 97 (base 10 also works).', wrong: 'Not the smallest: try the bases 2, 3, 4, 5, ... with p = 97.' },
    reveal: '5 (2, 3 and 4 fail the test for q = 2 or q = 3); base 10 also certifies 97. <dim>Explorer: explorer/index.html#bench&n=97</dim>',
  });

  /* 3.6 the suspect is far from confessing */
  s.say('Remember the confession: {@one}index one, a full period, proves primality. {@sus}Our suspect, with period seven, is very far from confessing. {@idx}Its index is {s:158 730|one hundred fifty-eight thousand seven hundred thirty}. {@less}We need tools that work with less.');
  s.clear();
  s.title('The suspect does not confess');
  const fd = LP.tex(String.raw`\cd{d}=\frac{\cn{n}-1}{\cL{L}}=1\ \Rightarrow\ \text{prime}`, { x: 1220, y: 300, size: 76 });
  s.play(LP.write(fd, { dur: 1.2 }), { at: 'one', offset: -.4 });
  if ((1111111 - 1) / 7 !== 158730 || NT.period(1111111) !== 7) throw new Error('suspect index');
  const fs2 = LP.tex(String.raw`\cd{d}=\frac{\cn{1\,111\,111}-1}{\cL{7}}`, { x: 1000, y: 580, size: 76 });
  const cnt = LP.counter({ x: 1570, y: 580, value: 1, size: 96, color: C.d, prefix: '= ' });
  const cf = L2.caseFile(2, { add: true, x: 262 });
  s.play(cf.show(), LP.write(fs2, { dur: 1 }), { at: 'sus', offset: -.3 });
  s.play(LP.fadeIn(cnt), LP.count(cnt, 158730, { dur: 2.2, ease: 'in' }), { at: 'idx', offset: -.6 });
  s.badge('COMPUTED', 'c04');
  s.play(cf.add());
  s.play(LP.indicate(cnt, { color: C.d, scale: 1.08 }), { at: 'less' });
});
