/* Helpers shared by the chapters of lecture 2 (global LP.L2). Custom mobjects of this lecture:
   CaseFile (the detective's card), Ladder (Miller-Rabin / q-ladders with rungs), Ring (many residues on a circle,
   coloured by a function of animatable parameters), Machine (the test machine), Stamp (rubber stamp). */
(function () {
  'use strict';
  const { C, util: U, g } = LP;
  const L2 = LP.L2 = {};
  const TAU = Math.PI * 2;

  /* A beat change (s.clear) that comes after the animations of a block but before its narration has ended
     would leave the rest of the sentence over an empty stage. In this lecture such a clear waits until
     the fade-out and the next title (0.6 s) end with the voice. A clear issued right at the start of a
     block is left alone. */
  const clear0 = LP.Scene.prototype.clear;
  LP.Scene.prototype.clear = function (o = {}) {
    if (o.dur === undefined) o = Object.assign({}, o, { dur: .45 });
    const b = this.block, D = o.dur + .6;
    if (b && !o.now && this.t > b.t0 + .5 && this.t < this.voiceEnd - D) this.t = this.voiceEnd - D;
    return clear0.call(this, o);
  };

  /* ------------------------------------------------------------ number formatting */
  L2.th = x => U.fmt(x);                 // thin-space thousands for numbers with 5+ digits
  L2.big = x => NT.group(x, '\u2009');

  /* ------------------------------------------------------------ the case file */
  L2.CASE = [
    'period <L>L = 7</L>',
    'every odd composite lies in some base',
    'index <d>d = 158 730</d>',
    'factor <n>239</n>: proved prime by its period',
    '<n>1 111 111 = 239 \u00b7 4649</n>, total Midy: passes every base-10 test',
    'known period, huge index: weak evidence',
    'a period costs as much as factoring; primality is cheap',
    'rescue: 3 bases, all q: no survivor below 2\u00b710\u2079',
  ];
  /* L2.caseFile(n, o): card showing the first n lines; the line n (if o.add) is returned separately as cf.fresh,
     to be written in. Returns {all: [mobs], panel, fresh, show(), add(), hide()} */
  L2.caseFile = (n, o = {}) => {
    const x = o.x === undefined ? 262 : o.x, y = o.y === undefined ? 540 : o.y, w = o.w || 444, h = o.h || 700;
    const L = x - w / 2 + 26, T = y - h / 2;
    const panel = LP.rect({ x, y, w, h, r: 18, fill: 'rgba(16,24,42,0.97)', stroke: U.rgba(C.n, .75), width: 2.5, z: 20 });
    const tab = LP.text('CASE FILE', { x: L, y: T + 38, anchor: 'l', size: 28, weight: 700, color: C.n, z: 21 });
    const sus = LP.text(o.title || 'Suspect: <n>1 111 111</n>', { x: L, y: T + 86, anchor: 'l', size: 34, weight: 600, z: 21 });
    const rule = LP.line([L, T + 118], [x + w / 2 - 26, T + 118], { color: C.faint, width: 2, z: 21 });
    const mobs = [panel, tab, sus, rule]; let yy = T + 140; const lines = [];
    const upto = o.add ? n + 1 : n;
    for (let i = 0; i < upto && i < L2.CASE.length; i++) {
      const m = LP.text(`<dim>${i + 1}</dim>  ${L2.CASE[i]}`, { x: L, y: yy, anchor: 'tl', size: 28, maxWidth: w - 52, z: 21, color: i < n && o.add ? U.mix(C.text, C.dim, .25) : C.text });
      yy += m.box().h + 14; lines.push(m);
    }
    const fresh = o.add ? lines.pop() : null; mobs.push(...lines);
    const cf = { mobs, panel, fresh, lines, bottom: yy };
    cf.show = (oo = {}) => LP.fadeIn(mobs, { from: 'left', dist: 80, dur: oo.dur || .7 });
    cf.add = () => fresh ? LP.seq(LP.create(fresh, { dur: 1.1 }), LP.indicate(fresh, { color: C.n, scale: 1.05, dur: .8 })) : LP.pause(0);
    cf.hide = (oo = {}) => LP.fadeOut(mobs.concat(fresh ? [fresh] : []), { to: 'left', dist: 80, dur: oo.dur || .6 });
    return cf;
  };

  /* ------------------------------------------------------------ stamp */
  L2.stamp = (str, o = {}) => LP.text(str, Object.assign({ size: 60, weight: 700, color: C.bad, bgStroke: o.color || C.bad, bg: U.rgba(o.color || C.bad, .12), pad: 22, bgR: 14, rot: -0.12, z: 40 }, o));
  L2.stampIn = (m, o = {}) => LP.anim(o.dur || .55, (t0, D) => {
    LP.ensureOn(m, t0); const s = m.props.scale;
    let k = o.from || 1.7;   // start larger, but never wider than the stage allows
    try { const b = m.boxAt(t0), hw = (b.r - b.l) / 2, cx = (b.l + b.r) / 2, room = Math.min(cx, 1920 - cx) - 12; if (hw > 0 && isFinite(room)) k = Math.max(1.12, Math.min(k, room / hw)); } catch (e) { }
    LP.tween(m, '_fade', t0, D * .5, 1, { from: 0, ease: 'out' });
    LP.tween(m, 'scale', t0, D * .6, s, { from: s * k, ease: 'in' });
    LP.tween(m, 'dy', t0 + D * .6, D * .2, 6, { ease: 'out' }); LP.tween(m, 'dy', t0 + D * .8, D * .2, 0, { ease: 'out' });
  }, [m]);

  /* ------------------------------------------------------------ ladder: rungs bottom (i = 0) to top */
  class Ladder extends LP.Mob {
    constructor(o) {
      super('ladder', { rungs: [], gap: 92, rail: 170, k: 0, labelW: 250, valW: 230, size: 36, labSize: 32, token: true, title: '', titleSize: 34, railColor: C.dim, hot: -1, hotColor: C.L, hotU: 0 }, o);
      for (const r of this.props.rungs) { LP.layoutText(r.lab || '', { size: this.props.labSize }); LP.layoutText(r.val || '', { size: this.props.size }); }
      if (this.props.title) LP.layoutText(this.props.title, { size: this.props.titleSize });
    }
    H(p) { return Math.max(0, p.rungs.length - 1) * p.gap; }
    localBox(p) { const H = this.H(p); return { l: -p.rail / 2 - p.labelW, r: p.rail / 2 + p.valW, t: -H / 2 - 50 - (p.title ? p.titleSize * 1.6 : 0), b: H / 2 + 40 }; }
    rungY(i, p = this.props) { return this.H(p) / 2 - i * p.gap; }
    valPt(i) { const p = this.props; return LP.toStage(this, p.rail / 2 + 26 + p.valW / 2 - 40, this.rungY(i)); }
    labPt(i) { const p = this.props; return LP.toStage(this, -p.rail / 2 - 26, this.rungY(i)); }
    valBox(i) { const p = this.props; const L = LP.layoutText(p.rungs[i].val || ' ', { size: p.size }); const [x, y] = LP.toStage(this, p.rail / 2 + 26, this.rungY(i)); const s = LP.scaleOf(this); return LP.toBox({ l: x, r: x + L.w * s, t: y - L.h * s / 2, b: y + L.h * s / 2 }); }
    rungPt(i) { return LP.toStage(this, 0, this.rungY(i)); }
    drawTime() { return .9; }
    draw(ctx, p) {
      const H = this.H(p), d = p._draw, A = ctx.globalAlpha, n = p.rungs.length, r2 = p.rail / 2;
      const top = -H / 2 - 40, bot = H / 2 + 30; const len = (bot - top) * d;
      g.line(ctx, -r2, bot, -r2, bot - len, { color: p.railColor, width: 6 }); g.line(ctx, r2, bot, r2, bot - len, { color: p.railColor, width: 6 });
      if (p.title) g.text(ctx, p.title, 0, top - p.titleSize * .9, { size: p.titleSize, weight: 600, alpha: clamp01(d * 2 - .5) });
      for (let i = 0; i < n; i++) {
        const u = clamp01(p.k - i); if (u <= 0) break; const r = p.rungs[i]; const y = this.rungY(i, p); const c = LP.color(r.color || C.text);
        const hot = p.hot === i ? p.hotU : 0;
        ctx.globalAlpha = A * LP.ease.out(u);
        g.line(ctx, -r2, y, -r2 + p.rail * LP.ease.out(u), y, { color: U.mix(C.line, c, .55 + .45 * hot), width: 7 + 3 * hot });
        if (r.lab) g.text(ctx, r.lab, -r2 - 26, y, { size: p.labSize, color: C.dim, anchor: 'r' });
        if (r.val) { if (hot > 0) { ctx.save(); ctx.shadowColor = U.rgba(c, .9); ctx.shadowBlur = 24 * hot; } g.text(ctx, r.val, r2 + 26, y, { size: p.size * (1 + .12 * hot), color: c, anchor: 'l', weight: 600 }); if (hot > 0) ctx.restore(); }
        if (r.note) g.text(ctx, r.note, r2 + 26 + LP.layoutText(r.val || '', { size: p.size }).w + 22, y, { size: p.labSize, color: LP.color(r.noteColor || C.dim), anchor: 'l' });
      }
      ctx.globalAlpha = A;
      if (p.token && p.k > 0 && p.k < n) { const j = Math.min(n - 1, Math.floor(p.k)); const f = p.k - j; const y = this.rungY(j, p) - (j < n - 1 ? f * p.gap : 0); g.dot(ctx, 0, y + 2, 13, C.n, 1.4); }
    }
  }
  const clamp01 = x => U.clamp(x);
  LP.Ladder = Ladder; L2.ladder = o => new Ladder(o);
  /* the rungs of the q-ladder of n in base b, values from NT; o.labels: exponent labels */
  L2.qLadderRungs = (n, b, q) => {
    const r = NT.qStrongTest(n, b, q); const out = [];
    r.xs.forEach((x, i) => { const one = Number(x) === 1, m1 = Number(x) === n - 1; out.push({ val: String(x) + (m1 ? '  (\u22121)' : ''), color: one ? C.L : m1 ? C.L : C.text, x: Number(x), hit: r.hits.includes(i) }); });
    return { r, rungs: out };
  };

  /* ------------------------------------------------------------ ring of residues drawn in one pass */
  /* L2.ring({n, R, r, x, y, fill: (i, p) => colour or null, ...your own numeric params}) */
  L2.ring = (o) => {
    const fill = o.fill; const n = o.n;
    const m = LP.custom((ctx, p) => {
      const A = ctx.globalAlpha; const r = p.r;
      if (p.circle) { ctx.beginPath(); ctx.arc(0, 0, p.R, -Math.PI / 2, -Math.PI / 2 + TAU * clamp01(p._draw * 1.4)); ctx.strokeStyle = U.rgba(C.dim, .5); ctx.lineWidth = 2; ctx.stroke(); }
      for (let i = 0; i < n; i++) {
        const u = p._draw >= 1 ? 1 : U.stag(p._draw, i, n, Math.max(3, n / 6)); if (u <= 0) continue;
        const c = fill(i, p); if (!c) continue; const a = -Math.PI / 2 + TAU * i / n; const s = (p.size ? p.size(i, p) : 1) * LP.ease.outBack(u);
        ctx.globalAlpha = A; g.dot(ctx, p.R * Math.cos(a), p.R * Math.sin(a), r * s, c, p.halo ? p.halo(i, p) : 0);
      }
      ctx.globalAlpha = A;
      if (p.labels) for (const i of p.labels) { const a = -Math.PI / 2 + TAU * i / n; g.text(ctx, String(i), (p.R + r + 30) * Math.cos(a), (p.R + r + 26) * Math.sin(a), { size: 28, color: C.dim }); }
    }, Object.assign({ w: 2 * o.R + 2 * (o.r || 8) + 120, h: 2 * o.R + 2 * (o.r || 8) + 100, circle: true, r: 8, labels: null }, o));
    m.pt = (i, R) => { const a = -Math.PI / 2 + TAU * i / n; R = R === undefined ? m.props.R : R; return LP.toStage(m, R * Math.cos(a), R * Math.sin(a)); };
    m.drawTime = () => 1.6;
    return m;
  };

  /* ------------------------------------------------------------ the test machine */
  /* a box with a formula on its face, an input slot (left), a base dial (top) and an output lamp (right) */
  L2.machine = (o = {}) => {
    const x = o.x === undefined ? 960 : o.x, y = o.y === undefined ? 470 : o.y, w = o.w || 640, h = o.h || 300;
    const body = LP.rect({ x, y, w, h, r: 26, fill: '#1a2742', stroke: U.rgba(C.base, .8), width: 4 });
    const title = LP.text(o.title || 'FERMAT TEST', { x, y: y - h / 2 + 42, size: 30, weight: 700, color: C.dim });
    const face = LP.tex(o.face || String.raw`\cb{b}^{\,\cn{n}-1}\bmod \cn{n}\ \overset{?}{=}\ 1`, { x, y: y + 22, size: o.faceSize || 66 });
    const slot = LP.rect({ x: x - w / 2, y: y + 10, w: 26, h: 120, r: 8, fill: C.bg0, stroke: C.dim, width: 3 });
    const dial = LP.circle({ x: x + w / 2 - 70, y: y - h / 2, r: 46, fill: '#0f1830', stroke: C.base, width: 4 });
    const dialTxt = LP.text(`<base>b = ${o.b || 10}</base>`, { x: x + w / 2 - 70, y: y - h / 2, size: 30, weight: 700 });
    const lamp = LP.circle({ x: x + w / 2 + 110, y: y + 10, r: 62, fill: '#0f1830', stroke: C.dim, width: 4 });
    const lampTxt = LP.text('', { x: x + w / 2 + 110, y: y + 10, size: 40, weight: 700, color: C.text });
    const verdict = LP.text('', { x: x + w / 2 + 110, y: y + 110, size: 34, weight: 700, color: C.text });
    const all = [body, title, face, slot, dial, dialTxt, lamp, lampTxt];
    return { all, body, title, face, slot, dial, dialTxt, lamp, lampTxt, verdict, x, y, w, h, inPt: [x - w / 2 - 120, y + 10], lampPt: [x + w / 2 + 110, y + 10] };
  };
  /* animation: a number token slides into the slot, the lamp shows value v and the verdict */
  L2.feed = (M, tok, v, ok, o = {}) => {
    const c = ok ? C.L : C.bad;
    return LP.seq(
      LP.par(LP.fadeIn(tok, { from: 'left', dist: 160, dur: .5 })),
      LP.to(tok, { x: M.x - M.w / 2 + 10, opacity: 0 }, { dur: .55, ease: 'in' }),
      LP.par(LP.to(M.lamp, { fill: U.rgba(c, .3), stroke: c }, { dur: .35 }), LP.retext(M.lampTxt, String(v), { dur: .35 }), LP.to(M.lampTxt, { color: c }, { dur: .2 }), LP.indicate(M.lamp, { color: null, scale: 1.12, glow: 30, dur: .6 }),
        o.verdict ? LP.seq(LP.retext(M.verdict, o.verdict, { dur: .3 }), LP.to(M.verdict, { color: c }, { dur: .2 })) : LP.pause(0)));
  };

  /* ------------------------------------------------------------ misc */
  /* a horizontal log ruler: L2.logRuler({x, y, len, lo, hi}) -> custom with p(v) */
  L2.logRuler = (o) => {
    const m = LP.custom((ctx, p) => {
      const A = ctx.globalAlpha; const d = p._draw; const x0 = -p.len / 2;
      g.line(ctx, x0, 0, x0 + p.len * d, 0, { color: C.dim, width: 4 });
      for (let e = p.lo; e <= p.hi; e++) { const x = x0 + (e - p.lo) / (p.hi - p.lo) * p.len; const u = clamp01(d * 1.3 - (e - p.lo) / (p.hi - p.lo)); if (u <= 0) continue; ctx.globalAlpha = A * u; g.line(ctx, x, -12, x, 12, { color: C.dim, width: 3 }); if ((e - p.lo) % (p.every || 1) === 0) g.text(ctx, e === 0 ? '1' : e === 1 ? '10' : '10' + U.sup(e), x, 42, { size: 30, color: C.dim }); }
      ctx.globalAlpha = A;
    }, Object.assign({ w: o.len + 60, h: 90, every: 1 }, o));
    m.p = v => LP.toStage(m, -m.props.len / 2 + (Math.log10(v) - m.props.lo) / (m.props.hi - m.props.lo) * m.props.len, 0);
    return m;
  };
  /* a vertical tick + label on a ruler */
  L2.tick = (pt, label, color, o = {}) => {
    const up = o.up !== false; const hgt = o.len || 48; const ln = LP.line([pt[0], pt[1]], [pt[0], pt[1] + (up ? -hgt : hgt)], { color, width: 5 });
    const tx = LP.text(label, { x: pt[0] + (o.dx || 0), y: pt[1] + (up ? -hgt - 26 : hgt + 26), size: o.size || 32, color, weight: 600 });
    return [ln, tx];
  };
  L2.clamp01 = clamp01;
  /* in-browser timing for the Race chart activity (cached): naive stepping on full-period primes of 5-7 digits,
     one Miller-Rabin round (strong test, base 2) on a 300-digit prime */
  L2.browserRace = () => {
    if (L2._race) return L2._race;
    const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
    const pts = []; let naiveS = 0, naiveD = 0, naiveSteps = 1;
    for (const D of [5, 6, 7]) { let p = 10 ** (D - 1) + 1; while (!(NT.isPrime(p) && NT.order(10, p) === p - 1)) p++; const t0 = now(); const r = NT.orderNaive(10, p, 1e8); const dt = Math.max(1e-6, (now() - t0) / 1000); pts.push([D, dt]); naiveS = dt; naiveD = D; naiveSteps = r.steps; }
    const big = NT.B(NT.parse('nextprime(10^299)')); const t1 = now(); for (let i = 0; i < 5; i++) NT.strongTest(big, 2 + i); const mrS = Math.max(1e-6, (now() - t1) / 5000); pts.push([300, mrS]);
    L2._race = { pts, naiveS, naiveD, naiveSteps, mrS }; return L2._race;
  };
})();
