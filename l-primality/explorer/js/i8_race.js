/* Instrument 8: the order-finding race — naive stepping, baby-step giant-step and factor-based order computation
   on the same (b, n) with operation counters; measured scaling; asymptotic cost curves of order finding,
   factoring and primality testing. */
(function () {
  'use strict';
  const { h, C } = EX;
  EX.register({
    id: 'race', short: 'Order-finding race', title: 'The order-finding race', subtitle: 'computing L is the expensive part',
    defaults: { n: '1000000007', b: '10' },
    mount(root, P) {
      const X_alpha = EX.alpha;
      const save = () => EX.setHash(P);
      root.appendChild(EX.guide('race', [
        'Three ways to find the period L = ord<sub>n</sub>(b). <b>Stepping</b> multiplies by b until 1 comes back: L multiplications. <b>Baby-step giant-step</b> stores \u221an powers and jumps in steps of \u221an: about 2\u221an multiplications and \u221an memory. <b>Factor-based</b>: if the factorization of n (hence of \u03bb(n)) is known, L is found with a few modular powers \u2014 but the factorization has to be paid for first.',
        'The bottom chart puts the costs side by side as functions of the number of digits: order finding without factorization is exponential in the digits; with it, the cost is that of factoring (sub-exponential: ECM, quadratic sieve, number field sieve); primality tests are polynomial. Order finding is as hard as factoring (Shor\u2019s reduction), which a quantum computer would do in polynomial time. <span class="badge LITERATURE">LITERATURE</span>: complexity formulas with constants omitted.'],
        [['10^9+7', { n: '1000000007', b: 10 }], ['a 12-digit prime', { n: 'nextprime(10^12)', b: 10 }], ['a 16-digit semiprime', { n: '100000007*1000000007', b: 2 }], ['2^61-1', { n: '2^61-1', b: 3 }], ['91', { n: 91, b: 10 }]]));
      const fN = EX.field('n', P.n, { width: 260, onChange: v => { P.n = v; } }), fB = EX.field('base b', P.b, { width: 70, onChange: v => { P.b = v; } });
      const bars = h('div'); const status = h('span', { class: 'dim' });
      root.appendChild(h('div', { class: 'controls' }, fN, fB, EX.button('Start the race', () => { P.n = fN.input.value; P.b = fB.input.value; save(); race(); }, 'primary'), EX.button('Stop', () => { EX.killWorker(); status.textContent = 'stopped'; }), status));
      const rc = EX.canvas(1100, 230, { fit: true, aspect: 0.25, pad: 28 });
      root.appendChild(EX.panel('The race', 'modular multiplications used (log scale); time in ms', rc.el, bars));
      const lanes = { naive: { name: 'stepping  x \u2192 b\u00b7x', color: C.comp }, bsgs: { name: 'baby-step giant-step', color: C.d }, factor: { name: 'factor n, then a few powers', color: C.L } };
      let state = {}; let raceTok = 0;
      async function race() {
        const pn = EX.parse(P.n), pb = EX.parse(P.b); if (!pn.ok || !pb.ok) { status.textContent = pn.err || pb.err; return; }
        const n = pn.v, b = pb.v; if (NT.gcd(n, b) !== 1n && NT.gcd(n, b) !== 1) { status.textContent = 'gcd(b, n) > 1'; return; }
        const my = ++raceTok; state = { n, b, naive: { run: true, t0: performance.now() }, bsgs: { run: true, t0: performance.now() }, factor: { run: true, t0: performance.now() } }; status.textContent = 'running\u2026';
        const lim = 3e7; const digits = n.toString().length;
        const jobs = [['factor', { which: 'factor', n: String(n), b: String(b), timeMs: 30000 }], ['bsgs', { which: 'bsgs', n: String(n), b: String(b) }], ['naive', { which: 'naive', n: String(n), b: String(b), max: lim }]];
        for (const [k, args] of jobs) {
          if (k === 'bsgs' && digits > 15) { state[k] = { done: true, skipped: 'n too large for the table (' + digits + ' digits: \u221an entries)' }; continue; }
          if (k === 'naive' && state.factor.L && Number(state.factor.L) > lim) { state[k] = { done: true, skipped: `L = ${EX.short(state.factor.L, 10)} > ${lim.toExponential(0)} steps: would take ${(Number(state.factor.L) / 2e7).toExponential(1)} s` }; continue; }
          try { const r = await EX.run('race', args); if (my !== raceTok) return; state[k] = Object.assign({ done: true }, r); } catch (e) { state[k] = { done: true, skipped: e.message }; }
        }
        status.textContent = 'done'; renderBars();
        const f = state.factor; if (f && f.L) measured.push({ D: digits, naive: state.naive.mul, bsgs: state.bsgs.mul, factorMs: f.factorMs, mul: f.mul }); drawScale();
      }
      EX.loop(() => drawRace());
      function drawRace() {
        const { ctx, w: W, h: H } = rc; rc.clear(); const box = [210, 18, W - 240, H - 46];
        const { fx } = EX.axes(ctx, box, [0, 12], [0, 3], { xticks: [0, 2, 4, 6, 8, 10, 12].map(x => [x, x ? '1e' + x : '1']), xlabel: 'modular multiplications' });
        ['naive', 'bsgs', 'factor'].forEach((k, i) => { const y = box[1] + i * (box[3] / 3) + 8; const s = state[k] || {}; const L = lanes[k];
          EX.text(ctx, L.name, 10, y + 14, { color: L.color, size: 13 });
          let v; if (s.done && s.skipped && state.factor && state.factor.L) { v = Math.log10(Number(state.factor.L)); ctx.strokeStyle = L.color; ctx.setLineDash([4, 4]); ctx.strokeRect(box[0], y, Math.max(2, fx(v) - box[0]), 18); ctx.setLineDash([]); } else if (s.done && s.mul) v = Math.log10(s.mul); else if (s.run) { const t = (performance.now() - s.t0) / 1000; v = Math.min(11.5, Math.log10(1 + t * 2e7)); } else v = 0;
          if (v === undefined || !isFinite(v)) v = 0;
          if (!s.skipped) { ctx.fillStyle = X_alpha(L.color, s.done ? 0.9 : 0.45); ctx.fillRect(box[0], y, Math.max(2, fx(v) - box[0]), 18); }
          const lab = s.skipped ? s.skipped : s.done ? `L = ${EX.short(s.L, 10)}, ${NT.group(s.mul)} mult., ${s.ms ? s.ms.toFixed(0) : '?'} ms` + (k === 'factor' && s.factorMs !== undefined ? ` (factoring ${s.factorMs.toFixed(0)} ms, then ${s.mul} mult.)` : '') : s.run ? 'running\u2026' : '';
          EX.text(ctx, lab, Math.min(W - 10, fx(v) + 8), y + 14, { color: C.text, size: 12, mono: true, align: fx(v) + 8 > W - 300 ? 'right' : 'left' }); });
      }
      function renderBars() { EX.clear(bars); const s = state; const agree = ['naive', 'bsgs', 'factor'].map(k => s[k] && s[k].L).filter(Boolean).map(String);
        bars.appendChild(h('p', { html: agree.length > 1 ? (new Set(agree).size === 1 ? `All methods agree: L = <span class="c-L">${EX.short(agree[0], 16)}</span>` : '<span class="c-comp">methods disagree: ' + agree.join(', ') + '</span>') + (s.factor && s.factor.L ? `; index (n\u22121)/L = ${(s.n - 1n) % NT.B(s.factor.L) === 0n ? '<span class="c-d">' + EX.short((s.n - 1n) / NT.B(s.factor.L), 12) + '</span>' : 'not an integer (b<sup>n\u22121</sup> \u2262 1)'}.` : '.') : '' })); }
      // ---------------------------------------------------------------- scaling
      const sc = EX.canvas(1100, 440, { fit: true, aspect: 0.4, pad: 28 }); const measured = [];
      const mBtn = EX.button('Measure: primes of 4 to 14 digits', () => measure()); const mStat = h('span', { class: 'dim' });
      root.appendChild(h('div', { style: { height: '12px' } }));
      root.appendChild(EX.panel('How the costs scale with the number of digits', 'log10 of the number of operations; constants omitted', h('div', { class: 'controls' }, mBtn, mStat), sc.el,
        h('div', { class: 'legend' }, CURVES().map(c => h('span', null, h('i', { style: { background: c.color } }), c.name)), h('span', null, h('i', { style: { background: '#fff' } }), 'measured here (dots)')),
        h('p', { class: 'dim', html: 'Order finding: stepping ~ n, baby-step giant-step and Pollard-rho type methods ~ \u221an (Sutherland: sometimes ~ n<sup>1/3</sup>). With the factorization of n: a few modular powers, ~ (log n)<sup>3</sup> bit operations, after factoring: trial division ~ \u221an, Pollard rho ~ n<sup>1/4</sup>, ECM ~ exp(\u221a(2 ln p ln ln p)) for the smallest factor p, quadratic sieve ~ exp(\u221a(ln n ln ln n)), number field sieve ~ exp((64/9)<sup>1/3</sup>(ln n)<sup>1/3</sup>(ln ln n)<sup>2/3</sup>). Primality: Miller\u2013Rabin and BPSW ~ (log n)<sup>3</sup>, ECPP ~ (log n)<sup>4</sup> (heuristic), AKS ~ (log n)<sup>6</sup> (Lenstra\u2013Pomerance). Shor: ~ (log n)<sup>3</sup> quantum gates. <span class="badge LITERATURE">LITERATURE</span> <span class="badge HEURISTIC">HEURISTIC constants</span>' })));
      function CURVES() {
        const ln10 = Math.LN10; const L = (D, a, c) => { const ln = D * ln10; return Math.log10(Math.exp(c * Math.pow(ln, a) * Math.pow(Math.log(ln), 1 - a))); };
        return [
          { name: 'stepping ~ n', color: C.comp, f: D => D },
          { name: 'BSGS / rho ~ \u221an', color: C.d, f: D => D / 2 },
          { name: 'Pollard rho factoring ~ n^(1/4)', color: '#e0a060', f: D => D / 4 },
          { name: 'ECM, factor p ~ \u221an', color: C.lam, f: D => L(D / 2, 0.5, Math.SQRT2) },
          { name: 'quadratic sieve', color: C.phi, f: D => L(D, 0.5, 1) },
          { name: 'number field sieve', color: '#b39ddb', f: D => L(D, 1 / 3, Math.cbrt(64 / 9)) },
          { name: 'AKS ~ (log n)^6', color: '#9fa8da', f: D => 6 * Math.log10(D * 3.32) },
          { name: 'ECPP ~ (log n)^4', color: C.base, f: D => 4 * Math.log10(D * 3.32) },
          { name: 'Miller\u2013Rabin ~ (log n)^3', color: C.L, f: D => 3 * Math.log10(D * 3.32) },
          { name: 'Shor (quantum) ~ (log n)^3', color: '#80cbc4', f: D => 3 * Math.log10(D * 3.32) + 0.3, dash: true },
        ];
      }
      function drawScale() {
        const { ctx, w: W, h: H } = sc; sc.clear(); const box = [56, 12, W - 76, H - 50];
        const { fx, fy } = EX.axes(ctx, box, [1, 400], [0, 60], { xticks: [1, 50, 100, 150, 200, 250, 300, 350, 400].map(x => [x, String(x)]), yticks: [0, 10, 20, 30, 40, 50, 60].map(y => [y, y ? '1e' + y : '1']), xlabel: 'digits of n', ylabel: 'operations', ylabelOff: 44 });
        ctx.save(); ctx.beginPath(); ctx.rect(box[0], box[1], box[2], box[3]); ctx.clip();
        for (const c of CURVES()) { ctx.strokeStyle = c.color; ctx.lineWidth = 2; if (c.dash) ctx.setLineDash([6, 4]); ctx.beginPath(); for (let D = 1; D <= 400; D += 1) { const y = fy(c.f(D)); if (D === 1) ctx.moveTo(fx(D), y); else ctx.lineTo(fx(D), y); } ctx.stroke(); ctx.setLineDash([]);
          const Dl = c.f(400) > 60 ? Math.min(400, 60 / (c.f(100) / 100)) : 380; EX.text(ctx, c.name.split(' ~')[0].split(',')[0], fx(Math.min(380, Dl)) - 4, fy(Math.min(58, c.f(Math.min(380, Dl)))) - 5, { color: c.color, size: 11, align: 'right' }); }
        // RSA-sized marker
        ctx.strokeStyle = X_alpha(C.dim, 0.6); ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(fx(250), box[1]); ctx.lineTo(fx(250), box[1] + box[3]); ctx.stroke(); ctx.setLineDash([]);
        EX.text(ctx, '250 digits: the largest numbers factored so far are of this size (NFS)', fx(250) + 4, box[1] + 14, { color: C.dim, size: 11 });
        for (const m of measured) { if (m.naive) { ctx.fillStyle = C.comp; ctx.beginPath(); ctx.arc(fx(m.D), fy(Math.log10(m.naive)), 4, 0, 7); ctx.fill(); } if (m.bsgs) { ctx.fillStyle = C.d; ctx.beginPath(); ctx.arc(fx(m.D), fy(Math.log10(m.bsgs)), 4, 0, 7); ctx.fill(); } if (m.mul) { ctx.fillStyle = C.L; ctx.beginPath(); ctx.arc(fx(m.D), fy(Math.log10(m.mul)), 4, 0, 7); ctx.fill(); } }
        ctx.restore();
      }
      sc.onresize = drawScale; drawScale();
      async function measure() {
        mBtn.disabled = true;
        for (let D = 4; D <= 14; D += 2) { const p = NT.parse('nextprime(' + (10n ** BigInt(D - 1) * 3n) + ')'); mStat.textContent = `D = ${D}: ${p}`;
          const rec = { D }; try { const f = await EX.run('race', { which: 'factor', n: String(p), b: '10' }); rec.mul = f.mul; rec.factorMs = f.factorMs;
            const bs = await EX.run('race', { which: 'bsgs', n: String(p), b: '10' }); rec.bsgs = bs.mul;
            if (Number(f.L) < 3e7) { const nv = await EX.run('race', { which: 'naive', n: String(p), b: '10', max: 3e7 }); rec.naive = nv.mul; } } catch (e) { mStat.textContent = e.message; break; }
          measured.push(rec); drawScale(); }
        mStat.textContent = 'measured: dots at the digit counts (red: stepping, orange: BSGS, green: multiplications after factoring)'; mBtn.disabled = false;
      }
      race();
    },
    unmount() { EX.killWorker(); },
  });
})();
