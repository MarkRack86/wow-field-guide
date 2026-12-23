from bt2 import *
import datetime as dt
from zoneinfo import ZoneInfo
DAY=np.load('d.npz')['DAY']
uk=[dt.datetime.fromtimestamp(x,ZoneInfo('Europe/London')) for x in T]; hr=np.array([d.hour for d in uk])
day=(T//86400).astype(int); days=np.unique(day)
hi=np.full((len(days),nI),np.nan); n=np.zeros(len(days))
for k,d in enumerate(days): m=MIN[day==d]; n[k]=len(m); hi[k]=np.nanmax(m,0)
SQ={}
def sellq(q):
    if q in SQ: return SQ[q]
    out=np.full((nT,nI),np.nan)
    for d in days:
        k=np.where((days<d)&(n>=12))[0][-7:]
        if len(k)<5: continue
        X=hi[k]; c=np.isfinite(X).sum(0); s=np.nanquantile(X,q,0); s[c<5]=np.nan; out[day==d]=s
    SQ[q]=out; return out
# future max of MIN between 1h after entry and H hours after entry (entry one read after the signal)
FM={}
def fmax(H):
    if H in FM: return FM[H]
    M=np.full((nT,nI),np.nan); L=M.copy()
    for t in range(nT-2):
        e=T[t+1]
        if e+H*3600>T[-1]+900: continue
        k=np.where((T>e+60)&(T<=e+H*3600+900))[0]
        if len(k)<H*0.5: continue
        F=MIN[k]; M[t]=np.nanmax(F,0); 
        l=F[-1].copy(); 
        for z in range(len(k)-1,-1,-1): l=np.where(np.isfinite(l),l,F[z])
        L[t]=l
    FM[H]=(M,L); return FM[H]
def run(q,mar,H,vol=100,hours=None,minlvl=50,cap=None,sel=None,ret=False,items=None):
    s=sellq(q); M,L=fmax(H); b=P; nx=np.full((nT,nI),np.nan); nx[:-1]=P[1:]
    gap=np.r_[np.diff(T)<=5400,False][:,None]
    c=(s*0.95-b>=mar*b)&(DAY>=vol)&(QTY>=20)&(b>=minlvl)&(vb[None,:]>b)&gap&(nx<=b*1.1)&np.isfinite(M)
    if cap: c&=(s*0.95-b<=cap*b)
    if hours is not None: c&=np.isin(hr,hours)[:,None]
    if items is not None: c&=items[None,:]
    h=(M>=s); px=np.where(h,s,L); r=px*0.95/nx-1
    # one entry per item per 24 reads
    keep=np.zeros_like(c)
    for j in np.where(c.any(0))[0]:
        l=-99
        for t in np.where(c[:,j])[0]:
            if t-l>=24: keep[t,j]=True; l=t
    R=r[keep]; Hh=h[keep]
    if ret: return keep,r,h,s,nx
    return dict(n=len(R),hit=round(Hh.mean(),2),profit=round((R>0).mean(),2),med=round(np.median(R),2),mean=round(R.mean(),2),p10=round(np.quantile(R,.1),2),miss=round(R[~Hh].mean(),2) if (~Hh).any() else None)
if __name__=='__main__':
    allh=None; eve=[20,21,22,23]; mor=[5,6]; mid=[8,9,10,11,12]
    for nm_,hrs in (('any hour',None),('8-11pm',eve),('5-6am',mor),('8am-1pm',mid)):
        for q,mar in ((0.1,0.15),(0.1,0.3),(0.25,0.3)):
            for H in (24,48): print(nm_,'q',q,'margin',mar,'H',H,run(q,mar,H,hours=hrs))
    half=nT//2
