// Quvish yulduzlari va radar surati.
// Yulduz: ortdan quvayotgan har bir YPX mashinasi uchun bitta. O'yinchi yashirinsa, ichi bo'sh bo'lib miltillaydi va qolgan vaqt sanaladi. Ko'rib qolishsa, yulduz to'ladi va sanoq to'xtab turadi.
// Radar surati: tezlik va jarima bilan bir chekkada 5 soniya turadi. Tugmalar, xarita va o'rtadagi xabarlar joyiga kirmaydi.
const KOR=5000,EN=320,BO=204;
const CSS=`
#yul{display:grid;justify-items:end;gap:4px;pointer-events:none!important}#yul[hidden]{display:none}#yul>div{display:flex;gap:1px;margin-right:-2px;--y:31px}
#yul svg{width:var(--y)!important;height:var(--y)!important;stroke-linejoin:round;animation:yulk .32s cubic-bezier(.3,1.6,.5,1)}#yul path{stroke:rgba(18,16,30,.92);stroke-width:6.4}#yul path+path{fill:#fdc906;stroke:#fdc906;stroke-width:2.2}
#yul .bosh{animation:yulm 1s steps(2,jump-none) infinite}#yul .bosh path+path{fill:rgba(18,16,30,.80);stroke-width:2.1}
#yul span{padding:0 10px;border-radius:9px;background:rgba(16,20,36,.78);color:#fdc906;font-weight:700;font-size:13.5px;line-height:24px;font-variant-numeric:tabular-nums;white-space:nowrap}
@keyframes yulk{0%{transform:scale(.2);opacity:0}}@keyframes yulm{0%{opacity:1}100%{opacity:.35}}
.touch:not(.cine) #yul{flex:0 0 100%}.touch #yul>div{--y:26px}.touch #yul span{font-size:12.5px;line-height:22px}
#rsm{--w:236px;left:var(--l);top:calc(var(--t) + var(--xk) + 33px);width:var(--w);border-radius:12px;overflow:hidden;background:#c8102e;box-shadow:0 3px 14px rgba(0,0,0,.5);pointer-events:none;opacity:0;transform:translateX(-24px);transition:opacity .25s,transform .25s}#rsm.bor{opacity:1;transform:none}#rsm[hidden]{display:none}
#rsm::after{content:"";position:absolute;inset:0;border:1.5px solid rgba(255,255,255,.55);border-radius:12px}
#rsm canvas{display:block;object-fit:cover;width:100%;height:calc(var(--w)*.6375);background:#15171f}
#rsm p{position:absolute;left:0;right:0;top:0;display:flex;align-items:baseline;gap:5px;padding:9px 13px 30px;background:linear-gradient(rgba(10,10,20,.82),rgba(10,10,20,0));line-height:1}#rsm p b{font-size:38px;font-weight:900;font-stretch:112%;font-variant-numeric:tabular-nums;line-height:.8}#rsm p em{font-style:normal;font-weight:700;font-size:14px}
#rsm p i{position:absolute;right:13px;top:9px;width:32px;height:32px;border-radius:50%;background:#fff;color:#111;border:4px solid #d3151b;font:900 13px/24px Archivo,Arial,sans-serif;text-align:center}
#rsm div{display:flex;justify-content:space-between;align-items:center;padding:0 13px;height:34px;font-weight:700;font-size:15px;white-space:nowrap}#rsm div b{font-weight:900;font-size:17px}
.cine #rsm,.cine #yul,.foot #rsm,.foot #yul,.klub #rsm,.klub #yul{display:none!important}
@media(max-width:600px) and (orientation:portrait){#rsm{--w:146px;top:auto;bottom:calc(var(--b) + var(--gh) + 60px)}#rsm p{padding:7px 9px 22px;gap:4px}#rsm p b{font-size:27px}#rsm p em{font-size:11px}#rsm p i{right:9px;top:7px;width:25px;height:25px;border-width:3px;font-size:10.5px;line-height:19px}#rsm div{height:27px;padding:0 10px;font-size:11px}#rsm div b{font-size:12.5px}}
@media(max-height:500px) and (orientation:landscape){.touch #rsm{--w:120px;left:calc(var(--l) + var(--xk) + 8px);top:var(--t)}.touch #rsm canvas{height:calc(var(--xk) - 26px)}.touch #rsm p{padding:6px 8px 18px;gap:3px}.touch #rsm p b{font-size:22px}.touch #rsm p em{font-size:9.5px}.touch #rsm p i{right:7px;top:6px;width:20px;height:20px;border-width:2.5px;font-size:8.5px;line-height:15px}.touch #rsm div{height:25px;padding:0 8px;font-size:9px}.touch #rsm div b{font-size:10px}}`;
const S='http://www.w3.org/2000/svg',YOL=(()=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?4.6:8.8;d+=(i?'L':'M')+(12+Math.cos(a)*r).toFixed(2)+' '+(12.6+Math.sin(a)*r).toFixed(2)}return d+'z'})();
const el=(t,p,c)=>{const e=document.createElement(t);if(c)e.textContent=c;p?.append(e);return e};
export function makeYulduz(){
  document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}));
  const yul=document.createElement('div');yul.id='yul';yul.hidden=true;yul.setAttribute('role','img');const Q=el('div',yul),vq=el('span',yul);vq.hidden=true;document.getElementById('dm').after(yul);
  const r=document.createElement('div');r.id='rsm';r.hidden=true;r.setAttribute('role','status');const c=el('canvas',r),p=el('p',r),km=el('b',p),d=el('div',r);c.width=c.height=0;c.setAttribute('aria-hidden','true');el('em',p,'km/soat');el('i',p,'60');const nom=el('span',d,'Jarima'),pul=el('b',d);document.getElementById('hud').append(r);
  let n0=0,b0=null,t0='',T1,T2;
  return{
    // n: yulduzlar soni, bosh: yashiringan, q: qolgan soniya (0 bo'lsa vaqt ko'rsatilmaydi). Ko'rinib turganda sanoq to'xtagan holda ko'rsatiladi
    yulduz(n,bosh,q){if(n!=n0){while(Q.children.length>n)Q.lastChild.remove();while(Q.children.length<n){const s=document.createElementNS(S,'svg');s.setAttribute('viewBox','0 0 24 24');for(let i=0;i<2;i++){const y=document.createElementNS(S,'path');y.setAttribute('d',YOL);s.append(y)}Q.append(s)}n0=n;yul.hidden=!n;yul.setAttribute('aria-label',n+' ta YPX mashinasi quvmoqda')}
      if(n&&bosh!==b0){b0=bosh;Q.className=bosh?'bosh':''}const s=n&&q>0?Math.ceil(q):0,t=s?`${bosh?'Yashirindingiz':'Yashirining'} ${s/60|0}:${String(s%60).padStart(2,'0')}`:'';if(t!=t0){t0=t;vq.textContent=t;vq.hidden=!t}},
    // chiz(ctx,en,bo'y) shu lahzadagi suratni chizadi. 5 soniyadan keyin rasm xotiradan bo'shatiladi
    radar(tez,jar){clearTimeout(T1);clearTimeout(T2);km.textContent=tez;pul.textContent=jar;c.width=EN;c.height=BO;r.hidden=false;void r.offsetWidth;r.classList.add('bor');T1=setTimeout(()=>{r.classList.remove('bor');T2=setTimeout(()=>{r.hidden=true;c.width=c.height=0},300)},KOR);return c}}}
export {EN,BO};
