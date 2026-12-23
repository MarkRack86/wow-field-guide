from weights import *
def build(L,opts,imb='WindfuryWeapon'):
    r=rk(L); p=[]; pr=[]
    if 'ls' in opts: p.append(cast(r['LightningShield'],AND(NOT(aura(r['LightningShield'])),mana('OpGe',30)))); pr.append(pre(r['LightningShield'],-6))
    p.append({'action':{'autocastOtherCooldowns':{}}})
    for o in opts:
        if o.startswith('lb'): p.append(cast(r['LightningBolt'],stacks(MW,int(o[2:]))))
        if o=='ss': p.append(cast(SS))
        if o=='fs': p.append(cast(r['FlameShock'],AND(NOT(dot(r['FlameShock'])),left('OpGe',9),mana('OpGe',15))))
        if o=='es': p.append(cast(r['EarthShock'],mana('OpGe',15)))
        if o=='esss': p.append(cast(r['EarthShock'],AND(mana('OpGe',15),{'auraIsActive':{'auraId':{'spellId':17364}}})))
        if o=='st': p.append(cast(r['SearingTotem'],AND(NOT(aura(r['SearingTotem'])),left('OpGe',15),mana('OpGe',15))))
        if o=='fn': p.append(cast(r['FireNova'],mana('OpGe',15)))
        if o=='pull': pr.append(pre(r['LightningBolt'],-2.3))
    return shaman('g_%d_%s_%s.json'%(L,imb[:4],'-'.join(opts)),L,p,pr,imb)
V={'ls ss es':['ls','ss','es'],'ls ss fs es':['ls','ss','fs','es'],'ls ss es st':['ls','ss','es','st'],'ls ss fs es st':['ls','ss','fs','es','st'],'ss fs es st':['ss','fs','es','st'],'ls ss fs st':['ls','ss','fs','st'],'ls es ss':['ls','es','ss'],'ls fs ss es st':['ls','fs','ss','es','st'],'pull ls ss fs es':['pull','ls','ss','fs','es']}
if __name__=='__main__':
    for L in (30,40,50,60):
        tal=dict(collections.Counter(PLAN[:L-9])); J=[]; mwv=[5] if tal.get('Maelstrom Weapon') else [0]
        for k,o in V.items():
            for m in ([3,4,5] if mwv==[5] and k=='ls ss fs es st' else mwv):
                oo=([o[0]] if o[0]=='ls' else [])+(['lb%d'%m] if m else [])+[x for x in o if not (x=='ls' and o[0]=='ls')]
                f=build(L,oo); nm=k+(' LB@%d'%m if m else '')
                for du,n in ((10,4000),(25,3000),(120,1200)): J.append(dict(name='%s|%d'%(nm,du),file=f,talents=tstr('Shaman',tal),stats=gear(L),weapon=weap(L),dur=du,iters=n,hits=True))
        R={r['name']:r for r in run(L,J)}; ks=sorted({n.split('|')[0] for n in R},key=lambda k:-sum(R['%s|%d'%(k,d)]['dps'] for d in (10,25,120)))
        print('L%d'%L)
        for k in ks: print('  %-28s'%k,' '.join('%ds %.0f (%.0f mana)'%(d,R['%s|%d'%(k,d)]['dps'],R['%s|%d'%(k,d)]['mana_spent']) for d in (10,25,120)))
