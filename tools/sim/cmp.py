from wbeam import *
import pickle
AFFN='Improved Corruption 5, Suppression 5, Improved Bane of Agony 2, Pandemic 3, Nightfall 2, Malevolence 3, Siphon Life 1, Malevolence 2, Improved Life Tap 1, Improved Drains 1, Shadow Mastery 5, Wrack 1, Soul Siphon 3, Unholy Power 5, Improved Life Tap 1, Fel Vitality 3, Improved Shadow Bolt 5, Improved Drains 2'
DEMO=open('wb_demo.log').read().strip().splitlines()[-1]
D1=eval(DEMO[DEMO.index('['):]) if '[' in DEMO else None
app=[d_[3] for d_ in (TD['Warlock']['t'][i] for i in TD['Warlock']['lv'])]
S={'Aff new':runs('Warlock',AFFN),'Aff app':app}
if D1: S['Demo new']=D1
if __name__=='__main__':
    for k,s in S.items(): print(k,len(s),legal('Warlock',s))
    for L in (15,20,25,30,35,40,45,50,55,60):
        print('L%d'%L)
        for k,s in S.items():
            d=dict(collections.Counter(s[:L-9])); d={a:b for a,b in d.items() if b}
            for pt in (('Voidwalker','Succubus') if L>=20 else ('Voidwalker',)):
                b,al=wmulti(L,[frozenset(d.items())],3,lambda L,d:(pt,),full=True)
                print('   %-9s %-10s'%(k,pt),' '.join('%s %.0f'%(f,x) for x,p,f in sorted(al[0],reverse=True)))
