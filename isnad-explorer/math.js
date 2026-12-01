/** Exact weighted model counting. A shared variable is conditioned on once. */
export function evaluateCircuit(ops,root,weights){
  const values=new Float64Array(ops.length);
  for(let i=0;i<ops.length;i++){
    const o=ops[i];let v=0,p=1;
    if(o[0]===0)v=o[1];
    else if(o[0]===1){for(const x of o[1])p*=weights[x];v=p;}
    else if(o[0]===2){for(const x of o[1])p*=weights[x];v=p*values[o[2]];}
    else if(o[0]===3){for(const child of o[1])p*=1-values[child];v=1-p;}
    else{p=weights[o[1]];v=(1-p)*values[o[2]]+p*values[o[3]];}
    values[i]=v;
  }
  return Math.max(0,Math.min(1,values[root]));
}
function subset(a,b){let i=0,j=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;}else if(a[i]>b[j])j++;else return false;}return i===a.length;}
export function canonical(terms){
  const unique=[...new Map(terms.map(t=>{const a=[...new Set(t)].sort((a,b)=>a-b);return[a.join(','),a];})).values()].sort((a,b)=>a.length-b.length||a.join(',').localeCompare(b.join(',')));
  const keep=[];for(const t of unique)if(!keep.some(k=>subset(k,t)))keep.push(t);return keep;
}
export function compilePaths(terms){
  const ops=[[0,0],[0,1]],memo=new Map();
  function visit(input){
    const ts=canonical(input);if(!ts.length)return 0;if(!ts[0].length)return 1;
    const key=ts.map(t=>t.join(',')).join(';');if(memo.has(key))return memo.get(key);
    let op;
    if(ts.length===1)op=[1,ts[0]];
    else{
      const counts=new Map();for(const t of ts)for(const v of t)counts.set(v,(counts.get(v)||0)+1);
      const common=[...counts].filter(([,n])=>n===ts.length).map(([v])=>v);
      if(common.length){const commonSet=new Set(common);op=[2,common,visit(ts.map(t=>t.filter(v=>!commonSet.has(v))))];}
      else{
        let groups=[];
        for(const t of ts){let vars=new Set(t),clauses=[t],rest=[];for(const g of groups){if([...g.vars].some(v=>vars.has(v))){for(const v of g.vars)vars.add(v);clauses.push(...g.clauses);}else rest.push(g);}groups=[...rest,{vars,clauses}];}
        if(groups.length>1)op=[3,groups.map(g=>visit(g.clauses))];
        else{const variable=[...counts].sort((a,b)=>b[1]-a[1]||b[0]-a[0])[0][0];op=[4,variable,visit(ts.filter(t=>!t.includes(variable))),visit(ts.map(t=>t.filter(v=>v!==variable)))];}
      }
    }
    const id=ops.length;ops.push(op);memo.set(key,id);return id;
  }
  return{ops,root:visit(terms)};
}
export function makeWeights(model,options={}){
  const {mode='X',uniform=null,overrides={},unknown=null,unreviewed=null,filters=[],includeUnclassified=false}=options;
  const weights=model.node_data.map(n=>{
    let w=n.weight;
    if(uniform!==null&&!n.book)w=uniform;
    if(unknown!==null&&n.assumed)w=unknown;
    if(unreviewed!==null&&n.unreviewed)w=unreviewed;
    if(Object.hasOwn(overrides,n.id))w=overrides[n.id];
    if(mode==='Y'&&uniform===null&&n.tier!=='T9_KADHDHAB'&&!(n.id==='S'&&n.weight===.005))w=.5+w/2;
    return Math.max(0,Math.min(1,w));
  });
  const map=new Map(model.node_data.map((n,i)=>[n.id,i]));
  for(const key of filters){const c=model.cases?.[key];if(!c)continue;const targets=new Set([...(c.targets||[]),...(includeUnclassified?(c.unclassified||[]):[])]);for(const v of targets){const i=map.get(v);if(i!==undefined)weights[i]=key==='half_madar'?weights[i]*.5:0;}}
  return weights;
}
