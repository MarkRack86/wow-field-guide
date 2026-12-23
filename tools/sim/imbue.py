from rotgrid import *
from idb import IT, dps as wdps
def wsp(i): return IT[i]['weaponSpeed']
for L,ws in ((30,[5322,9449,12249,6687,3855]),(40,[271801,9449,6327,7717]),(50,[279480,271801,11907]),(60,[18420,11907,12784] if 12784 in IT else [18420,11907])):
    tal=dict(collections.Counter(PLAN[:L-9])); o=(['ls']+(['lb5'] if tal.get('Maelstrom Weapon') else [])+['ss','fs','es','st']); J=[]
    ws=[w for w in ws if w in IT]
    for im in ('WindfuryWeapon','FlametongueWeapon','RockbiterWeapon','FrostbrandWeapon'):
        f=build(L,o,im)
        for w in ws:
            for du,wt_,n in DW: J.append(dict(name='%d|%s|%d'%(w,im[:4],du),file=f,talents=tstr('Shaman',tal),stats=gear(L),weapon=w,dur=du,iters=int(n/2),hits=True))
    R={r['name']:r['dps'] for r in run(L,J)}
    for w in ws: print('L%d %-28s speed %.1f dps %.1f |'%(L,IT[w]['name'],wsp(w),wdps(IT[w])),' '.join('%s %.0f'%(im,sum(wt_*R['%d|%s|%d'%(w,im,du)] for du,wt_,n in DW)) for im in ('Wind','Flam','Rock','Fros')))
