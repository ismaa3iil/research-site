/* LP drawing helpers: rich text (tags + inline $TeX$), typeset formulas, arrows. */
(function (G) {
'use strict';
const LP = G.LP, U = LP.util, C = LP.C, clamp = U.clamp, lerp = U.lerp;
const g = LP.g = {};

/* ------------------------------------------------------------------ formulas */
LP.glyphs = LP.glyphs || {}; LP.formulas = LP.formulas || {}; LP.texUsed = new Set(); LP.texMissing = new Set();
LP.addFormulas = o => { Object.assign(LP.glyphs, o.glyphs); Object.assign(LP.formulas, o.items); itemCache.clear(); };
const EM = 9.963;                      // 10pt in dvisvgm units
const itemCache = new Map();
LP.texItem = src => {
  src = String(src).trim(); LP.texUsed.add(src); let it = itemCache.get(src); if (it) return it;
  const f = LP.formulas[src];
  if (!f) { LP.texMissing.add(src); const n = src.replace(/\\(mathcolor|c[bnLd]|cphi|clam|cbad|cdim|part|text|mathrm|operatorname)\b/g, '').replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}^_\\\s]/g, '').length; return { missing: true, src, w: Math.max(6, n * 5.2), asc: 8, desc: 3, glyphs: [], parts: {} }; }
  /* f = {w, a:ascent, d:descent, g:[[gid,x,y,colour|0]|['r',x,y,w,h,colour|0]...], p:{name:[[i0,i1],...]}} ; baseline at y=0 */
  it = { src, w: f.w, asc: f.a, desc: f.d, parts: f.p || {}, glyphs: f.g.map(q => q[0] === 'r' ? { r: true, id: 'rect', x: q[1], y: q[2], rw: q[3], rh: q[4], col: q[5] || null, b: [0, 0, q[3], q[4]], len: 2 * (q[3] + q[4]) } : { id: q[0], x: q[1], y: q[2], col: q[3] || null, b: (LP.glyphs[q[0]] || { b: [0, 0, 1, 1] }).b, len: (LP.glyphs[q[0]] || { l: 10 }).l }) };
  itemCache.set(src, it); return it;
};
const pathCache = new Map();
const glyphPath = id => { let p = pathCache.get(id); if (!p) { p = new Path2D((LP.glyphs[id] || { d: '' }).d); pathCache.set(id, p); } return p; };
/* draw one glyph; ctx is in glyph units. w: writing progress 0..1 */
g.glyph = (ctx, gl, color, w, k) => {
  ctx.fillStyle = color;
  if (gl.r) { if (w >= 1) ctx.fillRect(0, 0, gl.rw, gl.rh); else if (w > 0) ctx.fillRect(0, 0, gl.rw * w, gl.rh); return; }
  const P = glyphPath(gl.id);
  if (w >= 1) { ctx.fill(P); return; } if (w <= 0) return;
  const a = ctx.globalAlpha; ctx.strokeStyle = color; ctx.lineWidth = 1.6 / k; ctx.setLineDash([gl.len * clamp(w / .7) + .01, gl.len * 1.2]); if (w > .75) ctx.globalAlpha = a * (1 - (w - .75) * 3); ctx.stroke(P); ctx.setLineDash([]);
  if (w > .45) { ctx.globalAlpha = a * clamp((w - .45) / .55); ctx.fill(P); } ctx.globalAlpha = a;
};
const texFallback = (ctx, it, size) => { const k = size / EM; ctx.save(); ctx.strokeStyle = C.bad; ctx.setLineDash([6, 5]); ctx.lineWidth = 1.5; ctx.strokeRect(0, -it.asc * k, it.w * k, (it.asc + it.desc) * k); ctx.fillStyle = C.bad; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; let fs = Math.min(size * .5, 30); const tw = LP.textWidth(it.src, fs, { font: 'mono' }); if (tw > it.w * k - 6) fs *= (it.w * k - 6) / tw; ctx.font = LP.fontCss(Math.max(8, fs), { font: 'mono' }); ctx.fillText(it.src, 3, 0); ctx.restore(); };
/* baseline-left at the origin of ctx */
g.texItem = (ctx, it, size, color, write = 1) => {
  if (it.missing) { ctx.globalAlpha *= clamp(write); texFallback(ctx, it, size); return; }
  const k = size / EM, n = it.glyphs.length;
  for (let i = 0; i < n; i++) { const gl = it.glyphs[i]; const w = write >= 1 ? 1 : U.stag(write, i, n, 5); if (w <= 0) continue; ctx.save(); ctx.scale(k, k); ctx.translate(gl.x, gl.y); g.glyph(ctx, gl, gl.col || color, w, k); ctx.restore(); }
};
g.EM = EM;
/* convenience for custom drawings: g.tex(ctx, src, x, y, size, {color, anchor:'c'|'l'|'r', alpha, write, base}) */
g.tex = (ctx, src, x, y, size = 48, o = {}) => { const it = LP.texItem(src), k = size / EM, an = o.anchor || 'c'; ctx.save(); if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha; ctx.translate(x - (an === 'c' ? it.w * k / 2 : an === 'r' ? it.w * k : 0), y + (o.base ? 0 : (it.asc - it.desc) * k / 2)); g.texItem(ctx, it, size, LP.color(o.color || C.text), o.write === undefined ? 1 : o.write); ctx.restore(); };

