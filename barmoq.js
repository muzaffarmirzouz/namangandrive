// Telefonda o'yin paytida: ikkinchi barmoq bilan tez-tez bosilganda sahifa kattalashib qolmaydi,
// tugmalar esa bir barmoq gazda yoki jostikda turganda ham ishlaydi (brauzer bunday paytda "click" yubormaydi)
export function barmoq(oyinda){
  const B=new Map(),O={passive:false,capture:true},ERK='#xar,#dlg,#plist,#rdp,#vk,#tun,dialog',vp=document.querySelector('meta[name=viewport]'),c0=vp?.content||'';let ot=0,ox=0,oy=0;
  const tugma=e=>e?.closest?.('button,#map,a[href]');
  document.addEventListener('touchstart',e=>{if(!oyinda())return;let bor=false;for(const t of e.changedTouches){const q=t.target;if(q.closest?.(ERK)||q.matches?.('input,select')){bor=true;continue}const b=tugma(q);if(b)B.set(t.identifier,b)}if(!bor&&e.cancelable)e.preventDefault()},O);
  document.addEventListener('touchmove',e=>{if(oyinda()&&e.cancelable&&(e.touches.length>1||!e.target.closest?.(ERK)))e.preventDefault()},O);
  document.addEventListener('touchend',e=>{if(!oyinda()){B.clear();return}
    for(const t of e.changedTouches){const b=B.get(t.identifier);B.delete(t.identifier);
      if(b){if(e.cancelable)e.preventDefault();const r=b.getBoundingClientRect(),z=16;if(b.isConnected&&!b.disabled&&r.width&&t.clientX>r.left-z&&t.clientX<r.right+z&&t.clientY>r.top-z&&t.clientY<r.bottom+z)b.click();continue}
      // oynalar ichida: ikkinchi tez bosish kattalashtirishga emas, oddiy bosishga aylanadi
      const n=performance.now();if(n-ot<360&&Math.hypot(t.clientX-ox,t.clientY-oy)<48&&e.cancelable&&t.target.closest?.(ERK)){e.preventDefault();tugma(t.target)?.click();n&&(ot=0)}else{ot=n;ox=t.clientX;oy=t.clientY}}},O);
  document.addEventListener('touchcancel',e=>{for(const t of e.changedTouches)B.delete(t.identifier)},O);
  for(const k of['gesturestart','gesturechange','dblclick'])document.addEventListener(k,e=>{if(oyinda()&&e.cancelable)e.preventDefault()},O);
  // baribir kattalashib qolsa, o'zi joyiga qaytadi
  let vt=0;const v=window.visualViewport,joy=()=>{if(!vp||!oyinda()||!v||v.scale<1.02)return;clearTimeout(vt);vp.content=c0+',minimum-scale=1,user-scalable=no';vt=setTimeout(()=>{vp.content=c0},500)};v?.addEventListener('resize',joy);return{joy,B}}
