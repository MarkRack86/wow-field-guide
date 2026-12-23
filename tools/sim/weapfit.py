from rotgrid import *
from gearlist import *
import numpy as np
def shw(L,horde=True):
    out=[]
    for i in ALL.values():
        if i.get('type')!=13 or i.get('handType')!=4 or i.get('weaponType') not in (1,4,8) or not usable(i,'Shaman'): continue
        r,k=req(i)
        if r>L or r<L-14 or (i.get('phase') or 1)>1 or not i.get('weaponSpeed'): continue
        if not srcs(i): continue
        out.append(i)
    return out
if __name__=='__main__':
    for L in (30,40,50,60):
        ws=[i for i in shw(L) if i['id'] in IT]; tal=dict(collections.Counter(PLAN[:L-9])); o=['ls']+(['lb5'] if tal.get('Maelstrom Weapon') else [])+['ss','fs','es','st']
        fw=build(L,o,'WindfuryWeapon'); fr=build(L,o,'RockbiterWeapon'); J=[]
        for i in ws:
            for im,f in (('W',fw),('R',fr)):
                for du,w_,n in DW: J.append(dict(name='%d|%s|%d'%(i['id'],im,du),file=f,talents=tstr('Shaman',tal),stats=gear(L),weapon=i['id'],dur=du,iters=int(n/4),hits=True))
        R={r['name']:r for r in run(L,J)}; X=[];Y=[];rows=[]
        wt_=lerp(WT['enh'],L)
        for i in ws:
            v={im:sum(w_*R['%d|%s|%d'%(i['id'],im,du)].get('dps',0) for du,w_,n in DW) for im in 'WR'}
            b=max(v.values()); s=score(i,wt_); X.append([1,dps(i),i['weaponSpeed'],s]); Y.append(b); rows.append((b,v,i,s))
        A=np.array(X);y=np.array(Y); m=y>0; co,res,_,_=np.linalg.lstsq(A[m],y[m],rcond=None); per={30:.232,40:.251,50:.262,60:.269}[L]
        print('L%d n=%d'%(L,len(ws)),'dps weight %.1f Str, speed %.1f Str per second, stat scale %.2f, rms %.1f'%(co[1]/per,co[2]/per,co[3]/per,np.sqrt(np.mean((A[m]@co-y[m])**2))))
        for b,v,i,s in sorted(rows,key=lambda x:-x[0])[:12]: print('   %.0f (WF %.0f RB %.0f) %-30s req %d dps %.1f speed %.1f'%(b,v['W'],v['R'],i['name'],req(i)[0],dps(i),i['weaponSpeed']),{k:x for k,x in st(i)[0].items()},srcs(i)[:2])
