/* Instrument 6: repunits and cyclotomic factors — primes by period in base 10 (Phi_k(10)), the factor tree of
   b^k - 1, unique-period primes, composite divisors of Phi_k(10) as base-10 pseudoprimes, the polynomials Phi_k. */
(function () {
  'use strict';
  const { h, C } = EX;
  EX.register({
    id: 'cyclo', short: 'Repunits & \u03a6\u2096', title: 'Repunits and cyclotomic factors', subtitle: 'the dictionary period \u2192 primes',
    defaults: { k: '12', b: '10', p: '', poly: '105' },
    mount(root, P) {
      const X_alpha = EX.alpha;
      const D = EX.data().cyclo10; const save = () => EX.setHash(P);
      root.appendChild(EX.guide('cyclo', [
        'A prime p \u2224 10 has period k in base 10 exactly when p divides 10<sup>k</sup> \u2212 1 = 9\u00b7R<sub>k</sub> but no 10<sup>j</sup> \u2212 1 with j < k. Splitting x<sup>k</sup> \u2212 1 = \u220f<sub>d | k</sub> \u03a6<sub>d</sub>(x) sorts these primes: the primes of period exactly k are the prime factors of \u03a6<sub>k</sub>(10) that do not divide k <span class="badge PROVED">PROVED</span>. By the theorem of Bang and Zsigmondy every k has at least one such prime in base 10 <span class="badge LITERATURE">LITERATURE</span>.',
        'Kamada\u2019s tables (on the web) are exactly this dictionary for base 10: for each k the factorization of \u03a6<sub>k</sub>(10) into proved primes, probable primes and unfactored composite cofactors. The table here is recomputed and verified on this machine; nothing is copied. A composite divisor N of \u03a6<sub>k</sub>(10) coprime to 10k has period k on every divisor: it is a base-10 pseudoprime and even an overpseudoprime, so base-10 tests can never expose it.'],
        [['k = 12', { k: 12 }], ['k = 7: 239 and 4649', { k: 7 }], ['k = 13', { k: 13 }], ['k = 42', { k: 42 }], ['2^k \u2212 1 with k = 36', { b: 2, k: 36 }], ['\u03a6\u2081\u2080\u2085 has a \u22122', { poly: 105 }], ['\u03a6\u2083\u2088\u2085', { poly: 385 }], ['period of 9091', { p: 9091 }]]));
      const top = h('div', { class: 'grid g12' }); root.appendChild(top);
      const tablePanel = h('div'), treePanel = h('div'); top.appendChild(tablePanel); top.appendChild(treePanel);
      const low = h('div', { class: 'grid g2', style: { marginTop: '12px' } }); root.appendChild(low); const pspPanel = h('div'), polyPanel = h('div'); low.appendChild(pspPanel); low.appendChild(polyPanel);
      // ---------------------------------------------------------------- the table
      if (!D) tablePanel.appendChild(EX.panel('Primes by period in base 10', null, h('div', { class: 'err' }, 'data/cyclo10.js not loaded')));
      else {
        const fP = EX.field('period of the prime p', P.p, { width: 150, onChange: v => { P.p = v; save(); periodOf(); } }); const pOut = h('div', { class: 'statusline' });
        const onlyUnique = h('input', { type: 'checkbox', onchange: () => fill() });
        const tb = h('table', { class: 'data' }); const sc = h('div', { class: 'scroll', style: { maxHeight: '560px' } }, tb);
        const nComplete = D.entries.filter(e => e.complete).length;
        tablePanel.appendChild(EX.panel('Primes of period k in base 10', `\u03a6_k(10), k = 1 \u2026 ${D.entries.length}`, h('div', { class: 'controls' }, fP, h('label', { class: 'dim' }, onlyUnique, ' only k with a unique-period prime')), pOut, sc,
          h('p', { class: 'dim', html: `${nComplete} of ${D.entries.length} values completely factored here (time limit 45 s each); every listed prime is proved (13 strong tests below 3.3\u00b710<sup>24</sup>, else an N\u22121 certificate) or marked prp. C<sub>m</sub>: an unfactored part with m digits, composite because it fails a strong test. Yellow: primes of period k; grey: intrinsic factors dividing k. <span class="badge COMPUTED">COMPUTED</span>` })));
        const uniq = e => e.complete && e.primes.filter(p => p.primitive).length === 1 && e.primes.find(p => p.primitive).e === 1;
        function fill() {
          EX.clear(tb); tb.appendChild(h('tr', null, h('th', null, 'k'), h('th', null, 'digits'), h('th', null, 'primes of period k (and intrinsic factors)')));
          for (const e of D.entries) { if (onlyUnique.checked && !uniq(e)) continue;
            const cells = e.primes.map(p => `<span style="color:${p.primitive ? C.n : C.dim}" title="${p.status}, ${p.digits} digits">${EX.short(p.p, 10)}${p.e > 1 ? '<sup>' + p.e + '</sup>' : ''}${p.status === 'probable' ? '<sub>prp</sub>' : ''}</span>`);
            if (e.cofactor) cells.push(`<span class="c-comp" title="${e.cofactor.test}">${e.cofactor.composite ? 'C' : 'P?'}<sub>${e.cofactor.digits}</sub></span>`);
            tb.appendChild(h('tr', { class: 'click' + (String(e.k) === String(P.k) && String(P.b) === '10' ? ' hl' : ''), onclick: () => { P.k = String(e.k); P.b = '10'; fk.input.value = P.k; fb.input.value = '10'; save(); fill(); tree(); } }, h('td', { class: 'c-L' }, String(e.k)), h('td', null, String(e.digits)), h('td', { html: cells.join(' \u00b7 ') + (uniq(e) ? ' <span class="badge COMPUTED">unique</span>' : '') }))); }
        }
        function periodOf() { const pv = EX.parse(P.p); if (!P.p) { pOut.textContent = ''; return; } if (!pv.ok) { pOut.textContent = pv.err; return; }
          const p = pv.v; if (!NT.isPrime(p)) { pOut.innerHTML = `${p} is not prime: its period is the lcm of the periods of its prime-power factors.`; return; }
          if (p === 2n || p === 5n) { pOut.textContent = 'p divides 10: 1/p terminates.'; return; }
          const k = NT.order(10, p); pOut.innerHTML = `ord<sub>${p}</sub>(10) = <b class="c-L">${k}</b>: 1/${p} has period ${k}; p is a primitive prime factor of \u03a6<sub>${k}</sub>(10)` + (Number(k) <= D.entries.length ? ' (row highlighted).' : '.') + ` Index (p\u22121)/k = ${NT.B(p - 1n) / NT.B(k)}.`;
          if (Number(k) <= D.entries.length) { P.k = String(k); P.b = '10'; save(); fill(); tree(); } }
        var fillTable = fill; var periodOfP = periodOf;
      }
      // ---------------------------------------------------------------- the factor tree
      const fb = EX.field('base b', P.b, { width: 60, onChange: v => { P.b = v; save(); tree(); } }); const fk = EX.field('k', P.k, { width: 70, onChange: v => { P.k = v; save(); tree(); } });
      const tc = EX.canvas(760, 420, { fit: true, aspect: 0.55, pad: 28 }); const tInfo = h('div');
      treePanel.appendChild(EX.panel('The factor tree of b^k \u2212 1', 'x^k \u2212 1 = \u220f \u03a6_d(x) over d | k', h('div', { class: 'controls' }, fb, fk, EX.button('Draw', () => { P.b = fb.input.value; P.k = fk.input.value; save(); tree(); })), tc.el, tInfo));
      let treeData = null, tok = 0;
      async function tree() {
        const b = Number(P.b), k = Number(P.k); EX.clear(tInfo);
        if (!(b >= 2 && b <= 1000 && k >= 1 && k <= 400)) { tInfo.appendChild(h('div', { class: 'err' }, 'b in 2..1000, k in 1..400')); return; }
        const my = ++tok; tInfo.appendChild(h('div', { class: 'dim' }, 'factoring \u2026'));
        let pat;
        if (b === 10 && D && NT.divisors(k).every(d => d <= D.entries.length)) pat = NT.divisors(k).map(d => { const e = D.entries[d - 1]; return { d, digits: e.digits, factors: e.primes.map(p => ({ p: p.p, e: p.e, primitive: p.primitive, status: p.status })), cofactors: e.cofactor ? [e.cofactor] : [], complete: e.complete, fromTable: true }; });
        else { try { pat = await EX.nt('cycloPattern', b, k, { timeMs: 1500 }); } catch (e) { EX.clear(tInfo); tInfo.appendChild(h('div', { class: 'err' }, e.message)); return; } }
        if (my !== tok) return; treeData = { b, k, pat }; drawTree();
        EX.clear(tInfo);
        const last = pat[pat.length - 1];
        tInfo.appendChild(h('p', { html: `${b}<sup>${k}</sup> \u2212 1 = ` + pat.map(x => `\u03a6<sub>${x.d}</sub>(${b})`).join(' \u00b7 ') + `. Primes of period exactly ${k} in base ${b}: <span class="c-n">${(last.factors.filter(f => f.primitive).map(f => EX.short(f.p, 10)).join(', ')) || '(none found yet)'}</span>` + (last.complete ? '' : ', and the unfactored part') + '. Grey primes divide k (intrinsic factors); every other prime factor of \u03a6<sub>d</sub>(b) has period d.' + (pat.some(x => x.fromTable) ? ' (from the verified table)' : ' (factored live, 1.5 s per value)') }));
      }
      function drawTree() {
        if (!treeData) return; const { ctx, w: W, h: H } = tc; tc.clear(); const { b, k, pat } = treeData;
        const rootY = 30, midY = H * 0.36, leafY = H * 0.6;
        EX.text(ctx, `${b}^${k} \u2212 1`, W / 2, rootY, { align: 'center', size: 18, color: C.text, mono: true });
        const n = pat.length; const colW = W / n;
        pat.forEach((x, i) => { const cx = colW * (i + 0.5);
          ctx.strokeStyle = '#33476f'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(W / 2, rootY + 8); ctx.lineTo(cx, midY - 18); ctx.stroke();
          ctx.fillStyle = x.d === k ? X_alpha(C.L, 0.22) : '#1a2744'; ctx.strokeStyle = x.d === k ? C.L : '#33476f'; const bw = Math.min(colW - 6, 90); ctx.fillRect(cx - bw / 2, midY - 18, bw, 34); ctx.strokeRect(cx - bw / 2, midY - 18, bw, 34);
          EX.text(ctx, '\u03a6' + x.d, cx, midY - 2, { align: 'center', size: n > 12 ? 11 : 14, color: C.L, mono: true }); EX.text(ctx, (x.digits || String(x.value || '').length) + ' dig.', cx, midY + 12, { align: 'center', size: 10, color: C.dim });
          const leaves = x.factors.map(f => ({ t: EX.short(f.p, 5) + (f.e > 1 ? '^' + f.e : ''), c: f.primitive ? C.n : C.dim })).concat(x.cofactors.map(c => ({ t: 'C' + (c.digits || String(c).length), c: C.comp })));
          leaves.slice(0, 8).forEach((lf, j) => { const y = leafY + j * 18; ctx.strokeStyle = '#26365a'; ctx.beginPath(); ctx.moveTo(cx, midY + 16); ctx.lineTo(cx, y - 12); ctx.stroke(); EX.text(ctx, lf.t, cx, y, { align: 'center', size: n > 12 ? 9.5 : 12, color: lf.c, mono: true }); });
          if (leaves.length > 8) EX.text(ctx, '+' + (leaves.length - 8), cx, leafY + 8 * 18, { align: 'center', size: 10, color: C.dim });
        });
      }
      tc.onresize = drawTree;
      if (D) { fillTable(); periodOfP(); }
      tree();
      // ---------------------------------------------------------------- pseudoprimes from cyclotomic values
      {
        const box = h('div');
        pspPanel.appendChild(EX.panel('Why a known period is not a primality test', 'divisors of \u03a6_k(10) imitate primes', box));
        if (D) {
          const ex = []; for (const e of D.entries) { const pr = e.primes.filter(p => p.primitive); if (pr.length >= 2 && ex.length < 10 && e.k > 2) { const N = NT.B(pr[0].p) * NT.B(pr[1].p); ex.push({ k: e.k, N, f: pr[0].p + ' \u00b7 ' + pr[1].p }); } }
          const big = D.entries.filter(e => e.cofactor && e.cofactor.composite && e.cofactor.value).slice(0, 4);
          box.appendChild(h('p', { html: 'If N | \u03a6<sub>k</sub>(10) and gcd(N, 10k) = 1, every divisor D > 1 of N has period exactly k, so N \u2261 1 (mod k): N passes the Fermat test, the strong test and every Midy and q-ladder test in base 10, prime or not <span class="badge PROVED">PROVED</span> (toolbox: primitive cyclotomic factors are prime or overpseudoprime). Products of two primes of the same period:' }));
          box.appendChild(h('table', { class: 'data' }, h('tr', null, h('th', null, 'k'), h('th', null, 'N = p\u00b7q'), h('th', null, 'period of N'), h('th', null, 'Fermat 10'), h('th', null, 'strong 10'), h('th', null, 'strong 2')),
            ex.map(x => h('tr', { class: 'click', title: x.f, onclick: () => EX.go('bench', { n: String(x.N), b: 10, bases: '10,2' }) }, h('td', { class: 'c-L' }, String(x.k)), h('td', { class: 'c-n' }, EX.short(x.N, 10)), h('td', null, String(NT.order(10, x.N))), h('td', null, NT.fermatTest(x.N, 10) ? 'pass' : 'fail'), h('td', null, NT.strongTest(x.N, 10) ? 'pass' : 'fail'), h('td', { class: NT.strongTest(x.N, 2) ? '' : 'c-comp' }, NT.strongTest(x.N, 2) ? 'pass' : 'fail')))));
          if (big.length) { box.appendChild(h('p', { html: 'The unfactored cofactors of the table behave the same way: they are known to be composite only because an independent base catches them.' }));
            box.appendChild(h('table', { class: 'data' }, h('tr', null, h('th', null, 'k'), h('th', null, 'cofactor'), h('th', null, 'Fermat 10'), h('th', null, 'strong 10'), h('th', null, 'strong 2')), big.map(e => { const N = NT.B(e.cofactor.value); return h('tr', null, h('td', { class: 'c-L' }, String(e.k)), h('td', null, 'C' + e.cofactor.digits), h('td', null, NT.fermatTest(N, 10) ? 'pass' : 'fail'), h('td', null, NT.strongTest(N, 10) ? 'pass' : 'fail'), h('td', { class: NT.strongTest(N, 2) ? '' : 'c-comp' }, NT.strongTest(N, 2) ? 'pass' : 'fail: composite')); }))); }
          box.appendChild(h('p', { class: 'dim', html: 'What the known period still gives: F<sub>L</sub> | N\u22121 with F<sub>L</sub> \u2264 k, so Pocklington certifies a factor N only up to about k<sup>2</sup> (k<sup>3</sup> with the cube-root test). Example of the toolbox paper: 856813 | \u03a6<sub>71401</sub>(10) is proved prime by its period; the 18-digit factor on the same line is not. Click a row to open it on the bench.' }));
        }
      }
      // ---------------------------------------------------------------- cyclotomic polynomials
      {
        const fpoly = EX.field('k', P.poly, { width: 70, onChange: v => { P.poly = v; save(); drawPoly(); } });
        const pc = EX.canvas(560, 240, { fit: true, aspect: 0.42, pad: 28 }); const pInfo = h('div', { class: 'formula', style: { maxHeight: '120px', overflow: 'auto' } });
        polyPanel.appendChild(EX.panel('The cyclotomic polynomial \u03a6_k(x)', 'coefficients, constant term first', h('div', { class: 'controls' }, fpoly, EX.button('\u2190', () => { P.poly = String(Math.max(1, +P.poly - 1)); fpoly.input.value = P.poly; save(); drawPoly(); }, 'small'), EX.button('\u2192', () => { P.poly = String(+P.poly + 1); fpoly.input.value = P.poly; save(); drawPoly(); }, 'small')), pc.el, pInfo));
        function drawPoly() { const k = Math.max(1, Math.min(3000, +P.poly || 1)); const c = NT.cycloPoly(k); const { ctx, w: W, h: H } = pc; pc.clear(); const mx = Math.max(1, ...c.map(Math.abs));
          const box = [40, 14, W - 54, H - 44]; const { fx, fy } = EX.axes(ctx, box, [-0.5, c.length - 0.5], [-mx, mx], { yticks: [[-mx, String(-mx)], [0, '0'], [mx, String(mx)]], xticks: [[0, '0'], [c.length - 1, String(c.length - 1)]], xlabel: 'power of x (degree \u03c6(k) = ' + (c.length - 1) + ')' });
          const bw = Math.max(1, (fx(1) - fx(0)) * 0.7);
          c.forEach((a, i) => { if (!a) return; ctx.fillStyle = Math.abs(a) > 1 ? C.d : a > 0 ? C.base : C.lam; const y0 = fy(0), y = fy(a); ctx.fillRect(fx(i) - bw / 2, Math.min(y, y0), bw, Math.abs(y - y0)); });
          const big = c.filter(a => Math.abs(a) > 1).length;
          pInfo.innerHTML = `\u03a6<sub>${k}</sub>(x) = ${c.length <= 120 ? NT.cycloString(k).replace(/x\^(\d+)/g, 'x<sup>$1</sup>') : '(degree ' + (c.length - 1) + ')'}<br>` + `largest |coefficient| = ${mx}` + (big ? ` (${big} coefficients of absolute value > 1, orange)` : '; all coefficients are 0, 1 or \u22121 (true for every k < 105)') + `. \u03a6<sub>${k}</sub>(10) = ${EX.short(NT.cycloValue(k, 10), 20)}.`; }
        pc.onresize = drawPoly; drawPoly();
      }
    },
  });
})();
