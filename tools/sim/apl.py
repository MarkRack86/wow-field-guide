"""Builds solo levelling setups (one JSON per rotation and level) from the real spell ranks."""
import json, re, subprocess, os, collections
D='/home/claude/wowf/sim/'
def ranks(f):
    R=collections.defaultdict(list)
    for ln in open(D+f):
        m=re.match(r'R (\w+) (\d+) "(.*?)" lv(\d+) ',ln)
        if m: R[m[1]].append((int(m[4]),int(m[2]),m[3]))
    return R
SH,WL=ranks('shaman_spells.txt'),ranks('warlock_spells.txt')
BOOK={25311,25307,25309}
def top(R,n,L):
    c=[x for x in R[n] if x[0]<=L and x[1] not in BOOK]; return max(c)[1] if c else None
def sid(i): return {'spellId':{'spellId':i}}
def C(v): return {'const':{'val':str(v)}}
def cmp(op,a,b): return {'cmp':{'op':op,'lhs':a,'rhs':b}}
def AND(*v): return {'and':{'vals':list(v)}}
def OR(*v): return {'or':{'vals':list(v)}}
def NOT(v): return {'not':{'val':v}}
def mana(op,p): return cmp(op,{'currentManaPercent':{}},C('%g%%'%p))
def aura(i): return {'auraIsActive':{'auraId':{'spellId':i}}}
def stacks(i,n): return cmp('OpGe',{'auraNumStacks':{'auraId':{'spellId':i}}},C(n))
def dot(i): return {'dotIsActive':{'spellId':{'spellId':i}}}
def left(op,s): return cmp(op,{'remainingTime':{}},C('%gs'%s))
def cast(i,cond=None):
    a={'castSpell':sid(i)}
    if cond: a['condition']=cond
    return {'action':a}
def chan(i,cond=None,stop=None):
    a={'channelSpell':dict(sid(i))}
    if stop: a['channelSpell']['interruptIf']=stop
    if cond: a['condition']=cond
    return {'action':a}
def pre(i,t): return {'action':{'castSpell':sid(i)},'doAtValue':{'const':{'val':'%gs'%t}}}
def shaman(path,L,plist,prep=(),imbue='WindfuryWeapon',race='RaceOrc'):
    d={'apiVersion':2,'player':{'apiVersion':2,'name':'P','race':race,'class':'ClassShaman','equipment':{'items':[]},'consumables':{},'buffs':{},
       'enhancementShaman':{'options':{'classOptions':{'imbueMh':imbue}}},'distanceFromTarget':5,'reactionTimeMs':100,
       'rotation':{'type':'TypeAPL','prepullActions':list(prep),'priorityList':plist}},'raidBuffs':{},'partyBuffs':{},'debuffs':{}}
    json.dump(d,open(path,'w')); return path
def run(L,jobs,fork=True):
    e=dict(os.environ,SIM_LEVEL=str(L)); inp='\n'.join(json.dumps(j) for j in jobs)
    r=subprocess.run([D+'bin/'+('lvl' if fork else 'lvl60')],input=inp,capture_output=True,text=True,env=e)
    if r.returncode: print(r.stderr[-1500:])
    return [json.loads(x) for x in r.stdout.splitlines() if x.startswith('{')]
import sys; sys.path.insert(0,'/home/claude/wowf/v20'); import tc
TD=tc.D['data']
def tstr(cls,d):
    """{talent name: rank} -> the simulator's talent string"""
    t=TD[cls]['t']; r=[0]*len(t); nm=[x[3] for x in t]
    for k,v in d.items(): r[nm.index(k)]=v
    out=['','','']
    for x,v in zip(t,r): out[x[0]]+=str(v)
    return '-'.join(o.rstrip('0') for o in out)
def runs(cls,spec):
    """'Thundering Strikes 5, Mental Dexterity 3' -> list of talent names, one a point"""
    out=[]
    for p in spec.split(','):
        m=re.match(r'\s*(.+?)\s+(\d+)\s*$',p); out+= [m[1]]*int(m[2])
    return out
def upto(cls,seq,n):
    d=collections.Counter(seq[:n]); return tstr(cls,d)
def legal(cls,seq,first=10):
    """None if every point is legal in order, else the first problem"""
    t=TD[cls]['t']; nm=[x[3] for x in t]; r=[0]*len(t)
    for k,s in enumerate(seq):
        i=nm.index(s); x=t[i]
        if r[i]>=x[4]: return (first+k,s,'max')
        if sum(r[j] for j,y in enumerate(t) if y[0]==x[0] and y[1]<x[1])<(x[1]-1)*5: return (first+k,s,'row')
        if x[5]>=0 and r[x[5]]<x[6]: return (first+k,s,'needs '+nm[x[5]])
        r[i]+=1
    return None
