from beam import *
PLAN=BR+runs('Shaman','Improved Stormstrike 1, Spirit Weapons 1, Mental Quickness 2, Maelstrom Weapon 5, Rage of the Farseer 1, Tidal Focus 5, Flurry 3, Mindfulness 3, Concussion 5, Call of Flame 3, Elemental Devastation 1')
assert legal('Shaman',PLAN) is None
DW=((12,.4,9000),(25,.3,6000),(120,.3,2000))
def wt(L,plan=PLAN,scale=1,extra=None):
    tal=dict(collections.Counter(plan[:L-9])); has=1 if tal.get('Maelstrom Weapon') else 0
    k2=dict(mw=bool(has)); p,pp=rot(L,**k2); f=shaman('w_%d.json'%L,L,p,pp)
    base=dict(gear(L)); base.update(extra or {})
    step=max(6,L*0.4)
    D={'base':{}, 'str':dict(str=step),'agi':dict(agi=step),'int':dict(int=step),'spi':dict(spi=step*2),'ap':dict(ap=step*2),'sp':dict(sp=step),'nature':dict(nature=step),'crit%':dict(crit=28),'hit%':dict(hit=20),'haste%':dict(haste=20)}
    J=[]
    for k,d in D.items():
        g=dict(base)
        for a,b in d.items(): g[a]=g.get(a,0)+b
        for du,w,n in DW: J.append(dict(name='%s|%d'%(k,du),file=f,talents=tstr('Shaman',tal),stats=g,weapon=weap(L),dur=du,iters=int(n*scale),hits=True))
    R={r['name']:r['dps'] for r in run(L,J)}
    S={k:sum(w*R['%s|%d'%(k,du)] for du,w,n in DW) for k in D}
    per={k:(S[k]-S['base'])/({'ap':step*2,'spi':step*2,'crit%':2,'hit%':2,'haste%':2}.get(k,step)) for k in D if k!='base'}
    # weapon damage: same weapon speed, more damage -> use AP: 14 AP = 1 weapon dps on an unnormalised swing; measured below
    return S['base'],{k:round(v/per['str'],2) for k,v in per.items()},per
if __name__=='__main__':
    for L in (30,35,40,45,50,55,60):
        b,w,per=wt(L); print('L%d %.0f dps'%(L,b),'per point of Str = %.3f dps |'%per['str'],' '.join('%s %.2f'%(k,v) for k,v in w.items()),flush=True)
