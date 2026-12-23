(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const math = window.QIBLA_CENTROID_LAB_MATH;
  const scenarios = window.CENTROID_SCENARIOS;
  const library = new Map(window.QIBLA_DATA.MOSQUES.map(row => [row.id, row]));
  const colors = {site:'#72d6c1',theorem:'#ffce69',recorded:'#ff8caa',simulated:'#89b8ff'};
  const storage = 'historical-qibla-centroid-scenarios-v1';
  const settings = ['sigma','delta','geometry','trials','seed'];
  let points = [], selected = null, analysis = null, result = null, worker = null, serial = 0;
  let addMode = false, savedId = '', preset = '';
  const regions=new Set(['levant','iraq','yemen','indonesia','madagascar','sudan','italy','egypt','iran']);
  let draw=1, loadToken=0;
  const designRegion=key=>key==='madagascarCoarse'?'madagascar':regions.has(key)?key:null;
  function drawMenu(){
    $('draw-field').hidden=!designRegion(preset);$('design-draw').value=draw;
  }
  const finite = Number.isFinite;
  const fmt = (v, digits=2) => finite(v) ? v.toFixed(digits) : '—';
  const elem = (tag, text) => Object.assign(document.createElement(tag), {textContent: text});
  const say = text => { $('status').textContent = text; };
  const option = (id,name) => new Option(name,id);
  const pos = point => `${fmt(point.lat,3)}°, ${fmt(point.lon,3)}°`;
  const validPoint = p => p && finite(p.lat) && finite(p.lon) && Math.abs(p.lat)<=90 && Math.abs(p.lon)<=180;
  const pointId = () => 'point-'+(++serial);
  function options() {
    return {sigma:$('sigma').valueAsNumber, delta:Number($('delta').value), geometry:$('geometry').value,
      trials:$('trials').valueAsNumber,seed:$('seed').valueAsNumber};
  }
  function validOptions(o) {
    return finite(o.sigma) && o.sigma>=0 && o.sigma<=180 && [0,5,15,45].includes(o.delta)
      && ['flat','sphere'].includes(o.geometry) && Number.isInteger(o.trials) && o.trials>=1 && o.trials<=400
      && Number.isInteger(o.seed) && o.seed>=0 && o.seed<=4294967295;
  }
  function stop() {
    if (worker) worker.terminate();
    worker=null;
    $('cancel').hidden=true;
  }
  function invalidate() {
    stop(); result=null;
    $('work-status').textContent='';
    $('results-body').replaceChildren();
    $('result-note').textContent='The spreadsheet includes the current sites, model settings and theorem calculation.';
  }
  const globe=window.CentroidLabGlobe.mount($('globe'), {
    onAdd: p => add({...p,name:'Point '+(serial+1)}),
    onSelect: id => {selected=id; fillEditor(); drawList(); plot();},
    onMove: (id,coords,final) => {
      const point=points.find(p=>p.id===id);
      if (!point || (Math.abs(coords.lat-point.lat)<1e-10 && Math.abs(coords.lon-point.lon)<1e-10)) return;
      selected=id;
      if (point.catalogueId || finite(point.bearing)) {
        if (point.catalogueId) point.name+=' (moved)';
        delete point.catalogueId; delete point.bearing;
      }
      Object.assign(point,coords); invalidate(); markCustom(); calc(); fillEditor(); drawList(); plot();
      if(final) say('Point moved to '+pos(point)+'.');
    }
  });
  function markCustom() {
    ++loadToken;
    if(preset){ preset=''; $('preset').value=''; draw=1;drawMenu();$('preset-note').textContent='Edited selection.'; }
  }
  function resetSettings(overrides={}) {
    Object.entries({sigma:15,delta:5,geometry:'sphere',trials:20,seed:19,...overrides}).forEach(([k,v])=>$(k).value=v);
  }
  function replacePoints(rows) {
    points=rows.map(p=>({...p,id:pointId()}));selected=points[0]?.id??null;
    invalidate(); refresh(); center();
  }
  function add(data) {
    if (!validPoint(data)) {say('Enter a valid latitude and longitude.');return;}
    const point={...data,id:pointId()};
    points.push(point);selected=point.id;markCustom();invalidate();refresh();say('Added '+point.name+'.');
  }
  function fillEditor() {
    const p=points.find(point=>point.id===selected);
    $('edit').disabled=!p;
    for(const [id,value] of Object.entries({'point-name':p?.name,lat:p?.lat,lon:p?.lon,bearing:p?.bearing}))
      $(id).value=value??'';
  }
  function editor() {
    const b=$('bearing').valueAsNumber;
    const p={name:$('point-name').value.trim()||'Point '+(serial+1),lat:$('lat').valueAsNumber,lon:$('lon').valueAsNumber};
    if(!validPoint(p) || ($('bearing').value!==''&&(!finite(b)||b<0||b>360))) {
      say('Use latitude −90° to 90°, longitude −180° to 180°, and a bearing from 0° to 360°.');return null;
    }
    if(finite(b)) p.bearing=b%360;
    return p;
  }
  function drawList() {
    $('count').textContent=points.length;
    const body=$('site-list');body.replaceChildren();
    for(const p of points) {
      const tr=document.createElement('tr');
      if(p.id===selected) tr.className='selected';
      const name=elem('button',p.name);
      name.onclick=()=>{selected=p.id;fillEditor();drawList();plot();globe.center(p.lat,p.lon);$('coordinates').open=true;};
      const nameCell=document.createElement('td');nameCell.append(name);tr.append(nameCell);
      for(const v of [fmt(p.lat,3),fmt(p.lon,3),fmt(p.bearing)]) tr.append(elem('td',v));
      const remove=elem('button','Remove');remove.setAttribute('aria-label','Remove '+p.name);
      remove.onclick=()=>{points=points.filter(q=>q.id!==p.id);if(selected===p.id)selected=points[0]?.id??null;markCustom();invalidate();refresh();};
      const td=document.createElement('td');td.append(remove);tr.append(td);body.append(tr);
    }
  }
  function calc() {
    const o=options();analysis=null;$('stats').replaceChildren();$('checks').replaceChildren();
    if(!points.length || !finite(o.sigma) || o.sigma<0 || o.sigma>180){$('target').textContent=points.length?'Enter a valid σ.':'Add sites to calculate a prediction.';return;}
    analysis=math.theorem(points,o);
    const t=analysis.target,d=analysis.diagnostics;
    $('target').textContent=t?'P′  '+pos(t):'Outside the positive-noise theorem’s domain';
    const explain={'too-few-points':'Add more sites.','invalid-site':'A site has invalid coordinates.',
      'undefined-makka-bearing':'The Makka bearing is undefined at Makka or its antipode.',
      'zero-sigma':'The positive-noise theorem requires σ > 0.','rounding-enabled':'The simulation rounds bearings.',
      'spherical-fit':'The simulation fits on the sphere.'};
    const scope=analysis.applicable?'The theorem applies to these settings.':'Planar benchmark. '+(analysis.issues||[]).map(v=>explain[v]||v).join(' ');
    $('checks').append(elem('p',scope),elem('p',`Geometry: ${d.distinct} distinct sites · ${d.nonCollinear?'non-collinear':'collinear or fewer than three'} · Makka ${d.makkaOutsideHull?'outside':'inside or on'} their planar convex hull. Hull position and non-collinearity are diagnostics; the positive-noise theorem allows either.`));
    const stats=[['Centroid (east, north km)',(analysis.centroid||[]).map(v=>fmt(v,1)).join(', ')||'—'],
      ['Eigenvalues',(analysis.eigenvalues||[]).map(v=>fmt(v,4)).join(', ')||'—'],['Eigenvalue gap',fmt(analysis.gap,4)],
      ['Centroid to least-constrained axis (°)',fmt(d.principalAxisAngleDeg)],['Theorem angle bound (°)',fmt(angleBound(analysis,o))],
      ['Angle from centroid (°)',fmt(t?.centroidAngleDeg??d.centroidAngleDeg)],['North of Makka (km)',fmt(t?.northKm,1)],['Distance to Makka (km)',fmt(t?.makka,1)],['Distance to Petra (km)',fmt(t?.petra,1)]];
    for(const [key,val] of stats)$('stats').append(elem('dt',key),elem('dd',val));
  }
  function angleBound(a,o){
    if(!a?.target || !finite(a.target.centroidAngleDeg))return null;
    const radians=Math.PI/180, q=Math.exp(-2*(o.sigma*radians)**2);
    return Math.asin(Math.min(1,q*a.gap))/radians;
  }
  function plot() {
    const markers=[];
    if(analysis?.target)markers.push({...analysis.target,label:'Theorem P′',color:colors.theorem});
    for(const r of result?.recorded?.fits||[]) if(validPoint(r))markers.push({...r,label:'Recorded '+r.name,color:colors.recorded});
    for(const r of result?.summary||[]) if(validPoint(r.representative))markers.push({...r.representative,label:'Sim '+r.name,color:colors.simulated});
    const picker=$('visible-fit'), previous=picker.value;
    if([...picker.options].slice(1).map(o=>o.value).join('|')!==markers.map(m=>m.label).join('|')){
      picker.replaceChildren(option('','All fits'),...markers.map(m=>option(m.label,m.label)));
      picker.value=markers.some(m=>m.label===previous)?previous:'';
    }
    const focus=markers.find(m=>m.label===picker.value);
    $('focus-fit').disabled=!focus;
    $('focus-fit').onclick=()=>{if(focus)globe.center(focus.lat,focus.lon);};
    globe.render({points:points.map(p=>({...p,label:p.name})),results:focus?[focus]:markers,selectedId:selected});
  }
  function refresh() {calc();drawList();fillEditor();plot();}
  function center() {
    if(!points.length){globe.center(24,42);return;}
    let x=0,y=0,z=0;
    for(const p of points){const a=p.lat*Math.PI/180,b=p.lon*Math.PI/180;x+=Math.cos(a)*Math.cos(b);y+=Math.cos(a)*Math.sin(b);z+=Math.sin(a);}
    globe.center(Math.atan2(z,Math.hypot(x,y))*180/Math.PI,Math.atan2(y,x)*180/Math.PI);
  }
  function table(title,headers,rows) {
    const wrap=document.createElement('div'),t=document.createElement('table');
    wrap.className='scroll';const head=t.createTHead().insertRow();headers.forEach(h=>head.append(elem('th',h)));
    const b=t.createTBody();
    for(const row of rows){const tr=b.insertRow();for(const v of row)tr.append(elem('td',v??'—'));}
    wrap.append(t);$('results-body').append(elem('h3',title),wrap);
  }
  function showResults() {
    $('results-body').replaceChildren();const {recorded,summary}=result;
    if(summary?.length)table('Simulated fits', ['Fit','Median north (km)','Middle 95% north (km)','Median to Makka (km)','Median to Petra (km)','Median angle from centroid (°)','North (%)'],
      summary.map(r=>[r.name,fmt(r.medianNorthKm,1),fmt(r.q025NorthKm,1)+' to '+fmt(r.q975NorthKm,1),fmt(r.medianMakkaKm,1),fmt(r.medianPetraKm,1),fmt(r.medianCentroidAngleDeg),fmt(r.northPct,1)]));
    if(recorded?.fits?.length)table('Fits to recorded bearings · '+recorded.count+' sites',['Fit','Latitude','Longitude','North of Makka (km)','To Makka (km)','To Petra (km)'],
      recorded.fits.map(r=>[r.name,fmt(r.lat,3),fmt(r.lon,3),fmt(r.northKm,1),fmt(r.makka,1),fmt(r.petra,1)]));
    if(recorded?.errors?.length)table('Signed bearing errors (degrees)',['Site','Recorded','To Makka','To Petra','Error at Makka','Error at Petra'],
      recorded.errors.map(r=>[r.name,fmt(r.bearing),fmt(r.makkaBearing),fmt(r.petraBearing),fmt(r.makkaError),fmt(r.petraError)]));
    $('result-note').textContent=summary?.length?'Blue markers show the individual trial closest to the median northward displacement for each fit. The workbook includes every trial.':'Recorded fits use the selected sites with a facing bearing.';
    if([...(recorded?.fits||[]),...(result.simulations||[])].some(r=>r.nonUnique||r.boundary))
      $('results-body').append(elem('p','Some planar fits have parallel lines or reach the edge of the projection. A reported position can be one of several equally good fits. The workbook flags these cases.'));
    plot();
  }
  function run(recordedOnly) {
    const o=options();if(!validOptions(o)){say('Check σ (0–180), trials (1–400) and the integer seed.');return;}
    if(points.length<2 || (recordedOnly && points.filter(p=>finite(p.bearing)).length<2)){say(recordedOnly?'Add at least two sites with facing bearings.':'Add at least two sites.');return;}
    if(points.length>80){say('The simulator supports up to 80 sites per run.');return;}
    invalidate();plot();say('');
    try{worker=new Worker('js/centroid-lab-worker.js');}catch(e){say('The browser could not start the calculation: '+e.message);return;}
    const current=worker;$('cancel').hidden=false;$('work-status').textContent='Calculating…';
    current.onmessage=({data})=>{
      if(worker!==current)return;
      if(data.type==='progress'){$('work-status').textContent=`Calculated ${data.completed} of ${data.total} trials.`;return;}
      stop();
      if(data.type==='error'){
        const messages={'undefined-makka-bearing':'Move the site at Makka or its antipode, where the bearing is undefined.',
          'too-few-points':'Place sites at two or more distinct locations.','too-few-recorded-points':'Add facing bearings at two or more distinct locations.',
          'invalid-settings':'Check the geometry, rounding, noise, seed and trial count.','invalid-site':'Check each site’s coordinates.'};
        $('work-status').textContent=messages[data.message]||data.message;return;
      }
      result=data.result;showResults();$('work-status').textContent=recordedOnly?'Recorded-bearing comparison complete.':o.trials+' trials complete.';
    };
    current.onerror=e=>{if(worker===current){stop();$('work-status').textContent='Calculation failed: '+e.message;}};
    current.postMessage({points,options:{...o,trials:recordedOnly?0:o.trials}});
  }
  function saved() {
    try{const data=JSON.parse(localStorage.getItem(storage)||'[]');return Array.isArray(data)?data:[];}
    catch{return [];}
  }
  function savedMenu() {
    $('saved').replaceChildren(option('','Choose a saved scenario'),...saved().map(r=>option(r.id,r.name)));
    $('saved').value=savedId;
  }
  function loadPreset(key) {
    ++loadToken;
    const scenario=Object.hasOwn(scenarios,key)?scenarios[key]:null;preset=scenario?key:'';draw=1;drawMenu();savedId='';savedMenu();resetSettings(scenario?.options);
    $('preset').value=preset;$('save-name').value=scenario?.name||'';
    $('preset-note').textContent=scenario?(scenario.note||scenario.description||'Article scenario. The regional controls use one representative set of 19 coordinates.'):'';
    replacePoints((scenario?.points||[]).map(p=>({name:p.name,lat:p.lat,lon:p.lon,bearing:p.bearing??p.measuredBearing,
      catalogueId:p.catalogueId||(library.has(p.id)?p.id:undefined)})));
  }
  async function loadDraw(number) {
    const region=designRegion(preset), token=++loadToken;
    if(!region || !Number.isInteger(number) || number<1 || number>400)return;
    try{
      const rows=await window.CentroidDesigns.load(region,number);
      if(token!==loadToken)return;
      draw=number;drawMenu();savedId='';savedMenu();
      const title=scenarios[preset].name.replace(/ land draw 1/i,'');
      $('save-name').value=title+' · draw '+number;
      $('preset-note').textContent='Archived site draw '+number+' of 400. Simulations keep these 19 sites fixed and generate fresh bearing errors using the displayed seed.';
      replacePoints(rows);say('Loaded site draw '+number+'.');
    }catch{if(token===loadToken){drawMenu();say('The archived sites could not be loaded. Your current selection is still available.');}}
  }
  function recordRows(data) {
    if(!data?.length)return [['No results']];
    const keys=[...new Set(data.flatMap(Object.keys))].filter(k=>data.some(row=>row[k]!=null && typeof row[k]!=='object'));
    return [keys,...data.map(row=>keys.map(k=>row[k]??''))];
  }
  function exportBook() {
    if(!points.length || !validOptions(options())){say('Add sites and valid settings to export a workbook.');return;}
    const o=options(),t=analysis?.target||{},d=analysis?.diagnostics||{};
    const sheets=[{name:'Scenario',rows:[['Field','Value'],['Name',$('save-name').value],['Preset',preset],['Article site draw',designRegion(preset)?draw:null],...Object.entries(o),['Completed trials',result?.settings?.trials??0],
      ['Theorem model','Expected planar squared perpendicular distance, independent unrounded Gaussian errors about Makka']]},
      {name:'Sites',rows:recordRows(points)},{name:'Theorem',rows:[['Field','Value'],['Applies to selected model',!!analysis?.applicable],
        ['Issues',(analysis?.issues||[]).join(', ')],['V east-east',analysis?.matrix?.[0]?.[0]],['V east-north',analysis?.matrix?.[0]?.[1]],['V north-north',analysis?.matrix?.[1]?.[1]],
        ['Eigenvalue gap',analysis?.gap],['Theorem angle bound (degrees)',angleBound(analysis,o)],['Centroid east km',analysis?.centroid?.[0]],['Centroid north km',analysis?.centroid?.[1]],...Object.entries(d),...Object.entries(t)]}];
    if(result){sheets.push({name:'Summary',rows:recordRows(result.summary)},{name:'Simulation trials',rows:recordRows(result.simulations)},
      {name:'Simulated bearings',rows:recordRows(result.bearings)},{name:'Recorded fits',rows:recordRows(result.recorded?.fits)},{name:'Bearing errors',rows:recordRows(result.recorded?.errors)});}
    window.CentroidLabXlsx.download('qibla-centroid-experiment.xlsx',sheets);say('Spreadsheet ready.');
  }
  $('create').onclick=()=>{const p=editor();if(p)add(p);};
  $('edit').onclick=()=>{const p=editor(),i=points.findIndex(r=>r.id===selected);if(!p||i<0)return;
    const old=points[i];
    if((p.lat!==old.lat||p.lon!==old.lon)&&p.bearing===old.bearing)delete p.bearing;
    points[i]={...p,id:selected};
    if(p.lat===old.lat&&p.lon===old.lon&&p.bearing===old.bearing)points[i].catalogueId=old.catalogueId;
    markCustom();invalidate();refresh();say('Updated '+p.name+'.');};
  $('catalogue').append(option('','Choose a mosque'),...[...library.values()]
    .sort((a,b)=>a.name.localeCompare(b.name))
    .map(r=>option(r.id,[r.name,r.location,r.evidence].filter(Boolean).join(' · '))));
  $('add-mosque').onclick=()=>{const r=library.get($('catalogue').value);if(!r){say('Choose a mosque first.');return;}
    if(points.some(p=>p.catalogueId===r.id)){say('That mosque is already in the selection.');return;}
    add({name:r.name,lat:r.lat,lon:r.lon,catalogueId:r.id,bearing:finite(r.measuredBearing)?r.measuredBearing:undefined});};
  for(const [k,p] of Object.entries(scenarios))$('preset').append(option(k,p.name));
  for(let i=1;i<=400;i++)$('design-draw').append(option(i,i));
  $('design-draw').onchange=()=>loadDraw(Number($('design-draw').value));
  $('preset').onchange=()=>loadPreset($('preset').value);
  $('save').onclick=()=>{const name=$('save-name').value.trim();if(!name || !points.length || !validOptions(options())){say('Saving requires a name, sites and valid settings.');return;}
    const entries=saved(),previous=entries.find(r=>r.id===savedId && r.name===name);
    const next={id:previous?.id||crypto.randomUUID(),name,points,options:options(),preset,draw};
    try{localStorage.setItem(storage,JSON.stringify([...entries.filter(r=>r.id!==next.id),next]));savedId=next.id;savedMenu();say('Saved sites and settings in this browser.');}
    catch{say('Browser storage is unavailable or full. Export the workbook to keep a copy.');}};
  $('saved').onchange=()=>{const s=saved().find(r=>r.id===$('saved').value);if(!s)return;
    if(!validOptions(s.options||{})||!Array.isArray(s.points)||!s.points.every(validPoint)){say('This saved scenario contains invalid data.');return;}
    ++loadToken;savedId=s.id;preset=s.preset||'';draw=s.draw||1;drawMenu();$('preset').value=preset;$('save-name').value=s.name;
    settings.forEach(k=>$(k).value=s.options[k]);$('preset-note').textContent='Loaded from this browser. Run the experiment to reproduce its results.';replacePoints(s.points);say('Loaded '+s.name+'.');};
  for(const k of settings)$(k).oninput=()=>{invalidate();calc();plot();};
  $('run').onclick=()=>run(false);$('observed').onclick=()=>run(true);
  $('cancel').onclick=()=>{stop();$('work-status').textContent='Calculation canceled.';};
  $('center').onclick=center;$('export').onclick=exportBook;
  $('zoom').onchange=()=>globe.setZoom($('zoom').value);
  $('visible-fit').onchange=plot;
  $('add-mode').onclick=()=>{addMode=!addMode;globe.setAddMode(addMode);$('add-mode').setAttribute('aria-pressed',String(addMode));};
  for(const [k,label] of [['site','Site'],['theorem','Theoretical P′'],['recorded','Recorded fit'],['simulated','Simulated fit']]){
    const s=elem('span',label),dot=document.createElement('i');dot.style.background=colors[k];s.prepend(dot);$('legend').append(s);}
  const query=new URLSearchParams(location.search);
  loadPreset(query.get('scenario')||'');
  if(query.has('draw'))loadDraw(Number(query.get('draw')));
})();
