import assert from 'node:assert/strict';
import {measure, concurrence, regular} from '../dihedrals.mjs';
import {fromSides, frame, raw} from '../families.mjs';

const near = (a,b,tol=1e-9) =>
  assert.ok(Number.isFinite(a) && Math.abs(a-b) < tol*Math.max(1,Math.abs(b)), `${a} != ${b}`);
const sub = (a,b) => a.map((x,i)=>x-b[i]);
const dot = (a,b) => a.reduce((s,x,i)=>s+x*b[i],0);
// Independent wedge measurement: project the two opposite vertices onto
// the plane perpendicular to the shared edge.
function wedge(v,i,j) {
  const [k,l] = [0,1,2,3].filter(n=>n!==i && n!==j);
  const e=sub(v[j],v[i]), project=p=>{
    const d=sub(p,v[i]), q=dot(d,e)/dot(e,e);
    return d.map((x,n)=>x-q*e[n]);
  };
  const a=project(v[k]), b=project(v[l]);
  return Math.acos(Math.max(-1,Math.min(1,dot(a,b)/Math.sqrt(dot(a,a)*dot(b,b)))));
}
const check = v => {
  const m=measure(v);
  assert.ok(m);
  assert.deepEqual(m.edges.map(e=>e.name),['AB','AC','AD','BC','BD','CD']);
  let sum=0;
  for (const edge of m.edges) {
    const i='ABCD'.indexOf(edge.name[0]), j='ABCD'.indexOf(edge.name[1]);
    near(edge.angle,wedge(v,i,j));
    near(edge.length,Math.sqrt(dot(sub(v[i],v[j]),sub(v[i],v[j]))));
    sum+=edge.angle;
  }
  near(m.sum,sum);
  return m;
};
const tetra=[[0,0,0],[1,0,0],[.5,Math.sqrt(3)/2,0],
  [.5,Math.sqrt(3)/6,Math.sqrt(2/3)]];
const r=check(tetra);
r.edges.forEach(e=>near(e.angle,Math.acos(1/3)));
near(r.sum,regular);
assert.equal(measure([[0,0,0],[1,0,0],[0,1,0],[1,1,0]]),null);
assert.equal(measure(Array.from({length:4},()=>[0,0,0])),null);

// Symmetric opposite edges AB=t and CD=1, with all cross edges b.
const t=.63, b=.88, h=Math.sqrt(b*b-(1+t*t)/4);
const v=[[-t/2,0,h],[t/2,0,h],[0,-.5,0],[0,.5,0]];
const m=check(v), angles=Object.fromEntries(m.edges.map(e=>[e.name,e.angle]));
near(angles.AB,2*Math.atan2(1,2*h));
near(angles.CD,2*Math.atan2(t,2*h));
const crossAngle=Math.acos(t/Math.sqrt((4*b*b-t*t)*(4*b*b-1)));
for(const name of ['AC','AD','BC','BD']) near(angles[name],crossAngle);
// A rigid rotation, translation and change of units preserve angles.
for(const s of [1e-4,2.7,1e4]) {
  const moved=v.map(([x,y,z])=>[3-s*z,-8+s*x,2-s*y]);
  const n=check(moved);
  near(n.sum,m.sum);
  n.edges.forEach((e,i)=>{near(e.angle,m.edges[i].angle);near(e.length,s*m.edges[i].length);});
}

// Four classical face-center concurrence examples on the 13–20–21 base.
const base=fromSides(13,20,21), f=frame(base);
for(const [family,k,key,same] of [
  ['power',0,'i',false],['power',1,'p',false],
  ['power',2,'o',true],['eisenstein',1,'e',false]
]) {
  const row=raw(f,family,k,1);
  assert.ok(row && row.h2>0, family+' '+k);
  const p=f.world([row.x,row.y,Math.sqrt(row.h2)]), vertices=[...base,p];
  const result=concurrence(vertices,measure(vertices),family,k);
  assert.ok(result, family+' '+k);
  assert.equal(result.key,key);
  result.errors.forEach(error=>near(error,0));
  if(same) near(result.gap,0); else assert.ok(result.gap>1e-4);
}
console.log('Dihedral measurements, covariance and four classical concurrence examples passed.');
