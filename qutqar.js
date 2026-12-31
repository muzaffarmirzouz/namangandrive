/* Gaz bosilsa ham mashina joyidan jilmasa. Ikki tomoni ham to'silgan bo'lsa (uylar, turgan mashinalar yoki tirbandlik orasida qisilib qolsa),
   ekran bir lahza qorayadi va mashina eng yaqin bo'sh yo'l bo'lagidan davom etadi. Orqasi ochiq bo'lsa, faqat maslahat beriladi */
const YOL=1.5,OCHIQ=1.5;
export function makeQutqar({P,W,JL,near,project,at,ichki,tosiq,mashina,tozala,qoy,ustida,toast,parda}){let ax=1e9,az=0,g=0,b=0,maslahat=0,band=0,kx=1e9,kz=0,uzoq=0;// kx, kz, uzoq: tor joyda oldinga-orqaga tebranib, 3 metrdan nari chiqolmayotgan vaqt
  const nol=()=>{ax=P.x;az=P.z;g=b=maslahat=0};
  // shu yo'nalishda bir yarim metr yurishga joy bormi (rulni uch holatda sinaydi). dv - faqat devor va ustunlar hisobga olinadi
  const joy=(k,dv)=>[0,.3,-.3].some(r=>{let x=P.x,z=P.z,h=P.h;for(let d=.25;d<=OCHIQ;d+=.25){h+=k*r*.25/2.6*2;x+=Math.cos(h)*k*.25;z+=Math.sin(h)*k*.25;if(tosiq(x,z,h)||!dv&&mashina(x,z,h))return false}return true});
  // yaqin yo'ldagi bo'sh joylar: katta yo'llar va mahalla ko'chalari
  function bosh(){const L=[],sol=(x,z,h,e)=>{const d=Math.hypot(x-P.x,z-P.z);if(d<90&&Math.abs((e||0)-(P.e||0))<.6)L.push([d,x,z,h,e||0])};const R=new Set;
    for(const m of[0,14,28,46,66])for(let a=0;a<(m?8:1);a++){const r=near(P.x+Math.cos(a*.785)*m,P.z+Math.sin(a*.785)*m,0,1).r;if(r&&!r.park)R.add(r)}
    for(const r of R){const q=project(r,P.x,P.z);for(let d=-60;d<=60;d+=4){const s=q.s+d;if(s<8||s>r.len-8)continue;const t=at(r,s),h0=Math.atan2(t.dz,t.dx),k=r.one||Math.cos(P.h-h0)>=0?1:-1,p=at(r,s,r.one?0:k*r.hw/2);sol(p.x,p.z,k>0?h0:h0+Math.PI,p.e)}}
    for(const[x,z,h]of ichki(P.x,P.z))sol(x,z,Math.cos(P.h-h)>=0?h:h+Math.PI,0);
    L.sort((a,b)=>a[0]-b[0]);return L.find(([,x,z,h,e])=>JL.sigadi(x,z,h)&&!JL.band(x,z,5.5)&&!ustida(x,z)&&!(e<.05&&W.brd(x,z))&&!tosiq(x,z,h))}
  function chiqar(ok){band=1;uzoq=0;parda(()=>{band=0;if(!ok())return nol();
      // atrofidagi oqim mashinalari bo'shagach yo'l ochilsa, mashina o'z joyida qoladi
      tozala(P.x,P.z,9);if(!(tosiq(P.x,P.z,P.h)||mashina(P.x,P.z,P.h))&&joy(1)){nol();return toast('Tirbandlik ochildi, yo‘lingizda davom eting')}
      const j=bosh();if(j){tozala(j[1],j[2],9);qoy(j[1],j[2],j[3],j[4]);toast('Mashina qisilib qolgan edi, yaqin yo‘lga chiqarib qo‘yildi')}nol();if(!j)g=-15})}
  return{nol,joy,bosh,get holat(){return[g,b,band]},
    // gaz va orqa - bosilgan pedal, ok() - mashina hozir yura oladigan holatdami
    tick(dt,gaz,orqa,ok){if(band)return;if(!ok()||Math.hypot(P.x-kx,P.z-kz)>3){kx=P.x;kz=P.z;uzoq=0}else if(gaz||orqa)uzoq+=dt;if(!ok()||Math.hypot(P.x-ax,P.z-az)>YOL)return nol();if(!gaz&&!orqa)return;if(gaz)g+=dt;else b+=dt;if(g+b<2.5&&uzoq<11)return;
      const old=joy(1),ort=joy(-1);// mashinalar orasida (masalan, svetofor navbatida) shoshilmaydi: ular o'zi yurib ketishi mumkin
      if(!old&&!ort&&(g+b>6||!joy(1,1)&&!joy(-1,1))||uzoq>11&&!old||g>1.2&&b>1.2&&g+b>6||g>9&&!old&&tosiq(P.x+Math.cos(P.h)*.6,P.z+Math.sin(P.h)*.6,P.h))return chiqar(ok);
      if(!maslahat&&g>2.5&&!old&&ort){maslahat=1;toast('Oldingiz to‘silgan, orqaga yurib chiqing')}}}}
