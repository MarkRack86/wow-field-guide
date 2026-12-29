"""What each talent adds when it's taken: the plan with it against the plan without it, and nothing in its place. The numbers on
the talent walk-through (roads.html, tools/roads/content.py) come from here. Talents up to 30 in the Enhancement plan are measured
at 30, and the first 31 points of a second spec at 40, when it opens.

  python3 worth.py [enh|aff|demo|resto]
"""
import collections, sys
import solo, wsolo, dungeon
from dungeon import pc
from wl import TD
from heal import model
def plan(cls,key): return [TD[cls]['t'][x][3] for x in TD[cls][key]]
def upto(seq,L): return dict(collections.Counter(seq[:L-9]))
def less(t,n,r):
    t=dict(t); t[n]-=r; return {k:v for k,v in t.items() if v>0}
def levels(seq,first):
    """{level to measure at: [(talent, points)]}, a talent taken in two goes counted each time"""
    out=collections.defaultdict(list); i=0
    while i<len(seq):
        j=i
        while j+1<len(seq) and seq[j+1]==seq[i]: j+=1
        out[max(first,10+j)].append((seq[i],j-i+1)); i=j+1
    for n in {n for n,_ in out[first]}: r=sum(k for m,k in out[first] if m==n); out[first]=[x for x in out[first] if x[0]!=n]+[(n,r)]
    return sorted(out.items())
what=sys.argv[1] if len(sys.argv)>1 else 'enh aff demo resto'
if 'enh' in what:
    seq=plan('Shaman','lv')
    for L,b in levels(seq,30):
        t=upto(seq,L); R=solo.quest(L,dict({'plan':t},**{n:less(t,n,r) for n,r in b}),24000); p=R['plan']; net=lambda q:q['spent']-q['gain']
        for n,r in b: q=R[n]; print('enh L%d %-26s %d: damage %+.1f%%, health lost %+.1f%%, mana a kill %+.0f%%, health %+.1f%%'%(L,n,r,pc(p['dps'],q['dps']),pc(p['lost']/p['hp'],q['lost']/q['hp']),pc(net(p),net(q)),pc(p['hp'],q['hp'])),flush=True)
        if L==39:
            f={k:solo.shaman('worth_%d.json'%bool(k),L,*solo.rot(L,mw=bool(k))) for k in (0,1)}; J=[dict(name='%d|%d'%(k,d),file=f[k],talents=solo.tstr('Shaman',t if k else less(t,'Maelstrom Weapon',5)),stats=solo.gear(L),weapon=solo.weap(L),dur=d,iters=n,hits=True) for k in (0,1) for d,n in ((25,8000),(120,2500))]
            Q={r['name']:r['dps'] for r in solo.run(L,J)}; print('    Maelstrom Weapon on an elite (25 seconds) %+.1f%%, on a boss (two minutes) %+.1f%%'%(pc(Q['1|25'],Q['0|25']),pc(Q['1|120'],Q['0|120'])),flush=True)
if 'aff' in what:
    seq=plan('Warlock','lv')
    for L,b in levels(seq,10):
        L=max(L,11); t=upto(seq,L); fl=wsolo.filler(L); R=wsolo.quest(L,dict({'plan':(t,fl)},**{n:(less(t,n,r),'wand' if n=='Wrack' else fl) for n,r in b}),'Voidwalker',9000); p=R['plan']
        for n,r in b: q=R[n]; print('aff L%d %-26s %d: damage %+.1f%%, health %+.1f%%, mana %+.1f%%'%(L,n,r,pc(p['dps'],q['dps']),pc(p['hp'],q['hp']),pc(p['mana'],q['mana'])),flush=True)
if 'demo' in what:
    seq=plan('Warlock','hv')
    for L,b in levels(seq,40)+[(60,[(n,sum(x==n for x in seq)) for n in dict.fromkeys(seq)])]:
        t=upto(seq,L); R=dungeon.dps(L,dict({'plan':t},**{n:less(t,n,r) for n,r in b}),12000,4000); p=R['plan']
        for n,r in b: q=R[n]; print('demo L%d %-26s %d: 25 seconds %+.1f%%, two minutes %+.1f%%, average %+.1f%%'%(L,n,r,pc(p[0],q[0]),pc(p[1],q[1]),(pc(p[0],q[0])+pc(p[1],q[1]))/2),flush=True)
if 'resto' in what:
    seq=plan('Shaman','hv')
    for L,b in levels(seq,40):
        t=upto(seq,L); p=model(L,t,detail=True)
        for n,r in b: q=model(L,less(t,n,r),detail=True); print('resto L%d %-26s %d: one mana bar %+.1f%%, healing a second %+.1f%%'%(L,n,r,pc(p[0],q[0]),pc(p[1],q[1])),flush=True)
