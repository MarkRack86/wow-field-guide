import pickle, json, numpy as np, warnings
warnings.filterwarnings('ignore')
D=pickle.load(open('h.pkl','rb')); T,ids,A,SP=D['T'],D['ids'],D['A'],D['SP']; TB=json.load(open('tables.json'))
NM={int(k):v for k,v in TB['NAMES'].items()}; SELL={int(k):v for k,v in TB['SELL'].items()}; VB={int(k):v for k,v in TB['VBUY'].items()}
Z=np.load('u.npz'); UMIN,UP,UMED,P=Z['UMIN'],Z['UP'],Z['UMED'],Z['P']
MIN,MED,QTY,P20,NMIN=[A[:,:,k] for k in range(5)]
nT,nI=MIN.shape
sell=np.array([SELL.get(i,0) for i in ids],float); vb=np.array([VB.get(i,np.inf) for i in ids])
ix={i:k for k,i in enumerate(ids)}
# sold units per hour matrix aligned to T (speed doc at == snapshot time)
S=np.full((nT,nI),np.nan); st={round(a):k for k,(a,w,u) in enumerate(SP)}
for t in range(nT):
    k=st.get(round(T[t]))
    if k is None: continue
    a,w,u=SP[k]; S[t]=0
    for i,v in u.items():
        if i in ix: S[t,ix[i]]=v*60/w
print('speed aligned', np.isfinite(S[:,0]).mean().round(3))
np.savez('s.npz',S=S)
# rolling daily sales (units/day) over the previous 24 samples
def roll(X,n=24):
    out=np.full_like(X,np.nan)
    for t in range(nT):
        a=X[max(0,t-n+1):t+1]; c=np.isfinite(a).sum(0); m=np.nanmean(a,0)*24; m[c<4]=np.nan; out[t]=m
    return out
DAY=roll(S); np.savez('d.npz',DAY=DAY)
def fut(X,t,hrs):
    k=np.where((T>T[t]+60)&(T<=T[t]+hrs*3600+900))[0]; return X[k]
def events(th=0.6,medok=0.8,mind=0,uq=0):
    ev=[]
    for t in range(nT):
        c=(MIN[t]<=th*UMIN[t])&(vb>MIN[t])
        c&=~(MED[t]<medok*UMED[t])
        exitp=np.maximum(UMIN[t]*0.95,sell); gain=exitp-MIN[t]; take=np.minimum(NMIN[t],20)
        c&=(gain>=3)&(gain*take>=100)
        for j in np.where(c)[0]: ev.append((t,j))
    return ev
if __name__=='__main__':
    ev=events()
    print('events (item-hours)', len(ev))
    # distinct episodes: first hour of a run
    first=[]; seen={}
    for t,j in ev:
        if seen.get(j,-9)<t-1: first.append((t,j))
        seen[j]=t
    print('episodes', len(first))
    # persistence to next snapshot
    pers=[]; 
    for t,j in ev:
        if t+1<nT and T[t+1]-T[t]<5400: pers.append(np.nansum([0, NMIN[t+1,j]]) if False else (MIN[t+1,j]<=MIN[t,j]*1.02))
    print('still that cheap an hour later: %.2f'%np.mean(pers))
    pers2=[ (MIN[t+1,j]<=MIN[t,j]*1.02) for t,j in first if t+1<nT and T[t+1]-T[t]<5400]
    print('  for the first hour of an episode: %.2f'%np.mean(pers2))
    for name,EV in (('all',ev),('first',first)):
        for H in (12,24,48,72):
            for tgt in (0.8,0.9,1.0):
                r=[];ok=[]
                for t,j in EV:
                    if T[t]+H*3600>T[-1]: continue
                    f=fut(MIN,t,H)[:,j]
                    if not np.isfinite(f).any(): continue
                    s=UMIN[t,j]*tgt; hit=np.nanmax(f)>=s
                    last=f[np.isfinite(f)][-1]
                    px=s if hit else last
                    r.append((px*0.95-MIN[t,j])/MIN[t,j]); ok.append(hit)
                print(name,'H',H,'target %.1f x usual'%tgt,'n',len(r),'hit %.2f'%np.mean(ok),'mean ret %.2f median %.2f'%(np.mean(r),np.median(r)))
