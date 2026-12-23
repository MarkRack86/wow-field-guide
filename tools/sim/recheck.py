from local60 import *
from plans_enh import P
from weights import PLAN, wt
S={'new':PLAN,'app old':runs('Shaman',P['App now']),'popular':runs('Shaman',P['Nicktew-ish'])}
for L in (33,34,36,38,40,42,44,46,48,50,55,60):
    sc=multi(L,[frozenset(collections.Counter(v[:L-9]).items()) for v in S.values()],scale=3)
    print('L%d new %.1f'%(L,sc[0]),' '.join('%s %+.1f%%'%(k,100*(x/sc[0]-1)) for k,x in list(zip(S,sc))[1:]),flush=True)
for L in (30,40,50,60):
    b,w,per=wt(L); print('weights L%d %.0f'%(L,b),'per Str %.3f'%per['str'],w,flush=True)
climb(60,collections.Counter(PLAN),'60 with Windfury Totem',rounds=2)
