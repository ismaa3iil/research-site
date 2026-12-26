/* LP mobject library. Every constructor is LP.name(..., opts); every property in opts is animatable with
   LP.to(m, {...}) unless noted. Common properties: x, y, dx, dy, scale, rot, opacity, color, z, glow, fixed. */
(function (G) {
'use strict';
const LP = G.LP, U = LP.util, C = LP.C, g = LP.g, clamp = U.clamp, lerp = U.lerp, Mob = LP.Mob, Group = LP.Group;
const EM = g.EM, TAU = Math.PI * 2;
const col = LP.color;
const box = (w, h) => ({ l: -w / 2, t: -h / 2, r: w / 2, b: h / 2 });
const lum = c => { const v = U.parseHex(col(c)); return v ? (0.299 * v[0] + 0.587 * v[1] + 0.114 * v[2]) / 255 * v[3] + .08 * (1 - v[3]) : 0; };
LP.lum = lum;
const reg = (name, cls, make) => { LP[name] = make; LP[cls.name] = cls; };

/* ================================================================== Text */
class Text extends Mob {
  constructor(str, o) { super('text', { str: String(str), size: 40, weight: 400, font: 'sans', italic: false, anchor: 'c', align: null, maxWidth: 0, lineHeight: 0, bg: null, bgR: 12, pad: 0, cw: 0, ch: 0, bgStroke: null }, o); }
  lay(p) { return LP.layoutText(p.str, p); }
  textBox(p) { const L = this.lay(p); return LP.anchorBox(p.anchor, L.w, L.h, L.base); }
  localBox(p) { if (p.cw) return box(p.cw, p.ch || p.size * 1.5); const b = this.textBox(p); const q = p.bg || p.bgStroke ? (p.pad || p.size * .35) : 0; return { l: b.l - q, t: b.t - q * .7, r: b.r + q, b: b.b + q * .7 }; }
  drawTime() { return clamp(.35 + LP.wordCount(this.props.str) * .09, .5, 2.2); }
  baselineY() { const p = this.props, L = this.lay(p), b = this.textBox(p); return LP.toStage(this, 0, b.t + L.base)[1]; }
  draw(ctx, p) {
    const L = this.lay(p); let b = LP.anchorBox(p.anchor, L.w, L.h, L.base);
    if (p.bg || p.bgStroke) { const B = this.localBox(p); const a = ctx.globalAlpha; ctx.globalAlpha = a * clamp(p._draw * 2); g.panel(ctx, B.l, B.t, B.r - B.l, B.b - B.t, { r: p.bgR, fill: p.bg || null, stroke: p.bgStroke }); ctx.globalAlpha = a; }
    if (p.cw) { const al = p.align || 'center'; const x0 = al === 'left' ? -p.cw / 2 + (p.pad || 14) : al === 'right' ? p.cw / 2 - (p.pad || 14) - L.w : -L.w / 2; b = { l: x0, t: -L.h / 2, r: x0 + L.w, b: L.h / 2 }; }
    const tc = p.bg && lum(p.bg) > .6 ? C.bg0 : p.color;
    g.layout(ctx, L, { color: tc, reveal: p._draw, align: p.align || (/l/.test(p.anchor) ? 'left' : /r/.test(p.anchor) && p.anchor !== 'c' ? 'right' : 'center') }, b);
  }
}
reg('text', Text, (str, o = {}) => new Text(str, o));
/* change the words of a Text: fade out, swap, fade in */
LP.retext = (m, str, o = {}) => LP.anim(o.dur === undefined ? .6 : o.dur, (t0, D) => { LP.ensureOn(m, t0); LP.tween(m, '_fade', t0, D / 2, 0, { ease: 'in' }); LP.stepProp(m, 'str', t0 + D / 2, String(str)); LP.tween(m, '_fade', t0 + D / 2, D / 2, 1, { ease: 'out' }); }, [m]);
/* paragraph helper: LP.para('long text', {x, y, maxWidth}) */
LP.para = (str, o = {}) => new Text(str, Object.assign({ maxWidth: 1500, size: 36, align: 'left', anchor: 'c', lineHeight: 1.45 }, o));

/* ================================================================== Tex formulas */
class TexPart extends Mob {
  constructor(tex, name, ranges) { super('texpart', { x: 0, y: 0, color: null, tint: 0, tintColor: C.n, _on: 1 }, {}); this.isPart = true; this.parent = tex; this.name = name; this.ranges = ranges; this.everOn = true; this.isOn = true; }
  has(i) { for (const [a, b] of this.ranges) if (i >= a && i < b) return true; return false; }
  localBox(p, get) { const t = this.parent; return t.glyphBox(t.props, this.ranges); }
  tweenHook(k, t0, dur, to, o) { if (k !== 'color') return false; if (to === null) { LP.tween(this, 'tint', t0, dur, 0, o); return true; } LP.stepProp(this, 'tintColor', t0, to); if (this.props.tint < .999) LP.tween(this, 'tint', t0, dur, 1, o); else { this._seg('tintColor', { t0, t1: t0 + dur, to, ease: LP.ease.smooth }); this.props.tintColor = to; } return true; }
  draw() { }
}
class Tex extends Mob {
  constructor(src, o) { super('tex', { src: String(src).trim(), size: 56, anchor: 'c' }, o); this.isPartHost = true; this.ownDraw = true; this.children = []; this.partByName = {}; this.gmap = null; }
  item(p) { return LP.texItem((p || this.props).src); }
  geo(p) { const it = this.item(p), k = p.size / EM; const w = it.w * k, h = (it.asc + it.desc) * k; const b = LP.anchorBox(p.anchor, w, h, it.asc * k); return { it, k, ox: b.l, oy: b.t + it.asc * k, b }; }
  localBox(p) { return this.geo(p).b; }
  glyphBox(p, ranges) { const { it, k, ox, oy } = this.geo(p); let l = 1e9, t = 1e9, r = -1e9, b = -1e9; for (const [a, e] of ranges) for (let i = a; i < e && i < it.glyphs.length; i++) { const q = it.glyphs[i], bb = q.b; l = Math.min(l, ox + (q.x + bb[0]) * k); r = Math.max(r, ox + (q.x + bb[2]) * k); t = Math.min(t, oy + (q.y + bb[1]) * k); b = Math.max(b, oy + (q.y + bb[3]) * k); } if (l > r) return { l: 0, t: 0, r: 0, b: 0 }; return { l, t, r, b }; }
  drawTime() { return clamp(.5 + this.item().glyphs.length * .045, .7, 2.4); }
  has(name) { return !!this.item().parts[name]; }
  /* a named part (\pt{name}{...} in the source), or a glyph range [i0, i1) */
  part(name) {
    const key = Array.isArray(name) ? name.join('-') : name; if (this.partByName[key]) return this.partByName[key];
    const it = this.item(); let ranges = Array.isArray(name) ? [name] : it.parts[name];
    if (!ranges) { if (!it.missing) (LP.scene ? LP.scene.warn.bind(LP.scene) : console.warn)(`formula has no part '${name}': ${this.props.src}`); ranges = []; }
    const P = new TexPart(this, key, ranges); const B = P.localBox(); P.pivot = { x: (B.l + B.r) / 2, y: (B.t + B.b) / 2 }; this.children.push(P); this.partByName[key] = P; this.gmap = null; this.ver++; return P;
  }
  parts(...names) { return names.flat().map(n => this.part(n)); }
  baselineY() { return LP.toStage(this, 0, this.geo(this.props).oy)[1]; }
  draw(ctx, p, t) {
    const { it, k, ox, oy } = this.geo(p); if (it.missing) { ctx.save(); ctx.translate(ox, oy); g.texItem(ctx, it, p.size, p.color, p._draw); ctx.restore(); return; }
    const n = it.glyphs.length; if (!this.gmap || this.gmap.length !== n) { this.gmap = new Array(n).fill(null); const ps = this.children.slice().sort((a, b) => b.ranges.reduce((s, r) => s + r[1] - r[0], 0) - a.ranges.reduce((s, r) => s + r[1] - r[0], 0)); for (const P of ps) for (const [a, e] of P.ranges) for (let i = a; i < e && i < n; i++) this.gmap[i] = P; }
    const pp = new Map(); for (const P of this.children) pp.set(P, P.at(t)); const A = ctx.globalAlpha; const W = p._draw;
    for (let i = 0; i < n; i++) {
      const gl = it.glyphs[i]; let w = W >= 1 ? 1 : U.stag(W, i, n, 5); const P = this.gmap[i]; let c = gl.col || p.color, a = 1; let q = null;
      if (P) { q = pp.get(P); a = clamp(q.opacity) * clamp(q._fade) * (q._on ? 1 : 0); if (a <= .003) continue; w = Math.min(w, q._draw); if (q.tint > 0) c = U.mix(c, q.tintColor, q.tint); }
      if (w <= 0) continue; ctx.save(); ctx.globalAlpha = A * a;
      if (q) { const pv = P.pivot; ctx.translate(pv.x + q.x + q.dx, pv.y + q.y + q.dy); if (q.scale !== 1) ctx.scale(q.scale, q.scale); if (q.rot) ctx.rotate(q.rot); ctx.translate(-pv.x, -pv.y); if (q.glow > 0) { ctx.shadowColor = U.rgba(c, .9); ctx.shadowBlur = q.glow; } }
      ctx.translate(ox + gl.x * k, oy + gl.y * k); ctx.scale(k, k); g.glyph(ctx, gl, c, w, k); ctx.restore();
    }
  }
}
reg('tex', Tex, (src, o = {}) => new Tex(src, o));
/* a column of formulas aligned on their \pt{eq}{=} parts (or centred): LP.derivation(['a=b', 'b=c'], {x, y, gap}) */
LP.derivation = (srcs, o = {}) => LP.column(srcs.map(s => typeof s === 'string' ? LP.tex(s, { size: o.size || 52 }) : s), Object.assign({ gap: 34, align: 'eq' }, o));

/* stage-space glyph list of a Tex at time t (for morphs) */
const glyphWorld = (m, t) => { const p = m.at(t); const { it, k, ox, oy } = m.geo(p); const s = LP.scaleOf(m, t); return it.glyphs.map((q, i) => { const [X, Y] = LP.toStage(m, ox + q.x * k, oy + q.y * k, t); return { q, X, Y, s: k * s, c: q.col || p.color, i }; }); };
class Morph extends Mob {
  constructor(a, b, o) { super('morph', { u: 0, x: 0, y: 0, fixed: a.base.fixed, z: Math.max(a.base.z, b.base.z) }, {}); this.a = a; this.b = b; this.o = o; this.refs = [a, b]; this.pairs = null; this.localBox = () => null; }
  match() {
    const A = this.a.item().glyphs, B = this.b.item().glyphs, o = this.o, usedA = new Set(), pairs = [], inB = new Set();
    const pa = this.a.item().parts, pb = this.b.item().parts; const map = Object.assign({}, o.map || {}); if (o.matchParts !== false) for (const k in pb) if (pa[k] && !(k in map)) map[k] = k;
    const idx = (rs) => { const o2 = []; for (const [x, y] of rs) for (let i = x; i < y; i++) o2.push(i); return o2; };
    for (const ka in map) { const ia = idx(pa[ka] || []), ib = idx(pb[map[ka]] || []); const free = ia.slice(); for (const j of ib) { if (inB.has(j)) continue; let best = -1; for (let q = 0; q < free.length; q++) if (!usedA.has(free[q]) && A[free[q]].id === B[j].id) { best = free[q]; break; } if (best < 0 && o.loose !== false) for (const q of free) if (!usedA.has(q)) { best = q; break; } if (best >= 0) { usedA.add(best); inB.add(j); pairs.push([best, j]); } } }
    if (!o.strict) for (let j = 0; j < B.length; j++) { if (inB.has(j)) continue; let best = -1, bd = 1e9; for (let i = 0; i < A.length; i++) if (!usedA.has(i) && A[i].id === B[j].id) { const d = Math.abs(i / Math.max(1, A.length) - j / Math.max(1, B.length)); if (d < bd) { bd = d; best = i; } } if (best >= 0) { usedA.add(best); inB.add(j); pairs.push([best, j]); } }
    this.pairs = pairs; this.onlyA = A.map((_, i) => i).filter(i => !usedA.has(i)); this.onlyB = B.map((_, j) => j).filter(j => !inB.has(j));
  }
  draw(ctx, p, t) {
    if (!this.pairs) this.match(); const u = p.u, e = LP.ease.smooth(u); const GA = glyphWorld(this.a, t), GB = glyphWorld(this.b, t); const A0 = ctx.globalAlpha; const arc = this.o.arc || 0;
    const put = (gw, X, Y, s, c, al) => { if (al <= .003) return; ctx.save(); ctx.globalAlpha = A0 * al; ctx.translate(X, Y); ctx.scale(s, s); g.glyph(ctx, gw.q, c, 1, s); ctx.restore(); };
    for (const [i, j] of this.pairs) { const a = GA[i], b = GB[j]; const h = arc * Math.sin(Math.PI * e) * (i % 2 ? 1 : -1) * 0; put(b, lerp(a.X, b.X, e), lerp(a.Y, b.Y, e) - arc * Math.sin(Math.PI * e), lerp(a.s, b.s, e), U.mix(a.c, b.c, e), 1); }
    for (const i of this.onlyA) put(GA[i], GA[i].X, GA[i].Y, GA[i].s, GA[i].c, clamp(1 - u * 2.2));
    for (const j of this.onlyB) put(GB[j], GB[j].X, GB[j].Y + (1 - e) * 10, GB[j].s, GB[j].c, clamp(u * 2.2 - 1.1));
  }
}
LP.Morph = Morph;
/* LP.morph(a, b, {dur, map:{partOfA: partOfB}, strict, arc}): a's glyphs fly to their places in b; b stays */
LP.morph = (a, b, o = {}) => LP.anim(o.dur === undefined ? 1.3 : o.dur, (t0, D) => { const m = new Morph(a, b, o); LP.ensureOn(m, t0); LP.tween(m, 'u', t0, D, 1, { from: 0, ease: 'linear' }); LP.turnOff(m, t0 + D); if (a.isOn) LP.turnOff(a, t0); LP.ensureOn(b, t0 + D); LP.stepProp(b, '_fade', t0 + D, 1); if (b.props._draw !== 1) LP.stepProp(b, '_draw', t0 + D, 1); }, [a, b]);
LP.transform = LP.morph;

/* ================================================================== shapes */
class Rect extends Mob {
  constructor(o) { super('rect', { w: 200, h: 120, r: 14, fill: null, stroke: undefined, width: 3, dash: null }, o); if (this.base.stroke === undefined) this.base.stroke = this.props.stroke = this.base.color; }
  localBox(p) { const q = (p.stroke ? p.width / 2 : 0); return { l: -p.w / 2 - q, t: -p.h / 2 - q, r: p.w / 2 + q, b: p.h / 2 + q }; }
  draw(ctx, p) {
    const d = p._draw; const st = p.stroke ? col(p.stroke) : null; g.rrect(ctx, -p.w / 2, -p.h / 2, p.w, p.h, p.r);
    if (p.fill) { const a = ctx.globalAlpha; ctx.globalAlpha = a * clamp(d * 1.6 - .4); ctx.fillStyle = col(p.fill); ctx.fill(); ctx.globalAlpha = a; }
    if (st) { ctx.strokeStyle = st; ctx.lineWidth = p.width; if (d < 1) { const per = 2 * (p.w + p.h); ctx.setLineDash([per * d, per]); } else if (p.dash) ctx.setLineDash(p.dash); ctx.stroke(); ctx.setLineDash([]); }
  }
}
reg('rect', Rect, (o = {}) => new Rect(o));
class Circle extends Mob {
  constructor(o) { super('circle', { r: 80, fill: null, stroke: undefined, width: 3, a0: -Math.PI / 2, sweep: TAU, dash: null }, o); if (this.base.stroke === undefined) this.base.stroke = this.props.stroke = this.base.color; }
  localBox(p) { const q = p.r + (p.stroke ? p.width / 2 : 0); return box(2 * q, 2 * q); }
  draw(ctx, p) {
    const d = p._draw; if (p.fill) { const a = ctx.globalAlpha; ctx.globalAlpha = a * clamp(d * 1.6 - .4); ctx.beginPath(); if (p.sweep < TAU - 1e-6) ctx.moveTo(0, 0); ctx.arc(0, 0, p.r, p.a0, p.a0 + p.sweep); ctx.closePath(); ctx.fillStyle = col(p.fill); ctx.fill(); ctx.globalAlpha = a; }
    if (p.stroke) { ctx.beginPath(); ctx.arc(0, 0, p.r, p.a0, p.a0 + p.sweep * d); ctx.strokeStyle = col(p.stroke); ctx.lineWidth = p.width; ctx.lineCap = 'round'; if (p.dash) ctx.setLineDash(p.dash); ctx.stroke(); ctx.setLineDash([]); }
  }
}
reg('circle', Circle, (o = {}) => new Circle(o));
class Dot extends Mob {
  constructor(o) { super('dot', { r: 10, glow: 0, halo: 0, label: null, labelSize: 30, labelDir: 'up' }, o); this.drawTime = () => .4; }
  localBox(p) { return box(2 * p.r, 2 * p.r); }
  draw(ctx, p) { const r = p.r * (p._draw < 1 ? LP.ease.outBack(p._draw) : 1); if (r <= 0) return; g.dot(ctx, 0, 0, r, p.color, p.halo); if (p.label !== null) { const off = { up: [0, -p.r - p.labelSize * .7], down: [0, p.r + p.labelSize * .7], left: [-p.r - 10, 0], right: [p.r + 10, 0] }[p.labelDir]; g.text(ctx, String(p.label), off[0], off[1], { size: p.labelSize, color: p.color, anchor: p.labelDir === 'left' ? 'r' : p.labelDir === 'right' ? 'l' : 'c', alpha: clamp(p._draw) }); } }
}
reg('dot', Dot, (o = {}) => new Dot(o));

/* endpoints may be points [x,y] or mobjects (then the segment starts on their box border) */
const borderPt = (bx, toward, gap) => { const dx = toward[0] - bx.cx, dy = toward[1] - bx.cy; if (!dx && !dy) return [bx.cx, bx.cy]; const sx = dx ? (bx.w / 2 + gap) / Math.abs(dx) : 1e9, sy = dy ? (bx.h / 2 + gap) / Math.abs(dy) : 1e9; const s = Math.min(sx, sy, 1); return [bx.cx + dx * s, bx.cy + dy * s]; };
const ends = (a, b, gap) => { const A = Array.isArray(a) ? null : LP.toBox(a), B = Array.isArray(b) ? null : LP.toBox(b); const ca = A ? [A.cx, A.cy] : a, cb = B ? [B.cx, B.cy] : b; return [A ? borderPt(A, cb, gap) : ca, B ? borderPt(B, ca, gap) : cb]; };
LP.ends = ends;
class Line extends Mob {
  constructor(o) { super('line', { x: 0, y: 0, x1: 0, y1: 0, x2: 100, y2: 0, width: 4, dash: null, head: 0, both: false, cap: 'round', from: 0 }, o); this.linearDraw = false; }
  localBox(p) { const q = Math.max(p.width, p.head || 0); return { l: Math.min(p.x1, p.x2) - q, t: Math.min(p.y1, p.y2) - q, r: Math.max(p.x1, p.x2) + q, b: Math.max(p.y1, p.y2) + q }; }
  drawTime() { return clamp(Math.hypot(this.props.x2 - this.props.x1, this.props.y2 - this.props.y1) / 900, .4, 1.2); }
  draw(ctx, p) { const d = p._draw, f = p.from; const x1 = lerp(p.x1, p.x2, f), y1 = lerp(p.y1, p.y2, f); const x2 = lerp(p.x1, p.x2, Math.max(f, d)), y2 = lerp(p.y1, p.y2, Math.max(f, d)); if (this.type === 'arrow') g.arrow(ctx, x1, y1, x2, y2, { color: p.color, width: p.width, head: p.head || undefined, both: p.both, dash: p.dash }); else g.line(ctx, x1, y1, x2, y2, { color: p.color, width: p.width, dash: p.dash, cap: p.cap }); }
}
LP.Line = Line;
LP.line = (a, b, o = {}) => { if (!Array.isArray(a) && !(a instanceof Mob) && a) return new Line(a); const [p, q] = ends(a, b, o.gap === undefined ? 0 : o.gap); return new Line(Object.assign({ x1: p[0], y1: p[1], x2: q[0], y2: q[1] }, o)); };
LP.arrow = (a, b, o = {}) => { let m; if (!Array.isArray(a) && !(a instanceof Mob) && a) m = new Line(Object.assign({}, a)); else { const [p, q] = ends(a, b, o.gap === undefined ? 14 : o.gap); m = new Line(Object.assign({ x1: p[0], y1: p[1], x2: q[0], y2: q[1] }, o)); } m.type = 'arrow'; return m; };
class Curve extends Mob {
  constructor(o) { super('curve', { x: 0, y: 0, x1: 0, y1: 0, x2: 200, y2: 0, bend: .35, width: 4, head: undefined, dash: null }, o); }
  ctrl(p) { const mx = (p.x1 + p.x2) / 2, my = (p.y1 + p.y2) / 2, dx = p.x2 - p.x1, dy = p.y2 - p.y1; return [mx - dy * p.bend, my + dx * p.bend]; }
  localBox(p) { const c = this.ctrl(p); const pts = [[p.x1, p.y1], g.quad([p.x1, p.y1], c, [p.x2, p.y2], .5), [p.x2, p.y2]]; return { l: Math.min(...pts.map(q => q[0])) - 10, r: Math.max(...pts.map(q => q[0])) + 10, t: Math.min(...pts.map(q => q[1])) - 10, b: Math.max(...pts.map(q => q[1])) + 10 }; }
  draw(ctx, p) { g.curve(ctx, [p.x1, p.y1], this.ctrl(p), [p.x2, p.y2], p._draw, { color: p.color, width: p.width, head: p.head, dash: p.dash }); }
}
LP.Curve = Curve;
/* curved arrow; bend > 0 bulges to the left of the direction of travel */
LP.curvedArrow = (a, b, o = {}) => { const [p, q] = ends(a, b, o.gap === undefined ? 14 : o.gap); return new Curve(Object.assign({ x1: p[0], y1: p[1], x2: q[0], y2: q[1] }, o)); };
class Poly extends Mob {
  constructor(pts, o) { super('poly', { x: 0, y: 0, pts, closed: false, fill: null, width: 4, dash: null, join: 'round' }, o); }
  localBox(p) { const xs = p.pts.map(q => q[0]), ys = p.pts.map(q => q[1]); return { l: Math.min(...xs) - p.width, r: Math.max(...xs) + p.width, t: Math.min(...ys) - p.width, b: Math.max(...ys) + p.width }; }
  draw(ctx, p) { if (p.fill && p.closed) { const a = ctx.globalAlpha; ctx.globalAlpha = a * clamp(p._draw * 1.5 - .5); g.poly(ctx, p.pts, 1, true); ctx.fillStyle = col(p.fill); ctx.fill(); ctx.globalAlpha = a; } g.poly(ctx, p.pts, p._draw, p.closed); ctx.strokeStyle = p.color; ctx.lineWidth = p.width; ctx.lineJoin = p.join; ctx.lineCap = 'round'; if (p.dash) ctx.setLineDash(p.dash); if (p.width) ctx.stroke(); ctx.setLineDash([]); }
}
reg('poly', Poly, (pts, o = {}) => new Poly(pts, o));

/* brace along a side of a target (mobject, box or [x1,y1,x2,y2]) with an optional label */
class Brace extends Mob {
  constructor(o) { super('brace', { x: 0, y: 0, x1: 0, y1: 0, x2: 200, y2: 0, depth: 22, width: 3.2, label: null, labelSize: 36, labelColor: null, labelGap: 14 }, o); }
  geom(p) { const dx = p.x2 - p.x1, dy = p.y2 - p.y1, L = Math.hypot(dx, dy) || 1; return { dx, dy, L, nx: dy / L, ny: -dx / L }; }
  labelPos(p) { const q = this.geom(p); const mx = (p.x1 + p.x2) / 2, my = (p.y1 + p.y2) / 2; const L = p.label ? LP.layoutText(p.label, { size: p.labelSize }) : { w: 0, h: 0 }; const ext = Math.abs(q.nx) * L.w / 2 + Math.abs(q.ny) * L.h / 2; const dd = p.depth + p.labelGap + ext; return [mx + q.nx * dd, my + q.ny * dd, L]; }
  localBox(p) { const q = this.geom(p); const pts = [[p.x1, p.y1], [p.x2, p.y2], [p.x1 + q.nx * p.depth, p.y1 + q.ny * p.depth], [p.x2 + q.nx * p.depth, p.y2 + q.ny * p.depth]]; let b = { l: Math.min(...pts.map(z => z[0])), r: Math.max(...pts.map(z => z[0])), t: Math.min(...pts.map(z => z[1])), b: Math.max(...pts.map(z => z[1])) }; if (p.label) { const [lx, ly, L] = this.labelPos(p); b = { l: Math.min(b.l, lx - L.w / 2), r: Math.max(b.r, lx + L.w / 2), t: Math.min(b.t, ly - L.h / 2), b: Math.max(b.b, ly + L.h / 2) }; } return b; }
  draw(ctx, p) {
    const q = this.geom(p), d = p.depth, u = p._draw; const P = (s, h) => [p.x1 + q.dx * s + q.nx * h, p.y1 + q.dy * s + q.ny * h];
    const pts = []; const N = 60; for (let i = 0; i <= N; i++) { const s = i / N; const e = Math.min(s, 1 - s) * 2; const prof = s < .5 ? s : 1 - s; let h = d * .5 * (1 - Math.pow(1 - Math.min(1, prof * q.L / (d * 1.2)), 3)); if (Math.abs(s - .5) < 22 / q.L) h += d * .5 * (1 - Math.abs(s - .5) * q.L / 22); pts.push(P(s, h)); }
    const half = Math.floor(N / 2); const k = Math.round(half * u); ctx.strokeStyle = p.color; ctx.lineWidth = p.width; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    g.poly(ctx, pts.slice(half - k, half + k + 1), 1); ctx.stroke();
    if (p.label) { const [lx, ly] = this.labelPos(p); g.text(ctx, p.label, lx, ly, { size: p.labelSize, color: p.labelColor || p.color, alpha: clamp(u * 2 - 1) }); }
  }
}
LP.Brace = Brace;
LP.brace = (target, o = {}) => { const side = o.side || 'below', gap = o.gap === undefined ? 12 : o.gap; let x1, y1, x2, y2; if (Array.isArray(target) && target.length === 4) [x1, y1, x2, y2] = target; else { const b = LP.toBox(target); if (side === 'below') [x1, y1, x2, y2] = [b.r, b.b + gap, b.l, b.b + gap]; else if (side === 'above') [x1, y1, x2, y2] = [b.l, b.t - gap, b.r, b.t - gap]; else if (side === 'left') [x1, y1, x2, y2] = [b.l - gap, b.b, b.l - gap, b.t]; else [x1, y1, x2, y2] = [b.r + gap, b.t, b.r + gap, b.b]; }
  const m = new Brace(Object.assign({ x1, y1, x2, y2 }, o)); if (o.color === undefined) m.set({ color: C.text }); return o.follow && target instanceof Mob ? LP.follow(m, target) : m; };
/* make a decoration follow a moving target (binds dx, dy to the motion of the target's box centre) */
LP.follow = (m, target) => { if (!(target instanceof Mob)) return m; const b0 = target.box(); const at = t => { const b = target.boxAt(t); return b && (b.w || b.h) ? b : b0; }; return m.bind({ dx: t => at(t).cx - b0.cx, dy: t => at(t).cy - b0.cy }); };
const fol = (m, target, o) => o.follow === false ? m : LP.follow(m, target);
/* frame around a target; LP.surround(m, {pad, color, r}) */
LP.surround = (target, o = {}) => { const b = LP.toBox(target), pad = o.pad === undefined ? 16 : o.pad; return fol(new Rect(Object.assign({ x: b.cx, y: b.cy, w: b.w + 2 * pad, h: b.h + 2 * pad, r: 12, color: C.n, width: 3.5 }, o)), target, o); };
/* soft marker behind a target */
LP.highlight = (target, o = {}) => { const b = LP.toBox(target), pad = o.pad === undefined ? 12 : o.pad; const c = col(o.color || C.n); return fol(new Rect(Object.assign({ x: b.cx, y: b.cy, w: b.w + 2 * pad, h: b.h + 2 * pad, r: 10, fill: U.rgba(c, .18), stroke: U.rgba(c, .55), width: 2, z: -1 }, o, { color: c })), target, o); };
LP.underline = (target, o = {}) => { const b = LP.toBox(target); const y = b.b + (o.gap === undefined ? 10 : o.gap); return fol(new Line(Object.assign({ x1: b.l, y1: y, x2: b.r, y2: y, color: C.n, width: 4 }, o)), target, o); };
/* crossing out */
LP.cross = (target, o = {}) => { const b = LP.toBox(target); return fol(new Line(Object.assign({ x1: b.l - 6, y1: b.b + 4, x2: b.r + 6, y2: b.t - 4, color: C.bad, width: 5 }, o)), target, o); };

/* ================================================================== number line */
class NumberLine extends Mob {
  constructor(o) { super('numberline', { len: 1400, min: 0, max: 10, step: 1, labelStep: null, labels: true, size: 30, width: 3, tick: 14, color: C.dim, labelColor: C.text, arrow: true, fmt: null, minor: 0 }, o); }
  lx(v, p = this.props) { return -p.len / 2 + (v - p.min) / (p.max - p.min) * p.len; }
  p(v) { return LP.toStage(this, this.lx(v), 0); }
  localBox(p) { return { l: -p.len / 2 - 10, r: p.len / 2 + 24, t: -p.tick - 4, b: p.tick + (p.labels ? p.size * 1.6 : 4) }; }
  draw(ctx, p) {
    const d = p._draw; ctx.globalAlpha *= 1; g.line(ctx, -p.len / 2, 0, -p.len / 2 + p.len * d, 0, { color: p.color, width: p.width });
    if (p.arrow && d > .9) g.head(ctx, p.len / 2 + 20, 0, 0, 18, p.color);
    const st = p.step, n = Math.floor((p.max - p.min) / st); if (n > 400) return; const ls = p.labelStep || st; const A = ctx.globalAlpha;
    for (let v = Math.ceil(p.min / st) * st; v <= p.max + 1e-9; v += st) { const x = this.lx(v, p); const u = clamp(d * 1.4 - (x + p.len / 2) / p.len * .9); if (u <= 0) continue; ctx.globalAlpha = A * u; g.line(ctx, x, -p.tick / 2, x, p.tick / 2, { color: p.color, width: 2.5 }); const lab = Math.abs(v / ls - Math.round(v / ls)) < 1e-6; if (p.labels && lab) g.text(ctx, p.fmt ? p.fmt(v) : U.fmt(+v.toFixed(6), (String(st).split('.')[1] || '').length), x, p.tick / 2 + p.size * .85, { size: p.size, color: p.labelColor }); }
    ctx.globalAlpha = A;
  }
}
reg('numberLine', NumberLine, (o = {}) => new NumberLine(o));

/* ================================================================== axes and plots */
const sup = k => String(k).split('').map(c => ({ '-': '\u207b', 0: '\u2070', 1: '\u00b9', 2: '\u00b2', 3: '\u00b3', 4: '\u2074', 5: '\u2075', 6: '\u2076', 7: '\u2077', 8: '\u2078', 9: '\u2079' }[c] || c)).join('');
U.sup = sup;
const niceStep = (span, n) => { const r = span / n, p = Math.pow(10, Math.floor(Math.log10(r))); const m = r / p; return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p; };
U.niceStep = niceStep;
class Axes extends Group {
  constructor(o) { super([], Object.assign({ x: 960, y: 560 }, o), 'axes', { w: 1300, h: 640, xr: [0, 10], yr: [0, 10], xlog: false, ylog: false, xstep: null, ystep: null, xlabel: '', ylabel: '', size: 28, grid: true, color: C.dim, xfmt: null, yfmt: null, ticks: true }); this.pivot = { x: 0, y: 0 }; }
  _f(v, r, log) { return log ? (Math.log10(Math.max(v, 1e-300)) - Math.log10(r[0])) / (Math.log10(r[1]) - Math.log10(r[0])) : (v - r[0]) / (r[1] - r[0]); }
  lx(X, p = this.props) { return -p.w / 2 + this._f(X, p.xr, p.xlog) * p.w; }
  ly(Y, p = this.props) { return p.h / 2 - this._f(Y, p.yr, p.ylog) * p.h; }
  /* stage point of data (X, Y) */
  p(X, Y) { return LP.toStage(this, this.lx(X), this.ly(Y)); }
  localBox(p) { return { l: -p.w / 2 - p.size * 3.2, t: -p.h / 2 - p.size * 1.2, r: p.w / 2 + p.size * 1.2, b: p.h / 2 + p.size * 2.6 }; }
  ticks(r, log, step, n) { const o = []; if (log) { for (let e = Math.ceil(Math.log10(r[0]) - 1e-9); e <= Math.log10(r[1]) + 1e-9; e++) o.push(Math.pow(10, e)); return o; } const s = step || niceStep(r[1] - r[0], n); for (let v = Math.ceil(r[0] / s - 1e-9) * s; v <= r[1] + 1e-9 * s; v += s) o.push(+v.toPrecision(12)); return o; }
  fmtTick(v, log, f) { if (f) return f(v); if (log) { const e = Math.round(Math.log10(v)); return e === 0 ? '1' : e === 1 ? '10' : '10' + sup(e); } return U.fmt(v, Math.abs(v) < 1 && v !== 0 ? Math.min(4, Math.max(0, -Math.floor(Math.log10(Math.abs(v)) - 1e-9))) : 0); }
  draw(ctx, p, t, env) {
    const d = p._draw, w = p.w, h = p.h, A = ctx.globalAlpha; const xt = this.ticks(p.xr, p.xlog, p.xstep, 8), yt = this.ticks(p.yr, p.ylog, p.ystep, 5);
    if (p.grid) { ctx.globalAlpha = A * .35 * clamp(d * 2 - 1); for (const v of yt) { const y = this.ly(v, p); if (y < -h / 2 - 1 || y > h / 2 + 1) continue; g.line(ctx, -w / 2, y, w / 2, y, { color: C.faint, width: 1.5 }); } for (const v of xt) { const x = this.lx(v, p); if (x < -w / 2 - 1 || x > w / 2 + 1) continue; g.line(ctx, x, -h / 2, x, h / 2, { color: C.faint, width: 1.5 }); } ctx.globalAlpha = A; }
    g.line(ctx, -w / 2, h / 2, -w / 2 + (w + 20) * d, h / 2, { color: p.color, width: 3 }); g.line(ctx, -w / 2, h / 2, -w / 2, h / 2 - (h + 20) * d, { color: p.color, width: 3 });
    if (p.ticks) { ctx.globalAlpha = A * clamp(d * 2 - 1); for (const v of xt) { const x = this.lx(v, p); if (x < -w / 2 - 1 || x > w / 2 + 1) continue; g.line(ctx, x, h / 2 - 6, x, h / 2 + 6, { color: p.color, width: 2.5 }); g.text(ctx, this.fmtTick(v, p.xlog, p.xfmt), x, h / 2 + p.size * 1.05, { size: p.size, color: C.dim }); }
      for (const v of yt) { const y = this.ly(v, p); if (y < -h / 2 - 1 || y > h / 2 + 1) continue; g.line(ctx, -w / 2 - 6, y, -w / 2 + 6, y, { color: p.color, width: 2.5 }); g.text(ctx, this.fmtTick(v, p.ylog, p.yfmt), -w / 2 - 14, y, { size: p.size, color: C.dim, anchor: 'r' }); } }
    if (p.xlabel) g.text(ctx, p.xlabel, w / 2, h / 2 + p.size * 2.2, { size: p.size * 1.1, color: C.text, anchor: 'r' });
    if (p.ylabel) g.text(ctx, p.ylabel, -w / 2, -h / 2 - p.size * .9, { size: p.size * 1.1, color: C.text, anchor: 'l' });
    ctx.globalAlpha = A; ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 - 30, -h / 2 - 40, w + 60, h + 50 + 30); ctx.clip(); super.draw(ctx, p, t, env); ctx.restore();
  }
  plot(fn, o = {}) { const m = new Plot(this, fn, o); this.add(m); return m; }
  scatter(pts, o = {}) { const m = new Scatter(this, pts, o); this.add(m); return m; }
  bars(data, o = {}) { const m = new AxBars(this, data, o); this.add(m); return m; }
  /* histogram; on a log x-axis the bins are geometric (o.log overrides) */
  hist(values, o = {}) { const lg = o.log === undefined ? this.props.xlog : o.log; const T = lg ? Math.log10 : (v => v), Ti = lg ? (v => Math.pow(10, v)) : (v => v); const lo = T(o.range ? o.range[0] : Math.min(...values)), hi = T(o.range ? o.range[1] : Math.max(...values)), nb = o.bins || 20, bw = (hi - lo) / nb; const cnt = new Array(nb).fill(0); for (const v of values) { const i = Math.min(nb - 1, Math.floor((T(v) - lo) / bw)); if (i >= 0) cnt[i]++; } const g = bw * .04; return this.bars(cnt.map((c, i) => ({ x: Ti(lo + (i + .5) * bw), x0: Ti(lo + i * bw + g), x1: Ti(lo + (i + 1) * bw - g), y: c })), o); }
  series(pts, o = {}) { return this.plot(null, Object.assign({ pts }, o)); }
}
reg('axes', Axes, (o = {}) => new Axes(o));
class Plot extends Mob {
  constructor(ax, fn, o) { super('plot', { x: 0, y: 0, width: 4, color: C.L, samples: 240, x0: null, x1: null, dash: null, fill: null, pts: null, k: 1 }, o); this.ax = ax; this.fn = fn; this.localBox = (p) => { const q = ax.props; return box(q.w, q.h); }; }
  drawTime() { return 1.4; }
  points(p, a) { if (p.pts) return p.pts.map(q => [this.ax.lx(q[0], a), this.ax.ly(q[1], a)]); const x0 = p.x0 === null ? a.xr[0] : p.x0, x1 = p.x1 === null ? a.xr[1] : p.x1, o = []; for (let i = 0; i <= p.samples; i++) { let X = a.xlog ? Math.pow(10, lerp(Math.log10(x0), Math.log10(x1), i / p.samples)) : lerp(x0, x1, i / p.samples); const Y = this.fn(X, p); if (!isFinite(Y)) continue; o.push([this.ax.lx(X, a), clamp(this.ax.ly(Y, a), -a.h * 2, a.h * 2)]); } return o; }
  draw(ctx, p, t) { const a = this.ax.at(t), pts = this.points(p, a); if (pts.length < 2) return; if (p.fill) { const A = ctx.globalAlpha; ctx.globalAlpha = A * clamp(p._draw * 2 - 1); const n = Math.max(2, Math.round(pts.length * p._draw)); const q = pts.slice(0, n); ctx.beginPath(); ctx.moveTo(q[0][0], a.h / 2); for (const z of q) ctx.lineTo(z[0], z[1]); ctx.lineTo(q[q.length - 1][0], a.h / 2); ctx.closePath(); ctx.fillStyle = col(p.fill); ctx.fill(); ctx.globalAlpha = A; } const e = g.poly(ctx, pts, p._draw); ctx.strokeStyle = p.color; ctx.lineWidth = p.width; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; if (p.dash) ctx.setLineDash(p.dash); ctx.stroke(); ctx.setLineDash([]); if (p._draw < 1 && e) g.dot(ctx, e[0], e[1], p.width * 1.6, p.color, 1); }
}
LP.Plot = Plot;
class Scatter extends Mob {
  constructor(ax, pts, o) { super('scatter', { x: 0, y: 0, r: 7, color: C.n, pts }, o); this.ax = ax; this.localBox = () => { const q = ax.props; return box(q.w, q.h); }; }
  drawTime() { return clamp(this.props.pts.length * .02, .6, 2.5); }
  draw(ctx, p, t) { const a = this.ax.at(t), n = p.pts.length; for (let i = 0; i < n; i++) { const q = p.pts[i]; const u = p._draw >= 1 ? 1 : U.stag(p._draw, i, n, Math.max(1, n / 8)); if (u <= 0) continue; const r = (q[3] || p.r) * LP.ease.outBack(u); g.dot(ctx, this.ax.lx(q[0], a), this.ax.ly(q[1], a), Math.max(0, r), q[2] || p.color); } }
}
LP.Scatter = Scatter;
class AxBars extends Mob {
  constructor(ax, data, o) { const d = data.map((q, i) => typeof q === 'number' ? { x: i + 1, y: q } : q); super('axbars', { x: 0, y: 0, color: C.base, width: .7, vals: d.map(q => q.y), labels: false, size: 26 }, o); this.data = d; this.ax = ax; this.localBox = () => { const q = ax.props; return box(q.w, q.h); }; }
  drawTime() { return 1.2; }
  draw(ctx, p, t) { const a = this.ax.at(t), n = this.data.length, base = a.ylog ? a.yr[0] : Math.max(a.yr[0], 0); for (let i = 0; i < n; i++) { const q = this.data[i]; const u = p._draw >= 1 ? 1 : LP.ease.smooth(U.stag(p._draw, i, n, Math.max(1, n / 5))); if (u <= 0) continue; const v = p.vals[i]; const top = a.ylog ? Math.pow(10, lerp(Math.log10(base), Math.log10(Math.max(v, base)), u)) : base + (v - base) * u; const x0 = this.ax.lx(q.x0 !== undefined ? q.x0 : q.x - p.width / 2, a), x1 = this.ax.lx(q.x1 !== undefined ? q.x1 : q.x + p.width / 2, a), y0 = this.ax.ly(base, a), y1 = this.ax.ly(top, a); const c = col(q.color || p.color); ctx.fillStyle = c; g.rrect(ctx, x0, Math.min(y0, y1), x1 - x0, Math.abs(y1 - y0), Math.min(6, (x1 - x0) / 4)); ctx.fill(); if (p.labels && u > .95) g.text(ctx, U.fmt(v), (x0 + x1) / 2, y1 - p.size * .7, { size: p.size, color: c }); } }
}
LP.AxBars = AxBars;

/* stand-alone bar chart (vertical or horizontal), values animatable via m.to({vals:[...]}) */
class BarChart extends Mob {
  constructor(o) { const data = o.data || []; super('bars', { w: 1100, h: 520, vals: data.map(q => q.value), max: null, horizontal: false, gap: .28, size: 30, showValues: true, fmt: null, log: false, min: 1, radius: 8, labelWidth: 220 }, o); this.data = data; }
  localBox(p) { return p.horizontal ? { l: -p.w / 2 - p.labelWidth, r: p.w / 2 + 140, t: -p.h / 2, b: p.h / 2 } : { l: -p.w / 2, r: p.w / 2, t: -p.h / 2 - p.size * 1.4, b: p.h / 2 + p.size * 2.2 }; }
  frac(v, p) { const mx = p.max || Math.max(...p.vals.map(Math.abs), 1e-9); if (p.log) return clamp((Math.log10(Math.max(v, p.min)) - Math.log10(p.min)) / (Math.log10(mx) - Math.log10(p.min))); return clamp(v / mx); }
  /* stage point at the tip of bar i */
  tip(i) { const p = this.props, n = this.data.length, f = this.frac(p.vals[i], p); if (p.horizontal) { const bh = p.h / n; return LP.toStage(this, -p.w / 2 + p.w * f, -p.h / 2 + bh * (i + .5)); } const bw = p.w / n; return LP.toStage(this, -p.w / 2 + bw * (i + .5), p.h / 2 - p.h * f); }
  draw(ctx, p) {
    const n = this.data.length; const A = ctx.globalAlpha;
    g.line(ctx, -p.w / 2, p.horizontal ? -p.h / 2 : p.h / 2, p.horizontal ? -p.w / 2 : p.w / 2, p.h / 2, { color: C.dim, width: 3 });
    for (let i = 0; i < n; i++) { const q = this.data[i], c = col(q.color || C.base); const u = p._draw >= 1 ? 1 : LP.ease.smooth(U.stag(p._draw, i, n, Math.max(1.5, n / 3))); const v = p.vals[i], f = this.frac(v, p) * u; const txt = p.fmt ? p.fmt(v) : U.fmt(v, Math.abs(v) < 10 && v % 1 ? 2 : 0);
      if (p.horizontal) { const bh = p.h / n, y = -p.h / 2 + bh * i + bh * p.gap / 2, hh = bh * (1 - p.gap); ctx.fillStyle = c; g.rrect(ctx, -p.w / 2, y, Math.max(1, p.w * f), hh, Math.min(p.radius, hh / 2)); ctx.fill(); ctx.globalAlpha = A * clamp(u * 3); if (q.label) g.text(ctx, q.label, -p.w / 2 - 20, y + hh / 2, { size: p.size, color: C.text, anchor: 'r' }); if (p.showValues) g.text(ctx, txt, -p.w / 2 + p.w * f + 16, y + hh / 2, { size: p.size, color: c, anchor: 'l' }); ctx.globalAlpha = A; }
      else { const bw = p.w / n, x = -p.w / 2 + bw * i + bw * p.gap / 2, ww = bw * (1 - p.gap), hh = p.h * f; ctx.fillStyle = c; g.rrect(ctx, x, p.h / 2 - hh, ww, Math.max(1, hh), Math.min(p.radius, ww / 2)); ctx.fill(); ctx.globalAlpha = A * clamp(u * 3); if (q.label) g.text(ctx, q.label, x + ww / 2, p.h / 2 + p.size * 1.05, { size: p.size, color: C.text }); if (p.showValues) g.text(ctx, txt, x + ww / 2, p.h / 2 - hh - p.size * .75, { size: p.size, color: c }); ctx.globalAlpha = A; } }
  }
}
reg('barChart', BarChart, (o = {}) => new BarChart(o));
/* progress / comparison bar */
class Progress extends Mob {
  constructor(o) { super('progress', { w: 700, h: 34, value: 0, max: 1, fill: C.L, track: C.panel2, label: '', size: 30, showValue: false, fmt: null }, o); }
  localBox(p) { return { l: -p.w / 2 - (p.label ? LP.layoutText(p.label, { size: p.size }).w + 24 : 0), r: p.w / 2 + (p.showValue ? 150 : 0), t: -p.h / 2, b: p.h / 2 }; }
  draw(ctx, p) { const f = clamp(p.value / p.max) * p._draw; g.rrect(ctx, -p.w / 2, -p.h / 2, p.w, p.h, p.h / 2); ctx.fillStyle = col(p.track); ctx.fill(); if (f > 0) { g.rrect(ctx, -p.w / 2, -p.h / 2, Math.max(p.h, p.w * f), p.h, p.h / 2); ctx.fillStyle = col(p.fill); ctx.fill(); } if (p.label) g.text(ctx, p.label, -p.w / 2 - 24, 0, { size: p.size, anchor: 'r', color: p.color }); if (p.showValue) g.text(ctx, p.fmt ? p.fmt(p.value) : U.fmt(p.value, 0), p.w / 2 + 20, 0, { size: p.size, anchor: 'l', color: col(p.fill) }); }
}
reg('progress', Progress, (o = {}) => new Progress(o));

/* ================================================================== modular clock */
class ClockDot extends Mob {
  constructor(clock, i, o) { super('clockdot', { x: 0, y: 0, r: 22, fill: C.panel2, stroke: C.dim, color: C.text, label: String(i), size: 24, width: 2.5 }, o); this.clock = clock; this.i = i; }
  localBox(p) { return box(2 * p.r + 4, 2 * p.r + 4); }
  draw(ctx, p) { const r = p.r * (p._draw < 1 ? LP.ease.outBack(p._draw) : 1); if (r <= .5) return; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = col(p.fill); ctx.fill(); if (p.stroke) { ctx.strokeStyle = col(p.stroke); ctx.lineWidth = p.width; ctx.stroke(); } if (p.label !== '' && p.size > 0) { const lc = lum(p.fill) > .55 ? C.bg0 : p.color; g.text(ctx, p.label, 0, 0, { size: p.size, color: lc, weight: 600, alpha: clamp(p._draw * 2 - 1) }); } }
}
LP.ClockDot = ClockDot;
class Clock extends Group {
  constructor(o) {
    super([], Object.assign({ x: 960, y: 540 }, o), 'clock', { n: 7, R: 300, ring: true, labels: 'in', start: 0, dotR: null, size: null, color: C.dim, title: null });
    const p = this.props, n = p.n; this.pivot = { x: 0, y: 0 };
    const dr = p.dotR || clamp(p.R * Math.PI / n * .55, 3, 30); const sz = p.size || Math.max(16, dr * 1.05);
    this.ringMob = new (class extends Mob { draw(ctx, q) { ctx.beginPath(); ctx.arc(0, 0, q.R, -Math.PI / 2, -Math.PI / 2 + TAU * q._draw); ctx.strokeStyle = q.color; ctx.lineWidth = 3; ctx.stroke(); } localBox(q) { return box(2 * q.R, 2 * q.R); } })('clockring', { x: 0, y: 0, R: p.R, color: U.rgba(p.color, .7) }, {});
    if (p.ring) this.add(this.ringMob);
    this.layer = new Group([], {}); this.add(this.layer);   // hops and chords go here, under the dots
    this.dots = []; for (let i = 0; i < n; i++) { const [x, y] = this.lpt(i); const d = new ClockDot(this, i, { x, y, r: dr, size: p.labels === 'in' ? sz : 0 }); this.dots.push(d); this.add(d); }
    this.labelsOut = []; if (p.labels === 'out') for (let i = 0; i < n; i++) { const [x, y] = this.lpt(i, p.R + dr + sz * .9); const l = new Text(String(i), { x, y, size: sz, color: C.dim }); this.labelsOut.push(l); this.add(l); }
    this.pivot = { x: 0, y: 0 };
  }
  ang(i) { return -Math.PI / 2 + TAU * (i + this.props.start) / this.props.n; }
  lpt(i, R) { R = R === undefined ? this.props.R : R; const a = this.ang(i); return [R * Math.cos(a), R * Math.sin(a)]; }
  /* stage position of residue i (optionally at another radius) */
  pt(i, R) { const [x, y] = this.lpt(i, R); return LP.toStage(this, x, y); }
  dot(i) { return this.dots[U.mod(i, this.props.n)]; }
  /* curved hops along a sequence of residues (e.g. a remainder walk) */
  hops(seq, o = {}) { const m = new Hops(this, seq, o); this.layer.add(m); return m; }
  /* chords i -> b*i mod n */
  chords(b, o = {}) { const n = this.props.n; const from = o.only || U.range(n).filter(i => o.all || U.gcd(i, n) === 1); const m = new Chords(this, from.map(i => [i, U.mod(b * i, n)]), o); this.layer.add(m); return m; }
  /* closed polygon through residues (an orbit or a coset) */
  orbit(res, o = {}) { const m = new Poly(res.map(i => this.lpt(i)), Object.assign({ closed: true, color: o.color || C.L, fill: U.rgba(o.color || C.L, .14), width: 3 }, o)); this.layer.add(m); return m; }
  /* recolour residues: returns an animation */
  mark(res, color = C.n, o = {}) { const c = col(color); return LP.stagger(o.lag === undefined ? .06 : o.lag, res.map(i => LP.to(this.dot(i), { fill: c, stroke: c }, { dur: o.dur || .4 }))); }
  unmark(res, o = {}) { return LP.par(res.map(i => LP.to(this.dot(i), { fill: C.panel2, stroke: C.dim }, { dur: o.dur || .4 }))); }
  /* animation: walk a sequence; creates hops, lights each visited residue */
  walk(seq, o = {}) { const h = this.hops(seq, o); const per = o.per || .55; const c = col(o.color || C.n); const lit = o.mark !== false; return LP.anim(per * (seq.length - 1) + .3, (t0, D, k) => { LP.ensureOn(h, t0); LP.tween(h, '_draw', t0, per * k * (seq.length - 1), 1, { from: 0, ease: 'linear' }); if (lit) seq.forEach((r, j) => { const d = this.dot(r), s = t0 + per * k * j; LP.ensureOn(d, s); LP.tween(d, 'fill', s, .25 * k, c); LP.tween(d, 'stroke', s, .25 * k, c); LP.tween(d, 'scale', s, .15 * k, 1.25); LP.tween(d, 'scale', s + .15 * k, .25 * k, 1); }); }, [h]); }
}
reg('clock', Clock, (o = {}) => new Clock(o));
class Hops extends Mob {
  constructor(clock, seq, o) { super('hops', { x: 0, y: 0, color: C.n, width: 4, bend: .22, token: true, fade: 0 }, o); this.clock = clock; this.seq = seq; this.localBox = (p) => box(2 * clock.props.R, 2 * clock.props.R); this.linearDraw = true; }
  drawTime() { return .55 * (this.seq.length - 1); }
  seg(j) { const c = this.clock, p0 = c.lpt(this.seq[j]), p1 = c.lpt(this.seq[j + 1]); const dr = c.dots[0].props.r + 4; const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1; const a = [p0[0] + (p1[0] - p0[0]) / L * dr, p0[1] + (p1[1] - p0[1]) / L * dr], b = [p1[0] - (p1[0] - p0[0]) / L * dr, p1[1] - (p1[1] - p0[1]) / L * dr]; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; const k = this.props.bend; return [a, [mx * (1 - k), my * (1 - k)], b]; }
  draw(ctx, p) {
    const n = this.seq.length - 1; if (n < 1) return; const P = p._draw * n; const A = ctx.globalAlpha;
    for (let j = 0; j < n && j < P; j++) { const u = clamp(P - j); const [a, c, b] = this.seg(j); if (this.seq[j] === this.seq[j + 1]) continue; ctx.globalAlpha = A * (p.fade ? Math.max(.25, 1 - p.fade * (Math.floor(P) - j)) : 1); g.curve(ctx, a, c, b, LP.ease.inOut(u), { color: p.color, width: p.width, head: 16 }); }
    ctx.globalAlpha = A; if (p.token && P < n && P > 0) { const j = Math.floor(P), [a, c, b] = this.seg(j); const e = g.quad(a, c, b, LP.ease.inOut(P - j)); g.dot(ctx, e[0], e[1], 9, p.color, 1.5); }
  }
}
LP.Hops = Hops;
class Chords extends Mob {
  constructor(clock, pairs, o) { super('chords', { x: 0, y: 0, color: C.base, width: 2.5, arrows: false, alpha: .8 }, o); this.clock = clock; this.pairs = pairs; this.localBox = () => box(2 * clock.props.R, 2 * clock.props.R); }
  drawTime() { return clamp(this.pairs.length * .05, .8, 2.5); }
  draw(ctx, p) { const n = this.pairs.length, A = ctx.globalAlpha; for (let i = 0; i < n; i++) { const [a, b] = this.pairs[i]; if (a === b) continue; const u = p._draw >= 1 ? 1 : U.stag(p._draw, i, n, Math.max(2, n / 6)); if (u <= 0) continue; const p0 = this.clock.lpt(a), p1 = this.clock.lpt(b); ctx.globalAlpha = A * p.alpha; const x = lerp(p0[0], p1[0], u), y = lerp(p0[1], p1[1], u); if (p.arrows) g.arrow(ctx, p0[0], p0[1], x, y, { color: p.color, width: p.width, head: 14 }); else g.line(ctx, p0[0], p0[1], x, y, { color: p.color, width: p.width }); } ctx.globalAlpha = A; }
}
LP.Chords = Chords;

/* ================================================================== tables */
class Table extends Group {
  constructor(o) {
    super([], Object.assign({ x: 960, y: 540 }, o), 'table', { rows: [], header: true, colW: 160, rowH: 62, size: 32, align: 'center', lines: true, color: C.dim, headColor: C.dim, colColors: null });
    const p = this.props; const R = p.rows; this.nr = R.length; this.nc = Math.max(...R.map(r => r.length)); this.cw = Array.isArray(p.colW) ? p.colW : new Array(this.nc).fill(p.colW); this.W = this.cw.reduce((a, b) => a + b, 0); this.H = this.nr * p.rowH; this.pivot = { x: 0, y: 0 };
    this.grid = new (class extends Mob { draw(ctx, q) { const T = q.tab; if (!T.props.lines) return; const d = q._draw; const A = ctx.globalAlpha; ctx.globalAlpha = A * .9; const x0 = -T.W / 2, y0 = -T.H / 2; if (T.props.header) g.line(ctx, x0, y0 + T.props.rowH, x0 + T.W * d, y0 + T.props.rowH, { color: C.dim, width: 2.5 }); ctx.globalAlpha = A * .35; for (let i = 2; i < T.nr; i++) g.line(ctx, x0, y0 + i * T.props.rowH, x0 + T.W * d, y0 + i * T.props.rowH, { color: C.faint, width: 1.5 }); ctx.globalAlpha = A; } localBox() { return null; } })('tablegrid', { x: 0, y: 0 }, {});
    this.grid.props.tab = this.grid.base.tab = this; this.add(this.grid);
    this.cells = R.map((row, i) => row.map((v, j) => { const x = -this.W / 2 + this.cw.slice(0, j).reduce((a, b) => a + b, 0) + this.cw[j] / 2, y = -this.H / 2 + (i + .5) * p.rowH; const head = p.header && i === 0; const cc = p.colColors && p.colColors[j] && !head ? col(p.colColors[j]) : head ? col(p.headColor) : C.text; const c = new Text(v === null || v === undefined ? '' : String(v), { x, y, size: head ? p.size * .9 : p.size, weight: head ? 600 : 400, cw: this.cw[j] - 6, ch: p.rowH - 6, bgR: 8, bg: 'rgba(0,0,0,0)', align: p.align, color: cc }); this.add(c); return c; }));
  }
  localBox() { return { l: -this.W / 2, t: -this.H / 2, r: this.W / 2, b: this.H / 2 }; }
  cell(i, j) { return this.cells[i][j]; }
  row(i) { return this.cells[i]; }
  col(j) { return this.cells.map(r => r[j]).filter(Boolean); }
  rowBox(i) { return LP.unionBox(this.cells[i].map(c => c.box())); }
  colBox(j) { return LP.unionBox(this.col(j).map(c => c.box())); }
  /* animations */
  highlightCell(i, j, color = C.n, o = {}) { const c = col(color); const m = this.cell(i, j); return LP.to(m, { bg: U.rgba(c, o.alpha === undefined ? .25 : o.alpha) }, { dur: o.dur || .4 }); }
  highlightRow(i, color = C.n, o = {}) { return LP.stagger(o.lag || .03, this.row(i).map((_, j) => this.highlightCell(i, j, color, o))); }
  highlightCol(j, color = C.n, o = {}) { const i0 = this.props.header ? 1 : 0; return LP.stagger(o.lag || .03, U.range(i0, this.nr).filter(i => this.cells[i][j]).map(i => this.highlightCell(i, j, color, o))); }
  clearHighlights(o = {}) { return LP.par(this.cells.flat().map(c => LP.to(c, { bg: 'rgba(0,0,0,0)' }, { dur: o.dur || .4 }))); }
  /* a highlight bar that sweeps over rows (or columns): returns [bar, animation] -- play the animation, fade the bar later */
  sweep(list, o = {}) { const isCol = o.cols; const boxes = list.map(i => isCol ? this.colBox(i) : this.rowBox(i)); const c = col(o.color || C.n); const b0 = boxes[0]; const bar = new Rect({ x: b0.cx, y: b0.cy, w: b0.w + 12, h: b0.h + 6, r: 8, fill: U.rgba(c, .16), stroke: U.rgba(c, .7), width: 2.5, z: -1 }); const per = o.per || .5; const a = LP.seq(LP.fadeIn(bar, { dur: .3 }), ...boxes.slice(1).map(b => LP.to(bar, { x: b.cx, y: b.cy, w: b.w + 12, h: b.h + 6 }, { dur: per, ease: o.ease || 'inOut' }))); return [bar, a]; }
  /* reveal row by row */
  reveal(o = {}) { return LP.seq(LP.create(this.grid, { dur: .5 }), LP.stagger(o.lag || .12, this.cells.map(r => LP.fadeIn(r, { from: 'up', dist: 14, dur: .45 })))); }
}
reg('table', Table, (o = {}) => new Table(o));

/* large grid of cells drawn in one pass: fill(i, j, k, p) -> css colour or null; label(i, j) -> text or null.
   Animate k (any number you like) or _draw (wave reveal). */
class Grid extends Mob {
  constructor(o) { super('grid', { rows: 10, cols: 10, cell: 40, gap: 4, r: 4, k: 0, empty: C.panel, labelSize: 0, labelColor: C.bg0, wave: 'diag' }, o); this.fill = o.fill || (() => C.panel2); this.label = o.label || null; this.usesTime = false; }
  dims(p) { return [p.cols * p.cell + (p.cols - 1) * p.gap, p.rows * p.cell + (p.rows - 1) * p.gap]; }
  localBox(p) { const [w, h] = this.dims(p); return box(w, h); }
  /* stage centre of cell (i, j) */
  cellPt(i, j) { const p = this.props, [w, h] = this.dims(p); return LP.toStage(this, -w / 2 + j * (p.cell + p.gap) + p.cell / 2, -h / 2 + i * (p.cell + p.gap) + p.cell / 2); }
  cellBox(i, j) { const [x, y] = this.cellPt(i, j), s = this.props.cell * LP.scaleOf(this); return LP.toBox({ x, y, w: s, h: s }); }
  draw(ctx, p) {
    const [w, h] = this.dims(p), d = p._draw, R = p.rows, Cn = p.cols, cs = p.cell, st = cs + p.gap, x0 = -w / 2, y0 = -h / 2; const A = ctx.globalAlpha; const rr = Math.min(p.r, cs / 3); const useR = rr > .8 && R * Cn < 4000;
    for (let i = 0; i < R; i++) for (let j = 0; j < Cn; j++) {
      let u = 1; if (d < 1) { const f = p.wave === 'row' ? (i * Cn + j) / (R * Cn) : p.wave === 'col' ? (j * R + i) / (R * Cn) : (i + j) / (R + Cn - 1); u = clamp((d * 1.25 - f) / .25); if (u <= 0) continue; }
      const c = this.fill(i, j, p.k, p) || p.empty; ctx.fillStyle = c; ctx.globalAlpha = A * u; const x = x0 + j * st, y = y0 + i * st;
      if (useR) { g.rrect(ctx, x, y, cs, cs, rr); ctx.fill(); } else ctx.fillRect(x, y, cs, cs);
      if (this.label && p.labelSize) { const s = this.label(i, j, p.k, p); if (s !== null && s !== undefined && s !== '') g.text(ctx, String(s), x + cs / 2, y + cs / 2, { size: p.labelSize, color: lum(c) > .55 ? C.bg0 : C.text }); }
    }
    ctx.globalAlpha = A;
  }
}
reg('grid', Grid, (o = {}) => new Grid(o));
/* heat colour scale for grids and maps: LP.heat(u) with u in [0,1] */
LP.heat = u => U.ramp(u, ['#1e2b47', '#3b5b8a', '#58C4DD', '#83C167', '#FFD866', '#FF8C42', '#FC6255']);

/* ================================================================== long division tape */
class Division extends Mob {
  constructor(o) { super('division', { n: 7, b: 10, num: 1, steps: 12, k: 0, size: 44, cell: 56, cycle: 0, showRem: true, remColor: C.n, digitColor: C.text }, o); this.compute(); }
  compute() { const p = this.props; const dg = [], rem = [p.num % p.n]; let r = p.num % p.n; for (let i = 0; i < p.steps; i++) { r *= p.b; dg.push(Math.floor(r / p.n)); r %= p.n; rem.push(r); } this.dg = dg; this.rem = rem; const first = new Map(); this.L = 0; this.pre = 0; for (let i = 0; i < rem.length; i++) { if (first.has(rem[i])) { this.pre = first.get(rem[i]); this.L = i - this.pre; break; } first.set(rem[i], i); } }
  head(p) { return `${p.num} \u00f7 ${p.n} = 0.`; }
  hw(p) { return LP.textWidth(this.head(p), p.size) + 12; }
  localBox(p) { const w = this.hw(p) + p.steps * p.cell; return { l: -w / 2, r: w / 2, t: -p.size * 1.9, b: p.size * 1.9 }; }
  dx(i, p = this.props) { return -(this.hw(p) + p.steps * p.cell) / 2 + this.hw(p) + (i + .5) * p.cell; }
  /* stage position of digit i (0-based) and of remainder i (remainder before digit i) */
  digitPt(i) { return LP.toStage(this, this.dx(i), -this.props.size * .35); }
  remPt(i) { return LP.toStage(this, this.dx(i) - this.props.cell * .5, this.props.size * 1.05); }
  draw(ctx, p) {
    const A = ctx.globalAlpha, s = p.size; const hx = -(this.hw(p) + p.steps * p.cell) / 2; ctx.globalAlpha = A * clamp(p._draw * 3);
    g.text(ctx, `${p.num} \u00f7 <n>${p.n}</n> = 0.`, hx, -s * .35, { size: s, anchor: 'l' }); if (p.showRem) g.text(ctx, `<n>${this.rem[0]}</n>`, this.dx(0, p) - p.cell * .5, s * 1.05, { size: s * .62, color: p.remColor, alpha: .9 });
    for (let i = 0; i < p.steps; i++) { const u = clamp(p.k - i); if (u <= 0) break; const x = this.dx(i, p); const inC = p.cycle > 0 && this.L && i >= this.pre && i < this.pre + this.L; ctx.globalAlpha = A * LP.ease.out(u);
      g.text(ctx, String(this.dg[i]), x, -s * .35 - (1 - LP.ease.out(u)) * 20, { size: s, color: inC ? U.mix(p.digitColor, C.L, p.cycle) : p.digitColor, weight: 600 });
      if (p.showRem) { const rx = x + p.cell * .5, ry = s * 1.05; g.text(ctx, String(this.rem[i + 1]), rx, ry, { size: s * .62, color: p.remColor, alpha: clamp(u * 2 - 1) * (i + 1 === this.pre + this.L && p.cycle > 0 ? 1 : .9) }); if (u > .3) { ctx.globalAlpha = A * .5 * clamp(u * 2 - .6); g.curve(ctx, [rx - p.cell + 10, ry + s * .34], [rx - p.cell / 2, ry + s * .78], [rx - 8, ry + s * .34], 1, { color: C.dim, width: 2, head: 9 }); } } }
    if (p.cycle > 0 && this.L) { const a = this.dx(this.pre, p) - p.cell * .42, b = this.dx(this.pre + this.L - 1, p) + p.cell * .42, y = -s * 1.25; ctx.globalAlpha = A * p.cycle; g.line(ctx, a, y, a + (b - a) * p.cycle, y, { color: C.L, width: 4 }); g.text(ctx, `period <L>${this.L}</L>`, (a + b) / 2, y - s * .55, { size: s * .55, color: C.L, alpha: p.cycle });
      const i0 = this.pre, i1 = this.pre + this.L; const r0 = [this.dx(i0, p) - p.cell * .5, s * 1.5], r1 = [this.dx(i1, p) - p.cell * .5, s * 1.5]; if (p.showRem && p.k >= i1) g.curve(ctx, r1, [(r0[0] + r1[0]) / 2, s * 2.4], r0, p.cycle, { color: C.L, width: 3, head: 14 }); }
    ctx.globalAlpha = A;
  }
}
reg('division', Division, (o = {}) => new Division(o));
LP.longDivision = LP.division;

/* ================================================================== digit strip: split a repetend into blocks and add them */
class DigitStrip extends Group {
  constructor(str, o) {
    super([], Object.assign({ x: 960, y: 540 }, o), 'digitstrip', { cell: 64, size: 44, gap: 6, color: C.text, fill: C.panel2, blockColors: [C.base, C.lam, C.L, C.d, C.phi, C.n] });
    const p = this.props; this.str = String(str); this.pivot = { x: 0, y: 0 }; const N = this.str.length; this.N = N; const W = N * p.cell + (N - 1) * p.gap;
    this.cellsArr = this.str.split('').map((ch, i) => { const c = new Text(ch, { x: -W / 2 + i * (p.cell + p.gap) + p.cell / 2, y: 0, size: p.size, cw: p.cell, ch: p.cell * 1.2, bg: p.fill, bgR: 10, color: p.color, weight: 600, font: 'mono' }); this.add(c); return c; });
  }
  cell(i) { return this.cellsArr[i]; }
  blocks(q) { const L = this.N / q; if (L % 1) throw new Error(`digit strip of length ${this.N} cannot be split into ${q} blocks`); return U.range(q).map(j => this.cellsArr.slice(j * L, (j + 1) * L)); }
  /* animation: colour the q blocks and pull them apart */
  split(q, o = {}) { const B = this.blocks(q), gap = o.gap === undefined ? 40 : o.gap, p = this.props; const tot = (q - 1) * gap; return LP.par(B.map((bl, j) => LP.par(bl.map(c => LP.to(c, { x: c.props.x + j * gap - tot / 2, bg: U.rgba(p.blockColors[j % p.blockColors.length], .28), bgStroke: p.blockColors[j % p.blockColors.length] }, { dur: o.dur || .9 }))))); }
  /* animation: stack the blocks right-aligned in rows (as a column addition), centred on (x, y) of the strip */
  stack(q, o = {}) { const B = this.blocks(q), p = this.props, L = this.N / q, st = p.cell + p.gap, rh = p.cell * 1.3; const W = L * st - p.gap; this.stackInfo = { q, L, st, rh, x0: -W / 2, y0: -(q) * rh / 2 + rh / 2 }; return LP.stagger(o.lag === undefined ? .25 : o.lag, B.map((bl, j) => LP.par(bl.map((c, i) => LP.to(c, { x: -W / 2 + i * st + p.cell / 2, y: -(q) * rh / 2 + rh / 2 + j * rh }, { dur: o.dur || 1 }))))); }
  /* animation (strip.sum()): after stack(q): draw the rule and the sum digit by digit from the right with carries */
  sum(o = {}) { if (!this.stackInfo) throw new Error('digitStrip.sum() needs stack(q) first'); const S = this.stackInfo, p = this.props; const sum = new SumRow(this, o); this.sumRow = sum; this.add(sum); const per = o.per || .55; return LP.seq(LP.fadeIn(sum, { dur: .3 }), LP.anim(per * (S.L + 1), (t0, D) => LP.tween(sum, 'k', t0, D, S.L + 1, { from: 0, ease: 'linear' }), [sum])); }
}
LP.DigitStrip = DigitStrip;
LP.digitStrip = (str, o = {}) => new DigitStrip(str, o);
class SumRow extends Mob {
  constructor(strip, o) { super('sumrow', { x: 0, y: 0, k: 0, color: o.color || C.L, size: strip.props.size }, {}); this.strip = strip; const S = strip.stackInfo, B = strip.blocks(S.q).map(bl => bl.map(c => +c.props.str)); const L = S.L; const res = new Array(L).fill(0), car = new Array(L + 1).fill(0); let c = 0; for (let i = L - 1; i >= 0; i--) { let s = c; for (const b of B) s += b[i]; res[i] = s % 10; c = Math.floor(s / 10); car[i] = c; } this.res = res; this.car = car; this.top = c; }
  localBox() { const S = this.strip.stackInfo; return { l: S.x0 - S.st, r: -S.x0, t: S.y0 + S.q * S.rh - S.rh * .3, b: S.y0 + (S.q + 1) * S.rh }; }
  draw(ctx, p) { const S = this.strip.stackInfo, L = S.L, sp = this.strip.props; const yr = S.y0 + (S.q - .45) * S.rh, ys = yr + S.rh * .62; const A = ctx.globalAlpha; g.line(ctx, S.x0 - S.st * .8, yr, -S.x0 + 6, yr, { color: C.dim, width: 3 }); g.text(ctx, '+', S.x0 - S.st * .6, yr - S.rh * .55, { size: sp.size, color: C.dim });
    for (let s = 0; s < L; s++) { const i = L - 1 - s, u = clamp(p.k - s); if (u <= 0) break; const x = S.x0 + i * S.st + sp.cell / 2; ctx.globalAlpha = A * LP.ease.out(u); g.text(ctx, String(this.res[i]), x, ys + (1 - u) * 14, { size: sp.size, color: p.color, weight: 600, font: 'mono' }); if (this.car[i] && i > 0) g.text(ctx, String(this.car[i]), x - S.st, S.y0 - S.rh * .62, { size: sp.size * .5, color: C.d, alpha: clamp(u * 2 - 1) }); }
    if (this.top && p.k > L) { const x = S.x0 - S.st + sp.cell / 2; ctx.globalAlpha = A * clamp(p.k - L); g.text(ctx, String(this.top), x, ys, { size: sp.size, color: p.color, weight: 600, font: 'mono' }); } ctx.globalAlpha = A; }
}
LP.SumRow = SumRow;

/* ================================================================== beads / necklace */
class Beads extends Mob {
  constructor(o) { super('beads', { colors: [C.base, C.lam, C.base], labels: null, r: 22, R: 170, ring: 1, spin: 0, spacing: 62, string: true, size: null }, o); }
  pos(i, p) { const n = p.colors.length; const a = -Math.PI / 2 + TAU * i / n + p.spin; const cx = p.R * Math.cos(a), cy = p.R * Math.sin(a); const lx = (i - (n - 1) / 2) * p.spacing, ly = 0; return [lerp(lx, cx, p.ring), lerp(ly, cy, p.ring)]; }
  /* stage position of bead i */
  beadPt(i) { const [x, y] = this.pos(i, this.props); return LP.toStage(this, x, y); }
  localBox(p) { const n = p.colors.length; const w = lerp((n - 1) * p.spacing, 2 * p.R, p.ring) + 2 * p.r, h = lerp(0, 2 * p.R, p.ring) + 2 * p.r; return box(w, h); }
  draw(ctx, p) { const n = p.colors.length; const A = ctx.globalAlpha; if (p.string) { ctx.globalAlpha = A * .6 * clamp(p._draw * 2); ctx.beginPath(); for (let i = 0; i <= (p.ring > .98 ? n : n - 1); i++) { const q = this.pos(i % n, p); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); } ctx.strokeStyle = C.dim; ctx.lineWidth = 2.5; ctx.stroke(); ctx.globalAlpha = A; }
    for (let i = 0; i < n; i++) { const u = p._draw >= 1 ? 1 : U.stag(p._draw, i, n, 3); if (u <= 0) continue; const [x, y] = this.pos(i, p); const r = p.r * LP.ease.outBack(u); const c = col(p.colors[i]); g.dot(ctx, x, y, r, c); ctx.beginPath(); ctx.arc(x - r * .32, y - r * .32, r * .28, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill(); if (p.labels && p.labels[i] !== undefined && r > 4) g.text(ctx, String(p.labels[i]), x, y + 1, { size: p.size || r * 1.15, weight: 700, color: lum(c) > .5 ? C.bg0 : C.text }); } }
}
reg('beads', Beads, (o = {}) => new Beads(o));
LP.necklace = LP.beads;

/* ================================================================== graph and tree */
class Node extends Mob {
  constructor(o) { super('node', { r: 34, fill: C.panel2, stroke: C.text, width: 3, label: '', size: 30, labelColor: null }, o); }
  localBox(p) { const w = Math.max(2 * p.r, p.label ? LP.layoutText(p.label, { size: p.size }).w + 24 : 0); return box(w + p.width, 2 * p.r + p.width); }
  draw(ctx, p) { const s = p._draw < 1 ? LP.ease.outBack(p._draw) : 1; if (s <= 0) return; const L = p.label ? LP.layoutText(p.label, { size: p.size }) : null; const w = Math.max(2 * p.r, L ? L.w + 24 : 0) * s, h = 2 * p.r * s; g.rrect(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = col(p.fill); ctx.fill(); ctx.strokeStyle = col(p.stroke); ctx.lineWidth = p.width; ctx.stroke(); if (L && s > .6) g.text(ctx, p.label, 0, 0, { size: p.size * s, color: p.labelColor || (lum(p.fill) > .55 ? C.bg0 : C.text) }); }
}
LP.Node = Node;
LP.node = (o = {}) => new Node(o);
class Graph extends Group {
  constructor(o) {
    super([], Object.assign({ x: 960, y: 540 }, o), 'graph', { directed: false, edgeColor: C.dim, edgeWidth: 3, r: 30, size: 28 });
    const p = this.props; this.pivot = { x: 0, y: 0 }; this.nodes = {}; this.edges = []; this.edgeLayer = new Group([], {}); this.add(this.edgeLayer);
    for (const nd of (o.nodes || [])) this.addNode(nd);
    for (const e of (o.edges || [])) this.addEdge(e[0], e[1], e[2] || {});
  }
  addNode(nd) { const p = this.props; const m = new Node({ x: nd.x, y: nd.y, label: nd.label === undefined ? String(nd.id) : nd.label, r: nd.r || p.r, size: nd.size || p.size, stroke: col(nd.color || C.text), fill: nd.fill || C.panel2 }); m.gid = nd.id; m.depth = nd.depth || 0; this.nodes[nd.id] = m; this.add(m); return m; }
  addEdge(a, b, o = {}) { const p = this.props, A = this.nodes[a], B = this.nodes[b]; const pa = [A.props.x, A.props.y], pb = [B.props.x, B.props.y]; const ra = A.localBox(A.props), rb = B.localBox(B.props); const L = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) || 1, ux = (pb[0] - pa[0]) / L, uy = (pb[1] - pa[1]) / L; const ga = Math.min(Math.abs(ra.r / (ux || 1e-9)), Math.abs(ra.b / (uy || 1e-9))) + 4, gb = Math.min(Math.abs(rb.r / (ux || 1e-9)), Math.abs(rb.b / (uy || 1e-9))) + 4;
    const m = new Line({ x1: pa[0] + ux * ga, y1: pa[1] + uy * ga, x2: pb[0] - ux * gb, y2: pb[1] - uy * gb, color: col(o.color || p.edgeColor), width: o.width || p.edgeWidth }); if (o.directed || p.directed) { m.type = 'arrow'; m.set({ head: 16 }); } m.a = a; m.b = b; this.edges.push(m); this.edgeLayer.add(m); if (o.label) { const lb = new Text(o.label, { x: (pa[0] + pb[0]) / 2 - uy * 22, y: (pa[1] + pb[1]) / 2 + ux * 22, size: p.size * .8, color: col(o.color || C.dim) }); this.edgeLayer.add(lb); m.labelMob = lb; } return m; }
  node(id) { return this.nodes[id]; }
  edge(a, b) { return this.edges.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a)); }
  /* animation: grow level by level (by node depth), edges drawn towards their child */
  grow(o = {}) { const per = o.per || .45; const byD = {}; for (const id in this.nodes) { const m = this.nodes[id]; (byD[m.depth] = byD[m.depth] || []).push(m); } const ds = Object.keys(byD).map(Number).sort((a, b) => a - b); const steps = []; for (const d of ds) { const es = this.edges.filter(e => this.nodes[e.b].depth === d && d > 0); steps.push(LP.par(LP.create(es.concat(es.map(e => e.labelMob).filter(Boolean)), { dur: per }), LP.create(byD[d], { dur: per, lag: o.lag || .05 }).delay(per * .6))); } return LP.seq(steps); }
}
reg('graph', Graph, (o = {}) => new Graph(o));
/* tidy tree from a nested spec {label, color, children:[...]} ; options: dx (leaf spacing), dy (level spacing), r, size */
LP.tree = (spec, o = {}) => { const dx = o.dx || 150, dy = o.dy || 130; const nodes = [], edges = []; let leaf = 0, id = 0; const walk = (s, depth) => { const me = id++; const kids = (s.children || []).map(c => walk(c, depth + 1)); let x; if (!kids.length) x = leaf++ * dx; else x = (nodes[kids[0]].x + nodes[kids[kids.length - 1]].x) / 2; nodes[me] = { id: me, x, y: depth * dy, label: s.label, color: s.color, fill: s.fill, depth, r: s.r }; for (const k of kids) edges.push([me, k, { color: s.edgeColor, label: (s.edgeLabels || [])[kids.indexOf(k)] }]); return me; }; walk(spec, 0);
  const xs = nodes.map(n => n.x), ys = nodes.map(n => n.y); const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2; for (const n of nodes) { n.x -= cx; n.y -= cy; } return new Graph(Object.assign({}, o, { nodes, edges })); };

