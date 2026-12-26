/* Lecture 3 helpers: the spectrometer (axis, bars, pins, prism stream) and small drawing utilities.
   Loaded before the chapters (lecture.js scripts). Everything lives in LP.L3. */
(function () {
  const C = LP.C, U = LP.util, g = LP.g;
  const D = (typeof window !== 'undefined' ? window : globalThis).L3D;
  const L3 = LP.L3 = { D };
  // a status colour for "PROVED UNDER GRH" (the engine knows the six series labels; GRH results get teal)
  LP.STATUS['PROVED UNDER GRH'] = '#5FD3C4';
  L3.GRH = '#5FD3C4';

  /* ---- geometry: the screen axis from x0 to x1 at height y; index d (1..dmax) at the centre of its slot */
  L3.G = { x0: 160, x1: 1760, y: 620 };
  L3.X = (d, dmax, G = L3.G) => G.x0 + (d - .5) * (G.x1 - G.x0) / dmax;
  L3.slot = (dmax, G = L3.G) => (G.x1 - G.x0) / dmax;

  /* ---- the spectrometer axis (custom mob, local origin = (960, G.y)).
     props: dmax (animatable), prism (0..1 opacity of the prism), ticks: list of labelled d, lab: label opacity */
  L3.axis = (o = {}) => {
    const G = Object.assign({}, L3.G, o.G || {});
    const m = LP.custom((ctx, p) => {
      const A = ctx.globalAlpha, u = p._draw, ox = 960;
      const xs = d => L3.X(d, p.dmax, G) - ox;
      const xa = G.x0 - 30 - ox, xb = G.x1 + 30 - ox;
      g.line(ctx, xa, 0, xa + (xb - xa) * u, 0, { color: C.text, width: 4 });
      if (u > .95) g.head(ctx, xb + 22, 0, 0, 20, C.text);
      const step = p.dmax <= 70 ? 1 : p.dmax <= 160 ? 1 : 5;
      for (let d = 1; d <= p.dmax + 1e-6; d += step) { const x = xs(d); const v = U.clamp(u * 1.3 - (x - xa) / (xb - xa)); if (v <= 0) continue; ctx.globalAlpha = A * v * .8; g.line(ctx, x, -6, x, 6, { color: C.dim, width: 2 }); }
      ctx.globalAlpha = A * U.clamp(u * 2 - 1) * p.lab;
      for (const d of p.ticks) { if (d > p.dmax + 1e-6) continue; const x = xs(d); g.line(ctx, x, -12, x, 12, { color: C.d, width: 3 }); g.text(ctx, String(d), x, 34, { size: 30, color: C.d, weight: 600 }); }
      if (p.lp === 'none') { } else if (p.lp === 'rb') g.text(ctx, 'index <d>d</d>', G.x1 - ox + 60, 78, { size: 32, color: C.d, anchor: 'r', weight: 600 }); else g.text(ctx, 'index <d>d</d>', G.x1 - ox + 40, -34, { size: 32, color: C.d, anchor: 'r', weight: 600 });
      ctx.globalAlpha = A;
      if (p.prism > 0) {
        ctx.globalAlpha = A * p.prism; const px = 115 - ox; ctx.beginPath(); ctx.moveTo(px, -62); ctx.lineTo(px + 38, 58); ctx.lineTo(px - 38, 58); ctx.closePath();
        const gr = ctx.createLinearGradient(px - 38, 0, px + 38, 0); gr.addColorStop(0, U.rgba(C.base, .08)); gr.addColorStop(1, U.rgba(C.n, .16)); ctx.fillStyle = gr; ctx.fill();
        ctx.strokeStyle = U.rgba(C.text, .55); ctx.lineWidth = 3; ctx.stroke(); ctx.globalAlpha = A;
      }
    }, Object.assign({ x: 960, y: G.y, w: G.x1 - G.x0 + 140, h: 90, dmax: 64, prism: 0, lab: 1, lp: 'ra', ticks: [1, 2, 4, 8, 16, 32, 64] }, o, { G: undefined }));
    m.G = G; m.Xat = (d, t) => L3.X(d, t === undefined ? m.props.dmax : m.at(t).dmax, G);
    return m;
  };

  /* ---- bars on the spectrometer. vals[i] = value at d = i + 1. side: 1 above (primes), -1 below (composites).
     scale: {log: true, min, max, H} or {log: false, max, H}; px heights. outline: 0 solid .. 1 outline only. */
  L3.bars = (axis, vals, o = {}) => {
    const G = axis.G;
    const m = LP.custom((ctx, p, t) => {
      const a = axis.at(t), dmax = a.dmax, sl = L3.slot(dmax, G), bw = Math.max(3, sl * p.bw), A = ctx.globalAlpha;
      const n = p.vals.length, base = p.side > 0 ? -p.gap : p.gap; ctx.translate(0, p.side * (p.H / 2 + p.gap));
      for (let i = 0; i < n; i++) {
        const v = p.vals[i]; if (!(v > 0)) continue; const d = i + 1; if (d > dmax + 1e-6) continue; if (p.skip && p.skip(d)) continue;
        const uu = p._draw >= 1 ? 1 : LP.ease.smooth(U.stag(p._draw, i, n, Math.max(1, n / 6)));
        if (uu <= 0) continue;
        let h = p.log ? (Math.log10(Math.max(v, p.min)) - Math.log10(p.min) + p.floor) / (Math.log10(p.max) - Math.log10(p.min) + p.floor) * p.H : v / p.max * p.H;
        h = Math.max(p.minH, h) * uu;
        const x = L3.X(d, dmax, G) - 960 + p.dx, col = (p.colors && p.colors[i]) || p.color;
        const y0 = base, y1 = base - p.side * h;
        const top = Math.min(y0, y1), hh = Math.abs(y1 - y0);
        const dim = p.focus && p.focus.length ? (p.focus.includes(d) ? 1 : p.dimTo) : 1;
        ctx.globalAlpha = A * dim;
        if (p.outline < 1) { ctx.globalAlpha = A * dim * (1 - p.outline); ctx.fillStyle = col; g.rrect(ctx, x - bw / 2, top, bw, hh, Math.min(4, bw / 4)); ctx.fill(); }
        if (p.outline > 0) { ctx.globalAlpha = A * dim * p.outline; ctx.strokeStyle = col; ctx.lineWidth = 2; g.rrect(ctx, x - bw / 2, top, bw, hh, Math.min(4, bw / 4)); ctx.stroke(); }
        if (p.glow > 0 && dim === 1) { ctx.globalAlpha = A * p.glow * .5; ctx.fillStyle = U.rgba(col, .35); g.rrect(ctx, x - bw / 2 - 4, top - 4, bw + 8, hh + 8, 6); ctx.fill(); }
      }
      ctx.globalAlpha = A;
    }, Object.assign({ x: 960, y: G.y - (o.side || 1) * ((o.H || 300) / 2 + (o.gap || 0)), w: G.x1 - G.x0, h: (o.H || 300) + 8, vals: vals.slice(), side: 1, log: false, min: 1, max: 1, H: 300, floor: 0, minH: 0, color: C.n, colors: null, outline: 0, bw: .62, gap: 0, glow: 0, focus: null, dimTo: .25, dx: 0, skip: null }, o));
    m.axis = axis;
    m.topAt = (d, t) => { const p = t === undefined ? m.props : m.at(t); const v = p.vals[d - 1]; let h = p.log ? (Math.log10(Math.max(v, p.min)) - Math.log10(p.min) + p.floor) / (Math.log10(p.max) - Math.log10(p.min) + p.floor) * p.H : v / p.max * p.H; h = Math.max(p.minH, h); return [axis.Xat(d, t) + p.dx, G.y + (p.side > 0 ? -p.gap - h : p.gap + h)]; };
    return m;
  };

  /* ---- short white prediction ticks at the predicted heights (same scale as a bars layer) */
  L3.ticks = (bars, vals, o = {}) => {
    const m = LP.custom((ctx, p, t) => {
      const b = bars.at(t), a = bars.axis.at(t), G = bars.axis.G, sl = L3.slot(a.dmax, G), A = ctx.globalAlpha; ctx.translate(0, b.H / 2 + b.gap);
      for (let i = 0; i < p.vals.length; i++) { const v = p.vals[i]; if (!(v > 0)) continue; const d = i + 1; if (d > a.dmax) continue; const u = p._draw >= 1 ? 1 : U.clamp(p._draw * 1.6 - i / p.vals.length * .6); if (u <= 0) continue;
        let h = b.log ? (Math.log10(Math.max(v, b.min)) - Math.log10(b.min) + b.floor) / (Math.log10(b.max) - Math.log10(b.min) + b.floor) * b.H : v / b.max * b.H;
        const x = L3.X(d, a.dmax, G) - 960, y = -(b.gap) - h; ctx.globalAlpha = A * u; g.line(ctx, x - sl * .45, y, x + sl * .45, y, { color: p.color, width: p.width }); }
      ctx.globalAlpha = A;
    }, Object.assign({ x: 960, y: bars.props.y, w: 1600, h: bars.props.h, vals: vals.slice(), color: '#FFFFFF', width: 3.5 }, o));
    return m;
  };

  /* ---- a composite pin below the axis: a red stem with a disc and a label. props: drop (0..1 animates the fall),
     hollow (0 solid, 1 hollow), level (stacking), lab (label opacity) */
  L3.pin = (axis, d, label, o = {}) => {
    const G = axis.G;
    const m = LP.custom((ctx, p, t) => {
      const a = axis.at(t), x = L3.X(p.d, a.dmax, G) - 960, A = ctx.globalAlpha;
      const y0 = 52 + p.level * p.step, len = p.len, fall = 1 - LP.ease.outBounce(U.clamp(p.drop));
      const yy = y0 - fall * 260;
      ctx.globalAlpha = A * U.clamp(p.drop * 4);
      g.line(ctx, x, yy, x, yy + len, { color: p.color, width: 4, dash: p.hollow > .5 ? [6, 6] : null });
      if (p.hollow > .5) { ctx.beginPath(); ctx.arc(x, yy + len + p.r, p.r, 0, 7); ctx.fillStyle = C.bg0; ctx.fill(); ctx.strokeStyle = p.color; ctx.lineWidth = 4; ctx.stroke(); }
      else g.dot(ctx, x, yy + len + p.r, p.r, p.color, p.glow);
      if (p.label && p.lab > 0) { ctx.globalAlpha = A * U.clamp(p.drop * 3 - 2) * p.lab; g.text(ctx, p.label, x + p.ldx, yy + len + p.r * 2 + 24 + p.ldy, { size: p.size, color: p.color, weight: 600 }); }
      ctx.globalAlpha = A;
    }, Object.assign({ x: 960, y: G.y, w: 80, h: 120, d, label: String(label || ''), drop: 0, hollow: 0, level: 0, step: 92, len: 34, r: 11, color: C.bad, size: 32, lab: 1, glow: .6, ldx: 0, ldy: 0 }, o));
    m.tip = () => { const x = axis.Xat(m.props.d); const y0 = G.y + 52 + m.props.level * m.props.step; return [x, y0 + m.props.len + m.props.r]; };
    return m;
  };
  L3.drop = (pin, o = {}) => LP.to(pin, { drop: 1 }, { dur: o.dur || .9, ease: 'linear' });

  /* ---- a full-stage "light ray": a glowing segment from a to b (stage coords), drawn as p.u goes 0..1 */
  L3.ray = (a, b, o = {}) => LP.custom((ctx, p) => {
    const u = p._draw, A = ctx.globalAlpha; const x1 = p.ax - 960, y1 = p.ay - 540, x2 = p.bx - 960, y2 = p.by - 540;
    const xe = x1 + (x2 - x1) * u, ye = y1 + (y2 - y1) * u; ctx.globalAlpha = A * .35; g.line(ctx, x1, y1, xe, ye, { color: p.color, width: p.width * 3 }); ctx.globalAlpha = A; g.line(ctx, x1, y1, xe, ye, { color: p.color, width: p.width }); g.dot(ctx, xe, ye, p.width * 1.6, p.color, 1);
  }, Object.assign({ x: 960, y: 540, w: 10, h: 10, ax: a[0], ay: a[1], bx: b[0], by: b[1], color: C.n, width: 3 }, o));

  /* ---- generic small helpers */
  L3.fmt = x => NT.group(x, '\u2009');
  L3.pct = (x, dec = 1) => (100 * x).toFixed(dec) + ' %';
  L3.chip = (str, o = {}) => LP.text(str, Object.assign({ size: 34, bg: C.panel, pad: 16 }, o));
  /* a panel (rounded rectangle) behind several mobs */
  L3.panelBehind = (mobs, o = {}) => { const b = LP.unionBox(mobs.map(m => m.box())); const pad = o.pad || 24; return LP.rect({ x: (b.l + b.r) / 2, y: (b.t + b.b) / 2, w: b.r - b.l + 2 * pad, h: b.b - b.t + 2 * pad, r: 18, fill: o.fill || U.rgba(C.panel, .92), stroke: o.stroke || U.rgba(C.text, .18), width: 2, z: o.z === undefined ? -1 : o.z }); };

  /* ---- the Euler sieve of paper A for one index d (used by activity A4; checked by checks/c7_euler_sieve.mjs).
     Every n with index d in some base satisfies d*phi(n) = j*(n-1), 1 <= j <= d-1. Write n = K*r, r = rad(n),
     K = n/r (K | j). Search the primes p1 < ... < ps of r (s <= 1 + log2(d-1)) with the window bounds
     P*(1-1/p)^(s-i) < j/d and P*(1-1/p) >= (8/9) j/d, and get the last two primes from the factor pairs of
     one integer: ((A-B)x - A)((A-B)y - A) = A^2 - (A-B)(A+j). Returns the steps for display. */
  L3.eulerSieve = function (d) {
    const isP = x => x > 2 && x % 2 === 1 && NT.isPrime(x);
    const smax = Math.floor(1 + Math.log2(d - 1) + 1e-9), cands = [], classes = [];
    const seen = new Set(); const push = (n, j, s, K, how) => { const key = n; if (seen.has(key)) return; seen.add(key); cands.push({ n, j, s, K, how }); };
    for (let j = 1; j < d; j++) for (let K = 1; K <= j; K += 2) { if (j % K) continue;
      for (let s = 1; s <= smax; s++) {
        if (s >= 2 && j % (1 << (s - 1))) continue; // 2^(s-1) | j (paper A, Corollary 3.4)
        let windows = [];
        const rec = (ps, P) => {
          const i = ps.length, left = s - i, prev = i ? ps[i - 1] : 2;
          if (left === 1) { // one prime left: A(x-1) = B x - j  ->  x (A - B) = A - j
            const A = d * K * ps.reduce((a, p) => a * (p - 1), 1), B = j * K * ps.reduce((a, p) => a * p, 1); const D = A - B; if (D <= 0) return; if ((A - j) % D) return; const x = (A - j) / D; if (x > prev && isP(x)) fin(ps.concat([x])); return; }
          if (left === 2) { const A = d * K * ps.reduce((a, p) => a * (p - 1), 1), B = j * K * ps.reduce((a, p) => a * p, 1); const D = A - B; if (D <= 0) return; const R = A * A - D * (A + j);
            if (!Number.isSafeInteger(A * A)) return; windows.push({ ps: ps.slice(), R });
            if (R > 0) { for (const u of NT.divisors(R)) { if (u * u > R) break; const x = (u + A) / D, y = (R / u + A) / D; if (Number.isInteger(x) && Number.isInteger(y) && x > prev && y > x && isP(x) && isP(y)) fin(ps.concat([x, y])); } }
            else if (R < 0) { for (const u of NT.divisors(-R)) { const x = (A - u) / D, y = (A + (-R) / u) / D; if (Number.isInteger(x) && Number.isInteger(y) && x > prev && y > x && isP(x) && isP(y)) fin(ps.concat([x, y])); } }
            return; }
          const hi = 1 / (1 - Math.pow(j / (d * P), 1 / left)); const loF = 1 - (8 * j) / (9 * d * P); const lo = loF > 0 ? 1 / loF : 3;
          for (let p = Math.max(prev + 1, Math.floor(lo) - 1); p < hi && p < 1e6; p++) if (isP(p)) rec(ps.concat([p]), P * (1 - 1 / p));
        };
        const fin = ps => { // the primes of K must be among ps
          let k = K; for (const p of ps) while (k % p === 0) k /= p; if (k !== 1) return; const n = K * ps.reduce((a, p) => a * p, 1);
          if (d * NT.phi(n) === j * (n - 1)) push(n, j, s, K, ps);
        };
        rec([], 1); if (windows.length || s <= 2) classes.push({ j, K, s, windows: windows.length });
      } }
    cands.sort((a, b) => a.n - b.n);
    for (const c of cands) { const lam = NT.lambda(c.n); c.L = (c.n - 1) / d; c.lam = lam; c.pass = Number.isInteger(c.L) && lam % c.L === 0; c.dl = NT.dLambda(c.n); }
    return { d, smax, cands, classes };
  };

  /* the members of the table through 64 as objects */
  L3.members = D.members.map(([n, d, omega, fac, lam, carm, inh]) => ({ n, d, omega, fac, lam, carm: !!carm, inh, log: Math.log10(Number(n)) }));
  L3.primeShare = (b, X, d) => { const s = D.primes[String(b)][String(X)]; return s.count_d[d - 1] / s.primes; };
})();
