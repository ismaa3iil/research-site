"use strict";

const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const html = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[c]);
const digits = new Intl.NumberFormat("en-US");
const number = value => value == null ? "—" : digits.format(value);
const plain = value => String(value ?? "").normalize("NFC").replace(/[\u064b-\u0652\u0670ـ]/g, "").replace(/\s+/g, " ").trim();
const lookup = value => plain(value).toLowerCase().replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي");
const label = group => study.byId[group.id]?.name || Object.keys(group.labels)[0] || "غير موسوم";
const unit = n => n === 1 ? "مشطور" : "شطران";
const routes = {
  coordinator_source_or_linguistic_review_pending: "حصة المنسّق", assigned_team_B: "الفريق B",
  assigned_team_C: "الفريق C", unknown: "بلا مسار ظاهر", shared_prior_reference_pending: "إحالة سابقة مشتركة"
};
const issues = {
  missing_vowel_or_sukun: "حركة أو سكون ناقص", unresolved_alif_or_hamza_type: "همزة الوصل أو القطع",
  wasl_after_consonant_requires_junction_vowel: "حركة الوصل بعد ساكن", orphan_diacritic: "حركة منفصلة",
  lexicalized_article_requires_explicit_analysis: "ضبط أداة التعريف", exceeds_fifteen_full_syllables: "فحص حدود الشطر",
  hidden_alif_requires_fatha: "ضبط الألف", conflicting_vowel_marks: "حركات متعارضة",
  marked_madda_requires_review: "مراجعة المدّة", unsupported_phonotactic_sequence: "مراجعة النطق",
};
const state = {
  manifest: null, packs: new Map(), review: null, view: "collections", groupPage: 1,
  reviewPage: 1, hideMine: false, drawerVersion: 0, toast: 0, refreshing: false,
};
let suggested = {};
try { suggested = JSON.parse(localStorage.getItem("mudawwana-suggestions") || "{}") || {}; } catch {}

async function fetchJson(path, options) {
  const response = await fetch(path, {cache: "no-store", ...options});
  if (!response.ok) {
    const problem = await response.json().catch(() => ({}));
    throw new Error(problem.error || "تعذّر الوصول إلى البيانات. حاول مرة أخرى.");
  }
  return response.json();
}

async function pack(name) {
  if (!state.packs.has(name)) {
    const promise = (async () => {
      const response = await fetch("data/" + name, {cache: "no-store"});
      if (!response.ok) throw new Error("تعذّر تحميل ملف الإصدار.");
      const bytes = new Uint8Array(await response.arrayBuffer());
      if (bytes[0] !== 31 || bytes[1] !== 139) return JSON.parse(new TextDecoder().decode(bytes));
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      return new Response(stream).json();
    })();
    state.packs.set(name, promise);
    promise.catch(() => { if (state.packs.get(name) === promise) state.packs.delete(name); });
  }
  return state.packs.get(name);
}

async function detail(kind, id) {
  if (state.manifest.mode === "local") return fetchJson(`data/${kind}/${encodeURIComponent(id)}.json`);
  const name = state.manifest.files[kind][id];
  if (!name) throw new Error("هذا السجل غير موجود في الإصدار.");
  return (await pack(name))[id];
}

function notice(message) {
  $("status-message").hidden = !message;
  $("status-message").textContent = message || "";
}

async function refresh(manual = false) {
  if (state.refreshing) return;
  state.refreshing = true;
  $("refresh").disabled = true;
  try {
    const current = await fetchJson("data/catalog.json");
    const previous = state.manifest;
    const changed = !previous || current.release !== previous.release ||
      current.review.positions !== previous.review.positions ||
      current.review.revision !== previous.review.revision ||
      JSON.stringify(current.files) !== JSON.stringify(previous.files) ||
      current.review.ready !== previous.review.ready;
    state.manifest = current;
    if (changed || manual) {
      state.packs.clear();
      state.review = null;
    }
    if(changed || manual || !study.data) {
      await loadStudy(current);
      setOverview();
      await renderView();
    }
    if (manual) showToast("تم تحديث بيانات الإصدار.");
  } catch (error) {
    $("connection").textContent = "تعذّر التحديث";
    $("connection").closest(".top-state").classList.add("is-error");
    notice(error.message);
  } finally {
    state.refreshing = false;
    $("refresh").disabled = false;
  }
}