/* ================================================================== counter */
class Counter extends Mob {
  constructor(o) { super('counter', { value: 0, dec: 0, size: 64, weight: 600, prefix: '', suffix: '', anchor: 'c', font: 'sans', fmt: null, sep: '\u2009' }, o); }
  str(p) { return p.prefix + (p.fmt ? p.fmt(p.value) : U.fmt(p.dec ? p.value : Math.round(p.value), p.dec, p.sep)) + p.suffix; }
  localBox(p) { const L = LP.layoutText(this.str(Object.assign({}, p, { value: p.value })), p); return LP.anchorBox(p.anchor, L.w, L.h, L.base); }
  draw(ctx, p) { g.text(ctx, this.str(p), 0, 0, { size: p.size, color: p.color, weight: p.weight, anchor: p.anchor, font: p.font, reveal: p._draw }); }
}
reg('counter', Counter, (o = {}) => new Counter(o));
LP.count = (m, v, o = {}) => LP.to(m, { value: v }, Object.assign({ dur: 1.5, ease: 'inOut' }, o));

/* ================================================================== console panel with typewriter output */
class Console extends Mob {
  constructor(o) { super('console', { w: 900, h: 420, size: 28, title: 'console', chars: 0, prompt: '> ', from: 0, fill: '#0a0f1a' }, o); this.lines = []; this.usesTime = true; }
  localBox(p) { return box(p.w, p.h); }
  total() { return this.lines.reduce((s, l) => s + l.text.length + 1, 0); }
  /* animation: type a line (cps characters per second; input lines get the prompt) */
  cmd(text, o = {}) { const L = { text: String(text), color: col(o.color || C.text), input: o.input !== false && !o.output }; const s0 = this.total(); this.lines.push(L); const s1 = this.total(); const cps = o.cps || (L.input ? 32 : 160); return LP.anim(o.dur === undefined ? (s1 - s0) / cps : o.dur, (t0, D) => { LP.ensureOn(this, t0); LP.tween(this, 'chars', t0, D, s1, { from: s0, ease: 'linear' }); }, [this]); }
  print(text, o = {}) { return this.cmd(text, Object.assign({ output: true }, o)); }
  clearScreen() { const n = this.lines.length; return LP.anim(0, t0 => LP.stepProp(this, 'from', t0, n), [this]); }
  draw(ctx, p, t) {
    const A = ctx.globalAlpha; g.panel(ctx, -p.w / 2, -p.h / 2, p.w, p.h, { r: 14, fill: p.fill, stroke: C.faint, width: 2 }); g.panel(ctx, -p.w / 2, -p.h / 2, p.w, 44, { r: 14, fill: C.panel2 }); ctx.fillStyle = C.panel2; ctx.fillRect(-p.w / 2, -p.h / 2 + 30, p.w, 14);
    ['#FC6255', '#FFD866', '#83C167'].forEach((c, i) => g.dot(ctx, -p.w / 2 + 26 + i * 24, -p.h / 2 + 22, 7, U.rgba(c, .8))); g.text(ctx, p.title, 0, -p.h / 2 + 22, { size: 22, color: C.dim, font: 'mono' });
    const lh = p.size * 1.38, maxL = Math.floor((p.h - 70) / lh); let rem = p.chars; const vis = []; for (let i = 0; i < this.lines.length; i++) { const l = this.lines[i]; const n = Math.min(l.text.length, Math.max(0, Math.floor(rem))); if (rem <= 0) break; if (i >= p.from) vis.push([l, n, rem <= l.text.length + .999]); rem -= l.text.length + 1; }
    const show = vis.slice(-maxL); let y = -p.h / 2 + 62 + p.size * .8; ctx.font = LP.fontCss(p.size, { font: 'mono' }); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; const x0 = -p.w / 2 + 24; const cw = LP.textWidth('0', p.size, { font: 'mono' });
    for (const [l, n, cur] of show) { let x = x0; if (l.input) { ctx.fillStyle = C.L; ctx.fillText(p.prompt, x, y); x += cw * p.prompt.length; } ctx.fillStyle = l.color; const s = l.text.slice(0, n); ctx.fillText(s, x, y); if (cur && Math.floor(t * 2.2) % 2 === 0 || cur && n < l.text.length) { ctx.fillStyle = U.rgba(C.text, .8); ctx.fillRect(x + cw * s.length + 2, y - p.size * .8, cw * .6, p.size * .95); } y += lh; }
    if (!show.length && Math.floor(t * 2.2) % 2 === 0) { ctx.fillStyle = C.L; ctx.fillText(p.prompt, x0, y); ctx.fillStyle = U.rgba(C.text, .8); ctx.fillRect(x0 + cw * p.prompt.length + 2, y - p.size * .8, cw * .6, p.size * .95); }
    ctx.globalAlpha = A;
  }
}
reg('console', Console, (o = {}) => new Console(o));

