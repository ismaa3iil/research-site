/* core.js — helpers shared by the instruments of the Explorer: DOM, colours, canvas, URL-hash state,
   a Web Worker running nt.js (built from NT_FACTORY, since file:// pages cannot load worker files). */
(function () {
  'use strict';
  const X = window.EX = {};
  X.C = { base: '#58C4DD', n: '#FFD866', L: '#83C167', d: '#FF8C42', phi: '#C792EA', lam: '#F78FB3', comp: '#FC6255', text: '#E8ECF4', dim: '#7C879C', bg: '#0d1321', panel: '#152038', grid: '#26365a', grid2: '#1d2a45' };
  X.OMEGA = ['#FFD866', '#58C4DD', '#83C167', '#C792EA', '#FF8C42', '#F78FB3', '#FC6255']; // omega = 1..7
  X.STATUS_TEXT = {
    PROVED: 'a theorem with a proof', COMPUTED: 'the result of a computation (program count stated)', CONJECTURE: 'believed, not proved', HEURISTIC: 'a model or plausibility argument',
    OPEN: 'unknown', LITERATURE: 'a published result quoted here', GRH: 'proved under the generalized Riemann hypothesis',
  };

  // ------------------------------------------------------------------ DOM
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    if (props) for (const k in props) {
      const v = props[k]; if (v === undefined || v === null || v === false) continue;
      if (k === 'class') el.className = v; else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'html') el.innerHTML = v; else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity)) { if (c === null || c === undefined || c === false) continue; el.appendChild(typeof c === 'string' || typeof c === 'number' || typeof c === 'bigint' ? document.createTextNode(String(c)) : c); }
    return el;
  }
  X.h = h;
  X.clear = el => { while (el.firstChild) el.removeChild(el.firstChild); return el; };
  X.badge = (status, text) => h('span', { class: 'badge ' + status, title: X.STATUS_TEXT[status] || '' }, text || status);
  X.span = (cls, txt) => h('span', { class: cls }, txt);
  X.panel = (title, hint, ...kids) => h('div', { class: 'panel' }, title ? h('h3', null, title, hint ? h('span', { class: 'hint' }, hint) : null) : null, ...kids);
  /* guide(what, tries): the "what am I looking at / try this" box. tries: [[label, params], ...] */
  X.guide = function (instId, what, tries, open) {
    const d = h('details', { class: 'guide' }, h('summary', null, 'What am I looking at? / Try this'));
    if (open) d.open = true;
    for (const p of [].concat(what)) d.appendChild(h('p', { html: p }));
    if (tries && tries.length) d.appendChild(h('div', { class: 'tries' }, tries.map(([label, params]) => h('button', { onclick: () => X.go(instId, params), title: JSON.stringify(params) }, label))));
    return d;
  };
  X.field = function (label, value, opts) {
    opts = opts || {};
    const inp = h('input', { value: String(value), spellcheck: 'false', style: { width: (opts.width || 120) + 'px' }, title: opts.title || 'integer or expression, e.g. 2^67-1, R(19), Phi(7,10), 10^16+61' });
    const wrap = h('div', { class: 'field' }, h('label', null, label), inp);
    const fire = () => { if (opts.onChange) opts.onChange(inp.value); };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') fire(); });
    inp.addEventListener('change', fire);
    wrap.input = inp; return wrap;
  };
  X.select = function (label, options, value, onChange) {
    const s = h('select', { onchange: () => onChange(s.value) }, options.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; const op = h('option', { value: v }, t); if (String(v) === String(value)) op.selected = true; return op; }));
    const w = h('div', { class: 'field' }, h('label', null, label), s); w.input = s; return w;
  };
  X.button = (text, onclick, cls) => h('button', { class: 'btn ' + (cls || ''), onclick }, text);
  X.kv = pairs => h('div', { class: 'kv' }, pairs.flatMap(([k, v]) => [h('div', null, k), h('div', null, v)]));
  X.parse = function (s) { try { const v = NT.B(String(s)); return { ok: true, v }; } catch (e) { return { ok: false, err: e.message }; } };
  X.fmt = x => NT.group(x);
  X.short = (x, k = 14) => { const s = String(x); return s.length > 2 * k + 3 ? s.slice(0, k) + '\u2026' + s.slice(-k) : NT.group(s); };
  X.facHTML = function (f) { // f: [[p,e],...]
    return f.map(([p, e]) => '<span class="c-n">' + X.short(p) + '</span>' + (e > 1 ? '<sup>' + e + '</sup>' : '')).join(' \u00b7 ');
  };
  X.facStrHTML = s => X.facHTML(String(s).split('*').map(t => { const [p, e] = t.split('^'); return [p, e ? +e : 1]; }));

  // ------------------------------------------------------------------ tooltip
  const tip = h('div', { class: 'tip' }); document.addEventListener('DOMContentLoaded', () => document.body.appendChild(tip));
  X.tip = { show(x, y, text) { tip.textContent = text; tip.style.display = 'block'; const w = tip.offsetWidth, hh = tip.offsetHeight; tip.style.left = Math.min(window.innerWidth - w - 8, x + 14) + 'px'; tip.style.top = Math.min(window.innerHeight - hh - 8, y + 14) + 'px'; }, hide() { tip.style.display = 'none'; } };

  // ------------------------------------------------------------------ canvas
  /* canvas(w, h, {fit, aspect}): a HiDPI canvas; drawing coordinates are CSS pixels; with fit it follows the parent width. */
  X.canvas = function (w, hgt, opts) {
    const el = h('canvas'); const ctx = el.getContext('2d'); const o = { el, ctx, w, h: hgt };
    o.resize = function (W, H) { o.w = W; o.h = H; const r = window.devicePixelRatio || 1; el.width = Math.round(W * r); el.height = Math.round(H * r); el.style.width = W + 'px'; el.style.height = H + 'px'; ctx.setTransform(r, 0, 0, r, 0, 0); };
    o.resize(w, hgt);
    if (opts && opts.fit) {
      const ro = new ResizeObserver(() => { const pw = el.parentElement ? el.parentElement.clientWidth - (opts.pad || 0) : w; const W = Math.max(280, Math.min(opts.max || 4000, pw)); if (Math.abs(W - o.w) > 2) { o.resize(W, opts.aspect ? Math.round(W * opts.aspect) : hgt); if (o.onresize) o.onresize(); } });
      setTimeout(() => el.parentElement && ro.observe(el.parentElement), 0); o.ro = ro;
    }
    o.clear = () => { ctx.clearRect(0, 0, o.w, o.h); };
    return o;
  };
  X.text = function (ctx, s, x, y, opts) {
    opts = opts || {}; ctx.save(); ctx.font = (opts.weight || '') + ' ' + (opts.size || 13) + 'px ' + (opts.mono ? 'Consolas, monospace' : '"Segoe UI", sans-serif'); ctx.fillStyle = opts.color || X.C.text; ctx.textAlign = opts.align || 'left'; ctx.textBaseline = opts.base || 'alphabetic'; ctx.fillText(String(s), x, y); ctx.restore();
  };
  X.alpha = (hex, a) => { const v = parseInt(hex.slice(1), 16); return `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${a})`; };
  X.lerp = (a, b, t) => a + (b - a) * t;
  X.ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
  /* axes(ctx, [x0,y0,W,H], xr, yr, opts): grid, ticks ([value-in-axis-units, label]) and mapping functions fx, fy
     (for log axes the ranges and tick values are exponents, fx/fy take raw values). */
  X.axes = function (ctx, box, xr, yr, opts) {
    opts = opts || {}; const [x0, y0, W, H] = box;
    const lx = opts.xlog, ly = opts.ylog;
    const fx = v => x0 + W * ((lx ? Math.log10(v) : v) - xr[0]) / (xr[1] - xr[0]);
    const fy = v => y0 + H - H * ((ly ? Math.log10(Math.max(v, 1e-300)) : v) - yr[0]) / (yr[1] - yr[0]);
    ctx.save(); ctx.strokeStyle = X.C.grid; ctx.lineWidth = 1; ctx.font = '12px Consolas, monospace'; ctx.fillStyle = X.C.dim;
    for (const t of opts.xticks || []) { const x = x0 + W * (t[0] - xr[0]) / (xr[1] - xr[0]); ctx.globalAlpha = .5; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + H); ctx.stroke(); ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.fillText(t[1], x, y0 + H + 15); }
    for (const t of opts.yticks || []) { const y = y0 + H - H * (t[0] - yr[0]) / (yr[1] - yr[0]); ctx.globalAlpha = .5; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + W, y); ctx.stroke(); ctx.globalAlpha = 1; ctx.textAlign = 'right'; ctx.fillText(t[1], x0 - 5, y + 4); }
    ctx.strokeStyle = X.C.dim; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y0 + H); ctx.lineTo(x0 + W, y0 + H); ctx.stroke();
    if (opts.xlabel) { ctx.textAlign = 'center'; ctx.fillStyle = X.C.dim; ctx.font = '13px "Segoe UI", sans-serif'; ctx.fillText(opts.xlabel, x0 + W / 2, y0 + H + 32); }
    if (opts.ylabel) { ctx.save(); ctx.translate(x0 - (opts.ylabelOff || 44), y0 + H / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillStyle = X.C.dim; ctx.font = '13px "Segoe UI", sans-serif'; ctx.fillText(opts.ylabel, 0, 0); ctx.restore(); }
    ctx.restore(); return { fx, fy };
  };
  X.pow10ticks = (lo, hi, step = 1) => { const t = []; for (let k = Math.ceil(lo); k <= hi; k += step) t.push([k, k === 0 ? '1' : k === 1 ? '10' : '1e' + k]); return t; };
  const loops = new Set();
  X.loop = function (fn) { let alive = true, last = performance.now(); const o = { stop() { alive = false; loops.delete(o); } };
    const step = t => { if (!alive) return; const dt = Math.max(0, Math.min(0.1, (t - last) / 1000)); last = Math.max(last, t); try { fn(dt, t / 1000); } catch (e) { console.error(e); alive = false; return; } requestAnimationFrame(step); };
    requestAnimationFrame(step); loops.add(o); return o; };
  X.stopLoops = () => { for (const o of [...loops]) o.stop(); };

  // ------------------------------------------------------------------ worker running nt.js
  let worker = null, wid = 0; const pending = new Map();
  function workerSource() {
    return `const NT = (${NT_FACTORY.toString()})(self); self.NT = NT;
const tasks = {
  call(a) { return NT[a.fn].apply(null, a.args || []); },
  primeIndex(a, prog) { const spf = NT.sieveSPF(a.N); prog(0.15); const r = NT.primeIndexCounts(a.b, a.N, spf, a.checkpoints, f => prog(0.15 + 0.85 * f)); return r.map(x => ({ X: x.X, total: x.total, counts: [...x.counts.entries()] })); },
  combinedIndex(a, prog) { // primes p <= N: combined index (p-1)/lcm_b ord_p(b) for the set of bases a.bases
    const N = a.N, bs = a.bases; const spf = NT.sieveSPF(N); const counts = new Map(); let tick = 0, total = 0;
    for (let p = 3; p <= N; p += 2) { if (spf[p] !== p) continue; if (++tick % 40000 === 0) prog(p / N); if (bs.some(b => b % p === 0)) continue;
      let L = 1; for (const b of bs) { const o = NT.orderModPrimeSPF(b, p, spf); L = L / NT.gcd(L, o) * o; } const d = (p - 1) / L; counts.set(d, (counts.get(d) || 0) + 1); total++; }
    return { total, counts: [...counts.entries()] }; },
  pspIndex(a, prog) { // base-b Fermat pseudoprimes n <= N (odd composite, gcd(n,b)=1) and their index (n-1)/ord_n(b)
    const N = a.N, b = a.b; const spf = NT.sieveSPF(N); const out = []; let tick = 0;
    for (let n = 9; n <= N; n += 2) { if (spf[n] === n) continue; if (++tick % 200000 === 0) prog(n / N); let ok = true; let x = n; while (x > 1) { const p = spf[x]; if (b % p === 0) { ok = false; break; } x /= p; } if (!ok) continue;
      if (NT.modpow(b, n - 1, n) !== 1) continue; const L = NT.order(b, n); out.push([n, L, (n - 1) / L, NT.factorString(n, '*')]); }
    return out; },
  race(a) { const t0 = performance.now(); const ops = { mul: 0 };
    if (a.which === 'factor') { const fac = NT.factorPartial(a.n, { timeMs: a.timeMs || 20000 }); const tF = performance.now() - t0; if (!fac.complete) return { L: null, reason: 'factorization not finished', factorMs: tF };
      const L = NT.order(a.b, a.n, { ops }); return { L, mul: ops.mul, factorMs: tF, ms: performance.now() - t0, stats: fac.stats }; }
    if (a.which === 'naive') { const r = NT.orderNaive(a.b, a.n, a.max || 2e7); return { L: r.L, mul: r.steps, ms: performance.now() - t0, reason: r.reason }; }
    if (a.which === 'bsgs') { const r = NT.orderBSGS(a.b, a.n, a.bound); return { L: r.L, mul: r.mul, ms: performance.now() - t0, reason: r.reason, baby: r.baby, giant: r.giant }; }
    return null; },
};
self.onmessage = ev => { const { id, task, args } = ev.data; const prog = f => self.postMessage({ id, progress: f });
  try { const r = tasks[task](args, prog); self.postMessage({ id, result: r }); } catch (e) { self.postMessage({ id, error: String(e && e.message || e) }); } };`;
  }
  function getWorker() {
    if (worker) return worker;
    const url = URL.createObjectURL(new Blob([workerSource()], { type: 'text/javascript' }));
    worker = new Worker(url);
    worker.onmessage = ev => { const m = ev.data; const p = pending.get(m.id); if (!p) return; if ('progress' in m) { if (p.onProgress) p.onProgress(m.progress); return; } pending.delete(m.id); if (m.error) p.reject(new Error(m.error)); else p.resolve(m.result); };
    worker.onerror = e => { for (const [, p] of pending) p.reject(new Error('worker error: ' + e.message)); pending.clear(); worker = null; };
    return worker;
  }
  /* X.run(task, args, onProgress) -> Promise. X.nt(fn, ...args) runs NT[fn] in the worker. */
  X.run = function (task, args, onProgress) { return new Promise((resolve, reject) => { const id = ++wid; pending.set(id, { resolve, reject, onProgress }); getWorker().postMessage({ id, task, args }); }); };
  X.nt = (fn, ...args) => X.run('call', { fn, args });
  X.killWorker = () => { if (worker) { worker.terminate(); worker = null; for (const [, p] of pending) p.reject(new Error('cancelled')); pending.clear(); } };

  // ------------------------------------------------------------------ instruments and the URL hash
  X.instruments = []; X.current = null;
  X.register = inst => X.instruments.push(inst);
  X.readHash = function () {
    const s = location.hash.replace(/^#/, ''); const parts = s.split('&'); const id = decodeURIComponent(parts.shift() || '');
    const params = {}; for (const p of parts) { const i = p.indexOf('='); if (i > 0) params[decodeURIComponent(p.slice(0, i))] = decodeURIComponent(p.slice(i + 1)); }
    return { id, params };
  };
  const enc = v => encodeURIComponent(String(v)).replace(/%5E/g, '^').replace(/%2C/g, ',').replace(/%2B/g, '+').replace(/%2A/g, '*');
  X.hashFor = (id, params) => '#' + id + Object.entries(params || {}).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => '&' + k + '=' + enc(v)).join('');
  /* setHash(params): record the instrument's state in the URL without remounting */
  X.setHash = function (params) { if (!X.current) return; const hs = X.hashFor(X.current.id, params); if (hs !== location.hash) history.replaceState(null, '', hs); };
  X.go = function (id, params) { location.hash = X.hashFor(id, params).slice(1); };
  X.mount = function () {
    const { id, params } = X.readHash();
    const inst = X.instruments.find(i => i.id === id) || X.instruments[0];
    X.stopLoops(); if (X.current && X.current.unmount) try { X.current.unmount(); } catch (e) { console.error(e); }
    X.current = inst; const main = document.getElementById('main'); X.clear(main); X.tip.hide();
    document.querySelectorAll('nav.tabs button').forEach(b => b.classList.toggle('on', b.dataset.id === inst.id));
    const p = Object.assign({}, inst.defaults || {}, params);
    const root = h('div', { class: 'inst' }, h('div', { class: 'inst-head' }, h('h2', null, inst.title), h('span', { class: 'sub' }, inst.subtitle || '')));
    main.appendChild(root);
    try { inst.mount(root, p); } catch (e) { root.appendChild(h('div', { class: 'err' }, 'Error: ' + e.message)); console.error(e); }
    document.title = inst.title + ' \u2014 L & Primality Explorer';
    window.scrollTo(0, 0);
  };
  X.start = function () {
    const nav = document.querySelector('nav.tabs');
    X.instruments.forEach((inst, i) => nav.appendChild(h('button', { 'data-id': inst.id, title: inst.subtitle || inst.title, onclick: () => X.go(inst.id, {}) }, h('kbd', null, String(i + 1)), inst.short || inst.title)));
    window.addEventListener('hashchange', X.mount);
    document.addEventListener('keydown', e => {
      const tag = (e.target && e.target.tagName) || ''; if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = parseInt(e.key, 10); if (k >= 1 && k <= X.instruments.length) { X.go(X.instruments[k - 1].id, {}); e.preventDefault(); return; }
      if (e.key === '?') { const g = document.querySelector('details.guide'); if (g) g.open = !g.open; }
      if (X.current && X.current.key) X.current.key(e);
    });
    X.mount();
  };
  // ------------------------------------------------------------------ data helpers
  X.data = () => window.NTDATA || {};
  let lambdaIndex = null;
  X.lambdaMembers = function () {
    if (lambdaIndex) return lambdaIndex; const D = X.data().lambda; if (!D) return null;
    const list = D.members.map(m => ({ d: m[0], n: m[1], fac: m[2], omega: m[3], kappa: m[4], H: m[5], j: m[6], rowComplete: !!m[7], dPhi: m[8], jPhi: m[9] }));
    const byN = new Map(list.map(m => [m.n, m])); lambdaIndex = { list, byN, rows: D.rows };
    // seed the factorization cache of nt.js with the verified factorizations of the table
    for (const m of list) try { NT.rememberFactorization(m.n, m.fac.split('*').map(t => { const [p, e] = t.split('^'); return [p, e ? +e : 1]; })); } catch (e) { console.warn('bad factorization in table', m.n); }
    return lambdaIndex;
  };
  let phiIndex = null;
  X.phiIndex = function () { if (phiIndex) return phiIndex; const D = X.data().phi; if (!D) return null;
    const census = D.census.map(c => ({ n: c[0], d: c[1], j: c[2], dl: c[3], kappa: c[4], omega: c[5], fac: c[6] }));
    const rows = D.rows.map(r => ({ d: r[0], j: r[1], n: r[2], omega: r[3], fac: r[4], dl: r[5], complete: !!r[6] }));
    const byN = new Map(); for (const r of rows) byN.set(r.n, r); for (const c of census) if (!byN.has(c.n)) byN.set(c.n, c);
    phiIndex = { census, rows, byN }; return phiIndex; };
  /* E(d) for d <= 128 from the tables: {members, complete, belowBound} where members are n with
     d_lambda(n) | d and d | n-1. All rows d <= 128 are completely known below 10^28 (paper C). */
  X.rowE = function (d) { const M = X.lambdaMembers(); if (!M || d > 128) return null; const D = BigInt(d);
    const members = M.list.filter(m => d % m.d === 0 && (BigInt(m.n) - 1n) % D === 0n); const row = M.rows.find(r => r.d === d);
    return { members, complete: row ? row.complete : false, row }; };
})();
