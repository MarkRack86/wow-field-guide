from enh import *
P={}
P['App now']='Thundering Strikes 5, Mental Dexterity 3, Improved Lightning Shield 2, Elemental Weapons 3, Shamanistic Focus 1, Improved Lightning Shield 1, Stormstrike 1, Improved Ghost Wolf 2, Flurry 2, Improved Stormstrike 2, Flurry 3, Maelstrom Weapon 1, Mental Quickness 2, Spirit Weapons 1, Maelstrom Weapon 1, Rage of the Farseer 1, Maelstrom Weapon 3, Tidal Focus 5, Mindfulness 3, Concussion 5, Elemental Devastation 3, Call of Flame 1'
P['Nicktew-ish']='Thundering Strikes 5, Mental Dexterity 3, Improved Lightning Shield 2, Elemental Weapons 3, Shamanistic Focus 1, Improved Lightning Shield 1, Stormstrike 1, Improved Ghost Wolf 2, Flurry 4, Improved Stormstrike 2, Spirit Weapons 1, Maelstrom Weapon 1, Tidal Focus 5, Mindfulness 3, Flurry 1, Mental Quickness 2, Maelstrom Weapon 4, Rage of the Farseer 1, Concussion 5, Elemental Devastation 3, Call of Flame 1'
P['Quickness first']='Thundering Strikes 5, Mental Dexterity 3, Improved Lightning Shield 2, Elemental Weapons 3, Shamanistic Focus 1, Improved Lightning Shield 1, Stormstrike 1, Improved Ghost Wolf 2, Flurry 2, Improved Stormstrike 2, Spirit Weapons 1, Mental Quickness 2, Maelstrom Weapon 5, Rage of the Farseer 1, Flurry 3, Tidal Focus 5, Mindfulness 3, Concussion 5, Elemental Devastation 3, Call of Flame 1'
P['Focus before Maelstrom']='Thundering Strikes 5, Mental Dexterity 3, Improved Lightning Shield 2, Elemental Weapons 3, Shamanistic Focus 1, Improved Lightning Shield 1, Stormstrike 1, Improved Ghost Wolf 2, Flurry 2, Improved Stormstrike 2, Spirit Weapons 1, Tidal Focus 5, Mental Quickness 2, Maelstrom Weapon 5, Rage of the Farseer 1, Flurry 3, Mindfulness 3, Concussion 5, Elemental Devastation 3, Call of Flame 1'
if __name__=='__main__':
    S={k:runs('Shaman',v) for k,v in P.items()}
    for k,s in S.items(): print(k,len(s),legal('Shaman',s))
    for L in (32,34,36,38,40,42,44,46,48,50,55,60):
        T={k:upto('Shaman',s,L-9) for k,s in S.items()}
        R=score(L,T,n1=4000,n2=1200); b=R['App now'][0]
        print('L%d'%L,' | '.join('%s %.1f (%+.1f%%)'%(k,v[0],100*(v[0]/b-1)) for k,v in R.items()))
