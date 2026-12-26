/* LP web player: boot, stage, controls, captions, activities, presenter mode, and the render API used by the tools. */
(function (G) {
'use strict';
const LP = G.LP, U = LP.util, C = LP.C, g = LP.g, clamp = U.clamp;
const $ = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const k in attrs) { if (k === 'style') Object.assign(e.style, attrs[k]); else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]); else if (k === 'html') e.innerHTML = attrs[k]; else e.setAttribute(k, attrs[k]); } for (const c of kids.flat()) if (c !== null && c !== undefined) e.append(c.nodeType ? c : document.createTextNode(String(c))); return e; };
const fmtT = s => { s = Math.max(0, s); const m = Math.floor(s / 60), x = Math.floor(s % 60); return `${m}:${String(x).padStart(2, '0')}`; };
const Q = new URLSearchParams(location.search);
LP.mode = Q.get('mode') || 'web';

/* ------------------------------------------------------------------ loading */
const loadScript = src => new Promise(res => { const s = document.createElement('script'); s.src = src; s.onload = () => res(true); s.onerror = () => res(false); document.head.appendChild(s); });
LP.boot = async () => {
  try {
    await LP.loadFonts();
    if (!LP.lec) throw new Error('lecture.js did not call LP.lecture({...})');
    for (const f of LP.lec.scripts || []) if (!(await loadScript(f))) console.warn('could not load ' + f);
    for (const id of LP.lec.chapters) if (!(await loadScript(`chapters/${id}.js`))) throw new Error(`could not load chapters/${id}.js`);
    LP.build(); if (LP.pending) await Promise.all(LP.pending);
    const W = LP.built; W.chapters.forEach(s => { s.caps = LP.captions(s); s.warnings.forEach(w => console.warn(`[${s.id}] ${w}`)); });
    if (LP.texMissing.size) console.warn(`${LP.texMissing.size} formula(s) not typeset yet; run: node tools/build.mjs ${LP.lec.id} tex`);
    if (LP.mode === 'render') setupRender(); else setupPlayer();
  } catch (e) { console.error(e); document.body.append($('pre', { style: { color: '#FC6255', font: '20px monospace', padding: '40px', whiteSpace: 'pre-wrap' } }, 'Lecture failed to load:\n' + (e.stack || e))); G.LPR = { error: String(e.stack || e) }; }
};
const chapterAt = T => { const cs = LP.built.chapters; let i = 0; while (i < cs.length - 1 && T >= cs[i].offset + cs[i].dur - 1e-9) i++; return i; };
LP.drawAt = (ctx, T, mode) => { const cs = LP.built.chapters, i = chapterAt(T), s = cs[i]; s.draw(ctx, clamp(T - s.offset, 0, s.dur - 1e-6), { mode }); return [i, T - s.offset]; };

/* ------------------------------------------------------------------ render mode (used by snap.mjs and render.mjs) */
function setupRender() {
  document.body.style.margin = 0; document.body.style.background = '#000';
  const cv = $('canvas', { width: 1920, height: 1080 }); document.body.append(cv); const ctx = cv.getContext('2d');
  let last = null;
  const sheetCv = document.createElement('canvas');
  G.LPR = {
    ready: true,
    info: () => ({ id: LP.lec.id, title: LP.lec.title, dur: LP.built.dur, fps: LP.FPS, chapters: LP.built.chapters.map(s => ({ id: s.id, title: s.title, offset: s.offset, dur: s.dur, blocks: s.blocks.length, measured: s.blocks.every(b => b.measured), warnings: s.warnings })), missing: [...LP.texMissing], errors: LP.errors }),
    /* draw global time T; returns a data URL, or '' if the picture equals the previous one (dedupe=true) */
    frame: (T, fmt = 'image/jpeg', q = .93, dedupe = false) => { const i = chapterAt(T), s = LP.built.chapters[i], tl = clamp(T - s.offset, 0, s.dur - 1e-6); if (dedupe) { const st = [i].concat(s.state(tl)); if (last && LP.sameState(st, last)) return ''; last = st; } ctx.setTransform(1, 0, 0, 1, 0, 0); s.draw(ctx, tl, { mode: 'video' }); return cv.toDataURL(fmt, q); },
    /* contact sheet: thumbnails of times ts (or t0..t1 in n steps) */
    sheet: (o) => { const ts = o.times || U.range(o.n).map(i => o.t0 + (o.t1 - o.t0) * i / Math.max(1, o.n - 1)); const cols = o.cols || 4, tw = o.w || 480, th = tw * 9 / 16, pad = 10, lab = 30; const rows = Math.ceil(ts.length / cols); sheetCv.width = cols * (tw + pad) + pad; sheetCv.height = rows * (th + lab + pad) + pad; const c = sheetCv.getContext('2d'); c.fillStyle = '#05070c'; c.fillRect(0, 0, sheetCv.width, sheetCv.height);
      ts.forEach((T, k) => { const x = pad + (k % cols) * (tw + pad), y = pad + Math.floor(k / cols) * (th + lab + pad); c.save(); c.translate(x, y + lab); c.beginPath(); c.rect(0, 0, tw, th); c.clip(); c.scale(tw / 1920, th / 1080); const [i, tl] = LP.drawAt(c, T, 'video'); c.restore(); c.fillStyle = '#E8ECF4'; c.font = '600 20px LPMono, monospace'; c.textBaseline = 'middle'; const s = LP.built.chapters[i]; const b = s.blockAt(tl); c.fillText(`${T.toFixed(1)}s  ${s.id} ${tl.toFixed(1)}s${b ? '  #' + b.i : ''}`, x + 4, y + lab / 2); });
      return sheetCv.toDataURL('image/png'); },
    captions: () => LP.built.chapters.map(s => ({ id: s.id, offset: s.offset, caps: s.caps }))
  };
}

