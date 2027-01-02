# Bosh sahifadagi xarita (bosh.js dagi ikki <path>): o'yindagi yo'llar (OpenStreetMap asosida) soddalashtirilib, SVG yo'liga aylantiriladi.
# yol.json - localhost da #test bilan ochilgan o'yin konsolidan:
# JSON.stringify(Object.values(__g.R).map(r=>({id:r.id,hw:r.hw,lk:!!r.lk,p:r.pts.filter((_,i)=>i%Math.max(1,Math.round(12/r.step))==0||i==r.pts.length-1).map(p=>[Math.round(p.x),Math.round(p.z)])})))
# Chiqadigan xarita.json: "0" - kichik ko'chalar, "1" - katta ko'chalar. Koordinata: (x+7000)/10, (z+2500)/10
import json,math
R=json.load(open('yol.json'));S=.1;X0,Z0=-7000,-2500
def dp(P,e):
  if len(P)<3:return P
  a,b=P[0],P[-1];L=math.hypot(b[0]-a[0],b[1]-a[1]);m,k=0,0
  for i in range(1,len(P)-1):
    p=P[i];d=abs((b[0]-a[0])*(a[1]-p[1])-(a[0]-p[0])*(b[1]-a[1]))/L if L else math.hypot(p[0]-a[0],p[1]-a[1])
    if d>m:m,k=d,i
  return dp(P[:k+1],e)[:-1]+dp(P[k:],e) if m>e else [a,b]
JUFT={'B','V','Y','AW','MW','UW','CS','SW','QN','H','q1','q3','q5','q7'}  # ikki tomonlama ko'chaning ikkinchi yo'li chizilmaydi
def yaqin(r,o):  # boshqa yo'lga parallel yurgan yo'l
  n=sum(1 for p in r['p'][::3] if any(math.hypot(p[0]-q[0],p[1]-q[1])<34 for q in o));return n/len(r['p'][::3])
K=[];chiz=[]
for r in sorted(R,key=lambda r:-len(r['p'])):
  if r['lk'] or len(r['p'])<6 or r['id'] in JUFT:continue
  o=[q for s in chiz for q in s['p'][::2]]
  if o and yaqin(r,o)>.7:continue
  chiz.append(r)
A={0:[],1:[]}
for r in chiz:
  P=dp(r['p'],14);d='M'+' '.join(f"{round((x-X0)*S)},{round((z-Z0)*S)}" for x,z in P);A[1 if r['hw']>=5 and len(r['p'])>40 or r['id'] in('q2','q4','AR','U','X') else 0].append(d)
json.dump(A,open('xarita.json','w'));print(len(chiz),len(''.join(A[0])),len(''.join(A[1])))
