from cmp2 import *
AFF=runs('Warlock','Improved Corruption 5, Suppression 5, Improved Bane of Agony 2, Pandemic 3, Nightfall 2, Malevolence 3, Siphon Life 1, Malevolence 2, Improved Life Tap 1, Improved Drains 1, Shadow Mastery 5, Wrack 1, Soul Siphon 3, Unholy Power 5, Improved Life Tap 1, Fel Vitality 3, Improved Shadow Bolt 5, Improved Drains 2, Demonic Embrace 1')
DEM=P['Demo beam']
if __name__=='__main__':
    print(legal('Warlock',AFF),len(AFF))
    def ev(L,tal,kw,js,tag,extra,pt,wd=None):
        f=W(L,tal,summon=pt,**kw); st=dict(wg(L))
        for a,b in extra.items(): st[a]=st.get(a,0)+b
        for du,w,n in DWL: js.append(J('%s|%d'%(tag,du),L,f,tal,du,n*8,stats=st,**({'wand':wd} if wd else {})))
    for nm,seq,cf in (('Affliction',AFF,lambda L:dict(filler='wrack') if L>=40 else dict(filler='wand',imm=True)),('Demonology',DEM,lambda L:dict(filler='sp',imm=True) if L>=31 else dict(filler='wand',imm=True))):
        for L in (15,20,30,40,50,60):
            if nm=='Demonology' and L<30: continue
            t=dict(collections.Counter(seq[:L-9])); js=[]; s=max(8,L*.5); pt='Succubus' if L>=20 else 'Voidwalker'
            D={'base':{},'int':dict(int=2*s),'spi':dict(spi=2*s),'sp':dict(sp=s),'shadow':dict(shadow=s),'fire':dict(fire=s),'crit%':dict(crit=28),'hit%':dict(hit=20),'haste%':dict(haste=20)}
            for k,x in D.items(): ev(L,t,cf(L),js,k,x,pt)
            R={r['name']:r['dps'] for r in wrun(L,js)}; S_={k:sum(w*R['%s|%d'%(k,du)] for du,w,n in DWL) for k in D}
            div={'int':2*s,'spi':2*s,'sp':s,'shadow':s,'fire':s,'crit%':2,'hit%':2,'haste%':2}
            per={k:(S_[k]-S_['base'])/div[k] for k in div}
            print('%s L%d %.0f dps | per spell power %.3f |'%(nm,L,S_['base'],per['sp']),' '.join('%s %.2f'%(k,v/per['sp']) for k,v in per.items()),flush=True)
