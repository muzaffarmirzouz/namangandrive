// Avto servisda sotiladigan sirenalarning ovozi. Yozuv ishlatilmaydi: haqiqiy sirenalarning ohangi, tezligi va karnay tembri o'lchab olinib, shu yerda qaytadan yasaladi.
// Yo'li haqiqiysidek: generator -> zo'riqqan kuchaytirgich -> temir karnay (tor chastota, jarangi) -> havoda zo'riqish -> ko'chadan qaytgan aks-sado.
// Ohang egri chiziqlari (Hz), bir davr eng past joyidan boshlanadi
const W22=[388,400,416,434,450,471,494,516,541,570,603,635,671,713,759,808,868,941,1005,1091,1190,1098,1018,947,877,818,765,720,678,639,604,574,544,519,496,473,454,436,418,403],
 Y22=[394,408,432,460,496,540,592,650,720,806,915,1041,1175,1041,910,812,727,651,592,546,507,473,436,408],
 W13=[431,608,798,932,1059,1168,1275,1370,1456,1533,1602,1664,1716,1758,1793,1820,1842,1858,1870,1729,1561,1429,1310,1205,1112,1026,947,876,811,756,713,676,640,605,573,546,521,498,476,453],
 Y13=[445,464,498,540,586,640,710,812,949,1110,1340,1690,1655,1290,1035,878,773,689,620,568,527,492,466,450],
 WIN=[546,851,1026,1154,1245,1312,1364,1397,1424,1450,1470,1482,1491,1474,1436,1393,1350,1307,1265,1224,1183,1143,1105,1068,1032,997,963,929,896,863,832,801,772,743,714,686,658,630,602,573],
 YIN=[560,780,1060,1290,1430,1492,1470,1412,1350,1280,1205,1130,1060,990,920,850,785,720,655,600],
 HL=[780,1076];
// q - ketma-ketlik: [egri chiziq, bir davri (s), necha marta]. Bir marta bosilsa boshi eshitiladi, uzoq bosilsa keyingi ohangga o'tadi
// juft - juft garmonikalar ulushi, zo - zo'riqish, past va yuq - karnay chegaralari, J - jarang cho'qqilari [Hz, dB, Q], k - balandligini tenglash
const S=[null,
 {q:[[W22,4.323,1],[Y22,.486,8]],juft:.24,zo:2.2,past:430,yuq:3900,J:[[820,3,1.3],[1500,4,1.6],[2500,4,2]],k:1},
 {q:[[Y22,.486,8],[HL,1,4]],juft:.24,zo:3,past:430,yuq:4600,J:[[820,3,1.3],[1500,4,1.6],[2900,6,2]],k:1},
 {q:[[W13,3.887,1],[Y13,.562,7]],juft:.14,zo:2.6,past:480,yuq:5600,J:[[950,2,1.3],[2700,7,1.5],[4300,4,2]],k:1},
 {q:[[WIN,5.595,1],[YIN,.279,14]],juft:.2,zo:2.4,past:520,yuq:7000,J:[[1400,4,1.6],[2900,6,1.6],[5200,5,1.4]],k:1}];
export const SONI=S.length-1;
let EG=8000;const K=new Map;
// ohang egri chizig'i past tezlikdagi halqa bo'lib generatorning chastotasini boshqaradi: uzilishsiz aylanadi va deyarli xotira olmaydi
function egri(a,i){let b=K.get(i);if(b)return b;try{a.createBuffer(1,1,EG)}catch{EG=22050}/* eski Safari bundan past tezlikni olmaydi */const L=S[i].q,n=L.reduce((s,[,d,k])=>s+Math.round(d*EG)*k,0),x=new Float32Array(n);let o=0;
  for(const[c,d,k]of L){const m=Math.round(d*EG),z=c.length;for(let r=0;r<k;r++)for(let j=0;j<m;j++){const t=j/m*z,e=t|0,f=t-e;x[o++]=c==HL?c[e]:c[e]+(c[(e+1)%z]-c[e])*f}}
  // burchaklarni 6 ms da yumshatish va real sxemadagi kabi sezilar-sezilmas suzish
  const y=new Float32Array(n),h=24;let s=0,v=0,w=5;for(let j=-h;j<h;j++)s+=x[(j+n)%n];for(let j=0;j<n;j++){const t=j/n*6.28318;w=w*16807%2147483647;v+=(w/1073741823.5-1-v)*.06;y[j]=s/(2*h)*(1+.018*v*Math.min(1,(n-j)/400)+.0016*Math.sin(t*17)+.0011*Math.sin(t*41+1));s+=x[(j+h)%n]-x[(j-h+n)%n]}
  b=a.createBuffer(1,n,EG);b.copyToChannel?b.copyToChannel(y,0):b.getChannelData(0).set(y);K.set(i,b);return b}
const egik=(zo,q)=>{const n=1025,c=new Float32Array(n),o=Math.tanh(q);for(let i=0;i<n;i++)c[i]=(Math.tanh((i/512-1)*zo+q)-o)/(1+Math.abs(o));return c};
// tur - 1..SONI, nb - shovqin yozuvi (sound.js dagi). {n: to'xtatiladigan manbalar, chiq: tayyor tovush, uz: to'xtagach hamma tugunni uzish, xotira bo'shaydi}
export function sirena(a,tur,nb){const s=S[tur];if(!s)return null;const N=16,re=new Float32Array(N+1),im=new Float32Array(N+1);for(let h=1;h<=N;h++)im[h]=(h%2?1:s.juft*2)/h;
  const o=a.createOscillator(),e=a.createBufferSource(),H=[o,e],Y=x=>(H.push(x),x),G=v=>{const g=Y(a.createGain());g.gain.value=v;return g},B=(t,f,q,d=0)=>{const b=Y(a.createBiquadFilter());b.type=t;b.frequency.value=f;b.Q.value=q;b.gain.value=d;return b},Z=(zo,q)=>{const w=Y(a.createWaveShaper());w.curve=egik(zo,q);w.oversample='2x';return w},D=t=>{const d=Y(a.createDelay(.3));d.delayTime.value=t;return d};
  o.setPeriodicWave(a.createPeriodicWave(re,im));o.frequency.value=0;e.buffer=egri(a,tur);e.loop=true;e.connect(o.frequency);
  let p=o;const kar=B('highpass',s.past,.9);for(const x of[Z(s.zo,.12),kar,B('highpass',s.past*.8,.6),...s.J.map(([f,d,q])=>B('peaking',f,q,d)),B('lowpass',s.yuq,.7),G(.62),Z(1.7,-.1)]){p.connect(x);p=x}
  const M=[o,e];if(nb){const z=Y(a.createBufferSource()),b=B('bandpass',1900,.35),g=G(.045);z.buffer=nb;z.loop=true;z.connect(b);b.connect(g);g.connect(kar);z.start();M.push(z)}
  // asfalt, kapot va ko'cha devorlaridan qaytish
  const chiq=G(s.k),l=B('lowpass',2600,.5);p.connect(chiq);for(const[t,v]of[[.0043,-.22],[.0117,.16]]){const d=D(t),g=G(v);p.connect(d);d.connect(g);g.connect(chiq)}
  p.connect(l);for(const[t,v]of[[.083,.16],[.149,.11],[.231,.07]]){const d=D(t),g=G(v);l.connect(d);d.connect(g);g.connect(chiq)}
  o.start();e.start();return{n:M,chiq,uz(){for(const x of H)x.disconnect()}}}
