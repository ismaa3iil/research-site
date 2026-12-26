/* Instrument 5: the primality toolbox bench — Fermat, strong test trace, generalized Miller-Rabin q-ladders in
   several bases (the "rescue"), Lucas, Pocklington builder with the BLS cube-root test, the period route
   (F_L, g_q), total Midy, the forced-modulus accumulator, and a verdict panel that says what has been proved. */
(function () {
  'use strict';
  const { h, C } = EX;
  EX.register({
    id: 'bench', short: 'Toolbox bench', title: 'The primality toolbox bench', subtitle: 'what a known period proves, and what it does not',
    defaults: { n: '3277', b: '2', bases: '2,3', off: '' },
    mount(root, P) {
      const save = () => EX.setHash(P);
      root.appendChild(EX.guide('bench', [
        'Type a number <span class="c-n">n</span> and a base <span class="c-b">b</span>. Every panel is one tool of the toolbox paper. A test that <b>fails</b> proves that n is composite. A test that <b>passes</b> proves nothing by itself \u2014 a pseudoprime passes too. Only the certificate panels (Lucas, Pocklington, the cube-root test, the forced modulus) can prove that n is prime, and they need a factored part of n\u22121.',
        'The <b>q-ladders</b> generalize the Miller\u2013Rabin test from q = 2 to every prime q | n\u22121: write n\u22121 = q<sup>s</sup>t and climb y<sub>0</sub> = b<sup>t</sup>, y<sub>i+1</sub> = y<sub>i</sub><sup>q</sup>. A prime must reach 1 either at once or right after a y<sub>i</sub> with \u03a6<sub>q</sub>(y<sub>i</sub>) \u2261 0 (the analogue of \u22121): this is the generalized Midy property. Several bases and all q together are the "rescue" of the period test.'],
        [['3277 = 29\u00b7113 (strong psp(2))', { n: 3277, b: 2 }], ['2047 = 23\u00b789 (overpseudoprime)', { n: 2047, b: 2 }], ['341', { n: 341, b: 2 }], ['561', { n: 561, b: 2 }], ['1459 (q-Midy proves it)', { n: 1459, b: 2 }], ['71, base 20 (cube root)', { n: 71, b: 20 }], ['856813 (Kamada, period 71401)', { n: 856813, b: 10 }], ['13, base 2', { n: 13, b: 2 }], ['a 40-digit prime', { n: 'nextprime(10^39)', b: 2 }], ['5173601 (survives 2 and 3)', { n: 5173601, b: 2, bases: '2,3' }], ['2^61-1', { n: '2^61-1', b: 3 }]]));
      const fN = EX.field('n', P.n, { width: 300, onChange: v => { P.n = v; run(); } });
      const fB = EX.field('base b', P.b, { width: 80, onChange: v => { P.b = v; run(); } });
      const fBs = EX.field('bases for the rescue', P.bases, { width: 120, onChange: v => { P.bases = v; run(); } });
      const status = h('span', { class: 'dim' });
      root.appendChild(h('div', { class: 'controls' }, fN, fB, fBs, EX.button('Run the bench', () => { P.n = fN.input.value; P.b = fB.input.value; P.bases = fBs.input.value; run(); }, 'primary'), status));
      const out = h('div'); root.appendChild(out);
      let token = 0;
      async function run() {
        const pn = EX.parse(P.n), pb = EX.parse(P.b); EX.clear(out);
        if (!pn.ok || !pb.ok) { out.appendChild(h('div', { class: 'err' }, (pn.err || pb.err))); return; }
        const n = pn.v, b = pb.v; if (n < 5n || n % 2n === 0n) { out.appendChild(h('div', { class: 'err' }, 'odd n \u2265 5')); return; }
        if (n.toString().length > 150) { out.appendChild(h('div', { class: 'err' }, 'n up to 150 digits')); return; }
        save(); const my = ++token; status.textContent = 'factoring n \u2212 1 and n \u2026';
        let fm, fn;
        try { [fm, fn] = await Promise.all([EX.nt('factorPartial', String(n - 1n), { timeMs: 8000 }), EX.nt('factorPartial', String(n), { timeMs: 8000 })]); } catch (e) { status.textContent = e.message; return; }
        if (my !== token) return; status.textContent = '';
        if (fm.complete) NT.rememberFactorization(n - 1n, fm.factors); if (fn.complete) NT.rememberFactorization(n, fn.factors);
        render(n, b, fm, fn);
      }
      const box = (v, n, cls) => { const s = String(v); const isOne = v === 1n || v === 1, isM1 = NT.B(v) === n - 1n; return h('span', { class: 'pill', style: { borderColor: isOne ? C.L : isM1 ? C.base : cls ? C.comp : '#33476f', color: isOne ? C.L : isM1 ? C.base : C.text } }, isOne ? '1' : isM1 ? '\u22121' : EX.short(s, 5)); };
      function render(n, b, fm, fn) {
        const m = n - 1n; const facts = []; let single = null; // {status, text, kind: 'prime'|'comp'|'info'}
        const nPrimeKnown = NT.primality(n);
        const grid = h('div', { class: 'grid g2' }); out.appendChild(grid); const L = h('div', { class: 'grid' }), R = h('div', { class: 'grid' }); grid.appendChild(L); grid.appendChild(R);
        const coprime = NT.gcd(n, b) === 1n || NT.gcd(n, b) === 1;
        // ---- 1. Fermat and the strong test
        {
          const p = h('div');
          if (!coprime) { p.appendChild(h('p', { html: `gcd(${b}, n) = ${NT.gcd(n, b)} > 1: <span class="c-comp">a proper factor</span>.` })); facts.push({ s: 'PROVED', t: `n is composite: gcd(${b}, n) = ${NT.gcd(n, b)}`, k: 'comp' }); }
          else {
            const tr = NT.strongTrace(n, b);
            p.appendChild(h('p', { html: `b<sup>n\u22121</sup> mod n = <span class="mono">${EX.short(NT.modpow(b, m, n), 10)}</span> ` + (tr.fermat ? '\u2014 passes Fermat.' : '\u2014 <span class="c-comp">fails: n is composite</span> <span class="badge PROVED">PROVED</span>') }));
            p.appendChild(h('p', { class: 'dim', html: `n \u2212 1 = 2<sup>${tr.s}</sup> \u00b7 ${EX.short(tr.t, 10)}. The strong test squares b<sup>t</sup> ${tr.s} times:` }));
            p.appendChild(h('div', { class: 'row' }, tr.seq.map((v, i) => [h('span', { class: 'dim mono' }, i === 0 ? 'b^t' : ''), box(v, n), i < tr.seq.length - 1 ? h('span', { class: 'dim' }, '\u2192\u00b2') : null])));
            p.appendChild(h('p', { html: tr.pass ? `Passes (${tr.explain}). ` + (nPrimeKnown.prime ? '' : 'n is a <span class="c-comp">strong pseudoprime</span> to base ' + b + '.') : `<span class="c-comp">Fails</span>: ${tr.explain}. n is composite <span class="badge PROVED">PROVED</span>` + (tr.leak ? `; the square root of 1 leaks the factor gcd(x \u2212 1, n) = <b>${tr.leak}</b>.` : '.') }));
            if (!tr.fermat) facts.push({ s: 'PROVED', t: `n is composite: ${b}^(n\u22121) \u2262 1 (Fermat)`, k: 'comp' });
            else if (!tr.pass) facts.push({ s: 'PROVED', t: `n is composite: the strong test to base ${b} fails` + (tr.leak ? ` (factor ${tr.leak})` : ''), k: 'comp' });
            else facts.push({ s: 'COMPUTED', t: `n passes the Fermat and strong tests to base ${b}: prime or strong pseudoprime (no proof)`, k: 'info' });
          }
          L.appendChild(EX.panel('Fermat and Miller\u2013Rabin', 'base ' + b, p));
        }
        // ---- 2. q-ladders (generalized Miller-Rabin) and the rescue
        {
          const p = h('div'); const qs = fm.factors.map(([q]) => NT.B(q)).slice(0, 10);
          const bases = String(P.bases).split(/[,\s]+/).filter(Boolean).map(x => NT.B(x)).filter(x => x > 1n).slice(0, 4);
          if (!bases.length) bases.push(b);
          p.appendChild(h('p', { class: 'dim', html: 'For each prime q | n\u22121 (n\u22121 = q<sup>s</sup>t): the ladder y<sub>0</sub> = b<sup>t</sup>, y<sub>i+1</sub> = y<sub>i</sub><sup>q</sup>; \u2605 marks \u03a6<sub>q</sub>(y<sub>i</sub>) \u2261 0, which forces q<sup>i+1</sup> | p\u22121 for every prime p | n.' }));
          for (const bb of bases) {
            if (NT.gcd(n, bb) !== 1n && NT.gcd(n, bb) !== 1) { p.appendChild(h('p', { html: `base ${bb}: gcd > 1, <span class="c-comp">composite</span>` })); continue; }
            const tb = h('table', { class: 'data' }, h('tr', null, h('th', null, 'q'), h('th', null, 'ladder y\u2080 \u2192 y\u2081 \u2192 \u2026'), h('th', null, 'result')));
            for (const q of qs) { const r = NT.qStrongTest(n, bb, q); if (!r.applicable) continue;
              const cells = r.xs.slice(0, 14).map((y, i) => [box(y, n, !r.pass), r.hits.includes(i) ? h('span', { style: { color: C.n } }, '\u2605') : null, i < Math.min(13, r.xs.length - 1) ? h('span', { class: 'dim' }, '\u2192') : null]);
              const hit = r.hits.length ? Math.max(...r.hits) : -1;
              tb.appendChild(h('tr', null, h('td', { class: 'c-d' }, EX.short(q, 6)), h('td', null, h('div', { class: 'row', style: { gap: '3px' } }, cells, r.xs.length > 14 ? h('span', { class: 'dim' }, '\u2026') : null)),
                h('td', { html: !r.fermat ? '<span class="c-comp">Fermat fails</span>' : r.pass ? (hit >= 0 ? `pass \u2605 i = ${hit}: q<sup>${hit + 1}</sup> | p\u22121` : 'pass (y\u2080 = 1)') : '<span class="c-comp">fails: composite</span>' })));
            }
            p.appendChild(h('div', { class: 'dim', style: { marginTop: '6px' } }, 'base ' + bb)); p.appendChild(tb);
          }
          if (!fm.complete) p.appendChild(h('p', { class: 'dim' }, 'n \u2212 1 is not completely factored: the ladders of the unknown prime factors are missing.'));
          const ropt = fm.complete ? (fn.complete ? {} : { noOrder: true }) : { qs, noOrder: !fn.complete };
          const rs = NT.rescue(n, bases, ropt); single = NT.rescue(n, [b], ropt);
          const lc = rs.combinedL;
          p.appendChild(h('div', { class: 'verdict ' + (rs.verdict === 'composite' ? 'comp' : rs.verdict === 'prime' ? 'prime' : 'unknown'), html:
            `<span class="big">Rescue with bases ${bases.join(', ')}: ${rs.verdict === 'composite' ? 'n is composite' : rs.verdict === 'prime' ? 'n is prime' : 'all ladders pass'}</span><br>${rs.how}.<br>` +
            (lc !== null ? `combined period lcm L<sub>b</sub> = ${EX.short(lc, 12)}` : 'periods not computed (n not factored)') + (rs.combinedIndex !== null ? `, combined index (n\u22121)/lcm = <span class="c-d">${EX.short(rs.combinedIndex, 12)}</span>` : '') + `; forced modulus F = ${EX.short(rs.F, 12)} (log<sub>n</sub> F = ${(NT.log10(rs.F) / NT.log10(n)).toFixed(3)}).` + (rs.status ? ' <span class="badge PROVED">PROVED</span>' : '') }));
          if (rs.verdict === 'composite') facts.push({ s: 'PROVED', t: 'n is composite: ' + rs.how, k: 'comp' });
          else if (rs.verdict === 'prime') facts.push({ s: 'PROVED', t: 'n is prime: ' + rs.how, k: 'prime' });
          else facts.push({ s: 'COMPUTED', t: `n passes every q-ladder in bases ${bases.join(', ')} (no proof; forced modulus too small)`, k: 'info' });
          // liars removed by each ladder (small n)
          if (n <= 20000n && !nPrimeKnown.prime) {
            const LL = NT.ladderLiars(n); const phi = NT.phi(n); const steps = [['units', phi], ['Fermat liars', LL.fermat.length]]; let cur = new Set(LL.fermat);
            for (const q of LL.qs) { cur = new Set([...cur].filter(x => LL.perQ[q].includes(x))); steps.push([`+ ${q}-ladder`, cur.size]); }
            const w = h('div'); w.appendChild(h('p', { class: 'dim', style: { marginTop: '10px' }, html: 'Which bases still lie, test after test (all b mod n):' }));
            const maxv = Math.max(1, Number(phi));
            for (const [lab, v] of steps) w.appendChild(h('div', { class: 'row', style: { gap: '8px', margin: '2px 0' } }, h('span', { class: 'mono', style: { width: '130px', display: 'inline-block' } }, lab), h('div', { style: { height: '12px', width: Math.max(2, 360 * Number(v) / maxv) + 'px', background: lab === 'units' ? '#33476f' : v ? C.comp : C.L, borderRadius: '3px' } }), h('span', { class: 'mono' }, String(v))));
            const share = LL.all.length / Number(phi);
            w.appendChild(h('p', { html: `Bases that pass every ladder: ${LL.all.length} of ${phi} (${(100 * share).toFixed(2)} %)` + (LL.all.length <= 40 && LL.all.length ? ': ' + LL.all.join(', ') : '') + `. Your bases: ${bases.map(x => `${x} ${LL.all.includes(Number(x % n)) ? '<span class="c-comp">lies</span>' : '<span class="c-L">catches n</span>'}`).join(', ')}. With k independent random bases all lying: ${share.toPrecision(3)}<sup>k</sup>.` }));
            p.appendChild(w);
          }
          L.appendChild(EX.panel('Generalized Miller\u2013Rabin: q-ladders in several bases', 'the rescue of the period test', p));
        }
        // ---- 2b. how many bases lie: exact counts by formula and the one-sixth bound (added 2026-12-26)
        if (EX.sixthPanel) L.appendChild(EX.sixthPanel(n, fm, fn, nPrimeKnown, P));
        // ---- 3. the period route of the toolbox
        if (coprime) {
          const p = h('div'); let pc = null;
          if (fn.complete && fm.complete) {
            pc = NT.periodCertificate(n, b);
            if (!pc.applicable) p.appendChild(h('p', { html: `L = ord<sub>n</sub>(${b}) = ${EX.short(pc.L, 12)} does not divide n \u2212 1: <span class="c-comp">n is composite</span> <span class="badge PROVED">PROVED</span>.` }));
            else {
              p.appendChild(h('p', { html: `L = ord<sub>n</sub>(${b}) = <span class="c-L">${EX.short(pc.L, 14)}</span>, index d = (n\u22121)/L = <span class="c-d">${EX.short(pc.d, 14)}</span>. Exposed factor F<sub>L</sub> = product of the q<sup>e</sup> \u2016 n\u22121 with q \u2224 d = <b>${EX.short(pc.FL, 14)}</b>.` }));
              p.appendChild(h('div', { class: 'row' }, pc.gq.map(g => h('span', { class: 'pill', style: { borderColor: g.g === 1 ? C.L : C.comp } }, `q = ${EX.short(g.q, 6)}: gcd(b^((n\u22121)/q) \u2212 1, n) = ${EX.short(g.g, 8)}`))));
              p.appendChild(h('p', { html: pc.leak ? `<span class="c-comp">g<sub>q</sub> = ${pc.leak} is a proper factor of n</span>: the period itself factors n <span class="badge PROVED">PROVED</span>.` : pc.verdict === 'prime' ? `<span class="c-L">${pc.pocklington.proof}</span> <span class="badge PROVED">PROVED</span>` : `${pc.pocklington.proof}. The period alone cannot decide: F<sub>L</sub> \u2264 L, so it certifies only numbers below about L<sup>2</sup> (or L<sup>3</sup> with the cube-root test).` }));
              if (pc.verdict === 'prime') facts.push({ s: 'PROVED', t: 'n is prime: the period of base ' + b + ' gives a Pocklington / BLS certificate', k: 'prime' });
              if (pc.leak) facts.push({ s: 'PROVED', t: 'n is composite: the period exposes the factor ' + pc.leak, k: 'comp' });
            }
            const tm = NT.totalMidy(n, b);
            p.appendChild(h('p', { html: 'Total Midy / overpseudoprime: ' + tm.perPrime.map(x => `ord<sub>${EX.short(x.p, 6)}</sub>(${b}) = ${EX.short(x.ordP, 8)}`).join(', ') + ` versus L = ${EX.short(tm.L, 8)}: ` + (tm.holds ? (tm.prime ? 'trivially equal (n is prime).' : '<b class="c-comp">all equal: n is an overpseudoprime to base ' + b + '</b> \u2014 it passes every q-ladder and every Midy block test in this base.') : 'not all equal, so some q-ladder or Midy test fails in this base.') }));
          } else p.appendChild(h('p', { class: 'dim' }, 'The period needs the factorization of n (and of n\u22121 for F_L); not finished within the time limit.'));
          R.appendChild(EX.panel('The period route', 'from L = ord_n(b) to a certificate', p));
        }
        // ---- 4. Lucas
        {
          const p = h('div');
          if (!fm.complete) p.appendChild(h('p', { class: 'dim' }, 'needs all prime factors of n \u2212 1'));
          else { const c = NT.lucasCertificate(n, { maxBase: 300 });
            if (c.valid) { p.appendChild(h('p', { html: `base g = <span class="c-b">${c.base}</span>: g<sup>n\u22121</sup> \u2261 1 and for every prime q | n\u22121, g<sup>(n\u22121)/q</sup> \u2262 1:` }));
              p.appendChild(h('div', { class: 'row' }, c.checks.map(x => h('span', { class: 'pill', style: { borderColor: C.L } }, `q = ${EX.short(x.q, 6)}: ${EX.short(x.value, 6)}`))));
              p.appendChild(h('p', { html: 'So the period of g is n \u2212 1 (index 1), which only a prime allows: <span class="c-L">n is prime</span> <span class="badge PROVED">PROVED</span>. Verified independently: ' + (NT.verifyLucas(c) ? 'yes' : 'no') + '.' })); facts.push({ s: 'PROVED', t: 'n is prime (Lucas, base ' + c.base + ')', k: 'prime' }); }
            else p.appendChild(h('p', { html: c.composite ? `<span class="c-comp">${c.reason}</span> <span class="badge PROVED">PROVED</span>` : c.reason })); }
          R.appendChild(EX.panel('Lucas\u2019s converse of Fermat', 'a base of period n\u22121', p));
        }
        // ---- 5. Pocklington builder
        {
          const p = h('div'); const off = new Set(String(P.off || '').split(',').filter(Boolean));
          const fac = fm.factors.map(([q, e]) => [NT.B(q), NT.v(q, m)]);
          const chips = h('div', null, h('span', { class: 'dim' }, 'use the prime powers of n\u22121: '), fac.map(([q, e]) => h('button', { class: 'chip' + (off.has(String(q)) ? ' off' : ' on'), onclick: () => { if (off.has(String(q))) off.delete(String(q)); else off.add(String(q)); P.off = [...off].join(','); save(); render2(); } }, EX.short(q, 6) + (e > 1 ? '^' + e : ''))));
          p.appendChild(chips); const res = h('div'); p.appendChild(res);
          if (!fm.complete) p.appendChild(h('p', { class: 'dim', html: 'Unfactored part of n \u2212 1: ' + fm.cofactors.map(c => EX.short(c, 8)).join(', ') + ' \u2014 Pocklington needs only the factored part F, as long as F > \u221an (or F > n<sup>1/3</sup> with the cube-root test).' }));
          const render2 = () => { EX.clear(res); const use = fac.filter(([q]) => !off.has(String(q))).map(([q]) => q);
            const v = NT.pocklington(n, use, { factorsNm1: fac });
            res.appendChild(h('div', { class: 'row', style: { margin: '6px 0' } }, v.per.map(x => h('span', { class: 'pill', style: { borderColor: x.ok ? C.L : C.comp } }, `${EX.short(x.q, 6)}${x.e > 1 ? '^' + x.e : ''}: ${x.ok ? 'witness a = ' + x.base : x.note}`))));
            // bar of log F against log n
            const c = EX.canvas(520, 64, { fit: true, aspect: 0.12, pad: 28 }); res.appendChild(c.el);
            const drawBar = () => { const { ctx, w: W } = c; c.clear(); const x0 = 10, W2 = W - 20; const fr = Math.min(1.05, NT.log10(v.F) / NT.log10(n));
              ctx.fillStyle = '#1d2a45'; ctx.fillRect(x0, 22, W2, 16); ctx.fillStyle = v.verdict === 'prime' ? C.L : v.verdict === 'composite' ? C.comp : C.n; ctx.fillRect(x0, 22, W2 * Math.min(1, fr), 16);
              for (const [t, lab, al] of [[1 / 3, 'cube-root test: F > n^(1/3)', 'right'], [1 / 2, 'Pocklington: F > \u221an', 'left']]) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + W2 * t, 16); ctx.lineTo(x0 + W2 * t, 44); ctx.stroke(); EX.text(ctx, lab, x0 + W2 * t + (al === 'left' ? 4 : -4), 13, { size: 11, color: C.dim, align: al }); }
              EX.text(ctx, `log F / log n = ${fr.toFixed(3)}`, x0, 58, { size: 12, color: C.text }); };
            drawBar(); c.onresize = drawBar;
            res.appendChild(h('div', { class: 'verdict ' + (v.verdict === 'prime' ? 'prime' : v.verdict === 'composite' ? 'comp' : 'unknown'), html: `<span class="big">${v.verdict === 'prime' ? 'n is prime' : v.verdict === 'composite' ? 'n is composite' : 'no conclusion yet'}</span><br>F = ${EX.short(v.F, 14)}. ${v.proof}.` + (v.cube ? ` Cube-root data: n = c<sub>2</sub>F<sup>2</sup> + c<sub>1</sub>F + 1 with c<sub>1</sub> = ${EX.short(v.cube.c1, 8)}, c<sub>2</sub> = ${EX.short(v.cube.c2, 8)}.` : '') + (v.status ? ' <span class="badge PROVED">PROVED</span>' : '') }));
            const idx = facts.findIndex(f => f.src === 'pock'); if (idx >= 0) facts.splice(idx, 1);
            if (v.verdict === 'prime') facts.push({ s: 'PROVED', t: 'n is prime (' + (v.F2 ? 'Pocklington' : 'BLS cube root') + ', F = ' + EX.short(v.F, 10) + ')', k: 'prime', src: 'pock' });
            if (v.verdict === 'composite') facts.push({ s: 'PROVED', t: 'n is composite (' + v.proof + ')', k: 'comp', src: 'pock' });
            renderVerdict(); };
          R.appendChild(EX.panel('Pocklington builder', 'every prime factor p of n is 1 mod F', p));
          var renderPock = render2;
        }
        // ---- verdict + decision map
        const vbox = h('div'); out.insertBefore(EX.panel('Verdict: what has been proved', null, vbox), grid); const mapBox = h('div');
        out.appendChild(h('div', { style: { height: '12px' } })); out.appendChild(EX.panel('The decision map of the toolbox', 'lines that apply to this n are lit', mapBox));
        function renderVerdict() {
          EX.clear(vbox);
          const pr = facts.find(f => f.k === 'prime'), co = facts.find(f => f.k === 'comp');
          vbox.appendChild(h('div', { class: 'verdict ' + (pr ? 'prime' : co ? 'comp' : 'unknown') }, h('span', { class: 'big' }, pr ? 'n is PRIME (proved)' : co ? 'n is COMPOSITE (proved)' : 'Undecided by these tools'), h('span', { class: 'dim' }, `   reference: ${nPrimeKnown.prime ? 'prime' : 'composite'} by ${nPrimeKnown.method} (${nPrimeKnown.status})` + (fn.complete && fn.factors.length > 0 && !nPrimeKnown.prime ? '; n = ' + EX.short(NT.formatFactors(fn.factors), 30) : ''))));
          vbox.appendChild(h('ul', null, facts.map(f => h('li', null, EX.badge(f.s), ' ', f.t))));
          // decision map
          EX.clear(mapBox);
          let Lb = null, d = null; try { if (coprime && fn.complete) { Lb = NT.B(NT.order(b, n)); d = m % Lb === 0n ? m / Lb : null; } } catch (e) { Lb = null; }
          const tm = coprime && fn.complete ? NT.totalMidy(n, b) : null; const mh = coprime && Lb !== null ? NT.midyHalf(n, b) : null;
          const lines = [
            ['L = n \u2212 1', 'n prime', Lb !== null && Lb === m, 'good'], ['L | n \u2212 1', 'b^(n\u22121) \u2261 1', Lb !== null && d !== null, ''], ['L | n \u2212 1, n composite', 'Fermat pseudoprime to b', d !== null && !nPrimeKnown.prime, 'badc'],
            ['2 | L, two-block Midy', 'strong pseudoprime to b', !!(mh && mh.holds && !nPrimeKnown.prime && d !== null), 'badc'], ['ord_p(b) = L for all p | n', 'total Midy / overpseudoprime', !!(tm && tm.holds && !tm.prime), 'badc'],
            ['N | \u03a6_q(b^(q^i t))', 'q^(i+1) | p \u2212 1 for all p | N', !!single && single.F !== 1 && single.verdict !== 'composite', ''],
            ['F_L \u2265 \u221an, all g_q = 1', 'n prime', facts.some(f => f.t.includes('period of base') && f.k === 'prime'), 'good'], ['F_force \u2265 \u221aN', 'N prime', facts.some(f => f.k === 'prime' && /Pocklington|1 mod F/.test(f.t)), 'good'],
            ['F_force > N^(1/3), nonsquare digit discriminant', 'N prime', facts.some(f => f.k === 'prime' && /cube/i.test(f.t)), 'good'], ['n \u2265 U\u2080(d), L = (n\u22121)/d', 'n prime (size theorem; for d \u2264 64 the table decides)', d !== null && d <= 64n && nPrimeKnown.prime, 'good']];
          mapBox.appendChild(h('div', null, lines.map(([a, c, lit, kind]) => h('div', { class: 'mapline' + (lit ? ' lit ' + kind : '') }, h('span', null, a), h('span', null, lit ? '\u21d2' : '\u2192'), h('span', null, c)))));
          if (d !== null) mapBox.appendChild(h('p', { html: `Index of n in base ${b}: d = ${EX.short(d, 12)}. ` + (d <= 64n ? (nPrimeKnown.prime ? 'An index \u2264 64 with n outside the 234 exceptions of paper A: the table itself proves n prime.' : 'n is one of the composites of index \u2264 64: it is in the table of paper A.') : 'A large index carries little information: most composites that pass have a large index.') }));
          mapBox.appendChild(h('p', { class: 'dim', html: 'Warning of the toolbox paper: all of this assumes the exact period L is known. Computing L for an arbitrary n normally requires factoring \u2014 see the order-finding race.' }));
        }
        renderPock();
      }
      run();
    },
  });
})();
