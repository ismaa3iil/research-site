"use strict";
const study={data:null, byId:{}, page:1, rows:[]};
const fitStatus={exact:"مطابق",lengthen:"مع إشباع الأخير",different_end:"يختلف الأخير",unresolved:"لم تثبت صيغة"};
const basis={source:"وسم المقارنة",fit:"ترجيح بالوزن",group:"احتمال التجميع",hold:"معلّق"};
const code=s=>`<code dir="ltr">${html(s)}</code>`;
const groupButton=id=>`<button class="group-key" data-group="${html(id)}"><bdi>${html(id)}</bdi></button>`;
function commonLink(id) {
  const n=study.byId[id]?.common;
  return n ? `<button class="group-key" data-filter="${html(id)}">${number(n)}</button>` : number(n);
}
const table=(heads,rows,cls="")=>`<div class="table-scroll ${cls}" tabindex="0"><table><thead><tr>${heads.map(h=>`<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const head=(name,text)=>`<div class="view-title"><div><h2>${name}</h2><p>${text}</p></div></div>`;
async function loadStudy(m){
  try {
    if(!m.analysis) throw Error("missing");
    const d=m.mode==="pages"?await pack(m.analysis):await fetchJson("data/study.json");
    if (d.summary.snapshot!==m.release || d.summary.verses!==m.complete) throw Error("release");
    study.data=d;
    study.byId=Object.fromEntries(d.groups.map(g=>[g.g,g]));
    $("shared-n").textContent=number(d.summary.shared);
    for(const key of ["one","two"]){
      const sel=$(key),saved=sel.value;
      sel.innerHTML=`<option value="">${key==="one"?"كل التجميعات":"قارن مع…"}</option>`+
        d.groups.map(g=>`<option value="${g.g}">${g.g} · ${html(g.name)}</option>`).join("");
      sel.value=study.byId[saved]?saved:"";
    }
    const s=d.summary;
    $("shared-intro").textContent=`${number(s.shared)} نمطًا بين التجميعات من أصل ${number(s.distinct)}. تتعدد أوسمة البحور في ${s.cross} نمطًا، منها ${s.samegroup} داخل تجميع واحد فقط.`;
    $("shared").querySelector(".panel").hidden=false;
    buildKhalil(d); buildMatrix(d);
  }catch(err){
    study.data=null; study.byId={};
    $("shared-n").textContent="";
    $("shared").querySelector(".panel").hidden=true;
    $("shared-intro").textContent="مقارنات هذا الإصدار غير متاحة حاليًا. أعد التحديث.";
    $("khalil").textContent=$("matrix").textContent=$("shared-intro").textContent;
    console.warn("Study",err);
  }
  $("kharm").innerHTML=kharmStudy();
}
function buildKhalil(d){
  const z=d.summary;
  const sorted=[...d.groups].sort((a,b)=>b.verses-a.verses);
  $("khalil").innerHTML=head("التجميعات في ميزان الخليل","افتح رقم التجميع لتصفّح قصائده. يفتح عدد الأنماط المشتركة قائمة تقاطعاته.")+
  `<div class="study-banner"><span>الوحدات المحلّلة <b>${number(z.units)}</b></span><span>الأشكال المختلفة <b>${number(z.distinct)}</b></span><button data-kind="meters">بين بحور مختلفة <b>${z.cross}</b></button><button data-kind="verified">بقراءتين موزونتين <b>${z.checked}</b></button></div>`+
  '<div class="panel">'+table(["التجميع","المقابل المقترح","الأبيات","القصائد","الأنماط","المشتركة","مطابقة التفعيلات من الوحدات","الأشيع وتكراره"],sorted.map(g=>[
    groupButton(g.g),`<div class="metre">${html(g.name)}</div>`,number(g.verses),number(g.poems),number(g.patterns),commonLink(g.g),
    Object.entries(g.fits).map(([m,n])=>`<div>${html(m)}　<bdi>${number(n)} / ${number(g.units)}</bdi>　<bdi>${(100*n/g.units).toFixed(1)}%</bdi></div>`).join("")||"—",
    code(g.top[0][0])+"　"+number(g.top[0][1])
  ]))+'</div>'+
  `<p class="study-note">يقيس كل سطر مدى إمكان تقطيع الوحدات بتفعيلات البحر مع السماح بإشباع الأخير. تحسب المطابقة لكل بحر بصورة مستقلة، وقد تتعدد القراءات. يشمل المقام جميع الأشطار والأسطر المشطورة، وتبقى المواضع المحجوبة خارج بسط المطابقة. التسمية تفسير بعد التجميع. لا تعني مطابقة الوزن صحة التشكيل.</p>`;
}
function buildMatrix(d){
  const ids=d.groups.map(g=>g.g),map=new Map();
  for(const p of d.pairs) {map.set(p.a+p.b,p);map.set(p.b+p.a,p);}
  $("matrix").innerHTML=head("مصفوفة التقاطعات",`من بين ${d.groups.length} تجميعًا، وُجد ${d.summary.pairs} زوجًا له تقاطع. اختر خلية لعرض الأنماط المشتركة بين التجميعين.`)+
  '<div class="panel">'+table(["التجميع",...ids.map(id=>`<abbr title="${html(study.byId[id].name)}">${id}</abbr>`)],ids.map(id=>[groupButton(id),...ids.map(other=>{
    const p=map.get(id+other);
    const desc=html(study.byId[id].name+" × "+study.byId[other].name);
    if(id===other)return `<b title="كل أشكال التجميع">${study.byId[id].patterns}</b>`;
    if(!p)return '<span class="mute">·</span>';
    return `<button data-filter="${id}" data-pair="${other}" aria-label="${id} و${other}، ${p.n} شكلًا" title="${desc}" style="background:rgba(51,129,89,${0.08+0.37*Math.log1p(p.n)/Math.log1p(d.pairs[0].n)})">${p.n}</button>`;
  })]),"cross-grid")+'</div><p class="study-note">القطر هو مجموع أشكال التجميع. النقطة تعني صفرًا. قد يُحصى النمط المشترك بين ثلاثة تجميعات في ثلاثة أزواج. اسحب الجدول أفقيًا لعرض بقية الأعمدة.</p>';
}
function selectShapes(a="",b="",kind="all"){
  if($("drawer").open)$("drawer").close();
  $("one").value=a;$("two").value=b;$("kind").value=kind;$("shape-search").value="";
  study.page=1;
  if(location.hash!=="#shared")location.hash="shared";
  else {renderStudy("shared");$("research-nav").scrollIntoView();}
}
function renderStudy(view){
  if(view!=="shared"||!study.data)return;
  const a=$("one").value,b=$("two").value,kind=$("kind").value;
  const q=lookup($("shape-search").value).replace(/^([sl |]+)$/g,s=>s.replace(/[ |]/g,""));
  const rows=[];
  for(const [k,e] of Object.entries(study.data.examples)){
    const gs=Object.keys(e.groups);
    if((a&&!gs.includes(a))||(b&&!gs.includes(b)))continue;
    if(kind==="all"&&gs.length<2 || kind==="meters"&&e.meters.length<2 || kind==="inside"&&gs.length!==1 || kind==="verified"&&!e.verified.length)continue;
    if(kind==="complete"&&(gs.filter(g=>e.groups[g].full).length<2||[a,b].some(g=>g&&!e.groups[g].full)))continue;
    if(q&&!lookup([k,...gs,...e.meters,...gs.map(g=>study.byId[g].name),...Object.values(e.groups).flatMap(t=>t.a.map(z=>z.poet))].join(" ")).includes(q))continue;
    rows.push({k,e,gs,total:gs.reduce((n,g)=>n+e.groups[g].n,0)});
  }
  rows.sort((x,y)=>Number(!!y.e.verified.length)-Number(!!x.e.verified.length)||y.total-x.total||x.k.localeCompare(y.k));
  study.rows=rows;
  const size=14;
  study.page=page("shared-pages",rows.length,study.page,size,"shared");
  $("shared-rows").innerHTML=rows.length?table(["النمط","التجميعات والتكرار","مجموع الورود","بحور الشواهد الموسومة","المقارنة"],rows.slice((study.page-1)*size,study.page*size).map(({k,e,gs,total})=>[
    `<button class="shape-link" data-shape="${k}">${code(k)}</button>`,
    `<div class="gset">${gs.map(g=>`<span>${g} <b>${number(e.groups[g].n)}</b></span>`).join("")}</div>`,
    number(total),html(e.meters.join("، ")||"—"),
    `<button class="button ${e.verified.length?"primary":"secondary"}" data-shape="${k}">${e.verified.length?"قارن التفعيلات":"تفاصيل النمط"}</button>`
  ])):'<p class="empty">لا يوجد نمط يوافق الاختيار.</p>';
}
function shapeDetail(k){
  const e=study.data.examples[k];
  const feet=c=>c.feet.length?`<div class="feet">${c.feet.map((x,j)=>`<div><strong>${html(x)}</strong>${code(c.quant[j])}<small>${html(c.ed[j])}</small></div>`).join("")}</div>`:"";
  const witness=(c,g)=>`<button class="quiet" data-poem="${html(c.p)}" data-parent="${g}" data-verse="${c.n}">${html(c.poet)} · البيت ${c.n} · ${study.byId[g].arity===1?"مشطور":c.j?"العجز":"الصدر"} ←</button>`;
  const selected=state.view==="shared"?[$("one").value,$("two").value].filter(Boolean):[];
  const score=([a,x,b,y])=>Number(a!==b)+2*selected.filter(g=>g===a||g===b).length;
  const comparisons=[...e.verified].sort((l,r)=>score(r)-score(l)).map(([a,x,b,y])=>[[a,x],[b,y]].map(([g,f])=>{
    const c=e.groups[g].a.filter(c=>c.how==="source" && c.family===f && ["exact","lengthen"].includes(c.st)).sort((u,v)=>Number(v.st==="exact")-Number(u.st==="exact")||v.count-u.count)[0];
    return c?`<article><b>${html(c.l)} · ${g}</b><div>${fitStatus[c.st]} · ${number(c.count)} في هذه الفئة</div>${feet(c)}${witness(c,g)}</article>`:"";
  })).filter(row=>row.every(Boolean));
  const firstPair=comparisons.length?`<h3>قراءتان عروضيتان للنمط نفسه</h3><div class="two-readings">${comparisons[0].join("")}</div><p class="study-note">اختير شاهدان مختلفا الوسم من جميع مواضع النمط. تقيس المطابقة إمكان التقطيع، وتظل نسبة القصيدة إلى البحر خاضعة للمراجعة.</p><h3>جميع مواضع المقارنة</h3>`:"";
  const groups=Object.entries(e.groups).map(([g,r])=>{
    const sorted=[...r.a].sort((x,y)=>Number(y.how==="source")-Number(x.how==="source")||Number(!!y.feet.length)-Number(!!x.feet.length));
    return `<section class="shape-case"><h3>${groupButton(g)}　${html(study.byId[g].name)} · ${number(r.n)} ورودًا، منها ${number(r.full)} ضمن أبيات مكتملة</h3>
    ${sorted.map(c=>`<article><b>${html(c.l||"غير محسوم")}</b> · ${basis[c.how]} · ${number(c.count)}　<span class="pill">${fitStatus[c.st]}</span>
    ${feet(c)}
    ${witness(c,g)}
    <details><summary>التكرار بحسب القراءة</summary>${Object.entries(c.scans).map(([st,n])=>`${fitStatus[st]} (${number(n)})`).join("، ")}
    ${c.forms.map(([st,f,n])=>`<div>${html(f)} · ${fitStatus[st]} · ${number(n)}</div>`).join("")}</details></article>`).join("")}</section>`;
  }).join("");
  drawer("الأنماط المشتركة",`<h2 id="drawer-title">${code(k)}</h2><p class="study-note">تقرأ التفعيلات من اليمين والرموز داخل كل تفعيلة من اليسار. تُعرض أفضل قراءة لكل فئة. قد يتكرر الشاهد عند اختبار أكثر من بحر محتمل للتجميع.</p>${firstPair}${groups}`);
}
function downloadStudy(){
 const rows=[["النمط","التجميع","التكرار","ضمن أبيات مكتملة","البحر","أساس النسبة","تكرار الفئة","حالة الشاهد","تفعيلات الشاهد","الشاعر","البيت","الموضع"]];
 for(const {k,e} of study.rows)for(const [g,r]of Object.entries(e.groups))for(const c of r.a)
   rows.push([k,g,r.n,r.full,c.l,basis[c.how],c.count,fitStatus[c.st],c.feet.join(" / "),c.poet,c.n,study.byId[g].arity===1?"مشطور":c.j?"عجز":"صدر"]);
 const text=rows.map(r=>r.map(x=>'"'+String(x).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(",")).join("\r\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff",text],{type:"text/csv;charset=utf-8"}));a.download="mudawwana-patterns.csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
