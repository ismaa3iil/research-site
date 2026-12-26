/* Lecture 6 helpers (LP.L6): the Euler grid (custom mobject), data access, small drawing helpers used by
   several chapters and by the activities.  Loaded after data/l6data.js and shared/data/phi_spectrum.js. */
(function () {
  'use strict';
  const { C, util: U, g } = LP;
  const clamp = U.clamp, lerp = U.lerp, TAU = Math.PI * 2;
  const L6 = LP.L6 = {};
  const D6 = LP.L6DATA || {};
  L6.data = D6;
  const gcd = (a, b) => { while (b) { const t = a % b; a = b; b = t; } return a; };
  L6.gcd = gcd;
  const OMC = { 1: C.n, 2: C.base, 3: C.L, 4: C.phi, 5: C.lam, 6: C.d, 7: C.bad };
  L6.OMC = OMC;

  /* ---------------------------------------------------------------- data */
  /* census of paper D: [{n (string), d, j, dl (d_lambda), om, f (factorization), lg (log10 n)}] */
  L6.census = () => {
    if (L6._census) return L6._census;
    const P = typeof NTDATA !== 'undefined' && NTDATA.phi;
    const out = [];
    if (P) for (const r of P.census) { const s = r[0]; const lg = s.length > 15 ? Math.log10(Number('0.' + s.slice(0, 16))) + s.length : Math.log10(Number(s)); out.push({ n: s, d: r[1], j: r[2], dl: r[3], om: r[5], f: r[6], lg }); }
    out.sort((a, b) => a.lg - b.lg);
    return (L6._census = out);
  };
  /* members of the grid file (d <= 24), as [{d, j, n}] sorted by n */
  L6.gridMembers = (maxN = Infinity) => { const o = []; for (const k in D6.grid) { const [d, j] = k.split(',').map(Number); for (const n of D6.grid[k]) if (n <= maxN) o.push({ d, j, n }); } return o.sort((a, b) => a.n - b.n); };

  /* ---------------------------------------------------------------- the Euler grid
     Lattice of cells (d, j), 1 <= j < d, gcd(d, j) = 1; row d downwards (d = 2 at the top), column j to the right.
     Local origin = top-left corner of cell (2, 1).  The cell (1, 1) above it holds the star "primes".
     Animatable: D (rows shown), cs (cell px), _draw (rows sweep in), ghost, lab, band1, band2, diag (outline of
     the cells (d, d-1)), diagLine (the line j = d), above (shade above it), heat, shown (members drawn, in list
     order), recent (labels of the last members), hiRow/hiRowA, hiCol/hiColA, star, wedge*: a violet wedge. */
  class EulerGrid extends LP.Mob {
    constructor(o = {}) {
      const members = o.members || []; const op = Object.assign({}, o); delete op.members;
      super('eulergrid', { D: 24, cs: 32, ghost: 1, lab: 1, band1: 0, band2: 0, diag: 0, diagLine: 0, above: 0, heat: 1, shown: 0, recent: 0, hiRow: 0, hiRowA: 0, hiCol: 0, hiColA: 0, star: 0, wedgeJ: 3, wedgeHi: 0, wedgeA: 0, wedgeC: 0, wedgeAllA: 0, wedgeJ1: 12, cellA: 1, dotScale: 1, labSize: 28, jLab: 1, dLab: 1, emptyCol: 0, colorBy: 0 }, op);
      this.setMembers(members);
    }
    setMembers(ms) {
      this.members = ms; const cnt = new Map(); this.slot = [];
      for (const m of ms) { const k = m.d * 100000 + m.j; const c = cnt.get(k) || 0; this.slot.push(c); cnt.set(k, c + 1); }
      this.cellCount = cnt; let mx = 1; for (const v of cnt.values()) mx = Math.max(mx, v); this.maxCount = mx;
    }
    localBox(p) { const W = (p.D - 1) * p.cs, H = p.D * p.cs; return { l: -76, t: -p.cs - 48, r: W + 8, b: H - p.cs + 8 }; }
    cellLocal(d, j, p = this.props) { return [(j - .5) * p.cs, (d - 1.5) * p.cs]; }
    cellPt(d, j) { const [x, y] = this.cellLocal(d, j); return LP.toStage(this, x, y); }
    cellBox(d, j) { const [x, y] = this.cellPt(d, j), s = this.props.cs * LP.scaleOf(this); return LP.toBox({ x, y, w: s, h: s }); }
    rowBox(d, j1) { const p = this.props; const a = this.cellPt(d, 1), b = this.cellPt(d, j1 || d - 1); const s = p.cs * LP.scaleOf(this); return LP.toBox({ l: a[0] - s / 2, r: b[0] + s / 2, t: a[1] - s / 2, b: a[1] + s / 2 }); }
    colBox(j, d0, d1) { const p = this.props; const a = this.cellPt(d0 || j + 1, j), b = this.cellPt(d1 || Math.floor(p.D), j); const s = p.cs * LP.scaleOf(this); return LP.toBox({ l: a[0] - s / 2, r: a[0] + s / 2, t: a[1] - s / 2, b: b[1] + s / 2 }); }
    offset(k, m, cs) { if (m <= 1) return [0, 0]; const a = k * 2.39996 + .6, r = cs * .34 * Math.sqrt((k + .6) / m); return [r * Math.cos(a), r * Math.sin(a)]; }
    memberLocal(i, p = this.props) { const m = this.members[i]; const [x, y] = this.cellLocal(m.d, m.j, p); const [ox, oy] = this.offset(this.slot[i], this.cellCount.get(m.d * 100000 + m.j), p.cs); return [x + ox, y + oy]; }
    jLabPt(j) { const p = this.props; return LP.toStage(this, (j - .5) * p.cs, -p.cs - 18); }
    dLabPt(d) { const p = this.props; return LP.toStage(this, -26, (d - 1.5) * p.cs); }
    memberPt(i) { const [x, y] = this.memberLocal(i); return LP.toStage(this, x, y); }
    indexOf(n) { return this.members.findIndex(m => String(m.n) === String(n)); }
    drawTime() { return 1.6; }
    draw(ctx, p) {
      const A = ctx.globalAlpha, cs = p.cs, D = Math.floor(p.D + 1e-6), dr = p._draw;
      const rowU = d => dr >= 1 ? 1 : clamp((dr * (D + 2) - (d - 2)) / 2.5);
      const W = (D - 1) * cs;
      const n = Math.min(this.members.length, Math.max(0, p.shown)); const sc = new Map();
      for (let i = 0; i < Math.ceil(n); i++) { const m = this.members[i]; if (m.d > D) continue; const k = m.d * 100000 + m.j; sc.set(k, (sc.get(k) || 0) + 1); }
      this._shownCount = sc;
      // bands behind columns 1 and 2, and highlighted row / column
      const band = (j, a, c) => { if (a <= .003) return; const y0 = (j - 1) * cs, y1 = (D - 1) * cs; ctx.globalAlpha = A * a; g.rrect(ctx, (j - 1) * cs + 1, y0 + 1, cs - 2, Math.max(0, y1 - y0 - 2), 6); ctx.fillStyle = U.rgba(c, .24); ctx.fill(); ctx.strokeStyle = U.rgba(c, .85); ctx.lineWidth = 2.5; ctx.stroke(); };
      band(1, p.band1, C.bad); band(2, p.band2, C.bad);
      if (p.hiRowA > .003 && p.hiRow >= 2) { const d = Math.round(p.hiRow); ctx.globalAlpha = A * p.hiRowA; g.rrect(ctx, 0, (d - 2) * cs, (d - 1) * cs, cs, 6); ctx.fillStyle = U.rgba(C.d, .22); ctx.fill(); ctx.strokeStyle = U.rgba(C.d, .9); ctx.lineWidth = 2.5; ctx.stroke(); }
      if (p.hiColA > .003 && p.hiCol >= 1) { const j = Math.round(p.hiCol); ctx.globalAlpha = A * p.hiColA; g.rrect(ctx, (j - 1) * cs, (j - 1) * cs, cs, (D - j) * cs, 6); ctx.fillStyle = U.rgba(C.phi, .22); ctx.fill(); ctx.strokeStyle = U.rgba(C.phi, .9); ctx.lineWidth = 2.5; ctx.stroke(); }
      // shade above the diagonal
      if (p.above > .003) { ctx.globalAlpha = A * p.above; ctx.beginPath(); ctx.moveTo(0, -cs); ctx.lineTo(W + cs * .5, -cs); ctx.lineTo(W + cs * .5, (D - 1.5) * cs + cs * .5); ctx.closePath(); ctx.fillStyle = 'rgba(124,135,156,0.16)'; ctx.fill(); }
      // cells
      const cellR = Math.min(5, cs / 6); const inset = cs > 14 ? 2 : cs > 6 ? 1 : .5;
      for (let d = 2; d <= D; d++) { const u = rowU(d); if (u <= 0) continue;
        for (let j = 1; j < d; j++) { const x = (j - 1) * cs, y = (d - 2) * cs;
          if (gcd(d, j) !== 1) { if (p.ghost > .003 && cs > 5) { ctx.globalAlpha = A * u * .22 * p.ghost; g.dot(ctx, x + cs / 2, y + cs / 2, Math.max(1, cs * .06), C.dim); } continue; }
          const k = d * 100000 + j; const cnt = this._shownCount ? (this._shownCount.get(k) || 0) : 0;
          ctx.globalAlpha = A * u * p.cellA;
          if (cnt && p.heat > .003) { const f = Math.log(1 + cnt) / Math.log(1 + this.maxCount); ctx.fillStyle = U.rgba(C.d, (.18 + .62 * f) * p.heat); if (cs > 8) { g.rrect(ctx, x + inset, y + inset, cs - 2 * inset, cs - 2 * inset, cellR); ctx.fill(); } else ctx.fillRect(x + inset, y + inset, cs - 2 * inset, cs - 2 * inset); }
          else { ctx.fillStyle = 'rgba(38,55,92,0.62)'; if (cs > 8) { g.rrect(ctx, x + inset, y + inset, cs - 2 * inset, cs - 2 * inset, cellR); ctx.fill(); } else ctx.fillRect(x + inset, y + inset, cs - 2 * inset, cs - 2 * inset); }
          if (cs > 10) { ctx.strokeStyle = 'rgba(92,118,168,0.6)'; ctx.lineWidth = 1.3; g.rrect(ctx, x + inset, y + inset, cs - 2 * inset, cs - 2 * inset, cellR); ctx.stroke(); }
        } }
      // outline of the diagonal cells (d, d-1)
      if (p.diag > .003) { ctx.globalAlpha = A * p.diag; ctx.strokeStyle = C.phi; ctx.lineWidth = cs > 12 ? 2.5 : 1.5; for (let d = 2; d <= D; d++) { if (rowU(d) <= 0) continue; g.rrect(ctx, (d - 2) * cs + 1, (d - 2) * cs + 1, cs - 2, cs - 2, cellR); ctx.stroke(); } }
      // the line j = d
      if (p.diagLine > .003) { ctx.globalAlpha = A * Math.min(1, p.diagLine); const L = U.clamp(p.diagLine * 2); g.line(ctx, .5 * cs, -.5 * cs, lerp(.5 * cs, (D - .5) * cs, Math.min(1, L * 1.0)), lerp(-.5 * cs, (D - 1.5) * cs, Math.min(1, L)), { color: C.phi, width: cs > 12 ? 4 : 2.5 }); }
      // wedges
      const wedge = (j, hi, a) => { if (a <= .003 || hi <= j + .5) return; const y0 = (j - 1) * cs, y1 = Math.min((D - 1) * cs, (hi - 1.5) * cs + cs * .5); if (y1 <= y0) return; ctx.globalAlpha = A * a; g.rrect(ctx, (j - 1) * cs - 1, y0, cs + 2, y1 - y0, 6); ctx.fillStyle = U.rgba(C.phi, .30); ctx.fill(); ctx.strokeStyle = C.phi; ctx.lineWidth = 2.5; ctx.stroke(); };
      wedge(Math.round(p.wedgeJ), p.wedgeHi, p.wedgeA);
      if (p.wedgeAllA > .003 && p.wedgeC > 0) for (let j = 3; j <= p.wedgeJ1; j++) wedge(j, p.wedgeC * j, p.wedgeAllA);
      // members
      const r0 = clamp(cs * .13, 1.3, 7) * p.dotScale;
      for (let i = 0; i < Math.ceil(n); i++) { const m = this.members[i]; if (m.d > D) continue; const u = clamp(n - i); const [x, y] = this.memberLocal(i, p); ctx.globalAlpha = A * Math.min(u * 2, 1) * rowU(m.d); const c = p.colorBy && m.om ? OMC[Math.min(7, m.om)] : (m.color || C.n); g.dot(ctx, x, y - (1 - LP.ease.out(u)) * cs * 1.2, r0 * (u < 1 ? LP.ease.outBack(u) : 1), c); }
      if (p.recent > 0) for (let i = Math.max(0, Math.ceil(n) - Math.ceil(p.recent + 1)); i < Math.ceil(n); i++) { const m = this.members[i]; if (m.d > D) continue; const age = n - i; const a = clamp(1 - (age - 1) / p.recent) * clamp(age * 2); if (a <= .01) continue; const [x, y] = this.memberLocal(i, p); ctx.globalAlpha = A * a; g.text(ctx, String(m.n), x + 12, y - 16, { size: 28, color: C.n, anchor: 'l', weight: 600 }); }
      // labels
      ctx.globalAlpha = A * p.lab;
      if (p.lab > .003) {
        const st = cs >= 30 ? 1 : cs >= 15 ? 2 : cs >= 7.5 ? 4 : cs >= 3.6 ? 8 : 16; const sj = cs >= 44 ? 1 : cs >= 22 ? 2 : cs >= 11 ? 4 : cs >= 5.5 ? 8 : 16; const ls = p.labSize;
        if (p.dLab) for (let d = 2; d <= D; d++) { if (d % st && !(st > 1 && d === 2 && st < 4)) continue; if (st >= 4 && d % st) continue; const u = rowU(d); if (u <= 0) continue; ctx.globalAlpha = A * p.lab * u; g.text(ctx, String(d), -12, (d - 1.5) * cs, { size: ls, color: C.d, anchor: 'r' }); }
        if (p.jLab) for (let j = 1; j < D; j++) { if (j % sj && j !== 1) continue; ctx.globalAlpha = A * p.lab * rowU(j + 1); g.text(ctx, String(j), (j - .5) * cs, -cs - 18, { size: ls, color: C.phi }); }
        ctx.globalAlpha = A * p.lab; if (p.dLab) g.text(ctx, 'd \u2193', -12, (D - 1) * cs + 26, { size: ls + 2, color: C.d, weight: 700, anchor: 'r' }); if (p.jLab) g.text(ctx, 'j \u2192', (D - 1) * cs + 14, -cs - 18, { size: ls + 2, color: C.phi, weight: 700, anchor: 'l' });
      }
      // the star of the primes at (1, 1)
      if (p.star > .003) { ctx.globalAlpha = A * p.star; const x = .5 * cs, y = -.5 * cs, R = Math.max(7, cs * .42); ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .45 : R; ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } ctx.closePath(); ctx.fillStyle = C.n; ctx.shadowColor = U.rgba(C.n, .8); ctx.shadowBlur = 16; ctx.fill(); ctx.shadowBlur = 0; }
      ctx.globalAlpha = A;
    }
  }
  LP.EulerGrid = EulerGrid;
  L6.grid = o => new EulerGrid(o);

  /* ---------------------------------------------------------------- small helpers */
  /* flight along a quadratic arc from the mob's current position to (x, y) */
  L6.fly = (m, x, y, o = {}) => { const x0 = m.props.x, y0 = m.props.y; const bend = o.bend === undefined ? .25 : o.bend; const cx = (x0 + x) / 2 - (y - y0) * bend, cy = (y0 + y) / 2 + (x - x0) * bend - (o.lift || 0); return LP.along(m, u => { const v = 1 - u; return [v * v * x0 + 2 * u * v * cx + u * u * x, v * v * y0 + 2 * u * v * cy + u * u * y]; }, { dur: o.dur || 1.1, ease: o.ease || 'inOut', n: 30 }); };
  /* status badge placed by its left edge */
  L6.badgeL = (kind, note, x, y, o = {}) => { const size = o.size || 30; const w1 = LP.textWidth(String(kind).toUpperCase(), size, { weight: 700 }) + 40, w2 = note ? LP.textWidth(note, size * .9) + 30 : 0; return LP.badge(kind, note, Object.assign({ x: x + w1 + w2, y, size }, o)); };
  /* panel (rounded rect) with an optional heading */
  L6.panel = (o) => LP.rect(Object.assign({ r: 18, fill: U.rgba(C.panel, .92), stroke: U.rgba(o.color || C.faint, .8), width: 2 }, o));
  /* fraction drawn as text (for live values that are not typeset): custom mob with num, den strings */
  L6.frac = (o) => LP.custom((ctx, p) => { const u = p._draw; ctx.globalAlpha *= clamp(u * 1.5); const w = Math.max(LP.textWidth(p.num, p.size, { weight: 600 }), LP.textWidth(p.den, p.size, { weight: 600 })) + 16; g.text(ctx, p.num, 0, -p.size * .62, { size: p.size, color: p.ncol, weight: 600 }); g.line(ctx, -w / 2, 0, w / 2, 0, { color: C.text, width: 3 }); g.text(ctx, p.den, 0, p.size * .66, { size: p.size, color: p.dcol, weight: 600 }); }, Object.assign({ w: 200, h: 140, num: '1', den: '2', size: 44, ncol: C.phi, dcol: C.d }, o));
  L6.fmt = n => { const s = String(n); if (s.length <= 4) return s; return s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009'); };
  L6.facStr = f => String(f).replace(/\*/g, ' \u00d7 ').replace(/\^(\d+)/g, (m, e) => U.sup(+e));
  /* explorer link and wider number fields inside an activity overlay (browser only) */
  L6.overlayExtras = (hash, label) => {
    if (typeof document === 'undefined') return;
    if (!document.getElementById('l6-css')) { const st = document.createElement('style'); st.id = 'l6-css'; st.textContent = '#lp-ov input[type=number]{width:330px}#lp-ov a.l6x{color:#58C4DD;font-size:28px;margin-right:auto;align-self:center;text-decoration:underline}#lp-ov .ctl{gap:22px}#lp-ov label{flex-wrap:wrap;justify-content:center;max-width:1720px}#lp-ov .ctl button{padding:6px 16px;font-size:26px}'; document.head.appendChild(st); }
    if (!hash) return; const ov = document.getElementById('lp-ov'); if (!ov) return; const foot = ov.querySelector('.foot'); if (!foot) return; const old = foot.querySelector('a.l6x'); if (old) { old.href = '../../explorer/index.html#' + hash; return; }
    const a = document.createElement('a'); a.className = 'l6x'; a.href = '../../explorer/index.html#' + hash; a.target = '_blank'; a.textContent = label || 'open in the Explorer'; foot.insertBefore(a, foot.firstChild);
  };
  /* ---------------------------------------------------------------- unit groups as CRT grids (n odd, <= 3 prime powers)
     coordinates x_i = discrete log of (a mod p_i^e_i) to a primitive root g_i. */
  L6.unitGroup = n => {
    const F = NT.factor(n); if (F.length > 3 || F.length < 1) return { ok: false, why: 'at most three prime factors' };
    const comps = F.map(([p, e]) => { const q = Math.pow(p, e), ph = (p - 1) * Math.pow(p, e - 1); const g0 = NT.primitiveRoot(q); const lg = new Map(); let x = 1; for (let k = 0; k < ph; k++) { lg.set(x, k); x = x * g0 % q; } return { p, e, q, phi: ph, g: g0, lg }; });
    const phi = comps.reduce((a, c) => a * c.phi, 1); const lam = comps.reduce((a, c) => U.lcm(a, c.phi), 1);
    const coords = a => comps.map(c => c.lg.get(a % c.q));
    const fromCoords = xs => { let r = 0, m = 1; comps.forEach((c, i) => { const v = NT.modpow(c.g, xs[i], c.q); const cr = NT.crt([r, v], [m, c.q]); r = cr.r; m = cr.m; }); return r; };
    const ord = a => { const xs = coords(a); return xs.reduce((o, x, i) => U.lcm(o, comps[i].phi / gcd(x, comps[i].phi)), 1); };
    const Ls = gcd(n - 1, lam), G = gcd(n - 1, phi);
    /* a subgroup of order G: m_i | phi_i with prod m_i = G */
    const m = comps.map(() => 1); let rest = G; for (const [l, e] of (G > 1 ? NT.factor(G) : [])) { let need = e; comps.forEach((c, i) => { while (need > 0 && (c.phi / m[i]) % l === 0) { m[i] *= l; need--; } }); }
    const inSub = a => { const xs = coords(a); return xs.every((x, i) => x % (comps[i].phi / m[i]) === 0); };
    const best = fromCoords(comps.map(c => 1)); const bestL = NT.modpow(best, lam / Ls, n);
    return { ok: true, n, comps, phi, lam, coords, fromCoords, ord, Ls, G, m, inSub, bestL, dl: (n - 1) / Ls, dp: (n - 1) / G, H: phi / lam };
  };
  /* drawing of a unit group: cols = x_1 (+ phi_1 x_3 for a third factor), rows = x_2 */
  L6.unitsMob = (UG, o = {}) => {
    const c = UG.comps, k = c.length; const cols = k === 1 ? Math.ceil(Math.sqrt(c[0].phi)) : c[0].phi * (k === 3 ? c[2].phi : 1), rows = k === 1 ? Math.ceil(c[0].phi / cols) : c[1].phi;
    const gapX = k === 3 ? 1 : 0;
    const W = o.W || 800, Hh = o.H || 500; const cs = Math.min(W / (cols + gapX * (c[2] ? c[2].phi - 1 : 0) * .5), Hh / rows, o.maxCell || 60);
    const pos = a => { const xs = UG.coords(a); if (k === 1) { const i = xs[0]; return [(i % cols) * cs, Math.floor(i / cols) * cs]; } const col = xs[0] + (k === 3 ? xs[2] * c[0].phi : 0); const gx = k === 3 ? xs[2] * cs * .5 : 0; return [col * cs + gx, xs[1] * cs]; };
    const units = []; for (let a = 1; a < UG.n; a++) if (gcd(a, UG.n) === 1) units.push(a);
    const Wt = cols * cs + gapX * (c[2] ? (c[2].phi - 1) * cs * .5 : 0), Ht = rows * cs;
    const m = LP.custom((ctx, p) => {
      const A = ctx.globalAlpha, u = p._draw; ctx.translate(-Wt / 2, -Ht / 2);
      const path = p.pathA > .01 && p.pathOf ? (() => { const o2 = []; let x = 1; for (let i = 0; i <= UG.ord(p.pathOf); i++) { o2.push(x); x = x * p.pathOf % UG.n; } return o2; })() : null;
      const pathSet = new Map(); if (path) path.forEach((a, i) => { if (!pathSet.has(a)) pathSet.set(a, i); });
      const ordCol = q => { const L = [1, 2, 3, 4, 6, 12]; const i = L.indexOf(q); return i < 0 ? U.mix(C.phi, C.lam, .5) : U.mix('#5b6a8a', C.lam, i / 5); };
      for (const a of units) { const [x, y] = pos(a); const i = units.indexOf(a); const v = U.clamp(u * 1.5 - i / units.length * .5); if (v <= 0) continue;
        let fill = '#24314f', txt = C.text; const os = UG.ord(a);
        if (p.ordA > .01) fill = U.mix(fill, ordCol(os), p.ordA);
        if (p.subA > .01 && UG.inSub(a)) fill = U.mix(fill, C.phi, p.subA); else if (p.subA > .01) fill = U.mix(fill, '#141c30', p.subA * .6);
        if (path && pathSet.has(a) && pathSet.get(a) <= p.pathU) fill = U.mix(fill, p.pathCol || C.lam, p.pathA);
        ctx.globalAlpha = A * v; const r = cs * .42; g.dot(ctx, x + cs / 2, y + cs / 2, r, fill);
        if (cs >= 30 && p.labA > .01) { ctx.globalAlpha = A * v * p.labA; g.text(ctx, String(a), x + cs / 2, y + cs / 2 + 1, { size: Math.min(30, cs * .5), color: LP.lum(fill) > .55 ? C.bg0 : C.text, weight: 600 }); }
        if (p.showOrd && UG.inSub(a) && p.subA > .5 && cs >= 30) { ctx.globalAlpha = A * v * U.clamp(p.subA * 2 - 1); g.text(ctx, String(os), x + cs - 4, y + 10, { size: 22, color: C.n, weight: 700, anchor: 'r' }); }
      }
      if (path && p.pathA > .01) { ctx.globalAlpha = A * p.pathA; ctx.strokeStyle = p.pathCol || C.lam; ctx.lineWidth = Math.max(2, cs * .08); ctx.beginPath(); const N = Math.min(path.length - 1, Math.floor(p.pathU)); let q0 = null; for (let i = 0; i <= N; i++) { const [x, y] = pos(path[i]); if (!q0 || Math.abs(x - q0[0]) > cs * 1.6 || Math.abs(y - q0[1]) > cs * 1.6) ctx.moveTo(x + cs / 2, y + cs / 2); else ctx.lineTo(x + cs / 2, y + cs / 2); q0 = [x, y]; } if (p.pathU < path.length - 1) { const f = p.pathU - N; const [x0, y0] = pos(path[N]), [x1, y1] = pos(path[N + 1]); if (Math.abs(x1 - x0) <= cs * 1.6 && Math.abs(y1 - y0) <= cs * 1.6) ctx.lineTo(x0 + cs / 2 + (x1 - x0) * f, y0 + cs / 2 + (y1 - y0) * f); } ctx.stroke(); }
      ctx.globalAlpha = A;
    }, Object.assign({ w: Wt, h: Ht, ordA: 0, subA: 0, pathA: 0, pathU: 0, pathOf: 0, labA: 1, showOrd: 0 }, o));
    m.cs = cs; m.pos = a => { const [x, y] = pos(a); return LP.toStage(m, x + cs / 2 - Wt / 2, y + cs / 2 - Ht / 2); }; m.Wt = Wt; m.Ht = Ht;
    return m;
  };
  /* ---------------------------------------------------------------- the census scatter: log10 n against d_phi
     props: sweep (log10 n up to which points are shown), om (0 = all, else only that omega), dmax (rows shown),
     W, H (plot size), hl (n string to mark), fade (dim all) */
  L6.censusPlot = (o = {}) => { const P = L6.census(); const m = LP.custom((ctx, p) => {
    const A = ctx.globalAlpha, W = p.W, H = p.H, u = p._draw; const X = v => -W / 2 + v / 16 * W, Y = d => H / 2 - (d / p.dmax) * H;
    ctx.globalAlpha = A * U.clamp(u * 2); g.line(ctx, -W / 2, H / 2, W / 2, H / 2, { color: C.dim, width: 3 }); g.line(ctx, -W / 2, H / 2, -W / 2, -H / 2, { color: C.dim, width: 3 });
    for (let k = 0; k <= 16; k += 2) { g.line(ctx, X(k), H / 2 - 6, X(k), H / 2 + 6, { color: C.dim, width: 2 }); g.text(ctx, k === 0 ? '1' : '10' + U.sup(k), X(k), H / 2 + 30, { size: 26, color: C.dim }); }
    const dt = p.dmax > 64 ? 32 : p.dmax > 24 ? 16 : 4; for (let d = dt; d <= p.dmax; d += dt) { g.line(ctx, -W / 2 - 6, Y(d), -W / 2 + 6, Y(d), { color: C.dim, width: 2 }); g.text(ctx, String(d), -W / 2 - 14, Y(d), { size: 26, color: C.d, anchor: 'r' }); }
    g.text(ctx, '<n>n</n>', W / 2 + 20, H / 2, { size: 30, anchor: 'l' }); g.text(ctx, '<d>row d\u03c6</d>', -W / 2, -H / 2 - 30, { size: 30, anchor: 'l' });
    const r = p.r || 3.2;
    for (const q of P) { if (q.lg > p.sweep || q.d > p.dmax) continue; if (p.om && q.om !== p.om) continue; const age = p.sweep - q.lg; ctx.globalAlpha = A * U.clamp(age * 3) * (1 - .75 * p.fade); g.dot(ctx, X(q.lg), Y(q.d), r * (age < .3 ? 1 + (.3 - age) * 3 : 1), OMC[Math.min(7, q.om)]); }
    if (p.sweep < 16 && p.line > .01) { ctx.globalAlpha = A * p.line; g.line(ctx, X(p.sweep), -H / 2, X(p.sweep), H / 2, { color: C.text, width: 2.5, dash: [8, 6] }); }
    if (p.hl) { const q = P.find(z => z.n === String(p.hl)); if (q && q.d <= p.dmax) { ctx.globalAlpha = A; const x = X(q.lg), y = Y(q.d); ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.strokeStyle = C.n; ctx.lineWidth = 3.5; ctx.stroke(); } }
    ctx.globalAlpha = A; }, Object.assign({ W: 1000, H: 600, w: 1000, h: 600, sweep: 16, om: 0, dmax: 128, fade: 0, line: 0, hl: '' }, o)); m.localBox = p => ({ l: -p.W / 2 - 70, t: -p.H / 2 - 50, r: p.W / 2 + 60, b: p.H / 2 + 50 }); m.pt = (lg, d) => { const p = m.props; return LP.toStage(m, -p.W / 2 + lg / 16 * p.W, p.H / 2 - d / p.dmax * p.H); }; return m; };
  /* ---------------------------------------------------------------- the search tree of a class j/d (K = 1)
     Rules of paper D, Prop. 6.1: Delta = a - b > 0, a = d prod(p - 1), b = j prod p; next prime p > a/Delta and
     p^t b > (p - 1)^t a (t = primes still to come); no prime divides d; the last prime is (a - j)/Delta.
     ruleII: cut a prime p = 1 (mod q) for an earlier prime q not dividing j.  Same output as checks/check_L6_tree.py. */
  L6.classTree = (d, j, smax, ruleII, cap = 4000) => {
    const nodes = []; const D = BigInt(d), J = BigInt(j);
    const walk = (prefix, a, b, par) => {
      const Delta = a - b; const last = prefix.length ? prefix[prefix.length - 1] : 2; let comp = null, cv = null;
      if (prefix.length) { const num = a - J; if (num % Delta === 0n) { const c = num / Delta; cv = c; comp = c > BigInt(last) ? (NT.isPrime(c) ? 'member' : 'not prime') : 'too small'; } else comp = 'not integral'; }
      const cut = ruleII && prefix.length > 1 && prefix.slice(0, -1).some(q => j % q !== 0 && (last - 1) % q === 0);
      const nd = { prefix, a, b, Delta, comp, cv, par, kids: [], cut, depth: prefix.length }; nodes.push(nd); if (par) par.kids.push(nd);
      if (cut || nodes.length > cap || prefix.length + 1 >= smax) return;
      const t = smax - prefix.length; let p = Math.max(last + 1, Number(a / Delta) + 1); const T = BigInt(t);
      for (; ; p++) { if (!NT.isPrime(p)) continue; const P = BigInt(p); if (P ** T * b <= (P - 1n) ** T * a) break; if (d % p === 0) continue; if (nodes.length > cap) break; walk(prefix.concat([p]), a * (P - 1n), b * P, nd); }
    };
    walk([], D, J, null); return nodes;
  };
  /* a formula with a rich-text fallback, used only while the formula is not yet typeset (the tex stage still
     collects the source, because texItem registers it) */
  L6.texOr = (src, txt, o = {}) => { const it = LP.texItem(src); return it.missing ? LP.text(txt, Object.assign({}, o, { size: Math.round((o.size || 56) * .8) })) : LP.tex(src, o); };
  /* address of n (BigInt-safe via NT): {phi, nm1, g, d, j, dl, fac, prime} */
  L6.address = n => { const A = NT.anatomy(n); return { phi: String(A.phi), nm1: String(BigInt(A.n) - 1n), g: String(BigInt(A.phi) / BigInt(A.jPhi)), d: A.dPhi, j: A.jPhi, dl: A.dLambda, fac: A.factorString, prime: A.prime, lam: A.lambda, om: A.omega }; };
})();
