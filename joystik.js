// O'yin joystigi: PlayStation (DualShock, DualSense), Xbox va brauzer "standard" deb taniydigan boshqalari. Kompyuterda, brauzerda ham, dasturda ham ishlaydi.
// Chap stik - rul (piyodada yurish), o'ng stik - kamera, R2 - gaz, L2 - tormoz va orqaga. Tugmalar klaviatura tugmalari orqali ishlaydi, menyu va oynalarda esa yurib tanlanadi.
// Rul (rul.js) bilan aralashmaydi: o'sha yerda sozlangan qurilma bu yerda o'qilmaydi
const OLIK=.13,clamp=(v,a,b)=>v<a?a:v>b?b:v;
// mashinada: tugma raqami (W3C "standard") -> klaviatura
const HAY={0:'Space',1:'KeyE',2:'KeyH',3:'KeyY',4:'KeyZ',5:'KeyB',8:'KeyM',9:'KeyP',11:'KeyC',12:'KeyL',13:'KeyX',14:'KeyN',15:'KeyV'};
// piyodada: X sakraydi, kvadrat taksi chaqiradi, L3 yoki R2 yuguradi
const PIY={...HAY,2:'KeyT',4:null,5:null,7:'ShiftLeft',10:'ShiftLeft',12:null,13:null};
const TANLA='button,a[href],input:not([type=hidden]),select,summary,[role=button]';
const kor=e=>!e.disabled&&e.getClientRects().length>0&&getComputedStyle(e).visibility!='hidden';
/** holat(): 'menyu' | 'oyin' | 'piyoda'; rulmi(pad): shu qurilma rul sifatida sozlanganmi; burch(dx,dy): kamerani burish; yur(x,y): piyodaning yurishi */
export function makeJoystik({$,toast,holat,rulmi,burch,yur,zarba}){
  const J={on:false,l:0,g:0,b:0},bos={},bosK={};let aytildi=0,oxirgi=0,yurdi=false,takT=0,tak='',zT=0,nom='';
  const ol=()=>{try{for(const p of navigator.getGamepads())if(p&&p.connected&&p.mapping=='standard'&&p.axes.length>3&&!rulmi?.(p))return p}catch{}return null};
  const kal=(i,code,v)=>{if(v){bosK[i]=code;dispatchEvent(new KeyboardEvent('keydown',{code}))}else if(bosK[i]){dispatchEvent(new KeyboardEvent('keyup',{code:bosK[i]}));bosK[i]=null}};
  const qoy=()=>{for(const i in bosK)kal(i,'',0);if(yurdi){yur(0,0);yurdi=false}J.l=J.g=J.b=0};
  const stik=(x,y)=>{const m=Math.hypot(x,y);if(m<OLIK)return[0,0];const k=Math.min(1,(m-OLIK)/(.95-OLIK))/m;return[x*k,y*k]};
  // hozir joystik qayerda yuradi: ochiq oyna, pauza, suhbat tugmalari, menyu yoki o'yinning o'zi
  const soha=()=>{const d=[...document.querySelectorAll('dialog[open]')].pop();if(d)return d;for(const i of['vk','xar','tun','dlg','pause']){const e=$(i);if(e&&!e.hidden&&e.getClientRects().length&&e.querySelector(TANLA))return e}return holat()=='menyu'?document.body:null};
  const yurit=(E,yon)=>{const L=[...E.querySelectorAll(TANLA)].filter(kor);if(!L.length)return;let a=document.activeElement;if(!L.includes(a)){const b=E==document.body&&$('go')&&L.includes($('go'))?$('go'):L.find(e=>e.classList.contains('sar'))||L[0];b.focus();b.scrollIntoView?.({block:'nearest'});return}
    // suriladigan sozlama: chapga va o'ngga qiymati o'zgaradi
    if(a.type=='range'&&(yon=='chap'||yon=='ong')){yon=='ong'?a.stepUp():a.stepDown();a.dispatchEvent(new Event('input',{bubbles:true}));a.dispatchEvent(new Event('change',{bubbles:true}));return}
    const r=a.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,[dx,dy]={chap:[-1,0],ong:[1,0],tepa:[0,-1],past:[0,1]}[yon];let b=null,bd=1e9;
    for(const e of L)if(e!=a){const q=e.getBoundingClientRect(),ex=clamp(x,q.left,q.right),ey=clamp(y,q.top,q.bottom),cx=q.left+q.width/2-x,cy=q.top+q.height/2-y,f=cx*dx+cy*dy;if(f<4||dx&&Math.abs(cy)>Math.abs(cx)*2.2)continue;const d=dx?Math.abs(ex-x)+Math.abs(ey-y)*3:Math.abs(ey-y)+Math.abs(ex-x)*1.3;if(d<bd){bd=d;b=e}}
    if(b){b.focus();b.scrollIntoView?.({block:'nearest'})}};
  const orqaga=E=>{if(E.tagName=='DIALOG'){const y=[...E.querySelectorAll('button')].filter(kor).find(b=>/^(Yopish|Tayyor|Bekor qilish|Hozir emas|Akkauntsiz o‘ynash)$/.test(b.textContent.trim()));if(y)return y.click();if(E.dispatchEvent(new Event('cancel',{cancelable:true})))E.close();return}
    if(E.id=='pause')return $('res').click();if(E.id=='xar')dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}));else if(E.id=='tun')E.querySelector('.yop,[data-y]')?.click()};
  J.tick=(t,dt)=>{const p=document.hasFocus()?ol():null;if(!p){if(J.on){J.on=false;qoy();if(document.hasFocus())toast('Joystik uzildi')}return}
    if(!J.on){J.on=true;nom=/054c|playstation|dualsense|dualshock|wireless controller/i.test(p.id)?'PlayStation joystigi':'Joystik'}
    const b=p.buttons.map(x=>x.pressed||x.value>.5),bosildi=i=>b[i]&&!bos[i],[lx,ly]=stik(p.axes[0],p.axes[1]),[rx,ry]=stik(p.axes[2],p.axes[3]),h=holat(),E=soha();
    if(b.some(Boolean)||lx||ly||rx||ry){oxirgi=t;if(aytildi<1){aytildi=1;toast(`${nom} ulandi. ${h=='menyu'?'Stik bilan tanlab, X ni bosing.':'R2 gaz, L2 tormoz, X qo‘l tormozi, O tushish.'}`)}}
    if(E){qoy();document.body.classList.add('joys');const y=Math.abs(lx)>.55&&Math.abs(lx)>Math.abs(ly)?lx<0?'chap':'ong':Math.abs(ly)>.55?ly<0?'tepa':'past':b[14]?'chap':b[15]?'ong':b[12]?'tepa':b[13]?'past':'';
      if(y!=tak){tak=y;takT=t+420;if(y)yurit(E,y)}else if(y&&t>takT){takT=t+120;yurit(E,y)}
      if(bosildi(0)){const a=document.activeElement;if(a&&a!=document.body&&E.contains(a)&&kor(a)){if(a.tagName=='SELECT'){a.selectedIndex=(a.selectedIndex+1)%a.options.length;a.dispatchEvent(new Event('change',{bubbles:true}))}else a.click()}else yurit(E,'past')}
      if(bosildi(1)||bosildi(9)&&E.id=='pause'||bosildi(8)&&E.id=='xar')orqaga(E);if(ry){const s=[...E.querySelectorAll('*'),E].find(e=>e.scrollHeight>e.clientHeight+4&&/auto|scroll/.test(getComputedStyle(e).overflowY));s?.scrollBy(0,ry*14)}
      b.forEach((v,i)=>bos[i]=v);return}
    document.body.classList.remove('joys');tak='';const piy=h=='piyoda',M=piy?PIY:HAY;
    b.forEach((v,i)=>{if(v==!!bos[i])return;bos[i]=v;if(!v)return kal(i,'',0);if(M[i])kal(i,M[i],1)});
    if(rx||ry)burch(rx*Math.abs(rx)*dt*1150,ry*Math.abs(ry)*dt*760);
    if(piy){J.l=J.g=J.b=0;if(lx||ly||yurdi){yurdi=!!(lx||ly);const k=b[7]||b[10]?1:.84,m=Math.hypot(lx,ly);yur(m>k?lx*k/m:lx,m>k?ly*k/m:ly)}return}
    if(yurdi){yurdi=false;yur(0,0)}
    // stikning o'rtasida rul mayin, chetida to'liq
    J.l=Math.sign(lx)*Math.abs(lx)**1.5;J.g=clamp((p.buttons[7].value-.04)/.94,0,1);J.b=clamp((p.buttons[6].value-.04)/.94,0,1);
    const z=zarba?.()||0;if(z>.1&&t>zT){zT=t+180;const v=p.vibrationActuator;v?.playEffect?.('dual-rumble',{duration:160,strongMagnitude:clamp(z*2.2,0,1),weakMagnitude:clamp(z*1.5,0,1)}).catch(()=>{})}};
  // oxirgi 10 soniyada joystik ishlatilganmi
  J.faol=()=>J.on&&performance.now()-oxirgi<1e4;
  return J}