/* ------------------------------------------------------------------ rich text to DOM (tags and $TeX$) */
const TAGC = { n: C.n, L: C.L, d: C.d, phi: C.phi, lam: C.lam, base: C.base, bad: C.bad, dim: C.dim, good: C.L, white: C.white };
LP.richDOM = (str, size = 32) => {
  const wrap = $('span'); const stack = [wrap];
  for (const s of String(str).split(/((?<!\\)\$(?:[^$\\]|\\.)+\$|<\/?[A-Za-z]+>|\n)/)) {
    if (!s) continue; const top = stack[stack.length - 1]; let m;
    if (s === '\n') { top.append($('br')); continue; }
    if ((m = /^<([A-Za-z]+)>$/.exec(s)) && (TAGC[m[1]] || 'bim'.includes(m[1]))) { const e = $('span', { style: TAGC[m[1]] ? { color: TAGC[m[1]] } : m[1] === 'b' ? { fontWeight: 700 } : m[1] === 'i' ? { fontStyle: 'italic' } : { fontFamily: 'LPMono, monospace' } }); top.append(e); stack.push(e); continue; }
    if (/^<\/([A-Za-z]+)>$/.test(s)) { if (stack.length > 1) stack.pop(); continue; }
    if (s.length > 2 && s[0] === '$' && s[s.length - 1] === '$') { const it = LP.texItem('\\textstyle ' + s.slice(1, -1)); const fs = size * 1.13, k = fs / g.EM, R = 2; const w = Math.ceil(it.w * k + 4), as = it.asc * k + 2, ds = it.desc * k + 2; const cv = $('canvas', { width: w * R, height: Math.ceil((as + ds) * R) }); cv.style.width = w + 'px'; cv.style.height = (as + ds) + 'px'; cv.style.verticalAlign = (-ds) + 'px'; const c = cv.getContext('2d'); c.scale(R, R); c.translate(2, as); g.texItem(c, it, fs, top.style.color || C.text, 1); top.append(cv); continue; }
    top.append(document.createTextNode(s.replace(/\\\$/g, '$')));
  }
  return wrap;
};

/* ------------------------------------------------------------------ mini scene for live demos inside activities */
LP.miniScene = (fn, values) => { const lec = LP.lec || { chapters: [], voice: 'af_heart', speed: 1 }; const s = new LP.Scene(Object.assign({}, lec, { pause: 0 }), { title: '', hold: true }, 0); const prev = LP.scene; LP.scene = s; try { fn(s, values); s._finish(); } catch (e) { console.error(e); s.dur = 1; s.err = e; } finally { LP.scene = prev; } return s; };

