from wbeam import *
from gearlist import *
from ww import AFF, DEM
out={}
import wl; W=wl.W; J=wl.J
def cfg(sp,L):
    if sp=='aff': return dict(filler='wrack') if L>=40 else dict(filler='wand',imm=True)
    return dict(filler='sp',imm=True) if L>=31 else dict(filler='wand',imm=True)
PERW={'aff':{10:.17,20:.186,30:.213,40:.502,50:.559,60:.569},'demo':{30:.252,40:.426,50:.455,60:.485}}
def per(sp,L): return lerp({k:{'x':v} for k,v in PERW[sp].items()},L)['x']
if __name__=='__main__':
    for sp,seq in (('aff',AFF),('demo',DEM)):
        for L in (15,20,30,40,50,60):
            if sp=='demo' and L<30: continue
            t=dict(collections.Counter(seq[:L-9])); f=W(L,t,summon='Succubus' if L>=20 else 'Voidwalker',**cfg(sp,L))
            tr=[i for i in DB['items'] if i.get('type')==12 and (i.get('phase') or 1)==1 and usable(i,'Warlock') and srcs(i) and L-14<=req(i)[0]<=L]
            wa=[i for i in ALL.values() if i.get('type')==14 and i.get('rangedWeaponType')==5 and srcs(i) and L-12<=req(i)[0]<=L] if L<40 else []
            js=[]
            def add(k,g):
                for du,w,n in DWL:
                    j=J('%s|%d'%(k,du),L,f,t,du,n*5); j['gear'].update(g); js.append(j)
            add('base',{})
            for i in tr: add('t%d'%i['id'],{'Trinket1':i['id']})
            for i in wa: add('w%d'%i['id'],{'Ranged':i['id']})
            R={r['name']:r for r in wrun(L,js)}
            g=lambda k:sum(w*R['%s|%d'%(k,du)].get('dps',0) for du,w,n in DWL); b=g('base')
            rows=sorted([((g('t%d'%i['id'])-b)/per(sp,L),i['id'],i) for i in tr],reverse=True)
            out['%s|trinket|%d'%(sp,L)]=[(round(v,1),i) for v,i,_ in rows]
            print(sp,L,'base %.1f'%b,'; '.join('%s %.0f (req %d %s)'%(i['name'],v,req(i)[0],srcs(i)[0][:3]) for v,_,i in rows[:6]))
            rr=sorted([(g('w%d'%i['id']),i['id'],i) for i in wa],reverse=True)
            if rr:
                import numpy as np
                A=np.array([[1,dps(i),score(i,{'sp':1,'shadow':.8,'fire':.25,'crit':.1})] for v,_,i in rr]); y=np.array([v for v,_,_ in rr]); co=np.linalg.lstsq(A,y,rcond=None)[0]
                print('    wands: 1 wand dps = %.2f spell power'%(co[1]/per(sp,L)),'; '.join('%s %.1f dps->%.0f (req %d %s)'%(i['name'],dps(i),v,req(i)[0],srcs(i)[0][:2]) for v,_,i in rr[:5]),flush=True)
    json.dump(out,open('misc_wl.json','w'))
