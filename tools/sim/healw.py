import heal
from heal import *
R=runs('Shaman','Improved Healing Wave 5, Mindfulness 3, Tidal Focus 2, Water Shield 1, Tidal Focus 3, Ancestral Healing 1, Mana Tide Totem 1, Tidal Mastery 4, Healing Way 3, Nature\'s Swiftness 1, Tidal Mastery 1, Purification 5, Riptide 1, Ancestral Healing 2, Thundering Strikes 5, Ancestral Knowledge 5, Restorative Totems 5, Healing Focus 3')
print(legal('Shaman',R),len(R))
for L in (30,40,50,60):
    t=dict(collections.Counter(R[:L-9])); I,S,H=heal.ST[L]
    def m(i,s,h):
        heal.ST[L]=(i,s,h); v=model(L,t); heal.ST[L]=(I,S,H); return v
    b=m(I,S,H); dh=(m(I,S,H+20)-b)/20; di=(m(I+20,S,H)-b)/20; ds=(m(I,S+20,H)-b)/20
    # mp5: 36 mana over the fight; crit: through Tidal Mastery's effect
    t2=dict(t); t2['Tidal Mastery']=t2.get('Tidal Mastery',0)+1; dc=model(L,t2)-b
    d=model(L,t,detail=True); mana=d[3]; dm=.7*d[0]/mana*36
    print('L%d'%L,'heal 1.00 int %.2f spi %.2f crit%% %.2f mp5 %.2f'%(di/dh,ds/dh,dc/dh,dm/dh),'| pool %.0f HW %s'%(d[4],{k:round(v,2) if isinstance(v,float) else v for k,v in d[2]['Healing Wave'].items()}), {k:round(v['hpm'],2) for k,v in d[2].items()})
