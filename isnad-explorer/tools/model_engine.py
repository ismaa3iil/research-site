from collections import Counter
from functools import lru_cache
import math

def canonical(terms):
    ts=sorted(set(frozenset(t) for t in terms),key=lambda t:(len(t),tuple(sorted(t))))
    kept=[]
    for t in ts:
        if not any(k<=t for k in kept):kept.append(t)
    return tuple(tuple(sorted(t)) for t in kept)

class Circuit:
 """Compile the exact DNF once, then evaluate arbitrary node weights.

 Each split conditions on ONE shared variable. Product/parallel operations
 apply only after removing common variables or proving disjoint supports.
 """
 def __init__(self,terms):
  self.ops=[('constant',0),('constant',1)]
  @lru_cache(None)
  def visit(ts):
   if not ts:return 0
   if () in ts:return 1
   if len(ts)==1:op=('monomial',ts[0])
   else:
    counts=Counter(x for t in ts for x in t)
    common=tuple(sorted(v for v,c in counts.items() if c==len(ts)))
    if common:op=('factor',common,visit(canonical(set(t)-set(common) for t in ts)))
    else:
     components=[]
     for term in ts:
      variables=set(term);group=[term];remaining=[]
      for vs,clauses in components:
       if variables & vs:variables|=vs;group.extend(clauses)
       else:remaining.append((vs,clauses))
      components=remaining+[(variables,group)]
     if len(components)>1:op=('parallel',tuple(visit(canonical(group)) for _,group in components))
     else:
      v=max(counts,key=lambda x:(counts[x],x))
      lo=visit(canonical(t for t in ts if v not in t))
      hi=visit(canonical(set(t)-{v} for t in ts))
      op=('split',v,lo,hi)
   idx=len(self.ops);self.ops.append(op);return idx
  self.root=visit(canonical(terms));self.states=visit.cache_info().currsize
  visit.cache_clear()
 def evaluate(self,w):
  vals=[]
  for op in self.ops:
   kind=op[0]
   if kind=='constant':v=op[1]
   elif kind=='monomial':v=math.prod(w[x] for x in op[1])
   elif kind=='factor':v=math.prod(w[x] for x in op[1])*vals[op[2]]
   elif kind=='parallel':v=1-math.prod(1-vals[c] for c in op[1])
   else:
    _,x,lo,hi=op;v=(1-w[x])*vals[lo]+w[x]*vals[hi]
   vals.append(v)
  return vals[self.root]
