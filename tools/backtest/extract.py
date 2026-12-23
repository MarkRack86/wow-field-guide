import subprocess, json, re, numpy as np, pickle, datetime as dt
R='/tmp/wfg-full'
def git(*a, inp=None): return subprocess.run(['git','-C',R]+list(a), capture_output=True, text=True, input=inp).stdout
log = git('log','--reverse','--diff-filter=AM','--name-only','--format=@%H','--','data/hourly','data/speed')
c=None; last={}
for ln in log.splitlines():
    if ln.startswith('@'): c=ln[1:]
    elif ln.strip(): last[ln.strip()]=c
hp=sorted(k for k in last if k.startswith('data/hourly/')); sp=sorted(k for k in last if k.startswith('data/speed/'))
print(len(hp),len(sp),hp[0],hp[-1],sp[0],sp[-1])
def batch(paths):
    p=subprocess.Popen(['git','-C',R,'cat-file','--batch'],stdin=subprocess.PIPE,stdout=subprocess.PIPE)
    out={}
    for x in paths:
        p.stdin.write((last[x]+':'+x+'\n').encode()); p.stdin.flush()
        h=p.stdout.readline().split()
        if len(h)<3: continue
        n=int(h[2]); b=p.stdout.read(n); p.stdout.read(1); out[x]=json.loads(b)
    p.stdin.close(); return out
H=batch(hp); S=batch(sp)
ids=sorted({int(i) for d in H.values() for i in d['m']})
ix={i:k for k,i in enumerate(ids)}
T=[]; 
for x in hp:
    d=H[x]; t=d.get('snap') or d['at']; T.append(dt.datetime.strptime(t,'%Y-%m-%dT%H:%M:%SZ').timestamp()-0)
T=np.array(T)
A=np.full((len(hp),len(ids),5),np.nan,dtype=np.float64)
for k,x in enumerate(hp):
    for i,v in H[x]['m'].items():
        v=(v+[np.nan]*5)[:5]; A[k,ix[int(i)],:]=[np.nan if z is None else z for z in v]
SP=[]; 
for x in sp:
    d=S[x]
    SP.append((dt.datetime.strptime(d['at'],'%Y-%m-%dT%H:%M:%SZ').timestamp(), d['w'], {int(k):v for k,v in d['u'].items()}))
pickle.dump({'T':T,'ids':ids,'A':A,'SP':SP,'files':hp}, open('h.pkl','wb'))
print(A.shape, 'cells filled', np.isfinite(A[:,:,0]).mean(), 'gaps>90min', int((np.diff(T)>5400).sum()), 'first', dt.datetime.utcfromtimestamp(T[0]), 'last', dt.datetime.utcfromtimestamp(T[-1]))
