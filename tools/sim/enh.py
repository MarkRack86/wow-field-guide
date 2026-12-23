from apl import *
SS,MW=17364,408505
def rk(L): return {n:top(SH,n,L) for n in ('EarthShock','FlameShock','LightningBolt','LightningShield','SearingTotem','FireNova','WindfuryTotem','StrengthOfEarthTotem','ChainLightning')}
def rot(L,ls=True,fs=True,st=True,es=True,mw=True,low=15,lb5=5):
    r=rk(L); p=[]
    if ls: p.append(cast(r['LightningShield'],AND(NOT(aura(r['LightningShield'])),mana('OpGe',30))))
    p.append({'action':{'autocastOtherCooldowns':{}}})
    if mw: p.append(cast(r['LightningBolt'],stacks(MW,lb5)))
    p.append(cast(SS))
    if fs: p.append(cast(r['FlameShock'],AND(NOT(dot(r['FlameShock'])),left('OpGe',9),mana('OpGe',low))))
    if es: p.append(cast(r['EarthShock'],mana('OpGe',low)))
    if r['WindfuryTotem']: p.insert(2 if ls else 1,cast(r['WindfuryTotem'],AND(cmp('OpLe',{'totemRemainingTime':{'totemType':'Air'}},C('0s')),left('OpGe',15),mana('OpGe',30))))
    if st: p.append(cast(r['SearingTotem'],AND(NOT(aura(r['SearingTotem'])),left('OpGe',15),mana('OpGe',low))))
    return p,[pre(r['LightningShield'],-4)] if ls else []
GEAR={30:dict(str=15,agi=10,int=24,sta=20,spi=15,ap=6),32:dict(str=20,agi=12,int=26,sta=26,spi=15,ap=6),35:dict(str=28,agi=18,int=32,sta=38,spi=16,ap=8),40:dict(str=42,agi=26,int=42,sta=55,spi=20,ap=10),
 45:dict(str=58,agi=32,int=52,sta=72,spi=24,ap=14),50:dict(str=76,agi=40,int=62,sta=92,spi=28,ap=20,crit=7),55:dict(str=96,agi=48,int=74,sta=112,spi=32,ap=30,crit=14,hit=5),60:dict(str=120,agi=55,int=88,sta=132,spi=36,ap=40,crit=28,hit=15)}
WEAP={30:6687,32:3855,35:6327,40:271801,45:279480,50:279480,55:11907,60:18420}
def gear(L): k=max(x for x in GEAR if x<=L); return GEAR[k]
def weap(L): k=max(x for x in WEAP if x<=L); return WEAP[k]
NM=[x[3] for x in TD['Shaman']['t']]
def ranks_of(t):
    """talent string -> {name: rank}"""
    out={}; parts=(t.split('-')+['',''])[:3]
    for k,p in enumerate(parts):
        ts=[x for x in TD['Shaman']['t'] if x[0]==k]
        for i,ch in enumerate(p): out[ts[i][3]]=int(ch)
    return out
def score(L,tals,imb='WindfuryWeapon',n1=3000,n2=700,weapon=None,g=None,**kw):
    """tals: {name: talent string}. Average of a 25 second fight and a 2 minute one, being hit."""
    fs={}
    for has in (0,1):
        k2=dict(kw); k2['mw']=bool(has) and kw.get('mw',True)
        p,pp=rot(L,**k2); fs[has]=shaman('e_%d_%s_%d_%s.json'%(L,imb,has,abs(hash(str(kw)))%99999),L,p,pp,imb)
    J=[]
    for k,t in tals.items():
        f=fs[1 if ranks_of(t).get('Maelstrom Weapon') else 0]
        for d,n in ((25,n1),(120,n2)): J.append(dict(name='%s|%d'%(k,d),file=f,talents=t,stats=g or gear(L),weapon=weapon or weap(L),dur=d,iters=n,hits=True))
    R={r['name']:r for r in run(L,J)}; out={}
    for k in tals:
        a,b=R[k+'|25'],R[k+'|120']
        if 'error' in a: print(k,a['error'][:300]); continue
        out[k]=(0.5*a['dps']+0.5*b['dps'],a['dps'],b['dps'],a['mana_spent'],b['oom'],(a['se']**2+b['se']**2)**.5/2)
    return out
BR=runs('Shaman','Thundering Strikes 5, Mental Dexterity 3, Improved Lightning Shield 2, Elemental Weapons 3, Shamanistic Focus 1, Improved Lightning Shield 1, Stormstrike 1, Improved Ghost Wolf 2, Flurry 2, Improved Stormstrike 1')
def options(seq,want=None):
    t=TD['Shaman']['t']; out=[]
    for x in t:
        if legal('Shaman',seq+[x[3]]) is None: out.append(x[3])
    return out
