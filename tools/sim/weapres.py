from weapfit import *
import sys; sys.path.insert(0,'/home/claude/wow-field-guide'); import refresh, importlib.util
sys.argv=['x','/home/claude/wowf/sim/wsf','/home/claude/wowf/sim/att_qlv.json']
sp=importlib.util.spec_from_file_location('bg','/home/claude/wow-field-guide/tools/build_gear.py'); bg=importlib.util.module_from_spec(sp); sp.loader.exec_module(bg)
PERL={30:.232,35:.247,40:.251,45:.25,50:.262,55:.263,60:.269}; acc=collections.defaultdict(list); tops={}
for L in (30,35,40,45,50,55,60):
    ws=[i for i in shw(L) if bg.req(i)<=L and bg.req(i)>L-12]
    if L==30: ws+= [ALL[5322]] if 5322 not in [w['id'] for w in ws] else []
    tal=dict(collections.Counter(PLAN[:L-9])); o=['ls']+(['lb5'] if tal.get('Maelstrom Weapon') else [])+['ss','fs','es','st']
    fw=build(L,o,'WindfuryWeapon'); fr=build(L,o,'RockbiterWeapon'); J=[]
    for i in ws:
        for im,f in (('W',fw),('R',fr)):
            if im=='R' and i['weaponSpeed']>3.0: continue
            for du,w_,n in DW: J.append(dict(name='%d|%s|%d'%(i['id'],im,du),file=f,talents=tstr('Shaman',tal),stats=gear(L),weapon=i['id'],dur=du,iters=int(n/2),hits=True))
    R={r['name']:r for r in run(L,J)}; w=refresh.weights('enh',L); rows=[]
    for i in ws:
        b=max(sum(w_*R.get('%d|%s|%d'%(i['id'],im,du),{}).get('dps',0) for du,w_,n in DW) for im in 'WR')
        s=dict(bg.stats(i)); s['DPS']=bg.dps(i); s['SPD']=i['weaponSpeed']; s.pop('T',None); s.pop('ARM',None)
        rows.append((b/PERL[L],refresh.score(s,w,None),i,b))
    rows=[x for x in rows if x[3]>0]; c=sum(a-b for a,b,_,_ in rows)/len(rows)
    for a,b,i,d in rows: acc[i['id']].append(a-b-c)
    tops[L]=[(i['name'],round(d),round(a-b-c)) for a,b,i,d in sorted(rows,key=lambda x:-x[0])[:7]]
    print(L,len(rows),tops[L],flush=True)
res={str(k):round(sum(v)/len(v),1) for k,v in acc.items() if abs(sum(v)/len(v))>=2}
g=json.load(open('/home/claude/wow-field-guide/tools/gear_sim.json')); g['enhWeapons']=res
g['noteWeapons']="Two-handers: how far each one's simulated damage was from what its stats alone predict, in points of Strength (procs, uses and speed)."
json.dump(g,open('/home/claude/wow-field-guide/tools/gear_sim.json','w'),indent=1,ensure_ascii=False); print(len(res),res.get('5322'),res.get('9449'),res.get('6687'))
