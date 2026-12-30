// O'z mashinasini topish belgisi: piyoda yurganda mashina ustida turadi, mashina ko'rinmasa ekran chetida yo'nalishini ko'rsatadi
import * as T from 'three';
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
export const MRANG='#ffd60a',QORA='#141829';
// xaritadagi mashina rasmi: sariq doira ichida mashina, r - doira radiusi
const TANA=new Path2D('M-9 4.500v-4.200q0-1.500 1.500-2l1.300-.4 2-4q.7-1.400 2.200-1.400h4q1.500 0 2.200 1.400l2 4 1.300.4q1.500.5 1.500 2v4.200q0 1-1 1h-1v1.200q0 1.300-1.300 1.300h-1q-1.300 0-1.300-1.300v-1.200h-6.800v1.200q0 1.300-1.300 1.300h-1q-1.300 0-1.300-1.300v-1.200h-1q-1 0-1-1z'),OYNA=new Path2D('M-4.300-2l1.300-2.700q.3-.6 1-.6h4q.7 0 1 .6l1.300 2.700z');
export function mashChiz(g,x,y,r,a=0){g.save();g.translate(x,y);if(a)g.rotate(a);g.fillStyle=MRANG;g.strokeStyle=QORA;g.lineWidth=r*.2;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.stroke();const k=r/13;g.scale(k,k);g.fillStyle=QORA;g.fill(TANA);g.fillStyle=MRANG;g.fill(OYNA);g.restore()}
const CSS=`
#hud #mbel{left:0;top:0;z-index:1;pointer-events:none;will-change:transform}#mbel[hidden]{display:none}
#mbel>i{position:absolute;left:-17px;top:-17px;width:34px;height:34px;transform:rotate(var(--a,0rad))}#mbel>i::after{content:"";position:absolute;left:36px;top:8px;border:9px solid transparent;border-left:13px solid ${MRANG};border-right:0;filter:drop-shadow(0 0 1.5px ${QORA})}
#mbel canvas{position:absolute;left:-18px;top:-18px;width:36px;height:36px;display:block}
#mbel b{position:absolute;top:-51px;left:0;transform:translateX(-50%);padding:0 9px;border-radius:9px;background:${MRANG};color:${QORA};font-weight:800;font-size:13.5px;line-height:24px;white-space:nowrap;font-variant-numeric:tabular-nums;box-shadow:0 0 0 1.5px ${QORA}}
#mbel.chet b{top:22px;font-size:12.5px;line-height:21px}
.cine #mbel,.klub #mbel,.ride #mbel{display:none}`;
export function makeMashBel({hud,cam,touch}){
  hud.append(Object.assign(document.createElement('style'),{textContent:CSS}));
  const e=document.createElement('div'),o=document.createElement('i'),c=document.createElement('canvas'),b=document.createElement('b');e.id='mbel';e.hidden=true;e.setAttribute('aria-hidden','true');c.width=c.height=108;mashChiz(c.getContext('2d'),54,54,45);e.append(o,c,b);hud.prepend(e);
  const v=new T.Vector3();let yon=1,oy='',oc=null;
  // m: {x,y,z} mashina tomi ustidagi nuqta, d: masofa. m bo'lmasa belgi yashirinadi
  return(m,d)=>{if(e.hidden!==!m)e.hidden=!m;if(!m)return;
    cam.updateMatrixWorld();v.set(m.x,m.y,m.z).applyMatrix4(cam.matrixWorldInverse);const w=innerWidth,h=innerHeight,f=h/2/Math.tan(cam.fov*Math.PI/360),orqa=v.z>-.5;
    // xarita, tugmalar va jostik ustiga chiqmaydigan maydon
    const x0=w*.09+22,x1=w-x0,y0=h*(touch?h>w?.30:.36:.24),y1=h*(touch?h>w?.68:.56:.76);let x,y;
    if(orqa){if(Math.abs(v.x)>v.z*.12)yon=v.x<0?-1:1;x=yon*1e5;y=(y0+y1)/2}else{x=w/2+v.x/-v.z*f;y=h/2-v.y/-v.z*f}
    const X=clamp(x,x0,x1),Y=orqa?y:clamp(y,y0,y1),chet=X!=x||Y!=y&&Math.abs(Y-y)>h*.12;
    if(chet!==oc){oc=chet;e.classList.toggle('chet',chet);o.hidden=!chet}
    if(chet)e.style.setProperty('--a',Math.atan2(y-Y,x-X).toFixed(2)+'rad');
    const q=(chet?'':'Mashinangiz ')+(d>=950?(d/1000).toFixed(1).replace('.',',')+' km':Math.round(d)+' m');if(q!=oy)b.textContent=oy=q;
    e.style.transform=`translate(${(chet?X:clamp(x,x0,x1)).toFixed(1)}px,${Y.toFixed(1)}px)`}}
