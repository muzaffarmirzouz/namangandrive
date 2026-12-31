/* iPhone ba'zan o'yin paytida videokarta tasvirini tortib oladi (webglcontextlost). Ilgari sahifa to'liq qayta yuklanardi. Endi o'yin bir necha soniya
   to'xtab turadi, telefon tasvirni qaytargach hammasi videokartaga qaytadan o'tkaziladi va haydash o'sha joydan davom etadi.
   Telefon tasvirni qaytarmasa yoki u bir daqiqa ichida yana yo'qolsa, eski yo'l qoladi: sahifa yangilanadi. */
const KUT=8,ORA=6e4,MAX=4;
export function makeTiklash({c,bosh,taslim,yoz,qur,rasmlar,tugadi}){let n=0,t0=-1e9,d=null,vq=0,u=0;const T={on:false};
  // telefon 2D rasmlarni ham yo'qotganini bildiradigan kichik belgi
  const b=document.createElement('canvas');b.width=b.height=2;const g=b.getContext('2d'),chiz=()=>{g.fillStyle='#f00';g.fillRect(0,0,2,2)};chiz();const bosh2=()=>{try{return g.getImageData(0,0,1,1).data[0]<200}catch{return true}};
  const yop=()=>{clearInterval(vq);d?.remove();d=null;T.on=false};
  const parda=()=>{d=document.createElement('div');d.setAttribute('role','status');d.style.cssText='position:fixed;inset:0;z-index:98;display:grid;place-content:center;justify-items:center;gap:14px;padding:24px;text-align:center;background:rgba(17,16,29,.92);color:#fff;font-size:18px;touch-action:none';const p=document.createElement('p'),q=document.createElement('div'),i=document.createElement('i');p.textContent='Tasvir tiklanmoqda, o‘yin shu joydan davom etadi';p.style.margin=0;q.style.cssText='width:220px;height:6px;border-radius:3px;background:rgba(255,255,255,.18);overflow:hidden';i.style.cssText='display:block;width:4%;height:100%;background:#fdc906';q.append(i);d.append(p,q);d._i=i;document.body.append(d)};
  // true: tiklash boshlandi, sahifani yangilash shart emas
  T.boshla=()=>{const h=performance.now();if(T.on){yop();u++;return false}if(n>=MAX||h-t0<ORA||!bosh())return false;n++;T.t=t0=h;T.on=true;try{yoz()}catch{}parda();let k=0;vq=setInterval(()=>{if(!document.hidden&&(k+=.5)>=KUT){yop();u++;taslim()}},500);return true};
  c.addEventListener('webglcontextrestored',async()=>{if(!T.on)return;clearInterval(vq);const j=++u,joriy=()=>T.on&&j==u;try{if(bosh2()){chiz();rasmlar()}await qur(k=>{if(d)d._i.style.width=4+k*96+'%'},joriy);if(!joriy())return;yop();t0=performance.now();tugadi(t0-T.t)}catch(e){console.error(e);if(joriy()){yop();taslim()}}});
  return T}