document.addEventListener("DOMContentLoaded",()=>{
  for(const id of ["one","two","kind","shape-search"])$(id).addEventListener(id==="shape-search"?"input":"change",()=>{study.page=1;renderStudy("shared");});
  $("clear-shapes").onclick=()=>selectShapes();
  $("csv").onclick=downloadStudy;
  document.addEventListener("click",ev=>{
    const el=ev.target.closest("button");
    if(!el)return;
    const d=el.dataset;
    if(d.shape)shapeDetail(d.shape);
    if(d.filter||d.kind)selectShapes(d.filter,d.pair,d.kind);
    if(d.page==="shared"){study.page=Number(d.to);renderStudy("shared");$("research-nav").scrollIntoView();}
  });
});
function kharmStudy(){
  const cases=study.data?.corrections||[];
  const adopted=cases.filter(c=>c[4]==="five").length===5;
  const buttons=kind=>cases.filter(c=>(c[4]||"kharm")===kind).map(([p,poet,n,g],ix)=>`<button class="quiet" data-poem="${html(p)}" data-parent="${g}" data-verse="${n}">${html(poet)} · البيت ${n} · السجل ${ix+1}</button>`).join("");
  return head("الخرم عند وصل بيتين","دراسة حالة من المتقارب · التجميع G0010")+
  `<div class="panel study-article">
    <h3>هل يكمل آخر العجز أول الصدر التالي؟</h3>
    <p>في مراجعة 69 موضعًا داخل القصائد، استغنى 52 عن الخرم في الاختبار، وبقي 11، وأُرجئ الحكم في 6. هذه نتائج تجربة على سجلات قد تتكرر، ولا تعني أن كل قراءة جُرّبت قد اعتُمدت.</p>
    <p>في ثلاث حالات اختُبر نقل المقطع الأخير بعد تقصيره، وعُدَّ آخر ما بقي من العجز طويلًا. استقام أول الصدر في الثلاث، وتغيّر ضرب البيت السابق.</p>
    ${table(["الشاعر","موضع الوصل","بعد النقل","نهاية العجز","أول الصدر"],[
      ["سعد بن مالك","وَإِمْرَارَهَا / إِنَّا","رَ | هَ إِنْ نَا",code("L"),code("SLL")],
      ["الأعشى","أَحْمَالُهَا / أَمْ","لُ | هَ أَمْ لِدْ",code("L"),code("SLL")],
      ["بشامة بن الغدير","عُدُولَا / خِزْيُ","عُ دُو | لَ خِزْ يُلْ",code("SL"),code("SLL")]
    ])}
    <h3>قراءتان اعتمدتا في 23 ديسمبر 2026</h3>
    <p>حُذف تشديد الميم من «أَمِ الْهُلْكُ» لحاتم في سجلين. وفي بيت الأعشى قُصرت ألف «أنا» في الوصل، ودُوّرت «القوافيَ» بعد الفاء. يستند موضع الفصل إلى رواية أخرى عند <a href="https://turath.io/book/17726?page=203">السيرافي</a>.</p>
    ${table(["الموضع","النمط السابق","النمط المعتمد"],[
      ["حاتم · الصدر",code("LLLSLLSLLSL"),code("SLLSLLSLLSL")],
      ["الأعشى · الصدر",code("SLSLLLSLLS"),code("SLSSLLSLLSL")],
      ["الأعشى · العجز",code("LLLSLSSLLSL"),code("SLLSLSSLLSL")]
    ])}
    ${buttons("kharm")}
    <h3>${adopted?"تصحيح خمسة صدور في المتقارب":"خمسة صدور وثلاث قراءات تحت المراجعة"}</h3>
    <p>لم يظهر نمط العجز المفترض عند سعد والأعشى ${code("SLLSLSSLL")} في أعجاز المتقارب. ظهر خمس مرات في الصدور. تُظهر المقارنة التالية أثر تغيير آخر تفعيلة من مقطع واحد إلى مقطعين. في صدر الفرزدق تُشبَع ضمة الميم في الأداء.</p>
    ${table(["الشاعر","السجلات","النهاية السابقة",adopted?"التقطيع المعتمد":"التقطيع المقترح"],[
      ['<a href="https://www.aldiwan.net/poem5045.html">الفرزدق</a>',3,"هُمْ","رَ غَا رَغْ | وَ تَنْ بِ | مَ نَا يَا | هُ مُو"],
      ['<a href="https://ablibrary.net/book_content/b/11383/149?lang=ar">امرؤ القيس</a>',1,"كَمْ","لَ هَا مَتْ | نَ تَا نِ | خَ ظَا تَا | كَ مَا"],
      ['<a href="https://www.aldiwan.net/poem24098.html">أبو ذؤيب</a>',1,"دَوْ","عَ رَفْ تُدْ | دِ يَا رَ | كَ رَقْ مِدْ | دَ وَا"]
    ])}
    <p>تعطي القراءات الثلاث ${code("SLL | SLS | SLL | SL")}، أي فَعُولُنْ / فَعُولُ / فَعُولُنْ / فَعُو. عند أبي ذؤيب اعتمد الاختبار مفرد «الدَّواة»، وتبدأ التاء العجز.</p>
    ${adopted?`<p>أُقرّت القراءات الخمس في 23 ديسمبر 2026. اختفى النمط السابق من المتقارب وبقي حينئذٍ شاهد واحد في الهزج، في صدر البيت 18 للمهلهل. يُظهر <a href="https://www.aldiwan.net/poem23934.html">الديوان</a> كلمة «ليس» وتخلو منها <a href="https://qafiyah.com/poems/KfYH">رواية قافية</a>. حُفظت قراءة المدونة في هذا الإصدار.</p>${buttons("five")}`:""}
    ${study.data?.examples?.SLLSLSSLL?'<button class="button primary" data-shape="SLLSLSSLL">شواهد النمط في التجميعات</button>':""}
    <button class="button secondary" data-filter="G0010">تقاطعات المتقارب</button>
  </div>`;
}