/* ================================================================== custom drawing */
/* LP.custom((ctx, p, t, m) => {...}, {x, y, w, h, live, ...your own animatable parameters}) ; draw in local coordinates centred on (x, y) */
class Custom extends Mob {
  constructor(fn, o) { super('custom', { w: 400, h: 300 }, o); this.fn = fn; if (o && o.live) this.usesTime = true; }
  localBox(p) { return box(p.w, p.h); }
  draw(ctx, p, t, env) { this.fn(ctx, p, t, this, env); }
}
reg('custom', Custom, (fn, o = {}) => new Custom(fn, o));
/* image from a data URL or file path relative to the lecture page (browser only) */
class Img extends Mob {
  constructor(src, o) { super('image', { w: 400, h: 300, src }, o); this.img = null; if (G.Image) { this.img = new Image(); this.img.src = src; LP.pending = (LP.pending || []).concat([new Promise(r => { this.img.onload = r; this.img.onerror = r; })]); } }
  localBox(p) { return box(p.w, p.h); }
  draw(ctx, p) { if (this.img && this.img.complete && this.img.naturalWidth) { ctx.globalAlpha *= clamp(p._draw * 1.5); ctx.drawImage(this.img, -p.w / 2, -p.h / 2, p.w, p.h); } }
}
reg('image', Img, (src, o = {}) => new Img(src, o));

