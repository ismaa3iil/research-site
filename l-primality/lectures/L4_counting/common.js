/* Lecture 4 helpers: LP.L4 = { ladder, meter, marbles, chain, fmt..., data accessors }.
   Custom mobjects (ENGINE.md section 12) written for this lecture:
   - ladder : the spectral ladder, rungs d = dmin..dmax, members as red dots at x = log10 n, a sweeping
              n-cursor that fills the rungs, optional yellow "rain" of primes and a count column g(d);
   - meter  : a semicircular probability gauge on a "nines" scale (0, 0.9, 0.99, ...), locking at exactly 1;
   - marbles: a grid of yellow (prime) and red (composite) marbles;
   - links  : a small DOM helper (browser only) that adds "open in the Explorer" links to activity overlays. */
(function () {
  'use strict';
  const C = LP.C, U = LP.util, g = LP.g, clamp = U.clamp, lerp = U.lerp;
  const D = LP.L4D;
  const L4 = LP.L4 = {};
  L4.D = D;
  /* ----------------------------------------------------------------- number formatting */
  L4.group = (s, sep = '\u2009') => { s = String(s); const neg = s[0] === '-'; if (neg) s = s.slice(1); let o = ''; for (let i = 0; i < s.length; i++) { if (i && (s.length - i) % 3 === 0) o += sep; o += s[i]; } return (neg ? '-' : '') + o; };
  L4.log10 = n => typeof n === 'number' ? Math.log10(n) : (String(n).length > 15 ? Math.log10(Number('0.' + String(n).slice(0, 17))) + String(n).length : Math.log10(Number(n)));
  L4.MAG = '#E36BE0';   // four prime factors (magenta)
  L4.omegaColor = w => [C.dim, C.n, C.d, C.bad, L4.MAG, C.phi, C.base, C.L][w] || C.dim;
  /* rows G(d) and E(d) through 128 (strings for big members) */
  L4.G = d => (D.rows_through_128.rows[d] || []);
  L4.E = d => (D.rows_through_128.E_members[d] || []);
  /* ----------------------------------------------------------------- the spectral ladder */
  function drawLadder(ctx, p, t, m) {
    const w = p.w, h = p.h, x0 = -w / 2, d0 = p.dmin, d1 = p.dmax, A = ctx.globalAlpha, u = p._draw;
    const yOf = d => h / 2 - (d - d0) / Math.max(1, d1 - d0) * h;
    const xOf = lg => x0 + clamp(lg / p.xmax, 0, 1.02) * w;
    const sw = p.sweep;   // log10 cut-off of the sweeping cursor
    // rungs
    for (let d = d0; d <= d1; d++) {
      const y = yOf(d); const hi = p.hi.includes(d);
      ctx.globalAlpha = A * (hi ? 1 : 1 - .6 * p.focus) * clamp(u * 1.6 - (d - d0) / (d1 - d0 + 1) * .6);
      g.line(ctx, x0, y, x0 + w * clamp(u * 1.3), y, { color: hi ? U.rgba(C.d, .55) : C.faint, width: hi ? 2.5 : 1.5 });
      if (p.labels && (d === d0 || d % p.labelEvery === 0 || hi)) g.text(ctx, String(d), x0 - 16, y, { size: p.labelSize, color: C.d, anchor: 'r', weight: hi ? 700 : 400 });
    }
    ctx.globalAlpha = A;
    if (p.labels && u > .5) { g.text(ctx, 'd', x0 - 16, -h / 2 - 38, { size: 34, color: C.d, anchor: 'r', weight: 700, alpha: clamp(u * 2 - 1) }); }
    // size axis
    if (p.axis) { ctx.globalAlpha = A * clamp(u * 2 - .6) * p.axis; const yb = h / 2 + 26; g.line(ctx, x0, yb, x0 + w, yb, { color: C.dim, width: 2.5 });
      for (let k = 0; k <= p.xmax; k += p.xstep) { const x = xOf(k); g.line(ctx, x, yb - 6, x, yb + 6, { color: C.dim, width: 2 }); g.text(ctx, k === 0 ? '1' : k === 1 ? '10' : '10' + U.sup(k), x, yb + 32, { size: 28, color: C.dim }); }
      if (p.xlabel) g.text(ctx, p.xlabel, x0 + w, yb + 74, { size: 30, color: C.text, anchor: 'r' }); ctx.globalAlpha = A; }
    // yellow rain (primes): deterministic pseudo-random positions, denser to the right
    if (p.rain > 0) { const R = U.rng(7); const per = p.rainPer; for (let d = d0; d <= d1; d++) { const y = yOf(d); for (let i = 0; i < per; i++) { const lg = p.xmax * Math.sqrt(R()) , ph = R(); const v = clamp((p.rain - ph * .8) / .2); if (v <= 0) continue; ctx.globalAlpha = A * .85 * v; const jy = (R() - .5) * 6; g.dot(ctx, xOf(lg), y + jy - (1 - v) * 40, 2.2, C.n); } } ctx.globalAlpha = A; }
    // members
    const rows = p.rows || {}; let shown = 0;
    for (let d = d0; d <= d1; d++) {
      const list = rows[d]; if (!list || !list.length) continue; const y = yOf(d); const hi = p.hi.includes(d);
      let far = -1;
      for (let i = 0; i < list.length; i++) {
        const lg = typeof list[i] === 'number' && list[i] < 100 && p.isLog ? list[i] : L4.log10(list[i]);
        const v = clamp((sw - lg) / .35 + 1); if (v <= 0) continue; shown++; far = Math.max(far, lg);
        const x = xOf(lg); const r = (hi ? p.dotR * 1.45 : p.dotR) * LP.ease.outBack(v);
        ctx.globalAlpha = A * (hi ? 1 : 1 - .75 * p.focus);
        g.dot(ctx, x, y - (1 - v) * 26, r, p.dotColor, hi ? 1.2 : .5);
      }
      // occupied part of the rung: from 1 to the largest member reached so far
      if (far >= 0 && p.occupied > 0) { ctx.globalAlpha = A * p.occupied * (hi ? 1 : 1 - .6 * p.focus); g.line(ctx, x0, y, xOf(far), y, { color: U.rgba(p.dotColor, .55), width: 3 }); }
      // count column
      if (p.bars > 0) { const n = Math.round(list.length * clamp(p.bars)); ctx.globalAlpha = A * clamp(p.bars * 2); const bx = x0 + w + 40; const bw = Math.min(260, list.length * 14) * clamp(p.bars); ctx.fillStyle = U.rgba(C.bad, .75); g.rrect(ctx, bx, y - 4, bw, 8, 3); ctx.fill(); }
    }
    ctx.globalAlpha = A;
    if (p.cursor > 0 && sw > 0) { const x = xOf(Math.min(sw, p.xmax)); ctx.globalAlpha = A * p.cursor; g.line(ctx, x, -h / 2 - 10, x, h / 2 + 12, { color: C.text, width: 2.5, dash: [10, 8] }); g.text(ctx, 'n \u2264 10' + U.sup(Math.floor(Math.min(sw, p.xmax))), x + 12, -h / 2 - 22, { size: 30, color: C.text, anchor: 'l' }); ctx.globalAlpha = A; }
    m._shown = shown;
  }
  L4.ladder = (o = {}) => {
    const m = LP.custom(drawLadder, Object.assign({ x: 960, y: 540, w: 1300, h: 760, dmin: 4, dmax: 64, xmax: 16, xstep: 2, rows: null, sweep: 99, cursor: 0, rain: 0, rainPer: 26, focus: 0, hi: [], dotR: 6, dotColor: C.bad, labels: true, labelEvery: 4, labelSize: 28, axis: 1, xlabel: 'size of n', occupied: 0, bars: 0 }, o));
    m.ypt = d => { const p = m.props; return LP.toStage(m, -p.w / 2 - 16, p.h / 2 - (d - p.dmin) / Math.max(1, p.dmax - p.dmin) * p.h); };
    m.pt = (d, n) => { const p = m.props; const lg = L4.log10(n); return LP.toStage(m, -p.w / 2 + clamp(lg / p.xmax, 0, 1.02) * p.w, p.h / 2 - (d - p.dmin) / Math.max(1, p.dmax - p.dmin) * p.h); };
    return m;
  };
  /* ----------------------------------------------------------------- probability meter on a "nines" scale */
  const NINES = 6;
  L4.pos = v => v >= 1 ? 1 : .9 * clamp(-Math.log10(Math.max(1e-300, 1 - v)) / NINES);
  L4.fmtP = v => { if (v >= 1) return '1'; if (1 - v < 1e-6) { const e = Math.floor(Math.log10(1 - v)), m = (1 - v) / 10 ** e; return `1 \u2212 ${m.toFixed(1)}\u00b710${U.sup(e)}`; } const k = Math.min(12, Math.max(3, Math.ceil(-Math.log10(1 - v)) + 2)); return v.toFixed(k); };
  function drawMeter(ctx, p) {
    const R = p.R, A = ctx.globalAlpha, u = p._draw; const a0 = Math.PI, a1 = 2 * Math.PI; const ang = q => a0 + (a1 - a0) * q;
    ctx.globalAlpha = A * clamp(u * 2);
    // coloured track: red < 0.99 (pos .3), orange 0.99 .. 0.999, green above, gold lock zone at the end
    const segs = [[0, L4.pos(.99), C.bad], [L4.pos(.99), L4.pos(.999), C.d], [L4.pos(.999), .9, C.L], [.9, 1, C.n]];
    for (const [s0, s1, c] of segs) { ctx.beginPath(); ctx.arc(0, 0, R, ang(s0) + .01, ang(Math.min(s1, u)) - .01); if (s0 < u) { ctx.strokeStyle = U.rgba(c, s0 >= .9 ? .9 : .55); ctx.lineWidth = p.thick; ctx.stroke(); } }
    // ticks
    if (p.ticks) { const labs = [[0, '0'], [L4.pos(.9), '.9'], [L4.pos(.99), '.99'], [L4.pos(.999), '.999'], [L4.pos(.9999), '4 nines'], [L4.pos(1 - 1e-6), ''], [1, '1']]; for (const [q, s] of labs) { if (p.R < 150 && (s === '4 nines' || s === '.9')) continue; const a = ang(q), c = Math.cos(a), si = Math.sin(a); g.line(ctx, c * (R - p.thick / 2 - 4), si * (R - p.thick / 2 - 4), c * (R + p.thick / 2 + 4), si * (R + p.thick / 2 + 4), { color: C.text, width: 2 }); g.text(ctx, s, c * (R + p.thick / 2 + 30), si * (R + p.thick / 2 + 26), { size: p.tickSize, color: s === '1' ? C.n : C.dim }); } }
    // needle
    const q = L4.pos(p.v) * clamp(u * 1.5 - .3); const a = ang(q); const nc = p.v >= 1 ? C.n : p.v >= .999 ? C.L : p.v >= .99 ? C.d : C.bad;
    g.line(ctx, 0, 0, Math.cos(a) * (R - 8), Math.sin(a) * (R - 8), { color: nc, width: p.R < 150 ? 5 : 7 }); g.dot(ctx, 0, 0, p.R < 150 ? 9 : 13, nc, 0);
    // value
    if (p.showVal) g.text(ctx, p.v >= 1 && p.lock > .5 ? '1  exactly' : L4.fmtP(p.v), 0, p.valY, { size: p.valSize, weight: 700, color: nc, font: 'mono' });
    if (p.label) g.text(ctx, p.label, 0, p.valY + p.valSize * 1.1 + 6, { size: p.labelSize, color: C.text });
    if (p.sub) g.text(ctx, p.sub, 0, p.valY + p.valSize * 1.1 + p.labelSize * 1.35 + 8, { size: p.subSize, color: C.dim });
    // padlock at the end of the scale
    if (p.lock > 0) { ctx.globalAlpha = A * clamp(p.lock); const lx = R + p.thick / 2 + (p.R < 150 ? 34 : 52), ly = -8, s = p.R < 150 ? .7 : 1; ctx.save(); ctx.translate(lx, ly); ctx.scale(s, s); ctx.strokeStyle = C.n; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -16, 15, Math.PI, 0); ctx.stroke(); ctx.fillStyle = C.n; g.rrect(ctx, -22, -16, 44, 34, 6); ctx.fill(); ctx.fillStyle = C.bg0; ctx.beginPath(); ctx.arc(0, -2, 5, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.globalAlpha = A;
  }
  L4.meter = (o = {}) => { const R = o.R || 200; return LP.custom(drawMeter, Object.assign({ x: 960, y: 540, w: 2 * R + 160, h: R + 200, R, thick: R < 150 ? 16 : 24, v: 0, lock: 0, ticks: true, tickSize: 28, showVal: true, valY: 52, valSize: R < 150 ? 34 : 48, label: '', labelSize: 30, sub: '', subSize: 28 }, o)); };
  /* ----------------------------------------------------------------- marbles */
  function drawMarbles(ctx, p) {
    const A = ctx.globalAlpha, N = Math.round(p.nY) + Math.round(p.nR), cols = p.cols, s = p.step; const rows = Math.ceil(N / cols);
    const x0 = -(cols - 1) * s / 2, y0 = -p.h / 2 + p.r + 4; let i = 0;
    const put = (c, k, glow) => { const r = i % cols, q = Math.floor(i / cols); const v = clamp(p.k * (N + 20) / 1 - i * 1); i++; if (v <= 0) return; const fall = (1 - LP.ease.out(clamp(v))) * 60; g.dot(ctx, x0 + r * s, y0 + q * s - fall, p.r, c, glow); };
    for (let j = 0; j < Math.round(p.nY); j++) put(C.n, j, 0);
    for (let j = 0; j < Math.round(p.nR); j++) put(C.bad, j, .8);
    ctx.globalAlpha = A;
  }
  L4.marbles = (o = {}) => LP.custom(drawMarbles, Object.assign({ x: 960, y: 540, w: 900, h: 420, nY: 100, nR: 3, cols: 50, step: 16, r: 6.5, k: 1 }, o));
  /* ----------------------------------------------------------------- browser: "open in the Explorer" links */
  L4.links = {};   // activity title (upper case) -> explorer hash
  if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') {
    const hook = () => { const ov = document.getElementById('lp-ov'); if (!ov) return false; const fix = () => { const h2 = ov.querySelector('h2'); const foot = ov.querySelector('.foot'); if (!h2 || !foot || foot.querySelector('.lp4-x')) return; const hash = L4.links[h2.textContent.trim()]; if (!hash) return; const a = document.createElement('a'); a.className = 'lp4-x'; a.href = '../../explorer/index.html' + hash; a.target = '_blank'; a.textContent = 'Open in the Explorer \u2197'; Object.assign(a.style, { color: C.base, fontSize: '26px', marginRight: '24px', textDecoration: 'none', border: '2px solid ' + C.base, borderRadius: '10px', padding: '8px 16px' }); foot.insertBefore(a, foot.firstChild); }; new MutationObserver(fix).observe(ov, { childList: true, subtree: true }); fix(); return true; };
    if (!hook()) { const iv = setInterval(() => { if (hook()) clearInterval(iv); }, 300); }
  }
  /* Deferred clear (workaround, see PROGRESS.md): the engine's s.clear() fades the picture out at once, and the
     next beat's first visual often waits for a bookmark, leaving a stage with only the title for seconds.
     Here s.clear() fades the badge at once and keeps the cursor advance of the original, but holds the old picture
     and the old title until the next real animation starts; just before that moment the old picture fades out and
     the new title (if s.title was called meanwhile) fades in. No overlap, no empty stage. */
  L4.smooth = s => {
    const run0 = s._run.bind(s), clear0 = s.clear.bind(s), title0 = s.title.bind(s), badge0 = s.badge.bind(s);
    let pend = [], pendD = .6, pendT = 0, furn = 0, pendTitle = null;
    const flush = t0 => { const ms = pend.filter(m => m.isOn); pend = [];
      if (ms.length) { const F = LP.fadeOut(ms, { dur: pendD }); const prev = LP.scene; LP.scene = s; F.apply(t0, 1); LP.scene = prev; if (t0 + pendD > s.lastEnd) s.lastEnd = t0 + pendD; }
      if (pendTitle) { const a = pendTitle, save = s.t; pendTitle = null; s.t = t0 + pendD; furn++; try { title0(...a); } finally { furn--; s.t = save; } } };
    s._run = (args, adv) => {
      if ((pend.length || pendTitle) && !furn) {
        const a = [...args]; const o = (a.length && a[a.length - 1] && !a[a.length - 1].isAnim && typeof a[a.length - 1] === 'object' && !Array.isArray(a[a.length - 1])) ? a[a.length - 1] : {};
        const as = a.flat(Infinity).filter(x => x && x.isAnim);
        if (as.some(x => x.dur > 0)) {
          const used = new Set(as.flatMap(x => (x.mobs || []).flat(Infinity)));
          const inUse = m => { for (const u of used) { for (let p = u; p; p = p.parent) if (p === m) return true; } return false; };
          pend = pend.filter(m => !inUse(m));
          let T = s.t; if (o.at !== undefined) T = Math.max(T, s._when(o.at, o.until === undefined ? (o.offset || 0) : 0));
          flush(Math.max(pendT, T + (o.delay || 0) - pendD));
        }
      }
      return run0(args, adv);
    };
    s.title = (...a) => { if (pend.length) { pendTitle = a; s.lastEnd = Math.max(s.lastEnd, s.t + .6); return null; } furn++; try { return title0(...a); } finally { furn--; } };
    s.badge = (...a) => { furn++; try { return badge0(...a); } finally { furn--; } };
    s.clear = (o = {}) => {
      if (pend.length || pendTitle) flush(s.t);
      const cam = s.camera.props; if (o.now || cam.zoom !== 1 || cam.x !== 960 || cam.y !== 540) return clear0(o);
      const keep = new Set([o.keep || []].flat(Infinity)); const D = o.dur === undefined ? .6 : o.dur;
      const bad = s.badgeMob && s.badgeMob.isOn && !keep.has(s.badgeMob) ? [s.badgeMob] : [];
      if (s.titleMob && !keep.has(s.titleMob)) s.titleMob = null; if (s.badgeMob && !keep.has(s.badgeMob)) s.badgeMob = null;
      const ms = s.roots.filter(m => m.isOn && !keep.has(m) && !bad.includes(m));
      if (bad.length) { furn++; try { run0([LP.fadeOut(bad, { dur: Math.min(D, .35) })], false); } finally { furn--; } }
      pend = ms; pendD = D; pendT = s.t; if (ms.length || bad.length) s.t += D; return s;
    };
    return s;
  };
  { const ch0 = LP.chapter; LP.chapter = (id, o, fn) => { if (typeof o === 'function') { fn = o; o = {}; } return ch0(id, o, s => fn(L4.smooth(s))); }; }
  /* register an activity with an Explorer link */
  L4.act = (s, o) => { if (o.explorer) L4.links[(o.title || '').toUpperCase()] = o.explorer; if (o.demo && !o.demoHeight) o.demoHeight = 420; return s.activity(o); };
  /* activity overlay fit (browser only, workaround): the engine overlay has 60 px top/bottom padding and no overflow
     handling, so with a 3-line prompt, two control rows and a check row the Continue / Reveal buttons fall under the
     player bar. Trim the padding and let the overlay scroll as a last resort. */
  if (typeof document !== 'undefined' && document.head) { const st = document.createElement('style'); st.textContent = '#lp-ov{padding:30px 90px 22px!important;overflow-y:auto} #lp-ov .q{margin:6px 0 12px!important} #lp-ov .ctl{margin:12px 0 4px!important} #lp-ov .fb{min-height:36px!important;margin-top:6px!important}'; document.head.append(st); }
})();
