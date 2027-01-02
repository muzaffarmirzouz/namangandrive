// Sahifa dasturdan faqat shu bir nechta ishni so'ray oladi. Fayl, tizim yoki Node'ga yo'l yo'q.
const{contextBridge:C,ipcRenderer:R}=require('electron');
const ol=n=>process.argv.find(a=>a.startsWith('--nd-'+n+'='))?.slice(6+n.length)||'';
const Q=new Map;let qn=0;R.on('tq',(_,id,k,x)=>{const f=Q.get(id);if(!f)return;if(k==='yopildi')Q.delete(id);f(k,x)});
C.exposeInMainWorld('NDK',Object.freeze({
  nusxa:ol('nusxa'),kochma:ol('kochma')==='1',
  // o'yin ochildi yoki ochilmadi: yangi nusxa ishlamasa, dastur oldingisiga qaytadi
  tayyor:()=>R.send('tayyor'),xato:()=>R.send('xato'),
  // fonda yangilik yuklanib bo'ldi: f()
  yangilik:f=>{R.on('yangilik',()=>f())},
  // oyna yopilyapti: f() qaytargan va'da tugagach (ko'pi bilan 3 soniya) yopiladi
  yopilish:f=>{R.on('yopilish',async()=>{try{await f()}catch{}R.send('yopil')})},
  // bitta tarmoqdagi kompyuterlar: holat, ochish, yopish, qidirish va ulanish. f(tur, qiymat): 'ochildi', 'xabar' (matn yoki ovoz), 'yopildi' (sabab)
  tarmoq:Object.freeze({hol:()=>R.invoke('t-hol'),och:n=>R.invoke('t-och',String(n)),yop:()=>R.invoke('t-yop'),qidir:()=>R.invoke('t-qidir'),
    ulan:(m,f)=>{const id=++qn;Q.set(id,f);R.send('t-ulan',id,String(m));return{yubor:x=>R.send('t-yubor',id,x),yop:()=>{R.send('t-uz',id);if(Q.delete(id))f('yopildi',0)}}}}),
  ekran:()=>R.send('ekran'),chiq:()=>R.send('chiq')}));
