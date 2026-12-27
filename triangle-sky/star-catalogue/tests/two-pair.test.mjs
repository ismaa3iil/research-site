import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {measure,regular} from '../dihedrals.mjs';
// Use the exact functions shipped inside the standalone page, without its UI.
const page=readFileSync(new URL('../../superfamilies/index.html',import.meta.url),'utf8');
const src=page.split('<script>')[1].split('</script>')[0];
const {K,sum,root,curvature,zeroChi,geometry}=Function(src.split('function draw()')[0]+
 src.slice(src.indexOf('function curvature('),src.indexOf('function drawCurvature('))+
 ';return {K,sum,root,curvature,zeroChi,geometry}')();
assert.ok([...page.matchAll(/data-k="([\d.]+)"/g)].some(m=>Number(m[1])===K));
const near=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);
for(const [k,f] of [[0,'P'],[1,'P'],[2,'P'],[1,'E'],[11,'E']]){
 const t=.6, [v,q,p,feet,marks]=geometry(t,k,f);
 near(measure(v).sum,sum(t,k,f));
 if(k===2||k===1&&f==='E')feet.forEach((a,i)=>a.forEach((x,j)=>near(x,marks[i][j])));
 if(k===2)near(q[2],p[2]);
}
for(const [k,expected] of [[10,.00181516061273],[K,0],[11,-.00268461475864]]){
 const r=root(.04,.4,k);near(sum(r,k,'E')-regular,expected,1e-11);
}
const lambda=10.763529615700818;
near(sum(root(.6,.9999,lambda),lambda,'E'),sum(0,lambda,'E'),1e-12);
for(let i=0;i<=60;i++){
 const k=10+i/10,a=root(.04,.4,k),b=root(.6,.9999,k);
 const x=zeroChi(.04,a,k),y=zeroChi(b,.125**(1/k),k),z=zeroChi((1/3)**(1/k),1,k);
 assert.ok(x<a && a<b && b<y && y<z && z<1);
 for(const t of [x,y,z])near(curvature(t,k),0,1e-11);
 for(const t of [a,b])assert.ok(curvature(t,k)>0 && curvature(t,k,true)>0);
 for(let j=1;j<=25;j++)assert.ok(curvature(j/25,k,true)>0);
 near(curvature(1,k),2*Math.SQRT2/3);
 if(k===10){near(y**k,.02882049754);near(z**k,.47576948339);near(curvature(.25**(.1),k),-.2784392829)}
}
console.log('Passed classical geometry, both thresholds, stationary points, three curvature roots and larger-pair signs across 61 exponents.');