function setOverview() {
  const m = state.manifest;
  const local = m.mode === "local";
  $("connection").textContent = local ? "متصل بملفات المشروع" : "الإصدار المنشور";
  $("connection").closest(".top-state").classList.remove("is-error");
  const date = new Intl.DateTimeFormat("ar-JO", {dateStyle: "long", timeZone: "UTC"})
    .format(new Date(m.date + "T00:00:00Z"));
  $("edition").textContent = "آخر اعتماد عروضي · " + date;
  $("stat-groups").textContent = number(m.groups.length);
  $("stat-verses").textContent = number(m.complete);
  $("stat-poems").textContent = number(m.poems);
  $("stat-review").textContent = number(m.review.positions);
  $("route-field").hidden = !local;
  $("export-suggestions").hidden = !local;
  $("review-description").textContent = local
    ? `${number(m.review.positions)} نصًّا متميّزًا من ${number(m.review.occurrences)} موضعًا بقي فيها شطر يحتاج إلى مقابلة أو ضبط.`
    : `${number(m.review.positions)} موضعًا منشورًا للمراجعة من طابور الإصدار، مع شواهد قابلة للنشر.`;
  $("review-policy").textContent = local
    ? "تُحفظ الاقتراحات محليًا للتحكيم. إيداع اقتراح لا يعدّل المدونة أو إحصاءاتها."
    : "يمكن إرسال اقتراح كمساهمة عامة على GitHub. يتحقق المحقّق من الضبط والشاهد قبل إدراج القراءة في إصدار لاحق.";
  $("source-policy").innerHTML = local ? "" : `<h3>النصوص المنشورة</h3>
    <p>تشمل الإحصاءات والأشكال الأبيات المكتملة في كل التجميعات. يتوافر نص ${number(m.text_verses)} بيتًا وشواهد ${number(m.review.positions)} من أصل ${number(m.review.recorded_positions)} نصًا متميّزًا في طابور الضبط. نصوص الشواهد من <a href="https://openiti.org/documentation/">OpenITI</a>، برخصة <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY‑NC‑SA 4.0</a>. يرافق كل شاهد رابط نسخته، وقد يختلف ضبطه عن قراءة التحليل.</p>`;
  const selected = $("review-group").value;
  $("review-group").innerHTML = '<option value="">كل التجميعات</option>' +
    m.groups.map(g => `<option value="${html(g.id)}">${html(g.id)} · ${html(label(g))}</option>`).join("");
  $("review-group").value = m.groups.some(g => g.id === selected) ? selected : "";
  notice(!m.review.ready ? "طابور التشكيل قيد التحديث. جرّب إعادة التحميل بعد قليل."
    : m.review.calculation_pending ? "توجد قراءات تحريرية أحدث من الحساب العروضي المعتمد." : "");
}

function page(target, total, current, size, action) {
  const pages = Math.max(1, Math.ceil(total / size));
  const at = Math.min(current, pages);
  const count = total ? `عرض <bdi dir="ltr">${number((at - 1) * size + 1)}–${number(Math.min(at * size, total))}</bdi> من ${number(total)}` : "صفر نتيجة";
  const entries = pages <= 8 ? Array.from({length: pages}, (_, i) => i + 1)
    : [...new Set([1, Math.max(1, at - 1), at, Math.min(pages, at + 1), pages])];
  const button = (to, text, disabled = false, selected = false) =>
    `<button type="button" class="quiet" data-page="${action}" data-to="${to}" ${disabled ? "disabled" : ""} ${selected ? 'aria-current="page"' : ""}>${text}</button>`;
  $(target).innerHTML = `<span>${count}</span><div aria-label="صفحات النتائج">${pages > 1
    ? button(at - 1, "السابق", at === 1) + entries.map(n => button(n, n, false, n === at)).join("") + button(at + 1, "التالي", at === pages) : ""}</div>`;
  return at;
}

