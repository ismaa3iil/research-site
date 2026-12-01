"""Regenerate exact model circuits from the bundled public, portable inputs.

Run from any directory: python tools/rebuild_models.py
No third-party Python packages are required. This verifies the stored baseline;
it does not re-verify narrator classifications or source passages.
"""
from pathlib import Path
import json,math
from model_engine import Circuit
root=Path(__file__).resolve().parent.parent
inputs=json.loads((root/'data'/'model-inputs.json').read_text(encoding='utf-8'))
for item in inputs:
    target=root/'data'/'models'/(item['id']+'.json')
    model=json.loads(target.read_text(encoding='utf-8'))
    variables=[n['id'] for n in model['node_data']]
    index={v:i for i,v in enumerate(variables)}
    compiler=Circuit([p['variables'] for p in item['paths']])
    result=compiler.evaluate({v:item['nodes'][v]['weight'] for v in variables})
    assert math.isclose(result,item['expected'],abs_tol=1e-12)
    ops=[]
    for op in compiler.ops:
        if op[0]=='constant':ops.append([0,op[1]])
        elif op[0]=='monomial':ops.append([1,[index[v] for v in op[1]]])
        elif op[0]=='factor':ops.append([2,[index[v] for v in op[1]],op[2]])
        elif op[0]=='parallel':ops.append([3,list(op[1])])
        else:ops.append([4,index[op[1]],op[2],op[3]])
    model['circuit']={'ops':ops,'root':compiler.root}
    target.write_text(json.dumps(model,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    print(item['id'],format(result,'.14g'))
