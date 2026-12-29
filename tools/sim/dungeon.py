"""Demonology, Dexxis's second spec, for dungeons only: somebody else holds the enemies, one at a time or in packs.

  python3 dungeon.py          the plan (Decimation) against the one before 29 Dec 2026 (all four points on health), and against Affliction
  python3 dungeon.py last     other ways to spend the points from 41 to 60
  python3 dungeon.py packs    Rain of Fire against burning them down one at a time, on two to five enemies

Soul Fire only pays while Decimation is up: 2/2 cuts its cooldown to six seconds and its cast by 40%, and it needs no Soul Shard.
The simulator's own strongest raid build has the same talents, with Master Summoner in place of the two points of Demonic Embrace.
"""
import json, collections, sys
from wl import *
import wsolo
FIRST='Unholy Power 5, Improved Imp 3, Fel Vitality 2, Demonic Sacrifice 1, Fel Vitality 1, Demonic Energies 2, Demonic Embrace 1, Demonic Brand 3, %s 2, Demonic Knowledge 3, Soul Link 1, Demonic Embrace 1, Master Demonologist 5, Demonic Pact 1, '
LAST='Suppression 2, Bane 5, Aftermath 5, Ruin 5, Agonizing Flames 3'
OLD,NEW=(runs('Warlock',FIRST%x+LAST) for x in ('Demonic Embrace','Decimation'))
for s in (OLD,NEW): assert legal('Warlock',s) is None and len(s)==51
assert NEW==[TD['Warlock']['t'][x][3] for x in TD['Warlock']['hv']], 'the page has another plan'
def upto_(seq,L): return dict(collections.Counter(seq[:L-9]))
def pc(a,b): return 100*(a/b-1)
def edit(path,fn,tag):
    d=json.load(open(path)); fn(d['player']['rotation']['priorityList']); out=path.replace('.json','_%s.json'%tag); json.dump(d,open(out,'w')); return out
def rotation(L,t,**kw):
    """Demonic Brand, Corruption, Bane of Agony, Immolate, Searing Pain; Soul Fire while Decimation is up and there's time for it to land."""
    f=W(L,t,**dict(dict(filler='sp',imm=True,summon='Imp'),**kw)); s=rk(L)['SoulFire']
    if not (s and t.get('Decimation')): return f
    up=AND({'auraIsActive':{'auraId':{'spellId':440873}}},left('OpGe',2.6)); return edit(f,lambda p: p.insert(1,cast(s,up)),'sf')
def rain(L,t):
    d=[cast(rk(L)['LifeTap'],AND(mana('OpLt',25),left('OpGe',4))),cast(top(WL,'RainOfFire',L))]
    def fn(p): p[:]=d
    return edit(W(L,t,filler='sp',imm=True,summon='Imp'),fn,'rain')
def dps(L,S,n=8000,m=2500):
    """{name: talents} -> {name: (25 seconds, two minutes)}"""
    js=[]
    for k,t in S.items():
        f=rotation(L,t); js+=[J(k+'|25',L,f,t,25,n),J(k+'|120',L,f,t,120,m)]
    R={r['name']:r['dps'] for r in wrun(L,js)}; return {k:(R[k+'|25'],R[k+'|120']) for k in S}
def affliction(L):
    a=wsolo.upto_(wsolo.NEW,L); js=[J('%s|%d'%(fl,d),L,W(L,a,filler=fl,summon='Succubus'),a,dur=d,iters=n) for fl in (('wand','wrack') if a.get('Wrack') else ('wand',)) for d,n in ((25,5000),(120,1500))]
    R={r['name']:r['dps'] for r in wrun(L,js)}; return tuple(max(v for k,v in R.items() if k.endswith('|%d'%d)) for d in (25,120))
if __name__=='__main__':
    what=sys.argv[1] if len(sys.argv)>1 else ''
    if what=='packs':
        for L in (20,25,30,35,40,46,50,58,60):
            t=upto_(NEW,L); js=[J('%s|%d'%(k,n),L,f,t,dur=25,iters=2500,targets=n) for k,f in (('one',rotation(L,t)),('rain',rain(L,t))) for n in (2,3,4,5)]; R={r['name']:r['dps'] for r in wrun(L,js)}
            print('L%d Rain of Fire: '%L+', '.join('%d enemies %+.0f%%'%(n,pc(R['rain|%d'%n],R['one|%d'%n])) for n in (2,3,4,5)),flush=True)
    elif what=='last':
        O={'plan':NEW}; O.update({k:NEW[:31]+runs('Warlock',k) for k in ('Suppression 5, Improved Corruption 5, Bane 5, Aftermath 5','Bane 5, Aftermath 5, Ruin 5, Agonizing Flames 3, Suppression 2','Suppression 2, Bane 5, Cataclysm 3, Aftermath 2, Ruin 5, Agonizing Flames 3','Suppression 2, Bane 5, Improved Shadow Bolt 5, Ruin 5, Agonizing Flames 3')})
        for L in (44,47,48,52,56,58,60):
            R=dps(L,{k:upto_(s,L) for k,s in O.items()}); print('L%d '%L+' | '.join('%s: %+.1f%%, %+.1f%%'%(k,pc(q[0],R['plan'][0]),pc(q[1],R['plan'][1])) for k,q in R.items() if k!='plan'),flush=True)
    else:
        for L in (30,35,40,45,48,50,55,60):
            a=affliction(L); q=dps(L,{'new':upto_(NEW,L),'old':upto_(OLD,L)}); print('L%d over the old plan %+.1f%% in 25 seconds, %+.1f%% in two minutes; over Affliction %+.0f%%, %+.0f%%'%(L,pc(q['new'][0],q['old'][0]),pc(q['new'][1],q['old'][1]),pc(q['new'][0],a[0]),pc(q['new'][1],a[1])),flush=True)
