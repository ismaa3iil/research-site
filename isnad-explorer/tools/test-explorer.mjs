import test from'node:test';
import assert from'node:assert/strict';
import fs from'node:fs';
import path from'node:path';
import{fileURLToPath}from'node:url';
import{evaluateCircuit,makeWeights,compilePaths}from'../math.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>JSON.parse(fs.readFileSync(path.join(root,'data',name),'utf8'));
const index=read('model-index.json'),catalogue=read('catalogue.json'),manifest=read('manifest.json');
function approx(a,b,tol=1e-10){assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);}
test('catalogue IDs, public source URLs and record counts',()=>{
 assert.equal(catalogue.length,manifest.counts.records);assert.equal(new Set(catalogue.map(r=>r.id)).size,catalogue.length);
 assert.equal(index.length,32);assert.equal(manifest.counts.topics.ammar,201);
 assert.equal(catalogue.filter(r=>r.topic==='uthman').length,74);
 assert.ok(catalogue.find(r=>r.id==='Q004').text.includes('حتى تلقاني'));
 for(const r of catalogue){assert.ok(Array.isArray(r.urls));for(const u of r.urls)assert.ok(/^https?:\/\//.test(u),`${r.id}: ${u}`);}
 assert.ok(catalogue.find(r=>r.id==='Q004').urls[0].startsWith('https://'));
 assert.ok(read('research-notes.json').text.length>10000);
 assert.equal(manifest.selected.filter(id=>id.startsWith('Q')).length,44);
});
for(const info of index){
 test(`exact browser calculation and graph integrity: ${info.id}`,()=>{
  const m=read(`models/${info.id}.json`),weights=makeWeights(m);
  approx(evaluateCircuit(m.circuit.ops,m.circuit.root,weights),m.baseline);
  approx(evaluateCircuit(m.circuit.ops,m.circuit.root,weights.map(()=>0)),0);
  approx(evaluateCircuit(m.circuit.ops,m.circuit.root,weights.map(()=>1)),1);
  assert.equal(new Set(m.node_data.map(n=>n.id)).size,m.node_data.length);
  const ids=new Set(['CLAIM',...m.node_data.map(n=>n.id)]);
  for(const e of m.edges){assert.ok(ids.has(e.source));assert.ok(ids.has(e.target));}
  for(const p of m.path_data){assert.equal(p.indices.length,p.variables.length);for(let i=0;i<p.indices.length;i++)assert.equal(m.node_data[p.indices[i]].id,p.variables[i]);}
  for(const[key,c]of Object.entries(m.cases||{})){
   const upper=evaluateCircuit(m.circuit.ops,m.circuit.root,makeWeights(m,{filters:[key]}));approx(upper,c.upper);
   const lower=evaluateCircuit(m.circuit.ops,m.circuit.root,makeWeights(m,{filters:[key],includeUnclassified:true}));approx(lower,c.lower);
  }
  if(m.a!==undefined)approx(evaluateCircuit(m.circuit.ops,m.circuit.root,makeWeights(m,{uniform:.5})),m.a);
  if(m.b!==undefined)approx(evaluateCircuit(m.circuit.ops,m.circuit.root,makeWeights(m,{uniform:m.b})),.5,1e-8);
 });
}
test('shared-variable conditioning and duplicate-path absorption',()=>{
 const terms=[[0,1],[0,2]],c=compilePaths(terms),w=[.12,.58,.72];
 approx(evaluateCircuit(c.ops,c.root,w),.12*(1-(1-.58)*(1-.72)));
 const repeated=compilePaths([...terms,...terms,[0,1,3]]);
 approx(evaluateCircuit(repeated.ops,repeated.root,[...w,.95]),evaluateCircuit(c.ops,c.root,w));
 const empty=compilePaths([]);approx(evaluateCircuit(empty.ops,empty.root,w),0);
});
for(const id of ['C17','BURN1','BURN2'])test(`selection recalculation reproduces full model: ${id}`,()=>{
 const m=read(`models/${id}.json`),c=compilePaths(m.path_data.map(p=>p.indices));approx(evaluateCircuit(c.ops,c.root,makeWeights(m)),m.baseline);
 const first=compilePaths([m.path_data[0].indices]);approx(evaluateCircuit(first.ops,first.root,makeWeights(m)),m.path_data[0].indices.reduce((a,i)=>a*m.node_data[i].weight,1));
});
test('SAYF scenarios reproduce source-partition sensitivity and T9 exemption',()=>{
 const six=read('models/SAYF-six.json'),one=read('models/SAYF-one.json');
 approx(six.baseline,.005*(1-(1-.12**3)**2*(1-.12**2)**4));
 approx(one.baseline,.005*.12*(1-(1-.12**2)**2*(1-.12)**4));
 const idx=six.node_data.findIndex(n=>n.id==='S');assert.equal(makeWeights(six,{mode:'Y'})[idx],.005);
});
test('public data does not disclose local filesystem paths',()=>{
 function scan(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory())scan(p);else if(p.endsWith('.json')){const text=fs.readFileSync(p,'utf8');assert.ok(!/[A-Za-z]:\\\\(?:Work|Users)/.test(text),p);}}}scan(path.join(root,'data'));
});
test('19-column comparison and study question routes are present',()=>{
 const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
 assert.ok(app.includes("T('people')"));assert.ok(app.includes("T('books')"));assert.ok(app.includes("T('paths')"));
 for(const id of ['overview','questions','library','network','lab','comparisons','sources','method'])assert.ok(app.includes(id));
 assert.ok(app.includes('chainLengths'));assert.ok(app.includes("sourceView==='lengths'"));
 const lengths=read('sayf-chain-lengths.json');assert.equal(lengths.count,11);assert.equal(lengths.distribution['2'],9);
});
