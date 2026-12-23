from wbeam import *
tag=sys.argv[1]; k={'aff':0,'demo':1,'dest':2}[tag]
skip=set(UTIL)
if tag=='demo': skip-={'Demonic Sacrifice','Decimation'}; skip|={'Improved Sayaad'} if False else set()
# spend only in the main tree until its last talent at 40
def only(L,x,d): return x[0]==k if L<=40 else True
start={'Improved Corruption':1}
if tag!='aff':
    # Dexxis would need a respec (or start fresh): begin with an empty tree
    start={}
bm=beam(start,11 if tag=='aff' else 10,60 if len(sys.argv)<3 else int(sys.argv[2]),W_=8,only=only,tag=tag,skip=skip)
for t,s,p in bm[:3]: print(round(t,3),p)
