/* Addition to instrument 5 (toolbox bench), 2026-12-26: exact liar counts by formula and the one-sixth bound
   (toolbox paper, arXiv8, Theorem 5.11 and Remark "fewer ladders"). EX.sixthPanel(n, fm, fn, primality, P) returns
   a panel; the bench calls it after the q-ladder panel. Counts from NT.liarCounts (checked against direct
   enumeration in shared/test_nt.mjs). */
(function () {
  'use strict';
  const { h, C } = EX;
  EX.sixthPanel = function (n, fm, fn, pr, P) {
    const p = h('div', { class: 'sixth' });
    const go = v => EX.go('bench', { n: v, b: P.b, bases: P.bases });
    const worst = h('div', { class: 'row', style: { gap: '6px', margin: '4px 0 8px' } }, h('span', { class: 'dim' }, 'worst cases:'),
      [[9, '9 (1/3)'], [15, '15 (1/4)'], [25, '25 (1/5)'], [21, '21 (= 1/6)'], [91, '91 (strong 1/4)'], [653333, '653 333 (0.16524)']].map(([v, t]) => h('button', { class: 'chip on', 'data-worst': v, onclick: () => go(v) }, t)));
    p.appendChild(worst);
    p.appendChild(h('p', { html: 'Theorem (one-sixth bound) <span class="badge PROVED">PROVED</span>: for an odd composite N with k distinct primes p<sub>i</sub> and g = gcd(p<sub>i</sub> \u2212 1), the bases b mod N that pass <b>every</b> q-ladder are counted exactly by A(N) = \u03a3<sub>L | g</sub> \u03c6(L)<sup>k</sup>, and A(N) \u2264 \u03c6(N)/6 except for N = 9, 15, 25 (shares 1/3, 1/4, 1/5); equality only at N = 21. With three or more primes A(N) \u2264 \u03c6(N)/24 (equality only at 105). The strong test alone has the sharp bound \u03c6(N)/4 <span class="badge LITERATURE">LITERATURE</span> (Monier 1980, Rabin 1980; attained at 91, 703, 1891, 8911). The family N = (2r+1)(6r+1) (r, 2r+1, 6r+1 prime) has share (1/6)(1 \u2212 2/r + 2/r<sup>2</sup>), so 1/6 cannot be improved.' }));
    if (!fm.complete || !fn.complete) { p.appendChild(h('p', { class: 'dim' }, 'The counts need the factorizations of n and n \u2212 1; not finished within the time limit.')); return EX.panel('How many bases lie? The one-sixth bound', 'exact counts by formula', p); }
    if (pr.prime) { p.appendChild(h('p', { html: 'n is prime: every one of the \u03c6(n) = n \u2212 1 units passes every test. The counts below are about composite numbers \u2014 try a worst case.' })); return EX.panel('How many bases lie? The one-sixth bound', 'exact counts by formula', p); }
    let r; try { r = NT.liarCounts(n); } catch (e) { p.appendChild(h('div', { class: 'err' }, e.message)); return EX.panel('How many bases lie? The one-sixth bound', null, p); }
    const rows = [['Fermat liars', r.fermat, r.shares.fermat, C.n]];
    r.firstK.forEach((a, i) => rows.push([i === 0 ? 'strong (2-ladder)' : `first ${i + 1} ladders (+${EX.short(r.qs[i], 6)})`, a, r.shares.firstK[i], i === 0 ? C.base : C.L]));
    if (rows.length > 9) rows.splice(8, rows.length - 9);
    const c = EX.canvas(520, 56 + 24 * rows.length, { fit: true, pad: 28 }); p.appendChild(c.el);
    const draw = () => { const { ctx, w: W } = c; c.clear(); const x0 = 175, W2 = W - x0 - 150; const top = 26; const SMAX = 0.5;
      const fx = s => x0 + W2 * Math.min(1, s / SMAX);
      rows.forEach(([lab, v, s, col], i) => { const y = top + 24 * i; EX.text(ctx, lab, x0 - 8, y + 12, { size: 12, align: 'right', color: C.text });
        ctx.fillStyle = '#1d2a45'; ctx.fillRect(x0, y, W2, 16); ctx.fillStyle = col; ctx.fillRect(x0, y, Math.max(2, fx(s) - x0), 16); if (s > SMAX) EX.text(ctx, '\u25b6 ' + (s * 100).toFixed(0) + ' %', x0 + W2 - 4, y + 12, { size: 11, align: 'right', color: '#000' });
        EX.text(ctx, `${NT.group(v)}  (${(100 * s).toFixed(s < 0.001 ? 4 : 2)} %)`, x0 + W2 + 6, y + 12, { size: 12, mono: true, color: C.text }); });
      const refs = [[1 / 4, '1/4 strong'], [1 / 6, '1/6 all ladders']]; if (r.k >= 3) refs.push([1 / 24, '1/24']);
      refs.forEach(([t, lab], ri) => { const x = fx(t); ctx.strokeStyle = '#fff'; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, top - 8); ctx.lineTo(x, top + 24 * rows.length - 6); ctx.stroke(); ctx.setLineDash([]);
        const yl = ri === 1 ? top + 24 * rows.length + 8 : top - 12; EX.text(ctx, lab, x + 3, yl, { size: 11, color: C.dim, align: ri === 2 ? 'right' : 'left' }); });
      EX.text(ctx, 'share of the \u03c6(n) units (linear scale 0 \u2026 1/2)', x0, top + 24 * rows.length + 26, { size: 11, color: C.dim }); };
    draw(); c.onresize = draw;
    const exc = r.bound && r.bound.text.startsWith('exception');
    p.appendChild(h('p', { class: 'sixth-result', html: `n = ${EX.facHTML(r.factors)}: k = ${r.k}, g = ${NT.group(r.g)}, \u03c6(n) = ${NT.group(r.phi)}. ` +
      `All-ladder liars A(n) = <b>${NT.group(r.all)}</b> = \u03a3<sub>L | ${NT.group(r.g)}</sub> \u03c6(L)<sup>${r.k}</sup> = ${NT.group(r.sumFormula)}, share <b>${r.shares.all.toPrecision(5)}</b>` +
      (exc ? ` \u2014 <span class="c-comp">one of the three exceptions</span> (${r.bound.text.replace('exception: ', '')}).` : ` \u2264 ${r.k >= 3 ? '1/24' : '1/6'}` + (6 * r.shares.all > 0.999999 && 6 * r.shares.all < 1.000001 ? ' (equality: the extremal case)' : '') + '.') +
      ` Strong liars ${NT.group(r.strong)}, share ${r.shares.strong.toPrecision(4)} (\u2264 1/4).` + (r.shares.strong > 0 ? ` The ladders remove ${(100 * (1 - r.shares.all / r.shares.strong)).toFixed(1)} % of the strong liars.` : '') +
      ` With m random bases all lying: at most ${exc ? r.shares.all.toPrecision(3) : '(1/6)'}<sup>m</sup> instead of (1/4)<sup>m</sup>.` }));
    p.appendChild(h('p', { class: 'dim', html: 'Formula for the first ladders: A<sub>Q</sub>(N) = \u220f<sub>q\u2208Q</sub>(1 + \u03a3<sub>j\u2264v<sub>q</sub>(g)</sub> \u03c6(q<sup>j</sup>)<sup>k</sup>) \u00b7 \u220f<sub>q\u2209Q</sub> \u220f<sub>i</sub> q<sup>min(v<sub>q</sub>(N\u22121), v<sub>q</sub>(p<sub>i</sub>\u22121))</sup>; Q = {} gives the Fermat liars, Q = {2} Monier\u2019s strong liars.' }));
    return EX.panel('How many bases lie? The one-sixth bound', 'exact counts by formula', p);
  };
})();
