/* LP engine core: timeline, properties, scene API. Runs in a browser and in Node (no DOM needed). */
(function (G) {
'use strict';
const LP = G.LP = G.LP || {};
LP.W = 1920; LP.H = 1080; LP.FPS = 30;

/* ------------------------------------------------------------------ colours */
const C = LP.C = {
  base: '#58C4DD', b: '#58C4DD', mod: '#FFD866', n: '#FFD866', prime: '#FFD866',
  L: '#83C167', period: '#83C167', d: '#FF8C42', index: '#FF8C42',
  phi: '#C792EA', lam: '#F78FB3', lambda: '#F78FB3', bad: '#FC6255', composite: '#FC6255',
  text: '#E8ECF4', dim: '#7C879C', faint: '#3A465E', line: '#53617C',
  bg0: '#0d1321', bg1: '#111a2e', panel: '#17223a', panel2: '#1e2b47', white: '#FFFFFF', good: '#83C167'
};
LP.STATUS = {
  PROVED: '#83C167', COMPUTED: '#58C4DD', CONJECTURE: '#FF8C42', HEURISTIC: '#C792EA', OPEN: '#FC6255', LITERATURE: '#AEB9CE'
};
LP.color = c => (c && C[c]) || c;               // role name or css colour

/* ------------------------------------------------------------------ utilities */
const U = LP.util = {};
const clamp = U.clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = U.lerp = (a, b, u) => a + (b - a) * u;
const hexCache = new Map();
const parseHex = U.parseHex = s => {
  let v = hexCache.get(s); if (v !== undefined) return v;
  v = null;
  if (typeof s === 'string') {
    if (/^#[0-9a-f]{3}$/i.test(s)) v = [1, 2, 3].map(i => parseInt(s[i] + s[i], 16)).concat(1);
    else if (/^#[0-9a-f]{6}$/i.test(s)) v = [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16)).concat(1);
    else if (/^#[0-9a-f]{8}$/i.test(s)) v = [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16)).concat(parseInt(s.substr(7, 2), 16) / 255);
    else { const m = /^rgba?\(([^)]+)\)$/.exec(s); if (m) { const q = m[1].split(',').map(Number); v = [q[0], q[1], q[2], q[3] === undefined ? 1 : q[3]]; } }
  }
  if (hexCache.size < 20000) hexCache.set(s, v);
  return v;
};
U.rgba = (c, a) => { const v = parseHex(LP.color(c)); return v ? `rgba(${v[0]},${v[1]},${v[2]},${+(v[3] * a).toFixed(4)})` : c; };
U.mix = (a, b, u) => {
  a = LP.color(a); b = LP.color(b);
  if (u <= 0) return a; if (u >= 1) return b;
  const p = parseHex(a), q = parseHex(b); if (!p || !q) return u < .5 ? a : b;
  const h = i => Math.round(p[i] + (q[i] - p[i]) * u);
  const al = p[3] + (q[3] - p[3]) * u;
  return al >= .999 ? `rgb(${h(0)},${h(1)},${h(2)})` : `rgba(${h(0)},${h(1)},${h(2)},${al.toFixed(4)})`;
};
/* colour ramp: U.ramp(u,['#..','#..',...]) */
U.ramp = (u, cs) => { u = clamp(u) * (cs.length - 1); const i = Math.min(cs.length - 2, Math.floor(u)); return U.mix(cs[i], cs[i + 1], u - i); };
const mixVal = LP.mixVal = (a, b, u) => {
  if (u <= 0) return a; if (u >= 1) return b; if (a === b) return b;
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * u;
  if (typeof a === 'string' && typeof b === 'string') { if (parseHex(LP.color(a)) && parseHex(LP.color(b))) return U.mix(a, b, u); return u < .5 ? a : b; }
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((x, i) => x === b[i] ? x : mixVal(x, b[i], u));
  return u < .5 ? a : b;
};
U.gcd = (a, b) => { if (typeof a === 'bigint' || typeof b === 'bigint') { a = BigInt(a); b = BigInt(b); while (b) [a, b] = [b, a % b]; return a < 0n ? -a : a; } a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
U.lcm = (a, b) => a / U.gcd(a, b) * b;
U.mod = (a, n) => ((a % n) + n) % n;
U.powmod = (b, e, n) => { let r = 1n, B = BigInt(b) % BigInt(n), E = BigInt(e), N = BigInt(n); while (E > 0n) { if (E & 1n) r = r * B % N; B = B * B % N; E >>= 1n; } return Number(r % N); };
/* orbit of start under multiplication by b modulo n, including the return to the first repeated value if closed=true */
U.orbit = (b, n, start = 1, closed = true) => { const o = [], seen = new Set(); let r = U.mod(start, n); while (!seen.has(r)) { seen.add(r); o.push(r); r = r * U.mod(b, n) % n; } if (closed) o.push(r); return o; };
U.order = (b, n) => { if (U.gcd(b, n) !== 1) return 0; if (n === 1) return 1; let k = 1, r = U.mod(b, n); while (r !== 1) { r = r * U.mod(b, n) % n; k++; } return k; };
U.digits = (n, b = 10, count, num = 1) => { const o = []; let r = num % n; for (let i = 0; i < count; i++) { r *= b; o.push(Math.floor(r / n)); r %= n; } return o; };
U.isPrime = n => { if (n < 2) return false; for (let p = 2; p * p <= n; p++) if (n % p === 0) return false; return true; };
U.factor = n => { const f = []; for (let p = 2; p * p <= n; p++) while (n % p === 0) { f.push(p); n /= p; } if (n > 1) f.push(n); return f; };
U.fmt = (x, dec = 0, sep = '\u2009') => { const s = typeof x === 'bigint' ? x.toString() : Number(x).toFixed(dec); let [i, f] = s.split('.'); const neg = i[0] === '-'; if (neg) i = i.slice(1); if (i.length > 4) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, sep); return (neg ? '\u2212' : '') + i + (f ? '.' + f : ''); };
U.rng = seed => { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
U.range = (a, b, s = 1) => { if (b === undefined) { b = a; a = 0; } const o = []; for (let x = a; s > 0 ? x < b : x > b; x += s) o.push(x); return o; };
U.hash = str => { let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0'); };
/* staggered local progress of item i of n when the whole runs 0..1; overlap = how many items move at once */
U.stag = (P, i, n, overlap = 4) => clamp((P * (n + overlap - 1) - i) / overlap);

/* ------------------------------------------------------------------ easing */
const E = LP.ease = {
  linear: u => u,
  smooth: u => u * u * u * (u * (6 * u - 15) + 10),
  inOut: u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u),
  in: u => u * u * u, out: u => 1 - Math.pow(1 - u, 3),
  outBack: u => { const c = 1.4; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); },
  outBounce: u => { const n = 7.5625, d = 2.75; if (u < 1 / d) return n * u * u; if (u < 2 / d) return n * (u -= 1.5 / d) * u + .75; if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + .9375; return n * (u -= 2.625 / d) * u + .984375; },
  thereBack: u => E.smooth(u < .5 ? 2 * u : 2 - 2 * u),
  step: u => u < 1 ? 0 : 1
};
const easeFn = e => typeof e === 'function' ? e : (E[e] || E.smooth);

/* ------------------------------------------------------------------ text metrics (deterministic, same in Node and browser) */
LP.FONT = { sans: 'LPSans', mono: 'LPMono' };
LP.fontCss = (size, o = {}) => `${o.italic ? 'italic ' : ''}${o.weight || 400} ${size}px ${(LP.FONT[o.font || 'sans'] || o.font)}, "Segoe UI", "Segoe UI Symbol", "DejaVu Sans", sans-serif`;
LP.textWidth = (str, size, o = {}) => {
  const M = LP.fontMetrics || {}; const f = LP.FONT[o.font || 'sans'] || o.font;
  const wt = (o.weight || 400) >= 650 ? 700 : (o.weight || 400) >= 500 ? 600 : 400;
  const m = M[`${f}|${wt}|${o.italic ? 'italic' : 'normal'}`] || M[`${f}|${wt}|normal`] || M[`${f}|600|normal`] || M['LPSans|400|normal'] || {};
  let w = 0; for (const ch of String(str)) w += m[ch] === undefined ? (f === 'LPMono' ? 600 : 620) : m[ch];
  return w * size / 1000;
};
LP.missingGlyphs = (str, o = {}) => { const M = (LP.fontMetrics || {})[(LP.FONT[o.font || 'sans'] || o.font) + '|400|normal']; if (!M) return ''; return [...String(str)].filter(c => c !== '\n' && M[c] === undefined).join(''); };

/* ------------------------------------------------------------------ mobject */
let UID = 0;
const COMMON = { x: 960, y: 540, dx: 0, dy: 0, scale: 1, rot: 0, opacity: 1, color: C.text, z: 0, glow: 0, fixed: false,
  _fade: 1, _draw: 1, _on: 0 };
class Mob {
  constructor(type, defaults, opts) {
    this.id = ++UID; this.type = type; this.parent = null; this.scene = null;
    this.base = Object.assign({}, COMMON, defaults, opts || {});
    for (const k of Object.keys(this.base)) if (this.base[k] === undefined) this.base[k] = k in (defaults || {}) ? defaults[k] : COMMON[k];
    this.base.color = LP.color(this.base.color);
    this.props = Object.assign({}, this.base);     // authoring-time state (latest value in script order)
    this.tracks = {}; this.binds = null; this.ver = 0; this._ct = NaN; this._cv = -1;
    this.isOn = false; this.everOn = false; this.name = this.base.name || type;
  }
  /* evaluated properties at time t (pure) */
  at(t) {
    if (this._ct === t && this._cv === this.ver) return this._cp;
    const p = Object.assign({}, this.base);
    for (const k in this.tracks) p[k] = evalTrack(this.tracks[k], this.base[k], t);
    if (this.binds) for (const k in this.binds) p[k] = this.binds[k](t, p);
    this._ct = t; this._cv = this.ver; this._cp = p; return p;
  }
  _seg(k, seg) {
    const tr = this.tracks[k] || (this.tracks[k] = []); let i = tr.length;
    while (i > 0 && tr[i - 1].t0 > seg.t0) i--;
    tr.splice(i, 0, seg); tr.dirty = true; this.ver++;
  }
  /* immediate change at the current cursor (or of the initial state while the object is not yet on screen) */
  set(o) {
    for (const k in o) {
      const v = (k === 'color' || k === 'fill' || k === 'stroke') ? LP.color(o[k]) : o[k];
      this.props[k] = v; this._bb = null;
      if (!this.everOn) { this.base[k] = v; this.ver++; }
      else { const t = LP.scene ? LP.scene.t : 0; this._seg(k, { t0: t, t1: t, to: v }); }
    }
    return this;
  }
  /* tie properties to a function of time: m.bind({x: t => dot.at(t).x + 30}) */
  bind(o) { this.binds = Object.assign(this.binds || {}, o); this.ver++; const p = this.at(LP.scene ? LP.scene.t : 0); for (const k in o) this.props[k] = p[k]; return this; }
  unbind(...ks) { if (this.binds) { for (const k of (ks.length ? ks : Object.keys(this.binds))) delete this.binds[k]; if (!Object.keys(this.binds).length) this.binds = null; } this.ver++; return this; }
  /* local box, relative to (x,y), before scale/rotation */
  localBox(p) { return { l: 0, t: 0, r: 0, b: 0 }; }
  _toParent(bx, p) {
    const pv = this.pivot || { x: 0, y: 0 }; const cs = Math.cos(p.rot), sn = Math.sin(p.rot);
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (const [x, y] of [[bx.l, bx.t], [bx.r, bx.t], [bx.l, bx.b], [bx.r, bx.b]]) {
      const X = (x - pv.x) * p.scale, Y = (y - pv.y) * p.scale; const qx = X * cs - Y * sn + pv.x + p.x + p.dx, qy = X * sn + Y * cs + pv.y + p.y + p.dy;
      if (qx < l) l = qx; if (qx > r) r = qx; if (qy < t) t = qy; if (qy > b) b = qy;
    }
    return { l, t, r, b };
  }
  _boxBy(get) { let bx = this.localBox(get(this), get); if (!bx) return null; let m = this; while (m) { bx = m._toParent(bx, get(m)); m = m.parent; } return finishBox(bx); }
  box() { return this._boxBy(m => m.props); }                // stage box, authoring state
  boxAt(t) { const g = m => m.at(t); g.timed = true; return this._boxBy(g); }             // stage box at time t
  get w() { return this.box().w; } get h() { return this.box().h; }
  get x() { return this.props.x; } get y() { return this.props.y; }
  /* ---- layout (immediate; before the object is shown these only set its start position) */
  shift(dx, dy = 0) { return this.set({ x: this.props.x + dx, y: this.props.y + dy }); }
  center(x, y) { const b = this.box(); return this.shift((x === undefined || x === null ? b.cx : x) - b.cx, (y === undefined || y === null ? b.cy : y) - b.cy); }
  nextTo(o, dir = 'below', gap = 28, align = 'center') {
    const a = toBox(o), b = this.box(); let x = b.cx, y = b.cy; const hw = b.w / 2, hh = b.h / 2;
    if (dir === 'below' || dir === 'above') { y = dir === 'below' ? a.b + gap + hh : a.t - gap - hh; x = align === 'left' ? a.l + hw : align === 'right' ? a.r - hw : a.cx; }
    else { x = dir === 'right' ? a.r + gap + hw : a.l - gap - hw; y = align === 'top' ? a.t + hh : align === 'bottom' ? a.b - hh : a.cy;
      if (align === 'base' && o.baselineY && this.baselineY) return this.center(x, y).shift(0, o.baselineY() - this.baselineY()); }
    return this.center(x, y);
  }
  alignTo(o, side = 'left') { const a = toBox(o), b = this.box(); const d = { left: [a.l - b.l, 0], right: [a.r - b.r, 0], top: [0, a.t - b.t], bottom: [0, a.b - b.b], cx: [a.cx - b.cx, 0], cy: [0, a.cy - b.cy] }[side]; return this.shift(d[0], d[1]); }
  fit(w, h) { const b = this.box(); let k = 1; if (w) k = Math.min(k, w / b.w); if (h) k = Math.min(k, h / b.h); return k < 1 ? this.set({ scale: this.props.scale * k }) : this; }
  /* ---- animation shorthands */
  to(o, a) { return LP.to(this, o, a); }
  draw() { }
}
LP.Mob = Mob;
/* map a local point of m to stage coordinates (authoring state, or at time t) */
LP.toStage = (m, x, y, t) => { const get = t === undefined ? (q => q.props) : (q => q.at(t)); let b = { l: x, r: x, t: y, b: y }; let q = m; while (q) { b = q._toParent(b, get(q)); q = q.parent; } return [b.l, b.t]; };
LP.scaleOf = (m, t) => { let s = 1, q = m; while (q) { s *= (t === undefined ? q.props : q.at(t)).scale; q = q.parent; } return s; };
const finishBox = b => { b.w = b.r - b.l; b.h = b.b - b.t; b.cx = (b.l + b.r) / 2; b.cy = (b.t + b.b) / 2; return b; };
const toBox = LP.toBox = o => { if (o instanceof Mob) return o.box(); if (Array.isArray(o)) { if (typeof o[0] === 'number') return finishBox({ l: o[0], r: o[0], t: o[1], b: o[1] }); return LP.unionBox(o.map(toBox)); } if (o && o.l !== undefined) return finishBox(Object.assign({}, o)); if (o && o.x !== undefined) return finishBox({ l: o.x - (o.w || 0) / 2, r: o.x + (o.w || 0) / 2, t: o.y - (o.h || 0) / 2, b: o.y + (o.h || 0) / 2 }); throw new Error('LP: cannot take the box of ' + o); };
LP.unionBox = bs => { const r = { l: 1e9, t: 1e9, r: -1e9, b: -1e9 }; let any = false; for (const b of bs) if (b) { any = true; r.l = Math.min(r.l, b.l); r.t = Math.min(r.t, b.t); r.r = Math.max(r.r, b.r); r.b = Math.max(r.b, b.b); } return any ? finishBox(r) : null; };

function evalTrack(tr, base, t) {
  if (tr.dirty) {   // resolve the start value of every tween from what precedes it in time
    for (let i = 0; i < tr.length; i++) { const s = tr[i]; s.f = s.from !== undefined ? s.from : evalUpto(tr, i, base, s.t0); }
    tr.dirty = false;
  }
  return evalUpto(tr, tr.length, base, t);
}
function evalUpto(tr, n, base, t) {
  let i = n - 1; while (i >= 0 && tr[i].t0 > t) i--;
  if (i < 0) return base; const s = tr[i];
  if (t >= s.t1) return s.to;
  return mixVal(s.f, s.to, s.ease ? s.ease((t - s.t0) / (s.t1 - s.t0)) : (t - s.t0) / (s.t1 - s.t0));
}

/* ------------------------------------------------------------------ group */
class Group extends Mob {
  constructor(children, opts, type, defs) { super(type || 'group', defs || { x: 0, y: 0 }, opts); this.children = []; this.pivot = { x: 0, y: 0 }; this.add(...(children || [])); }
  add(...ms) { for (const m of ms.flat(Infinity)) if (m) { m.parent = this; if (this.isOn && !m.everOn) onChildren(m, LP.scene ? LP.scene.t : 0); this.children.push(m); } const b = this.localBox(this.props); if (b) this.pivot = { x: (b.l + b.r) / 2, y: (b.t + b.b) / 2 }; return this; }
  localBox(p, get) { get = get || (m => m.props); const bs = []; for (const c of this.children) { const q = get(c); if (get.timed && !q._on) continue; const lb = c.localBox(q, get); if (lb) bs.push(c._toParent(lb, q)); } const u = LP.unionBox(bs); return u || { l: 0, t: 0, r: 0, b: 0 }; }
  shift(dx, dy = 0) { return super.shift(dx, dy); }
  draw(ctx, p, t, env) { for (const c of sorted(this.children, t)) drawMob(ctx, c, t, env); }
  get(i) { return this.children[i]; }
}
LP.Group = Group; LP.group = (...a) => { const o = isOpts(a[a.length - 1]) ? a.pop() : {}; return new Group(a.flat(Infinity), o); };
const isOpts = o => o && typeof o === 'object' && !(o instanceof Mob) && !Array.isArray(o) && !o.isAnim;
const sorted = (ms, t) => { let need = false, z = null; for (const m of ms) { const q = m.at(t).z; if (z !== null && q < z) { need = true; break; } z = q; } return need ? ms.map((m, i) => [m, i]).sort((a, b) => a[0].at(t).z - b[0].at(t).z || a[1] - b[1]).map(x => x[0]) : ms; };

/* layout containers: return a group whose members are placed next to each other */
LP.row = (ms, o = {}) => { const gap = o.gap === undefined ? 40 : o.gap; for (let i = 1; i < ms.length; i++) ms[i].nextTo(ms[i - 1], 'right', gap, o.align || 'center'); const g = LP.group(ms, {}); g.center(o.x === undefined ? 960 : o.x, o.y === undefined ? 540 : o.y); return g; };
LP.column = (ms, o = {}) => {
  const gap = o.gap === undefined ? 32 : o.gap; const al = o.align || 'center';
  for (let i = 1; i < ms.length; i++) { ms[i].nextTo(ms[i - 1], 'below', gap, al === 'eq' ? 'center' : al); }
  if (al === 'eq') { const ex = m => (m.has && m.has('eq')) ? m.part('eq').box().cx : m.box().cx; const x0 = ex(ms[0]); for (const m of ms) m.shift(x0 - ex(m), 0); }
  const g = LP.group(ms, {}); g.center(o.x === undefined ? 960 : o.x, o.y === undefined ? 540 : o.y); return g;
};

/* ------------------------------------------------------------------ drawing one object */
function drawMob(ctx, m, t, env) {
  const p = m.at(t); if (!p._on) return; const a = clamp(p.opacity) * clamp(p._fade) * env.alpha; if (a < .003) return;
  ctx.save();
  const pv = m.pivot || null; ctx.translate(p.x + p.dx + (pv ? pv.x : 0), p.y + p.dy + (pv ? pv.y : 0));
  if (p.rot) ctx.rotate(p.rot); if (p.scale !== 1) ctx.scale(p.scale, p.scale); if (pv) ctx.translate(-pv.x, -pv.y);
  ctx.globalAlpha = a; if (p.glow > 0) { ctx.shadowColor = U.rgba(p.glowColor || p.color, .85); ctx.shadowBlur = p.glow * env.scale; }
  const old = env.alpha; env.alpha = a; const os = env.scale; env.scale = os * p.scale;
  try { m.draw(ctx, p, t, env); } catch (e) { if (!m._err) { m._err = true; const msg = `draw error in ${m.name}: ${e.message}`; LP.errors.push(msg); if (G.console) console.error(msg, e); } }
  env.alpha = old; env.scale = os; ctx.restore();
}
LP.drawMob = drawMob; LP.errors = [];

/* ------------------------------------------------------------------ animations
   An animation is {isAnim, dur, ease, apply(t0, k)}; k is a time-stretch factor. apply() writes tweens. */
class Anim {
  constructor(dur, fn, mobs) { this.isAnim = true; this.dur = dur; this.fn = fn; this.mobs = mobs || []; }
  apply(t0, k = 1) { this.fn(t0, this.dur * k, k); return this; }
  delay(d) { const a = this; return new Anim(d + a.dur, (t0, D, k) => a.apply(t0 + d * k, k), a.mobs); }
}
LP.Anim = Anim;
/* LP.anim(dur, (t0, dur) => {...}) builds a custom animation; use LP.tween inside it */
LP.anim = (dur, fn, mobs) => new Anim(dur, fn, mobs);
const tween = LP.tween = (m, k, t0, dur, to, o = {}) => {
  to = (k === 'color' || k === 'fill' || k === 'stroke') ? LP.color(to) : to;
  if (m.tweenHook && m.tweenHook(k, t0, dur, to, o)) return;
  const s = { t0, t1: t0 + dur, to, ease: easeFn(o.ease) }; if (o.from !== undefined) s.from = o.from; m._seg(k, s); m.props[k] = to; m._bb = null;
  const sc = LP.scene; if (sc) sc._moved(t0, t0 + dur);
};
const step = LP.stepProp = (m, k, t, v) => { m._seg(k, { t0: t, t1: t, to: v }); m.props[k] = v; };
/* make sure an object is on screen from time t */
function ensureOn(m, t, viaChild) {
  if (!m.isOn) {
    m.isOn = true;
    if (!m.everOn && m.parent && m.parent.isOn && m.parent.children) { /* child added later */ }
    m.everOn = true; step(m, '_on', t, 1);
    if (m.props._fade === 0 && viaChild) step(m, '_fade', t, 1);
    if (!viaChild && m.children) for (const c of m.children) onChildren(c, t);
    if (viaChild && m.children) for (const c of m.children) if (!c.everOn) c.hidden = true;
  }
  if (m.parent) { if (m.parent.isPartHost) ensureOn(m.parent, t); else ensureOn(m.parent, t, true); }
  else if (LP.scene && !m.isPart) LP.scene._addRoot(m, t);
}
function onChildren(c, t) { if (!c.isOn) { c.isOn = true; c.everOn = true; step(c, '_on', t, 1); if (c.props._fade === 0) step(c, '_fade', t, 1); } if (c.children) for (const d of c.children) onChildren(d, t); }
LP.ensureOn = ensureOn;
const turnOff = LP.turnOff = (m, t) => { m.isOn = false; step(m, '_on', t, 0); if (m.children) for (const c of m.children) if (c.isOn) turnOff(c, t); };
const flat = ms => ms.flat(Infinity).filter(Boolean);
const splitOpts = a => { a = [...a]; const o = isOpts(a[a.length - 1]) ? a.pop() : {}; return [flat(a), o]; };
const DIRS = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0] };   // direction of travel -> start offset sign

LP.seq = (...as) => { as = flat(as); return new Anim(as.reduce((s, a) => s + a.dur, 0), (t0, D, k) => { for (const a of as) { a.apply(t0, k); t0 += a.dur * k; } }, as.flatMap(a => a.mobs)); };
LP.par = (...as) => { as = flat(as); return new Anim(as.reduce((s, a) => Math.max(s, a.dur), 0), (t0, D, k) => { for (const a of as) a.apply(t0, k); }, as.flatMap(a => a.mobs)); };
LP.stagger = (lag, ...as) => { as = flat(as); return new Anim(as.reduce((s, a, i) => Math.max(s, i * lag + a.dur), 0), (t0, D, k) => as.forEach((a, i) => a.apply(t0 + i * lag * k, k)), as.flatMap(a => a.mobs)); };
LP.pause = d => new Anim(d, () => { });
LP.call = fn => new Anim(0, t0 => fn(t0));

LP.to = (m, o, a = {}) => { const ms = flat([m]); return new Anim(a.dur === undefined ? .8 : a.dur, (t0, D) => { for (const q of ms) { ensureOn(q, t0); for (const k in o) tween(q, k, t0, D, typeof o[k] === 'function' && k !== 'fn' ? o[k](q) : o[k], a); } }, ms); };
LP.moveTo = (m, x, y, a = {}) => new Anim(a.dur === undefined ? .8 : a.dur, (t0, D) => { ensureOn(m, t0); const b = m.box(); if (x !== null && x !== undefined) tween(m, 'x', t0, D, m.props.x + x - b.cx, a); if (y !== null && y !== undefined) tween(m, 'y', t0, D, m.props.y + y - b.cy, a); }, [m]);
LP.shift = (m, dx, dy = 0, a = {}) => new Anim(a.dur === undefined ? .8 : a.dur, (t0, D) => { for (const q of flat([m])) { ensureOn(q, t0); if (dx) tween(q, 'x', t0, D, q.props.x + dx, a); if (dy) tween(q, 'y', t0, D, q.props.y + dy, a); } }, flat([m]));
LP.recolor = (m, c, a = {}) => LP.to(m, { color: LP.color(c) }, Object.assign({ dur: .5 }, a));
LP.fadeIn = (...a) => { const [ms, o] = splitOpts(a); const D0 = o.dur === undefined ? .6 : o.dur; const lag = o.lag || 0;
  return new Anim(D0 + lag * Math.max(0, ms.length - 1), (t0, D, k) => ms.forEach((m, i) => { const s = t0 + i * lag * k, d = D0 * k; ensureOn(m, s); tween(m, '_fade', s, d, 1, { from: 0, ease: o.ease || 'inOut' }); if (o.from) { const v = DIRS[o.from] || [0, 0], q = o.dist || 40; if (v[0]) tween(m, 'dx', s, d, 0, { from: v[0] * q, ease: 'out' }); if (v[1]) tween(m, 'dy', s, d, 0, { from: v[1] * q, ease: 'out' }); } if (o.scale) tween(m, 'scale', s, d, m.props.scale, { from: m.props.scale * o.scale, ease: 'out' }); }), ms); };
LP.fadeOut = (...a) => { const [ms, o] = splitOpts(a); const D0 = o.dur === undefined ? .5 : o.dur;
  return new Anim(D0, (t0, D) => ms.forEach(m => { if (!m.isOn) return; tween(m, '_fade', t0, D, 0, { ease: 'inOut' }); if (o.to) { const v = DIRS[o.to] || [0, 0], q = o.dist || 40; if (v[0]) tween(m, 'dx', t0, D, -v[0] * q, { ease: 'in' }); if (v[1]) tween(m, 'dy', t0, D, -v[1] * q, { ease: 'in' }); step(m, 'dx', t0 + D, 0); step(m, 'dy', t0 + D, 0); } turnOff(m, t0 + D); }), ms); };
LP.show = (...ms) => new Anim(0, t0 => flat(ms).forEach(m => { ensureOn(m, t0); step(m, '_fade', t0, 1); }), flat(ms));
LP.hide = (...ms) => new Anim(0, t0 => flat(ms).forEach(m => { if (m.isOn) turnOff(m, t0); }), flat(ms));
LP.growIn = (...a) => { const [ms, o] = splitOpts(a); const D0 = o.dur === undefined ? .6 : o.dur, lag = o.lag || 0; return new Anim(D0 + lag * Math.max(0, ms.length - 1), (t0, D, k) => ms.forEach((m, i) => { const s = t0 + i * lag * k; ensureOn(m, s); step(m, '_fade', s, 1); tween(m, 'scale', s, D0 * k, m.props.scale || 1, { from: 0.001, ease: o.ease || 'outBack' }); }), ms); };
/* draw / write: progressive stroke, writing, revealing. Every object interprets _draw 0..1 in its own way. */
LP.create = (...a) => { const [ms, o] = splitOpts(a); const lag = o.lag || 0; const ds = ms.map(m => o.dur !== undefined ? o.dur : (m.drawTime ? m.drawTime() : .8)); return new Anim(Math.max(...ds.map((d, i) => d + i * lag)), (t0, D, k) => ms.forEach((m, i) => { const s = t0 + i * lag * k; ensureOn(m, s); step(m, '_fade', s, 1); if (m.children && !m.ownDraw) { const cs = m.children.filter(c => c); const L = cs.length > 1 ? .35 * ds[i] / (cs.length - 1) : 0; cs.forEach((c, j) => { deepCreate(c, s + j * L * k, ds[i] * (cs.length > 1 ? .65 : 1) * k, o); }); } else tween(m, '_draw', s, ds[i] * k, 1, { from: 0, ease: o.ease || (m.linearDraw ? 'linear' : 'smooth') }); }), ms); };
function deepCreate(m, t0, D, o) { if (m.children && !m.ownDraw) m.children.forEach(c => deepCreate(c, t0, D, o)); else tween(m, '_draw', t0, D, 1, { from: 0, ease: o.ease || (m.linearDraw ? 'linear' : 'smooth') }); }
LP.write = LP.create;
LP.uncreate = (...a) => { const [ms, o] = splitOpts(a); const D0 = o.dur === undefined ? .6 : o.dur; return new Anim(D0, (t0, D) => ms.forEach(m => { if (m.children && !m.ownDraw) { m.children.forEach(c => tween(c, '_draw', t0, D, 0, o)); } else tween(m, '_draw', t0, D, 0, o); turnOff(m, t0 + D); m.children && m.children.forEach(c => step(c, '_draw', t0 + D, 1)); if (!m.children) step(m, '_draw', t0 + D, 1); }), ms); };
LP.indicate = (m, o = {}) => { const ms = flat([m]); const D0 = o.dur === undefined ? .9 : o.dur, sc = o.scale || 1.18; return new Anim(D0, (t0, D) => ms.forEach(q => { ensureOn(q, t0); const s0 = q.props.scale, c0 = q.props.color; tween(q, 'scale', t0, D / 2, s0 * sc, {}); tween(q, 'scale', t0 + D / 2, D / 2, s0, {}); if (o.color !== null && !(q instanceof Group)) { const c = LP.color(o.color || C.mod); tween(q, 'color', t0, D / 2, c, {}); tween(q, 'color', t0 + D / 2, D / 2, c0, {}); } if (o.glow !== 0) { tween(q, 'glow', t0, D / 2, o.glow || 22, {}); tween(q, 'glow', t0 + D / 2, D / 2, q.base.glow || 0, {}); q.props.glow = q.base.glow || 0; } }), ms); };
LP.wiggle = (m, o = {}) => { const D0 = o.dur || .8, A = o.amp || .06; return new Anim(D0, (t0, D) => { ensureOn(m, t0); const r = m.props.rot; for (let i = 0; i < 6; i++) tween(m, 'rot', t0 + i * D / 6, D / 6, i === 5 ? r : r + (i % 2 ? -A : A), { ease: 'inOut' }); }, [m]); };
/* path motion: fn(u) -> [x,y] */
LP.along = (m, fn, o = {}) => new Anim(o.dur === undefined ? 1.2 : o.dur, (t0, D) => { ensureOn(m, t0); const e = easeFn(o.ease), N = o.n || 40; for (let i = 0; i < N; i++) { const q = fn(e((i + 1) / N)); const p0 = fn(e(i / N)); tween(m, 'x', t0 + i * D / N, D / N, q[0], { ease: 'linear', from: p0[0] }); tween(m, 'y', t0 + i * D / N, D / N, q[1], { ease: 'linear', from: p0[1] }); } }, [m]);
/* swap: a fades out while b fades in, a moving towards b */
LP.replace = (a, b, o = {}) => new Anim(o.dur === undefined ? .8 : o.dur, (t0, D) => {
  const ba = a.box(), bb = b.box(); ensureOn(b, t0); tween(b, '_fade', t0 + D * .25, D * .75, 1, { from: 0, ease: 'inOut' }); step(b, '_fade', t0, 0);
  const ddx = bb.cx - ba.cx, ddy = bb.cy - ba.cy; if (ddx) { tween(b, 'dx', t0, D, 0, { from: -ddx }); tween(a, 'dx', t0, D, ddx, {}); step(a, 'dx', t0 + D, 0); } if (ddy) { tween(b, 'dy', t0, D, 0, { from: -ddy }); tween(a, 'dy', t0, D, ddy, {}); step(a, 'dy', t0 + D, 0); }
  tween(a, '_fade', t0, D * .75, 0, { ease: 'inOut' }); turnOff(a, t0 + D);
}, [a, b]);
/* invisible number that other things can follow: const k = LP.tracker(0); s.play(k.to({v:5})); m.bind({x: t => k.at(t).v}) */
LP.tracker = (v = 0) => { const m = new Mob('tracker', { v }, {}); m.nodraw = true; m.localBox = () => null; m._boxBy = () => null; m.val = t => m.at(t).v; return m; };

/* ------------------------------------------------------------------ narration helpers */
/* narration markup: {@mark} bookmark; {d:142857} read digit by digit; {n:142857} read as a number;
   {s:written|spoken} caption shows "written", the voice says "spoken". Returns caption text, spoken text,
   bookmark offsets (in the caption) and anchor pairs [captionOffset, spokenOffset]. */
const DIGIT = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
LP.parseNarration = raw => {
  raw = String(raw).replace(/\s+/g, ' ').trim(); const marks = {}, map = [[0, 0]]; let cap = '', sp = ''; const re = /\{(@[\w-]+|d:[^}]*|n:[^}]*|s:[^}|]*\|[^}]*)\}/g; let last = 0, m;
  const put = (c, v) => { if (cap.length || sp.length) map.push([cap.length, sp.length]); cap += c; sp += v; };
  while ((m = re.exec(raw))) {
    if (m.index > last) put(raw.slice(last, m.index), raw.slice(last, m.index)); last = m.index + m[0].length; const k = m[1];
    if (k[0] === '@') { if (cap.endsWith(' ') && raw[last] === ' ') last++; marks[k.slice(1)] = cap.length; continue; }
    const body = k.slice(2);
    if (k[0] === 'd') put(body, body.split('').map(ch => /\d/.test(ch) ? DIGIT[+ch] : ch === ',' || ch === ' ' ? '' : ch).filter(Boolean).join(' '));
    else if (k[0] === 'n') put(body, body.replace(/[,\u2009 ]/g, ''));
    else { const [w, v] = body.split('|'); put(w, v); }
  }
  if (last < raw.length) put(raw.slice(last), raw.slice(last)); map.push([cap.length, sp.length]);
  const lt = cap.length - cap.trimStart().length; return { text: cap.trim(), spoken: sp.trim(), marks: Object.fromEntries(Object.entries(marks).map(([k, v]) => [k, Math.max(0, v - lt)])), map };
};
LP.mapOffset = (map, c) => { if (!map) return c; for (let i = 1; i < map.length; i++) { const [a0, b0] = map[i - 1], [a1, b1] = map[i]; if (c <= a1) return a1 > a0 ? b0 + (b1 - b0) * (c - a0) / (a1 - a0) : b1; } return map[map.length - 1][1]; };
/* characters a voice cannot read, and long digit runs that are not marked {d:..} or {n:..} */
LP.speechProblems = spoken => { const o = []; const bad = spoken.match(/[^A-Za-z0-9\s.,;:!?'\u2019"\u201c\u201d()\-\u2013\u2014\u2026]/g); if (bad) o.push(`unreadable characters: ${[...new Set(bad)].join(' ')}`); const longs = spoken.match(/\d{5,}/g); if (longs) o.push(`long digit strings (mark them {d:..} or {n:..}): ${longs.join(', ')}`); if (/\$|\\[a-z]+/.test(spoken)) o.push('LaTeX in narration'); return o; };
/* split into sentences (short ones are merged with the following one) -> [{c0,c1,text}] */
LP.splitSentences = text => { const o = []; const re = /[^.!?]+(?:[.!?]+(?=\s|$)|[.!?](?=\S)|$)["')\]]*\s*/g; let m, buf = null; const parts = []; let pos = 0; let cur = ''; let start = 0;
  for (let i = 0; i < text.length; i++) { cur += text[i]; const end = /[.!?]/.test(text[i]) && (i + 1 >= text.length || text[i + 1] === ' '); if (end || i === text.length - 1) { parts.push({ c0: start, c1: i + 1, text: cur.trim() }); start = i + 1; cur = ''; } }
  for (const p of parts) { if (!p.text) continue; if (buf && (buf.text.length < 28 || p.text.length < 14) && buf.text.length + p.text.length < 260) { buf.c1 = p.c1; buf.text += ' ' + p.text; } else { if (buf) o.push(buf); buf = p; } } if (buf) o.push(buf); return o; };
LP.WPS = 2.75;           // spoken words per second at speed 1 (measured for af_heart); used until real audio exists
LP.wordCount = t => (t.match(/[A-Za-z0-9'\u2019]+/g) || []).length;
LP.estimateSpeech = (text, speed = 1) => { const w = LP.wordCount(text), pauses = (text.match(/[.!?]/g) || []).length * .32 + (text.match(/[,;:]/g) || []).length * .12; return Math.max(.6, (w / LP.WPS + pauses * .6) / speed); };
LP.blockKey = (spoken, voice, speed) => U.hash(`${voice}|${speed}|${spoken}`);
LP.timing = LP.timing || null;       // set by build/timing.js

/* ------------------------------------------------------------------ scene */
class Scene {
  constructor(lec, ch, idx) {
    this.lecture = lec; this.chapter = ch; this.index = idx; this.t = 0; this.blocks = []; this.roots = []; this.rootSet = new Set(); this.moves = []; this.activities = []; this.marks = []; this.warnings = []; this.block = null; this.lastEnd = 0; this.titleMob = null; this.badgeMob = null;
    this.camera = new Mob('camera', { x: 960, y: 540, zoom: 1 }, {}); this.camera.nodraw = true;
    this.pauseAfter = lec.pause === undefined ? .35 : lec.pause;
  }
  warn(msg) { this.warnings.push(`[${this.t.toFixed(2)}s, block ${this.blocks.length}] ${msg}`); }
  _moved(a, b) { if (b > a) this.moves.push([a, b]); if (b > this.lastEnd) this.lastEnd = b; }
  _addRoot(m, t) { if (m.nodraw || this.rootSet.has(m)) return; this.rootSet.add(m); this.roots.push(m); m.scene = this; }
  /* ---- narration */
  say(raw, o = {}) {
    this._close(); const L = this.lecture; const P = LP.parseNarration(raw), text = P.text, marks = P.marks;
    const spoken = o.spoken ? LP.parseNarration(o.spoken).spoken : P.spoken, cmap = o.spoken ? [[0, 0], [text.length, spoken.length]] : P.map; const voice = o.voice || L.voice, speed = o.speed || L.speed;
    const key = LP.blockKey(spoken, voice, speed); const tm = LP.timing && LP.timing.blocks && LP.timing.blocks[key];
    const lead = o.lead || 0; const est = LP.estimateSpeech(spoken, speed);
    const b = { i: this.blocks.length, t0: this.t, lead, text, spoken, marks, cmap, problems: LP.speechProblems(spoken), voice, speed, key, dur: tm ? tm.d : est, segs: tm ? tm.s : null, measured: !!tm, sentences: LP.splitSentences(spoken), pause: o.pause === undefined ? this.pauseAfter : o.pause, late: [] };
    this.blocks.push(b); this.block = b; this.voiceEnd = b.t0 + lead + b.dur; return this;
  }
  /* time of a character offset of the caption text inside block b */
  charTime(b, c) {
    const cs = LP.mapOffset(b.cmap, c), m = b.spoken.length || 1; let u;
    if (b.segs) { u = b.dur; const S = b.sentences; for (let i = 0; i < S.length && i < b.segs.length; i++) { const s = S[i], q = b.segs[i]; if (cs < s.c1 || i === S.length - 1) { const f = clamp((cs - s.c0) / Math.max(1, s.c1 - s.c0)); u = q[0] + f * (q[1] - q[0]); break; } } }
    else u = b.dur * cs / m;
    return b.t0 + b.lead + u;
  }
  _when(w, off = 0) {
    const b = this.block;
    if (typeof w === 'number') return (b ? b.t0 : 0) + w + off;
    if (!b) throw new Error(`s.at('${w}') used before any s.say()`);
    if (w === 'end') return this.voiceEnd + off; if (w === 'start') return b.t0 + b.lead + off;
    if (/^\d+(\.\d+)?%$/.test(w)) return b.t0 + b.lead + b.dur * parseFloat(w) / 100 + off;
    if (!(w in b.marks)) { this.warn(`unknown bookmark '${w}' (block text: "${b.text.slice(0, 50)}...")`); return this.t; }
    return this.charTime(b, b.marks[w]) + off;
  }
  /* move the cursor forward to a bookmark (never backwards; being late is recorded for lint) */
  at(w, off = 0) { const T = this._when(w, off); if (T < this.t - .15 && this.block) this.block.late.push({ mark: String(w), by: this.t - T }); this.t = Math.max(this.t, T); return this; }
  wait(d = 1) { this.t += d; return this; }
  get now() { return this.t; }
  _run(args, adv) {
    const [as, o] = splitOpts(args); for (const a of as) if (!a.isAnim) throw new Error('s.play: argument is not an animation (did you pass an object instead of fadeIn(object)?)');
    if (o.at !== undefined) this.at(o.at, o.until === undefined ? (o.offset || 0) : 0); const t0 = this.t + (o.delay || 0); const A = o.lag ? LP.stagger(o.lag, as) : LP.par(as); let k = 1;
    if (o.until !== undefined) { const T = this._when(o.until, o.offset || 0); k = Math.max(.25, T - t0) / Math.max(.01, A.dur); } else if (o.dur !== undefined) k = A.dur > 0 ? o.dur / A.dur : 1;
    const prev = LP.scene; LP.scene = this; A.apply(t0, k); LP.scene = prev; const end = t0 + A.dur * k; if (end > this.lastEnd) this.lastEnd = end; if (adv) this.t = end; return this;
  }
  play(...a) { return this._run(a, true); }          // run and move the cursor to the end
  start(...a) { return this._run(a, false); }        // run without moving the cursor
  add(...ms) { return this._run([LP.show(...ms)], false); }
  remove(...ms) { return this._run([LP.hide(...ms)], false); }
  _close() { if (this.block) { const b = this.block; const animEnd = Math.max(this.t, this.lastEnd); const end = Math.max(this.voiceEnd, this.t, this.lastEnd); b.anim = animEnd; b.t1 = end + b.pause; b.overrun = animEnd - this.voiceEnd; this.t = b.t1; this.block = null; } }
  endBlock() { this._close(); return this; }
  /* ---- scene transitions */
  clear(o = {}) { const keep = new Set(flat([o.keep || []])); const ms = this.roots.filter(m => m.isOn && !keep.has(m)); const D = o.dur === undefined ? .6 : o.dur; if (this.titleMob && !keep.has(this.titleMob)) this.titleMob = null; if (this.badgeMob && !keep.has(this.badgeMob)) this.badgeMob = null;
    const as = [LP.fadeOut(ms, { dur: D })]; if (!o.keepCamera && (this.camera.props.zoom !== 1 || this.camera.props.x !== 960 || this.camera.props.y !== 540)) as.push(new Anim(D, t0 => { this.camera._seg('zoom', { t0: t0 + D, t1: t0 + D, to: 1 }); this.camera._seg('x', { t0: t0 + D, t1: t0 + D, to: 960 }); this.camera._seg('y', { t0: t0 + D, t1: t0 + D, to: 540 }); Object.assign(this.camera.props, { x: 960, y: 540, zoom: 1 }); }));
    if (ms.length) this.play(...as); return this; }
  /* ---- camera */
  zoomTo(target, o = {}) { const b = toBox(target), pad = o.pad === undefined ? 1.25 : o.pad; const z = o.zoom || Math.min(1920 / (b.w * pad || 1920), 1080 / (b.h * pad || 1080), o.max || 6); return this.panTo(b.cx, b.cy, Object.assign({ zoom: z }, o)); }
  panTo(x, y, o = {}) { const a = new Anim(o.dur === undefined ? 1.4 : o.dur, (t0, D) => { const cm = this.camera; tween(cm, 'x', t0, D, x, o); tween(cm, 'y', t0, D, y, o); if (o.zoom) tween(cm, 'zoom', t0, D, o.zoom, o); }); return o.start ? this.start(a) : this.play(a); }
  resetCamera(o = {}) { return this.panTo(960, 540, Object.assign({ zoom: 1 }, o)); }
  /* ---- furniture */
  title(str, o = {}) { const m = LP.text(str, Object.assign({ x: 110, y: 92, anchor: 'l', size: 46, weight: 600, fixed: true, z: 50, name: 'title' }, o)); const old = this.titleMob; this.titleMob = m; const a = old && old.isOn ? [LP.fadeOut(old, { dur: .35 }), LP.fadeIn(m, { from: 'up', dist: 24 }).delay(.2)] : [LP.fadeIn(m, { from: 'up', dist: 24 })]; this.start(...a); return m; }
  badge(kind, note, o = {}) { const m = LP.badge(kind, note, Object.assign({ fixed: true, z: 60 }, o)); const old = this.badgeMob; this.badgeMob = m; if (old && old.isOn) this.start(LP.fadeOut(old, { dur: .3 })); this.start(LP.fadeIn(m, { from: 'left', dist: 60, dur: .6 })); return m; }
  card(o = {}) { const m = LP.titleCard(Object.assign({ kicker: this.chapter.kicker || (this.lecture.chapters.length > 1 ? `Chapter ${this.index + 1}` : ''), title: this.chapter.title, subtitle: this.chapter.subtitle }, o)); this.play(LP.create(m, { dur: o.dur || 1.5 })); if (o.keep) return m; this.wait(o.hold === undefined ? .8 : o.hold); this.play(LP.fadeOut(m, { dur: .6 })); return m; }
  mark(name) { this.marks.push({ t: this.t, name }); return this; }
  /* ---- interactive pauses */
  activity(o) { this._close(); const a = Object.assign({ kind: 'activity', id: o.id || `act${this.activities.length + 1}`, title: 'Try it', t: this.t }, o); this.activities.push(a);
    const m = LP.tryBadge(o.badge || 'Try this in the interactive lecture'); m.videoOnly = true; const hold = o.hold === undefined ? 2 : o.hold; this.start(LP.fadeIn(m, { from: 'left' }), LP.fadeOut(m, { to: 'left' }).delay(Math.max(hold + .4, 2.6))); this.lastEnd = Math.min(this.lastEnd, this.t); this.t += hold; return a; }
  predict(o) { if (o.say) this.say(o.say); else this._close(); const think = o.think === undefined ? 5 : o.think; const m = LP.questionCard(o); const veil = LP.rect({ w: 1920, h: 1080, r: 0, fill: C.bg0, stroke: null, opacity: .95, fixed: true, z: 90, name: 'veil' }); m.set({ z: 91, fixed: true });
    this.play(LP.fadeIn(veil), LP.create(m, { dur: 1 })); if (o.say) this.at('end'); const T = this.t; this.play(m.ring.to({ v: 0 }, { dur: think, ease: 'linear' }));
    this.activities.push(Object.assign({ kind: 'predict', id: o.id || `act${this.activities.length + 1}`, title: 'Pause and predict' }, o, { t: T, skipTo: this.t })); this.play(LP.fadeOut(m, veil)); this._close(); return m; }
  /* ---- finishing */
  _finish() { this._close(); this.t = Math.max(this.t, this.lastEnd); if (!this.chapter.hold) { const D = .6; const ms = this.roots.filter(m => m.isOn); if (ms.length) this.play(LP.fadeOut(ms, { dur: D })); } this.t = Math.max(this.t, this.lastEnd) + .25; this.dur = Math.ceil(this.t * LP.FPS) / LP.FPS;
    this.moves.sort((a, b) => a[0] - b[0]); this.layout = U.hash(this.blocks.map(b => b.key + b.t0.toFixed(3)).join('|') + this.dur.toFixed(3)); }
  /* ---- drawing */
  draw(ctx, t, env = {}) {
    env = Object.assign({ alpha: 1, scale: 1, mode: 'video' }, env); const cam = this.camera.at(t);
    ctx.save(); LP.drawBackground(ctx, cam, t); const rs = sorted(this.roots, t);
    for (const m of rs) { if (m.videoOnly && env.mode === 'web') continue; const fx = m.base.fixed; env.alpha = 1; if (!fx && (cam.zoom !== 1 || cam.x !== 960 || cam.y !== 540)) { ctx.save(); ctx.translate(960, 540); ctx.scale(cam.zoom, cam.zoom); ctx.translate(-cam.x, -cam.y); const s = env.scale; env.scale = s * cam.zoom; drawMob(ctx, m, t, env); env.scale = s; ctx.restore(); } else drawMob(ctx, m, t, env); }
    ctx.restore();
  }
  /* list of evaluated states; two times with equal states give the same picture */
  state(t) { const o = [this.camera.at(t)]; const go = m => { const p = m.at(t); if (!p._on || p._fade * p.opacity <= .003) return; o.push(m.id, p, (m.live || (m.live === undefined && m.usesTime)) ? t : 0); if (m.children) m.children.forEach(go); if (m.refs) for (const r of m.refs) o.push(r.at(t)); }; this.roots.forEach(go); return o; }
  blockAt(t) { let r = null; for (const b of this.blocks) if (b.t0 <= t + 1e-6) r = b; return r; }
}
LP.Scene = Scene;
LP.sameState = (a, b) => { if (!a || !b || a.length !== b.length) return false; for (let i = 0; i < a.length; i++) { const p = a[i], q = b[i]; if (p === q) continue; if (typeof p !== 'object' || typeof q !== 'object') return false; for (const k in p) if (p[k] !== q[k]) return false; } return true; };

let bgCache = null;
LP.drawBackground = (ctx) => {
  if (G.document) { if (!bgCache) { bgCache = document.createElement('canvas'); bgCache.width = 960; bgCache.height = 540; const c = bgCache.getContext('2d'); const g = c.createRadialGradient(480, 230, 40, 480, 270, 640); g.addColorStop(0, '#141f38'); g.addColorStop(.55, C.bg1); g.addColorStop(1, C.bg0); c.fillStyle = g; c.fillRect(0, 0, 960, 540);
    /* a little noise hides banding */ const im = c.getImageData(0, 0, 960, 540), r = U.rng(7); for (let i = 0; i < im.data.length; i += 4) { const v = (r() - .5) * 2.4; im.data[i] += v; im.data[i + 1] += v; im.data[i + 2] += v; } c.putImageData(im, 0, 0); }
    ctx.drawImage(bgCache, 0, 0, 1920, 1080); } else { ctx.fillStyle = C.bg0; ctx.fillRect(0, 0, 1920, 1080); }
};

/* ------------------------------------------------------------------ lecture and chapters */
LP.chapterDefs = {};
LP.lecture = o => { LP.lec = Object.assign({ id: 'lecture', title: '', subtitle: '', author: '', chapters: [], scripts: [], voice: 'af_heart', speed: .95, lexicon: {}, pause: .35 }, o); return LP.lec; };
LP.chapter = (id, o, fn) => { if (typeof o === 'function') { fn = o; o = {}; } LP.chapterDefs[id] = Object.assign({ id, title: id }, o, { fn }); };
LP.buildChapter = (id, idx) => {
  const def = LP.chapterDefs[id]; if (!def) throw new Error(`chapter '${id}' is not defined (does chapters/${id}.js call LP.chapter('${id}', ...)?)`);
  const s = new Scene(LP.lec, def, idx); const prev = LP.scene; LP.scene = s;
  try { def.fn(s); s._finish(); } catch (e) { s.error = e; s.warn('SCRIPT ERROR: ' + (e.stack || e)); try { s._finish(); } catch (e2) { s.dur = s.t || 1; s.layout = 'error'; } } finally { LP.scene = prev; }
  s.id = id; s.title = def.title; return s;
};
LP.build = () => { let t = 0; const cs = LP.lec.chapters.map((id, i) => { const s = LP.buildChapter(id, i); s.offset = t; t += s.dur; return s; }); LP.built = { chapters: cs, dur: t }; return LP.built; };

/* captions: chunks of at most two lines with start and end times */
LP.captions = (scene, max = 84) => {
  const out = [];
  for (const b of scene.blocks) {
    const sents = LP.splitSentences(b.text); const chunks = [];
    for (const s of sents) { let c = s.c0; const T = b.text.slice(s.c0, s.c1); const parts = Math.max(1, Math.ceil(T.trim().length / max)); let rest = T, pos = s.c0; const target = Math.ceil(T.length / parts) + 4;
      while (rest.length > max) { let cut = -1; const lim = Math.min(max, target + 12); for (let i = lim; i > target * .55; i--) if (/[,;:]/.test(rest[i - 1]) && rest[i] === ' ') { cut = i; break; } if (cut < 0) for (let i = lim; i > 10; i--) if (rest[i] === ' ') { cut = i; break; } if (cut < 0) cut = max; chunks.push([pos, pos + cut]); pos += cut; rest = rest.slice(cut); }
      if (rest.trim()) chunks.push([pos, pos + rest.length]); }
    chunks.forEach(([a, e], i) => { const txt = b.text.slice(a, e).trim(); if (!txt) return; out.push({ t0: scene.charTime(b, a), t1: i === chunks.length - 1 ? b.t0 + b.lead + b.dur + .15 : scene.charTime(b, e), text: txt, block: b.i }); });
  }
  return out;
};
})(typeof globalThis !== 'undefined' ? globalThis : window);
