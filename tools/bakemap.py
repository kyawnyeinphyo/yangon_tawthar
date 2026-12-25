# OpenStreetMap extracts -> compact game map (decimetre ints). usage: python3 tools/bakemap.py <osm dir> public/map.json.gz
import json,gzip,sys,math,collections
D,O=sys.argv[1:3];LA0,LO0=16.77443,96.15872;KX=111320*math.cos(math.radians(16.81));KZ=110600
BX=(-3350,2500);BZ=(-8600,1000)
load=lambda n:json.load(open(f'{D}/{n}.json'))['elements']
pt=lambda g:((g['lon']-LO0)*KX,-(g['lat']-LA0)*KZ)
def simp(p,e):
    if len(p)<3:return p
    a,b=p[0],p[-1];dx,dz=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dz);m,k=0,0
    for i in range(1,len(p)-1):
        q=p[i];d=abs((q[0]-a[0])*dz-(q[1]-a[1])*dx)/L if L>1e-6 else math.hypot(q[0]-a[0],q[1]-a[1])
        if d>m:m,k=d,i
    return simp(p[:k+1],e)[:-1]+simp(p[k:],e) if m>e else [a,b]
def ring(p,e):
    if p[0]==p[-1]:p=p[:-1]
    if len(p)<4:return p
    k=max(range(len(p)),key=lambda i:math.hypot(p[i][0]-p[0][0],p[i][1]-p[0][1]))
    return simp(p[:k+1],e)[:-1]+simp(p[k:]+[p[0]],e)[:-1]
area=lambda q:sum(q[i-1][0]*q[i][1]-q[i][0]*q[i-1][1] for i in range(len(q)))/2
def rings(x):
    if x['type']=='way':return [[pt(g) for g in x['geometry']]] if 'geometry' in x else []
    segs=[[pt(g) for g in m['geometry']] for m in x.get('members',[]) if m.get('role')!='inner' and 'geometry' in m];out=[]
    while segs:
        c=segs.pop(0);go=True
        while go and math.dist(c[0],c[-1])>.5:
            go=False
            for i,s in enumerate(segs):
                if math.dist(s[0],c[-1])<.5:c+=s[1:]
                elif math.dist(s[-1],c[-1])<.5:c+=s[::-1][1:]
                else:continue
                segs.pop(i);go=True;break
        out.append(c)
    return out
I=lambda p:[round(v*10) for q in p for v in q]
W=dict(trunk=17,primary=15,secondary=12,tertiary=9.5,unclassified=7,residential=6,trunk_link=7,primary_link=7,secondary_link=7,tertiary_link=6)
key2=lambda p:(round(p[0]*10),round(p[1]*10))
use=collections.Counter(key2(pt(g)) for x in load('roads') if x['tags']['highway'] in W for g in x['geometry'])
names,ni=[],{};roads=[];svc=0
for x in load('roads'):
    t=x['tags'];h=t['highway']
    if h not in W:continue
    g=[pt(g) for g in x['geometry']];ks=[i for i in range(len(g)) if i in(0,len(g)-1) or use[key2(g[i])]>1];p=[g[0]]
    for i,j in zip(ks,ks[1:]):p+=simp(g[i:j+1],.35)[1:]
    w=W[h];ow=1 if t.get('oneway')=='yes' or t.get('junction')=='roundabout' else 0
    if ow and h in('trunk','primary','secondary'):w-=3
    n=t.get('name:en') or t.get('name') or ''
    if n not in ni:ni[n]=len(names);names.append(n)
    cur=[]
    for q in p:
        if BX[0]<q[0]<BX[1] and BZ[0]<q[1]<BZ[1]:cur.append(q)
        else:
            if len(cur)>1:roads.append((w,ow,ni[n],cur))
            cur=[]
    if len(cur)>1:roads.append((w,ow,ni[n],cur))