/* ------------------------------------------------------------------ the player */
function setupPlayer() {
  const W = LP.built, lec = LP.lec; document.title = lec.title || lec.id;
  const css = `
  html,body{margin:0;height:100%;background:#05070c;color:#E8ECF4;font-family:LPSans,"Segoe UI",sans-serif;overflow:hidden}
  #lp-root{position:fixed;inset:0;display:flex;flex-direction:column}
  #lp-view{flex:1;position:relative;overflow:hidden}
  #lp-stage{position:absolute;left:50%;top:50%;transform-origin:0 0;width:1920px;height:1080px;box-shadow:0 0 60px #000}
  #lp-canvas{position:absolute;left:0;top:0;width:1920px;height:1080px}
  #lp-cap{box-sizing:border-box;flex:none;text-align:center;background:#090e19;color:white;overflow:auto;font:clamp(15px,1.5vw,23px)/1.32 system-ui,sans-serif}
  #lp-cap:not([hidden]){display:grid;align-content:center;padding:4px 2vw;height:3.4em}
  #lp-cap.dual:not([hidden]){height:6em}
  #lp-cap div+div{color:#9de6ff}
  #lp-cap div{max-width:90ch;margin:auto;text-wrap:balance}
  #lp-cap div[lang=ar]{font-family:"Segoe UI",Tahoma,sans-serif}
  #lp-bar a{color:#a4deef;text-decoration:none;white-space:nowrap}
  #lp-bar :focus-visible,#lp-menu :focus-visible{outline:2px solid #ffd866}
  #lp-bar label{display:inline-flex;align-items:center;gap:6px;font-size:14px;color:#bdd2e6}
  #lp-bar select{max-width:120px}
  #lp-scrub{touch-action:none;min-width:70px}
  #lp-view{min-height:0}
  @media(max-width:1150px){
    #lp-root #lp-bar{height:auto;flex-wrap:wrap;padding:4px 8px;gap:5px;font-size:14px;justify-content:center}
    #lp-bar #lp-scrub{flex:1 1 calc(100% - 290px)}
    #lp-root #lp-bar button,#lp-root #lp-bar select{height:32px;min-width:30px;padding:0 6px}
    #lp-root #lp-menu{min-width:0;max-width:94vw;right:1vw;bottom:100px;box-sizing:border-box;max-height:60vh}
    #lp-root #lp-help div{columns:auto;overflow:auto;max-height:75vh;font-size:15px}
  }
  @media(max-width:680px){
    #lp-root #lp-time{font-size:12px;min-width:92px}
    #lp-bar #lp-scrub{flex-basis:calc(100% - 235px)}
    #lp-root #lp-bar{font-size:13px}
    #lp-root #lp-bar label{font-size:12px;gap:3px}
    #lp-cap.dual:not([hidden]){height:9em}
    #lp-cap:not([hidden]){height:5em}
    #lp-root #lp-notes .now,#lp-root #lp-notes{font-size:16px}
  }
  @media(max-height:510px){
    #lp-root #lp-cap{font-size:13px}
    #lp-root #lp-cap.dual{height:5.9em}
    #lp-root #lp-bar{gap:4px}
  }
  #lp-bar{height:62px;display:flex;align-items:center;gap:10px;padding:0 14px;background:#0b1120;border-top:1px solid #1e2b47;user-select:none;font-size:16px}
  #lp-bar button,#lp-bar select{background:#17223a;color:#E8ECF4;border:1px solid #2a3a5c;border-radius:8px;height:38px;min-width:38px;font:inherit;cursor:pointer;padding:0 10px}
  #lp-bar button:hover{background:#22325a} #lp-bar button.on{background:#FFD866;color:#0d1321;border-color:#FFD866}
  #lp-scrub{flex:1;height:38px;position:relative;cursor:pointer}
  #lp-scrub .track{position:absolute;left:0;right:0;top:17px;height:5px;background:#1e2b47;border-radius:3px}
  #lp-scrub .fill{position:absolute;left:0;top:17px;height:5px;background:#58C4DD;border-radius:3px}
  #lp-scrub .head{position:absolute;top:11px;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:#E8ECF4}
  #lp-scrub .ch{position:absolute;top:11px;width:2px;height:17px;background:#7C879C}
  #lp-scrub .act{position:absolute;top:26px;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:#FF8C42}
  #lp-tip{position:absolute;bottom:40px;background:#17223a;border:1px solid #2a3a5c;padding:4px 8px;border-radius:6px;white-space:nowrap;display:none;pointer-events:none;font-size:14px}
  #lp-time{font-family:LPMono,monospace;font-size:15px;color:#AEB9CE;min-width:120px;text-align:center}
  #lp-menu{position:absolute;right:12px;bottom:70px;background:#0f1729;border:1px solid #2a3a5c;border-radius:12px;padding:8px;display:none;max-height:70vh;overflow:auto;z-index:20;min-width:380px}
  #lp-menu div{padding:9px 12px;border-radius:8px;cursor:pointer;display:flex;justify-content:space-between;gap:20px} #lp-menu div:hover{background:#1e2b47}
  #lp-menu .cur{color:#FFD866}
  #lp-ov{position:absolute;inset:0;background:rgba(9,13,24,.93);display:none;flex-direction:column;align-items:center;padding:60px 90px;box-sizing:border-box;font-size:32px}
  #lp-ov h2{margin:0 0 6px;font-size:28px;letter-spacing:.12em;color:#FF8C42;font-weight:700}
  #lp-ov .q{font-size:42px;font-weight:600;text-align:center;max-width:1600px;margin:8px 0 18px;line-height:1.3}
  #lp-ov .demo{border-radius:16px;background:#0d1321;border:1px solid #1e2b47}
  #lp-ov .ctl{display:flex;gap:34px;flex-wrap:wrap;justify-content:center;margin:18px 0 6px;align-items:center}
  #lp-ov label{display:flex;align-items:center;gap:14px;font-size:30px}
  #lp-ov input[type=range]{width:320px;accent-color:#58C4DD;height:30px}
  #lp-ov input[type=number]{width:170px;font:inherit;font-size:30px;background:#17223a;color:#E8ECF4;border:1px solid #2a3a5c;border-radius:10px;padding:6px 12px}
  #lp-ov button{font:inherit;font-size:28px;background:#17223a;color:#E8ECF4;border:1px solid #2a3a5c;border-radius:12px;padding:10px 24px;cursor:pointer}
  #lp-ov button:hover{background:#22325a} #lp-ov button.sel{border-color:#58C4DD;background:#1b3550}
  #lp-ov button.good{border-color:#83C167;background:#1d3a22} #lp-ov button.bad{border-color:#FC6255;background:#3e1d22}
  #lp-ov .val{font-family:LPMono,monospace;color:#FFD866;min-width:60px;display:inline-block;text-align:right}
  #lp-ov .fb{min-height:46px;font-size:30px;margin-top:10px;text-align:center;max-width:1500px}
  #lp-ov .readout{font-size:32px;margin-top:10px;min-height:44px;text-align:center}
  #lp-ov .foot{margin-top:auto;display:flex;gap:20px}
  #lp-ov .cont{background:#FFD866!important;color:#0d1321!important;border-color:#FFD866!important;font-weight:700}
  #lp-notes{display:none;height:30vh;background:#0b1120;border-top:1px solid #1e2b47;padding:16px 26px;box-sizing:border-box;overflow:auto;font-size:24px;line-height:1.45}
  #lp-notes .now{color:#E8ECF4;font-size:28px} #lp-notes .next{color:#7C879C;margin-top:12px} #lp-notes .hd{color:#FF8C42;font-size:16px;letter-spacing:.1em;margin-bottom:6px}
  #lp-help{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(5,7,12,.8);z-index:30}
  #lp-help div{background:#0f1729;border:1px solid #2a3a5c;border-radius:14px;padding:26px 34px;font-size:18px;line-height:1.8;columns:2;column-gap:50px}
  #lp-big{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:90px;opacity:0;transition:opacity .5s;pointer-events:none}
  kbd{background:#1e2b47;border-radius:5px;padding:1px 7px;font-family:LPMono,monospace}`;
  document.head.append($('style', {}, css));
  const cv = $('canvas', { id: 'lp-canvas' }), cap = $('div', { id: 'lp-cap' }), ov = $('div', { id: 'lp-ov' });
  const stage = $('div', { id: 'lp-stage' }, cv, ov);
  const big = $('div', { id: 'lp-big' }, '\u275a\u275a');
  const view = $('div', { id: 'lp-view' }, stage, big);
  const scrub = $('div', { id: 'lp-scrub' }, $('div', { class: 'track' }), $('div', { class: 'fill' }), $('div', { class: 'head' }), $('div', { id: 'lp-tip' }));
  const bPlay = $('button', { title: 'Play / pause (space)' }, '\u25b6'), tm = $('div', { id: 'lp-time' }), bCap = $('button', { title: 'Captions (c)', class: 'on' }, 'CC'), sp = $('select', { title: 'Speed' }, [.5, .75, 1, 1.25, 1.5, 1.75, 2].map(v => $('option', { value: v }, v + '\u00d7'))), bMenu = $('button', { title: 'Chapters' }, '\u2630 Chapters'), bPres = $('button', { title: 'Presenter mode (p)' }, 'Present'), bFull = $('button', { title: 'Fullscreen (f)' }, '\u26f6'), bHelp = $('button', { title: 'Keys (?)' }, '?');
  const watching = Q.has('watch');
  const labels = {'': 'Off', en:'English', ar:'العربية', de:'Deutsch'};
  const tracks = G.LP_SUBTITLES;
  const selectLanguage = label => $('select', {'aria-label': label, title:label},
      Object.entries(labels).map(([code,name]) => $('option', {value:code,lang:code || 'en'}, name)));
  const first = selectLanguage('First subtitle language'), second = selectLanguage('Second subtitle language');
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem('lp-player-v1')) || {}; } catch {}
  first.value = Object.hasOwn(labels,prefs.first) ? prefs.first : 'en';
  second.value = Object.hasOwn(labels,prefs.second) ? prefs.second : '';
  sp.value = [...sp.options].some(o => o.value === prefs.rate) ? prefs.rate : '1';
  sp.setAttribute('aria-label','Playback speed');
  const save = () => {
    try { localStorage.setItem('lp-player-v1',JSON.stringify({first:first.value,second:second.value,rate:sp.value,enabled:captions})); } catch {}
  };
  const back = $('a', {href:'../../#'+lec.id,title:'Back to L & Primality'}, '← Series');
  const bar = $('div', { id: 'lp-bar' }, back,bPlay,tm,scrub,sp,bCap,
    $('label',{},'Subtitles',first),$('label',{},'+',second),bMenu,bPres,bFull,bHelp);
  if (watching) bar.classList.add('watching');
  const menu = $('div', { id: 'lp-menu' }), notes = $('div', { id: 'lp-notes' });
  const help = $('div', { id: 'lp-help' }, $('div', { html: ['<kbd>space</kbd> / <kbd>k</kbd> play, pause', '<kbd>\u2190</kbd> <kbd>\u2192</kbd> 5 s back / ahead', '<kbd>j</kbd> <kbd>l</kbd> 10 s', '<kbd>[</kbd> <kbd>]</kbd> previous / next beat', '<kbd>PgUp</kbd> <kbd>PgDn</kbd> previous / next chapter', '<kbd>,</kbd> <kbd>.</kbd> one frame', '<kbd>0</kbd>\u2013<kbd>9</kbd> jump to 0\u201390 %', '<kbd>c</kbd> captions', '<kbd>m</kbd> mute', '<kbd>+</kbd> <kbd>-</kbd> speed', '<kbd>f</kbd> fullscreen', '<kbd>p</kbd> presenter mode', 'presenter: <kbd>\u2192</kbd> / <kbd>space</kbd> next beat, <kbd>\u2190</kbd> back', '<kbd>Esc</kbd> close panels'].join('<br>') }));
  const root = $('div', { id: 'lp-root' }, view, cap, notes, bar, menu, help); document.body.append(root);
  const ctx = cv.getContext('2d');

  /* scrub marks */
  const D = W.dur; W.chapters.forEach((s, i) => { if (i) scrub.append($('div', { class: 'ch', style: { left: (s.offset / D * 100) + '%' } })); if (!watching) s.activities.forEach(a => scrub.append($('div', { class: 'act', style: { left: ((s.offset + a.t) / D * 100) + '%' }, title: a.title }))); });
  W.chapters.forEach((s, i) => menu.append($('div', { onclick: () => { seek(s.offset + .01); menu.style.display = 'none'; } }, $('span', {}, `${i + 1}. ${s.title}`), $('span', { style: { color: '#7C879C' } }, fmtT(s.offset)))));

  /* layout */
  let scale = 1, dpr = 1;
  const fit = () => { const r = view.getBoundingClientRect(); scale = Math.min(r.width / 1920, r.height / 1080); stage.style.transform = `translate(${-960 * scale}px, ${-540 * scale}px) scale(${scale})`; dpr = Math.min(2, (G.devicePixelRatio || 1)); const px = Math.max(1, Math.round(1920 * scale * dpr)); if (cv.width !== px) { cv.width = px; cv.height = Math.round(1080 * scale * dpr); } dirty = true; };
  G.addEventListener('resize', fit);

  /* state */
  let T = 0, playing = false, speed = Number(sp.value), captions = prefs.enabled !== false, presenter = false, muted = false, dirty = true, curCh = -1, act = null, presTarget = null, lastWall = 0, lastT = 0;
  const audio = new Audio(); audio.preload = 'auto'; let audioOk = {};
  const audioSrc = i => `build/audio/${W.chapters[i].id}.m4a`;
  const loadCh = i => { if (curCh === i) return; curCh = i; audio.pause(); const ver = (LP.timing && LP.timing.chapters && LP.timing.chapters[W.chapters[i].id]) || ''; if (ver && ver !== W.chapters[i].layout) console.warn(`audio of ${W.chapters[i].id} is older than the chapter script; run the speech stage again`); audio.defaultPlaybackRate = speed; audio.src = audioSrc(i); audioOk[i] = undefined; audio.onerror = () => { audioOk[i] = false; }; audio.oncanplay = () => { audioOk[i] = true; }; };
  const useAudio = () => !presenter && audioOk[curCh] !== false && audio.src;

  // A few chapters have a silent visual hold after their narration ends.
  const inHold = () => Number.isFinite(audio.duration) && T - W.chapters[curCh].offset >= audio.duration;
  const startAudio = () => {
    if (!useAudio() || inHold()) return;
    const i = curCh;
    audio.playbackRate = speed;
    audio.muted = muted;
    audio.play()?.catch(error => {
      if (i !== curCh || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') { pause(); flash('Play'); }
      else audioOk[i] = false;
    });
  };
  const seek = (t, keep) => {
    T = clamp(t, 0, D - 1e-3);
    loadCh(chapterAt(T));
    if (useAudio()) {
      audio.currentTime = T - W.chapters[curCh].offset;
      if (playing && audio.paused) startAudio();
    }
    dirty = true;
    lastT = T;
    lastWall = performance.now();
    if (!keep) presTarget = null;
  };
  const play = () => { if (act) return; if (T >= D - .05) seek(0); playing = true; bPlay.textContent = '\u275a\u275a'; lastWall = performance.now(); startAudio(); flash('\u25b6'); };
  const pause = () => { playing = false; bPlay.textContent = '\u25b6'; audio.pause(); };
  const flash = s => { big.textContent = s; big.style.opacity = .8; setTimeout(() => big.style.opacity = 0, 350); };
  const toggle = () => playing ? (pause(), flash('\u275a\u275a')) : play();

  /* activities */
  const allActs = []; W.chapters.forEach(s => s.activities.forEach(a => allActs.push(Object.assign({ T: s.offset + a.t, scene: s }, a))));
  const openActivity = a => { pause(); act = a; T = a.T; dirty = true; buildOverlay(a); };
  const closeActivity = (skip) => { if (!act) return; const a = act; act = null; ov.style.display = 'none'; ov.innerHTML = ''; if (a.kind === 'predict' && skip !== false) seek(a.scene.offset + a.skipTo + .001); else seek(a.T + .001); if (!presenter) play(); else if (presTarget !== null) { playing = true; lastWall = performance.now(); } };
  function buildOverlay(a) {
    ov.innerHTML = ''; ov.style.display = 'flex'; const vals = {}; (a.controls || []).forEach(c => vals[c.id] = c.value === undefined ? (c.min === undefined ? 0 : c.min) : c.value);
    ov.append($('h2', {}, (a.kind === 'predict' ? 'PAUSE AND PREDICT' : (a.title || 'TRY IT')).toUpperCase()));
    if (a.prompt || a.question) ov.append($('div', { class: 'q' }, LP.richDOM(a.prompt || a.question, 42)));
    let demoCv = null, demoScene = null, demoStart = 0, demoRaf = 0; const readout = $('div', { class: 'readout' }); const fb = $('div', { class: 'fb' });
    if (a.demo) { const [dw, dh] = a.demoSize || [1920, 1080]; const H = a.demoHeight || ((a.controls || []).length > 2 || a.choices ? 470 : 560); const w = Math.round(H * dw / dh); demoCv = $('canvas', { class: 'demo', width: w * 2, height: H * 2 }); demoCv.style.width = w + 'px'; demoCv.style.height = H + 'px'; ov.append(demoCv);
      const dctx = demoCv.getContext('2d'); const redraw = () => { demoScene = LP.miniScene(a.demo, Object.assign({}, vals)); demoStart = performance.now(); cancelAnimationFrame(demoRaf); const loop = () => { if (!demoCv.isConnected) return; const t = Math.min((performance.now() - demoStart) / 1000, demoScene.dur - 1e-3); dctx.setTransform(demoCv.width / dw, 0, 0, demoCv.height / dh, 0, 0); demoScene.draw(dctx, t, { mode: 'web' }); if (t < demoScene.dur - 1e-3 || demoScene.roots.some(m => m.usesTime)) demoRaf = requestAnimationFrame(loop); }; loop(); };
      a._redraw = redraw; }
    const update = () => { if (a._redraw) a._redraw(); if (a.readout) { readout.innerHTML = ''; readout.append(LP.richDOM(a.readout(Object.assign({}, vals)), 32)); } };
    if (a.controls && a.controls.length) { const box = $('div', { class: 'ctl' }); for (const c of a.controls) box.append(control(c, vals, update)); ov.append(box); }
    ov.append(readout);
    if (a.choices) { const row = $('div', { class: 'ctl' }); a.choices.forEach((ch, i) => { const b = $('button', { onclick: () => { const ok = typeof a.answer === 'function' ? a.answer(i, vals) : a.answer === i; row.querySelectorAll('button').forEach(x => x.className = ''); b.className = ok ? 'good' : 'bad'; fb.innerHTML = ''; const f = (a.feedback && a.feedback[i]) || (ok ? 'Yes!' : 'Not quite \u2014 try another one.'); fb.append(LP.richDOM((ok ? '\u2713 ' : '\u2717 ') + f, 30)); fb.style.color = ok ? C.L : C.bad; } }, LP.richDOM(`${String.fromCharCode(65 + i)}.  ${ch}`, 28)); row.append(b); }); ov.append(row); }
    if (a.check) { const inp = $('input', { type: 'number', placeholder: '?' }); const row = $('div', { class: 'ctl' }, $('label', {}, LP.richDOM(a.check.label || 'Your answer', 30), inp), $('button', { onclick: () => { const v = Number(inp.value); const ok = typeof a.check.answer === 'function' ? a.check.answer(v, vals) : v === a.check.answer; fb.innerHTML = ''; fb.append(LP.richDOM(ok ? '\u2713 ' + (a.check.right || 'Correct.') : '\u2717 ' + (a.check.wrong || 'Not yet. Look again.'), 30)); fb.style.color = ok ? C.L : C.bad; } }, 'Check')); ov.append(row); }
    ov.append(fb);
    const foot = $('div', { class: 'foot' }); if (a.reveal) { const r = $('button', { onclick: () => { fb.innerHTML = ''; fb.style.color = C.text; fb.append(LP.richDOM(a.reveal, 30)); r.remove(); } }, 'Reveal answer'); foot.append(r); }
    foot.append($('button', { class: 'cont', onclick: () => closeActivity() }, a.kind === 'predict' ? 'Show me \u25b6' : 'Continue \u25b6')); ov.append(foot); update();
  }
  function control(c, vals, update) {
    const lab = LP.richDOM(c.label || c.id, 30); const out = $('span', { class: 'val' }, String(vals[c.id]));
    const set = v => { vals[c.id] = v; out.textContent = c.fmt ? c.fmt(v) : String(v); update(); };
    if (c.type === 'slider') { const r = $('input', { type: 'range', min: c.min, max: c.max, step: c.step || 1, value: vals[c.id] }); r.addEventListener('input', () => set(Number(r.value))); return $('label', {}, lab, r, out); }
    if (c.type === 'stepper') { const st = c.step || 1; const dn = $('button', { onclick: () => set(Math.max(c.min === undefined ? -1e18 : c.min, vals[c.id] - st)) }, '\u2212'), up = $('button', { onclick: () => set(Math.min(c.max === undefined ? 1e18 : c.max, vals[c.id] + st)) }, '+'); return $('label', {}, lab, dn, out, up); }
    if (c.type === 'number') { const i = $('input', { type: 'number', value: vals[c.id], min: c.min, max: c.max, step: c.step || 1 }); i.addEventListener('change', () => { let v = Number(i.value); if (c.min !== undefined) v = Math.max(c.min, v); if (c.max !== undefined) v = Math.min(c.max, v); i.value = v; set(v); }); return $('label', {}, lab, i); }
    if (c.type === 'buttons' || c.type === 'toggle') { const opts = c.options || [false, true]; const row = $('label', {}, lab); opts.forEach(o => { const b = $('button', { class: o === vals[c.id] ? 'sel' : '', onclick: () => { row.querySelectorAll('button').forEach(x => x.className = ''); b.className = 'sel'; set(o); } }, String(c.names ? c.names[opts.indexOf(o)] : o)); row.append(b); }); return row; }
    return $('span', {}, 'unknown control ' + c.type);
  }

  /* presenter mode */
  const blockList = []; W.chapters.forEach(s => s.blocks.forEach(b => blockList.push({ s, b, T0: s.offset + b.t0, T1: s.offset + b.t1 })));
  const curBlock = () => { let k = 0; for (let i = 0; i < blockList.length; i++) if (blockList[i].T0 <= T + 1e-3) k = i; return k; };
  const presNext = () => { if (act) { closeActivity(); return; } const k = curBlock(); const B = blockList[k]; if (presTarget !== null && playing) { seek(presTarget); playing = false; presTarget = null; return; } if (T < B.T1 - .05) { presTarget = B.T1; } else if (blockList[k + 1]) { seek(blockList[k + 1].T0 + .001, true); presTarget = blockList[k + 1].T1; } else return; playing = true; lastWall = performance.now(); };
  const presPrev = () => { const k = curBlock(); playing = false; presTarget = null; const B = blockList[k]; seek(T - B.T0 > 1 ? B.T0 + .001 : (blockList[k - 1] || B).T0 + .001); };
  const setPresenter = on => { presenter = on; pause(); presTarget = null; if (!on) seek(T); bPres.className = on ? 'on' : ''; notes.style.display = on ? 'block' : 'none'; updateSettings(); dirty = true; };
  const updateNotes = () => { if (!presenter) return; const k = curBlock(), B = blockList[k], N = blockList[k + 1]; const key = k + ':' + (B && B.s.id); if (notes._k === key) return; notes._k = key; notes.innerHTML = ''; notes.append($('div', { class: 'hd' }, `${B.s.title.toUpperCase()} \u2014 BEAT ${B.b.i + 1} / ${B.s.blocks.length}   (\u2192 next, \u2190 back)`), $('div', { class: 'now' }, B.b.text), N ? $('div', { class: 'next' }, 'Next: ' + N.b.text) : null); };

  /* main loop */
  let capKey = '';
  function updateSettings(changed) {
    if (first.value && first.value === second.value) (changed === second ? first : second).value = '';
    if (changed) captions = Boolean(first.value || second.value);
    if (!first.value && !second.value) captions = false;
    bCap.className = captions ? 'on' : '';
    bCap.setAttribute('aria-pressed',String(captions));
    bCap.setAttribute('aria-label','Toggle subtitles');
    cap.classList.toggle('dual',Boolean(first.value && second.value));
    cap.hidden = !captions || presenter;
    fit();
    if (changed) save();
  }
  first.onchange = second.onchange = e => updateSettings(e.target);
  updateSettings();
  function cueAt(lang,t) {
    const cues=tracks[lang];
    let lo=0, hi=cues.length;
    while (lo<hi) {
      const mid=(lo+hi)>>>1;
      if (cues[mid][0]<=t) lo=mid+1;
      else hi=mid;
    }
    return lo && t<cues[lo-1][1] ? cues[lo-1][2] : '';
  }
  function drawSubtitles() {
    const rows = cap.hidden || act ? [] : [first.value, second.value].filter(Boolean).map(lang=>[lang,cueAt(lang,T)]);
    const key = JSON.stringify(rows);
    if (key === capKey) return;
    capKey=key;
    cap.replaceChildren(...rows.map(([lang,line])=>$('div',{lang,dir:lang==='ar'?'rtl':'ltr'},line)));
  }
  const frame = now => {
    requestAnimationFrame(frame);
    if (playing && !act) {
      const s = W.chapters[curCh];
      if (useAudio() && !audio.ended && !inHold()) {
        T = Math.max(T, Math.min(s.offset + audio.currentTime, s.offset + s.dur));
      } else {
        const elapsed = Math.max(0, now - lastWall) / 1000 * (presenter ? 1 : speed);
        T = Math.min(s.offset + s.dur, T + elapsed);
      }
      lastWall = now;
      if (presTarget !== null && T >= presTarget) { T = presTarget; playing = false; presTarget = null; }
      if (!watching || presenter) for (const a of allActs) if (a.T > lastT + 1e-4 && a.T <= T + 1e-4) { T = a.T; openActivity(a); break; }
      if (T >= D - 1e-3) { T = D - 1e-3; pause(); }
      if (chapterAt(T) !== curCh) seek(T, true);
      lastT = T; dirty = true;
    }
    if (dirty) {
      dirty = false; ctx.setTransform(cv.width / 1920, 0, 0, cv.height / 1080, 0, 0); LP.drawAt(ctx, T, watching && !presenter ? 'video' : 'web');
      drawSubtitles();
      const f = T / D * 100; scrub.children[1].style.width = f + '%'; scrub.children[2].style.left = f + '%'; tm.textContent = `${fmtT(T)} / ${fmtT(D)}`; updateNotes();
    }
  };

  /* input */
  const scrubAt = e => { const r = scrub.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width) * D; };
  let dragging = false; scrub.addEventListener('pointerdown', e => { if (act) closeActivity(false); dragging = true; scrub.setPointerCapture(e.pointerId); const was = playing; pause(); seek(scrubAt(e)); scrub._was = was; });
  scrub.addEventListener('pointermove', e => { const tip = document.getElementById('lp-tip'); const t = scrubAt(e); const s = W.chapters[chapterAt(t)]; tip.style.display = 'block'; tip.style.left = (t / D * 100) + '%'; tip.textContent = `${fmtT(t)}  ${s.title}`; if (dragging) seek(t); });
  scrub.addEventListener('pointerleave', () => document.getElementById('lp-tip').style.display = 'none');
  scrub.addEventListener('pointerup', () => { dragging = false; if (scrub._was) play(); });
  bPlay.onclick = toggle; cv.addEventListener('click', () => presenter ? presNext() : toggle());
  bCap.onclick = () => { captions = !captions; if (captions && !first.value && !second.value) first.value='en'; updateSettings(); save(); };
  sp.onchange = () => { speed = Number(sp.value); audio.playbackRate = speed; save(); };
  bMenu.onclick = () => { menu.style.display = menu.style.display === 'block' ? 'none' : 'block'; [...menu.children].forEach((d, i) => d.className = i === curCh ? 'cur' : ''); };
  bPres.onclick = () => setPresenter(!presenter);
  bFull.onclick = () => document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen();
  bHelp.onclick = () => help.style.display = 'flex'; help.onclick = () => help.style.display = 'none';
  const stepBeat = d => { const k = curBlock(); const B = blockList[clamp(k + d, 0, blockList.length - 1)]; seek(B.T0 + .001); };
  G.addEventListener('keydown', e => {
    if (e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return; const k = e.key;
    if (act && (k === 'Enter' || k === 'Escape')) { closeActivity(); e.preventDefault(); return; }
    if (k === 'Escape') { menu.style.display = 'none'; help.style.display = 'none'; return; }
    if (act) return;
    if (presenter && (k === 'ArrowRight' || k === ' ' || k === 'PageDown' || k === 'n')) { presNext(); e.preventDefault(); return; }
    if (presenter && (k === 'ArrowLeft' || k === 'PageUp' || k === 'b')) { presPrev(); e.preventDefault(); return; }
    if (k === ' ' || k === 'k') { toggle(); e.preventDefault(); }
    else if (k === 'ArrowLeft') seek(T - 5); else if (k === 'ArrowRight') seek(T + 5); else if (k === 'j') seek(T - 10); else if (k === 'l') seek(T + 10);
    else if (k === '[') stepBeat(-1); else if (k === ']') stepBeat(1);
    else if (k === 'PageDown') { const i = chapterAt(T); if (W.chapters[i + 1]) seek(W.chapters[i + 1].offset + .01); } else if (k === 'PageUp') { const i = chapterAt(T); seek(W.chapters[T - W.chapters[i].offset > 2 ? i : Math.max(0, i - 1)].offset + .01); }
    else if (k === ',') { pause(); seek(T - 1 / 30); } else if (k === '.') { pause(); seek(T + 1 / 30); }
    else if (/^[0-9]$/.test(k)) seek(D * Number(k) / 10);
    else if (k === 'c') bCap.onclick(); else if (k === 'f') bFull.onclick(); else if (k === 'p') bPres.onclick(); else if (k === '?') bHelp.onclick();
    else if (k === 'm') { muted = !muted; audio.muted = muted; flash(muted ? 'mute' : 'sound'); }
    else if (k === '+' || k === '=') { const o = [...sp.options].map(x => Number(x.value)); sp.value = String(o[Math.min(o.length - 1, o.indexOf(speed) + 1)]); sp.onchange(); flash(sp.value + '\u00d7'); }
    else if (k === '-') { const o = [...sp.options].map(x => Number(x.value)); sp.value = String(o[Math.max(0, o.indexOf(speed) - 1)]); sp.onchange(); flash(sp.value + '\u00d7'); }
  });
  /* deep links: #t=93.5 or #ch=2 */
  const h = new URLSearchParams(location.hash.slice(1)); fit(); loadCh(0);
  if (h.get('t')) seek(Number(h.get('t'))); else if (h.get('ch')) seek((W.chapters[Number(h.get('ch')) - 1] || W.chapters[0]).offset + .01); else seek(0);
  if (Q.get('present')) setPresenter(true);
  G.LPP = { seek, play, pause, get t() { return T; }, openActivity: i => openActivity(allActs[i]), acts: allActs };
  requestAnimationFrame(frame);
}
if (G.document) document.addEventListener('DOMContentLoaded', () => LP.boot());
})(typeof globalThis !== 'undefined' ? globalThis : window);
