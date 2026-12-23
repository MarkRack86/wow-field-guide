from rotgrid import *
from gearlist import *
from ww import AFF, DEM
from wbeam import *
from weights import PLAN
import sys
def base_lists(t,rt=None):
    return [i for i in DB['items'] if i.get('type')==t and (rt is None or i.get('rangedWeaponType')==rt) and (i.get('phase') or 1)==1 and srcs(i) and req(i)[0]<=60]
out={}
PER={30:.232,35:.247,40:.251,45:.25,50:.262,55:.263,60:.269}
for nm,items,slot in (('trinket',[i for i in base_lists(12) if usable(i,'Shaman')],'Trinket1'),('totem',base_lists(14,8),'Ranged')):
    for L in (30,35,40,45,50,55,60):
        it=[i for i in items if L-14<=req(i)[0]<=L]
        tal=dict(collections.Counter(PLAN[:L-9])); o=['ls']+(['lb5'] if tal.get('Maelstrom Weapon') else [])+['ss','fs','es','st']; f=build(L,o); J=[]
        for i in [None]+it:
            for du,w_,n in DW: J.append(dict(name='%s|%d'%(i and i['id'],du),file=f,talents=tstr('Shaman',tal),stats=gear(L),weapon=weap(L),gear=({slot:i['id']} if i else {}),dur=du,iters=int(n),hits=True))
        R={r['name']:r for r in run(L,J)}; g=lambda k:sum(w_*R['%s|%d'%(k,du)].get('dps',0) for du,w_,n in DW); b=g(None)
        rows=sorted(((g(i['id'])-b)/PER[L],i) for i in it) if False else sorted([((g(i['id'])-b)/PER[L],i['id'],i) for i in it],reverse=True)
        out['enh|%s|%d'%(nm,L)]=[(round(v,1),i) for v,i,_ in rows]
        print(nm,L,'; '.join('%s %.0f (req %d; %s)'%(i['name'],v,req(i)[0],srcs(i)[0][:3]) for v,_,i in rows[:7]),flush=True)
json.dump(out,open('misc_enh.json','w'))