G=collections.defaultdict(list)
for w,ow,n,p in roads:
    for a,b in zip(p,p[1:]):
        L=math.dist(a,b);s=set()
        for k in range(int(L/12)+2):
            t=min(1,k*12/max(L,.01));s.add((int((a[0]+(b[0]-a[0])*t)//24),int((a[1]+(b[1]-a[1])*t)//24)))
        for c in s:G[c].append((a,b,w))
def near(x,z,R=1):
    m=(1e9,0,0,0);cx,cz=int(x//24),int(z//24)
    for i in range(-R,R+1):
        for j in range(-R,R+1):
            for a,b,w in G.get((cx+i,cz+j),()):
                dx,dz=b[0]-a[0],b[1]-a[1];t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz or 1)));px,pz=a[0]+t*dx,a[1]+t*dz;d=math.hypot(x-px,z-pz)-w/2
                if d<m[0]:m=(d,px,pz,w)
    return m
# hand-built landmark footprints: OSM buildings here are replaced
LM=[(5,6.6,36),(-960,-2650,190)]
hall=json.load(open(sys.argv[3])) if len(sys.argv)>3 else None
def inpoly(x,z,q):
    r=False
    for i in range(len(q)):
        a,b=q[i-1],q[i]
        if (a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]:r=not r
    return r
key=[hall['hall'],hall['court'],hall['church']] if hall else []
B=[];drop=0;occ=collections.Counter();seen=set()
for f in('b1','b2','b3'):
    for x in load(f):
        if (x['type'],x['id']) in seen:continue
        seen.add((x['type'],x['id']))
        for r in rings(x):
            if len(r)<4:continue
            q=ring(r,.6);A=abs(area(q)) if len(q)>2 else 0
            if A<18:continue
            cx=sum(p[0] for p in q)/len(q);cz=sum(p[1] for p in q)/len(q)
            if not(BX[0]<cx<BX[1] and BZ[0]<cz<BZ[1]) or any(math.hypot(cx-a,cz-b)<c for a,b,c in LM) or any(inpoly(cx,cz,k) for k in key):continue
            if near(cx,cz)[0]<.5:drop+=1;continue
            o=[]
            for p in q:
                d,px,pz,w=near(*p)
                if d<1.6:
                    dx,dz=cx-px,cz-pz;L=math.hypot(p[0]-px,p[1]-pz)
                    ux,uz=((p[0]-px)/L,(p[1]-pz)/L) if L>.6 and (p[0]-px)*dx+(p[1]-pz)*dz>0 else (dx/math.hypot(dx,dz),dz/math.hypot(dx,dz))
                    p=(px+ux*(w/2+1.7),pz+uz*(w/2+1.7))
                o.append(p)
            if abs(area(o))<14:drop+=1;continue
            t=x['tags'];lv=t.get('building:levels','0')
            try:lv=int(float(lv.split(';')[0]))
            except:lv=0
            B.append((lv,o));occ[(int(cx//60),int(cz//60))]+=1
areas=[];places=[]
for x in load('area'):
    t=x['tags'];n=t.get('name:en') or t.get('name') or ''
    if x['type']=='node':continue
    k='w' if t.get('natural')=='water' or t.get('waterway')=='riverbank' else 'p' if t.get('leisure') in('park','pitch','garden','golf_course','playground','recreation_ground','stadium') or t.get('tourism')=='zoo' else 'l' if t.get('railway')=='rail' else None
    if not k:continue
    for r in rings(x):
        if k=='l':
            p=simp(r,.8)
            if any(BX[0]<q[0]<BX[1] and BZ[0]<q[1]<BZ[1] for q in p):areas.append((k,n,p))
            continue
        q=ring(r,1.5 if k=='w' else 1)
        if len(q)<3 or abs(area(q))<120:continue
        areas.append((k,n,q))
        if abs(area(q))>60000:print(k,n,round(area(q)),[round(min(p[i] for p in q)) for i in(0,1)],[round(max(p[i] for p in q)) for i in(0,1)],len(q))
# unmapped blocks: line the streets with plausible lots
waters=[q for k,n,q in areas if k in'wp'];fill=0;import random;R=random.Random(4)
bb=[(min(p[0] for p in q)-6,max(p[0] for p in q)+6,min(p[1] for p in q)-6,max(p[1] for p in q)+6,q) for q in waters]
cells=collections.defaultdict(list)
for lv,q in B:
    cx=sum(p[0] for p in q)/len(q);cz=sum(p[1] for p in q)/len(q);cells[(int(cx//30),int(cz//30))].append((cx,cz,math.sqrt(abs(area(q)))/2))
for w,ow,n,p in roads:
    if w>12.5:continue
    for a,b in zip(p,p[1:]):
        L=math.dist(a,b)
        if L<16:continue
        ux,uz=(b[0]-a[0])/L,(b[1]-a[1])/L
        for sd in(-1,1):
            s=5
            while s<L-10:
                fw=R.uniform(8,13);dp=R.uniform(9,15);g=w/2+R.uniform(2,4);m=s+fw/2;cx=a[0]+ux*m-uz*sd*(g+dp/2);cz=a[1]+uz*m+ux*sd*(g+dp/2);s+=fw+R.uniform(.6,4)
                if s>L-3 or not(BX[0]<cx<BX[1] and BZ[0]<cz<BZ[1]) or near(cx,cz)[0]<dp/2+1.2 or R.random()<.12:continue
                if any(math.hypot(cx-a2,cz-b2)<c+14 for a2,b2,c in LM):continue
                c0,c1=int(cx//30),int(cz//30)
                if any(math.hypot(cx-u,cz-v)<r+max(fw,dp)*.62 for i in(-1,0,1) for j in(-1,0,1) for u,v,r in cells.get((c0+i,c1+j),())):continue
                if any(x0<cx<x1 and z0<cz<z1 and inpoly(cx,cz,q) for x0,x1,z0,z1,q in bb):continue
                q=[(cx+ux*fw/2*i-uz*dp/2*j,cz+uz*fw/2*i+ux*dp/2*j) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))]
                if any(near(*v)[0]<.8 for v in q):continue
                B.append((-R.choice([1,2,2,3,3,4,5]),q));cells[(c0,c1)].append((cx,cz,max(fw,dp)/2));fill+=1
out=dict(names=names,roads=[[w,ow,n,I(p)] for w,ow,n,p in roads],b=[[l,I(q)] for l,q in B],a=[[k,n,I(q)] for k,n,q in areas])
if hall:out['hall'],out['court'],out['church']=hall['hall'],hall['court'],hall['church']
s=json.dumps(out,separators=(',',':'),ensure_ascii=False).encode();open(O,'wb').write(gzip.compress(s,9))
print('roads',len(roads),'buildings',len(B),'filled',fill,'dropped',drop,'areas',len(areas),'json',len(s),'gz',len(gzip.compress(s,9)))
