from beam import *
def climb(L,start,label,kw={},rounds=8,scale=1.5):
    cur=dict(start); t=[x[3] for x in TD['Shaman']['t'] if x[3] not in SKIP]; mx={x[3]:x[4] for x in TD['Shaman']['t']}
    fixed={'Improved Ghost Wolf'}
    for rd in range(rounds):
        c={frozenset(cur.items()):'(now)'}
        for a in list(cur):
            if a in fixed: continue
            for b in t:
                if a==b or b in fixed: continue
                for n in (1,2,3,5):
                    if cur[a]<n or cur.get(b,0)+n>mx[b]: continue
                    d=dict(cur); d[a]-=n; d[b]=d.get(b,0)+n; d={k:v for k,v in d.items() if v}
                    if ok(d): c.setdefault(frozenset(d.items()),'%s-%d > %s+%d'%(a,n,b,n))
        keys=list(c); sc=multi(L,keys,kw,scale=scale); base=sc[keys.index(frozenset(cur.items()))]
        o=sorted(zip(sc,keys),key=lambda x:-x[0])
        # confirm the top five with more runs
        top5=[k for _,k in o[:6]]+[frozenset(cur.items())]; s2=multi(L,top5,kw,scale=scale*6); b2=s2[-1]
        i=max(range(len(top5)),key=lambda i:s2[i])
        print(label,'round',rd,len(keys),'base %.1f'%b2,'|',' ; '.join('%s %+.2f%%'%(c[k],100*(v/b2-1)) for k,v in list(zip(top5,s2))[:6]),flush=True)
        if s2[i]<b2*1.0015: break
        cur=dict(top5[i])
    print(label,'FINAL',{k:v for k,v in cur.items()},[sum(v for k,v in cur.items() if [x for x in TD['Shaman']['t'] if x[3]==k][0][0]==tr) for tr in (0,1,2)]); return cur
if __name__=='__main__':
    from plans_enh import P
    A=collections.Counter(runs('Shaman',P['App now']))
    climb(60,A,'60 from app')
