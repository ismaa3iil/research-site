/* Instrument 7: the Euler-phi spectrum — the (d, j) grid of phi(n)/(n-1) = j/d, Lehmer's column 1 and column 2,
   the census to 10^16 by decade, the columns, the branching model and a live class search. */
(function () {
  'use strict';
  const { h, C } = EX;
  EX.register({
    id: 'phi', short: '\u03c6-spectrum', title: 'The Euler-\u03c6 spectrum and Lehmer\u2019s problem', subtitle: '\u03c6(n)/(n\u22121) = j/d',
    defaults: { d: '', j: '', cd: '8', cj: '7', cs: '3' },
    mount(root, P) {
      const X_alpha = EX.alpha;
      const PI = EX.phiIndex(); const D = EX.data().phi; const NB = EX.data().numbers; const nd = NB ? NB.macros.D : {};
      if (!PI) { root.appendChild(h('div', { class: 'err' }, 'data/phi_spectrum.js not loaded')); return; }
      const save = () => EX.setHash(P);
      root.appendChild(EX.guide('phi', [
        'For an odd composite n write \u03c6(n)/(n\u22121) in lowest terms as <span class="c-phi">j</span>/<span class="c-d">d</span>: d = d<sub>\u03c6</sub>(n) = (n\u22121)/gcd(n\u22121, \u03c6(n)) is the Euler index, j its numerator, and always j < d. Every odd composite gets one cell (d, j) of this triangle; primes all sit at (1, 1). A cell is bright when many composites share it.',
        '<b>Lehmer\u2019s totient problem</b> asks whether some composite has \u03c6(n) | n\u22121, i.e. j = 1: column 1 <span class="badge OPEN">OPEN since 1932</span>. Column 2 is \u03c6(n) | 2(n\u22121). Both columns are empty in the census of all n \u2264 10<sup>16</sup> with d \u2264 128 <span class="badge COMPUTED">COMPUTED, two programs</span>. The branching model of paper D suggests that every row is finite <span class="badge HEURISTIC">HEURISTIC</span> <span class="badge CONJECTURE">CONJECTURE</span>.'],
        [['cell (4, 3): 9, 65, 1729, \u2026', { d: 4, j: 3 }], ['row 5', { d: 5, j: '' }], ['column 1 (Lehmer)', { d: '', j: 1 }], ['the class 7/8 with three primes', { cd: 8, cj: 7, cs: 3 }], ['class 3/4, two primes', { cd: 4, cj: 3, cs: 2 }], ['class 11/12, three primes', { cd: 12, cj: 11, cs: 3 }]]));
      const all = new Map(); for (const r of PI.rows) all.set(r.n, r); for (const c of PI.census) if (!all.has(c.n)) all.set(c.n, c);
      const items = [...all.values()]; const cell = new Map(); for (const it of items) { if (it.d > 128) continue; const k = it.d + ':' + it.j; if (!cell.has(k)) cell.set(k, []); cell.get(k).push(it); }
      const cv = EX.canvas(760, 560, { fit: true, aspect: 0.72, pad: 28 }); const sel = h('div');
      const right = h('div');
      root.appendChild(h('div', { class: 'grid g2' }, h('div', null, EX.panel('The (d, j) triangle', 'x: Euler index d, y: numerator j < d; colour: number of members', cv.el, h('p', { class: 'dim', html: `${items.length} odd composites: all ${nd.DCensusCount || 3851} with n \u2264 10<sup>16</sup> and d \u2264 128 (census) together with the members of the complete strata (\u2264 4 primes, any size). Click a cell, a row number or a column number.` })), sel), right));
      let geo = null;
      function draw() {
        const { ctx, w: W, h: H } = cv; cv.clear(); const box = [40, 12, W - 54, H - 48]; const Dm = 128;
        const { fx, fy } = EX.axes(ctx, box, [0.5, Dm + 0.5], [0.5, Dm - 0.5], { xticks: [2, 16, 32, 48, 64, 80, 96, 112, 128].map(x => [x, String(x)]), yticks: [1, 16, 32, 64, 96, 127].map(y => [y, String(y)]), xlabel: 'row d = d\u03c6(n)', ylabel: 'column j', ylabelOff: 30 });
        const cw = (fx(2) - fx(1)), ch = (fy(1) - fy(2));
        // triangle background
        ctx.fillStyle = '#121c33'; ctx.beginPath(); ctx.moveTo(fx(1.5), fy(1) + ch / 2); ctx.lineTo(fx(128.5), fy(1) + ch / 2); ctx.lineTo(fx(128.5), fy(127.5)); ctx.closePath(); ctx.fill();
        // columns 1 and 2
        ctx.fillStyle = X_alpha(C.comp, 0.22); ctx.fillRect(box[0], fy(1) - ch / 2, box[2], ch); ctx.fillStyle = X_alpha(C.d, 0.14); ctx.fillRect(box[0], fy(2) - ch / 2, box[2], ch);
        EX.text(ctx, 'column 1: Lehmer \u2014 empty', fx(70), fy(1) - ch / 2 - 2, { color: C.comp, size: 11 }); EX.text(ctx, 'column 2 \u2014 empty', fx(30), fy(2) - ch / 2 - 2, { color: C.d, size: 11 });
        let mx = 1; for (const v of cell.values()) mx = Math.max(mx, v.length);
        for (const [k, v] of cell) { const [d, j] = k.split(':').map(Number); const t = Math.log(1 + v.length) / Math.log(1 + mx);
          ctx.fillStyle = `hsl(${280 - 230 * t}, 70%, ${35 + 35 * t}%)`; ctx.fillRect(fx(d) - cw / 2, fy(j) - ch / 2, Math.max(1.5, cw), Math.max(1.5, ch)); }
        const sd = +P.d, sj = +P.j;
        if (sd) { ctx.strokeStyle = C.n; ctx.lineWidth = 1; ctx.strokeRect(fx(sd) - cw / 2, box[1], cw, box[3]); }
        if (sj) { ctx.strokeStyle = C.n; ctx.lineWidth = 1; ctx.strokeRect(box[0], fy(sj) - ch / 2, box[2], ch); }
        if (sd && sj) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(fx(sd) - cw, fy(sj) - ch, 2 * cw, 2 * ch); }
        // the diagonal j = d - 1
        ctx.strokeStyle = X_alpha(C.L, 0.5); ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(fx(2), fy(1)); ctx.lineTo(fx(128), fy(127)); ctx.stroke(); ctx.setLineDash([]);
        EX.text(ctx, 'j = d \u2212 1 (family n_s(d))', fx(84), fy(90), { color: C.L, size: 11 });
        geo = { fx, fy, box, cw, ch };
      }
      draw(); cv.onresize = draw;
      const pick = ev => { const r = cv.el.getBoundingClientRect(); const x = ev.clientX - r.left, y = ev.clientY - r.top; const { box } = geo; const d = Math.round(0.5 + (x - box[0]) / box[2] * 128); const j = Math.round(0.5 + (box[1] + box[3] - y) / box[3] * 127); return { d, j, x, y }; };
      cv.el.addEventListener('mousemove', ev => { const { d, j } = pick(ev); if (d < 2 || d > 128 || j < 1 || j >= d) { EX.tip.hide(); return; } const v = cell.get(d + ':' + j) || []; EX.tip.show(ev.clientX, ev.clientY, `(d, j) = (${d}, ${j}): \u03c6(n)/(n\u22121) = ${j}/${d}\n${v.length} member(s)${v.length ? ': ' + v.slice(0, 5).map(m => m.n).join(', ') + (v.length > 5 ? ', \u2026' : '') : ''}`); });
      cv.el.addEventListener('mouseleave', () => EX.tip.hide());
      cv.el.addEventListener('click', ev => { const { d, j, x, y } = pick(ev); const { box } = geo; if (y > box[1] + box[3]) { P.d = String(d); P.j = ''; } else if (x < box[0]) { P.j = String(j); P.d = ''; } else if (d >= 2 && d <= 128 && j >= 1 && j < d) { P.d = String(d); P.j = String(j); } save(); draw(); renderSel(); });
      function renderSel() {
        EX.clear(sel); const d = +P.d, j = +P.j; if (!d && !j) return;
        const list = items.filter(it => (!d || it.d === d) && (!j || it.j === j)).sort((a, b) => (BigInt(a.n) < BigInt(b.n) ? -1 : 1));
        const title = d && j ? `Cell (${d}, ${j})` : d ? `Row \u03a6(${d})` : `Column \u03a8(${j})`;
        const note = j === 1 ? 'Lehmer\u2019s problem: no member known; none with n \u2264 10^16 (d \u2264 128) and none with few prime factors (paper D) <span class="badge OPEN">OPEN</span>' : j === 2 ? '\u03c6(n) | 2(n\u22121): no member known (paper D) <span class="badge OPEN">OPEN</span>' : `${list.length} member(s) in this data set` + (d ? '; strata with \u2264 4 prime factors complete, more primes as far as computed' : '');
        sel.appendChild(h('div', { style: { height: '12px' } }));
        sel.appendChild(EX.panel(title, null, h('p', { html: note }), h('div', { class: 'scroll', style: { maxHeight: '320px' } }, h('table', { class: 'data' }, h('tr', null, h('th', null, 'n'), h('th', null, 'factorization'), h('th', null, '\u03c9'), h('th', null, '(d, j)'), h('th', null, 'd\u03bb')),
          list.slice(0, 400).map(m => h('tr', { class: 'click', onclick: () => EX.go('live', { n: m.n }) }, h('td', { class: 'c-n' }, EX.short(m.n, 12)), h('td', { html: EX.facStrHTML(m.fac) }), h('td', null, String(m.omega)), h('td', { style: { whiteSpace: 'nowrap' } }, `(${m.d}, ${m.j})`), h('td', null, EX.short(m.dl, 8))))))));
      }
      renderSel();
      // ---------------------------------------------------------------- census by decade
      {
        const c = EX.canvas(560, 250, { fit: true, aspect: 0.45, pad: 28 });
        right.appendChild(EX.panel('The census: all odd composites n \u2264 10^16 with d\u03c6(n) \u2264 128', 'new members per decade, by \u03c9', c.el, h('div', { class: 'legend' }, [1, 2, 3, 4, 5, 6, 7].map(k => h('span', null, h('i', { style: { background: EX.OMEGA[k - 1] } }), '\u03c9 = ' + k))),
          h('p', { class: 'dim', html: `${nd.DCensusSentence || ''} A steady supply of ${nd.DDecadeMin}\u2013${nd.DDecadeMax} new members per decade from 10<sup>6</sup> on; each \u03c9 contributes a bump that is replaced by the next. This picture alone cannot decide whether the rows are finite. <span class="badge COMPUTED">COMPUTED, two programs</span>` })));
        const draw2 = () => { const { ctx, w: W, h: H } = c; c.clear(); const box = [44, 10, W - 56, H - 46]; const mxv = Math.max(...D.decades.map(r => r.fresh));
          const { fx, fy } = EX.axes(ctx, box, [0.5, 16.5], [0, mxv * 1.08], { xticks: D.decades.map((r, i) => [i + 1, i % 3 === 0 || i === 15 ? '1e' + (i + 1) : '']), yticks: [[0, '0'], [100, '100'], [200, '200'], [300, '300']], xlabel: 'decade (n \u2264 10^k)' });
          const bw = (fx(2) - fx(1)) * 0.7; D.decades.forEach((r, i) => { let acc = 0; r.byOmega.forEach((v, k) => { if (!v) return; ctx.fillStyle = EX.OMEGA[k]; ctx.fillRect(fx(i + 1) - bw / 2, fy(acc + v), bw, fy(acc) - fy(acc + v)); acc += v; }); }); };
        draw2(); c.onresize = draw2;
      }
      // ---------------------------------------------------------------- columns table
      {
        right.appendChild(h('div', { style: { height: '12px' } }));
        right.appendChild(EX.panel('The columns \u03a8(j)', 'complete strata by number of prime factors (paper D)', h('div', { class: 'scroll', style: { maxHeight: '260px' } }, h('table', { class: 'data' }, h('tr', null, h('th', null, 'j'), ...[1, 2, 3, 4, 5, 6].map(k => h('th', null, '\u03c9=' + k)), h('th', null, 'rows d'), h('th', null, 'least member')),
          D.columnTable.map(r => h('tr', { class: 'click' + (r.j <= 2 ? ' hl' : ''), onclick: () => { P.j = String(r.j); P.d = ''; save(); draw(); renderSel(); } }, h('td', { class: 'c-phi' }, String(r.j)), ...r.byOmega.map(v => h('td', null, v === null ? '\u2013' : String(v))), h('td', null, r.rows.replace('--', '\u2013')), h('td', null, r.least.replace('--', '\u2013')))))),
          h('p', { class: 'dim', html: 'j < d < c<sub>s</sub> j and n \u2264 (j+1)<sup>2<sup>s</sup></sup>: each column stratum is finite <span class="badge PROVED">PROVED</span> (paper D). Columns 1 and 2: no member with up to six prime factors <span class="badge COMPUTED">COMPUTED</span>.' })));
      }
      // ---------------------------------------------------------------- branching model + live class search
      const low = h('div', { class: 'grid g2', style: { marginTop: '12px' } }); root.appendChild(low);
      {
        const tb = h('table', { class: 'data' }, h('tr', null, h('th', null, 'classes j/d'), h('th', null, 'number'), h('th', null, 's=2 model'), h('th', null, 'found'), h('th', null, 's=3 model'), h('th', null, 'found'), h('th', null, 's=4 model'), h('th', null, 'found')),
          D.model.map(r => h('tr', null, h('td', null, r.band), h('td', null, String(r.classes)), h('td', null, String(r.s2[0])), h('td', { class: 'c-n' }, String(r.s2[1])), h('td', null, String(r.s3[0])), h('td', { class: 'c-n' }, String(r.s3[1])), h('td', null, String(r.s4[0])), h('td', { class: 'c-n' }, String(r.s4[1])))));
        low.appendChild(EX.panel('Finite or infinite? The branching model', 'paper D, Section 7', h('p', { html: 'Build n = p<sub>1</sub>p<sub>2</sub>\u22efp<sub>s</sub> prime by prime. A prefix m has a = d\u03c6(m), b = jm, \u0394 = a \u2212 b > 0. Exact facts: one more prime completes m exactly when p* = (a \u2212 j)/\u0394 is a prime above p<sub>r</sub> (E1); m extends only by primes p > a/\u0394 (E2); a prime of m not dividing j that divides \u03c6(m) kills every extension (E3) <span class="badge PROVED">PROVED</span>. Treating the two events of E1 as random, the expected number of solutions with s primes tends to a constant: the equation is exactly <b>critical</b>; the arithmetic of E3 tips the balance towards finite rows <span class="badge HEURISTIC">HEURISTIC</span>.' }), tb,
          h('p', { class: 'dim', html: 'Model of Step 2 against the true counts, classes (d, j, 1, s) with 4 \u2264 d \u2264 33 and j > d/2.' })));
      }
      {
        const fd = EX.field('d', P.cd, { width: 60 }), fj = EX.field('j', P.cj, { width: 60 }), fs = EX.select('primes s', [['2', '2'], ['3', '3']], P.cs, () => { });
        const out = h('div'); const c = EX.canvas(560, 300, { fit: true, aspect: 0.55, pad: 28 });
        low.appendChild(EX.panel('A class search, live', 'squarefree n = p1 \u22ef ps with d\u03c6(n) = j(n\u22121)', h('div', { class: 'controls' }, fd, fj, fs, EX.button('Search', () => { P.cd = fd.input.value; P.cj = fj.input.value; P.cs = fs.input.value; save(); search(); }, 'primary')), c.el, out));
        let last = null;
        function search() {
          const d = +P.cd, j = +P.cj, s = +P.cs; EX.clear(out); if (!(d >= 2 && d <= 64 && j >= 1 && j < d && (s === 2 || s === 3))) { out.appendChild(h('div', { class: 'err' }, '2 \u2264 d \u2264 64, 1 \u2264 j < d, s = 2 or 3')); return; }
          if (NT.gcd(d, j) !== 1) { out.appendChild(h('div', { class: 'err' }, 'j/d must be in lowest terms (gcd(d, j) = 1)')); return; }
          const res = classSearch(d, j, s, 300000); last = { d, j, s, res }; drawTree();
          const fromData = items.filter(it => it.d === d && it.j === j && it.omega === s && !/\^/.test(it.fac)).map(it => it.n).sort((a, b) => (BigInt(a) < BigInt(b) ? -1 : 1));
          const mine = res.sols.map(x => String(x.n)).sort((a, b) => (BigInt(a) < BigInt(b) ? -1 : 1));
          out.appendChild(h('p', { html: `prefixes examined: ${res.examined}${res.truncated ? ' (stopped at the limit: incomplete)' : ''}; killed by (E3): ${res.killed}; solutions: <b class="c-n">${mine.length}</b>` + (mine.length ? ': ' + mine.slice(0, 12).join(', ') : '') + '. ' + (res.truncated ? '' : (mine.join() === fromData.join() ? '<span class="c-L">identical to the members of paper D with these parameters</span> <span class="badge COMPUTED">two programs</span>' : `<span class="c-comp">paper D lists ${fromData.length}: ${fromData.slice(0, 8).join(', ')}</span>`)) }));
        }
        function drawTree() {
          if (!last) return; const { ctx, w: W, h: H } = c; c.clear(); const { d, j, s, res } = last; const top = 24, mid = s === 3 ? H * 0.45 : H * 0.7, bot = H - 26;
          EX.text(ctx, `class ${j}/${d}, s = ${s}`, W / 2, 16, { align: 'center', color: C.text, size: 14 });
          const p1s = res.tree.slice(0, 40); const cw = W / Math.max(1, p1s.length);
          p1s.forEach((node, i) => { const x = cw * (i + 0.5); ctx.strokeStyle = node.sols ? C.L : '#33476f'; ctx.lineWidth = node.sols ? 1.8 : 1; ctx.beginPath(); ctx.moveTo(W / 2, top + 4); ctx.lineTo(x, mid - 10); ctx.stroke();
            ctx.fillStyle = node.killed ? C.comp : node.sols ? C.n : '#5a6b8f'; ctx.beginPath(); ctx.arc(x, mid, 4, 0, 7); ctx.fill(); if (p1s.length <= 24) EX.text(ctx, node.p, x, mid + 16, { align: 'center', size: 10, color: C.dim, mono: true });
            if (s === 3) { const kids = node.kids.slice(0, 6); kids.forEach((k, t) => { const xx = x + (t - (kids.length - 1) / 2) * Math.min(14, cw / 6); ctx.strokeStyle = C.L; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, mid + 4); ctx.lineTo(xx, bot - 6); ctx.stroke(); ctx.fillStyle = C.n; ctx.beginPath(); ctx.arc(xx, bot, 3.5, 0, 7); ctx.fill(); }); } });
          EX.text(ctx, s === 3 ? 'first prime p1 (red: killed by E3); green branches lead to solutions n = p1 p2 p3' : 'first prime p1; yellow: p* = (a\u2212j)/\u0394 is a prime and completes n', W / 2, H - 6, { align: 'center', color: C.dim, size: 11 });
        }
        c.onresize = drawTree; search();
      }
      // squarefree class search (K = 1): returns {sols, tree, examined, killed, truncated}
      function classSearch(d, j, s, limit) {
        const D2 = BigInt(d), J = BigInt(j); let examined = 0, killed = 0, truncated = false; const sols = []; const tree = [];
        const pr = NT.primesUpTo(2000000);
        const e3 = (ps, phim) => ps.some(p => j % p !== 0 && phim % BigInt(p) === 0n);
        // first prime p1 > rho0 = d/(d-j) and p1 < 1/(1 - (j/d)^(1/s))
        const u1 = 1 / (1 - Math.pow(j / d, 1 / s));
        for (const p1 of pr) { if (p1 < 3) continue; if (p1 > u1 + 1) break; examined++;
          const m = BigInt(p1), phim = m - 1n, a = D2 * phim, b = J * m, del = a - b; const node = { p: p1, kids: [], sols: 0, killed: false };
          if (del <= 0n) { tree.push(node); continue; } if (e3([p1], phim)) { killed++; node.killed = true; tree.push(node); continue; }
          if (s === 2) { if ((a - J) % del === 0n) { const q = (a - J) / del; if (q > m && NT.isPrime(q)) { sols.push({ n: m * q }); node.sols++; node.kids.push(Number(q)); } } tree.push(node); continue; }
          // s = 3: second prime p2 in (max(p1, a/del), 1/(1 - (b/a)^(1/2)))
          const lo = Math.max(p1 + 1, Math.floor(Number(a) / Number(del)) + 1); const up = 1 / (1 - Math.sqrt(Number(b) / Number(a)));
          for (const p2 of pr) { if (p2 < lo) continue; if (p2 > up + 1) break; if (++examined > limit) { truncated = true; break; }
            const m2 = m * BigInt(p2), ph2 = phim * BigInt(p2 - 1), a2 = D2 * ph2, b2 = J * m2, del2 = a2 - b2; if (del2 <= 0n) continue;
            if (e3([p1, p2], ph2)) { killed++; continue; }
            if ((a2 - J) % del2 === 0n) { const q = (a2 - J) / del2; if (q > BigInt(p2) && NT.isPrime(q)) { sols.push({ n: m2 * q }); node.sols++; node.kids.push(p2); } } }
          if (up > pr[pr.length - 1]) truncated = true;
          tree.push(node); if (truncated) break; }
        return { sols, tree, examined, killed, truncated };
      }
      EX.phiClassSearch = classSearch;
    },
  });
})();
