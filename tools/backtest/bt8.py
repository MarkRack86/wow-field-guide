from bt6 import *
RX=TB['RX']; CR={int(k):v for k,v in TB['CR'].items()}
s10=sellq(0.1); s25=sellq(0.25); M,L=fmax(48)
def unit(i):
    v=VB.get(i,np.inf); p=P[:,ix[i]] if i in ix else np.full(nT,np.nan)
    if np.isfinite(v): return np.where(np.isfinite(p),np.minimum(p,v),v)
    return p
rows=[]
gap=np.r_[np.diff(T)<=5400,False]
import collections
agg=collections.defaultdict(list); per=collections.defaultdict(list)
for rid,r in RX.items():
    prod=r[2]; 
    if prod not in ix: continue
    j=ix[prod]; y=r[3]; cost=np.zeros(nT)
    for i,c in r[4]: cost=cost+unit(i)*c
    nxc=np.full(nT,np.nan); nxc[:-1]=cost[1:]
    naive=P[:,j]*0.95*y-cost   # what the page shows today (today's price)
    tgt=s10[:,j]*0.95*y-cost
    ok=gap&np.isfinite(cost)&np.isfinite(M[:,j])&(DAY[:,j]>=20)
    for name,sig,sell_at in (('page: today\'s price',naive,P[:,j]),('range: reached most days',tgt,s10[:,j])):
        c=ok&(sig>=0.1*cost)&(sig>=100)
        l=-99
        for t in np.where(c)[0]:
            if t-l<24: continue
            l=t; h=M[t,j]>=sell_at[t]; px=sell_at[t] if h else L[t,j]
            prof=max(px*0.95,SELL.get(prod,0))*y-nxc[t]
            agg[name].append((h,prof/nxc[t],prof,sig[t])); per[(name,rid)].append(prof)
for k,v in agg.items():
    a=np.array(v,float); print(k,'n',len(a),'sold at the price %.2f'%a[:,0].mean(),'profit %.2f'%(a[:,2]>0).mean(),'median return %.2f'%np.median(a[:,1]),'mean profit %.0fc'%a[:,2].mean(),'median %.0fc'%np.median(a[:,2]),'median promised %.0fc'%np.median(a[:,3]))
for name in agg:
    L2=sorted(((np.median(v),len(v),RX[rid][0],RX[rid][1]) for (n_,rid),v in per.items() if n_==name and len(v)>=5),reverse=True)
    print(name,[(n,p,k,int(m)) for m,k,n,p in L2[:14]])
# conversions 3 lesser <-> 1 greater
for a,b in ((10938,10939),(10998,11082),(11134,11135),(11174,11175),(16202,16203)):
    if a in ix and b in ix:
        pa,pb=P[:,ix[a]],P[:,ix[b]]; mn=MIN[:,ix[a]],MIN[:,ix[b]]
        up=mn[1]*0.95/(3*pa)-1; dn=3*mn[0]*0.95/pb-1
        print(NM.get(a),'->',NM.get(b),'up>10%%: %.2f of reads, down>10%%: %.2f, now up %.2f down %.2f'%(np.nanmean(up>.1),np.nanmean(dn>.1),up[-1],dn[-1]))
