// O'yin dunyosining chetlari (metr; x - sharq, z - janub). Xarita kengaysa, faqat shu yer o'zgaradi: relyef to'ri, chiroq xaritasi va yer shu yerdan oladi.
// YER: yer chiziladigan to'rtburchaklar [x0,z0,x1,z1], 40 metrga karrali (to'r boshi -7600,-1560). Yangi joy qo'shilsa, yangi to'rtburchak yoziladi:
// uzoqdagisi chizilmaydi. Yangi yo'llar shahar_yol.js ga, ichki ko'cha va uylar shahar/ ga yoziladi: ular 300 metrlik bo'laklarda, faqat yaqinlashganda quriladi.
export const YER=[[-7600,-1560,6440,3440],[-1600,-2640,3200,-1560]];
const e=(k,f)=>f(...YER.map(r=>r[k]));
export const X0=e(0,Math.min),Z0=e(1,Math.min),X1=e(2,Math.max),Z1=e(3,Math.max);
// ko'cha chiroqlari nuri tushadigan to'rtburchak
export const NUR={x:-7000,z:Z0,w:Math.max(5800,X1-640)+7000,h:Z1-Z0};
