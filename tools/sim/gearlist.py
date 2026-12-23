from idb import *
import collections, re, sys
L2=json.load(open(W+'leftover_db.json')); X=L2.get('items',L2) if isinstance(L2,dict) else L2
ALL={}
for i in X: ALL[i['id']]=dict(i,left=1)
for i in DB['items']: ALL[i['id']]=i
SLOTS=[(1,'Head'),(2,'Neck'),(3,'Shoulder'),(4,'Back'),(5,'Chest'),(6,'Wrist'),(7,'Hands'),(8,'Waist'),(9,'Legs'),(10,'Feet'),(11,'Finger'),(12,'Trinket')]
PROF={1:'Alchemy',2:'Blacksmithing',3:'Enchanting',4:'Engineering',5:'Herbalism',6:'Inscription',7:'Jewelcrafting',8:'Leatherworking',9:'Mining',10:'Skinning',11:'Tailoring'}
def lerp(T,L):
    ks=sorted(T); 
    if L<=ks[0]: return T[ks[0]]
    if L>=ks[-1]: return T[ks[-1]]
    a=max(k for k in ks if k<=L); b=min(k for k in ks if k>=L)
    if a==b: return T[a]
    f=(L-a)/(b-a); return {s:T[a].get(s,0)*(1-f)+T[b].get(s,0)*f for s in set(T[a])|set(T[b])}
WT={'enh':{30:dict(str=1,agi=.41,int=.74,spi=.12,ap=.5,sp=.6,nature=.46,crit=4.7/14,hit=6.3/10,haste=2.3/10,sta=.3,armor=.005,barmor=.005),
           40:dict(str=1,agi=.55,int=1.1,spi=.18,ap=.5,sp=.84,nature=.72,crit=6.7/14,hit=7.8/10,haste=3.8/10,sta=.3,armor=.005,barmor=.005),
           46:dict(str=1,agi=.6,int=1.12,spi=.2,ap=.5,sp=.93,nature=.8,crit=8.5/14,hit=.15,haste=4.5/10,sta=.3,armor=.005,barmor=.005),
           50:dict(str=1,agi=.69,int=1.11,spi=.3,ap=.5,sp=.92,nature=.8,crit=11.7/14,hit=.15,haste=6.4/10,sta=.3,armor=.005,barmor=.005),
           60:dict(str=1,agi=.72,int=1.2,spi=.42,ap=.5,sp=.92,nature=.78,crit=14.9/14,hit=.3,haste=8.9/10,sta=.3,armor=.005,barmor=.005)},
    'resto':{30:dict(heal=1,int=.83,spi=.63,crit=2.5/14,s31=1.69,sta=.25,armor=.003),40:dict(heal=1,int=.85,spi=.61,crit=4.05/14,s31=1.62,sta=.25,armor=.003),
           50:dict(heal=1,int=1.08,spi=.7,crit=5.96/14,s31=1.87,sta=.25,armor=.003),60:dict(heal=1,int=1.34,spi=.82,crit=9/14,s31=2.19,sta=.25,armor=.003)},
    'aff':{10:dict(sp=1,shadow=.75,fire=.2,int=.3,sta=.4,spi=.15,crit=.9/14,hit=1.2/10,haste=.11,wand=3.5),30:dict(sp=1,shadow=.8,fire=.25,int=.3,sta=.4,spi=.15,crit=2.6/14,hit=.05,haste=.2,wand=2.8),
           40:dict(sp=1,shadow=1,int=.25,sta=.35,spi=.1,crit=2.1/14,hit=.03,wand=0),60:dict(sp=1,shadow=1,int=.25,sta=.3,spi=.08,crit=5/14,hit=.04,wand=0)},
    'demo':{30:dict(sp=1,shadow=.52,fire=.54,int=.3,sta=.4,spi=.12,crit=1.9/14,hit=.24,haste=.2,wand=2.5),40:dict(sp=1,shadow=.4,fire=.64,int=.25,sta=.35,spi=.1,crit=1.9/14,hit=.25,haste=.13,wand=0),
           60:dict(sp=1,shadow=.45,fire=.6,int=.25,sta=.3,spi=.08,crit=3.7/14,hit=.09,haste=.25,wand=0)}}
