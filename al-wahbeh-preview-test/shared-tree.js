/* Shared editing is deliberately separate from the original local storage. */
(function () {
  'use strict';
  const client = window.supabase.createClient('https://nboapfkafxmcjkeowycw.supabase.co', 'sb_publishable_u6t2T5k7K9MCcxRr_7mE4g_hFj_1H-1');
  const owner = 'ismaa3iil@gmail.com';
  const revisionKey = 'al_wahbeh_preview_revision_v1';
  const baselineKey = 'al_wahbeh_preview_baseline_v1';
  let revision = null, user = null, canEdit = false;
  const panel = document.createElement('section');
  panel.className = 'max-w-7xl mx-auto my-4 p-4 bg-white border border-emerald-300 rounded-lg';
  panel.dir = 'rtl';
  panel.innerHTML = `<h2 class="font-bold text-lg">الشجرة المشتركة وتسجيل الدخول</h2>
    <p id="sharedStatus" role="status" class="my-2">جارٍ تحميل الشجرة المشتركة…</p>
    <div class="flex flex-wrap gap-2 my-2"><input id="sharedEmail" type="email" placeholder="البريد الإلكتروني" class="border p-2 rounded" dir="ltr"><button id="sharedLogin" class="bg-emerald-800 text-white p-2 rounded">إرسال رابط الدخول</button><button id="sharedLogout" class="border p-2 rounded">تسجيل الخروج</button></div>
    <div class="flex flex-wrap gap-2 my-2"><button id="sharedLoad" class="border p-2 rounded">تحميل الشجرة المنشورة</button><button id="sharedPublish" class="bg-emerald-800 text-white p-2 rounded">نشر تعديلاتي</button><button id="sharedBackup" class="border p-2 rounded">تنزيل نسخة من تعديلاتي المحلية</button></div>
    <p class="text-sm">التعديلات تحفظ محلياً أولاً. لا تصبح عامة حتى ينشرها محرر مخوّل. تحميل الشجرة المنشورة يستبدل النسخة المعروضة؛ نزّل نسخة احتياطية أولاً.</p>
    <div id="sharedAdmin" hidden><h3 class="font-bold mt-3">إدارة المحررين</h3><input id="editorEmail" type="email" placeholder="بريد المحرر" class="border p-2 rounded" dir="ltr"><button id="editorAdd" class="border p-2 rounded">السماح بالنشر</button><ul id="editorList"></ul></div>`;
  document.body.insertBefore(panel, document.body.firstChild);
  const el = id => document.getElementById(id);
  function status(s) { el('sharedStatus').textContent = s; }
  function redraw() { updateStats(); populateFormSelects(); renderPeopleTable(); renderTree(); renderInspector(); }
  function current() { return {people:state.people,families:state.families}; }
  async function fetchTree() {
    const {data,error}=await client.from('genealogy_preview_tree').select('revision,data').eq('id',1).single();
    if(error) throw error;
    if(!data || !Array.isArray(data.data.people) || !Array.isArray(data.data.families)) throw Error('Invalid tree data');
    return data;
  }
  async function loadPublished(protectNewDraft = false) {
    const data=await fetchTree();
    if(protectNewDraft && localStorage.getItem(STORAGE_KEY)) { status('تُعرض نسختك المحلية المحفوظة؛ لم تُستبدل بالشجرة المنشورة.'); return; }
    state.people=data.data.people; state.families=data.data.families; revision=data.revision;
    saveState(); localStorage.setItem(revisionKey,String(revision)); localStorage.setItem(baselineKey,JSON.stringify(current())); redraw();
    status('تعرض الآن الشجرة المنشورة، الإصدار '+revision+'.');
  }
  async function refreshAuth() {
    const result=await client.auth.getUser(); user=result.data.user || null;
    const email=(user?.email || '').toLowerCase();
    canEdit=email===owner;
    if(user && !canEdit) { const {data,error}=await client.from('genealogy_preview_editors').select('email').eq('email',email); if(error) throw error; canEdit=!!data?.length; }
    el('sharedAdmin').hidden=email!==owner;
    if(email===owner) await renderEditors();
    el('sharedPublish').disabled=!canEdit;
    el('sharedLogout').hidden=!user;
    el('sharedLogin').hidden=!!user; el('sharedEmail').hidden=!!user;
  }
  async function renderEditors() {
    const {data,error}=await client.from('genealogy_preview_editors').select('email').order('email'); if(error) throw error;
    const list=el('editorList'); list.replaceChildren();
    for(const item of data) { const li=document.createElement('li'), text=document.createElement('span'), b=document.createElement('button'); text.textContent=item.email+' '; b.textContent='إلغاء الصلاحية'; b.className='border rounded p-1 my-1'; b.onclick=async()=>{if(!confirm('إلغاء صلاحية '+item.email+'؟'))return; const {error}=await client.from('genealogy_preview_editors').delete().eq('email',item.email); if(error) return status('تعذر إلغاء الصلاحية: '+error.message); await renderEditors();}; li.append(text,b); list.append(li); }
  }
  el('sharedLogin').onclick=async()=>{const email=el('sharedEmail').value.trim(); if(!email)return status('أدخل البريد الإلكتروني.'); const {error}=await client.auth.signInWithOtp({email,options:{emailRedirectTo:'https://ismaa3iil.fyi/al-wahbeh/'}}); status(error?'تعذر إرسال رابط الدخول: '+error.message:'أُرسل رابط الدخول؛ تحقق من بريدك الإلكتروني.');};
  el('sharedLogout').onclick=async()=>{await client.auth.signOut(); await refreshAuth(); status('تم تسجيل الخروج.');};
  el('sharedBackup').onclick=()=>downloadBlob(new Blob([JSON.stringify(current(),null,2)],{type:'application/json'}),'al-wahbeh-local-backup.json');
  el('sharedLoad').onclick=async()=>{if(!confirm('سيُستبدل المحتوى المحلي المعروض بالشجرة المنشورة. هل حفظت نسخة احتياطية؟'))return; try{await loadPublished();}catch(e){status('تعذر تحميل الشجرة: '+e.message);}};
  el('editorAdd').onclick=async()=>{const email=el('editorEmail').value.trim().toLowerCase(); if(!email || !el('editorEmail').validity.valid)return status('أدخل بريداً إلكترونياً صحيحاً.'); const {error}=await client.from('genealogy_preview_editors').insert({email}); if(error)return status('تعذر منح الصلاحية: '+error.message); el('editorEmail').value=''; await renderEditors(); status('تم منح صلاحية النشر.');};
  el('sharedPublish').onclick=async()=>{try{await refreshAuth(); if(!canEdit)throw Error('ليس لديك تصريح بالنشر.'); const latest=await fetchTree(); let base=revision; if(!base){if(latest.revision!==1)throw Error('النسخة المحلية قديمة؛ احفظ نسخة احتياطية وادمجها مع الشجرة المنشورة قبل النشر.'); if(!confirm('سيُنشر محتوى نسختك المحلية كاملاً للعامة. هل تريد المتابعة؟'))return; base=latest.revision;} else if(!confirm('ستصبح تعديلاتك المعروضة عامة. هل تريد النشر؟'))return; if(latest.revision!==base)throw Error('تغيرت الشجرة منذ تحميلها. احفظ نسختك، ثم حدّث الشجرة وادمج التغييرات.'); const {data,error}=await client.from('genealogy_preview_tree').update({data:current()}).eq('id',1).eq('revision',base).select('revision'); if(error)throw error; if(!data || data.length!==1)throw Error('تغيرت الشجرة أو لم تعد لديك صلاحية النشر.'); revision=data[0].revision; localStorage.setItem(revisionKey,String(revision)); localStorage.setItem(baselineKey,JSON.stringify(current())); status('نُشرت التعديلات للجميع، الإصدار '+revision+'.');}catch(e){status('لم يتم النشر: '+e.message);}};
  (async()=>{try{const hadLocal=!!localStorage.getItem(STORAGE_KEY), baseline=localStorage.getItem(baselineKey); await refreshAuth(); if(hadLocal && (!baseline || baseline!==JSON.stringify(current()))){revision=Number(localStorage.getItem(revisionKey))||null; status('تُعرض نسختك المحلية المحفوظة. يمكنك تنزيل نسخة احتياطية أو تحميل الشجرة المنشورة.');}else await loadPublished(!hadLocal);}catch(e){status('تعذر الاتصال بالشجرة المشتركة؛ النسخة المحلية محفوظة. '+e.message);}})();
})();
