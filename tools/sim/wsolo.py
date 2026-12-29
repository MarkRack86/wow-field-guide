"""Affliction for questing alone, scored like solo.py: the kill, 12 seconds to the next enemy, and the eating and drinking
each kill costs, with Life Tap turning health into mana. With the Voidwalker holding the enemy, or with the enemy on you.

  python3 wsolo.py           the order before 29 Dec 2026 (OLD) against the order now (NEW), level by level
  python3 wsolo.py filler    wand or Wrack as the filler, from 40
  python3 wsolo.py worth     what each talent is worth, by taking it out

What the simulator can't show: how well the Voidwalker holds an enemy, range, and hits cutting a channel short (it never
shortens one). hits_on_wrack() allows for the last with a rule of thumb: each hit takes a quarter off a channel.
"""
import sys, collections
from wl import *
from solo import MOB, WALK, DRINK, FOOD, at
S0='Improved Corruption 5, Suppression 5, Improved Bane of Agony 2, Pandemic 3, Nightfall 2, Malevolence 3, Siphon Life 1, Malevolence 2, '
OLD=runs('Warlock',S0+'Improved Life Tap 1, Improved Drains 1, Shadow Mastery 5, Wrack 1, Soul Siphon 3, Unholy Power 5, Improved Life Tap 1, Fel Vitality 3, Improved Shadow Bolt 5, Improved Drains 2, Demonic Embrace 1')
NEW=runs('Warlock',S0+'Grim Reach 2, Shadow Mastery 5, Wrack 1, Soul Siphon 3, Improved Life Tap 2, Fel Concentration 3, Demonic Embrace 5, Improved Voidwalker 3, Fel Vitality 3, Unholy Power 1')
for s in (OLD,NEW): assert legal('Warlock',s) is None and len(s)==51
CLOTH={10:120,15:200,20:260,25:330,30:420,35:520,40:640,45:760,50:900,55:1050,60:1200}
def mit(L): a=at(CLOTH,L)*1.4+(200 if L<40 else 350); return a/(a+400+85*L)   # with Demon Skin or Armor up
def regen(spi): return .25*min(spi,50)+.125*max(spi-50,0)
def filler(L): return 'wrack' if L>=46 else 'wand'
def rest(L,r,t):
    m=r['spent']-r['gain']-regen(r['spi'])*(WALK-5); h=max(0,r['lost']-r['hps']*r['T'])-6*WALK; tap=1+.1*t.get('Improved Life Tap',0)
    return min(max((m-x)/at(DRINK,L),(h+x/tap)/at(FOOD,L),0) for x in (max(0,m)*i/100 for i in range(101)))
def hits_on_wrack(L,r,t):
    p=.45*(1-{0:0,1:.23,2:.47,3:.7}[t.get('Fel Concentration',0)]); r['spent']+=200*max(0,(r['T']-5)/6)*(1.5*p); r['rest']=rest(L,r,t); r['cycle']=r['T']+WALK+r['rest']
def quest(L,sets,pet='Voidwalker',n=5000):
    """sets: {name: ({talent: rank}, filler)} -> {name: dict(T, rest, cycle, spent, gain, mana, lost, hp, ...)}"""
    on_you=pet!='Voidwalker'; hp=MOB[L][0]; d={k:16.0 for k in sets}; out={}
    for step in range(3):
        J_=[]
        for k,(t,fl) in sets.items():
            t={a:b for a,b in t.items() if b}; f=W(L,t,filler=fl,summon=pet); J_.append(J(k,L,f,t,dur=d[k],iters=n if step==2 else 500,hits=on_you,sheet=True))
        R={r['name']:r for r in wrun(L,J_)}; d={k:max(5.0,min(90.0,hp/R[k]['dps'])) for k in sets}
    for k,r in R.items():
        T=hp/r['dps']; t,fl=sets[k]; q=dict(T=T,dps=r['dps'],spent=r['mana_spent'],gain=r['mana_gain'],lost=r['dtps']*(1-mit(L))*T,hps=r['hps'],hp=r['sheet']['hp'],mana=r['sheet']['mana'],spi=r['sheet']['spi'])
        q['rest']=rest(L,q,t); q['cycle']=T+WALK+q['rest']
        if on_you and fl=='wrack': hits_on_wrack(L,q,t)
        out[k]=q
    return out
def upto_(seq,L): return dict(collections.Counter(seq[:L-9]))
if __name__=='__main__':
    what=sys.argv[1] if len(sys.argv)>1 else ''
    for L in ((40,42,44,46,48,50,55,60) if what=='filler' else (20,30,39,45,52,60) if what=='worth' else (34,39,43,45,46,48,50,53,56,60)):
        for pet in ('Voidwalker','Succubus') if L>=20 else ('Voidwalker',):
            if what=='filler':
                t=upto_(NEW,L); R=quest(L,{'wand':(t,'wand'),'Wrack':(t,'wrack')},pet); print('L%d %-10s '%(L,pet)+' | '.join('%s: kill %.1fs, %.0f%% of your mana, cycle %.1fs'%(k,r['T'],100*(r['spent']-r['gain'])/r['mana'],r['cycle']) for k,r in R.items()),flush=True)
            elif what=='worth':
                t=upto_(NEW,L); S={'plan':(t,filler(L))}; S.update({'without %s %d'%(k,v):(dict(t,**{k:0}),filler(L)) for k,v in t.items() if k!='Wrack'}); R=quest(L,S,pet); a=R['plan']; print('L%d %s: kill %.1fs, cycle %.1fs'%(L,pet,a['T'],a['cycle']))
                for k,r in R.items():
                    if k!='plan': print('   %-36s kill %+.1f%%, cycle %+.1f%%'%(k,100*(r['T']/a['T']-1),100*(r['cycle']/a['cycle']-1)),flush=True)
            else:
                a,b=upto_(OLD,L),upto_(NEW,L); R=quest(L,{'was':(a,filler(L)),'now':(b,filler(L))},pet); x,y=R['was'],R['now']; J_=[]
                for k,t in (('was',a),('now',b)):
                    f=W(L,t,filler='wrack' if t.get('Wrack') else 'wand',summon=pet)
                    for d,n in ((25,3000),(120,900)): J_.append(J('%s|%d'%(k,d),L,f,t,dur=d,iters=n,hits=pet!='Voidwalker'))
                Q={r['name']:r['dps'] for r in wrun(L,J_)}
                print('L%d %-10s kill %.1f > %.1fs, cycle %.1f > %.1fs, health %+.0f%% | 25s %+.1f%%, 2 min %+.1f%%'%(L,pet,x['T'],y['T'],x['cycle'],y['cycle'],100*(y['hp']/x['hp']-1),100*(Q['now|25']/Q['was|25']-1),100*(Q['now|120']/Q['was|120']-1)),flush=True)
