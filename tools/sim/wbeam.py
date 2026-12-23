from wl import *
import wl
T=TD['Warlock']['t']; NMW=[x[3] for x in T]
UTIL={'Grim Reach','Curse of Exhaustion','Improved Health Funnel','Demonic Aegis','Improved Voidwalker','Master Summoner','Fel Domination','Improved Felhunter','Destructive Reach','Molten Skin','Intensity','Pyroclasm','Soul Harvest','Fel Concentration','Bane of Havoc','Decimation','Demonic Sacrifice'}
def okw(d):
    for k in range(3):
        rows=collections.Counter()
        for x in T:
            if x[0]==k and d.get(x[3]): rows[x[1]]+=d[x[3]]
        for r in rows:
            if sum(v for q,v in rows.items() if q<r)<(r-1)*5: return False
    for x in T:
        if d.get(x[3]) and x[5]>=0 and d.get(NMW[x[5]],0)<x[6]: return False
    return True
DWL=((15,.4,900),(30,.3,500),(120,.3,160))
def tp(d,k): return sum(v for n,v in d.items() if T[NMW.index(n)][0]==k)
def fillers(L,d):
    f=[dict(filler='wand',imm=True)]
    if L>=30 or d.get('Soul Siphon'): f.append(dict(filler='dl'))
    if d.get('Wrack'): f=[dict(filler='wrack')]
    if L>=26 and (tp(d,2)>=5 or tp(d,1)>=15) and not d.get('Wrack'): f.append(dict(filler='sb',imm=True))
    if d.get('Incinerate'): f.append(dict(filler='inc',imm=True,conf=True))
    elif d.get('Conflagrate'): f=[dict(x,conf=True) if x.get('imm') else x for x in f]
    return f
def pets(L,d): return ('Succubus',) if L>=20 else ('Voidwalker',)
def wmulti(L,sets,scale=1,petsf=pets,stats=None,full=False):
    js=[]; idx=[]
    for k,s in enumerate(sets):
        d=dict(s)
        for pt in petsf(L,d):
            for v,fl in enumerate(fillers(L,d)):
                f=W(L,d,summon=pt,**fl); idx.append((k,v,pt,fl))
                for du,w,n in DWL: js.append(J('%d|%d'%(len(idx)-1,du),L,f,d,du,max(60,int(n*scale)),**({'stats':stats} if stats else {})))
    R={r['name']:r for r in wrun(L,js)}; best=[(0,None)]*len(sets); al=[[] for _ in sets]
    for m,(k,v,pt,fl) in enumerate(idx):
        if any('error' in R['%d|%d'%(m,du)] for du,_,_ in DWL): print('ERR',L,dict(sets[k]),R['%d|15'%m]['error'][:200]); continue
        x=sum(w*R['%d|%d'%(m,du)]['dps'] for du,w,n in DWL); al[k].append((x,pt,fl.get('filler')+('+imm' if fl.get('imm') else '')))
        if x>best[k][0]: best[k]=(x,pt+' '+fl['filler'])
    return (best,al) if full else [b[0] for b in best]
def beam(start,L0,L1,W_=8,only=None,tag='',skip=UTIL,scale=1):
    bm=[(0.0,frozenset(start.items()),[])]; best={}
    for L in range(L0,L1+1):
        cand={}
        for tot,s,path in bm:
            d=dict(s)
            for x in T:
                n=x[3]
                if n in skip or d.get(n,0)>=x[4]: continue
                if only and not only(L,x,d): continue
                e=dict(d); e[n]=e.get(n,0)+1; fe=frozenset(e.items())
                if okw(e) and (fe not in cand or cand[fe][0]<tot): cand[fe]=(tot,path+[n])
        keys=list(cand); t0=time.time(); sc=wmulti(L,keys,scale); b=max(sc); best[L]=b
        bm=sorted(((cand[k][0]+v/b,k,cand[k][1]) for k,v in zip(keys,sc)),key=lambda x:-x[0])[:W_]
        i=sc.index(b)
        if keys[i] not in [x[1] for x in bm]: bm.append((cand[keys[i]][0]+1,keys[i],cand[keys[i]][1]))
        print('%s L%d %d sets %.0fs best %.1f | leader: %s'%(tag,L,len(keys),time.time()-t0,b,' > '.join(bm[0][2][-6:])),flush=True)
        pickle.dump((L,bm),open('wbeam_%s.pkl'%tag,'wb'))
    return bm
if __name__=='__main__':
    bm=beam({'Improved Corruption':1},11,60,tag='free'); 
    for t,s,p in bm[:3]: print(round(t,3),p)
