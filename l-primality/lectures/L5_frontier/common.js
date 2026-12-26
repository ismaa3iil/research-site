/* common.js — data and custom mobjects shared by the chapters of lecture 5 (paper C).
   Data copied from lectures/L5_frontier/data/*.json (built from paper C's generated files) and read from
   NTDATA.lambda (shared/data/lambda_spectrum.js). */
(function () {
  const { C, util: U, g } = LP;
  const L5 = LP.L5 = {};
  L5.J = '#C792EA'; L5.GAP = '#FFB07A';
  const D = L5.D = {
    rows64: { 4: 1, 5: 1, 6: 1, 7: 2, 8: 1, 9: 3, 10: 1, 11: 1, 12: 1, 13: 3, 14: 1, 15: 1, 16: 2, 17: 2, 18: 4, 19: 4, 20: 2, 21: 7, 22: 2, 23: 5, 24: 1, 25: 3, 26: 1, 27: 3, 28: 1, 29: 6, 30: 2, 31: 8, 32: 4, 33: 6, 34: 2, 35: 3, 36: 2, 37: 11, 38: 5, 39: 3, 40: 4, 41: 8, 42: 1, 43: 7, 44: 2, 45: 4, 46: 3, 47: 9, 48: 3, 49: 12, 50: 5, 51: 2, 52: 5, 53: 13, 54: 2, 55: 9, 56: 3, 57: 6, 58: 3, 59: 4, 60: 3, 61: 12, 62: 5, 63: 1, 64: 2 },
    rowsC: { 65: 10, 66: 3, 67: 11, 68: 5, 69: 5, 70: 3, 71: 5, 72: 1, 73: 14, 74: 7, 75: 7, 76: 5, 77: 10, 78: 3, 79: 12, 80: 5, 81: 10, 82: 4, 83: 24, 84: 2, 85: 9, 86: 4, 87: 8, 88: 2, 89: 8, 90: 2, 91: 10, 92: 5, 93: 6, 94: 4, 95: 5, 96: 2, 97: 22, 98: 4, 99: 7, 100: 4, 101: 29, 102: 8, 103: 9, 104: 6, 105: 5, 106: 8, 107: 6, 108: 3, 109: 27, 110: 4, 111: 9, 112: 7, 113: 16, 114: 3, 115: 12, 116: 2, 117: 11, 118: 7, 119: 19, 120: 3, 121: 9, 122: 5, 123: 4, 124: 4, 125: 7, 126: 4, 127: 22, 128: 7 },
    complete: [74, 77, 78, 79, 80, 83, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 99, 101, 102, 103, 104, 105, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128],
    open: [65, 66, 67, 68, 69, 70, 71, 72, 73, 75, 76, 81, 82, 84, 97, 98, 100, 106],
    level1: [[67, 2, 2146, 12867, 541], [71, 6, 759, 4547, 299], [73, 8, 586, 3507, 96], [79, 14, 363, 2170, 117], [83, 18, 297, 1774, 204], [89, 24, 239, 1427, 78], [97, 32, 196, 1167, 36], [101, 36, 181, 1080, 51], [103, 38, 175, 1044, 64], [107, 42, 165, 981, 124], [109, 44, 160, 954, 32], [113, 48, 152, 907, 49], [127, 62, 133, 790, 43], [131, 66, 132, 765, 70], [137, 72, 138, 734, 46], [139, 74, 140, 724, 46], [149, 84, 150, 684, 45], [151, 86, 152, 677, 35], [157, 92, 158, 658, 20], [163, 98, 164, 642, 41], [167, 102, 168, 632, 75], [173, 108, 174, 618, 35], [179, 114, 180, 606, 68], [181, 116, 182, 602, 14], [191, 126, 192, 585, 44], [193, 128, 194, 582, 16], [197, 132, 198, 576, 26], [199, 134, 200, 573, 29], [211, 146, 212, 558, 19], [223, 158, 224, 545, 28], [227, 162, 228, 541, 51], [229, 164, 230, 539, 13], [233, 168, 234, 536, 23], [239, 174, 240, 530, 36], [241, 176, 242, 529, 9], [251, 186, 252, 521, 33], [257, 192, 258, 517, 22], [263, 198, 264, 513, 41], [269, 204, 270, 509, 21], [271, 206, 272, 508, 13], [277, 212, 278, 505, 11], [281, 216, 282, 503, 14], [283, 218, 284, 501, 17], [293, 228, 294, 496, 16], [307, 242, 308, 490, 14], [311, 246, 312, 488, 23], [313, 248, 314, 488, 7], [317, 252, 318, 486, 13], [331, 266, 332, 481, 8], [337, 272, 338, 479, 8], [347, 282, 348, 476, 22], [349, 284, 350, 475, 6], [353, 288, 354, 474, 8], [359, 294, 360, 472, 19], [367, 302, 368, 470, 9], [373, 308, 374, 468, 5], [379, 314, 380, 466, 7], [383, 318, 384, 465, 14], [389, 324, 390, 464, 5], [397, 332, 398, 462, 2], [401, 336, 402, 461, 3], [409, 344, 410, 460, 2], [419, 354, 420, 458, 6], [421, 356, 422, 457, 1], [431, 366, 432, 455, 4], [433, 368, 434, 455, 1], [439, 374, 440, 454, 2], [443, 378, 444, 453, 1], [449, 384, 450, 452, 0]],
    pairs: [[1, 13248], [2, 6624], [3, 4416], [4, 3312], [6, 2208], [8, 1656], [9, 1472], [12, 1104], [16, 828], [18, 736], [23, 576], [24, 552], [32, 414], [36, 368], [46, 288], [48, 276], [64, 207], [69, 192], [72, 184], [92, 144], [96, 138]],
    runs: { plain: [[20, 2065], [21, 6771], [22, 23664]], third: [[20, 73519], [21, 198114]], cof: [[22, 239], [24, 1265], [26, 5826], [28, 27600]] },
  };
  L5.count = k => k <= 64 ? (D.rows64[k] || 0) : (D.rowsC[k] || 0);
  L5.isOpen = k => D.open.includes(k);
  L5.fmt = x => U.fmt(typeof x === 'string' ? BigInt(x) : x);
  /* members of the lambda spectrum (rows <= 128) from shared/data */
  L5.members = () => ((typeof NTDATA !== 'undefined' && NTDATA.lambda) ? NTDATA.lambda.members : []);
  L5.rowOf = n => { const s = String(n); const m = L5.members().find(r => r[1] === s); return m ? m[0] : null; };

  /* ------------------------------------------------------------ the MAP of rows 1..128 */
  const fogNoise = (k, t) => .72 + .28 * Math.sin(t * .9 + k * 1.7) * Math.cos(t * .53 + k * .61);
  class SpecMap extends LP.Mob {
    constructor(o) {
      super('specmap', { x: 956, y: 530, cell: 88, gap: 8, a: 1, fog: 1, lift: 0, done: 0, open: 0, labels: 1, hi: 0, hiAmt: 0, hiColor: C.n, hi2: 0, hi2Amt: 0, bright: 0, band: 0, drift: 0, upper: 1, dimUpper: 0, gone: 0, pick: 0, pickAmt: 0, clear: 0 }, o);
      this.usesTime = true;
    }
    dims(p) { return [16 * p.cell + 15 * p.gap, 8 * p.cell + 7 * p.gap]; }
    localBox(p) { const [w, h] = this.dims(p); return { l: -w / 2, t: -h / 2, r: w / 2, b: h / 2 }; }
    tl(k, p) { p = p || this.props; const i = Math.floor((k - 1) / 16), j = (k - 1) % 16; const [w, h] = this.dims(p); return [-w / 2 + j * (p.cell + p.gap), -h / 2 + i * (p.cell + p.gap)]; }
    cellPt(k, t) { const p = t === undefined ? this.props : this.at(t); const [x, y] = this.tl(k, p); return LP.toStage(this, x + p.cell / 2, y + p.cell / 2, t); }
    cellBox(k) { const [x, y] = this.cellPt(k); const s = this.props.cell * LP.scaleOf(this); return LP.toBox({ x, y, w: s, h: s }); }
    draw(ctx, p, t) {
      const A = ctx.globalAlpha, cs = p.cell, tt = p.drift + t * .0; const dr = p._draw;
      for (let k = 1; k <= 128; k++) {
        const [x, y] = this.tl(k, p); const up = k <= 64; const col = (k - 1) % 16;
        if ((p.gone > 0) && L5.isOpen(k)) { ctx.globalAlpha = A * (1 - p.gone); } else ctx.globalAlpha = A;
        let u = up ? U.stag(p.a, k - 1, 64, 8) : clamp01(p.fog * 1.5 + p.lift * 2);
        u = Math.min(u, clamp01(dr * 1.6 - (k - 1) / 128 * .6));
        if (up && !p.upper) u = 0;
        if (u <= 0) continue;
        const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * Math.min(1, u * 1.5) * (up ? 1 - .6 * p.dimUpper : 1);
        g.rrect(ctx, x, y, cs, cs, 8); ctx.fillStyle = '#1b2742'; ctx.fill(); ctx.strokeStyle = '#2a3a5c'; ctx.lineWidth = 2; ctx.stroke();
        const lift = up ? 1 : k === p.clear ? 1 : clamp01((p.lift * 1.35 - col / 16) / .35);
        const n = L5.count(k), sc = up ? LP.ease.outBack(clamp01(u)) : lift;
        if (p.labels) g.text(ctx, String(k), x + 8, y + 18, { size: 28, color: C.dim, anchor: 'l' });
        if (n === 0 && up) g.line(ctx, x + cs / 2 - 14, y + 58, x + cs / 2 + 14, y + 58, { color: C.dim, width: 3 });
        if (sc > 0) for (let i = 0; i < n; i++) { const r = Math.floor(i / 6), c = i % 6; g.dot(ctx, x + 11 + c * 13.2, y + cs - 10 - r * 10.4, 4.6 * sc, C.bad); }
        // fog
        if (!up) {
          const f = (k === p.clear ? 0 : p.fog * (1 - lift)) + p.band * (L5.isOpen(k) ? 1 : 0);
          if (f > 0) { const nz = fogNoise(k, p.drift); ctx.save(); g.rrect(ctx, x, y, cs, cs, 8); ctx.clip(); ctx.fillStyle = U.rgba('#7C879C', Math.min(1, (.35 + .25 * p.bright) * nz * f + .25 * f * (1 - p.band))); ctx.fillRect(x, y, cs, cs);
            for (let b = 0; b < 3; b++) { const bx = x + cs * (.5 + .45 * Math.sin(p.drift * .7 + k * 2.1 + b * 2.4)), by = y + cs * (.5 + .4 * Math.cos(p.drift * .5 + k * 1.3 + b * 1.9)); const G = ctx.createRadialGradient(bx, by, 2, bx, by, cs * .55); G.addColorStop(0, U.rgba('#AAB4C8', .35 * f)); G.addColorStop(1, U.rgba('#AAB4C8', 0)); ctx.fillStyle = G; ctx.fillRect(x, y, cs, cs); }
            ctx.restore(); }
          // status borders
          const di = D.complete.indexOf(k), oi = D.open.indexOf(k);
          if (di >= 0) { const v = clamp01(p.done * 46 / 46 * 1 - 0) ; const w = clamp01(p.done - di); if (w > 0) { ctx.globalAlpha = a0 * w; g.rrect(ctx, x, y, cs, cs, 8); ctx.strokeStyle = C.L; ctx.lineWidth = 3.5; ctx.stroke(); ctx.globalAlpha = a0; } }
          if (oi >= 0) { const w = clamp01(p.open - oi); if (w > 0) { ctx.globalAlpha = a0 * w; g.rrect(ctx, x, y, cs, cs, 8); ctx.strokeStyle = C.d; ctx.lineWidth = 3.5; ctx.setLineDash([9, 6]); ctx.stroke(); ctx.setLineDash([]); if (p.labels) g.text(ctx, '?', x + cs - 12, y + 18, { size: 30, color: C.d, weight: 700 }); const fl = clamp01(1 - Math.abs(p.open - oi - .5) * 2); if (fl > 0) { ctx.globalAlpha = a0 * fl * .5; g.rrect(ctx, x, y, cs, cs, 8); ctx.fillStyle = C.d; ctx.fill(); } ctx.globalAlpha = a0; } }
        }
        ctx.globalAlpha = a0;
        for (const [hk, ha, hc] of [[p.hi, p.hiAmt, p.hiColor], [p.hi2, p.hi2Amt, C.d], [p.pick, p.pickAmt, C.n]]) if (hk === k && ha > 0) { ctx.save(); ctx.globalAlpha = a0 * ha; ctx.shadowColor = hc; ctx.shadowBlur = 24; g.rrect(ctx, x - 3, y - 3, cs + 6, cs + 6, 10); ctx.strokeStyle = hc; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
      }
      ctx.globalAlpha = A;
    }
  }
  const clamp01 = v => Math.max(0, Math.min(1, v));
  L5.clamp01 = clamp01;
  L5.Map = SpecMap;
  L5.map = o => new SpecMap(o || {});
  /* drift the fog slowly during [now, now + dur] (a real, visible motion of the fog texture) */
  L5.drift = (s, map) => { map.bind({ drift: t => t * .35 }); };

  /* ------------------------------------------------------------ the class tag (d, j, K, s) */
  const SLOT = [['d', C.d], ['j', '#C792EA'], ['K', C.text], ['s', C.n]];
  class Tag extends LP.Mob {
    constructor(o) { super('classtag', { w: 760, h: 110, vals: ['', '', '', ''], k: 0, size: 52, stamp: 0, stampText: 'EMPTY', stampColor: C.L, pulse: -1, pulseAmt: 0, labels: 1, border: C.dim, q: 0 }, o); }
    localBox(p) { return { l: -p.w / 2, t: -p.h / 2 - (p.labels ? 46 : 0), r: p.w / 2, b: p.h / 2 }; }
    draw(ctx, p) {
      const d = p._draw, sw = p.w / 4; const A = ctx.globalAlpha;
      ctx.globalAlpha = A * clamp01(d * 2);
      g.panel(ctx, -p.w / 2, -p.h / 2, p.w, p.h, { r: 18, fill: '#16203a', stroke: p.border, width: 2.5 });
      for (let i = 1; i < 4; i++) g.line(ctx, -p.w / 2 + i * sw, -p.h / 2 + 14, -p.w / 2 + i * sw, p.h / 2 - 14, { color: '#2a3a5c', width: 2 });
      for (let i = 0; i < 4; i++) { const cx = -p.w / 2 + (i + .5) * sw; if (p.labels) g.text(ctx, SLOT[i][0], cx, -p.h / 2 - 24, { size: 36, color: C.dim, font: 'sans', italic: true });
        const u = clamp01(p.k - i); if (u > 0 && p.vals[i] !== '') g.text(ctx, String(p.vals[i]), cx, 2 - 14 * (1 - LP.ease.out(u)), { size: p.size, color: SLOT[i][1], weight: 600, alpha: u });
        if (p.pulse === i && p.pulseAmt > 0) { ctx.save(); ctx.globalAlpha = A * p.pulseAmt; g.rrect(ctx, cx - sw / 2 + 8, -p.h / 2 + 8, sw - 16, p.h - 16, 12); ctx.strokeStyle = SLOT[i][1]; ctx.lineWidth = 4; ctx.shadowColor = SLOT[i][1]; ctx.shadowBlur = 18; ctx.stroke(); ctx.restore(); }
        if (p.q && i === 1 && p.vals[1] === '') g.text(ctx, '?', cx, 2, { size: p.size, color: '#C792EA', weight: 700, alpha: p.q }); }
      if (p.stamp > 0) { ctx.save(); ctx.globalAlpha = A * clamp01(p.stamp * 1.5); ctx.rotate(-.12); const s = 1 + 1.2 * (1 - LP.ease.out(clamp01(p.stamp))); ctx.scale(s, s); const tw = LP.textWidth(p.stampText, 46, { weight: 700 }) + 40; g.rrect(ctx, -tw / 2, -34, tw, 68, 10); ctx.fillStyle = U.rgba('#0d1321', .75); ctx.fill(); ctx.strokeStyle = p.stampColor; ctx.lineWidth = 4; ctx.stroke(); g.text(ctx, p.stampText, 0, 2, { size: 46, weight: 700, color: p.stampColor }); ctx.restore(); }
      ctx.globalAlpha = A;
    }
  }
  L5.Tag = Tag;
  L5.tag = (vals, o) => new Tag(Object.assign({ vals: vals.map(String) }, o || {}));
  /* compact tag "(d, j, K, s)" as rich text with a panel */
  L5.mini = (c, o = {}) => LP.text(`(<d>${c[0]}</d>, <phi>${c[1]}</phi>, ${c[2]}, <n>${c[3]}</n>)`, Object.assign({ size: 36, bg: '#16203a', pad: 14, weight: 600 }, o));

  /* ------------------------------------------------------------ anatomy card */
  L5.card = (o) => {
    const w = o.w || 900, x = o.x || 960, y = o.y || 540, lh = o.lh || 62, size = o.size || 36;
    const n = o.lines.length, h = o.h || (96 + n * lh + 24);
    const panel = LP.rect({ x, y, w, h, r: 20, fill: '#16203a', stroke: C.dim, width: 2 });
    const title = LP.text(o.title, { x: x - w / 2 + 36, y: y - h / 2 + 52, size: o.tsize || 40, color: C.n, anchor: 'l', weight: 600 });
    const lines = o.lines.map((s, i) => LP.text(s, { x: x - w / 2 + 36, y: y - h / 2 + 116 + i * lh, size, anchor: 'l' }));
    return { panel, title, lines, all: [panel, title, ...lines], h };
  };

  /* ------------------------------------------------------------ a horizontal "tape" of characters revealed one by one */
  L5.tape = (str, o = {}) => LP.custom((ctx, p) => { const s = p.str; const n = Math.min(s.length, Math.floor(p.k + 1e-6)); const cw = LP.textWidth('0', p.size, { font: 'mono' }); const x0 = -p.w / 2;
    for (let i = 0; i < n; i++) { const c = s[i]; const inHl = p.hls.some(([a, b, col]) => i >= a && i < b); const hc = (p.hls.find(([a, b]) => i >= a && i < b) || [0, 0, C.text])[2]; const u = clamp01(p.k - i); g.text(ctx, c, x0 + (i + .5) * cw, -8 * (1 - u), { size: p.size, font: 'mono', color: inHl && p.hlOn > 0 ? U.mix(C.text, hc, p.hlOn) : C.text, alpha: u }); }
  }, Object.assign({ w: 1500, h: 90, size: 60, k: 0, str, hls: [], hlOn: 0 }, o));
  L5.tapeX = (tape, i) => { const p = tape.props; const cw = LP.textWidth('0', p.size, { font: 'mono' }); return LP.toStage(tape, -p.w / 2 + i * cw, 0)[0]; };

  /* a bar on existing axes that is NOT a child of the axes (so it grows only when created) */
  L5.axBar = (ax, X, Y, o = {}) => { const wd = o.width || .6; const [x0, yb] = ax.p(X - wd / 2, o.base || (ax.props.ylog ? ax.props.yr[0] : 0)); const [x1, yt] = ax.p(X + wd / 2, Y);
    return LP.custom((ctx, p) => { const h = (yb - yt) * LP.ease.smooth(L5.clamp01(p._draw)); if (h <= 0) return; LP.g.rrect(ctx, x0 - p.x, yb - h - p.y, x1 - x0, h, Math.min(6, (x1 - x0) / 4)); ctx.fillStyle = p.fill; ctx.fill(); if (p.outline) { ctx.strokeStyle = p.outline; ctx.lineWidth = 2; ctx.stroke(); } }, { x: (x0 + x1) / 2, y: (yb + yt) / 2, w: Math.max(4, x1 - x0), h: Math.max(4, yb - yt), fill: o.color || C.base, outline: o.outline || null }); };
  L5.grow = (bars, o = {}) => LP.stagger(o.lag === undefined ? .05 : o.lag, ...bars.map(b => LP.create(b, { dur: o.dur || .6 })));

  /* ------------------------------------------------------------ status: complete/open helper strings */
  L5.openList = '65\u201373, 75, 76, 81, 82, 84, 97, 98, 100, 106';
  /* class admissibility (paper C): j multiple of 2^(s-1), K odd, K | j / 2^(s-1), 1 <= j <= d-1; for s = 1, prime powers (not needed here) */
  L5.classes = (d, s) => { const out = []; const q = 1 << (s - 1); for (let j = q; j <= d - 1; j += q) { const m = j / q; for (let K = 1; K <= m; K += 2) if (m % K === 0) out.push([d, j, K, s]); } return out; };
})();