def score(i,w):
    s,o=st(i); 
    if 'resto' in w: pass
    v=sum(w.get(k,0)*x for k,x in s.items())
    return v
QLV={int(k):v for k,v in json.load(open('/home/claude/wowf/sim/att_qlv.json')).items()}
def req(i):
    """the level you can wear it at: its own, or for a quest reward the level its quest opens at"""
    o=st(i)[1]; il=o.get('ilvl') or 0
    if i.get('reqLvl') and i['reqLvl']>1: return i['reqLvl'],True
    q=[QLV[s['quest']['id']] for s in i.get('sources') or [] if 'quest' in s and s['quest'].get('faction')!=1 and s['quest'].get('id') in QLV]
    if q: return max(1,min(q)),True
    if any(next(iter(s)) in ('soldBy','rep','quest') for s in i.get('sources') or []): return max(1,il-5),False
    return 99,False
def srcs(i,horde=True):
    out=[]
    for s in i.get('sources') or []:
        k=next(iter(s)); v=s[k] if isinstance(s[k],dict) else {}
        if k=='drop':
            n=(NP.get(v.get('npcId')) or {}).get('name') or v.get('otherName'); z=ZN.get(v.get('zoneId'))
            out.append(('drop',n,z))
        elif k=='quest':
            if v.get('faction')==(1 if horde else 2): continue
            out.append(('quest',v.get('name'),ZN.get(v.get('zoneId')),v.get('id')))
        elif k=='crafted': out.append(('craft',PROF.get(v.get('profession'),v.get('profession')),None))
        elif k=='soldBy':
            if v.get('faction')==(1 if horde else 2): continue
            out.append(('vendor',v.get('npcName'),ZN.get(v.get('zoneId'))))
        elif k=='rep': out.append(('rep',FN.get(v.get('repFactionId') or v.get('factionId'),json.dumps(v)[:60]),v.get('repLevel')))
        else: out.append((k,json.dumps(v)[:60],None))
    return out
BAD=re.compile(r'\b(Test|QA|Deprecated|Monster|OLD|Unused|zzOLD)\b')
def usable(i,cls):
    if BAD.search(i['name']): return False
    c=i.get('classAllowlist') or []; 
    if c and {'Shaman':7,'Warlock':9}[cls] not in c: return False
    a=i.get('armorType') or 0; t=i.get('type')
    if t in (1,3,5,6,7,8,9,10):
        if cls=='Warlock' and a not in (0,1): return False
        if cls=='Shaman' and a==4: return False
    return True
def cands(spec,slot,L,cls,n=8,raid=False,horde=True):
    w=lerp(WT[spec],L); out=[]
    for i in ALL.values():
        if i.get('type')!=slot or not usable(i,cls): continue
        r,known=req(i)
        if r>L or (i.get('phase') or 1)>1: continue
        if cls=='Shaman' and i.get('armorType')==3 and L<40: continue
        ss=srcs(i,horde)
        if not ss: continue
        if i.get('bindType')==1 and all(x[0]=='craft' for x in ss) and not any(x[1] in ({'Shaman':('Alchemy','Herbalism'),'Warlock':('Tailoring','Enchanting')}[cls]) for x in ss): continue
        z={x[2] for x in ss if x[0]=='drop'}
        if not raid and z & {'Hyjal Summit','The Barrow Deeps',"Onyxia's Lair",'Molten Core','Blackwing Lair'}: continue
        v=score(i,w)
        if v>0: out.append((v,r,known,i,ss))
    out.sort(key=lambda x:-x[0]); return out[:n]
if __name__=='__main__':
    spec,cls=sys.argv[1],{'enh':'Shaman','resto':'Shaman','aff':'Warlock','demo':'Warlock'}[sys.argv[1]]
    for L in map(int,sys.argv[2].split(',')):
        print('=====',spec,L)
        for sl,nm in SLOTS:
            print(nm)
            for v,r,known,i,ss in cands(spec,sl,L,cls,int(sys.argv[3]) if len(sys.argv)>3 else 4): print('   %5.1f  %-34s req %s%d ilvl %s %s %s'%(v,i['name'],'' if known else '~',r,st(i)[1].get('ilvl'),{k:x for k,x in st(i)[0].items() if k!='armor'},ss[:2]))