function renderGroups() {
  const q = lookup($("group-search").value);
  const a = $("arity-filter").value;
  const order = $("group-sort").value;
  const groups = state.manifest.groups.filter(g => (!a || Number(a) === g.arity) &&
    (!q || lookup([g.id, ...Object.keys(g.labels), label(g), unit(g.arity)].join(" ")).includes(q)));
  groups.sort((x, y) => (order === "id" ? 0 : y[order] - x[order]) || x.id.localeCompare(y.id));
  $("group-count").textContent = `${number(groups.length)} تجميعًا`;
  $("group-empty").hidden = !!groups.length;
  const size = 10;
  state.groupPage = page("group-pages", groups.length, state.groupPage, size, "group");
  const offset = (state.groupPage - 1) * size;
  $("group-rows").innerHTML = groups.slice(offset, offset + size).map(g => `<tr>
    <td><button type="button" class="group-key" data-group="${html(g.id)}"><bdi>${html(g.id)}</bdi></button></td>
    <td>${html(label(g))}</td><td><span class="pill ${g.arity === 1 ? "warm" : ""}">${unit(g.arity)}</span></td>
    <td>${number(g.poems)}</td><td>${number(g.patterns)}</td><td>${commonLink(g.id)}</td>
    <td class="progress-cell"><div class="progress-label"><bdi>${number(g.complete)}</bdi><small> / <bdi>${number(g.source)}</bdi></small></div>
    <progress value="${g.complete}" max="${g.source}" aria-label="${number(g.complete)} بيتًا مكتملًا من ${number(g.source)}"></progress></td>
    <td><button type="button" class="table-open" data-group="${html(g.id)}" aria-label="تفاصيل ${html(g.id)}">←</button></td></tr>`).join("");
}

async function loadReview() {
  if (!state.review) {
    const m = state.manifest;
    const values = m.mode === "local" ? await fetchJson("data/review.json")
      : (await Promise.all(m.files.review.map(pack))).flat();
    state.review = values.map(r => ({...r, search: lookup([r.poet, r.written, r.peer].join(" "))}));
  }
}

function verseText(text) {
  return `<div class="verse verse-line">${text.map(t => `<span>${html(t)}</span>`).join("")}</div>`;
}

function reviewText(r) {
  const focus = `<span class="needs-mark">${html(r.written)}</span>`;
  const other = `<span>${html(r.peer)}</span>`;
  return `<div class="verse">${r.side ? other + focus : focus + other}</div>`;
}

async function renderReview() {
  if (!state.review) $("review-items").innerHTML = '<p class="empty">جارٍ تحميل طابور المراجعة…</p>';
  await loadReview();
  if (state.view !== "review") return;
  const q = lookup($("review-search").value);
  const group = $("review-group").value;
  const route = $("route-field").hidden ? "" : $("route").value;
  const items = state.review.filter(r => (!q || r.search.includes(q)) &&
    (!group || r.group === group) && (!route || route === r.route) &&
    (!state.hideMine || !suggested[r.id]));
  const size = 9;
  state.reviewPage = page("review-pages", items.length, state.reviewPage, size, "review");
  $("review-count").textContent = `${number(items.length)} موضعًا`;
  const offset = (state.reviewPage - 1) * size;
  $("review-items").innerHTML = items.length ?
    items.slice(offset, offset + size).map(r => `<article class="review-row">
      <div><div class="row-meta"><strong>${html(r.poet)}</strong><span>الموضع ${number(r.number)}</span>
      ${r.group ? `<bdi>${html(r.group)}</bdi>` : ""}${routes[r.route] && r.route !== "unknown" ? `<span>${routes[r.route]}</span>` : ""}</div>
      ${reviewText(r)}</div>
      <button class="button secondary" type="button" data-review="${html(r.id)}">${suggested[r.id] ? "فتح الاقتراح" : "اقترح ضبطًا"}</button></article>`).join("")
    : '<p class="empty">لا توجد مواضع تطابق هذا البحث.</p>';
}

async function renderView() {
  if (!state.manifest) return;
  if (state.view === "review") {
    try { await renderReview(); } catch (error) { $("review-items").innerHTML = `<p class="empty">${html(error.message)}</p>`; }
  }
  if (state.view === "collections") renderGroups();
  renderStudy(state.view);
}

