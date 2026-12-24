"""Damage a second at each level with the Build tab's plans, for the landscape at the top of Build: the average of a 25 second and
a two minute fight, in gear that fits the level. For Restoration, how much one mana bar heals. Writes climb.json; the numbers go in
`climb` in build.js's SPECS, at the levels in LV."""
import json, collections, sys
from weights import PLAN
import enh
from enh import *
from cmp import S as WS
from wl import W, J, wrun, wg, wand
from heal import model
src=open('/home/claude/wow-field-guide/gear-data.js').read(); i=src.index('WOWF_GEAR'); G=json.JSONDecoder().raw_decode(src[src.index('{',i):])[0]
enh.GEAR.update({10:dict(str=3,agi=2,int=3,sta=4,spi=2),15:dict(str=5,agi=4,int=7,sta=7,spi=5),20:dict(str=8,agi=6,int=12,sta=11,spi=8,ap=2),25:dict(str=11,agi=8,int=18,sta=15,spi=11,ap=4)})
from idb import IT, dps as idps
enh.WEAP.update({10:15444,15:1484,20:15424,25:3822})  # plain two-handers of about 9, 13, 16 and 22 damage a second
print({k:(v,IT.get(v,{}).get('name'),round(idps(IT[v]),1) if v in IT else None) for k,v in sorted(enh.WEAP.items()) if v},file=sys.stderr)
def tal(cls,seq,L):
    c=collections.Counter(seq[:L-9]); t=TD[cls]['t']; return '-'.join(''.join(str(c.get(x[3],0)) for x in t if x[0]==k) for k in range(3))
out={'enh':[],'aff':[],'demo':[],'resto':[]}
from apl import *
RESTO=[TD['Shaman']['t'][k][3] for k in TD['Shaman']['hv']]
for L in [10,12,14,16,18,20,22,24,25,26,28,30,31,32,33,34,35,36,37,38,39,40,42,44,46,48,50,52,54,56,58,60]:
    imb='WindfuryWeapon' if L>=30 else 'RockbiterWeapon'
    try:
        r=enh.score(L,{'p':tal('Shaman',PLAN,L)},imb=imb,n1=1500,n2=400); out['enh'].append((L,round(r['p'][0],1)))
    except Exception as e: print('enh',L,repr(e)[:200],file=sys.stderr)
    if L>=40:
        t=dict(collections.Counter(RESTO[:L-9])); m=model(L,t); out['resto'].append((L,round(m[0] if isinstance(m,tuple) else m)))
    for k,seq,kw in (('aff',[TD['Warlock']['t'][x][3] for x in TD['Warlock']['lv']],None),('demo',[TD['Warlock']['t'][x][3] for x in TD['Warlock']['hv']],None)):
        d=dict(collections.Counter(seq[:L-9]))
        if k=='aff': kw=dict(filler='wrack' if d.get('Wrack') else 'wand',summon='Succubus' if L>=20 else 'Voidwalker')
        else: kw=dict(filler='sp',imm=True,summon='Imp')
        try:
            f=W(L,d,**kw); R=wrun(L,[J('a',L,f,d,25,1000),J('b',L,f,d,120,300)]); out[k].append((L,round(sum(x['dps'] for x in R)/2,1)))
        except Exception as e: print(k,L,repr(e)[:200],file=sys.stderr)
    print(L,{k:(v[-1] if v else None) for k,v in out.items()},flush=True)
json.dump(out,open('climb.json','w'))