/* ------------------------------------------------------------------ rich text: <b> <i> <m> (mono), role tags <n> <L> <d> <phi> <lam> <base> <bad> <dim> <good>, inline $TeX$ */
const TAGS = { b: { weight: 700 }, i: { italic: true }, m: { font: 'mono' }, base: { color: C.base }, n: { color: C.n }, L: { color: C.L }, d: { color: C.d }, phi: { color: C.phi }, lam: { color: C.lam }, bad: { color: C.bad }, dim: { color: C.dim }, good: { color: C.L }, white: { color: C.white } };
LP.textTags = TAGS;
const layCache = new Map();
/* returns {w, h, base, lines:[{w, y, toks:[{x,w,str|it,st}]}], n} ; y = baseline relative to the top of the box */
LP.layoutText = (str, o) => {
  str = String(str); const size = o.size || 40; const key = `${str}\u0001${size}|${o.weight || 400}|${o.font || ''}|${o.italic || ''}|${o.maxWidth || 0}|${o.lineHeight || ''}|${Object.keys(LP.formulas).length}`;
  let L = layCache.get(key); if (L) { for (const s of L.tex) LP.texUsed.add(s); return L; }
  const words = []; const st0 = { weight: o.weight || 400, italic: !!o.italic, font: o.font || 'sans', color: null }; const stack = [st0]; let glue = false; const tex = [];
  const segs = str.split(/((?<!\\)\$(?:[^$\\]|\\.)+\$|<\/?[A-Za-z]+>|\n)/);
  for (const s of segs) {
    if (s === undefined || s === '') continue; const st = stack[stack.length - 1];
    if (s === '\n') { words.push({ nl: true }); glue = false; continue; }
    let m; if ((m = /^<([A-Za-z]+)>$/.exec(s)) && TAGS[m[1]]) { stack.push(Object.assign({}, st, TAGS[m[1]])); continue; }
    if ((m = /^<\/([A-Za-z]+)>$/.exec(s)) && TAGS[m[1]]) { if (stack.length > 1) stack.pop(); continue; }
    if (s.length > 2 && s[0] === '$' && s[s.length - 1] === '$') { const src = '\\textstyle ' + s.slice(1, -1); tex.push(src); const it = LP.texItem(src); const fs = size * 1.13; words.push({ it, src, fs, st, w: it.w * fs / EM, glue }); glue = true; continue; }
    const t = s.replace(/\\\$/g, '$'); const parts = t.split(/( +)/);
    for (const q of parts) { if (q === '') continue; if (/^ +$/.test(q)) { glue = false; words.push({ sp: true, w: LP.textWidth(q, size, st), st }); continue; } words.push({ str: q, st, w: LP.textWidth(q, size, st), glue }); glue = true; }
  }
  const lines = []; let cur = { toks: [], w: 0 }; const lh = size * (o.lineHeight || 1.36); const flush = () => { while (cur.toks.length && cur.toks[cur.toks.length - 1].sp) cur.w -= cur.toks.pop().w; lines.push(cur); cur = { toks: [], w: 0 }; };
  for (let i = 0; i < words.length; i++) { const w = words[i]; if (w.nl) { flush(); continue; } if (w.sp && !cur.toks.length && lines.length && o.maxWidth) continue;
    if (o.maxWidth && !w.sp && !w.glue) { let ww = w.w; for (let j = i + 1; j < words.length && words[j].glue; j++) ww += words[j].w; if (cur.w + ww > o.maxWidth && cur.toks.length) flush(); }
    cur.toks.push({ x: cur.w, w: w.w, str: w.str, it: w.it, fs: w.fs, st: w.st, sp: w.sp }); cur.w += w.w; } flush();
  let y = 0, n = 0, prevD = 0;
  lines.forEach((ln, i) => { let as = size * .80, ds = size * .14; for (const t of ln.toks) if (t.it) { as = Math.max(as, t.it.asc * t.fs / EM); ds = Math.max(ds, t.it.desc * t.fs / EM); } if (i === 0) y = as; else y += Math.max(lh, prevD + as + size * .22); ln.y = y; prevD = ds; for (const t of ln.toks) if (!t.sp) t.i = n++; });
  L = { w: Math.max(...lines.map(l => l.w)), h: lines[lines.length - 1].y + prevD, base: lines[0].y, lines, n, tex, size }; if (layCache.size > 8000) layCache.clear(); layCache.set(key, L); return L;
};
LP.anchorBox = (an, w, h, base) => { let l = -w / 2, t = -h / 2; an = an || 'c'; if (/base/.test(an)) { t = -base; if (an[0] === 'l') l = 0; if (an[0] === 'r') l = -w; } else { if (/l/.test(an)) l = 0; if (/r/.test(an)) l = -w; if (/t/.test(an)) t = 0; if (/b/.test(an)) t = -h; } return { l, t, r: l + w, b: t + h }; };
g.layout = (ctx, L, o, box) => {   // draw a layout with its box at `box`; o: color, reveal, align
  const P = o.reveal === undefined ? 1 : o.reveal; const A = ctx.globalAlpha; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; const ov = Math.min(4, Math.max(1, L.n * .4));
  for (const ln of L.lines) { const x0 = box.l + (o.align === 'center' ? (L.w - ln.w) / 2 : o.align === 'right' ? L.w - ln.w : 0);
    for (const t of ln.toks) { if (t.sp) continue; const u = P >= 1 ? 1 : U.stag(P, t.i, L.n, ov); if (u <= 0) continue; const e = LP.ease.out(u); const x = x0 + t.x, y = box.t + ln.y + (1 - e) * L.size * .25; ctx.globalAlpha = A * e; const col = t.st.color || o.color || C.text;
      if (t.it) { ctx.save(); ctx.translate(x, y); g.texItem(ctx, t.it, t.fs, col, 1); ctx.restore(); } else { ctx.font = LP.fontCss(L.size, t.st); ctx.fillStyle = col; ctx.fillText(t.str, x, y); } } }
  ctx.globalAlpha = A;
};
/* g.text(ctx, 'rich text', x, y, {size, color, anchor, weight, font, alpha, maxWidth, reveal, align}) */
g.text = (ctx, str, x, y, o = {}) => { const L = LP.layoutText(str, o); const b = LP.anchorBox(o.anchor, L.w, L.h, L.base); ctx.save(); if (o.alpha !== undefined) ctx.globalAlpha *= clamp(o.alpha); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); g.layout(ctx, L, { color: LP.color(o.color || C.text), reveal: o.reveal, align: o.align || (/l/.test(o.anchor || 'c') ? 'left' : /r/.test(o.anchor || 'c') ? 'right' : 'center') }, b); ctx.restore(); return L; };

