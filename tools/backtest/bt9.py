from bt6 import *
s=sellq(0.1); M,L=fmax(48); nx=np.full((nT,nI),np.nan); nx[:-1]=P[1:]; gap=np.r_[np.diff(T)<=5400,False][:,None]
mar=s*0.95/P-1
base=(mar>=0.15)&(DAY>=100)&(QTY>=20)&(P>=50)&(vb[None,:]>P)&gap&(nx<=P*1.1)&np.isfinite(M)
h=(M>=s); px=np.where(h,s,L); r=px*0.95/nx-1
# yesterday's high against the target
yh=np.full((nT,nI),np.nan)
for k,d in enumerate(days):
    if k and n[k-1]>=12: yh[day==d]=hi[k-1]
us=np.full((nT,nI),np.nan)
for k,d in enumerate(days):
    q=np.where((days<d)&(n>=12))[0][-7:]
    if len(q)>=3: us[day==d]=np.nanmedian(np.stack([np.nanmedian(P[day==days[z]],0) for z in q]),0)
ratio=P/us
def rep(name,c):
    keep=np.zeros_like(c)
    for j in np.where(c.any(0))[0]:
        l=-99
        for t in np.where(c[:,j])[0]:
            if t-l>=24: keep[t,j]=True; l=t
    R=r[keep]; 
    if len(R)<15: print(name,'n',len(R)); return
    print('%-34s n %4d  reached %.2f  made money %.2f  median %+.2f  worst tenth %+.2f'%(name,len(R),h[keep].mean(),(R>0).mean(),np.median(R),np.quantile(R,.1)))
for a,b in ((.15,.3),(.3,.6),(.6,1),(1,2),(2,99)): rep('gain %.2f-%.2f'%(a,b),base&(mar>=a)&(mar<b))
for a,b in ((0,.5),(.5,.7),(.7,.85),(.85,1.2),(1.2,9)): rep('price/usual %.2f-%.2f'%(a,b),base&(ratio>=a)&(ratio<b))
rep('yesterday reached target',base&(yh>=s)); rep('yesterday did not',base&(yh<s))
sup=QTY/DAY
for a,b in ((0,.5),(.5,1),(1,3),(3,10),(10,1e9)): rep('listed / day %.1f-%.1f'%(a,b),base&(sup>=a)&(sup<b))
rep('all',base)
# last two weeks only
late=(T>T[-1]-14*86400)[:,None]
rep('last two weeks',base&late); rep('last 2w, yesterday reached',base&late&(yh>=s)); rep('last 2w, not',base&late&(yh<s))
for a,b in ((.15,.3),(.3,.6),(.6,1),(1,2),(2,99)): rep('last 2w gain %.2f-%.2f'%(a,b),base&late&(mar>=a)&(mar<b))
