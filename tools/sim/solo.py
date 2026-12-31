"""Enhancement for questing alone. Damage alone favours talents that only pay in long fights, so this scores a set of talents on
the whole cycle: the kill, 12 seconds to the next enemy, and the eating and drinking each kill costs; and on the size of fight
you could win. One enemy of your own level that hits back, in gear that fits the level.
Health is only right from 30 up, the level Brakka's was read at.

  python3 solo.py           the plan before 29 Dec 2026 (PLAN in weights.py) against the plan now (NEW), alone and in a group
  python3 solo.py worth     what each talent in the plan is worth, by taking it out
  python3 solo.py search    a search over every order from 31, for comparison: it finds nothing better before 46
"""
import sys, math, collections, pickle
from weights import *
from beam import ok

MOB={}   # level: (health, damage a second), from the simulator's table of Blizzard's creature values
for m in re.finditer(r'(\d+): \{Health: ([\d.]+), Armor: ([\d.]+), AutoAttackDps: ([\d.]+)',open(D+'wsfD/sim/core/base_stats_auto_gen.go').read()): MOB[int(m[1])]=(float(m[2]),float(m[4]))
ARM={10:180,15:300,20:430,25:580,30:750,32:800,35:900,40:1500,45:1900,50:2250,55:2600,60:2950}   # leather, then mail from 40
DRINK={10:35,15:44,25:62,35:83,45:122}; FOOD={10:22,15:30,25:40,35:58,45:90}   # mana and health a second, with December's 25% rise
HEAL=[(1,39,.7,5,1.5,25),(6,71,1,11,2,45),(12,131,1.5,17,2.5,80),(18,256,2.3,23,3,155),(24,342,2.7,29,3,200),(32,484,3.3,37,3,265),(40,685,3.9,45,3,340),(48,972,4.7,53,3,440),(56,1344,5.5,61,3,560)]
WALK=12.0      # seconds between enemies
SAFER=0.15     # a winnable fight 10% bigger counts as much as a cycle about 1.5% shorter
def at(t,L): return t[max(k for k in t if k<=L)]
def mit(L): a=at(ARM,L); return a/(a+400+85*L)
def regen(L): s=56+39*(L-30)/30+gear(L)['spi']; return .25*min(s,50)+.125*max(s-50,0)   # mana a second while not casting
def rest(L,r):
    """Seconds of eating and drinking (at the same time), or healing with spare mana: the quickest mix. Returns that and the mana to drink."""
    lv,b,ppl,mx,cs,cost=[x for x in HEAL if x[0]<=L][-1]; heal=b+ppl*(min(L,mx)-lv)+.26*gear(L)['int']
    m=r['spent']-r['gain']-regen(L)*(WALK-5); h=max(0,r['lost']-8*WALK); best=(1e9,0)
    for i in range(21):
        x=h*i/20; need=m+x/heal*cost; t=max(need/at(DRINK,L),(h-x)/at(FOOD,L),0)+x/heal*cs
        if t<best[0]: best=(t,max(0,need))
    return best
def shieldrot(L,mw,water):
    p,pp=rot(L,ls=not water,mw=mw)
    if water: p.insert(0,cast(408510,NOT(aura(408510)))); pp=[pre(408510,-4)]
    return p,pp
def quest(L,sets,n=8000,dur=None):
    """sets: {name: {talent: rank}} -> {name: dict(T kill time, rest, cycle, lost health a kill, size of fight you can win, score, ...)}.
    With Water Shield in the set, both shields are tried and the better one kept."""
    hp=MOB[L][0]; out={}; T0=dur or 11.0; imb='WindfuryWeapon' if L>=30 else 'RockbiterWeapon'
    for step in range(1 if dur else 2):
        J=[]; fs={}
        for k,t in sets.items():
            for ws in ((0,1) if t.get('Water Shield') else (0,)):
                key=(bool(t.get('Maelstrom Weapon')),ws)
                if key not in fs: p,pp=shieldrot(L,*key); fs[key]=shaman('solo_%d_%d_%d.json'%(L,key[0],ws),L,p,pp,imb)
                J.append(dict(name='%s|%d'%(k,ws),file=fs[key],talents=tstr('Shaman',{a:b for a,b in t.items() if b}),stats=gear(L),weapon=weap(L),dur=T0,iters=n if dur or step else 800,hits=True,sheet=True,front=True))
        out={}
        for r in run(L,J):
            if 'error' in r: print(r['name'],r['error'][:200]); continue
            k,ws=r['name'].rsplit('|',1); T=hp/r['dps']; q=dict(T=T,dps=r['dps'],dtps=r['dtps']*(1-mit(L)),hp=r['sheet']['hp'],mana=r['sheet']['mana'],spent=r['mana_spent']*T/T0,gain=r['mana_gain']*T/T0,water=int(ws))
            q['lost']=q['dtps']*T; q['rest'],q['drink']=rest(L,q); q['cycle']=T+WALK+q['rest']; q['size']=max(.01,q['dps']*q['hp']/q['dtps']/hp); q['score']=math.log(q['cycle'])-SAFER*math.log(q['size'])
            if k not in out or q['score']<out[k]['score']: out[k]=q
        T0=sum(q['T'] for q in out.values())/len(out)
    return out
