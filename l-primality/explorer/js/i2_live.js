/* Instrument 2: where does n live? — anatomy of an odd n, its Fermat liars, the base wheel, and the position of n
   in the lambda- and phi-spectra. */
(function () {
  'use strict';
  const { h, C } = EX;
  EX.register({
    id: 'live', short: 'Where does n live?', title: 'Where does n live?', subtitle: 'every odd composite is a pseudoprime in some base, and has one place in each spectrum',
    defaults: { n: '91' },
    mount(root, P) {
      const X_alpha = EX.alpha;
      const fN = EX.field('odd n (up to about 30 digits)', P.n, { width: 300, onChange: v => { P.n = v; run(); } });
      const status = h('span', { class: 'dim' });
      root.appendChild(EX.guide('live', [
        'A base <span class="c-b">b</span> is a <b>Fermat liar</b> for <span class="c-n">n</span> when b<sup>n\u22121</sup> \u2261 1 (mod n): then n passes the Fermat test to base b although it may be composite. The liars form a group. Its size is the product of gcd(n\u22121, p\u22121) over the primes p | n, and its exponent is <span class="c-L">L* = gcd(n\u22121, \u03bb(n))</span>: no liar has a longer period, and some liar has exactly this period <span class="badge PROVED">PROVED</span>.',
        'So every odd composite n is a pseudoprime to some base, and its smallest possible index is <span class="c-d">d<sub>\u03bb</sub>(n) = (n\u22121)/L*</span>: a single number that places n on one row of the \u03bb-spectrum. All primes sit on row 1; no composite does. The wheel shows all bases at once for n up to 5000.'],
        [['91 = 7\u00b713', { n: 91 }], ['561 (Carmichael)', { n: 561 }], ['341', { n: 341 }], ['9', { n: 9 }], ['6601 (index 5)', { n: 6601 }], ['a prime: 1009', { n: 1009 }], ['1208361237478669', { n: '1208361237478669' }], ['2^67-1', { n: '2^67-1' }], ['a 30-digit semiprime', { n: '1000000000000037*1000000000000091' }]]));
      root.appendChild(h('div', { class: 'controls' }, fN, EX.button('Locate', () => { P.n = fN.input.value; run(); }, 'primary'), status));
      const out = h('div'); root.appendChild(out);
      let token = 0;
      async function run() {
        const pv = EX.parse(P.n); fN.input.classList.toggle('bad', !pv.ok); EX.clear(out);
        if (!pv.ok) { out.appendChild(h('div', { class: 'err' }, pv.err)); return; }
        let n = pv.v; if (n < 3n || n % 2n === 0n) { out.appendChild(h('div', { class: 'err' }, 'Choose an odd n \u2265 3 (the spectra are made of odd numbers).')); return; }
        if (n > 10n ** 60n) { out.appendChild(h('div', { class: 'err' }, 'n up to 60 digits here.')); return; }
        EX.setHash({ n: P.n }); const my = ++token; status.textContent = 'factoring\u2026';
        let fac;
        try { fac = await EX.nt('factorPartial', String(n), { timeMs: 25000 }); } catch (e) { status.textContent = e.message; return; }
        if (my !== token) return;
        if (!fac.complete) { status.textContent = ''; out.appendChild(h('div', { class: 'verdict unknown' }, 'The factorization was not finished in 25 s (unfactored part: ' + fac.cofactors.map(c => EX.short(c)).join(', ') + '). The position of n in the spectra needs the factorization.')); return; }
        status.textContent = '';
        const f = fac.factors.map(([p, e]) => [NT.B(p), e]); NT.rememberFactorization(n, f);
        render(n, f, fac.factors);
      }
      function render(n, f, fraw) {
        const A = NT.anatomy(n, { factors: f });
        const prime = A.prime; const m = n - 1n;
        const nm1 = NT.factorPartial(m, { timeMs: 1500 }); if (nm1.complete) NT.rememberFactorization(m, nm1.factors);
        const left = h('div'), right = h('div');
        out.appendChild(h('div', { class: 'grid g2' }, left, right));
        // ---- anatomy
        const liarTerms = f.map(([p]) => `gcd(${EX.short(m, 6)}, ${EX.short(p - 1n, 8)}) = ${NT.gcd(m, p - 1n)}`);
        const korselt = !prime && f.length >= 2 ? NT.korselt(n) : null;
        const sl = NT.strongLiarCount(n);
        left.appendChild(EX.panel('Anatomy of n', prime ? 'a prime' : 'an odd composite', EX.kv([
          ['n', h('span', { class: 'c-n' }, NT.group(n))],
          ['factorization', h('span', { html: X_fac(f) + (fraw.some(x => x[2] === 'probable') ? ' <span class="dim">(some factors probable primes)</span>' : '') })],
          ['n \u2212 1', h('span', { html: nm1.complete ? EX.facHTML(nm1.factors) : NT.group(m) })],
          ['\u03c6(n)', h('span', { class: 'c-phi' }, NT.group(A.phi))],
          ['\u03bb(n)', h('span', { class: 'c-lam' }, NT.group(A.lambda))],
          ['L* = gcd(n\u22121, \u03bb(n))', h('span', { class: 'c-L' }, NT.group(A.Lstar))],
          ['Fermat liars', h('span', { html: prime ? 'all ' + NT.group(A.phi) + ' units (n is prime)' : `${NT.group(A.liarCount)} = ${liarTerms.join(' \u00b7 ')} <span class="dim">(${(100 * A.liarShare).toPrecision(3)} % of the units)</span>` })],
          ['strong liars', h('span', null, prime ? 'all units' : NT.group(sl) + ' (Monier\u2019s formula)')],
          ['index d\u03bb(n)', h('span', { class: 'c-d' }, NT.group(A.dLambda))],
          ['\u03ba = \u03bb/L*,  H = \u03c6/\u03bb,  j = \u03baH', h('span', null, `${EX.short(A.kappa)},  ${EX.short(A.H)},  ${EX.short(A.j)}`)],
          ['Euler index (d\u03c6, j\u03c6)', h('span', null, `(${EX.short(A.dPhi)}, ${EX.short(A.jPhi)})`)],
          ['K = n/rad(n)', String(A.K)],
          ['Carmichael?', korselt ? h('span', { html: (korselt.carmichael ? '<b class="c-comp">yes</b>: ' : 'no: ') + (korselt.squarefree ? 'squarefree; ' : 'not squarefree; ') + korselt.conditions.map(c => `${c.pm1} ${c.divides ? '|' : '\u2224'} n\u22121`).join(', ') + ' (Korselt)' }) : prime ? '\u2014' : 'no (a prime power is never a Carmichael number)'],
        ])));
        // ---- pseudoprime in some base
        const bl = NT.bestLiar(n);
        const bx = h('div');
        if (prime) bx.appendChild(h('p', { html: `n is prime: every base b coprime to n satisfies b<sup>n\u22121</sup> \u2261 1, and a primitive root (here <span class="c-b">${NT.primitiveRoot(n)}</span>) has the full period n\u22121. Index 1: all primes live on row 1 of the \u03bb-spectrum <span class="badge PROVED">PROVED</span> (Lucas: some base has period n\u22121 exactly when n is prime).` }));
        else bx.appendChild(h('p', { html: `Built by the Chinese remainder theorem from primitive roots of the prime powers: the base <span class="c-b mono">${EX.short(bl.b)}</span> satisfies ${EX.short(bl.b, 8)}<sup>n\u22121</sup> \u2261 ${NT.modpow(bl.b, m, n)} (mod n) and has period <span class="c-L">L = ${NT.group(bl.L)}</span> = L*. ` +
          `So n is a <span class="c-comp">pseudoprime to base ${EX.short(bl.b)}</span>, with index (n\u22121)/L = <span class="c-d">${NT.group(bl.index)}</span>. No base gives a smaller index: <span class="c-d">${NT.group(A.dLambda)}</span> is the place of n in the \u03bb-spectrum <span class="badge PROVED">PROVED</span>. In base b the index of n is (n\u22121)/L<sub>b</sub>(n) when b is a liar: a multiple of d\u03bb(n).` }));
        bx.appendChild(h('table', { class: 'data' }, h('tr', null, h('th', null, 'p^e'), h('th', null, 'residue of b'), h('th', null, 'its order = gcd(n\u22121, p\u22121)')), bl.parts.map(x => h('tr', null, h('td', { html: `<span class="c-n">${EX.short(x.p)}</span>${x.e > 1 ? '<sup>' + x.e + '</sup>' : ''}` }), h('td', null, EX.short(x.residue)), h('td', { class: 'c-L' }, EX.short(x.order))))));
        left.appendChild(h('div', { style: { height: '12px' } })); left.appendChild(EX.panel(prime ? 'Prime: the full period exists' : 'n is a pseudoprime in some number system', null, bx));
        // ---- wheel
        const N = Number(n);
        if (n <= 5000n) {
          const wc = EX.canvas(560, 560, { fit: true, aspect: 1, pad: 28, max: 600 });
          const table = NT.baseTable(N, 5000);
          const leg = h('div', { class: 'legend' });
          right.appendChild(EX.panel('The base wheel', 'every residue b mod n; hover for its period', wc.el, leg));
          const cnt = { unit: 0, liar: 0, strong: 0 }; table.forEach(t => { if (t.unit) cnt.unit++; if (t.fermat) cnt.liar++; if (t.strong) cnt.strong++; });
          const lam = Number(A.lambda);
          const hue = L => { const t = Math.log(L) / Math.log(Math.max(2, lam)); return `hsl(${200 - 160 * t}, 55%, ${30 + 20 * t}%)`; };
          leg.innerHTML = `<span><i style="background:#22304d"></i>not a unit (${N - 1 - cnt.unit})</span><span><i style="background:hsl(200,55%,30%)"></i>short period</span><span><i style="background:hsl(40,55%,50%)"></i>period \u03bb(n) = ${lam}</span>` +
            (prime ? `<span><i style="background:${C.L}"></i>all ${cnt.unit} units pass Fermat</span>` : `<span><i style="background:${C.comp}"></i>Fermat liars: ${cnt.liar}</span><span><i style="background:#fff;border:2px solid ${C.comp}"></i>strong liars: ${cnt.strong}</span>`);
          const draw = hi => { const { ctx, w: W, h: H } = wc; wc.clear(); const cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 20; const r0 = R * 0.62;
            for (const t of table) { const a0 = -Math.PI / 2 + 2 * Math.PI * (t.b - 0.5) / N, a1 = -Math.PI / 2 + 2 * Math.PI * (t.b + 0.5) / N;
              ctx.beginPath(); ctx.arc(cx, cy, R, a0, a1); ctx.arc(cx, cy, r0, a1, a0, true); ctx.closePath();
              ctx.fillStyle = !t.unit ? '#1b2540' : (t.fermat && !prime ? C.comp : hue(t.L)); ctx.fill();
              if (t.strong && !prime) { ctx.beginPath(); ctx.arc(cx, cy, r0 - 6, a0, a1); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke(); }
              if (hi === t.b) { ctx.beginPath(); ctx.arc(cx, cy, R + 6, a0, a1); ctx.strokeStyle = C.n; ctx.lineWidth = 4; ctx.stroke(); } }
            EX.text(ctx, prime ? 'prime' : NT.group(cnt.liar) + ' liars', cx, cy - 8, { align: 'center', size: 22, color: prime ? C.L : C.comp });
            EX.text(ctx, 'of ' + NT.group(cnt.unit) + ' units', cx, cy + 16, { align: 'center', size: 14, color: C.dim });
            if (!prime) EX.text(ctx, `exponent L* = ${A.Lstar}`, cx, cy + 38, { align: 'center', size: 14, color: C.L });
            if (N <= 60) for (const t of table) { const a = -Math.PI / 2 + 2 * Math.PI * t.b / N; EX.text(ctx, t.b, cx + (R + 12) * Math.cos(a), cy + (R + 12) * Math.sin(a) + 4, { align: 'center', size: 10, color: C.dim, mono: true }); } };
          draw();
          wc.onresize = () => draw();
          wc.el.addEventListener('mousemove', ev => { const r = wc.el.getBoundingClientRect(); const x = ev.clientX - r.left - wc.w / 2, y = ev.clientY - r.top - wc.h / 2; let a = Math.atan2(y, x) + Math.PI / 2; if (a < 0) a += 2 * Math.PI; const b = Math.round(a / (2 * Math.PI) * N); const t = table.find(z => z.b === b);
            if (!t) { EX.tip.hide(); draw(); return; } draw(b); EX.tip.show(ev.clientX, ev.clientY, t.unit ? `b = ${b}\nperiod L_b(n) = ${t.L}\n${t.fermat ? 'b^(n-1) = 1: ' + (prime ? 'as for every unit' : 'Fermat liar, index ' + t.index) + (t.strong && !prime ? '\nalso a strong liar' : '') : 'b^(n-1) != 1: witness of compositeness'}` : `b = ${b}: gcd(b, n) > 1`); });
          wc.el.addEventListener('mouseleave', () => { EX.tip.hide(); draw(); });
        } else {
          right.appendChild(EX.panel('Bases 2 to 40', 'n is too large for the full wheel', h('table', { class: 'data' }, h('tr', null, h('th', null, 'b'), h('th', null, 'b^(n\u22121) mod n'), h('th', null, 'period'), h('th', null, 'strong test')),
            Array.from({ length: 39 }, (_, i) => i + 2).filter(b => NT.gcd(b, n) === 1n || NT.gcd(b, n) === 1).slice(0, 14).map(b => { const v = NT.modpow(b, m, n); const L = f.length && n < 10n ** 40n ? NT.order(b, n) : null; return h('tr', null, h('td', { class: 'c-b' }, String(b)), h('td', null, EX.short(v, 8)), h('td', { class: 'c-L' }, L === null ? '' : EX.short(L, 8)), h('td', null, NT.strongTest(n, b) ? (prime ? 'pass' : 'pass (strong liar)') : 'fail: composite')); }))));
        }
        // ---- spectra
        const sp = h('div'); right.appendChild(h('div', { style: { height: '12px' } })); right.appendChild(EX.panel('The position of n in the two spectra', null, sp));
        spectra(sp, n, A);
      }
      function X_fac(f) { return EX.facHTML(f.map(([p, e]) => [String(p), e])); }
      function spectra(sp, n, A) {
        const M = EX.lambdaMembers(); const d = Number(A.dLambda); const s = String(n);
        const c = EX.canvas(560, 250, { fit: true, aspect: 0.42, pad: 28 }); sp.appendChild(c.el);
        const draw = () => { const { ctx, w: W, h: H } = c; c.clear(); const box = [46, 14, W - 60, H - 52];
          const { fx, fy } = EX.axes(ctx, box, [0, 129], [0, 36], { xticks: [[1, '1'], [16, '16'], [32, '32'], [64, '64'], [96, '96'], [128, '128']], yticks: [[0, '1'], [10, '1e10'], [20, '1e20'], [30, '1e30']], xlabel: 'row d = d\u03bb(n)', ylabel: 'log10 n', ylabelOff: 36 }); ctx.save(); ctx.beginPath(); ctx.rect(box[0], box[1] - 6, box[2] + 12, box[3] + 6); ctx.clip();
          ctx.fillStyle = X_alpha(C.n, 0.18); ctx.fillRect(fx(0.6), box[1], fx(1.4) - fx(0.6), box[3]); EX.text(ctx, 'all primes', fx(1) + 6, box[1] + 12, { color: C.n, size: 11 });
          for (const mm of M.list) { const x = fx(mm.d), y = fy(NT.log10(mm.n)); ctx.fillStyle = EX.OMEGA[mm.omega - 1]; ctx.globalAlpha = 0.65; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 7); ctx.fill(); }
          ctx.globalAlpha = 1;
          if (d <= 128) { const x = fx(d); ctx.strokeStyle = X_alpha(C.d, 0.6); ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(x, box[1]); ctx.lineTo(x, box[1] + box[3]); ctx.stroke(); ctx.setLineDash([]); }
          const lx = d <= 128 ? fx(d) : box[0] + box[2] - 4, ly = fy(Math.min(36, NT.log10(n)));
          ctx.strokeStyle = C.n; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(lx, ly, 8, 0, 7); ctx.stroke(); EX.text(ctx, 'n', lx + 11, ly - 8, { color: C.n, size: 14, weight: 'bold' }); ctx.restore(); };
        draw(); c.onresize = draw;
        const known = M.byN.get(s); const row = M.rows.find(r => r.d === d);
        let msg;
        if (A.prime) msg = `n is prime: it lives on row 1, with all the other primes. Row 1 contains no composite number, and neither do rows 2 and 3 <span class="badge PROVED">PROVED</span>.`;
        else if (d <= 64) msg = known ? `d\u03bb(n) = ${d}: n is ${row.g === 1 ? 'the only member' : 'one of the <b>' + row.g + '</b> members'} of the complete row G(${d}) of paper A <span class="badge COMPUTED">COMPUTED, three independent programs</span>.` : `<span class="c-comp">d\u03bb(n) = ${d} \u2264 64 but n is not in the table of paper A \u2014 this would contradict paper A. Please report.</span>`;
        else if (d <= 128) msg = known ? `d\u03bb(n) = ${d}: n is one of the ${row.complete ? '<b>' + row.g + '</b> members of the complete row' : 'at least ' + row.g + ' known members of the row'} G(${d}) of paper C <span class="badge COMPUTED">COMPUTED</span>.` : (NT.log10(n) < 28 ? `<span class="c-comp">d\u03bb(n) = ${d} and n < 10^28, but n is not in paper C's list, which is complete below 10^28. Please report.</span>` : `d\u03bb(n) = ${d}; n is beyond 10^28, where row ${d} is ${row && row.complete ? 'complete \u2014 so n should be listed; please report' : 'not completely known'}.`);
        else msg = `d\u03bb(n) = ${EX.short(A.dLambda)} > 128: outside the tables. Somer's theorem says every row is finite <span class="badge PROVED">PROVED</span>.`;
        sp.appendChild(h('p', { html: msg }));
        // phi position
        const PI = EX.phiIndex(); const inCensus = PI && PI.byN.has(s);
        sp.appendChild(h('p', { html: `Euler-\u03c6 spectrum: n sits at <span class="c-d">d\u03c6 = ${EX.short(A.dPhi)}</span>, <span class="c-phi">j\u03c6 = ${EX.short(A.jPhi)}</span> (\u03c6(n)/(n\u22121) = j/d). ` + (A.prime ? 'Every prime has (d, j) = (1, 1); Lehmer asked whether a composite can have d\u03c6 = 1 at all <span class="badge OPEN">OPEN</span>.' :
          Number(A.dPhi) <= 128 && n <= 10n ** 16n ? (inCensus ? 'n is in the census of all odd composites n \u2264 10^16 with d\u03c6 \u2264 128 <span class="badge COMPUTED">COMPUTED, two programs</span>.' : '<span class="c-comp">not found in the census, which should contain it. Please report.</span>') : 'outside the census (d\u03c6 > 128 or n > 10^16).') +
          ` Always d\u03c6 divides d\u03bb <span class="badge PROVED">PROVED</span>: here d\u03bb/d\u03c6 = ${EX.short(NT.B(A.dLambda) / NT.B(A.dPhi))}.` }));
        sp.appendChild(h('div', { class: 'row' }, h('a', { href: EX.hashFor('atlas', { d: Math.min(d, 128) }) }, 'open row ' + Math.min(d, 128) + ' in the atlas'), h('a', { href: EX.hashFor('phi', { d: A.dPhi, j: A.jPhi }) }, 'open (d\u03c6, j\u03c6) in the \u03c6-spectrum'), h('a', { href: EX.hashFor('bench', { n: s }) }, 'test n on the toolbox bench'), h('a', { href: EX.hashFor('decimal', { n: s.length < 12 ? s : P.n, b: 10 }) }, '1/n in the decimal machine')));
      }
      run();
    },
  });
})();
