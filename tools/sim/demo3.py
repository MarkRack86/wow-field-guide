from cmp import S, wmulti, J, W, wrun, DWL
from wbeam import *
CORE='Unholy Power 5, Improved Imp 3, Fel Vitality 2, Demonic Sacrifice 1, Fel Vitality 1, Demonic Energies 2, Demonic Embrace 1, Demonic Brand 3, Demonic Embrace 2, Demonic Knowledge 3, Soul Link 1, Demonic Embrace 1, Master Demonologist 5, Demonic Pact 1, '
P={'beam':S['Demo new'],
 'fire: Bane Aft Ruin AF Supp':runs('Warlock',CORE+'Bane 5, Aftermath 5, Ruin 5, Agonizing Flames 3, Suppression 2'),
 'Supp first then fire':runs('Warlock',CORE+'Suppression 5, Bane 5, Aftermath 5, Ruin 5'),
 'Aft Bane Ruin AF':runs('Warlock',CORE+'Aftermath 5, Bane 5, Ruin 5, Agonizing Flames 3, Suppression 2') if False else runs('Warlock',CORE+'Bane 5, Cataclysm 3, Aftermath 2, Ruin 5, Agonizing Flames 3, Suppression 2'),
 'IC Supp Bane':runs('Warlock',CORE+'Improved Corruption 5, Suppression 5, Bane 5, Aftermath 5')}
if __name__=='__main__':
    for k,s in P.items(): print(k,len(s),legal('Warlock',s))
    for L in (31,35,40,44,47,50,53,56,60):
        js=[]; meta=[]
        for k,s in P.items():
            d=dict(collections.Counter(s[:L-9]))
            for pt,nm,fl in (('Succubus','sp+imm',dict(filler='sp',imm=True)),('Imp','sp+imm',dict(filler='sp',imm=True)),('Succubus','sb+imm',dict(filler='sb',imm=True))):
                f=W(L,d,summon=pt,**fl); 
                for du,w,n in DWL: js.append(J('%s|%s|%s|%d'%(k,pt,nm,du),L,f,d,du,n*2))
                meta.append((k,pt,nm))
        R={r['name']:r for r in wrun(L,js)}; g=lambda m:sum(w*R['|'.join(m)+'|%d'%du].get('dps',0) for du,w,n in DWL)
        print('L%d'%L,' || '.join('%s: %s'%(k,' '.join('%s %.0f'%(m[1][:3]+' '+m[2][:2],g(m)) for m in meta if m[0]==k)) for k in P),flush=True)