NEW=PLAN[:36]+runs('Shaman','Mindfulness 3, Anticipation 3, Flurry 3, Improved Reincarnation 2, Water Shield 1, Toughness 3')
assert legal('Shaman',NEW) is None and len(NEW)==51
def upto_(seq,L): return dict(collections.Counter(seq[:L-9]))
def search(L0=31,L1=60,W=14):
    beam=[(0.0,frozenset(collections.Counter(BR).items()),[])]
    skip={"Earth's Grasp",'Restorative Totems','Healing Way','Purification','Ancestral Healing','Mana Tide Totem','Tidal Mastery',"Nature's Swiftness",'Riptide','Improved Healing Wave','Healing Focus','Totemic Focus','Natural Grace','Guardian Totems','Elemental Warding','Eye of the Storm','Earthbound'}  # the simulator can't value these alone
    for L in range(L0,L1+1):
        cand={}
        for tot,s,path in beam:
            d=dict(s)
            for x in TD['Shaman']['t']:
                if x[3] in skip or d.get(x[3],0)>=x[4]: continue
                e=dict(d); e[x[3]]=e.get(x[3],0)+1; fe=frozenset(e.items())
                if ok(e) and (fe not in cand or cand[fe][0]>tot): cand[fe]=(tot,path+[x[3]])
        now=quest(L,{'now':upto_(NEW,L)},24000)['now']; ks=list(cand); r1=quest(L,{str(i):dict(k) for i,k in enumerate(ks)},3000,dur=now['T'])
        near=sorted(range(len(ks)),key=lambda i:cand[ks[i]][0]+r1[str(i)]['score'])[:26]; r2=quest(L,{str(i):dict(ks[i]) for i in near},24000,dur=now['T']); b=min(q['score'] for q in r2.values())
        beam=sorted(((cand[ks[i]][0]+r2[str(i)]['score']-b,ks[i],cand[ks[i]][1]) for i in near),key=lambda z:z[0])[:W]
        q=r2[str(ks.index(beam[0][1]))]; print('L%d search: cycle %.1fs, fight size %.1f | plan now: %.1fs, %.1f | %s'%(L,q['cycle'],q['size'],now['cycle'],now['size'],' > '.join(beam[0][2][-6:])),flush=True)
if __name__=='__main__':
    what=sys.argv[1] if len(sys.argv)>1 else ''
    if what=='search': search()
    elif what=='worth':
        for L in (30,40,51,60):
            t=upto_(NEW,L); S={'plan':t}; S.update({'without %s %d'%(k,v):dict(t,**{k:0}) for k,v in t.items()}); R=quest(L,S,16000); a=R['plan']
            print('L%d kill %.1fs, rest %.1fs, loses %.0f%% of its health a kill'%(L,a['T'],a['rest'],100*a['lost']/a['hp']))
            for k,q in R.items():
                if k!='plan': print('   %-34s kill %+.1f%%, cycle %+.1f%%, fight size %+.0f%%'%(k,100*(q['T']/a['T']-1),100*(q['cycle']/a['cycle']-1),100*(q['size']/a['size']-1)))
    else:
        for L in (31,35,40,45,48,51,54,57,60):
            R=quest(L,{'was':upto_(PLAN,L),'now':upto_(NEW,L)},24000); a,b=R['was'],R['now']; J=[]; p,pp=rot(L,mw=L>=35); f=shaman('solo_g%d.json'%L,L,p,pp)
            for k,s in (('was',PLAN),('now',NEW)):
                for d,n in ((25,5000),(120,1500)): J.append(dict(name='%s|%d'%(k,d),file=f,talents=tstr('Shaman',upto_(s,L)),stats=gear(L),weapon=weap(L),dur=d,iters=n,hits=False))
            Q={r['name']:r['dps'] for r in run(L,J)}
            print('L%d alone: kill %.1f > %.1fs, cycle %.1f > %.1fs, health lost %+.0f%%, fight size %+.0f%% | in a group: 25s %+.1f%%, 2 min %+.1f%%'%(L,a['T'],b['T'],a['cycle'],b['cycle'],100*(b['lost']/b['hp']/(a['lost']/a['hp'])-1),100*(b['size']/a['size']-1),100*(Q['now|25']/Q['was|25']-1),100*(Q['now|120']/Q['was|120']-1)),flush=True)
