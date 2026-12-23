"""How much each Restoration talent adds: total healing over a three-minute fight, from Blizzard's spell numbers."""
import collections, itertools, sys
from apl import TD, legal, runs, SH
HW=[(1,39,.7,5,1.5,25,.429),(6,71,1,11,2,45,.571),(12,131,1.5,17,2.5,80,.714),(18,256,2.3,23,3,155,.857),(24,342,2.7,29,3,200,.857),(32,484,3.3,37,3,265,.857),(40,685,3.9,45,3,340,.857),(48,972,4.7,53,3,440,.857),(56,1344,5.5,61,3,560,.857)]
LHW=[(20,153,1.7,25,1.5,105,.429),(28,224,2.1,33,1.5,145,.429),(36,304,2.5,41,1.5,185,.429),(44,426,3,49,1.5,235,.429),(52,608,3.6,57,1.5,305,.429),(60,820,4.2,65,1.5,380,.429)]
CH=[(40,251,2.5,45,2.5,260,.714),(46,335,2.8,51,2.5,315,.714),(54,490,3.3,59,2.5,405,.714)]
RT=[(40,89,8,150),(50,115,8,180),(60,161,8,230)]
MT=[(1,110),(38,166),(48,246),(58,363)]; MS=[(26,4),(36,6),(46,8),(56,10)]; HS=[(20,5),(30,6),(40,7),(50,9),(60,11)]
ST={30:(80,80,35),35:(100,95,60),40:(120,110,90),45:(140,120,130),50:(165,130,170),55:(195,145,240),60:(230,160,330)}
def best(tab,L): c=[x for x in tab if x[0]<=L]; return c[-1] if c else None
def model(L,t,T=180,group=3,detail=False):
    k=min(x for x in ST if x>=L) if L not in ST else L; I,S,H=ST[k]
    I=I*(1+.02*t.get('Ancestral Knowledge',0))
    if t.get('Mental Quickness'): H+=.15*t['Mental Quickness']*I
    pool=665+(1520-665)*(L-30)/30+20+(I-20)*15
    ck=.037+(.0233-.037)*(L-30)/30; crit=2.2+I*ck+t.get('Tidal Mastery',0)+t.get('Thundering Strikes',0)
    reg=.25*min(S,50)+.125*max(S-50,0); share={0:0,1:.17,2:.33,3:.5}[t.get('Mindfulness',0)]
    ms=best(MS,L)[1]/2*(1+.05*t.get('Restorative Totems',0)) if L>=26 else 0
    cast_frac=.8  # share of the fight inside the five-second rule
    mana=pool+T*(reg*share*cast_frac+reg*(1-cast_frac)+ms)
    if t.get('Mana Tide Totem'): mana+=best(MT,L)[1]*4
    pur=1+.02*t.get('Purification',0)
    def heal(sp,extra=1,ct=0):
        lv,b,ppl,mx,cs,cost,co=sp; h=(b+ppl*(min(L,mx)-lv)+co*H)*pur*extra; h*=1+.5*crit/100
        return h,cost*(1-.02*t.get('Tidal Focus',0)),max(cs-ct,1.5)
    hw=heal(best(HW,L),1+{0:0,1:.08,2:.17,3:.25}[t.get('Healing Way',0)],.1*t.get('Improved Healing Wave',0)+.1*t.get('Purification',0))
    lh=heal(best(LHW,L)); opts={'Healing Wave':hw,'Lesser Healing Wave':lh}
    if L>=40:
        j,rem=(1.5 if t.get('Riptide') else 1),0; c=heal(best(CH,L),1,.1*t.get('Purification',0)); tg=sum(.5**i for i in range(group)) # half on each jump
        opts['Chain Heal x%d'%group]=(c[0]*tg*j,c[1],c[2])
    if t.get('Riptide'):
        r=best(RT,L); dot=(r[1]*5+5*.2*H)*pur; opts['Riptide']=((dot+(.214*H+0)*pur),r[3]*(1-.02*t.get('Tidal Focus',0)),1.5)
    out={}
    for n,(h,c,s) in opts.items():
        if n=='Riptide': out[n]=dict(hpm=h/c,hps=h/s); continue
        # Water Shield: each crit gives 2% of max mana, three a cast (recast costs one global cooldown)
        m=mana; casts=min(m/c,T/s)
        if t.get('Water Shield'):
            for _ in range(6): m=mana+casts*crit/100*.02*pool; casts=min(m/c,T/s)
        out[n]=dict(total=h*casts,hpm=h/c,hps=h/s,limit='mana' if m/c<T/s else 'time')
    tot=out['Healing Wave']['total'] if L<40 else .5*out['Healing Wave']['total']+.5*out['Chain Heal x%d'%group]['total']
    burst=out['Healing Wave']['hps']
    return (tot,burst,out,mana,pool,crit) if detail else tot*.7+burst*T*.3
if __name__=='__main__':
    for L in (30,40,50,60):
        t={}; tot,b,o,m,p,c=model(L,t,detail=True); print('L%d pool %.0f, mana over 3 min %.0f, crit %.1f%%'%(L,p,m,c),{k:{a:(round(v,2) if isinstance(v,float) else v) for a,v in x.items()} for k,x in o.items()})
        base=model(L,t)
        for n,r in (('Mindfulness',3),('Healing Way',3),('Tidal Focus',5),('Improved Healing Wave',5),('Purification',5),('Tidal Mastery',5),('Thundering Strikes',5),('Ancestral Knowledge',5),('Water Shield',1),('Mana Tide Totem',1),('Restorative Totems',5),('Riptide',1)):
            if n=='Riptide' and L<40: continue
            x=model(L,{n:r}); d=model(L,{n:r},detail=True); z=model(L,{},detail=True)
            print('   %-24s %d pts: +%.1f%% overall = %.2f%% a point (sustained %+.1f%%, burst %+.1f%%)'%(n,r,100*(x/base-1),100*(x/base-1)/r,100*(d[0]/z[0]-1),100*(d[1]/z[1]-1)))
