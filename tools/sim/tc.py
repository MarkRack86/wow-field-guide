import json, re, sys
s = open('/home/claude/wow-field-guide/index.html', encoding='utf-8').read()
m = re.search(r'<script type="application/json" id="tc-data">(.*?)</script>', s, re.S)
D = json.loads(m.group(1))
def runs(d, key):
    out=[]; cnt={}
    for k,i in enumerate(d[key]):
        cnt[i]=cnt.get(i,0)+1
        lv=k+10
        if out and out[-1][0]==i and out[-1][2]==lv-1: out[-1][2]=lv; out[-1][3]=cnt[i]
        else: out.append([i,lv,lv,cnt[i]])
    return ', '.join('%s %s %d/%d' % (('%d'%a if a==b else '%d-%d'%(a,b)), d['t'][i][3], r, d['t'][i][4]) for i,a,b,r in out)
if __name__ == '__main__':
    print(D.keys(), D['meta'], D['classes'])
    for c in ('Shaman','Warlock'):
        d = D['data'][c]
        print('\n====', c, [k for k in d.keys()], d['trees'])
        for key in ('lv','hv','lvR'):
            if key in d and isinstance(d[key], list) and d[key]:
                sp=[0,0,0]
                for i in d[key]: sp[d['t'][i][0]]+=1
                print('--', key, len(d[key]), sp, d.get(key+'Spec'), '|', d.get(key+'Note'))
                print(runs(d,key))
        for i,t in enumerate(d['t']):
            print(i, t[0], t[1], t[2], '|', t[3], t[4], 'req', t[5], t[6], '|', json.dumps(t[7:], ensure_ascii=False)[:700])