function navigate() {
  const hash = location.hash.slice(1);
  const views = ["collections", "review", "method", "shared", "matrix", "khalil", "kharm"];
  state.view = views.includes(hash) ? hash : "collections";
  for (const name of views) $(name).hidden = state.view !== name;
  for (const a of all("[data-nav]")) {
    if (a.dataset.nav === state.view) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  renderView();
  if (hash === state.view) requestAnimationFrame(() => $("research-nav").scrollIntoView());
}

function showToast(text) {
  clearTimeout(state.toast);
  $("toast").textContent = text;
  $("toast").hidden = false;
  state.toast = setTimeout(() => { $("toast").hidden = true; }, 4000);
}

function drawer(breadcrumb, content) {
  $("drawer-breadcrumb").textContent = breadcrumb;
  $("drawer-content").innerHTML = content;
  if (!$("drawer").open) $("drawer").showModal();
  $("drawer").scrollTop = 0;
}

function metrics(values) {
  return `<div class="drawer-metrics">${values.map(s => `<span>${s}</span>`).join("")}</div>`;
}

function sourceLink(source) {
  if (!source || !/^https:\/\/github\.com\/OpenITI\//i.test(source)) return "";
  return `<a class="mute" href="${html(source)}" target="_blank" rel="noopener noreferrer">شاهد OpenITI</a>`;
}

function intervalLabel(interval) {
  if (!interval) return "";
  return `ط <bdi>${interval.map(n => n.toFixed(2)).join("–")}</bdi>`;
}

async function openGroup(id) {
  const ticket = ++state.drawerVersion;
  drawer("التجميعات", '<h2 id="drawer-title">جارٍ تحميل التجميع…</h2>');
  try {
    const g = await detail("group", id);
    if (ticket !== state.drawerVersion || !$("drawer").open) return;
    const eg = g.example;
    const labels = Object.entries(g.labels).map(([k, v]) => `${html(k)} (${number(v)})`).join("، ");
    drawer("التجميعات · " + id, `<h2 id="drawer-title">${html(label(g))} <bdi class="mute">${html(id)}</bdi></h2>
      <p class="mute">${labels ? "أوسمة المقارنة في المصادر · " + labels : "لا تتوافر أوسمة مقارنة لهذا التجميع."}</p>
      ${metrics([number(g.complete) + " بيتًا مكتملًا", number(g.poems) + " قصيدة", number(g.patterns) + " شكلًا", unit(g.arity), intervalLabel(g.interval)].filter(Boolean))}
      ${eg ? `<div class="example"><span class="mute">${html(eg.poet)}</span>${verseText(eg.verse.text)}${sourceLink(eg.verse.witness)}</div>` : ""}
      <div class="drawer-tabs"><button class="quiet" id="show-poems" type="button" aria-pressed="true">القصائد</button>
      <button class="quiet" id="show-patterns" type="button" aria-pressed="false">الأشكال وتكرارها</button></div>
      ${study.byId[id]?.common ? '<button class="button secondary" data-filter="'+id+'">تصفّح الأنماط المشتركة لهذا التجميع</button>' : ""}
      <div id="group-detail"></div>`);
    function tab(which) {
      $("show-poems").setAttribute("aria-pressed", which === "poems");
      $("show-patterns").setAttribute("aria-pressed", which === "patterns");
      if (which === "poems") {
        $("group-detail").innerHTML = '<label class="search"><input id="poem-search" type="search" placeholder="ابحث باسم شاعر أو بمطلع متاح" aria-label="ابحث في قصائد التجميع"></label><ul class="drawer-list" id="poem-list"></ul>';
        const render = () => {
          const q = lookup($("poem-search").value);
          const found = g.roster.filter(p => !q || lookup([p.poet, ...(p.opening || [])].join(" ")).includes(q));
          $("poem-list").innerHTML = found.length ? found.map(p => `<li class="list-item"><button type="button" data-poem="${html(p.id)}" data-parent="${html(id)}">
          <span><strong>${html(p.poet)}</strong>${p.opening ? `<br><span class="mute">${html(p.opening[0])}</span>` : ""}</span>
          <span class="pill">${number(p.complete)} بيتًا</span></button></li>`).join("") : '<li class="empty">لا توجد نتائج.</li>';
        };
        $("poem-search").addEventListener("input", render);
        render();
      } else {
        const max = g.frequencies[0]?.[1] || 1;
        $("group-detail").innerHTML = '<p class="mute">تكرار الشكل في جميع الوحدات المحللة في التجميع.</p><ul class="drawer-list">' +
          g.frequencies.map(([p, n]) => `<li class="list-item pattern-item"><code>${html(p)}</code><progress value="${n}" max="${max}" aria-label="التكرار ${n}"></progress><bdi>${number(n)}</bdi></li>`).join("") + '</ul>';
      }
    }
    $("show-poems").addEventListener("click", () => tab("poems"));
    $("show-patterns").addEventListener("click", () => tab("patterns"));
    tab("poems");
  } catch (error) {
    if (ticket === state.drawerVersion && $("drawer").open) drawer(id, `<h2 id="drawer-title">${html(error.message)}</h2>`);
  }
}

async function openPoem(id, group, focus) {
  const ticket = ++state.drawerVersion;
  drawer(group, '<h2 id="drawer-title">جارٍ تحميل القصيدة…</h2>');
  try {
    const p = await detail("poem", id);
    if (ticket !== state.drawerVersion || !$("drawer").open) return;
    const visible = p.verses.filter(v => v.text);
    drawer(group + " · القصائد", `<button type="button" class="quiet" data-group="${html(group)}">عودة إلى التجميع</button>
      <h2 id="drawer-title">${html(p.poet)}</h2>
      ${metrics([number(p.complete) + " بيتًا مكتملًا", number(p.source) + " في المصدر", unit(p.arity), intervalLabel(p.interval)].filter(Boolean))}
      ${visible.length < p.verses.length ? `<p class="notice">النص المنشور متاح لـ${number(visible.length)} من الأبيات المكتملة. الأشكال المقطعية متاحة للجميع.</p>` : ""}
      <ol class="drawer-list">${p.verses.map(v => `<li class="list-item ${v.number===focus?"focused-verse":""}"><div class="pattern-line"><bdi>#${v.number}</bdi>${v.patterns.map(x => `<code>${html(x)}</code>`).join("")}${sourceLink(v.witness)}</div>
      ${v.text ? verseText(v.text) : ""}</li>`).join("")}</ol>`);
    $("drawer-content").querySelector(".focused-verse")?.scrollIntoView({block:"center"});
  } catch (error) {
    if (ticket === state.drawerVersion && $("drawer").open) drawer(group, `<h2 id="drawer-title">${html(error.message)}</h2>`);
  }
}

const marks = [..."ًٌٍَُِّْ"];

function insertMark(field, mark) {
  let end = field.selectionStart;
  const value = field.value;
  while (end > 0 && !/[\u0600-\u06ff]/.test(value[end - 1])) end--;
  let start = end;
  while (start > 0 && /[\u064b-\u0652]/.test(value[start - 1])) start--;
  if (start === 0 || !/\p{L}/u.test(value[start - 1])) {
    $("form-error").textContent = "ضع المؤشر بعد الحرف الذي تريد ضبطه.";
    field.focus();
    return;
  }
  while (end < value.length && /[\u064b-\u0652]/.test(value[end])) end++;
  const existing = [...value.slice(start, end)];
  const next = existing.filter(m => mark === "ّ" ? m !== mark : m === "ّ");
  if (!existing.includes(mark)) next.push(mark);
  field.setRangeText(next.join("").normalize("NFC"), start, end, "end");
  field.focus();
  $("form-error").textContent = "";
}

function noteSuggestion(item, value) {
  suggested[item.id] = value;
  try { localStorage.setItem("mudawwana-suggestions", JSON.stringify(suggested)); } catch {}
}

function openReview(id) {
  const r = state.review?.find(item => item.id === id);
  if (!r) return;
  const m = state.manifest;
  const local = m.mode === "local";
  drawer("مراجعة التشكيل", `<h2 id="drawer-title">${html(r.poet)}</h2>
    <p class="mute">الموضع ${number(r.number)} · ${r.side ? "العجز" : "الصدر"}${r.group ? ` · <bdi>${html(r.group)}</bdi>` : ""}</p>
    <div class="example">${reviewText(r)}${sourceLink(r.source)}</div>
    ${r.shatr ? '<p class="notice">قد يمثّل كل شطر هنا بيتًا مستقلًا في التجميع المشطور.</p>' : ""}
    ${r.issues?.length ? `<p class="mute">${r.issues.map(x => issues[x]).filter(Boolean).join(" · ")}</p>` : ""}
    ${r.witness && local ? `<p>شاهد للمقابلة <span class="verse">${html(r.witness)}</span></p>` : ""}
    <form class="review-form" id="review-form">
      <label class="form-label" for="reading">الضبط المقترح</label>
      <textarea id="reading" dir="rtl" spellcheck="false" maxlength="1200" required>${html(suggested[id]?.reading || r.written)}</textarea>
      <div class="marks" aria-label="إدراج حركة بعد الحرف">${marks.map((x, i) => `<button type="button" class="quiet" data-mark="${x}" title="${["فتحة","ضمة","كسرة","سكون","شدّة","تنوين فتح","تنوين ضم","تنوين كسر"][i]}">◌${x}</button>`).join("")}</div>
      <label class="form-label" for="note">ملاحظة أو شاهد <span class="mute">(اختياري)</span></label>
      <textarea id="note" dir="auto" maxlength="1500" placeholder="أضف اسم الطبعة أو تعليل القراءة…">${html(suggested[id]?.note || "")}</textarea>
      <p class="mute">${local ? "حافظ على الحروف كما هي. يُحفظ الاقتراح للتحكيم في المشروع."
      : "ستُفتح مسوّدة عامة على GitHub. إرسالها يتم من حسابك في GitHub."}</p>
      <div class="actions"><button id="suggest" class="button primary" type="submit" ${m.review.ready ? "" : "disabled"}>${local ? "احفظ الاقتراح" : "افتح مسوّدة على GitHub"}</button>
      <button id="restore" type="button" class="quiet">استعد نص الشاهد</button></div>
      <p id="form-error" class="form-error" role="status"></p>
    </form>`);
  $("restore").addEventListener("click", () => { $("reading").value = r.written; $("reading").focus(); });
  $("review-form").addEventListener("submit", async event => {
    event.preventDefault();
    const reading = $("reading").value.trim();
    const note = $("note").value.trim();
    $("form-error").textContent = "";
    if (plain(reading) !== plain(r.written)) {
      $("form-error").textContent = "غيّر التشكيل فقط، واحتفظ بالحروف وعلامات الترقيم.";
      return;
    }
    if (reading === r.written && !note) {
      $("form-error").textContent = "أضف حركة أو ملاحظة توضّح سبب تأييدك للقراءة.";
      return;
    }
    if (!local) {
      const body = [`الإصدار: ${m.date}`, `الموضع: ${r.id}`, `الشاعر: ${r.poet}`, `الشاهد: ${r.source}`,
        "", "### نص الشاهد", r.written, "", "### الضبط المقترح", reading, "", "### ملاحظة", note].join("\n");
      const url = new URL("https://github.com/ismaa3iil/research-site/issues/new");
      url.search = new URLSearchParams({title: `اقتراح تشكيل · ${r.poet} · ${r.id}`, body});
      window.open(url, "_blank", "noopener,noreferrer");
      noteSuggestion(r, {reading, note, draft: true});
      $("form-error").textContent = "إن لم تُفتح المسوّدة، اسمح بفتح نافذة GitHub. تُرسل من زر الإرسال هناك.";
      renderReview();
      return;
    }
    $("suggest").disabled = true;
    try {
      const saved = await fetchJson("api/suggestions", {method: "POST",
        headers: {"Content-Type": "application/json"}, body: JSON.stringify({id, token: r.token, reading, note})});
      noteSuggestion(r, {reading, note, id: saved.id});
      $("drawer").close();
      showToast(saved.duplicate ? `الاقتراح محفوظ أصلًا برقم ${saved.id}.` : `حُفظ الاقتراح ${saved.id} للتحكيم.`);
      renderReview();
    } catch (error) {
      $("form-error").textContent = error.message;
    } finally {
      if ($("suggest")) $("suggest").disabled = false;
    }
  });
}

document.addEventListener("click", e => {
  const button = e.target.closest("button");
  if (!button) return;
  const {group, poem, parent, review, page: scope, to, mark} = button.dataset;
  if (group) openGroup(group);
  else if (poem) openPoem(poem, parent, Number(button.dataset.verse));
  else if (review) openReview(review);
  else if (scope === "group") { state.groupPage = Number(to); renderGroups(); }
  else if (scope === "review") { state.reviewPage = Number(to); renderView(); }
  else if (mark) insertMark($("reading"), mark);
});
$("drawer-close").addEventListener("click", () => $("drawer").close());
$("drawer").addEventListener("close", () => { state.drawerVersion++; });
$("drawer").addEventListener("click", e => {
  if (e.target !== $("drawer")) return;
  const bounds = $("drawer").getBoundingClientRect();
  if (e.clientX < bounds.left || e.clientX > bounds.right) $("drawer").close();
});
$("refresh").addEventListener("click", () => refresh(true));
for (const id of ["group-search", "arity-filter", "group-sort"])
  $(id).addEventListener(id === "group-search" ? "input" : "change", () => { state.groupPage = 1; renderView(); });
for (const id of ["review-search", "review-group", "route"])
  $(id).addEventListener(id === "review-search" ? "input" : "change", () => { state.reviewPage = 1; renderView(); });
$("untouched").addEventListener("click", () => {
  state.hideMine = !state.hideMine;
  $("untouched").setAttribute("aria-pressed", state.hideMine);
  state.reviewPage = 1;
  renderView();
});
window.addEventListener("hashchange", navigate);
navigate();
refresh();
setInterval(() => { if (!document.hidden) refresh(); }, 45000);
