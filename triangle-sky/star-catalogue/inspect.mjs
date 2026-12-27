import {measure,regular,concurrence} from './dihedrals.mjs';
const get=id=>document.getElementById(id);
const fmt=x=>Number(x.toPrecision(7)).toString(),fixed=x=>x.toFixed(6);
let last=null;
export function inspection(base,s,r){
 if(!r?.point||s?.shape==='center')return null;
 if(last?.base===base && last?.s===s && last.r===r)return last;
 const points=[...base,r.point],data=measure(points);
 last={s,base,r,points,data,marks:concurrence(points,data,s?.family,s?.k)};
 return last;
}
export function displayAngles(block,info){
 const card=get('angle-card'),summary=get('angle-sum'),loc=get('face-info');
 card.hidden=!info;loc.textContent='';
 if(!info)return;
 const {data,marks,s}=info;
 if(!data){summary.textContent='The apex is coplanar or too close to the base for a stable angle calculation.';return;}
 const delta=data.sum-regular;
 summary.textContent='Σ = '+fixed(data.sum)+' rad   ·   '+fixed(data.sum/Math.PI)+'π   ·   Σ − Σreg = '+(delta>5e-7?'+':'')+fixed(Math.abs(delta)<5e-7?0:delta);
 if(marks){
  const [e1,e2]=marks.errors;
  loc.textContent=marks.labels+'   ·   PQ '+(marks.gap/data.scale<1e-12?'≈ 0':'= '+fmt(marks.gap))+'   ·   relative errors Q '+e1.toExponential(1)+', P '+e2.toExponential(1);
  if(Math.max(e1,e2)>1e-6)loc.textContent+=' · Poorly conditioned or inconsistent face marks. Construction hidden.';
 }else if(s.shape==='probe'&&['power','eisenstein'].includes(s.family)){
  loc.textContent='Select a classical example above for face-center constructions. Singular cases are omitted.';
 }
 const table=document.createElement('table');table.className='angles';
 table.innerHTML='<caption>Interior dihedrals at apex D and base ABC</caption><thead><tr><th>Edge</th><th>Length</th><th>Radians</th><th>Degrees</th></tr></thead>';
 const body=table.createTBody();
 for(const d of data.edges){
  const row=body.insertRow();for(const x of [d.name,fmt(d.length),fixed(d.angle),(d.angle*180/Math.PI).toFixed(4)+'°'])row.insertCell().textContent=x;
 }
 block.append(table);
 const p=document.createElement('p');p.className='small';
 p.textContent='The regular sum is 6 arccos(1/3) ≈ '+fixed(regular)+' radians. '+(marks?'Each face is reconstructed separately. Q fits the four cevians and P the four face normals. Each error is the largest distance to a fitted line divided by the longest edge.':'');
 block.append(p);
}
export function construction(info,svg,line,project,make){
 const m=info?.marks;
 if(!m||Math.max(...m.errors)>1e-6)return;
 const same=m.gap/info.data.scale<1e-10 && get('cevians').checked && get('normals').checked;
 const g=make('g',{'pointer-events':'none'});
 for(const [key,pts,target,col,caption] of [['cevians',m.cevians,m.q,'#00675e','Q'],['normals',m.feet,m.p,'#a94315','P']]){
  if(!get(key).checked)continue;
  pts.forEach((pt,i)=>{
   const style={stroke:col,'stroke-width':2.3,'stroke-dasharray':key==='normals'?'6 4':''};
   if(key==='cevians')line(g,info.points[i],pt,style);
   line(g,pt,target,style);
   const [cx,cy]=project(pt);g.append(make('circle',{cx,cy,r:3.3,fill:col,stroke:'white','stroke-width':.8}));
  });
  if(same&&key==='cevians')continue;
  const [cx,cy]=project(target),d=key==='cevians'?-1:1;
  g.append(make('line',{x1:cx,y1:cy,x2:cx+47*d,y2:cy+23*d,stroke:col,'stroke-width':1.3,'stroke-dasharray':'2 3'}));
  g.append(make('circle',{cx,cy,r:5,fill:col,stroke:'white','stroke-width':1.6}));
  g.append(make('text',{x:cx+52*d,y:cy+23*d+5,'font-size':17,'text-anchor':d>0?'start':'end',fill:col,'paint-order':'stroke',stroke:'white','stroke-width':3},same?'P = Q':caption));
 }
 svg.append(g);
}
export function linkExamples(layers,redraw,focus){
 const examples={e:['eisenstein',1],p:['power',1],o:['power',2],i:['power',0]};
 function open(name,initial=false){
  const [f,k]=examples[name];
  for(const a of ['power','eisenstein']){get(a).checked=a===f;get(a+'-sheet').checked=false;}
  get(f+'-k').value=k;
  for(const id of ['symmetric','prekite','landmarks','centers-on','constructive','optimization'])get(id).checked=false;
  get('search').value='';get('strand-position').value=500;get('plane-grid').checked=false;
  get('cevians').checked=get('normals').checked=true;
  layers.demo=f+'-'+k;layers.outputs();
  if(!initial)layers.update(layers.triangle);
 }
 document.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>open(b.dataset.example));
 for(const id of ['cevians','normals'])get(id).addEventListener('change',redraw);
 get('focus-meeting').onclick=focus;
 get('all-stars').onclick=()=>{
  get('constructive').checked=get('optimization').checked=get('landmarks').checked=true;
  get('strand-select').value='';get('search').value='';get('plane-grid').checked=true;layers.demo=null;layers.emit();layers.onReady();
 };
 get('move-apex').oninput=e=>{get('strand-position').value=e.target.value;layers.emit()};
 const q=new URLSearchParams(location.search).get('example');
 if(Object.hasOwn(examples,q))open(q,true);
}
