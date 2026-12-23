from apl import *
import sys, time, pickle
def rk(L):
    names=('ShadowBolt','Corruption','BaneOfAgony','Immolate','LifeTap','DrainLife','DrainSoul','SiphonLife','SearingPain','Shadowburn','Conflagrate','CurseOfTheElements','DeathCoil','SoulFire','Incinerate')
    return {n:top(WL,n,L) for n in names}
SHOOT={'spellId':{'spellId':5019}}
def shoot(cond=None):
    a={'castSpell':SHOOT}
    if cond: a['condition']=cond
    return {'action':a}
def W(L,tal,filler='sb',corr=True,agony=True,imm=False,siphon=True,wrack=True,cote=False,nf=True,tap=20,summon='Voidwalker',conf=False,sbcap=0,fight=25,mana_floor=None,armor='DemonArmor',sac='NoSummon',race='RaceTroll',path=None,shards=6,burn=False,imin=6,brand=None):
    r=rk(L); t=tal; p=[]
    if L>=30 and t.get('Amplify Curse') : p.append({'action':{'autocastOtherCooldowns':{}}})
    else: p.append({'action':{'autocastOtherCooldowns':{}}})
    if cote and r['CurseOfTheElements'] : p.append(cast(r['CurseOfTheElements'],AND(NOT({'auraIsActive':{'sourceUnit':{'type':'Target'},'auraId':{'spellId':r['CurseOfTheElements']}}}),left('OpGe',20))))
    if t.get('Demonic Brand') and r['SearingPain'] and L>=26 and brand is not False:
        p.append(cast(r['SearingPain'],AND(NOT({'auraIsActive':{'sourceUnit':{'type':'Target'},'auraId':{'spellId':1293696},'includeReactionTime':True}}),left('OpGe',5))))
    if corr and r['Corruption']: p.append(cast(r['Corruption'],AND(NOT(dot(r['Corruption'])),left('OpGe',9))))
    if agony and r['BaneOfAgony']: p.append(cast(r['BaneOfAgony'],AND(NOT(dot(r['BaneOfAgony'])),left('OpGe',12))))
    if siphon and t.get('Siphon Life'): p.append(cast(r['SiphonLife'],AND(NOT(dot(r['SiphonLife'])),left('OpGe',15))))
    if imm and r['Immolate']: p.append(cast(r['Immolate'],AND(NOT(dot(r['Immolate'])),left('OpGe',imin))))
    if conf and t.get('Conflagrate'): p.append(cast(r['Conflagrate']))
    if nf and t.get('Nightfall'): p.append(cast(r['ShadowBolt'],AND({'auraIsKnown':{'auraId':{'spellId':17941}}},{'auraIsActive':{'auraId':{'spellId':17941},'includeReactionTime':True}})))
    if burn and t.get('Shadowburn'): p.append(cast(r['Shadowburn'],left('OpLt',5)))
    if tap and r['LifeTap']: p.append(cast(r['LifeTap'],AND(mana('OpLt',tap),left('OpGe',4))))
    if filler=='wrack' and t.get('Wrack'): p.append(cast(1316697))
    if filler=='sb': p.append(cast(r['ShadowBolt'],mana('OpGe',mana_floor or 0) if mana_floor else None))
    if filler=='inc': p.append(cast(r['Incinerate']))
    if filler=='sp': p.append(cast(r['SearingPain']))
    if filler=='dl': p.append(cast(r['DrainLife'] or r['DrainSoul']))
    if filler=='ds': p.append(cast(r['DrainSoul']))
    if filler=='wand': p.append(shoot())
    if t.get('Demonic Pact') and sac=='NoSummon': sac='Imp' if summon!='Imp' else 'Succubus'
    d={'apiVersion':2,'player':{'apiVersion':2,'name':'P','race':race,'class':'ClassWarlock','equipment':{'items':[]},'consumables':{},'buffs':{},
       'warlock':{'options':{'classOptions':{'summon':summon,'armor':armor,'sacrificedDemon':sac,'soulShards':shards}}},'distanceFromTarget':20,'reactionTimeMs':100,
       'rotation':{'type':'TypeAPL','prepullActions':[{'action':{'petAttack':{}},'doAtValue':{'const':{'val':'-1s'}}}],'priorityList':p}},'raidBuffs':{},'partyBuffs':{},'debuffs':{}}
    path=path or 'w/%s.json'%abs(hash(json.dumps(d,sort_keys=True))); os.makedirs('w',exist_ok=True)
    json.dump(d,open(path,'w')); return path
WG={11:dict(int=5,sta=5,spi=4),14:dict(int=8,sta=8,spi=6,sp=1),20:dict(int=14,sta=14,spi=9,sp=5),25:dict(int=22,sta=20,spi=12,sp=10),30:dict(int=30,sta=28,spi=16,sp=17),35:dict(int=40,sta=36,spi=18,sp=26),
    40:dict(int=50,sta=46,spi=22,sp=36),45:dict(int=62,sta=58,spi=25,sp=50),50:dict(int=75,sta=72,spi=28,sp=66),55:dict(int=92,sta=92,spi=30,sp=90),60:dict(int=112,sta=118,spi=34,sp=135,crit=14,hit=10)}
WANDS={11:11287,13:11288,18:5243,23:7001,30:7708,37:10766,43:274655,47:276735,51:12605,55:13396}
def wg(L): return WG[max([x for x in WG if x<=L] or [11])]
def wand(L): return WANDS[max([x for x in WANDS if x<=L] or [11])]
def wrun(L,jobs):
    e=dict(os.environ,SIM_LEVEL=str(L)); inp='\n'.join(json.dumps(j) for j in jobs)
    r=subprocess.run([D+'bin/lvlw'],input=inp,capture_output=True,text=True,env=e)
    if r.returncode: print(r.stderr[-2500:])
    return [json.loads(x) for x in r.stdout.splitlines() if x.startswith('{')]
def J(name,L,f,tal,dur=25,iters=1500,**kw):
    return dict(name=name,file=f,talents=tstr('Warlock',tal),stats=kw.pop('stats',wg(L)),gear={'Ranged':kw.pop('wand',wand(L))},dur=dur,iters=iters,**kw)
