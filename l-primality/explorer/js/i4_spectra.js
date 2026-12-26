/* Instrument 4: primes versus pseudoprimes — the prime spectrum of a base (Artin-type densities) beside the
   finite composite rows; the probability that an n of small index is prime; the combined index of several bases. */
(function () {
  'use strict';
  const { h, C } = EX;
  const BASES = [2, 3, 5, 6, 7, 10];
  EX.register({
    id: 'spectra', short: 'Primes vs pseudoprimes', title: 'Primes versus pseudoprimes', subtitle: 'the same index, a huge spectral difference',
    defaults: { b: '10', X: '8', D: '40', pd: '7', pX: '6', pb: 'any', mb: '2,3', mN: '6' },
    mount(root, P) {
      const X_alpha = EX.alpha;
      const PI = EX.data().primeIndex; if (!PI) { root.appendChild(h('div', { class: 'err' }, 'data/prime_index_counts.js not loaded')); return; }
      const save = () => EX.setHash(P);
      root.appendChild(EX.guide('spectra', [
        'Fix a base <span class="c-b">b</span>. A prime p has index <span class="c-d">d = (p\u22121)/L<sub>b</sub>(p)</span>; a composite n has an index in base b only when b<sup>n\u22121</sup> \u2261 1, i.e. when it is a pseudoprime. The yellow bars count the primes up to X with each index; the white marks are the densities predicted by Artin\u2019s conjecture in the form of Wagstaff and Moree <span class="badge GRH">GRH</span>. The red bars count all composites with that index in base b \u2014 for every size, not only up to X: each row is finite.',
        'The difference is not a matter of degree: for d \u2264 64 there are 234 composites in all (in every base together), against about 98% of all primes. Below: the probability that a number of index d is prime, and the "rescue" \u2014 how several bases together squeeze the combined index of the primes to 1.'],
        [['base 2', { b: 2 }], ['base 10 to 10^8', { b: 10, X: 8 }], ['base 5 (index 5 is empty)', { b: 5, D: 20 }], ['prob[n, 4] at 10^6', { pd: 4, pX: 6 }], ['prob[n, 61] at 10^9', { pd: 61, pX: 9 }], ['three bases 2, 3, 5', { mb: '2,3,5' }]]));
      const top = h('div'), prob = h('div'), multi = h('div');
      root.appendChild(top); root.appendChild(h('div', { class: 'grid g2', style: { marginTop: '12px' } }, prob, multi));
      // ---------------------------------------------------------------- the two spectra side by side
      const cv = EX.canvas(1100, 420, { fit: true, aspect: 0.36, pad: 28 });
      const info = h('div', { class: 'statusline' });
      const fb = EX.select('base b', BASES.map(b => [b, String(b)]), P.b, v => { P.b = v; save(); draw(); });
      const fX = EX.select('primes up to X', PI.checkpoints.map((x, i) => [String(Math.round(Math.log10(x))), '10^' + Math.round(Math.log10(x))]), P.X, v => { P.X = v; save(); draw(); });
      const fD = EX.select('indices shown', [['20', 'd \u2264 20'], ['40', 'd \u2264 40'], ['64', 'd \u2264 64'], ['128', 'd \u2264 128']], P.D, v => { P.D = v; save(); draw(); });
      top.appendChild(EX.panel('Primes and composites by their index in base b', 'log scale', h('div', { class: 'controls' }, fb, fX, fD), cv.el,
        h('div', { class: 'legend' }, h('span', null, h('i', { style: { background: C.n } }), 'primes p \u2264 X with index d (COMPUTED)'), h('span', null, h('i', { style: { background: '#fff' } }), 'Wagstaff\u2013Moree prediction \u03b4(b, d)\u00b7\u03c0(X) (GRH)'), h('span', null, h('i', { style: { background: C.comp } }), 'all composites of index d in base b, any size (COMPUTED, rows complete)'), h('span', null, h('i', { style: { background: X_alpha(C.comp, 0.35) } }), 'all composites of index d in some base: |E(d)|')), info));
      const ebCache = new Map();
      function compositesInBase(b, d) { // members n of E(d) (complete below 10^28) with ord_n(b) = (n-1)/d exactly
        const key = b + ':' + d; if (ebCache.has(key)) return ebCache.get(key); const E = EX.rowE(d); if (!E) return null;
        const list = E.members.filter(m => { const nn = BigInt(m.n); if (nn % BigInt(b) === 0n || NT.gcd(nn, b) !== 1n && NT.gcd(nn, b) !== 1) return false; return NT.B(NT.order(b, nn)) * BigInt(d) === nn - 1n; });
        const r = { list, all: E.members.length, complete: E.complete }; ebCache.set(key, r); return r;
      }
      EX.compositesInBase = compositesInBase;
      function draw() {
        const b = +P.b, X = 10 ** +P.X, Dm = +P.D; const c = PI.counts[b].find(z => z.X === X); const dens = PI.densities[b];
        const { ctx, w: W, h: H } = cv; cv.clear(); const box = [64, 14, W - 80, H - 54];
        const ymax = Math.ceil(Math.log10(c.primes)) + 0.2;
        const { fx, fy } = EX.axes(ctx, box, [0.4, Dm + 0.6], [-0.5, ymax], { xticks: Array.from({ length: Dm }, (_, i) => i + 1).filter(d => d === 1 || d % (Dm > 64 ? 8 : Dm > 20 ? 4 : 1) === 0).map(d => [d, String(d)]), yticks: Array.from({ length: Math.floor(ymax) + 1 }, (_, k) => [k, k === 0 ? '1' : '1e' + k]), xlabel: 'index d', ylabel: 'how many (log scale)', ylabelOff: 50 });
        const bw = (fx(2) - fx(1)) * 0.38; const ly = v => v > 0 ? fy(Math.log10(v)) : null; const y0 = fy(-0.5);
        let massShown = 0, compTotal = 0, compAll = 0;
        for (let d = 1; d <= Dm; d++) {
          const pc = c.byD[d - 1]; const x = fx(d);
          if (pc > 0) { ctx.fillStyle = C.n; ctx.fillRect(x - bw, ly(pc), bw, y0 - ly(pc)); }
          const pred = dens[d - 1] * c.primes; if (pred >= 1) { ctx.fillStyle = '#fff'; ctx.fillRect(x - bw - 2, ly(pred) - 1, bw + 4, 2.5); }
          massShown += pc;
          if (d >= 4) { const E = EX.rowE(d); const cb = compositesInBase(b, d); compAll += E.members.length; compTotal += cb.list.length;
            if (E.members.length) { ctx.fillStyle = X_alpha(C.comp, 0.35); ctx.fillRect(x + 1, ly(E.members.length), bw, y0 - ly(E.members.length)); }
            if (cb.list.length) { ctx.fillStyle = C.comp; ctx.fillRect(x + 1, ly(cb.list.length), bw * 0.6, y0 - ly(cb.list.length)); }
          }
        }
        EX.text(ctx, `base ${b}, primes up to 10^${P.X}`, box[0] + box[2] - 6, box[1] + 14, { align: 'right', color: C.dim, size: 12 });
        cv.hit = { fx, box, Dm };
        const mass = NT.artinMass(b, Dm);
        info.innerHTML = `Primes up to 10^${P.X} with index \u2264 ${Dm} in base ${b}: <b class="c-n">${NT.group(massShown)}</b> of ${NT.group(c.primes)} (${(100 * massShown / c.primes).toFixed(3)} %; predicted ${(100 * mass).toFixed(3)} % <span class="badge GRH">GRH</span>). ` +
          `Composites with index d, 4 \u2264 d \u2264 ${Dm}, in base ${b}: <b class="c-comp">${compTotal}</b> in all (of any size); in some base: ${compAll} incidences. Rows 1\u20133 contain no composite <span class="badge PROVED">PROVED</span>.` +
          (b === 5 ? ' In base 5 no prime has index 5: \u03b4(5, 5) = 0 (the field Q(\u03b6\u2085) contains \u221a5).' : '');
      }
      cv.onresize = draw; draw();
      cv.el.addEventListener('mousemove', ev => { if (!cv.hit) return; const r = cv.el.getBoundingClientRect(); const x = ev.clientX - r.left; const d = Math.round((x - cv.hit.box[0]) / cv.hit.box[2] * cv.hit.Dm + 0.4); if (d < 1 || d > cv.hit.Dm) { EX.tip.hide(); return; }
        const b = +P.b, X = 10 ** +P.X; const c = PI.counts[b].find(z => z.X === X); const cb = d >= 4 ? compositesInBase(b, d) : { list: [] }; const E = d >= 4 ? EX.rowE(d) : { members: [] };
        EX.tip.show(ev.clientX, ev.clientY, `d = ${d}\nprimes <= 10^${P.X}: ${c.byD[d - 1]}\npredicted: ${(PI.densities[b][d - 1] * c.primes).toFixed(1)}  (delta = ${PI.densities[b][d - 1].toFixed(6)})\ncomposites of index ${d} in base ${b}: ${cb.list.length}${cb.list.length ? '  (' + cb.list.slice(0, 6).map(m => m.n).join(', ') + (cb.list.length > 6 ? ', ...' : '') + ')' : ''}\nin some base (E(${d})): ${E.members.length}`); });
      cv.el.addEventListener('mouseleave', () => EX.tip.hide());
      // ---------------------------------------------------------------- probability estimator
      const pOut = h('div'); const pc = EX.canvas(540, 260, { fit: true, aspect: 0.48, pad: 28 });
      const fpd = EX.field('index d (4..128)', P.pd, { width: 70, onChange: v => { P.pd = v; save(); est(); } });
      const fpX = h('input', { type: 'range', min: '2', max: '40', value: P.pX, style: { width: '160px' }, oninput: () => { P.pX = fpX.value; save(); est(); } });
      const fpb = EX.select('sampling', [['any', 'n on line d in some base'], ...BASES.map(b => [String(b), 'fixed base ' + b])], P.pb, v => { P.pb = v; save(); est(); });
      prob.appendChild(EX.panel('prob[n, d]: how likely is a number of index d to be prime?', 'red ticks: the composites; beyond n_max(d) it is 1', h('div', { class: 'controls' }, fpd, h('div', { class: 'field' }, h('label', null, 'size: n near 10^k (and X = 10^k)'), fpX), fpb), pOut, pc.el));
      function est() {
        EX.clear(pOut); const d = +P.pd, k = +P.pX, X = 10 ** k; if (!(d >= 1 && d <= 128)) { pOut.appendChild(h('div', { class: 'err' }, 'd between 1 and 128 (the rows are known completely below 10^28)')); return; }
        const fixed = P.pb !== 'any'; const b = +P.pb;
        const comp = (k2) => { if (d < 4) return 0; const lim = 10n ** BigInt(k2); if (fixed) return compositesInBase(b, d).list.filter(m => BigInt(m.n) <= lim).length; return EX.rowE(d).members.filter(m => BigInt(m.n) <= lim).length; };
        const primes = k2 => fixed ? NT.artinDensity(b, d) * NT.Li(10 ** k2) : NT.Li(10 ** k2) / NT.phi(d);
        const Pp = primes(k), Cc = comp(k), pr = Pp / (Pp + Cc);
        pOut.appendChild(h('div', { class: 'formula', html: (fixed ? `primes \u2248 \u03b4(${b}, ${d})\u00b7Li(X) = ${NT.artinDensity(b, d).toExponential(4)} \u00d7 ${NT.Li(X).toExponential(4)} = <span class="c-n">${fmtE(Pp)}</span>   <span class="badge GRH">GRH</span>\n` : `primes \u2248 Li(X)/\u03c6(${d}) = ${NT.Li(X).toExponential(4)} / ${NT.phi(d)} = <span class="c-n">${fmtE(Pp)}</span>   (primes \u2261 1 mod d) <span class="badge PROVED">PNT in progressions</span>\n`) +
          `composites \u2264 X = <span class="c-comp">${Cc}</span>   (${fixed ? 'members of E(' + d + ') with index exactly ' + d + ' in base ' + b : '|E(' + d + ') \u2229 [1, X]|'}, exact from the tables) <span class="badge COMPUTED">COMPUTED</span>\n` +
          `prob[n, ${d}] = P / (P + C) = <b>${pr === 1 ? '1' : pr > 0.999999 ? (1 - (Cc / (Pp + Cc))).toFixed(12) : pr.toFixed(6)}</b>` + (Cc ? `   (1 \u2212 ${(Cc / (Pp + Cc)).toExponential(3)})` : '') }));
        if (fixed && NT.artinDensity(b, d) === 0) pOut.appendChild(h('p', { class: 'c-comp' }, `\u03b4(${b}, ${d}) = 0: essentially no prime has index ${d} in base ${b}; a number with this index is almost surely composite.`));
        pOut.appendChild(h('p', { class: 'dim', html: 'Sampling model of the toolbox paper: n uniform among the integers \u2264 X on the line d. For fixed d the probability tends to 1 like 1 \u2212 e(d)\u03c6(d) log X / X <span class="badge PROVED">PROVED</span>; it stays near 1 uniformly for d \u2264 (2\u2212\u03b5) log X / log log X <span class="badge PROVED">PROVED</span>, while d \u2264 (1/2\u2212\u03b5) log n / log log n already forces primality for large n <span class="badge PROVED">PROVED</span>.' }));
        // ---- the local probability per decade [10^k2, 10^(k2+1)) and n_max(d)
        const members = d < 4 ? [] : (fixed ? compositesInBase(b, d).list : EX.rowE(d).members).map(m => BigInt(m.n)).sort((x, y) => (x < y ? -1 : 1));
        const nmaxHere = members.length ? members[members.length - 1] : null;
        const row = EX.lambdaMembers().rows.find(r => r.d === d); const G = EX.lambdaMembers().list.filter(m => m.d === d).map(m => BigInt(m.n)); const maxG = G.length ? G.reduce((x, y) => (x > y ? x : y)) : null;
        let M = 1; while (M * 2 <= d - 1) M *= 2; const M1 = BigInt(M + 1); const bound = d >= 4 ? (M1 ** BigInt(2 * M) - M1 ** BigInt(M)) / BigInt(M) : null;
        const localComp = k2 => members.filter(x => x >= 10n ** BigInt(k2) && x < 10n ** BigInt(k2 + 1)).length;
        const localPrimes = k2 => Math.max(0, primes(k2 + 1) - primes(k2));
        const lc = localComp(k), lp = localPrimes(k);
        pOut.appendChild(h('div', { class: 'formula', html: `<b>local</b>: n of index ${d} with ${k} \u2264 log<sub>10</sub> n < ${k + 1}: about ${fmtE(lp)} primes, ${lc} composite(s): prob[n, ${d}] = ${lc ? (lp / (lp + lc)).toPrecision(8) : '<b>1</b>'}\n` +
          (d < 4 ? `rows 1\u20133 contain no composite: prob = 1 for every n <span class="badge PROVED">PROVED</span>` :
          `n<sub>max</sub>(${d}) = max G(${d}) = <span class="c-comp">${maxG === null ? 'no member' : EX.short(maxG, 14)}</span>` + (maxG !== null ? ` (10^${NT.log10(maxG).toFixed(1)})` : '') + (d <= 64 ? ' <span class="badge COMPUTED">complete row, paper A</span>' : row && row.complete ? ' <span class="badge COMPUTED">complete row, paper C</span>' : ' largest known; the row is complete below 10^28 <span class="badge OPEN">above</span>') +
          `\nlargest composite of this sampling (${fixed ? 'index ' + d + ' in base ' + b : 'E(' + d + ')'}): ${nmaxHere === null ? 'none' : EX.short(nmaxHere, 14)}` +
          `\nproved bound (paper A): max G(d) \u2264 ((M+1)^(2M) \u2212 (M+1)^M)/M, M = ${M}: 10^${NT.log10(bound).toFixed(1)}` + (maxG !== null ? ` \u2014 ${(NT.log10(bound) - NT.log10(maxG)).toFixed(1)} orders of magnitude above the true maximum` : '')) }));
        const { ctx, w: W, h: H } = pc; pc.clear(); const box = [54, 14, W - 70, H - 56];
        const xmax = Math.max(8, Math.min(60, Math.ceil(Math.max(nmaxHere ? NT.log10(nmaxHere) : 0, bound ? NT.log10(bound) : 0, k + 1)) + 2));
        const { fx, fy } = EX.axes(ctx, box, [1, xmax], [-26, 0.5], { xticks: (xmax <= 14 ? [1, 2, 4, 6, 8, 10, 12, 14] : [1, 5, 10, 15, 20, 25, 28, 30, 40, 50, 60]).filter(x => x <= xmax).map(x => [x, '1e' + x]), yticks: [[0, '1'], [-5, '1e-5'], [-10, '1e-10'], [-15, '1e-15'], [-20, '1e-20'], [-25, '1e-25']], xlabel: 'size of n (log scale)', ylabel: 'chance n is composite', ylabelOff: 46 });
        const xm = nmaxHere ? NT.log10(nmaxHere) : (d < 4 ? 1 : 1);
        // regimes
        ctx.fillStyle = X_alpha(C.L, 0.10); ctx.fillRect(fx(Math.max(1, xm)), box[1], box[0] + box[2] - fx(Math.max(1, xm)), box[3]);
        EX.text(ctx, 'prob = 1 exactly: a theorem', fx(Math.max(1, xm)) + 6, box[1] + 14, { color: C.L, size: 12 });
        if (nmaxHere) EX.text(ctx, 'estimate' + (fixed ? ' (GRH)' : ''), fx(1) + 4, box[1] + 44, { color: C.dim, size: 12 });
        // local curve, step per decade
        ctx.strokeStyle = C.comp; ctx.lineWidth = 2; ctx.beginPath(); let first = true;
        for (let k2 = 1; k2 < xmax; k2++) { const c2 = localComp(k2), p2 = localPrimes(k2); const v = c2 ? Math.max(-26, Math.log10(c2 / (p2 + c2))) : null;
          if (v === null) { if (!first) ctx.stroke(); first = true; ctx.beginPath(); continue; } const y = fy(v); if (first) { ctx.moveTo(fx(k2), y); first = false; } else ctx.lineTo(fx(k2), y); ctx.lineTo(fx(k2 + 1), y); }
        ctx.stroke();
        // the composites on the axis
        for (const x of members) { const lx = fx(NT.log10(x)); ctx.strokeStyle = C.comp; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(lx, box[1] + box[3]); ctx.lineTo(lx, box[1] + box[3] - 9); ctx.stroke(); }
        if (nmaxHere) { const lx = fx(xm); ctx.strokeStyle = C.d; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(lx, box[1]); ctx.lineTo(lx, box[1] + box[3]); ctx.stroke(); ctx.setLineDash([]); EX.text(ctx, 'n_max', lx + 3, box[1] + box[3] - 14, { color: C.d, size: 11 }); }
        if (bound && NT.log10(bound) <= xmax) { const lx = fx(NT.log10(bound)); ctx.strokeStyle = C.lam; ctx.beginPath(); ctx.moveTo(lx, box[1]); ctx.lineTo(lx, box[1] + box[3]); ctx.stroke(); EX.text(ctx, 'proved bound', lx + 3, box[1] + 74, { color: C.lam, size: 11 }); }
        else if (bound) EX.text(ctx, `proved bound at 1e${NT.log10(bound).toFixed(0)} \u2192`, box[0] + box[2] - 4, box[1] + 30, { color: C.lam, size: 11, align: 'right' });
        ctx.fillStyle = C.n; ctx.beginPath(); ctx.arc(fx(k + 0.5), fy(lc ? Math.max(-26, Math.log10(lc / (lp + lc))) : 0.2), 5, 0, 7); ctx.fill();
        if (!members.length) EX.text(ctx, d < 4 ? 'no composite has this index' : 'no composite of this kind at any size: prob = 1', W / 2, H / 2, { align: 'center', color: C.L, size: 14 });
        if (d > 64 && row && !row.complete) EX.text(ctx, 'row open above 1e28: the theorem regime starts at 1e28 only if no 7-prime member exists', fx(28) - 4, box[1] + 46, { color: C.comp, size: 10.5, align: 'right' });
      }
      pc.onresize = est;
      const fmtE = v => v >= 1e6 ? v.toExponential(4) : v.toFixed(1);
      est();
      // ---------------------------------------------------------------- the combined index of several bases (the rescue)
      const mOut = h('div'); const mc = EX.canvas(540, 260, { fit: true, aspect: 0.48, pad: 28 });
      const fmb = EX.field('bases (comma separated, 1\u20134)', P.mb, { width: 120, onChange: v => { P.mb = v; save(); } });
      const fmN = EX.select('primes up to', [['5', '10^5'], ['6', '10^6'], ['7', '10^7']], P.mN, v => { P.mN = v; save(); });
      const prog = h('div', { class: 'progress' }, h('div'));
      multi.appendChild(EX.panel('The rescue: the combined index of several bases', 'computed live', h('div', { class: 'controls' }, fmb, fmN, EX.button('Compute', () => multiRun(), 'primary')), prog, mOut, mc.el));
      async function multiRun() {
        const bs = String(fmb.input.value).split(/[,\s]+/).filter(Boolean).map(Number).filter(x => x >= 2 && x < 1e6).slice(0, 4); if (!bs.length) return; P.mb = bs.join(','); save();
        EX.clear(mOut); mOut.appendChild(h('div', { class: 'dim' }, 'computing\u2026')); const N = 10 ** +P.mN;
        let r; try { r = await EX.run('combinedIndex', { N, bases: bs }, f => { prog.firstChild.style.width = (100 * f) + '%'; }); } catch (e) { EX.clear(mOut); mOut.appendChild(h('div', { class: 'err' }, e.message)); return; }
        prog.firstChild.style.width = '100%';
        lastMulti = { r, bs }; drawMulti();
      }
      let lastMulti = null; mc.onresize = () => drawMulti();
      function drawMulti() {
        if (!lastMulti) return; const { r, bs } = lastMulti;
        const cnt = new Map(r.counts); const tot = r.total; const s1 = (cnt.get(1) || 0) / tot; let le3 = 0, le64 = 0; for (const [d, c] of cnt) { if (d <= 3) le3 += c; if (d <= 64) le64 += c; }
        // rank-r Artin constant prod_q (1 - 1/(q^r (q-1))), r = number of bases (multiplicatively independent bases assumed)
        const rr = bs.length; let A = 1; for (const q of NT.primesUpTo(200000)) A *= 1 - 1 / (q ** rr * (q - 1));
        EX.clear(mOut);
        mOut.appendChild(h('div', { class: 'formula', html: `bases ${bs.join(', ')}: combined period L = lcm(L<sub>b</sub>(p)), combined index d = (p\u22121)/L\nprimes p \u2264 10^${P.mN} (not dividing a base): ${NT.group(tot)}\nshare with d = 1: <b>${s1.toFixed(4)}</b>    d \u2264 3: ${(le3 / tot).toFixed(4)}    d \u2264 64: ${(le64 / tot).toFixed(6)}\nrank-${rr} Artin constant \u220f(1 \u2212 1/(q<sup>${rr}</sup>(q\u22121))) = ${A.toFixed(6)}` }));
        mOut.appendChild(h('p', { class: 'dim', html: `<span class="badge COMPUTED">COMPUTED</span> counts; the constant is the heuristic share of primes for which ${rr} multiplicatively independent bases generate the whole group <span class="badge HEURISTIC">HEURISTIC</span> (a rank-${rr} form of Artin\u2019s conjecture). With two or three bases almost every prime has combined index 1 \u2014 while a composite n passes every q-ladder in bases 2 and 3 only very rarely (below 10<sup>7</sup>: one number). See the bench for the ladders.` }));
        const { ctx, w: W, h: H } = mc; mc.clear(); const box = [54, 12, W - 70, H - 50]; const Dm = 24;
        const { fx, fy } = EX.axes(ctx, box, [0.4, Dm + 0.6], [-0.3, Math.ceil(Math.log10(tot)) + 0.2], { xticks: [1, 2, 3, 4, 6, 8, 12, 16, 20, 24].map(d => [d, String(d)]), yticks: Array.from({ length: Math.ceil(Math.log10(tot)) + 1 }, (_, k) => [k, k ? '1e' + k : '1']), xlabel: 'combined index d', ylabel: 'primes (log)', ylabelOff: 46 });
        const bw = (fx(2) - fx(1)) * 0.7;
        for (let d = 1; d <= Dm; d++) { const c = cnt.get(d) || 0; if (!c) continue; const y = fy(Math.log10(c)); ctx.fillStyle = d === 1 ? C.L : C.n; ctx.fillRect(fx(d) - bw / 2, y, bw, fy(-0.3) - y); }
      }
      multiRun();
      // ---------------------------------------------------------------- base-b pseudoprimes and their indices (live)
      {
        const out = h('div'); const c = EX.canvas(1100, 260, { fit: true, aspect: 0.24, pad: 28 }); const prog2 = h('div', { class: 'progress' }, h('div'));
        const fb2 = EX.select('base', BASES.map(b => [b, String(b)]), P.b, v => { P.b = v; save(); });
        const fN2 = EX.select('up to', [['5', '10^5'], ['6', '10^6'], ['7', '10^7']], '6', () => { });
        root.appendChild(h('div', { style: { height: '12px' } }));
        root.appendChild(EX.panel('All base-b pseudoprimes up to N, by index', 'computed live: most pseudoprimes have a huge index', h('div', { class: 'controls' }, fb2, fN2, EX.button('Compute', () => run2(), 'primary')), prog2, c.el, out));
        let last2 = null;
        async function run2() { const b = +fb2.input.value, N = 10 ** +fN2.input.value; EX.clear(out); out.appendChild(h('div', { class: 'dim' }, 'computing\u2026'));
          let r; try { r = await EX.run('pspIndex', { b, N }, f => { prog2.firstChild.style.width = (100 * f) + '%'; }); } catch (e) { EX.clear(out); out.appendChild(h('div', { class: 'err' }, e.message)); return; }
          prog2.firstChild.style.width = '100%'; last2 = { b, N, r }; draw2(); }
        function draw2() { if (!last2) return; const { b, N, r } = last2; const { ctx, w: W, h: H } = c; c.clear(); const box = [54, 12, W - 70, H - 46];
          const bins = new Array(10).fill(0); for (const x of r) bins[Math.min(9, Math.floor(Math.log10(x[2])))]++; const mx = Math.max(1, ...bins);
          const { fx, fy } = EX.axes(ctx, box, [-0.5, 9.5], [0, mx * 1.1], { xticks: bins.map((_, i) => [i, i === 0 ? '1\u20139' : '1e' + i]), yticks: [[0, '0'], [mx, String(mx)]], xlabel: 'index d = (n\u22121)/L of the pseudoprime (decades)' });
          const bw = (fx(1) - fx(0)) * 0.7; bins.forEach((v, i) => { if (!v) return; ctx.fillStyle = C.comp; ctx.fillRect(fx(i) - bw / 2, fy(v), bw, fy(0) - fy(v)); EX.text(ctx, v, fx(i), fy(v) - 4, { align: 'center', size: 11, color: C.text }); });
          const small = r.filter(x => x[2] <= 64); EX.clear(out);
          out.appendChild(h('p', { html: `${r.length} base-${b} pseudoprimes up to ${N.toExponential(0)}; median index ${r.length ? NT.group(r.map(x => x[2]).sort((a, b2) => a - b2)[Math.floor(r.length / 2)]) : '\u2014'}; with index \u2264 64: <b>${small.length}</b>` + (small.length ? ' (' + small.slice(0, 12).map(x => `${x[0]} (d = ${x[2]})`).join(', ') + ')' : '') + '. A pseudoprime of index d is a member of E(d): for d \u2264 64 it is one of the 234 table entries. <span class="badge COMPUTED">COMPUTED</span>' })); }
        c.onresize = draw2; run2();
      }
    },
  });
})();
