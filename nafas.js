// Ochilishda og'ir ish mayda bo'laklarga bo'linadi: har bo'lakdan keyin brauzerga navbat beriladi. Aks holda kuchsiz telefonda sahifa
// qotib qoladi va Chrome "Sahifa javob bermayapti" deb uni yopishni taklif qiladi. Yuklanish chizig'i ham shu yerdan yuradi.
const O=30,C=typeof MessageChannel!='undefined'?new MessageChannel:null,K=[];let t0=performance.now(),bor=false;
if(C)C.port1.onmessage=()=>{const f=K.shift();if(f){t0=performance.now();f()}};
// kerak bo'lsagina to'xtaydi (oxirgi tanaffusdan beri 30 ms o'tgan bo'lsa); q: qurilishning qancha qismi tugagani (0..1)
export const nafas=q=>{if(q!==undefined&&bor!==null)globalThis.RASM?.qur?.(q);const d=performance.now()-t0;if(d<O)return;globalThis.NAFAS?.(d);return new Promise(f=>{if(C){K.push(f);C.port2.postMessage(0)}else setTimeout(()=>{t0=performance.now();f()},0)})};
// ish tugagach kanal yopiladi
export const nafasTugadi=()=>{bor=null;C?.port1.close()};
