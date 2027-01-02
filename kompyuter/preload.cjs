// Sahifa dasturdan faqat shu bir nechta ishni so'ray oladi. Fayl, tizim yoki Node'ga yo'l yo'q.
const{contextBridge:C,ipcRenderer:R}=require('electron');
const ol=n=>process.argv.find(a=>a.startsWith('--nd-'+n+'='))?.slice(6+n.length)||'';
C.exposeInMainWorld('NDK',Object.freeze({
  nusxa:ol('nusxa'),kochma:ol('kochma')==='1',
  // o'yin ochildi yoki ochilmadi: yangi nusxa ishlamasa, dastur oldingisiga qaytadi
  tayyor:()=>R.send('tayyor'),xato:()=>R.send('xato'),
  // fonda yangilik yuklanib bo'ldi: f()
  yangilik:f=>{R.on('yangilik',()=>f())},
  // oyna yopilyapti: f() qaytargan va'da tugagach (ko'pi bilan 3 soniya) yopiladi
  yopilish:f=>{R.on('yopilish',async()=>{try{await f()}catch{}R.send('yopil')})},
  ekran:()=>R.send('ekran'),chiq:()=>R.send('chiq')}));
