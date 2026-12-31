// Sotib olingan sirena: signal bosilganda oddiy signal o'rniga chaladi. Do'stlarniki ham masofaga qarab eshitiladi.
// Mashina chirog'iga ulangan: chiroq o'chiq bo'lsa, oddiy signal chaladi.
// Bir marta bosilsa DAVOM soniya chaladi, bosib turilsa qo'yib yuborilgandan keyin yana DAVOM soniya. Yana bosilsa, darrov o'chadi.
const DAVOM=4,UZOQ=170;
export function makeSirena({P,F,save,snd,net,cam,mumkin,toast}){
  const X={/** hozir chalinayotgan sirena turi, 0 - jim (YPX ham, tarmoq ham shundan biladi) */on:0,qoldi:0,bosiq:0};let nt=0,ds=0,ayt=0;
  const turi=()=>save.tun?.[save.car]?.s|0;
  X.bos=v=>{const s=turi();if(!s||!mumkin()){X.bosiq=0;snd.horn(v);if(v&&s&&!P.lights&&!F.on&&!ayt){ayt=1;toast('Sirena va migalka chiroqqa ulangan: chiroqni yoqsangiz ishlaydi.')}return}snd.horn(0);if(v){if(X.on&&!X.bosiq){X.bosiq=X.on=X.qoldi=0;snd.sirk('men',0);return}X.bosiq=1;X.on=s;X.qoldi=DAVOM}else if(X.bosiq){X.bosiq=0;X.qoldi=DAVOM}};
  X.jim=()=>{if(X.on){X.on=X.bosiq=X.qoldi=0;snd.sirk('men',0)}};
  X.tick=dt=>{if(X.on){if(!mumkin()||turi()!=X.on)X.jim();else{if(!X.bosiq)X.qoldi-=dt;if(X.qoldi<=0)X.jim();else snd.sirk('men',X.on,.9)}}
    if((nt-=dt)>0)return;nt=.12;let b=null,bd=UZOQ;if(net.on)for(const p of net.pl.values())if(p.sirt&&p.d<bd){b=p;bd=p.d}
    if(!b){if(ds){ds=0;snd.sirk('dost',0)}return}const f=Math.max(0,1-bd/UZOQ),c=cam();ds=1;snd.sirk('dost',b.sirt,f*f*.9,Math.max(-.85,Math.min(.85,(-(b.x-c.x)*c.dz+(b.z-c.z)*c.dx)/Math.max(6,bd))))};
  return X}
