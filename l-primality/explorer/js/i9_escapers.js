/* Instrument 9 (added 2026-12-26): the least escaper of the generalized Miller-Rabin test. Data: NTDATA.escapers
   (shared/data/least_escapers.js, COMPUTED, complete search below 10^12); factorizations and ladder profiles are
   computed live by NT. Hash: #escapers&bases=13,17,37&k=all */
(function () {
  'use strict';
  const { h, C } = EX;
  const KS = [1, 2, 3, 4, 'all'];
  let minToken = 0;
  const KLAB = ['k = 1 (strong)', 'k = 2', 'k = 3', 'k = 4', 'all ladders'];
  const PRESETS = [[2], [2, 3], [2, 3, 5], [13, 17, 37], [2, 7, 61], [31, 73], [13, 29], [3, 5, 10]];
  const keyOf = bs => [...bs].sort((a, b) => a - b).join('-');
  const lookup = (E, bs) => { const k = keyOf(bs); return bs.length === 1 ? E.single[k] : bs.length === 2 ? E.pair[k] : bs.length === 3 ? E.triple[k] : null; };
  const shape = f => { // n = p * (c(p-1)+1)?
    if (f.length !== 2 || f[0][1] !== 1 || f[1][1] !== 1) return null; const p = Number(f[0][0]), r = Number(f[1][0]);
    return (r - 1) % (p - 1) === 0 ? { p, r, c: (r - 1) / (p - 1) } : null; };
  EX.register({
    id: 'escapers', short: 'Least escapers', title: 'How far does each test reach? The least escaper', subtitle: 'generalized Miller\u2013Rabin with k ladders in one, two or three bases',
    defaults: { bases: '2,3', k: 'all' },
    mount(root, P) {
      const E = (window.NTDATA || {}).escapers;
      root.appendChild(EX.guide('escapers', [
        'Pick one, two or three bases. For each number of ladders k (the q-ladders of the first k primes q of n\u22121; k = 1 is the strong test) the bar shows the <b>least odd composite that passes</b> in every chosen base, on a logarithmic axis. One base gains nothing from ladders (2047 = 23\u00b789 passes every ladder in base 2); every escaper is p\u00b7(c(p\u22121)+1) with small c; more bases help more than more ladders.',
        'The numbers come from a complete search below 10<sup>12</sup> over the primes below 100 and the base 10 <span class="badge COMPUTED">COMPUTED</span>. The factorization, the ladder profile and the check that the escaper passes are computed here, live, by nt.js. \u25c6 marks the best pair and \u25b2 the best triple for each k.'],
        PRESETS.map(bs => ['{' + bs.join(', ') + '}', { bases: bs.join(','), k: P.k }])));
      if (!E) { root.appendChild(h('div', { class: 'err' }, 'shared/data/least_escapers.js is not loaded')); return; }
      let bases = String(P.bases || '').split(/[,\s-]+/).map(Number).filter(b => E.bases.includes(b));
      bases = [...new Set(bases)].slice(0, 3).sort((a, b) => a - b);
      let ksel = KS.map(String).includes(String(P.k)) ? String(P.k) : 'all';
      const save = () => { P.bases = bases.join(','); P.k = ksel; EX.setHash(P); };
      // controls: base chips + presets
      const chips = h('div', { class: 'row', style: { gap: '4px', flexWrap: 'wrap' } });
      const presets = h('div', { class: 'row', style: { gap: '6px', flexWrap: 'wrap', margin: '6px 0' } }, h('span', { class: 'dim' }, 'presets:'),
        PRESETS.map(bs => h('button', { class: 'chip on', 'data-preset': bs.join(','), onclick: () => { bases = bs.slice(); update(); } }, '{' + bs.join(', ') + '}')));
      root.appendChild(h('div', { class: 'controls' }, h('div', null, h('div', { class: 'dim' }, 'bases (choose up to three):'), chips, presets)));
      const out = h('div'); root.appendChild(out);
      function renderChips() { EX.clear(chips); for (const b of E.bases) chips.appendChild(h('button', { class: 'chip ' + (bases.includes(b) ? 'on' : 'off'), onclick: () => { if (bases.includes(b)) bases = bases.filter(x => x !== b); else { if (bases.length >= 3) bases.shift(); bases.push(b); } bases.sort((a, c) => a - c); update(); } }, String(b))); }

      function update() { save(); renderChips(); EX.clear(out); minToken++;
        if (!bases.length) { out.appendChild(h('p', { class: 'dim' }, 'Choose at least one base.')); return; }
        const vals = lookup(E, bases);
        const grid = h('div', { class: 'grid g2' }); out.appendChild(grid); const L = h('div', { class: 'grid' }), R = h('div', { class: 'grid' }); grid.appendChild(L); grid.appendChild(R);
        // ---- bars
        {
          const p = h('div');
          p.appendChild(h('p', { html: `Least composite escaping the test with bases <b class="c-b">{${bases.join(', ')}}</b> ` + EX.badge('COMPUTED').outerHTML }));
          const c = EX.canvas(600, 300, { fit: true, pad: 28 }); p.appendChild(c.el);
          const rowsY = []; const draw = () => { const { ctx, w: W } = c; c.clear(); const x0 = 120, W2 = W - x0 - 125, y0 = 14, H = 240;
            const ax = EX.axes(ctx, [x0, y0, W2, H], [0, 12], [0, 1], { xlog: true, xticks: EX.pow10ticks(0, 12, 2), xlabel: 'least composite that slips through (log scale; the search is complete below 10^12)' });
            const rh = H / 5; rowsY.length = 0;
            KS.forEach((k, i) => { const y = y0 + rh * i + rh * 0.22, bh = rh * 0.56; rowsY.push([y0 + rh * i, y0 + rh * (i + 1), String(k)]);
              const sel = String(k) === ksel; EX.text(ctx, KLAB[i], x0 - 8, y + bh * 0.7, { size: 12, align: 'right', color: sel ? C.n : C.text, weight: sel ? 'bold' : '' });
              if (sel) { ctx.fillStyle = EX.alpha(C.n, 0.08); ctx.fillRect(x0, y0 + rh * i, W2, rh); }
              const v = vals[i]; const col = i === 0 ? C.base : C.L;
              if (i > 0) { ctx.fillStyle = EX.alpha(C.base, 0.55); ctx.fillRect(x0, y, ax.fx(vals[0]) - x0, bh); }
              ctx.fillStyle = col; ctx.fillRect(x0, y + (i > 0 ? bh * 0.2 : 0), ax.fx(v) - x0, i > 0 ? bh * 0.6 : bh);
              EX.text(ctx, NT.group(v), x0 + W2 + 10, y + bh * 0.72, { size: 12, mono: true, color: sel ? C.n : C.text });
              const bp = E.best.pair[i].n, bt = E.best.triple[i].n; const ym = y + bh / 2;
              ctx.fillStyle = C.n; ctx.beginPath(); const xp = ax.fx(bp); ctx.moveTo(xp, ym - 6); ctx.lineTo(xp + 5, ym); ctx.lineTo(xp, ym + 6); ctx.lineTo(xp - 5, ym); ctx.fill();
              ctx.fillStyle = C.phi; ctx.beginPath(); const xt = ax.fx(bt); ctx.moveTo(xt, ym - 6); ctx.lineTo(xt + 6, ym + 5); ctx.lineTo(xt - 6, ym + 5); ctx.fill(); });
          };
          draw(); c.onresize = draw;
          c.el.addEventListener('click', ev => { const r = c.el.getBoundingClientRect(); const y = ev.clientY - r.top; const hit = rowsY.find(([a, b]) => y >= a && y < b); if (hit) { ksel = hit[2]; update(); } });
          c.el.style.cursor = 'pointer';
          p.appendChild(h('p', { class: 'dim', html: 'Blue: the strong test (k = 1); green: with k ladders. <span style="color:' + C.n + '">\u25c6</span> best pair, <span style="color:' + C.phi + '">\u25b2</span> best triple for that k. Click a row for its escaper.' }));
          const gainL = vals[4] / vals[0];
          p.appendChild(h('p', { html: `Gain from the ladders: \u00d7 ${gainL.toFixed(gainL < 10 ? 2 : 0)} (from ${NT.group(vals[0])} to ${NT.group(vals[4])}).` + (bases.length > 1 ? ' Gain from the bases: ' + subsets(bases).map(s => `{${s.join(', ')}}: ${NT.group(lookup(E, s)[4])}`).join(', ') + ` \u2192 {${bases.join(', ')}}: ${NT.group(vals[4])} (all ladders).` : '') }));
          L.appendChild(EX.panel('The reach of the test', 'least escaper for k = 1, 2, 3, 4, all', p));
        }
        // ---- best pairs and triples
        {
          const tb = h('table', { class: 'data' }, h('tr', null, h('th', null, 'k'), h('th', null, 'best pair'), h('th', null, 'least escaper'), h('th', null, 'best triple'), h('th', null, 'least escaper')));
          KS.forEach((k, i) => { const bp = E.best.pair[i], bt = E.best.triple[i];
            const link = s => h('a', { href: EX.hashFor('escapers', { bases: s.replace(/-/g, ','), k }), class: 'c-b' }, '{' + s.replace(/-/g, ', ') + '}');
            tb.appendChild(h('tr', null, h('td', null, KLAB[i]), h('td', null, link(bp.set)), h('td', { class: 'mono' }, NT.group(bp.n)), h('td', null, link(bt.set)), h('td', { class: 'mono' }, NT.group(bt.n)))); });
          R.appendChild(EX.panel('Which two and which three bases are best?', 'all 325 pairs and 2600 triples below 10^12', h('div', null, tb,
            h('p', { class: 'dim', html: 'The best single base is 2 (2047, for every k). The classical triple {2, 7, 61} is the best for the strong test (4 759 123 141); with ladders {3, 5, 10} reaches 174 460 968 067. ' + EX.badge('COMPUTED').outerHTML }))));
        }
        // ---- the escaper of the selected k, live
        {
          const i = KS.map(String).indexOf(ksel); const n = vals[i]; const k = KS[i]; const p = h('div', { class: 'escaper-detail' });
          const f = NT.factor(n); const sh = shape(f);
          p.appendChild(h('p', { html: `<span class="big c-n">${NT.group(n)}</span> = ${EX.facHTML(f)}` + (sh ? ` = p\u00b7(c(p\u22121)+1) with p = ${NT.group(sh.p)}, <b>c = ${sh.c}</b>.` : '.') + ` n \u2212 1 = ${EX.facHTML(NT.factor(n - 1))}.` }));
          const pl = NT.passesLadders(n, bases, k);
          p.appendChild(h('p', { html: `Ladders used (${KLAB[i]}): q \u2208 {${pl.qs.join(', ')}}. nt.js confirms: ` + (pl.pass ? '<span class="c-comp">it passes in every base</span> \u2014 a composite that the test calls "probably prime".' : '<span class="c-L">it fails</span> (data and nt.js disagree!)') }));
          const tb = h('table', { class: 'data' }, h('tr', null, h('th', null, 'base'), h('th', null, 'Fermat'), h('th', null, 'ladders (q: result)'), h('th', null, 'ord')));
          const allQ = NT.factor(n - 1).map(([q]) => Number(q));
          for (const b of bases) { const pr = NT.ladderProfile(n, b, { qs: allQ }); const used = new Set(pl.qs.map(Number));
            tb.appendChild(h('tr', null, h('td', { class: 'c-b' }, String(b)), h('td', null, pr.fermat ? 'passes' : 'fails'),
              h('td', null, h('div', { class: 'row', style: { gap: '4px', flexWrap: 'wrap' } }, pr.perQ.map(x => h('span', { class: 'pill', title: used.has(Number(x.q)) ? 'used in this test' : 'not used for this k', style: { borderColor: x.pass ? C.L : C.comp, opacity: used.has(Number(x.q)) ? 1 : 0.5 } }, `${x.q}: ${x.pass ? (x.trivial ? 'y\u2080 = 1' : '\u2605 i = ' + x.hit) : 'fails'}`)))),
              h('td', { class: 'mono' }, f.map(([q]) => 'ord_' + q + '(' + b + ') = ' + (b % Number(q) === 0 ? '\u2013' : NT.group(NT.order(b, q)))).join(', ')))); }
          p.appendChild(tb);
          p.appendChild(h('p', { class: 'dim' }, 'Faded pills: ladders not used for this k. A ladder passes in base b exactly when the q-parts of the local orders ord_p(b) agree (equal orders in all primes = overpseudoprime).'));
          const mres = h('span', { class: 'dim' });
          if (n < 2e7) p.appendChild(h('div', { class: 'row', style: { gap: '8px' } }, EX.button('Verify minimality live', () => verifyMin(n, bases, k, mres)), mres));
          else p.appendChild(h('p', { class: 'dim' }, 'Minimality: from the complete search (too large to re-check here; the test suite re-checks every entry below 2\u00b710^5).'));
          R.appendChild(EX.panel('The escaper for ' + KLAB[i], 'factorization and ladders computed by nt.js', p));
        }
      }
      function subsets(bs) { if (bs.length === 2) return [[bs[0]], [bs[1]]]; return [[bs[0], bs[1]], [bs[0], bs[2]], [bs[1], bs[2]]]; }
      function verifyMin(n, bs, k, el) { // odd composites m < n: strong test in every base (Number arithmetic, m < 2e7), then the k ladders
        const my = ++minToken; let m = 9; const t0 = performance.now(); let found = null;
        const strong = (m, b) => { b %= m; if (b === 0) return false; let d = m - 1, s = 0; while (d % 2 === 0) { d /= 2; s++; } let x = 1, y = b, e = d; while (e > 0) { if (e & 1) x = x * y % m; y = y * y % m; e = Math.floor(e / 2); }
          if (x === 1 || x === m - 1) return true; for (let i = 1; i < s; i++) { x = x * x % m; if (x === m - 1) return true; } return false; };
        const step = () => { if (my !== minToken) return; const end = Math.min(n, m + 400000);
          for (; m < end; m += 2) { if (!bs.every(b => NT.gcd(b, m) === 1 && strong(m, b))) continue; if (NT.isPrime(m)) continue; if (NT.passesLadders(m, bs, k).pass) { found = m; break; } }
          if (found !== null) { el.innerHTML = `<span class="c-comp">a smaller escaper ${found}</span>`; return; }
          if (m >= n) { el.innerHTML = `<span class="c-L">verified: no odd composite below ${NT.group(n)} passes</span> (${((performance.now() - t0) / 1000).toFixed(1)} s)`; el.classList.remove('dim'); return; }
          el.textContent = `checking \u2026 ${(100 * m / n).toFixed(0)} %`; setTimeout(step, 0); };
        step(); }
      update();
    },
    unmount() { minToken++; },
  });
})();
