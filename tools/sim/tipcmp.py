import json,re,sys
s=open('/home/claude/wow-field-guide/index.html',encoding='utf-8').read()
d=json.loads(re.search(r'<script type="application/json" id="tc-data">(.*?)</script>',s,re.S).group(1))
S=json.load(open('/home/claude/wowf/sim/wsf/assets/database/tooltips.json'))['spells']
def flat(x):
    if isinstance(x,str): return x
    if isinstance(x,list): return ''.join(flat(y) for y in x)
    if isinstance(x,dict):
        n=x.get('n')
        if isinstance(n,(int,float)): return str(n)
        def base(o):
            if isinstance(o,(int,float)): return o
            if isinstance(o,dict):
                if 'fx' in o: return o['fx'].get('b')
                if 'b' in o: return o['b']
                if 'a' in o:
                    v=[base(q) for q in o['a']]
                    if all(isinstance(q,(int,float)) for q in v):
                        r=v[0]
                        op=o.get('o')
                        if op in('floor','round'): return int(r)
                        for q in v[1:]:
                            r = r*q if op=='*' else r+q if op=='+' else r-q if op=='-' else r/q if op=='/' and q else r
                        return r
                    return v[0] if v else None
            return None
        b=base(n) if n is not None else None
        return '<%s>'%(b if b is not None else '?')
    return str(x)
nums=lambda t:[float(x) for x in re.findall(r'\d+(?:\.\d+)?',t)]
tot=0; bad=[]
for c in d['classes']:
    T=json.load(open('/home/claude/wowf/sim/wsf/ui/sim/talents/trees/%s.json'%c.lower()))
    sim={}
    for tr in T:
        for t in tr['talents']: sim[t['fancyName'].lower().replace('’',"'")]=t
    for t in d['data'][c]['t']:
        k=t[3].lower().replace('’',"'")
        if k not in sim: bad.append((c,t[3],'MISSING','','')); continue
        v=S.get(str(sim[k]['spellId']))
        if not v: bad.append((c,t[3],'no tooltip','','')); continue
        ranks=[flat(x) for x in v.get('x',[])] or [flat(v.get('d',''))]
        last=ranks[-1]; page=t[10]
        # every number at the top rank should appear in the page text
        pn=set(nums(page)); ln=[n for n in nums(last)]
        miss=[n for n in ln if n not in pn]
        if t[4]>1 and len(ranks)>1:
            fn=[n for n in nums(ranks[0])]; miss+= [n for n in fn if n not in pn and n not in miss]
        tot+=1
        if miss: bad.append((c,t[3],miss,page,last))
if __name__=='__main__':
    print(tot,len(bad))
    for b in bad:
        if len(sys.argv)<2 or b[0] in sys.argv[1:]: print('\n%s | %s | %s\n  PAGE: %s\n  NOW:  %s'%b)