/* ================================================================== furniture: status badge, cards */
class Badge extends Mob {
  constructor(kind, note, o) { super('badge', { x: 1810, y: 92, kind: String(kind).toUpperCase(), note: note || '', size: 30 }, o); }
  localBox(p) { const w1 = LP.textWidth(p.kind, p.size, { weight: 700 }) + 40, w2 = p.note ? LP.textWidth(p.note, p.size * .9) + 30 : 0; return { l: -w1 - w2, r: 0, t: -p.size, b: p.size }; }
  draw(ctx, p) { const c = LP.STATUS[p.kind] || C.dim; const w1 = LP.textWidth(p.kind, p.size, { weight: 700 }) + 40, w2 = p.note ? LP.textWidth(p.note, p.size * .9) + 30 : 0; const h = p.size * 2; g.panel(ctx, -w1 - w2, -h / 2, w1 + w2, h, { r: h / 2, fill: U.rgba(c, .14), stroke: U.rgba(c, .8), width: 2 }); g.panel(ctx, -w1 - w2, -h / 2, w1, h, { r: h / 2, fill: U.rgba(c, .9) }); g.text(ctx, p.kind, -w2 - w1 / 2, 1, { size: p.size, weight: 700, color: C.bg0 }); if (p.note) g.text(ctx, p.note, -w2 / 2, 1, { size: p.size * .9, color: c }); }
}
reg('badge', Badge, (kind, note, o = {}) => new Badge(kind, note, o));
class TitleCard extends Mob {
  constructor(o) { super('titlecard', { kicker: '', title: '', subtitle: '', size: 84 }, o); this.drawTime = () => 1.5; }
  localBox(p) { return box(1600, 420); }
  draw(ctx, p) { const d = p._draw; if (p.kicker) g.text(ctx, p.kicker.toUpperCase(), 0, -p.size * 1.25, { size: 30, weight: 600, color: C.n, alpha: clamp(d * 3), font: 'sans' }); g.text(ctx, p.title, 0, 0, { size: p.size, weight: 700, reveal: clamp(d * 1.6 - .1) }); const w = Math.min(1200, LP.textWidth(p.title, p.size, { weight: 700 }) + 60) * LP.ease.smooth(clamp(d * 1.5 - .3)); g.line(ctx, -w / 2, p.size * .75, w / 2, p.size * .75, { color: C.n, width: 3 }); if (p.subtitle) g.text(ctx, p.subtitle, 0, p.size * 1.45, { size: 40, color: C.dim, reveal: clamp(d * 2 - 1), maxWidth: 1500 }); }
}
reg('titleCard', TitleCard, (o = {}) => new TitleCard(o));
class QuestionCard extends Mob {
  constructor(o) { super('question', { x: 960, y: 520, question: '', choices: null, w: 1300, size: 50, label: 'PAUSE AND PREDICT' }, o); this.ring = LP.tracker(1); this.refs = [this.ring]; }
  localBox(p) { return box(p.w, 520); }
  draw(ctx, p, t) { const d = p._draw; const v = this.ring.at(t).v; const A = ctx.globalAlpha; ctx.globalAlpha = A * clamp(d * 2); g.text(ctx, p.label, 0, -200, { size: 30, weight: 700, color: C.d }); ctx.beginPath(); ctx.arc(0, -290, 34, 0, TAU); ctx.strokeStyle = C.faint; ctx.lineWidth = 6; ctx.stroke(); ctx.beginPath(); ctx.arc(0, -290, 34, -Math.PI / 2, -Math.PI / 2 + TAU * v); ctx.strokeStyle = C.d; ctx.stroke(); g.text(ctx, '?', 0, -290, { size: 40, weight: 700, color: C.d }); ctx.globalAlpha = A;
    const L = g.text(ctx, p.question, 0, -40, { size: p.size, maxWidth: p.w - 100, reveal: clamp(d * 1.5 - .3), weight: 600 }); if (p.choices) { const n = p.choices.length, cw = Math.min(360, (p.w - 40) / n - 30); p.choices.forEach((c, i) => { const x = (i - (n - 1) / 2) * (cw + 30); ctx.globalAlpha = A * clamp(d * 2 - 1 - i * .1); g.panel(ctx, x - cw / 2, 120, cw, 90, { r: 16, fill: C.panel, stroke: C.faint }); g.text(ctx, `<dim>${String.fromCharCode(65 + i)}</dim>  ${c}`, x, 165, { size: 38 }); }); ctx.globalAlpha = A; } }
}
reg('questionCard', QuestionCard, (o = {}) => new QuestionCard(o));
class TryBadge extends Mob {
  constructor(text, o) { super('trybadge', { x: 70, y: 990, text, size: 28, fixed: true, z: 95 }, o); }
  localBox(p) { const w = LP.textWidth(p.text, p.size) + 90; return { l: 0, r: w, t: -30, b: 30 }; }
  draw(ctx, p) { const w = LP.textWidth(p.text, p.size) + 90; g.panel(ctx, 0, -30, w, 60, { r: 30, fill: U.rgba(C.panel2, .92), stroke: U.rgba(C.d, .8), width: 2 }); ctx.beginPath(); ctx.moveTo(26, -13); ctx.lineTo(48, 0); ctx.lineTo(26, 13); ctx.closePath(); ctx.fillStyle = C.d; ctx.fill(); g.text(ctx, p.text, 66, 1, { size: p.size, anchor: 'l', color: C.text }); }
}
reg('tryBadge', TryBadge, (text, o = {}) => new TryBadge(text, o));
/* labelled panel with a heading, for side notes: LP.note('text', {x, y, w, title, color}) */
class Note extends Mob {
  constructor(text, o) { super('note', { text, title: '', w: 640, size: 32, color: C.base, pad: 28 }, o); }
  L(p) { return LP.layoutText(p.text, { size: p.size, maxWidth: p.w - 2 * p.pad }); }
  localBox(p) { const L = this.L(p); const h = L.h + 2 * p.pad + (p.title ? p.size * 1.4 : 0); return box(p.w, h); }
  draw(ctx, p) { const L = this.L(p), b = this.localBox(p), d = p._draw; ctx.globalAlpha *= clamp(d * 2); g.panel(ctx, b.l, b.t, p.w, b.b - b.t, { r: 16, fill: U.rgba(C.panel, .92), stroke: U.rgba(p.color, .6), width: 2 }); ctx.fillStyle = p.color; ctx.fillRect(b.l, b.t + 16, 5, b.b - b.t - 32); let y = b.t + p.pad; if (p.title) { g.text(ctx, p.title, b.l + p.pad, y + p.size * .5, { size: p.size * .8, weight: 700, color: p.color, anchor: 'l' }); y += p.size * 1.4; } g.layout(ctx, L, { color: C.text, reveal: clamp(d * 1.4 - .3), align: 'left' }, { l: b.l + p.pad, t: y }); }
}
reg('note', Note, (text, o = {}) => new Note(text, o));
})(typeof globalThis !== 'undefined' ? globalThis : window);
