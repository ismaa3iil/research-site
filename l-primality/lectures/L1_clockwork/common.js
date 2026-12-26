/* Lecture 1 helpers: the DIAL with its HAND, LOOP paths and arrow sets, the TAPE, the SHELF of gear icons,
   two-ring shuffles, and small utilities. Everything is defined on LP.L1 (no top-level names). */
(function () {
'use strict';
const { C, util: U, g } = LP; const TAU = Math.PI * 2, clamp = U.clamp, lerp = U.lerp;
const L1 = LP.L1 = {};
L1.T = ['#83C167', '#7FD1AE', '#B7C96A', '#5FA38A', '#CFE8B4', '#4E8F5B', '#A9D88E', '#3F7F75'];   // loop tints
L1.EMPTY = '#1e2b47';
L1.DL = [520, 500];                 // "dial left"
L1.FX = 1420;                       // centre of the formula column (1020..1820)
const seatXY = (n, R, r) => { const a = TAU * r / n; return [R * Math.sin(a), -R * Math.cos(a)]; };
L1.seatXY = seatXY;
L1.autoSR = (n, R) => Math.min(n <= 21 ? 16 : n <= 49 ? 9 : 6, Math.PI * R / n * .8);
const box = (w, h) => ({ l: -w / 2, t: -h / 2, r: w / 2, b: h / 2 });

/* ------------------------------------------------------------------ dial parts */
class DialRing extends LP.Mob {
  constructor(o) { super('dialring', { R: 300, ringA: 1, width: 3 }, o); }
  localBox(p) { return box(2 * p.R + 6, 2 * p.R + 6); }
  draw(ctx, p) { ctx.beginPath(); ctx.arc(0, 0, p.R, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(p._draw * 1.4)); ctx.strokeStyle = U.rgba(C.dim, .85 * p.ringA); ctx.lineWidth = p.width; ctx.stroke(); }
}
class DialSeats extends LP.Mob {
  constructor(o) { super('dialseats', { n: 7, R: 300, sr: 16, labels: true, lsize: 32, labA: 1, labR: 0, zero: true, num: '7', numSize: 72, numColor: C.n, numA: 1, sc: null, so: null, ss: null, glowSeat: -1, glowA: 0 }, o); }
  localBox(p) { const q = p.R + p.sr + (p.labels ? p.lsize * 1.7 : 4); return box(2 * q, 2 * q); }
  draw(ctx, p) {
    const n = p.n, d = p._draw, A = ctx.globalAlpha;
    for (let i = 0; i < n; i++) {
      const u = d >= 1 ? 1 : U.stag(clamp(d * 1.3 - .2), i, n, Math.max(2, n / 5)); if (u <= 0) continue;
      const [x, y] = seatXY(n, p.R, i); const a = (p.so ? p.so[i] : 1) * u; if (a <= .01) continue;
      const r = p.sr * (p.ss ? p.ss[i] : 1) * (u < 1 ? LP.ease.outBack(u) : 1); const f = p.sc ? p.sc[i] : L1.EMPTY;
      ctx.globalAlpha = A * a;
      if (i === p.glowSeat && p.glowA > 0) g.dot(ctx, x, y, r, U.rgba(f, .001), 1.6 * p.glowA);
      if (i === 0 && p.zero && f === L1.EMPTY) { ctx.beginPath(); ctx.arc(x, y, Math.max(2, r * .72), 0, TAU); ctx.strokeStyle = C.dim; ctx.lineWidth = Math.max(1.5, r * .18); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(x, y, Math.max(1, r), 0, TAU); ctx.fillStyle = f; ctx.fill(); if (r > 4) { ctx.strokeStyle = f === L1.EMPTY ? C.dim : f; ctx.lineWidth = 2; ctx.stroke(); } }
      if (p.labels && p.labA > 0) { const [lx, ly] = seatXY(n, p.R + p.sr + p.lsize * .78 + p.labR, i); g.text(ctx, String(i), lx, ly, { size: p.lsize, color: f === L1.EMPTY ? C.dim : U.mix(C.dim, C.text, .6), alpha: p.labA * clamp(u * 2 - 1) }); }
    }
    ctx.globalAlpha = A;
    if (p.num !== '' && p.numA > 0) g.text(ctx, String(p.num), 0, 2, { size: p.numSize, color: p.numColor, weight: 700, alpha: p.numA * clamp(d * 2 - .6) });
  }
}
/* a sequence of chords seq[0] -> seq[1] -> ...; k = number of chords drawn (fractional: the next one is growing) */
class LoopPath extends LP.Mob {
  constructor(dial, seq, o) { super('looppath', { k: 0, color: C.L, width: 4, fillA: 0, fillMax: .12, alpha: 1, head: 0, segc: null, bend: 0 }, o); this.dial = dial; this.seq = seq.slice(); if (!this.base.segc) this.base.segc = this.props.segc = new Array(Math.max(1, seq.length - 1)).fill(LP.color(this.base.color)); }
  localBox() { const R = this.dial.R; return box(2 * R, 2 * R); }
  draw(ctx, p) {
    const A0 = ctx.globalAlpha; if (p.alpha <= .003) return; const D = this.dial, n = D.n, R = D.R, sr = D.sr, s = this.seq, A = A0 * p.alpha; const head = p.head || clamp(sr * 1.1 + 6, 8, 20);
    if (p.fillA > 0) { const pts = []; const seen = new Set(); for (const r of s) { if (seen.has(r)) continue; seen.add(r); pts.push(seatXY(n, R, r)); } if (pts.length > 2) { ctx.globalAlpha = A * p.fillA; g.poly(ctx, pts, 1, true); ctx.fillStyle = U.rgba(p.color, p.fillMax); ctx.fill(); } }
    for (let j = 0; j < s.length - 1; j++) {
      const u = clamp(p.k - j); if (u <= 0) break; const col = (p.segc && p.segc[j]) || p.color; ctx.globalAlpha = A;
      if (s[j] === s[j + 1]) { const [cx, cy] = seatXY(n, R + sr * 2.3, s[j]); const rr = sr * 1.25; const a0 = Math.atan2(cy, cx) + Math.PI + .5; ctx.beginPath(); ctx.arc(cx, cy, rr, a0, a0 + (TAU - 1) * u); ctx.strokeStyle = col; ctx.lineWidth = p.width; ctx.stroke(); if (u > .6) { const ae = a0 + (TAU - 1) * u; g.head(ctx, cx + rr * Math.cos(ae), cy + rr * Math.sin(ae), ae + Math.PI / 2, head * .8, col); } continue; }
      const [x0, y0] = seatXY(n, R, s[j]), [x1, y1] = seatXY(n, R, s[j + 1]); const L = Math.hypot(x1 - x0, y1 - y0) || 1; const gp = sr + 3;
      const ax = x0 + (x1 - x0) / L * gp, ay = y0 + (y1 - y0) / L * gp, bx = x1 - (x1 - x0) / L * gp, by = y1 - (y1 - y0) / L * gp;
      const e = LP.ease.inOut(u);
      if (p.bend) { const mx = (ax + bx) / 2 * (1 - p.bend), my = (ay + by) / 2 * (1 - p.bend); g.curve(ctx, [ax, ay], [mx, my], [bx, by], e, { color: col, width: p.width, head: L > 3 * head ? head : 0 }); }
      else if (L - 2 * gp > head * 1.2) g.arrow(ctx, ax, ay, lerp(ax, bx, e), lerp(ay, by, e), { color: col, width: p.width, head: Math.min(head, (L - 2 * gp) * .5) }); else g.line(ctx, ax, ay, lerp(ax, bx, e), lerp(ay, by, e), { color: col, width: p.width });
    }
    ctx.globalAlpha = A0;
  }
}
/* a set of independent arrows r -> f(r); create() draws them in a cascade */
class ArrowSet extends LP.Mob {
  constructor(dial, pairs, o) { super('arrowset', { color: C.L, width: 2.5, alpha: .6, head: 0, hot: null, hotColor: C.bad, hotA: 0 }, o); this.dial = dial; this.pairs = pairs; }
  localBox() { const R = this.dial.R; return box(2 * R, 2 * R); }
  drawTime() { return 1.6; }
  draw(ctx, p) {
    const D = this.dial, n = D.n, R = D.R, sr = D.sr, A = ctx.globalAlpha, head = p.head || clamp(sr * .9 + 6, 8, 16), m = this.pairs.length;
    this.pairs.forEach(([a, b], i) => {
      const u = p._draw >= 1 ? 1 : U.stag(p._draw, i, m, Math.max(2, m / 5)); if (u <= 0) return; const hot = p.hot && p.hot.includes(b) && p.hotA > 0; const col = hot ? U.mix(p.color, p.hotColor, p.hotA) : p.color; ctx.globalAlpha = A * (hot ? Math.max(p.alpha, p.hotA) : p.alpha);
      if (a === b) { const [cx, cy] = seatXY(n, R + sr * 2.3, a); const rr = sr * 1.2; const a0 = Math.atan2(cy, cx) + Math.PI + .5; ctx.beginPath(); ctx.arc(cx, cy, rr, a0, a0 + (TAU - 1) * u); ctx.strokeStyle = col; ctx.lineWidth = p.width; ctx.stroke(); const ae = a0 + (TAU - 1) * u; g.head(ctx, cx + rr * Math.cos(ae), cy + rr * Math.sin(ae), ae + Math.PI / 2, head * .8, col); return; }
      const [x0, y0] = seatXY(n, R, a), [x1, y1] = seatXY(n, R, b); const L = Math.hypot(x1 - x0, y1 - y0) || 1, gp = sr + 3;
      const ax = x0 + (x1 - x0) / L * gp, ay = y0 + (y1 - y0) / L * gp, bx = x1 - (x1 - x0) / L * gp, by = y1 - (y1 - y0) / L * gp;
      g.arrow(ctx, ax, ay, lerp(ax, bx, u), lerp(ay, by, u), { color: col, width: p.width, head });
    });
    ctx.globalAlpha = A;
  }
}
class Hand extends LP.Mob {
  constructor(dial, o) { super('hand', { pos: 1, vis: 0, color: C.base, glowA: 1 }, o); this.dial = dial; }
  localBox() { return null; }
  draw(ctx, p) {
    if (p.vis <= .01) return; const D = this.dial, n = D.n, R = D.R, sr = D.sr; const a = TAU * p.pos / n; const sn = Math.sin(a), cs = -Math.cos(a);
    const r0 = Math.min(62, R * .3), r1 = R - sr - 7; const A = ctx.globalAlpha; ctx.globalAlpha = A * p.vis;
    const [tx, ty] = [r1 * sn, r1 * cs]; const px = -cs, py = sn; const w0 = Math.max(4, Math.min(11, R * .035)), w1 = 2;
    if (p.glowA > 0) { const [gx, gy] = seatXY(n, R, p.pos); const G2 = ctx.createRadialGradient(gx, gy, sr * .3, gx, gy, sr * 3.2 + 10); G2.addColorStop(0, U.rgba(p.color, .55 * p.glowA)); G2.addColorStop(1, U.rgba(p.color, 0)); ctx.fillStyle = G2; ctx.beginPath(); ctx.arc(gx, gy, sr * 3.2 + 10, 0, TAU); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(r0 * sn + px * w0, r0 * cs + py * w0); ctx.lineTo(tx + px * w1, ty + py * w1); ctx.lineTo(tx - px * w1, ty - py * w1); ctx.lineTo(r0 * sn - px * w0, r0 * cs - py * w0); ctx.closePath(); ctx.fillStyle = p.color; ctx.fill();
    ctx.beginPath(); ctx.arc(r0 * sn, r0 * cs, w0, 0, TAU); ctx.fill();
    ctx.globalAlpha = A;
  }
}
class Dial extends LP.Group {
  constructor(o = {}) {
    super([], Object.assign({ x: L1.DL[0], y: L1.DL[1] }, o), 'dial', { n: 7, R: 300 });
    const n = this.n = o.n || 7, R = this.R = o.R || 300; const sr = this.sr = o.sr || L1.autoSR(n, R);
    this.ring = new DialRing({ x: 0, y: 0, R, z: 0 });
    this.seats = new DialSeats({ x: 0, y: 0, z: 2, n, R, sr, labels: o.labels === undefined ? n <= 21 : o.labels, lsize: o.lsize || (R < 200 ? 28 : 32), num: o.num === undefined ? String(n) : o.num, numSize: o.numSize || clamp(R * .3, 40, 72), numColor: o.numColor || C.n, sc: new Array(n).fill(L1.EMPTY), so: new Array(n).fill(1), ss: new Array(n).fill(1) });
    this.hand = new Hand(this, { x: 0, y: 0, z: 4, color: o.handColor || C.base });
    this.add(this.ring, this.seats, this.hand); this.paths = [];
  }
  lpt(r, R) { return seatXY(this.n, R === undefined ? this.R : R, r); }
  pt(r, R) { const [x, y] = this.lpt(r, R); return LP.toStage(this, x, y); }
  path(seq, o = {}) { const m = new LoopPath(this, seq, Object.assign({ x: 0, y: 0, z: 1 }, o)); this.add(m); this.paths.push(m); return m; }
  arrows(pairs, o = {}) { const m = new ArrowSet(this, pairs, Object.assign({ x: 0, y: 0, z: 1 }, o)); this.add(m); return m; }
  /* all arrows r -> b r mod n (r = 0..n-1, or o.only) */
  allArrows(b, o = {}) { const rs = o.only || U.range(this.n); return this.arrows(rs.map(r => [r, U.mod(b * r, this.n)]), o); }
  seatProp(key, rs, v, o = {}) { const S = this.seats, lag = o.lag === undefined ? .04 : o.lag, dur = o.dur === undefined ? .35 : o.dur; const val = key === 'sc' ? LP.color(v) : v; rs = [].concat(rs);
    return LP.stagger(lag, rs.map(r => LP.anim(dur, (t0, D) => { LP.ensureOn(S, t0); const a = S.props[key].slice(); a[U.mod(r, this.n)] = typeof val === 'function' ? val(r) : val; LP.tween(S, key, t0, D, a, { ease: o.ease }); }, [S]))); }
  light(rs, color, o) { return this.seatProp('sc', rs, color || C.L, o); }
  clearSeats(o = {}) { const S = this.seats; return LP.anim(o.dur || .4, (t0, D) => LP.tween(S, 'sc', t0, D, new Array(this.n).fill(L1.EMPTY)), [S]); }
  /* show the hand at seat r */
  showHand(r, o = {}) { const h = this.hand; return LP.anim(o.dur || .5, (t0, D) => { LP.ensureOn(h, t0); LP.stepProp(h, 'pos', t0, r); LP.tween(h, 'vis', t0, D, 1); }, [h]); }
  hideHand(o = {}) { const h = this.hand; return LP.anim(o.dur || .4, (t0, D) => LP.tween(h, 'vis', t0, D, 0), [h]); }
  /* move the hand to seat r: clockwise (o.cw), or the short way */
  handTo(r, o = {}) { const h = this.hand, n = this.n; return LP.anim(o.dur || .6, (t0, D) => { LP.ensureOn(h, t0); const cur = h.props.pos; let d = U.mod(r - cur, n); if (!o.cw && d > n / 2) d -= n; if (o.turns) d += o.turns * n; if (Math.abs(d) > 1e-9) LP.tween(h, 'pos', t0, D, cur + d, { ease: o.ease || 'inOut' }); }, [h]); }
  /* one tick along chord j of path (hand sweeps clockwise to the next seat, chord grows) */
  tick(path, j, o = {}) {
    const h = this.hand, n = this.n, b = path.seq[j + 1]; const dur = o.dur || .6;
    return LP.anim(dur, (t0, D) => {
      LP.ensureOn(h, t0); LP.ensureOn(path, t0); const cur = h.props.pos; const d = U.mod(b - Math.round(cur), n); const ease = o.ease || 'inOut';
      if (d) LP.tween(h, 'pos', t0, D, Math.round(cur) + d, { ease }); else if (o.spinSelf) LP.tween(h, 'pos', t0, D, Math.round(cur), { ease });
      if (o.draw !== false) LP.tween(path, 'k', t0, D, j + 1, { from: j, ease });
      if (o.light) { const S = this.seats; const a = S.props.sc.slice(); a[b] = LP.color(o.light); LP.tween(S, 'sc', t0 + D * .7, D * .3, a); }
      if (o.tape) { const T = o.tape, i = o.ti + j; LP.ensureOn(T, t0); const [fx, fy] = this.pt(path.seq[j]); LP.stepProp(T, 'fx', t0, fx); LP.stepProp(T, 'fy', t0, fy); LP.tween(T, 'k', t0, D, i + 1, { from: i, ease: 'linear' }); }
    }, [h, path]);
  }
  /* run the hand along seq: returns {path, anim}. o: per, color, light (seat colour or false), tape, ti, close (fill+pulse), path (reuse), draw */
  run(seq, o = {}) {
    const path = o.path || this.path(seq, { color: o.color || C.L, width: o.width || 4, alpha: o.alpha === undefined ? 1 : o.alpha });
    const per = o.per || .6; const light = o.light === undefined ? (o.color || C.L) : o.light; const as = [];
    for (let j = 0; j < seq.length - 1; j++) as.push(this.tick(path, j, { dur: per, light, tape: o.tape, ti: o.ti || 0, draw: o.draw, ease: o.ease }));
    const closed = seq.length > 2 && seq[0] === seq[seq.length - 1];
    if (closed && o.close !== false && o.draw !== false) as.push(LP.anim(.6, (t0, D) => { LP.tween(path, 'fillA', t0, D, 1); LP.tween(path, 'width', t0, D / 2, (o.width || 4) * 1.8); LP.tween(path, 'width', t0 + D / 2, D / 2, o.width || 4); }, [path]));
    return { path, anim: LP.seq(as) };
  }
  /* draw a whole loop at once, without the hand */
  drawLoop(seq, o = {}) { const path = this.path(seq, { color: o.color || C.L, width: o.width || 3.5, alpha: o.alpha === undefined ? 1 : o.alpha }); const D = o.dur || 1; return { path, anim: LP.anim(D, (t0, DD) => { LP.ensureOn(path, t0); LP.tween(path, 'k', t0, DD, seq.length - 1, { from: 0, ease: 'linear' }); if (o.fill !== false && seq[0] === seq[seq.length - 1] && seq.length > 2) LP.tween(path, 'fillA', t0 + DD * .8, DD * .4, 1); }, [path]) }; }
  /* pulse the glow of seat r */
  pulseSeat(r, o = {}) { const S = this.seats; return LP.anim(o.dur || .7, (t0, D) => { LP.ensureOn(S, t0); LP.stepProp(S, 'glowSeat', t0, r); LP.tween(S, 'glowA', t0, D / 2, 1); LP.tween(S, 'glowA', t0 + D / 2, D / 2, 0); }, [S]); }
}
L1.Dial = Dial;
L1.dial = (o = {}) => new Dial(o);
L1.orbit = (b, n, s = 1) => U.orbit(b, n, s, true);
/* every loop of x -> b x on the seats coprime to n (or all non-zero seats with all: true), each closed */
L1.loops = (b, n, o = {}) => { const seen = new Set(), out = []; for (let s = 1; s < n; s++) { if (seen.has(s)) continue; if (!o.all && U.gcd(s, n) !== 1) continue; const orb = U.orbit(b, n, s, true); if (orb[orb.length - 1] !== s) continue; orb.forEach(r => seen.add(r)); out.push(orb); } return out; };

/* ------------------------------------------------------------------ the TAPE: digits printed one by one */
class Tape extends LP.Mob {
  constructor(o) { super('tape', { str: '', k: 0, x: 200, y: 905, cell: 60, ch: 72, size: 46, fx: null, fy: null, dc: null, braces: [], bk: 0, cells: true, color: C.text, braceColor: C.L, bsize: 32, gap: 6 }, o); }
  localBox(p) { const N = Math.max(1, p.str.length); return { l: -4, t: -p.ch / 2 - 4, r: N * p.cell + 4, b: p.ch / 2 + (p.braces && p.braces.length ? 26 + p.bsize * 1.3 : 4) }; }
  draw(ctx, p) {
    const A = ctx.globalAlpha, N = p.str.length;
    for (let i = 0; i < N; i++) {
      const u = clamp(p.k - i); if (u <= 0) break; const cx = i * p.cell + p.cell / 2; let x = cx, y = 0; const e = LP.ease.inOut(u);
      if (u < 1) { if (p.fx !== null) { x = lerp(p.fx - p.x, cx, e); y = lerp(p.fy - p.y, 0, e); } else y = -(1 - e) * 30; }
      const col = (p.dc && p.dc[i]) || p.color; ctx.globalAlpha = A * clamp(u * 3);
      if (p.cells) { ctx.globalAlpha = A * clamp(u * 1.5 - .3); g.panel(ctx, cx - (p.cell - p.gap) / 2, -p.ch / 2, p.cell - p.gap, p.ch, { r: 8, fill: U.rgba(C.panel2, .9), stroke: U.rgba(col, .35), width: 1.5 }); ctx.globalAlpha = A * clamp(u * 3); }
      g.text(ctx, p.str[i], x, y, { size: p.size, color: col, weight: 600, font: 'mono' });
    }
    ctx.globalAlpha = A;
    (p.braces || []).forEach(([a, b, lab], j) => { const u = clamp(p.bk - j); if (u <= 0) return; const x0 = a * p.cell + 6, x1 = (b + 1) * p.cell - 6, y = p.ch / 2 + 12; ctx.globalAlpha = A * u; const xm = (x0 + x1) / 2, xe = lerp(xm, x1, LP.ease.out(u)), xs = lerp(xm, x0, LP.ease.out(u)); ctx.strokeStyle = p.braceColor; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xs, y); ctx.quadraticCurveTo(xs, y + 10, xs + 10, y + 10); ctx.lineTo(xm - 10, y + 10); ctx.quadraticCurveTo(xm, y + 10, xm, y + 20); ctx.quadraticCurveTo(xm, y + 10, xm + 10, y + 10); ctx.lineTo(xe - 10, y + 10); ctx.quadraticCurveTo(xe, y + 10, xe, y); ctx.stroke(); if (lab) g.text(ctx, lab, xm, y + 22 + p.bsize * .62, { size: p.bsize, color: p.braceColor, alpha: clamp(u * 2 - 1) }); });
    ctx.globalAlpha = A;
  }
  /* stage centre of cell i */
  cellPt(i) { const p = this.props; return LP.toStage(this, i * p.cell + p.cell / 2, 0); }
}
L1.Tape = Tape;
L1.tape = (o = {}) => new Tape(o);
/* animation: fade the tape, change its contents, show it again (empty) */
L1.retape = (T, str, o = {}) => LP.anim(o.dur || .5, (t0, D) => { LP.ensureOn(T, t0); LP.tween(T, 'opacity', t0, D * .6, 0); LP.stepProp(T, 'str', t0 + D * .6, str); LP.stepProp(T, 'k', t0 + D * .6, o.k || 0); LP.stepProp(T, 'bk', t0 + D * .6, 0); LP.stepProp(T, 'braces', t0 + D * .6, o.braces || []); LP.stepProp(T, 'dc', t0 + D * .6, o.dc || null); LP.stepProp(T, 'opacity', t0 + D, 1); }, [T]);
/* animation: print digits i0..i1 of the tape (dropping from above, or from fx,fy) */
L1.print = (T, i1, o = {}) => LP.anim(o.dur || .5 * (i1 - T.props.k), (t0, D) => { LP.ensureOn(T, t0); if (o.from) { LP.stepProp(T, 'fx', t0, o.from[0]); LP.stepProp(T, 'fy', t0, o.from[1]); } else { LP.stepProp(T, 'fx', t0, null); } LP.tween(T, 'k', t0, D, i1, { ease: 'linear' }); }, [T]);

/* ------------------------------------------------------------------ gear icons and the SHELF */
L1.KINDS = ['loop', 'seat', 'twin', 'tower', 'six', 'mirror'];
L1.drawIcon = (ctx, kind, s) => {
  const r = s * .38; ctx.lineWidth = Math.max(1.5, s * .045);
  const ring = (cx, cy, rr, c) => { ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.strokeStyle = c; ctx.stroke(); };
  if (kind === 'loop') { ring(0, 0, r, U.rgba(C.dim, .9)); const pts = [1, 3, 2, 6, 4, 5].map(q => seatXY(7, r, q)); ctx.lineWidth = Math.max(2, s * .06); g.poly(ctx, pts, 1, true); ctx.strokeStyle = C.L; ctx.stroke(); ctx.fillStyle = U.rgba(C.L, .2); ctx.fill(); }
  else if (kind === 'seat') { ring(0, 0, r, U.rgba(C.dim, .9)); for (let i = 0; i < 8; i++) { const [x, y] = seatXY(8, r, i); g.dot(ctx, x, y, s * .07, i % 2 ? C.phi : U.rgba(C.bad, .5)); } g.dot(ctx, 0, 0, s * .1, C.phi); }
  else if (kind === 'twin') { ring(-r * .5, 0, r * .62, C.lam); ring(r * .62, 0, r * .48, C.lam); g.dot(ctx, -r * .5, -r * .62, s * .06, C.base); g.dot(ctx, r * .62, -r * .48, s * .06, C.base); }
  else if (kind === 'tower') { for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(0, r * .9 - i * r * .55, r, r * .28, 0, 0, TAU); ctx.strokeStyle = i ? U.rgba(C.L, .5 + i * .15) : C.dim; ctx.stroke(); } ctx.beginPath(); ctx.moveTo(r * .35, r * .95); ctx.lineTo(r * .35, -r * .75); ctx.strokeStyle = C.base; ctx.stroke(); }
  else if (kind === 'six') { ring(0, 0, r, U.rgba(C.dim, .9)); const cl = [C.text, C.L, C.n, C.base, C.n, C.L]; for (let k = 0; k < 6; k++) { const a = TAU * k / 6; g.dot(ctx, r * Math.cos(a), -r * Math.sin(a), s * .075, cl[k]); } }
  else if (kind === 'mirror') { ring(0, 0, r, U.rgba(C.dim, .9)); ctx.setLineDash([s * .06, s * .05]); ctx.beginPath(); ctx.moveTo(0, -r * 1.15); ctx.lineTo(0, r * 1.15); ctx.strokeStyle = C.text; ctx.stroke(); ctx.setLineDash([]); for (const q of [1, 2, 3]) { const [x, y] = seatXY(7, r, q); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(-x, y); ctx.strokeStyle = C.L; ctx.stroke(); } }
  else if (kind === 'pin') { ctx.beginPath(); ctx.moveTo(0, -r * .2); ctx.lineTo(r * .2, r * 1.05); ctx.strokeStyle = C.bad; ctx.lineWidth = Math.max(2, s * .06); ctx.stroke(); g.dot(ctx, 0, -r * .45, r * .48, C.bad); }
};
class Icon extends LP.Mob {
  constructor(kind, o) { super('icon', { kind, size: 120 }, o); }
  localBox(p) { return box(p.size, p.size); }
  draw(ctx, p) { const A = ctx.globalAlpha; ctx.globalAlpha = A * clamp(p._draw * 1.5); L1.drawIcon(ctx, p.kind, p.size); ctx.globalAlpha = A; }
}
L1.icon = (kind, o = {}) => new Icon(kind, o);
class Shelf extends LP.Mob {
  constructor(o) { super('shelf', { x: 96, y: 66, slot: 62, fill: 0, out: 0, outA: 1, pinA: 0, fixed: true, z: 40 }, o); }
  localBox(p) { return { l: -28, t: -28, r: 6 * p.slot + (p.pinA > 0 ? p.slot : 0), b: 28 }; }
  slotPt(i) { const p = this.props; return [p.x + i * p.slot, p.y]; }
  draw(ctx, p) {
    const A = ctx.globalAlpha, d = clamp(p._draw * 1.4);
    for (let i = 0; i < 6; i++) { const x = i * p.slot; const u = U.stag(d, i, 6, 2); ctx.globalAlpha = A * u * p.outA; g.panel(ctx, x - 26, -26, 52, 52, { r: 10, fill: U.rgba(C.panel, .7), stroke: U.rgba(C.faint, 1), width: 2 }); const f = clamp(p.fill - i) * (1 - clamp(p.out - i)); if (f > 0) { ctx.save(); ctx.globalAlpha = A * f * u; ctx.translate(x, 0); L1.drawIcon(ctx, L1.KINDS[i], 50); ctx.restore(); } }
    if (p.pinA > 0) { ctx.save(); ctx.globalAlpha = A * p.pinA; ctx.translate(6 * p.slot + 6, 0); L1.drawIcon(ctx, 'pin', 46); ctx.restore(); }
    ctx.globalAlpha = A;
  }
}
L1.shelf = (fill = 0, o = {}) => new Shelf(Object.assign({ fill }, o));
/* animation: an icon grows at `from`, flies to its shelf slot, and the shelf takes it */
L1.toShelf = (shelf, i, from, o = {}) => { const ic = L1.icon(L1.KINDS[i], { x: from[0], y: from[1], size: o.size || 150, fixed: true, z: 45 }); const [sx, sy] = shelf.slotPt(i);
  return LP.seq(LP.growIn(ic, { dur: .5 }), LP.pause(o.hold || .3), LP.to(ic, { x: sx, y: sy, size: 50 }, { dur: 1.1, ease: 'inOut' }), LP.par(LP.hide(ic), LP.to(shelf, { fill: i + 1 }, { dur: .25 }))); };

/* ------------------------------------------------------------------ two rings: x on the inner ring -> m x on the outer ring */
class TwoRings extends LP.Mob {
  constructor(o) { super('tworings', { n: 7, seats: null, m: 3, Rin: 190, Rout: 320, k: 0, dr: 24, size: 30, inA: 1, outA: 1, thrColor: C.base, litColor: C.n, w: 0, h: 0 }, o); if (!this.base.seats) this.base.seats = this.props.seats = U.range(1, this.base.n); }
  localBox(p) { const q = p.Rout + p.dr + 4; return box(2 * q, 2 * q); }
  draw(ctx, p) {
    const A = ctx.globalAlpha, S = p.seats, n = p.n, d = clamp(p._draw * 1.3); const ct = seatXY;
    ctx.globalAlpha = A * d * .6; ctx.lineWidth = 2; ctx.strokeStyle = C.faint; ctx.beginPath(); ctx.arc(0, 0, p.Rin, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, p.Rout, 0, TAU); ctx.stroke();
    S.forEach((x, i) => { const u = clamp(p.k - i); if (u <= 0) return; const [x0, y0] = ct(n, p.Rin, x), y = U.mod(p.m * x, n), [x1, y1] = ct(n, p.Rout, y); const mid = [(x0 + x1) / 2 * 1.08, (y0 + y1) / 2 * 1.08]; ctx.globalAlpha = A * .9; g.curve(ctx, [x0 * (1 + p.dr / p.Rin), y0 * (1 + p.dr / p.Rin)], mid, [x1 * (1 - p.dr / p.Rout), y1 * (1 - p.dr / p.Rout)], LP.ease.inOut(u), { color: p.thrColor, width: 3, head: 14 }); });
    const lit = new Set(); S.forEach((x, i) => { if (p.k - i >= 1) lit.add(U.mod(p.m * x, n)); });
    const seat = (R, x, on, al) => { const [sx, sy] = ct(n, R, x); ctx.globalAlpha = A * d * al; ctx.beginPath(); ctx.arc(sx, sy, p.dr, 0, TAU); ctx.fillStyle = on ? U.rgba(p.litColor, .95) : L1.EMPTY; ctx.fill(); ctx.strokeStyle = on ? p.litColor : C.dim; ctx.lineWidth = 2; ctx.stroke(); g.text(ctx, String(x), sx, sy + 1, { size: p.size, weight: 600, color: on ? C.bg0 : C.text }); };
    S.forEach(x => seat(p.Rin, x, false, p.inA)); S.forEach(x => seat(p.Rout, x, lit.has(x), p.outA));
    ctx.globalAlpha = A;
  }
}
L1.twoRings = (o = {}) => new TwoRings(o);

/* ------------------------------------------------------------------ strings of p beads in two colours, sorted into rotation bundles */
L1.bundles = p => { const N = 1 << p, rot = (s, m) => ((s << m) | (s >>> (p - m))) & (N - 1); const canon = s => { let c = s; for (let m = 1; m < p; m++) c = Math.min(c, rot(s, m)); return c; };
  const B = new Map(); for (let s = 1; s < N - 1; s++) { const c = canon(s); if (!B.has(c)) { const mem = [c]; for (let m = 1; m < p; m++) { const r = rot(c, m); if (r === c) break; mem.push(r); } B.set(c, mem); } }
  return [...B.keys()].sort((a, b) => a - b).map(c => B.get(c)); };
class Strings extends LP.Mob {
  constructor(o) {
    super('strings', { p: 5, u: 0, plainU: 0, spin: 0, hb: -1, neckA: 1, bead: 10, sp: 24, nr: 40, flashA: 0, flashB: -1, gx: 260, gy: 290, gw: 1400, gh: 400, bx: 330, by: 250, bw: 1460, bh: 560, cols: 0, rad: 120, plainX: 150, w: 1920, h: 1080, x: 960, y: 540 }, o);
    const p = this.props.p, N = 1 << p; this.bund = L1.bundles(p); this.where = new Map();
    this.bund.forEach((mem, b) => mem.forEach((s, m) => this.where.set(s, [b, m])));
  }
  localBox(p) { return { l: -960, t: -540, r: 960, b: 540 }; }
  bits(s) { const p = this.props.p; return U.range(p).map(i => (s >> (p - 1 - i)) & 1); }
  gridPos(s, q) { const N = 1 << q.p, cols = 1 << Math.ceil(q.p / 2), rows = N / cols; return [q.gx + (s % cols + .5) * q.gw / cols, q.gy + (Math.floor(s / cols) + .5) * q.gh / rows]; }
  centre(b, q) { const nb = this.bund.length, cols = q.cols || Math.ceil(Math.sqrt(nb * q.bw / q.bh)), rows = Math.ceil(nb / cols); return [q.bx + (b % cols + .5) * q.bw / cols, q.by + (Math.floor(b / cols) + .5) * q.bh / rows]; }
  draw(ctx, q) {
    ctx.save(); ctx.translate(-q.x, -q.y); const A = ctx.globalAlpha, N = 1 << q.p, d = q._draw, e = LP.ease.smooth(clamp(q.u)), ep = LP.ease.smooth(clamp(q.plainU));
    const drawStr = (s, x, y, glow, al) => { const bs = this.bits(s), w = (q.p - 1) * q.sp; ctx.globalAlpha = A * al; if (glow > 0) { g.panel(ctx, x - w / 2 - q.bead - 6, y - q.bead - 6, w + 2 * q.bead + 12, 2 * q.bead + 12, { r: q.bead + 6, fill: U.rgba(C.L, .25 * glow), stroke: U.rgba(C.L, .9 * glow), width: 2 }); } g.line(ctx, x - w / 2, y, x + w / 2, y, { color: U.rgba(C.dim, .6), width: 2 }); bs.forEach((bt, i) => g.dot(ctx, x - w / 2 + i * q.sp, y, q.bead, bt ? C.n : C.base)); };
    for (let s = 0; s < N; s++) {
      const al = d >= 1 ? 1 : U.stag(d, s, N, Math.max(3, N / 6)); if (al <= 0) continue; const [gx, gy] = this.gridPos(s, q);
      if (s === 0 || s === N - 1) { const tx = q.plainX, ty = q.by + q.bh * (s ? .7 : .3); drawStr(s, lerp(gx, tx, ep), lerp(gy, ty, ep), 0, al); continue; }
      const [b, m] = this.where.get(s), sz = this.bund[b].length; const [cx, cy] = this.centre(b, q); const a = TAU * m / sz - Math.PI / 2; const tx = cx + q.rad * Math.cos(a), ty = cy + q.rad * Math.sin(a);
      let glow = 0; if (b === q.hb) { const dd = Math.abs(U.mod(q.spin - m + sz / 2, sz) - sz / 2); glow = clamp(1 - dd * 2.5); }
      const fl = b === q.flashB ? q.flashA : 0; ctx.save(); drawStr(s, lerp(gx, tx, e), lerp(gy, ty, e), Math.max(glow, fl * .9), al); ctx.restore();
      if (fl > 0) { ctx.globalAlpha = A * fl; const w = (q.p - 1) * q.sp; g.panel(ctx, lerp(gx, tx, e) - w / 2 - q.bead - 6, lerp(gy, ty, e) - q.bead - 6, w + 2 * q.bead + 12, 2 * q.bead + 12, { r: q.bead + 6, fill: null, stroke: C.bad, width: 3 }); }
    }
    if (e > .5 && q.neckA > 0) this.bund.forEach((mem, b) => { const [cx, cy] = this.centre(b, q); const bs = this.bits(mem[0]); const rotA = b === q.hb ? -q.spin * TAU / q.p : 0; ctx.globalAlpha = A * clamp(e * 2 - 1) * q.neckA; ctx.beginPath(); ctx.arc(cx, cy, q.nr, 0, TAU); ctx.strokeStyle = U.rgba(C.dim, .7); ctx.lineWidth = 2; ctx.stroke(); bs.forEach((bt, i) => { const a = TAU * i / q.p - Math.PI / 2 + rotA; g.dot(ctx, cx + q.nr * Math.cos(a), cy + q.nr * Math.sin(a), q.bead * .9, bt ? C.n : C.base); }); });
    ctx.globalAlpha = A; ctx.restore();
  }
}
L1.strings = (o = {}) => new Strings(o);

/* ------------------------------------------------------------------ the TOWER: residues modulo p^2 as (seat mod p, floor) */
class Tower extends LP.Mob {
  constructor(o) { super('tower', { p: 7, F: 7, cx: 520, gy: 860, dy: 95, rx: 280, ry: 70, t: 1, ext: 1, flatR: 280, flatY: 500, labs: 0, labSeat: 1, path: [], pk: 0, handA: 0, pathA: .55, strobe: -1, ret: 0, seatLab: true, w: 760, h: 900, x: 520, y: 540, ringA: 1, hot: -1, hotA: 0 }, o); }
  localBox(p) { return box(p.w, p.h); }
  P(q, r, f) { const a = TAU * r / q.p, rx = lerp(q.flatR, q.rx, q.t), ry = lerp(q.flatR, q.ry, q.t); const y0 = f === 0 ? lerp(q.flatY, q.gy, q.t) : q.gy - f * q.dy * q.ext; return [q.cx + rx * Math.sin(a) - q.x, y0 - ry * Math.cos(a) - q.y]; }
  draw(ctx, q) {
    const A = ctx.globalAlpha, d = clamp(q._draw * 1.4), rx = lerp(q.flatR, q.rx, q.t), ry = lerp(q.flatR, q.ry, q.t), sr = q.p <= 13 ? 9 : 4;
    for (let f = 0; f < q.F; f++) { const al = f === 0 ? 1 : q.ext; if (al <= .01) continue; const [cx, cy] = this.P(q, 0, f); const yc = cy + ry; ctx.globalAlpha = A * d * al * q.ringA * (f === 0 ? .85 : .45); ctx.beginPath(); ctx.ellipse(q.cx - q.x, yc, rx, ry, 0, 0, TAU); ctx.strokeStyle = f === q.hot ? U.mix(C.dim, C.L, q.hotA) : C.dim; ctx.lineWidth = f === 0 ? 3 : 2; ctx.stroke();
      if (q.p <= 13) for (let r = 0; r < q.p; r++) { const [x, y] = this.P(q, r, f); g.dot(ctx, x, y, f === 0 ? sr : sr * .6, f === 0 ? L1.EMPTY : U.rgba(C.dim, .8)); if (f === 0) { ctx.strokeStyle = C.dim; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, sr, 0, TAU); ctx.stroke(); if (q.seatLab && q.t < .5) g.text(ctx, String(r), x + (x - q.cx + q.x) * .12, y + (y - cy - ry) * .12, { size: 28, color: C.dim, alpha: 1 - q.t * 2 }); } } }
    if (q.labs > 0) for (let f = 0; f < q.F; f++) { const [x, y] = this.P(q, q.labSeat, f); ctx.globalAlpha = A * q.labs * (f ? q.ext : 1); g.text(ctx, String(q.labSeat + q.p * f), x + 40, y - 4, { size: 30, color: C.n, anchor: 'l', weight: 600 }); }
    const pts = q.path.map(([r, f]) => this.P(q, r, f)); const k = Math.min(q.pk, pts.length - 1);
    if (pts.length && k > 0) { ctx.globalAlpha = A * q.pathA; ctx.strokeStyle = C.base; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i <= Math.floor(k); i++) ctx.lineTo(pts[i][0], pts[i][1]); const i0 = Math.floor(k), u = k - i0; if (u > 0 && i0 + 1 < pts.length) ctx.lineTo(lerp(pts[i0][0], pts[i0 + 1][0], u), lerp(pts[i0][1], pts[i0 + 1][1], u)); ctx.stroke(); ctx.globalAlpha = A; g.dot(ctx, pts[0][0], pts[0][1], 9, C.L, .8); }
    if (q.strobe >= 0) { const top = Math.min(q.F - 1, Math.floor(q.strobe)); for (let f = 0; f <= top; f++) { const [x, y] = this.P(q, q.labSeat, f); ctx.globalAlpha = A; g.dot(ctx, x, y, 11, C.L, f === top ? 1.4 : .3); }
      if (q.ret > 0) { const [x0, y0] = this.P(q, q.labSeat, q.F - 1), [x1, y1] = this.P(q, q.labSeat, 0); ctx.globalAlpha = A; ctx.setLineDash([10, 8]); g.curve(ctx, [x0 + 20, y0], [x0 + 200, (y0 + y1) / 2], [x1 + 20, y1], q.ret, { color: C.L, width: 3, head: 16 }); ctx.setLineDash([]); } }
    if (q.handA > 0 && pts.length) { const i0 = Math.min(Math.floor(k), pts.length - 1), u = k - i0; const p0 = pts[i0], p1 = pts[Math.min(i0 + 1, pts.length - 1)]; const x = lerp(p0[0], p1[0], u), y = lerp(p0[1], p1[1], u); ctx.globalAlpha = A * q.handA; g.dot(ctx, x, y, 13, C.base, 1.6); }
    ctx.globalAlpha = A;
  }
}
L1.tower = (o = {}) => new Tower(o);
/* path of the hand on the tower for powers of b modulo p^2: list of [seat, floor] for ticks 0..n */
L1.towerPath = (b, p, n) => { const m = p * p; let x = 1; const out = [[1, 0]]; for (let i = 0; i < n; i++) { x = x * b % m; out.push([x % p, Math.floor(x / p)]); } return out; };