/* ------------------------------------------------------------------ shapes */
g.line = (ctx, x1, y1, x2, y2, o = {}) => { ctx.strokeStyle = LP.color(o.color || C.text); ctx.lineWidth = o.width || 3; ctx.lineCap = o.cap || 'round'; if (o.dash) ctx.setLineDash(o.dash); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); if (o.dash) ctx.setLineDash([]); };
g.head = (ctx, x, y, ang, size, color) => { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-size, -size * .46); ctx.quadraticCurveTo(-size * .72, 0, -size, size * .46); ctx.closePath(); ctx.fillStyle = LP.color(color); ctx.fill(); ctx.restore(); };
g.arrow = (ctx, x1, y1, x2, y2, o = {}) => { const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1), h = Math.min(o.head || 18 + (o.width || 3) * 1.2, L * .6); if (L < 1) return; g.line(ctx, x1 + (o.both ? Math.cos(a) * h * .8 : 0), y1 + (o.both ? Math.sin(a) * h * .8 : 0), x2 - Math.cos(a) * h * .8, y2 - Math.sin(a) * h * .8, o); g.head(ctx, x2, y2, a, h, o.color || C.text); if (o.both) g.head(ctx, x1, y1, a + Math.PI, h, o.color || C.text); };
g.quad = (p0, c, p1, u) => { const v = 1 - u; return [v * v * p0[0] + 2 * u * v * c[0] + u * u * p1[0], v * v * p0[1] + 2 * u * v * c[1] + u * u * p1[1]]; };
/* quadratic curve from p0 to p1 with control c, drawn up to u, with a head */
g.curve = (ctx, p0, c, p1, u = 1, o = {}) => { if (u <= 0) return; const N = 28, h = o.head === 0 ? 0 : (o.head || 16 + (o.width || 3)); ctx.strokeStyle = LP.color(o.color || C.text); ctx.lineWidth = o.width || 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (o.dash) ctx.setLineDash(o.dash); const e = g.quad(p0, c, p1, u); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); let q = p0; for (let i = 1; i <= N; i++) { const z = g.quad(p0, c, p1, u * i / N); if (h && Math.hypot(z[0] - e[0], z[1] - e[1]) < h * .75) break; q = z; ctx.lineTo(z[0], z[1]); } ctx.stroke(); if (o.dash) ctx.setLineDash([]); if (h) { const len = Math.hypot(e[0] - p0[0], e[1] - p0[1]); g.head(ctx, e[0], e[1], Math.atan2(e[1] - q[1], e[0] - q[0]), Math.min(h, len), o.color || C.text); } };
g.rrect = (ctx, x, y, w, h, r) => { r = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); };
g.panel = (ctx, x, y, w, h, o = {}) => { g.rrect(ctx, x, y, w, h, o.r === undefined ? 16 : o.r); if (o.fill !== null) { ctx.fillStyle = LP.color(o.fill || C.panel); ctx.fill(); } if (o.stroke) { ctx.strokeStyle = LP.color(o.stroke); ctx.lineWidth = o.width || 2; ctx.stroke(); } };
g.dot = (ctx, x, y, r, color, glow) => { color = LP.color(color || C.text); if (glow) { const R = r * (2.2 + glow); const G2 = ctx.createRadialGradient(x, y, r * .5, x, y, R); G2.addColorStop(0, U.rgba(color, .55)); G2.addColorStop(1, U.rgba(color, 0)); ctx.fillStyle = G2; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill(); } ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
g.poly = (ctx, pts, u = 1, closed) => { ctx.beginPath(); if (!pts.length) return null; if (closed) pts = pts.concat([pts[0]]); ctx.moveTo(pts[0][0], pts[0][1]); if (u >= 1) { for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); return pts[pts.length - 1]; } let L = 0; const d = []; for (let i = 1; i < pts.length; i++) { const q = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); d.push(q); L += q; } let left = L * u, e = pts[0]; for (let i = 1; i < pts.length; i++) { if (d[i - 1] <= left) { ctx.lineTo(pts[i][0], pts[i][1]); left -= d[i - 1]; e = pts[i]; } else { const f = d[i - 1] ? left / d[i - 1] : 0; e = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; ctx.lineTo(e[0], e[1]); break; } } return e; };

/* fonts and headless drawing */
LP.loadFonts = async () => { if (!G.document || !LP.fontData) return; await Promise.all(LP.fontData.map(async f => { const ff = new FontFace(f.f, Uint8Array.from(atob(f.d), c => c.charCodeAt(0)), { weight: String(f.w), style: f.s }); await ff.load(); document.fonts.add(ff); })); };
if (typeof Path2D === 'undefined') G.Path2D = class { };
LP.nullContext = () => { const grad = { addColorStop() { } }; const st = {}; return new Proxy(st, { get: (o, k) => k === 'globalAlpha' ? (o[k] === undefined ? 1 : o[k]) : k in o ? o[k] : (/^create.*Gradient$/.test(String(k)) ? () => grad : k === 'measureText' ? s => ({ width: LP.textWidth(s, 30) }) : k === 'getImageData' ? () => ({ data: [] }) : () => undefined), set: (o, k, v) => { o[k] = v; return true; } }); };
})(typeof globalThis !== 'undefined' ? globalThis : window);
