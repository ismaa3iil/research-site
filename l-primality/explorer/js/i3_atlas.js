/* Instrument 3: the lambda-spectrum atlas — the rows G(d), d <= 128, as an explorable chart. */
(function () {
  'use strict';
  const { h, C } = EX;
  EX.register({
    id: 'atlas', short: '\u03bb-atlas', title: 'Atlas of the \u03bb-spectrum', subtitle: 'all odd composites with index d\u03bb(n) \u2264 128',
    defaults: { d: '', n: '', om: '1234567', carm: '0', inh: '0' },
    mount(root, P) {
      const X_alpha = EX.alpha, X_facs = s => EX.facStrHTML(s);
      const M = EX.lambdaMembers(); const D = EX.data().lambda; const NB = EX.data().numbers;
      if (!M) { root.appendChild(h('div', { class: 'err' }, 'data/lambda_spectrum.js not loaded')); return; }
      const nums = NB ? JSON.parse(JSON.stringify(NB.macros).replace(/--/g, '\u2013').replace(/\\\\cdot/g, '\u00b7')) : { A: {}, C: {} };
      root.appendChild(EX.guide('atlas', [
        'Every odd composite n has one index <span class="c-d">d\u03bb(n) = (n\u22121)/gcd(n\u22121, \u03bb(n))</span>, the smallest index it can have as a pseudoprime in any base. Each dot is one composite, placed at its row d (horizontally) and its size log<sub>10</sub> n (vertically), coloured by its number of distinct prime factors \u03c9. All primes sit in the single column d = 1, which goes on forever; the composite rows are <b>finite</b> (Somer) <span class="badge PROVED">PROVED</span>.',
        'Rows 1\u201364 are complete (paper A) <span class="badge COMPUTED">COMPUTED, three programs</span>. In rows 65\u2013128 all members with at most five prime factors are known and every row is complete below 10<sup>28</sup>; 18 rows (red bands) could still contain a Carmichael number with exactly seven prime factors above 10<sup>28</sup> (paper C) <span class="badge OPEN">OPEN</span>. The pink steps are paper A\u2019s explicit size bound for each dyadic block of rows. Click a dot for its anatomy, a column for the row.'],
        [['row 7: 15 and 561', { d: 7 }], ['row 49 and its giant', { d: 49, n: '1208361237478669' }], ['Carmichael numbers only', { carm: 1 }], ['two prime factors only', { om: '2' }], ['inherited members too', { inh: 1, d: 12 }], ['row 65 (open)', { d: 65 }], ['row 101 (complete, 29 members)', { d: 101 }]]));
      const om = new Set(String(P.om || '1234567').split('').map(Number));
      const chips = h('div', { class: 'row' }, h('span', { class: 'dim' }, '\u03c9 ='), [1, 2, 3, 4, 5, 6, 7].map(k => { const b = h('button', { class: 'chip' + (om.has(k) ? ' on' : ' off'), style: { borderColor: EX.OMEGA[k - 1] }, onclick: () => { if (om.has(k)) om.delete(k); else om.add(k); b.className = 'chip' + (om.has(k) ? ' on' : ' off'); P.om = [...om].sort().join(''); save(); draw(); } }, String(k)); return b; }),
        mkToggle('Carmichael only (\u03ba = 1)', 'carm'), mkToggle('show inherited members of E(d)', 'inh'));
      function mkToggle(label, key) { const b = h('button', { class: 'chip' + (P[key] === '1' || P[key] === 1 ? ' on' : ''), onclick: () => { P[key] = (P[key] === '1' || P[key] === 1) ? '0' : '1'; b.className = 'chip' + (P[key] === '1' ? ' on' : ''); save(); draw(); } }, label); return b; }
      root.appendChild(h('div', { class: 'controls' }, chips));
      const cv = EX.canvas(1000, 560, { fit: true, aspect: 0.52, pad: 28 });
      const side = h('div'); const sel = h('div');
      const legend = h('div', { class: 'legend' }, [1, 2, 3, 4, 5, 6, 7].map(k => h('span', null, h('i', { style: { background: EX.OMEGA[k - 1] } }), '\u03c9 = ' + k)), h('span', null, h('i', { style: { background: X_alpha(C.comp, 0.5), borderRadius: '2px' } }), 'row not complete above 10^28'), h('span', null, h('i', { style: { background: C.lam, borderRadius: '2px' } }), 'paper A bound (log10)'));
      root.appendChild(h('div', { class: 'grid g21' }, h('div', null, EX.panel('Rows d = 1 \u2026 128', 'x: row d, y: log10 n, colour: \u03c9(n)', cv.el, legend), sel), side));
      const save = () => EX.setHash({ d: P.d, n: P.n, om: P.om === '1234567' ? '' : P.om, carm: P.carm === '1' ? 1 : '', inh: P.inh === '1' ? 1 : '' });
      const rows = new Map(M.rows.map(r => [r.d, r]));
      let pts = [];
      function visible(m) { return om.has(m.omega) && (P.carm !== '1' && P.carm !== 1 || m.kappa === 1); }
      function draw() {
        const { ctx, w: W, h: H } = cv; cv.clear(); const box = [54, 16, W - 70, H - 58];
        const YM = 36; const { fx, fy } = EX.axes(ctx, box, [-1, 130], [0, YM], { xticks: [1, 8, 16, 24, 32, 48, 64, 80, 96, 112, 128].map(x => [x, String(x)]), yticks: [0, 5, 10, 15, 20, 25, 28, 30, 35].map(y => [y, y === 0 ? '1' : '1e' + y]), xlabel: 'row d = d\u03bb(n)', ylabel: 'log10 n' });
        ctx.save(); ctx.beginPath(); ctx.rect(box[0], box[1], box[2], box[3]); ctx.clip();
        const cw = (fx(2) - fx(1));
        // incomplete rows
        for (const r of M.rows) if (!r.complete) { ctx.fillStyle = X_alpha(C.comp, 0.16); ctx.fillRect(fx(r.d) - cw / 2, box[1], cw, fy(28) - box[1]); }
        ctx.strokeStyle = X_alpha(C.comp, 0.5); ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(fx(64.5), fy(28)); ctx.lineTo(box[0] + box[2], fy(28)); ctx.stroke(); ctx.setLineDash([]);
        EX.text(ctx, 'every row known below 10^28', fx(66), fy(28) - 5, { color: X_alpha(C.comp, 0.9), size: 11 });
        // Somer / paper A block bounds
        for (const bk of D.blocks) { const [a, b] = bk.rows.split('-').map(Number); const lo = a, hi = b || a; const y = fy(Math.min(YM - 0.2, bk.log10bound));
          ctx.strokeStyle = C.lam; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx(lo - 0.5), y); ctx.lineTo(fx(hi + 0.5), y); ctx.stroke();
          EX.text(ctx, bk.log10bound > YM ? `bound 1e${bk.log10bound.toFixed(0)} \u2191` : `bound 1e${bk.log10bound.toFixed(1)}`, fx((lo + hi) / 2), Math.max(box[1] + 12, y - 5), { align: 'center', color: C.lam, size: 11 }); }
        // primes column
        const g = ctx.createLinearGradient(0, box[1], 0, box[1] + box[3]); g.addColorStop(0, X_alpha(C.n, 0.55)); g.addColorStop(1, X_alpha(C.n, 0.15));
        ctx.fillStyle = g; ctx.fillRect(fx(1) - cw * 0.35, box[1], cw * 0.7, box[3]);
        ctx.restore();
        EX.text(ctx, 'primes: d = 1, infinitely many', fx(1) + 8, box[1] + 34, { color: C.n, size: 12 });
        // selected row
        const sd = +P.d; if (sd >= 1 && sd <= 128) { ctx.fillStyle = X_alpha(C.d, 0.16); ctx.fillRect(fx(sd) - cw / 2, box[1], cw, box[3]); }
        pts = [];
        const inh = P.inh === '1' || P.inh === 1;
        if (inh && sd >= 4) { const E = EX.rowE(sd); for (const m of E.members) if (m.d !== sd && visible(m)) { const x = fx(sd) + cw * 0.25, y = fy(NT.log10(m.n)); ctx.strokeStyle = EX.OMEGA[m.omega - 1]; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.stroke(); pts.push({ x, y, m, inherited: true }); } }
        for (const m of M.list) { if (!visible(m)) continue; const x = fx(m.d), y = fy(NT.log10(m.n)); const hi = m.n === P.n; ctx.fillStyle = EX.OMEGA[m.omega - 1]; ctx.globalAlpha = sd && m.d !== sd ? 0.45 : 0.95; ctx.beginPath(); ctx.arc(x, y, hi ? 6 : m.d === sd ? 4 : 3, 0, 7); ctx.fill(); ctx.globalAlpha = 1; if (hi) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.stroke(); } pts.push({ x, y, m }); }
        cv.fx = fx; cv.box = box;
      }
      draw(); cv.onresize = draw;
      const near = ev => { const r = cv.el.getBoundingClientRect(); const x = ev.clientX - r.left, y = ev.clientY - r.top; let best = null, bd = 64; for (const p of pts) { const dd = (p.x - x) ** 2 + (p.y - y) ** 2; if (dd < bd) { bd = dd; best = p; } } return { best, x, y }; };
      cv.el.addEventListener('mousemove', ev => { const { best } = near(ev); if (best) EX.tip.show(ev.clientX, ev.clientY, `${best.inherited ? '[inherited into E(' + P.d + ')] ' : ''}n = ${best.m.n}\n= ${best.m.fac}\nd\u03bb = ${best.m.d}, \u03c9 = ${best.m.omega}, \u03ba = ${best.m.kappa}, H = ${best.m.H}`); else EX.tip.hide(); });
      cv.el.addEventListener('mouseleave', () => EX.tip.hide());
      cv.el.addEventListener('click', ev => { const { best, x } = near(ev); if (best) { P.n = best.m.n; P.d = String(best.m.d); } else { const d = Math.round((x - cv.box[0]) / cv.box[2] * 131 - 1); if (d >= 1 && d <= 128) { P.d = String(d); P.n = ''; } } save(); draw(); renderSide(); });
      function renderSide() {
        EX.clear(side); EX.clear(sel);
        const d = +P.d;
        // statistics
        side.appendChild(EX.panel('What is known', null, h('div', { html:
          `<p>Rows d \u2264 64: <b>${nums.A.ATotal}</b> composites, of which ${nums.A.APrimePowers} prime powers, ${nums.A.ATwoPrimes} with two, ${nums.A.AThreePrimes} with three, ${nums.A.AFourPrimes} with four prime factors; ${nums.A.ACarmichael} Carmichael numbers. Largest: ${nums.A.ALargest} = ${nums.A.ALargestFac.replace(/\\cdot/g, '\u00b7')} in row ${nums.A.ALargestD}. Rows ${nums.A.ASingleRows} have a single member. <span class="badge COMPUTED">COMPUTED, three programs</span></p>` +
          `<p>Rows 65\u2013128: ${nums.A.AKnownBeyond} known members; ${nums.C.CCompleteRows} rows complete; every row complete below 10<sup>28</sup>. A missing member ${nums.B ? 'is a Carmichael number with exactly seven prime factors' : ''} in one of the 18 open classes below. <span class="badge COMPUTED">COMPUTED</span> <span class="badge OPEN">OPEN above 10^28</span></p>` +
          `<p>First rows without any known member: ${nums.A.AGaps}; 2706 and 3555 were later found non-empty (paper B). Primality theorem (paper A): an odd n with a base b of period (n\u22121)/d, d \u2264 64, is prime unless n is in this table. <span class="badge PROVED">PROVED (with the computation)</span></p>` })));
        const oc = D.openClasses; side.appendChild(h('div', { style: { height: '10px' } }));
        side.appendChild(EX.panel('The 18 open classes', '(d, j, K, s): s primes, \u03c6(n)/L = j', h('div', { class: 'mono', style: { fontSize: '13px' } }, oc.map(o => h('button', { class: 'chip', onclick: () => { P.d = String(o.d); P.n = ''; save(); draw(); renderSide(); } }, `(${o.d}, ${o.j}, ${o.K}, ${o.s})`))),
          h('p', { class: 'dim', html: 'Each would consist of Carmichael numbers with exactly seven prime factors; none exists below 10<sup>28</sup> (four independent bounded searches, paper C). Also open in general: is every row beyond 128 non-empty? Row 135 has no member below 10<sup>20</sup>.' })));
        // the selected row
        if (d >= 1 && d <= 128) {
          const r = rows.get(d); const G = M.list.filter(m => m.d === d).sort((a, b) => (BigInt(a.n) < BigInt(b.n) ? -1 : 1)); const E = EX.rowE(d);
          const inh = E.members.filter(m => m.d !== d);
          sel.appendChild(h('div', { style: { height: '12px' } }));
          const head = d <= 3 ? `Row ${d} is empty: no odd composite has index ${d}` + (d === 1 ? ' (row 1 consists of the primes)' : '') + '. <span class="badge PROVED">PROVED</span>' :
            `G(${d}): <b>${r.g}</b>${r.gAtLeast ? ' or more' : ''} member(s)${r.complete ? ', complete' : ', complete below 10^28'}; E(${d}) (bases with index ${d}, inherited from rows dividing ${d}): ${r.e}${r.eAtLeast ? '+' : ''}. By \u03c9: ${r.byOmega.map((c, i) => c === null ? '' : (c ? `${c}\u00d7\u03c9${i + 1}` : '')).filter(Boolean).join(', ') || '\u2014'}` + (r.byOmega[5] === null ? '; six or seven prime factors: open above 10^28' : '') + '.';
          const tbl = h('table', { class: 'data' }, h('tr', null, h('th', null, 'n'), h('th', null, 'factorization'), h('th', null, '\u03c9'), h('th', null, '\u03ba'), h('th', null, 'H'), h('th', null, 'd\u03c6')),
            G.concat(inh).map(m => h('tr', { class: 'click' + (m.n === P.n ? ' hl' : ''), style: m.d !== d ? { opacity: 0.6 } : null, onclick: () => { P.n = m.n; save(); draw(); renderSide(); } }, h('td', { class: 'c-n' }, EX.short(m.n, 12) + (m.d !== d ? ' *' : '')), h('td', { html: X_facs(m.fac) }), h('td', null, String(m.omega)), h('td', null, String(m.kappa)), h('td', null, String(m.H)), h('td', null, String(m.dPhi)))));
          sel.appendChild(EX.panel('Row ' + d, inh.length ? '* inherited from row d\u03bb(n) | ' + d : null, h('p', { html: head }), h('div', { class: 'scroll', style: { maxHeight: '340px' } }, tbl)));
        }
        if (P.n && M.byN.has(P.n)) {
          const m = M.byN.get(P.n); const A = NT.anatomy(m.n, { factors: m.fac.split('*').map(t => { const [p, e] = t.split('^'); return [NT.B(p), e ? +e : 1]; }) });
          const bl = (() => { try { NT.rememberFactorization(m.n, A.factors); return NT.bestLiar(m.n); } catch (e) { return null; } })();
          sel.appendChild(h('div', { style: { height: '12px' } }));
          sel.appendChild(EX.panel('Anatomy of ' + EX.short(m.n), null, EX.kv([['factorization', h('span', { html: X_facs(m.fac) })], ['\u03bb(n), \u03c6(n)', `${EX.short(A.lambda)}, ${EX.short(A.phi)}`], ['L* = gcd(n\u22121, \u03bb)', h('span', { class: 'c-L' }, EX.short(A.Lstar))], ['d\u03bb, \u03ba, H, j, K', `${A.dLambda}, ${A.kappa}, ${A.H}, ${A.j}, ${A.K}`], ['(d\u03c6, j\u03c6)', `(${A.dPhi}, ${A.jPhi})`], ['Carmichael', A.carmichael ? 'yes' : 'no'],
            ['a base of index d\u03bb', bl ? h('span', { html: `b = <span class="c-b">${EX.short(bl.b)}</span>, period ${EX.short(bl.L)}` }) : '\u2014']]),
            h('div', { class: 'row', style: { marginTop: '6px' } }, h('a', { href: EX.hashFor('live', { n: m.n }) }, 'where does it live?'), h('a', { href: EX.hashFor('bench', { n: m.n }) }, 'toolbox bench'), BigInt(m.n) < 10n ** 12n ? h('a', { href: EX.hashFor('decimal', { n: m.n, b: bl ? bl.b : 10 }) }, '1/n in base b') : null)));
        }
      }
      renderSide();
    },
  });
})();
