// O'yin dunyosining chetlari (metr; x - sharq, z - janub). Xarita kengaysa, faqat shu yer o'zgaradi: relyef to'ri, chiroq xaritasi va yer shu yerdan oladi.
// YER: yer chiziladigan to'rtburchaklar [x0,z0,x1,z1], 40 metrga karrali (to'r boshi -7600,-1560). Yangi joy qo'shilsa, yangi to'rtburchak yoziladi:
// uzoqdagisi chizilmaydi. Yangi yo'llar shahar_yol.js ga, ichki ko'cha va uylar shahar/ ga yoziladi: ular 300 metrlik bo'laklarda, faqat yaqinlashganda quriladi.
export const YER=[[-7600,-1560,6440,3440],[-1600,-2640,3200,-1560],[6440,2400,7160,3440],[4960,3440,7160,4240]];
const e=(k,f)=>f(...YER.map(r=>r[k]));
export const X0=e(0,Math.min),Z0=e(1,Math.min),X1=e(2,Math.max),Z1=e(3,Math.max);
// ko'cha chiroqlari nuri tushadigan to'rtburchak
export const NUR={x:-7000,z:Z0,w:Math.max(5800,X1-640)+7000,h:Z1-Z0};
// HAYD: haydash va yurish mumkin bo'lgan to'rtburchaklar [x0,z0,x1,z1], bir-biriga tegib turadi. Yerdan kamida 40-60 metr ichkarida, aks holda dunyo cheti ko'rinib qoladi.
// O'yin serveri ham x ni -9000..7000, z ni -6000..6000 orasida ushlaydi: bundan nariga chiqilsa, server ham o'zgarishi kerak.
export const HAYD=[[-6900,-1500,4900,3370],[-1560,-2600,3160,-1500],[4900,1900,6400,3370],[5040,3370,6960,4160],[6400,2500,6960,3370]];
// shu nuqta atrofi (m metr) ham ruxsat etilgan joyda turibdimi
export const ichida=(x,z,m=0)=>[[m,m],[m,-m],[-m,m],[-m,-m]].every(([u,v])=>HAYD.some(([a,b,c,e])=>x+u>=a&&x+u<=c&&z+v>=b&&z+v<=e));
// chetdan chiqqan narsani eng yaqin ruxsat etilgan joyga qaytaradi
export const chekla=o=>{let d=1e18,X=o.x,Z=o.z;for(const[a,b,c,e]of HAYD){const x=Math.min(c,Math.max(a,o.x)),z=Math.min(e,Math.max(b,o.z)),q=(x-o.x)**2+(z-o.z)**2;if(!q)return;if(q<d){d=q;X=x;Z=z}}o.x=X;o.z=Z};
