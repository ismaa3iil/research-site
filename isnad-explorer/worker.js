import{evaluateCircuit,compilePaths}from'./math.js';
let model=null,cache=new Map();
self.onmessage=({data:m})=>{
 try{
  if(m.type==='init'){model=m.model;cache.clear();self.postMessage({type:'ready',model:model.id});return;}
  if(!model||m.model!==model.id)return;
  let circuit=model.circuit,paths=model.path_data.length;
  if(m.selected!==null&&m.selected!==undefined){const ids=new Set(m.selected);const subset=model.path_data.filter(p=>ids.has(p.record_id));paths=subset.length;const key=subset.map(p=>p.id).sort().join('|');if(!cache.has(key)){if(cache.size>=16)cache.delete(cache.keys().next().value);cache.set(key,compilePaths(subset.map(p=>p.indices)));}circuit=cache.get(key);}
  self.postMessage({type:'result',seq:m.seq,model:model.id,probability:evaluateCircuit(circuit.ops,circuit.root,m.weights),paths,states:circuit.ops.length});
 }catch(error){self.postMessage({type:'error',seq:m.seq,message:String(error.message)});}
};
