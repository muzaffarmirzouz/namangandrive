// Alohida faylda: sifat.js index.html dan erta olinadi va yangilanishdan keyin biroz eski nusxasi turishi mumkin
/* Sahifa nega qayta ochilganini bilish. O'yin har 5 soniyada qisqa belgi qoldiradi (nd_yurak); sahifa odatdagidek yopilsa yoki fonga o'tsa, belgi o'chadi.
   Keyingi ochilishda belgi turgan bo'lsa, sahifa o'yin o'rtasida o'zi yopilgan: 'ctx' - videokarta tasvirni yo'qotgan, 'yopildi' - brauzer sahifani yopgan (odatda xotira). */
const ol=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return{}}};
const KY='nd_yurak',KN_='nd_qulash';export const yurak=o=>{try{o?localStorage.setItem(KY,JSON.stringify({...o,n:Date.now()})):localStorage.removeItem(KY)}catch{}};
export const OXIRGI=(()=>{const r=ol(KY),d=Date.now()-r.n;yurak(null);if(!(d<18e4))return null;const L=ol(KN_).l,l=(Array.isArray(L)?L:[]).filter(t=>Date.now()-t<36e5);l.push(Date.now());try{localStorage.setItem(KN_,JSON.stringify({l}))}catch{};return{...r,soni:l.length}})();
