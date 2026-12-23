"""Beam search over talent orders: every level, keep the best sets reachable by one more point."""
from enh import *
import sys, pickle, time
DUR=((12,.4,1500),(25,.3,1000),(120,.3,400))
def multi(L,sets,kw={},imb='WindfuryWeapon',scale=1):
    fs={}
    for has in (0,1):
        k2=dict(kw); k2['mw']=bool(has)
        p,pp=rot(L,**k2); fs[has]=shaman('b_%d_%s_%d.json'%(L,imb[:4],has),L,p,pp,imb)
    J=[]
    for k,t in enumerate(sets):
        f=fs[1 if dict(t).get('Maelstrom Weapon') else 0]
        for d,w,n in DUR: J.append(dict(name='%d|%d'%(k,d),file=f,talents=tstr('Shaman',dict(t)),stats=gear(L),weapon=weap(L),dur=d,iters=int(n*scale),hits=True))
    R={r['name']:r for r in run(L,J)}
    return [sum(w*R['%d|%d'%(k,d)]['dps'] for d,w,n in DUR) for k in range(len(sets))]
SKIP={"Earth's Grasp",'Guardian Totems','Toughness','Improved Healing Wave','Healing Focus','Restorative Totems','Healing Way','Purification','Ancestral Healing','Water Shield','Mana Tide Totem','Tidal Mastery',"Nature's Swiftness",'Improved Fire Nova',"Elemental Focus"}
def ok(names):
    """could this multiset be spent in some legal order? (row totals and prerequisites)"""
    t=TD['Shaman']['t']; d=dict(names)
    for k in range(3):
        rows=collections.Counter()
        for x in t:
            if x[0]==k and d.get(x[3]): rows[x[1]]+=d[x[3]]
        for r in rows:
            if sum(v for q,v in rows.items() if q<r)<(r-1)*5: return False
    for x in t:
        if d.get(x[3]) and x[5]>=0 and d.get(t[x[5]][3],0)<x[6]: return False
    return True
if __name__=='__main__':
    start=collections.Counter(BR); W=10
    beam=[(0.0,frozenset(start.items()),[])]; log=[]
    for L in range(31,61):
        cand={}
        for tot,s,path in beam:
            d=dict(s)
            for x in TD['Shaman']['t']:
                n=x[3]
                if n in SKIP or d.get(n,0)>=x[4]: continue
                e=dict(d); e[n]=e.get(n,0)+1; fe=frozenset(e.items())
                if ok(e) and (fe not in cand or cand[fe][0]<tot): cand[fe]=(tot,path+[n])
        keys=list(cand); t0=time.time(); sc=multi(L,keys); b=max(sc)
        beam=sorted(((cand[k][0]+v/b,k,cand[k][1]) for k,v in zip(keys,sc)),key=lambda x:-x[0])[:W]
        # always keep the strongest set at this level too
        i=sc.index(b)
        if keys[i] not in [x[1] for x in beam]: beam.append((cand[keys[i]][0]+1,keys[i],cand[keys[i]][1]))
        print('L%d %d sets %.0fs best %.1f | leader: %s'%(L,len(keys),time.time()-t0,b,' > '.join(beam[0][2][-6:])),flush=True)
    pickle.dump(beam,open('beam.pkl','wb'))
    for tot,s,path in beam[:5]: print(round(tot,3),path)
