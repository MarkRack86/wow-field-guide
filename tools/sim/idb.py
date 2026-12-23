import json
W='/home/claude/wowf/sim/wsf/assets/database/'
DB=json.load(open(W+'db.json')); IT={i['id']:i for i in DB['items']}
ZN={z['id']:z['name'] for z in DB.get('zones',[])}; NP={n['id']:n for n in DB.get('npcs',[])}
FN={f['id']:f['name'] for f in DB.get('factions',[])} if isinstance(DB.get('factions'),list) else {}
SK={'0':'str','1':'agi','2':'sta','3':'int','4':'heal','5':'sp','6':'arcane','7':'fire','8':'frost','9':'holy','10':'nature','11':'shadow','13':'spi','14':'ap','17':'hit','18':'crit','19':'haste','27':'armor','28':'barmor'}
def st(i):
    o=(i.get('scalingOptions') or {}).get('0') or {}
    return {SK.get(k,'s'+k):v for k,v in (o.get('stats') or {}).items()},o
def dps(i):
    s,o=st(i); 
    if not i.get('weaponSpeed'): return 0
    return (o.get('weaponDamageMin',0)+o.get('weaponDamageMax',0))/2/i['weaponSpeed']
def src(i):
    out=[]
    for s in i.get('sources') or []:
        k=next(iter(s)); v=s[k]
        if k=='drop': out.append('drop: %s (%s)'%((NP.get(v.get('npcId')) or {}).get('name','?'),ZN.get(v.get('zoneId'),v.get('zoneId'))))
        elif k=='quest': out.append('quest: %s [%s] (%s)'%(v.get('name'),{1:'A',2:'H'}.get(v.get('faction'),'both'),ZN.get(v.get('zoneId'),v.get('zoneId'))))
        else: out.append('%s: %s'%(k,json.dumps(v)[:120]))
    return out
def lvl(i): return i.get('reqLvl') or 0