/* ------------------------------------------------------------------ small helpers */
/* a number token in a pill */
L1.token = (v, o = {}) => LP.text(String(v), Object.assign({ size: 44, weight: 700, bg: U.rgba(C.panel2, .95), bgStroke: o.stroke || C.L, bgR: 28, pad: 16, color: o.color || C.text }, o));
/* tex parts fly in from stage points: items = [[partName, [x, y]], ...] */
L1.flyParts = (tex, items, o = {}) => LP.anim((o.dur || 1) + (o.lag || 0) * items.length, (t0, D) => { LP.ensureOn(tex, t0); LP.tween(tex, '_fade', t0, .3, 1, { from: 0 }); const k = D / ((o.dur || 1) + (o.lag || 0) * items.length); items.forEach(([name, [fx, fy]], i) => { const P = tex.part(name); const b = P.box(); const s0 = t0 + i * (o.lag || 0) * k; LP.tween(P, 'dx', s0, (o.dur || 1) * k, 0, { from: fx - b.cx }); LP.tween(P, 'dy', s0, (o.dur || 1) * k, 0, { from: fy - b.cy }); }); }, [tex]);
/* a second status chip below the first */
L1.chip = (s, kind, note, y = 160) => { const m = LP.badge(kind, note, { fixed: true, z: 60, y }); s.start(LP.fadeIn(m, { from: 'left', dist: 60, dur: .6 })); return m; };
/* flash: grow and glow a mob briefly, keep its colour */
L1.flash = (m, color, o = {}) => LP.indicate(m, Object.assign({ color: color || C.L, scale: 1.12 }, o));
/* digits of k/n in base b: {pre, per, rem} */
L1.expand = (n, b = 10, num = 1) => { const rem = [], dg = [], seen = new Map(); let r = num % n; while (!seen.has(r)) { seen.set(r, rem.length); rem.push(r); r *= b; dg.push(Math.floor(r / n)); r %= n; } const i0 = seen.get(r); return { pre: dg.slice(0, i0), per: dg.slice(i0), rem, i0, back: r }; };
})();
