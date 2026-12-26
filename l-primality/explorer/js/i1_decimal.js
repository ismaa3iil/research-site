/* Instrument 1: the decimal machine — long division of 1/n in base b, the remainder walk on a modular clock,
   period L, the chain L | lambda(n) | phi(n), the index, and the Midy splitter. */
(function () {
  'use strict';
  const { h, C } = EX;
  EX.register({
    id: 'decimal', short: 'Decimal machine', title: 'The decimal machine', subtitle: 'long division of 1/n as a walk r \u2192 b\u00b7r mod n',
    defaults: { n: '7', b: '10', r: '2', speed: '3', cyc: '0' },
    mount(root, P) {
      let n, b, info, err = null;
      const fN = EX.field('n', P.n, { width: 170, onChange: v => { P.n = v; recompute(); } });
      const fB = EX.field('base b', P.b, { width: 70, onChange: v => { P.b = v; recompute(); } });
      const speed = h('input', { type: 'range', min: '0', max: '6', step: '1', value: P.speed, style: { width: '120px' }, oninput: () => { P.speed = speed.value; save(); } });
      const playBtn = EX.button('Pause', () => togglePlay(), 'primary');
      const cycBtn = h('button', { class: 'chip' + (P.cyc === '1' ? ' on' : ''), title: 'draw every cycle of x -> b x mod n', onclick: () => { P.cyc = P.cyc === '1' ? '0' : '1'; cycBtn.className = 'chip' + (P.cyc === '1' ? ' on' : ''); save(); } }, 'all cycles of x \u2192 b\u00b7x');
      const ctrls = h('div', { class: 'controls' }, fN, fB, h('div', { class: 'field' }, h('label', null, 'speed'), speed), playBtn,
        EX.button('Step \u2192', () => { playing = false; playBtn.textContent = 'Play'; stepTo(Math.floor(k) + 1); }), EX.button('Restart', () => { k = 0; playing = true; playBtn.textContent = 'Pause'; }), EX.button('To the end', () => { k = maxK(); }), cycBtn);
      const errBox = h('div', { class: 'err' });
      root.appendChild(EX.guide('decimal', [
        'Dividing 1 by <span class="c-n">n</span> by hand, each step multiplies the <b>remainder</b> by the base <span class="c-b">b</span>, writes down the quotient digit, and keeps the new remainder <span class="mono">r \u2192 b\u00b7r mod n</span>. There are only n possible remainders, so the walk must repeat (pigeonhole): the expansion is periodic. On the clock every remainder is a point; every step is a chord. When <span class="mono">gcd(n, b) = 1</span> the walk is a pure cycle through 1, and its length is the period <span class="c-L">L</span>, the multiplicative order of b modulo n.',
        'Below the clock: the chain <span class="c-L">L</span> | <span class="c-lam">\u03bb(n)</span> | <span class="c-phi">\u03c6(n)</span>, and the index <span class="c-d">d = (n\u22121)/L</span> when L divides n\u22121 (then n is prime or a base-b pseudoprime). The Midy splitter cuts the repetend into r blocks and adds them.'],
        [['1/7: the cyclic number 142857', { n: 7, b: 10 }], ['1/13: two cycles of 6', { n: 13, b: 10, cyc: 1 }], ['1/41: eight cycles of 5', { n: 41, b: 10, cyc: 1 }], ['1/91: a composite that imitates a prime', { n: 91, b: 10, r: 2 }], ['1/17 in base 2', { n: 17, b: 2 }], ['1/12: pre-period', { n: 12, b: 10 }], ['1/27', { n: 27, b: 10, r: 3 }], ['1/487 (Wieferich: same period mod 487\u00b2)', { n: 487, b: 10 }], ['1/341 in base 2', { n: 341, b: 2, r: 2 }], ['1/561 in base 5', { n: 561, b: 5 }]]));
      root.appendChild(ctrls); root.appendChild(errBox);
      const tapeC = EX.canvas(760, 300, { fit: true, aspect: 0.36, pad: 28 });
      const clockC = EX.canvas(440, 440, { fit: true, aspect: 1, pad: 28, max: 450 });
      const chainBox = h('div'); const midyBox = h('div'); const factsBox = h('div');
      root.appendChild(h('div', { class: 'grid g2' },
        EX.panel('Long division', 'r \u00d7 b = digit \u00d7 n + new r', tapeC.el, factsBox),
        EX.panel('The remainder clock', 'points: residues mod n; chords: multiplication by b', clockC.el)));
      root.appendChild(h('div', { class: 'grid g2', style: { marginTop: '12px' } }, EX.panel('Period, \u03bb and \u03c6', null, chainBox), EX.panel('The Midy splitter', 'blocks of the repetend, added', midyBox)));

      let k = 0, playing = true;
      const maxK = () => info ? Math.min(info.pre.length + info.rep.length, 2000) : 0;
      function stepTo(x) { k = Math.max(0, Math.min(maxK(), x)); }
      function togglePlay() { playing = !playing; playBtn.textContent = playing ? 'Pause' : 'Play'; if (playing && k >= maxK()) k = 0; }
      function save() { EX.setHash({ n: P.n, b: P.b, r: P.r, speed: P.speed, cyc: P.cyc === '1' ? 1 : '' }); }
      function recompute() {
        const pn = EX.parse(P.n), pb = EX.parse(P.b); err = null;
        fN.input.classList.toggle('bad', !pn.ok); fB.input.classList.toggle('bad', !pb.ok);
        if (!pn.ok || !pb.ok) { err = !pn.ok ? pn.err : pb.err; }
        else if (pn.v < 2n) err = 'n must be at least 2'; else if (pb.v < 2n || pb.v > 36n) err = 'base between 2 and 36';
        else if (pn.v > 10n ** 40n) err = 'n up to 10^40 in this instrument (the period must be computed by factoring)';
        errBox.textContent = err || ''; if (err) return;
        n = pn.v; b = pb.v;
        try { info = NT.expand(n, b, 2000); } catch (e) { errBox.textContent = e.message; return; }
        k = 0; playing = true; playBtn.textContent = 'Pause'; save(); renderStatic();
      }
      function digitChar(x) { return x.toString(36).toUpperCase(); }
      function renderStatic() {
        // facts under the tape
        const L = BigInt(info.L), N = n;
        EX.clear(factsBox);
        const coprime = NT.gcd(N, b) === 1 || NT.gcd(N, b) === 1n;
        let R = null; try { if (coprime && L <= 400n) R = NT.repetendInteger(N, b); } catch (e) { R = null; }
        factsBox.appendChild(h('div', { class: 'statusline', html:
          (info.terminating ? `1/${N} terminates: every prime of n divides the base. ` : `pre-period ${info.preLen} digit(s), period <span class="c-L">L = ${NT.group(info.L)}</span>${info.truncated ? ' (digits shown: first ' + info.rep.length + ')' : ''}. `) +
          (R !== null ? `Repetend as an integer: R = (b<sup>L</sup> \u2212 1)/n${String(R).length < 60 ? ' = ' + R : ' (' + String(R).length + ' digits)'}.` : '') }));
        // chain
        EX.clear(chainBox);
        if (!coprime) { chainBox.appendChild(h('p', { class: 'dim' }, 'gcd(n, b) > 1: the expansion has a pre-period; the period is the order of b modulo the part of n prime to b. Choose n coprime to b to see the chain.')); }
        else {
          const f = NT.factor(N); const phi = BigInt(NT.phi(N)), lam = BigInt(NT.lambda(N)); const m = N - 1n; const prime = f.length === 1 && f[0][1] === 1;
          const L2 = BigInt(NT.order(b, N));
          const ratio = (a, c) => (a % c === 0n ? String(a / c) : (Number(a) / Number(c)).toFixed(3));
          chainBox.appendChild(h('div', { class: 'formula', html:
            `<span class="c-L">L = ${NT.group(L2)}</span>  |  <span class="c-lam">\u03bb(n) = ${NT.group(lam)}</span>  |  <span class="c-phi">\u03c6(n) = ${NT.group(phi)}</span>\n` +
            `\u03bb/L = ${ratio(lam, L2)}     \u03c6/\u03bb = ${ratio(phi, lam)}     n \u2212 1 = ${NT.group(m)}\n` +
            (m % L2 === 0n ? `<span class="c-d">index d = (n\u22121)/L = ${NT.group(m / L2)}</span>   so b<sup>n\u22121</sup> \u2261 1 (mod n): ` + (prime ? 'n is prime (Fermat).' : '<span class="c-comp">n is a base-' + b + ' pseudoprime</span>.')
              : `L does not divide n \u2212 1: b<sup>n\u22121</sup> \u2262 1, ` + (prime ? '' : '<span class="c-comp">a proof that n is composite</span>.')) }));
          // orders on the prime powers (CRT)
          const rows = f.map(([p, e]) => { const q = NT.B(p) ** BigInt(e); return h('tr', null, h('td', { html: `<span class="c-n">${p}</span>${e > 1 ? '<sup>' + e + '</sup>' : ''}` }), h('td', { class: 'c-L' }, String(NT.order(b, q))), h('td', { class: 'c-lam' }, String(NT.lambda(q))), h('td', null, String(NT.order(b, p)))); });
          chainBox.appendChild(h('p', { class: 'dim', style: { margin: '8px 0 4px' }, html: 'By the Chinese remainder theorem the period modulo n is the lcm of the periods modulo the prime powers <span class="badge PROVED">PROVED</span>:' }));
          chainBox.appendChild(h('table', { class: 'data' }, h('tr', null, h('th', null, 'p^e'), h('th', null, 'period mod p^e'), h('th', null, '\u03bb(p^e)'), h('th', null, 'period mod p')), rows));
          if (f.some(([, e]) => e > 1)) chainBox.appendChild(h('p', { class: 'dim', html: 'For a prime power the period modulo p<sup>2</sup> is L(p) or p\u00b7L(p); it stays L(p) exactly for Wieferich primes to base b (e.g. 3 and 487 for b = 10, 1093 and 3511 for b = 2).' }));
        }
        renderMidy();
      }
      function renderMidy() {
        EX.clear(midyBox);
        if (!info || info.terminating || !(NT.gcd(n, b) === 1 || NT.gcd(n, b) === 1n)) { midyBox.appendChild(h('p', { class: 'dim' }, 'Needs gcd(n, b) = 1.')); return; }
        const L = Number(info.L); if (L > 3000) { midyBox.appendChild(h('p', { class: 'dim' }, 'Period too long to split here (L > 3000).')); return; }
        const divs = NT.divisors(L).filter(x => x > 1).slice(0, 30);
        const chips = h('div', null, h('span', { class: 'dim' }, 'blocks r = '), divs.map(r => h('button', { class: 'chip' + (String(r) === String(P.r) ? ' on' : ''), onclick: () => { P.r = String(r); save(); renderMidy(); } }, String(r))));
        midyBox.appendChild(chips);
        const r = Number(P.r);
        if (!divs.includes(r)) { midyBox.appendChild(h('p', { class: 'dim' }, divs.length ? 'Choose a divisor r of L.' : 'L = 1: nothing to split.')); return; }
        const m = NT.midy(n, b, r);
        const w = Math.max(...m.blocks.map(s => s.length));
        const lines = m.blocks.map((s, i) => (i === m.blocks.length - 1 ? '+ ' : '  ') + s.toUpperCase().padStart(w, ' '));
        const sumS = BigInt(m.sum).toString(Number(b)).toUpperCase(); const tgt = BigInt(m.target).toString(Number(b)).toUpperCase();
        const W = Math.max(w, sumS.length);
        midyBox.appendChild(h('div', { class: 'formula', style: { fontSize: w > 40 ? '12px' : '16px' }, html: lines.map(l => l.padStart(W + 2)).join('\n') + '\n' + '\u2500'.repeat(W + 2) + '\n' + ('  ' + sumS).padStart(W + 2) +
          `\n\n<span class="dim">b<sup>h</sup> \u2212 1 = ${tgt.length > 50 ? tgt.length + ' digits ' + tgt[0] : tgt} (h = ${m.h})</span>` }));
        const prime = NT.isPrime(n);
        const cyc = r === 2 ? `b<sup>L/2</sup> \u2261 \u22121 (mod n)` : NT.isPrime(r) ? `n | \u03a6<sub>${r}</sub>(b<sup>h</sup>)` : `n | 1 + b<sup>h</sup> + \u2026 + b<sup>${r - 1}h</sup>`;
        midyBox.appendChild(h('div', { class: 'verdict ' + (m.holds ? 'prime' : 'comp'), html: m.holds
          ? `<span class="big">The ${r} blocks add up to ${m.multiple} \u00d7 (b<sup>h</sup> \u2212 1).</span><br>Reason: ${cyc}. ` + (prime ? 'For a prime n this always holds (Midy) <span class="badge PROVED">PROVED</span>: b<sup>h</sup> has order exactly r modulo p, so the geometric sum vanishes.' : 'n is composite, yet the block test passes.')
          : `<span class="big">The blocks do not add up to a multiple of b<sup>h</sup> \u2212 1.</span><br>${m.reason}. A prime never fails this test, so <span class="c-comp">n is composite</span> <span class="badge PROVED">PROVED</span>.` }));
        if (!prime) {
          const t = NT.totalMidy(n, b);
          midyBox.appendChild(h('p', { html: 'Total Midy (every block count r | L works) holds exactly when every prime p | n has the same period as n <span class="badge PROVED">PROVED</span> (Castillo, Garc\u00eda-Pulgar\u00edn, Vel\u00e1squez-Soto): ' +
            t.perPrime.map(x => `period mod <span class="c-n">${x.p}</span> = <span class="c-L">${x.ordP}</span>`).join(', ') + ` versus L = ${t.L}. ` + (t.holds ? '<b>All equal: n is an overpseudoprime to base ' + b + '.</b>' : 'Not all equal, so some r fails.') }));
        }
      }
      // ---------------------------------------------------------------- drawing
      const speeds = [0.5, 1, 2, 4, 8, 20, 60];
      let anim = 0;
      EX.loop(dt => {
        if (!info || err) { tapeC.clear(); clockC.clear(); return; }
        if (playing) { k += dt * speeds[+P.speed]; if (k >= maxK()) { k = maxK(); } }
        anim += dt; drawTape(); drawClock();
      });
      function drawTape() {
        const { ctx, w: W, h: H } = tapeC; tapeC.clear();
        const ki = Math.floor(k), frac = k - ki; const pre = info.pre.length; const total = pre + info.rep.length;
        const digitAt = i => (i < pre ? info.pre[i] : info.rep[i - pre]);
        const remAt = i => (i < pre ? info.preRemainders[i] : info.remainders[i - pre]);
        const N = String(n), base = String(b);
        // the expansion
        const fs = W > 640 ? 24 : 19, cw = fs * 0.62; const left = 16; let x = left, y = 40;
        ctx.font = fs + 'px Consolas, monospace'; ctx.fillStyle = C.text; ctx.fillText('1/', x, y); x += cw * 2; ctx.fillStyle = C.n; ctx.fillText(N.length > 16 ? N.slice(0, 7) + '\u2026' + N.slice(-6) : N, x, y); x += cw * Math.min(N.length, 14) + cw;
        ctx.fillStyle = C.dim; ctx.fillText('= 0.', x, y); x += cw * 4;
        const perLine = Math.max(8, Math.floor((W - x - 10) / cw)); let col = 0; const x0 = x;
        for (let i = 0; i < Math.min(ki, total, perLine * 4); i++) {
          const inRep = i >= pre; ctx.fillStyle = inRep ? (i - pre < info.rep.length && ki >= total ? C.L : C.text) : C.dim;
          if (i === ki - 1 && frac < 0.3) ctx.fillStyle = C.n;
          ctx.fillText(digitChar(digitAt(i)), x0 + col * cw, y);
          if (inRep && ki >= total && !info.truncated) { ctx.strokeStyle = C.L; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + col * cw, y - fs * 0.85); ctx.lineTo(x0 + (col + 1) * cw, y - fs * 0.85); ctx.stroke(); }
          col++; if (col >= perLine) { col = 0; y += fs * 1.35; }
        }
        if (ki >= total && !info.truncated && total > 0) { ctx.fillStyle = C.dim; ctx.fillText('\u2026', x0 + col * cw, y); }
        // the current step, large
        const yS = Math.max(y + 54, H * 0.48);
        if (ki < total) {
          const r = remAt(ki), dgt = digitAt(ki); const rb = NT.B(r) * NT.B(b); const nr = rb % NT.B(n);
          const parts = [[String(r), C.text], [' \u00d7 ', C.dim], [base, C.base], [' = ', C.dim], [String(rb), C.text], [' = ', C.dim], [digitChar(dgt), C.n], [' \u00d7 ', C.dim], [N, C.n], [' + ', C.dim], [String(nr), C.text]];
          let tw = 0; const f2 = Math.min(30, Math.max(14, (W - 40) / (parts.reduce((a, p) => a + p[0].length, 0) * 0.62)));
          ctx.font = f2 + 'px Consolas, monospace'; for (const p of parts) tw += ctx.measureText(p[0]).width;
          let xx = (W - tw) / 2;
          parts.forEach((p, i) => { const a = Math.min(1, Math.max(0, frac * 3 - i * 0.18)); ctx.globalAlpha = 0.15 + 0.85 * a; ctx.fillStyle = p[1]; ctx.fillText(p[0], xx, yS); xx += ctx.measureText(p[0]).width; });
          ctx.globalAlpha = 1;
          EX.text(ctx, `step ${ki + 1}: remainder ${r} \u2192 digit ${digitChar(dgt)}, new remainder ${nr}` + (ki < pre ? '   (pre-period)' : ''), W / 2, yS + 30, { align: 'center', color: C.dim, size: 13 });
        } else if (total > 0) {
          EX.text(ctx, info.truncated ? `period L = ${info.L} (first ${info.rep.length} digits shown)` : `the remainder ${info.remainders[0]} has come back: period L = ${info.L}`, W / 2, yS, { align: 'center', color: C.L, size: 20 });
        } else EX.text(ctx, 'terminating expansion: remainder 0', W / 2, yS, { align: 'center', color: C.dim, size: 18 });
        // pigeonhole strip: which remainders have been seen
        const Nn = Number(n);
        if (Nn <= 400) {
          const yb = H - 46; const bw = Math.min(16, (W - 32) / Nn); const xs = (W - bw * Nn) / 2;
          const seen = new Set(); for (let i = 0; i <= Math.min(ki, total - 1); i++) seen.add(Number(remAt(i)));
          for (let r = 0; r < Nn; r++) { ctx.fillStyle = seen.has(r) ? (r === Number(remAt(Math.min(ki, total - 1))) ? C.n : X_alpha(C.L, 0.8)) : '#1d2a45'; ctx.fillRect(xs + r * bw, yb, Math.max(1, bw - 1), 14); }
          EX.text(ctx, `remainders seen: ${seen.size} of the ${Nn} possible (0 never comes: n does not divide a power of b${NT.gcd(n, b) === 1 || NT.gcd(n, b) === 1n ? '' : ' times 1'})`, W / 2, yb + 32, { align: 'center', color: C.dim, size: 12 });
        }
      }
      const X_alpha = EX.alpha;
      function drawClock() {
        const { ctx, w: W, h: H } = clockC; clockC.clear();
        const cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 34; const Nn = Number(n > 100000000n ? 100000000n : n); const big = n > 100000000n;
        const ang = r => -Math.PI / 2 + 2 * Math.PI * (big ? Number(NT.B(r) * 100000n / n) / 100000 : Number(r) / Nn);
        const pt = r => [cx + R * Math.cos(ang(r)), cy + R * Math.sin(ang(r))];
        ctx.strokeStyle = '#26365a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.stroke();
        if (Nn <= 720 && !big) for (let r = 0; r < Nn; r++) { const [x, y] = pt(r); const unit = NT.gcd(r, Nn) === 1; ctx.fillStyle = unit ? '#3a4d75' : '#22304d'; ctx.beginPath(); ctx.arc(x, y, Nn > 200 ? 1.5 : 2.6, 0, 7); ctx.fill(); if (Nn <= 40) EX.text(ctx, r, cx + (R + 16) * Math.cos(ang(r)), cy + (R + 16) * Math.sin(ang(r)) + 4, { align: 'center', size: 11, color: C.dim, mono: true }); }
        if (P.cyc === '1' && !big && Nn <= 1000 && info.preLen === 0 && !info.terminating) { const B0 = Number(b) % Nn; const seen = new Uint8Array(Nn); let ci = 0, units = 0;
          for (let r0 = 1; r0 < Nn; r0++) { if (seen[r0] || NT.gcd(r0, Nn) !== 1) continue; let x = r0; const cyc = []; while (!seen[x]) { seen[x] = 1; cyc.push(x); x = (x * B0) % Nn; } units++;
            ctx.strokeStyle = `hsla(${(ci++ * 137) % 360}, 70%, 60%, 0.55)`; ctx.lineWidth = 1.2; ctx.beginPath(); cyc.forEach((r, i) => { const [x1, y1] = pt(r), [x2, y2] = pt(cyc[(i + 1) % cyc.length]); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }); ctx.stroke(); }
          EX.text(ctx, `${units} cycle(s) of length L on the ${NT.phi(Nn)} units: \u03c6(n)/L = ${units}`, cx, H - 8, { align: 'center', color: C.phi, size: 12 }); }
        const pre = info.pre.length, total = pre + info.rep.length; const ki = Math.floor(k), frac = k - ki;
        const remAt = i => (i < pre ? info.preRemainders[i] : i - pre < info.remainders.length ? info.remainders[i - pre] : null);
        const nextRem = i => { const r = remAt(i); return r === null ? null : NT.B(r) * NT.B(b) % n; };
        const maxDraw = Math.min(ki, total, 1500);
        // chords already done
        for (let i = 0; i < maxDraw; i++) {
          const a = pt(remAt(i)), c = pt(nextRem(i)); const age = (ki - i);
          const done = ki >= total; ctx.strokeStyle = done && i >= pre ? X_alpha(C.L, 0.75) : X_alpha(C.base, Math.max(0.18, 1 - age / 40));
          ctx.lineWidth = done ? 1.6 : 1.3; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
        }
        // moving hop
        if (ki < total) { const a = pt(remAt(ki)), c = pt(nextRem(ki)); const t = EX.ease(Math.min(1, frac * 1.4));
          ctx.strokeStyle = C.n; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(EX.lerp(a[0], c[0], t), EX.lerp(a[1], c[1], t)); ctx.stroke();
          ctx.fillStyle = C.n; ctx.beginPath(); ctx.arc(EX.lerp(a[0], c[0], t), EX.lerp(a[1], c[1], t), 6, 0, 7); ctx.fill(); }
        // visited points
        for (let i = 0; i <= Math.min(ki, total - 1, 1500); i++) { const [x, y] = pt(remAt(i)); ctx.fillStyle = i === 0 ? C.text : C.L; ctx.beginPath(); ctx.arc(x, y, Nn > 200 ? 2.5 : 4, 0, 7); ctx.fill(); if (Nn > 40 && Nn <= 200 && i < 60) EX.text(ctx, remAt(i), cx + (R + 15) * Math.cos(ang(remAt(i))), cy + (R + 15) * Math.sin(ang(remAt(i))) + 4, { align: 'center', size: 10, color: C.dim, mono: true }); }
        const [x1, y1] = pt(1); ctx.strokeStyle = C.text; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x1, y1, 8, 0, 7); ctx.stroke();
        EX.text(ctx, 'start: remainder 1', 10, 18, { color: C.dim, size: 12 });
        EX.text(ctx, `n = ${EX.short(n, 8)}, b = ${b}`, W - 10, 18, { align: 'right', color: C.n, size: 13, mono: true });
        if (ki >= total && total) EX.text(ctx, `closed walk of length L = ${info.L}`, cx, cy + 5, { align: 'center', color: C.L, size: 16 });
        if (big) EX.text(ctx, 'n is large: points placed at angle 2\u03c0r/n', cx, H - 6, { align: 'center', color: C.dim, size: 11 });
      }
      this.key = e => { if (e.key === ' ') { togglePlay(); e.preventDefault(); } else if (e.key === 'ArrowRight') { playing = false; playBtn.textContent = 'Play'; stepTo(Math.floor(k) + 1); } else if (e.key === 'ArrowLeft') { playing = false; playBtn.textContent = 'Play'; stepTo(Math.ceil(k) - 1); } };
      recompute();
    },
  });
})();
