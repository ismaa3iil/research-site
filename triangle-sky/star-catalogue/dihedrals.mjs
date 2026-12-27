// Interior dihedrals and independent reconstruction of the four face marks.
import {V} from './math.mjs';
import {eisensteinParameters} from './families.mjs';
const {add,sub,mul,dot,norm,cross}=V, ids=[0,1,2,3];
export const regular=6*Math.acos(1/3);
const unit=v=>mul(v,1/norm(v));
const average=(p,w)=>mul(p.reduce((s,x,i)=>add(s,mul(x,w[i])),[0,0,0]),1/w.reduce((a,b)=>a+b,0));
const other=i=>ids.filter(j=>j!==i);
export function measure(vertices){
 const scale=Math.max(...vertices.flatMap((a,i)=>vertices.slice(i+1).map(b=>norm(sub(a,b)))));
 if(!(scale>0 && Number.isFinite(scale)))return null;
 const v=vertices.map(p=>mul(sub(p,vertices[0]),1/scale));
 const det=dot(v[3],cross(v[1],v[2]));
 if(!Number.isFinite(det)||Math.abs(det)<1e-11)return null;
 const normals=ids.map(i=>{
  const [a,b,c]=other(i).map(j=>v[j]);
  const n=unit(cross(sub(b,a),sub(c,a)));
  return dot(n,sub(v[i],a))>0?mul(n,-1):n;
 });
 const edges=[];
 for(let i=0;i<3;i++)for(let j=i+1;j<4;j++){
  const [a,b]=ids.filter(n=>n!==i&&n!==j).map(n=>normals[n]);
  const angle=Math.atan2(norm(cross(a,b)),-dot(a,b));
  edges.push({name:'ABCD'[i]+'ABCD'[j],length:norm(sub(vertices[i],vertices[j])),angle});
 }
 return {edges,sum:edges.reduce((s,x)=>s+x.angle,0),normals,scale,v};
}
// Least-squares meeting point of four lines using orthogonal projectors.
function meet(lines){
 const rows=Array.from({length:3},()=>[0,0,0,0]);
 for(const [p,d] of lines){
  if(norm(d)<1e-12)return null;
  const u=unit(d);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const c=Number(i===j)-u[i]*u[j];rows[i][j]+=c;rows[i][3]+=c*p[j];
  }
 }
 for(let i=0;i<3;i++){
  let m=i; for(let j=i+1;j<3;j++)if(Math.abs(rows[j][i])>Math.abs(rows[m][i]))m=j;
  [rows[i],rows[m]]=[rows[m],rows[i]];
  const pivot=rows[i][i];if(Math.abs(pivot)<1e-12)return null;
  rows[i]=rows[i].map(x=>x/pivot);
  for(let j=0;j<3;j++)if(j!==i){const h=rows[j][i];rows[j]=rows[j].map((x,l)=>x-h*rows[i][l]);}
 }
 const p=rows.map(r=>r[3]);
 return {p,error:Math.max(...lines.map(([x,d])=>norm(cross(sub(p,x),unit(d)))))};
}
function faceMarks(face,key){
 const [A,B,C]=face;
 const s=[norm(sub(B,C)),norm(sub(C,A)),norm(sub(A,B))];
 const semi=s.reduce((a,b)=>a+b)/2;
 if(key==='p')return [average(face,s.map(x=>1/(semi-x))),average(face,s)];
 if(key==='e'){
  const q=eisensteinParameters(s,1);if(!q)return null;
  const z=average(face,q.u.map(u=>1/u));return [z,z];
 }
 // Solve two dot product equations in the face plane.
 const b=sub(B,A),c=sub(C,A),bb=dot(b,b),bc=dot(b,c),cc=dot(c,c),det=dot(cross(b,c),cross(b,c));
 if(det<1e-20)return null;
 const point=(u,w)=>add(A,add(mul(b,(u*cc-w*bc)/det),mul(c,(w*bb-u*bc)/det)));
 if(key==='o'){const h=point(bc,bc);return [h,h];}
 if(key==='i'){
  const [x,y,z]=s.map(u=>s[0]*s[1]*s[2]/(u*u));
  return [average(face,s.map(u=>u*u)),point((bb+x*x-y*y)/2,(cc+x*x-z*z)/2)];
 }
 return null;
}
export function concurrence(points,data,family,k){
 const key=k===0?'i':family==='power'&&k===1?'p':family==='power'&&k===2?'o':family==='eisenstein'&&k===1?'e':null;
 if(!key||!data||!['power','eisenstein'].includes(family))return null;
 const {v,normals,scale}=data,world=p=>add(points[0],mul(p,scale));
 const faces=ids.map(i=>faceMarks(other(i).map(j=>v[j]),key));
 if(faces.some(f=>!f||!f.flat().every(Number.isFinite)))return null;
 const Q=meet(faces.map(([z],i)=>[v[i],sub(z,v[i])]));
 const P=meet(faces.map(([,z],i)=>[z,normals[i]]));
 if(!Q||!P||![Q.error,P.error].every(Number.isFinite))return null;
 return {key,cevians:faces.map(f=>world(f[0])),feet:faces.map(f=>world(f[1])),
  q:world(Q.p),p:world(P.p),errors:[Q.error,P.error],gap:scale*norm(sub(Q.p,P.p)),
  labels:{i:'Symmedian points and radical centers',p:'Gergonne points and incenters',o:'Facial orthocenters',e:'First Fermat points'}[key]};
}
