"""Damage a second at each level with the Build tab's plans, for the landscape at the top of Build. The two questing specs fight
alone, one enemy of their own level at a time (solo.py, wsolo.py); Demonology is the average of a 25 second and a two minute
fight while someone else holds the enemy; Restoration is how much one mana bar heals in three minutes. All in gear that fits the
level. Writes climb.json; the numbers go in `climb` in build.js's SPECS, at the levels in LV."""
import json, collections
import enh
enh.GEAR.update({10:dict(str=3,agi=2,int=3,sta=4,spi=2),15:dict(str=5,agi=4,int=7,sta=7,spi=5),20:dict(str=8,agi=6,int=12,sta=11,spi=8,ap=2),25:dict(str=11,agi=8,int=18,sta=15,spi=11,ap=4)})
enh.WEAP.update({10:15444,15:1484,20:15424,25:3822})  # plain two-handers of about 9, 13, 16 and 22 damage a second
import solo, wsolo
from wl import W, J, wrun, TD, runs
from heal import model
LV=[10,12,14,16,18,20,22,24,25,26,28,30,31,32,33,34,35,36,37,38,39,40,42,44,45,46,48,50,52,54,56,58,60]
RES=runs('Shaman',"Improved Healing Wave 5, Mindfulness 3, Tidal Focus 2, Water Shield 1, Tidal Focus 3, Ancestral Healing 1, Mana Tide Totem 1, Tidal Mastery 4, Healing Way 3, Nature's Swiftness 1, Tidal Mastery 1, Purification 5, Riptide 1, Ancestral Healing 2, Healing Focus 3, Thundering Strikes 5, Ancestral Knowledge 5, Restorative Totems 5")
DEM=[TD['Warlock']['t'][x][3] for x in TD['Warlock']['hv']]
out={k:[] for k in ('enh','aff','demo','resto')}
for L in LV:
    out['enh'].append(round(solo.quest(L,{'p':solo.upto_(solo.NEW,L)},6000)['p']['dps'],1))
    out['aff'].append(round(wsolo.quest(L,{'p':(wsolo.upto_(wsolo.NEW,L),wsolo.filler(L))})['p']['dps'],1))
    d=dict(collections.Counter(DEM[:L-9])); f=W(L,d,filler='sp',imm=True,summon='Imp'); R=wrun(L,[J('a',L,f,d,25,1000),J('b',L,f,d,120,300)]); out['demo'].append(round(sum(x['dps'] for x in R)/2,1))
    out['resto'].append(round(model(L,dict(collections.Counter(RES[:L-9])))/1000,1) if L>=40 else 0)
json.dump(dict(lv=LV,**out),open('climb.json','w')); print(json.dumps({k:[round(x) for x in v] for k,v in out.items()}))
