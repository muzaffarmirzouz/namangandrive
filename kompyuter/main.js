// Namangan Drive, kompyuter dasturi. Oyna saytning o'z manzilini (https://namangandrive.uz) ochadi, lekin fayllar internetdan emas,
// diskdagi to'liq nusxadan beriladi (nusxa.js): internetsiz ham ochiladi, akkaunt va onlayn o'yin esa saytdagidek ishlaydi.
// Xavfsizlik: sahifada Node yo'q, sahifa alohida muhitda va qum qutida ishlaydi, faqat o'yinning o'z manzillariga ulanadi, tashqi havolalar oddiy brauzerda ochiladi.
import {app,BrowserWindow,ipcMain,net,powerSaveBlocker,session,shell} from 'electron';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import {Nusxa} from './nusxa.js';
import {manba,SAYT} from './manba.js';
import {Mezbon,mijoz,qidir,kartalar,manzilOqi,PORT} from './tarmoq.js';

const BU=import.meta.dirname,SINOV=!app.isPackaged,MUH=SINOV?process.env:{}; // sinov sozlamalari tayyor dasturda o'qilmaydi
// Fleshkadagi nusxa: yonida kochma.txt bo'lsa, o'yin xotirasi ham shu papkada turadi va fleshka bilan birga yuradi
const YON=path.dirname(app.getPath('exe')),KOCHMA=app.isPackaged&&fs.existsSync(path.join(YON,'kochma.txt'));
if(KOCHMA)app.setPath('userData',path.join(YON,'malumot'));else if(MUH.ND_JOY)app.setPath('userData',MUH.ND_JOY);
app.setAppUserModelId('uz.namangandrive.oyin');
// ikkita videokartasi bor noutbukda kuchlisi tanlanadi
app.commandLine.appendSwitch('force_high_performance_gpu');app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('disable-component-update');app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
if(!app.requestSingleInstanceLock())app.exit(0);

const MANZIL=SAYT+'/',XOST=['namangandrive.uz','www.namangandrive.uz'];
// sahifa ulana oladigan boshqa manzillar: o'yin serverlari va shrift
const RUXSAT=['akkaunt-server-production.up.railway.app','oyin-server-production.up.railway.app','fonts.googleapis.com','fonts.gstatic.com',...(MUH.ND_XOST?MUH.ND_XOST.split(','):[])];
const TUR={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json',webmanifest:'application/manifest+json',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',webp:'image/webp',avif:'image/avif',mp3:'audio/mpeg',ogg:'audio/ogg',wav:'audio/wav',m4a:'audio/mp4',txt:'text/plain; charset=utf-8',md:'text/plain; charset=utf-8',woff2:'font/woff2'};

const sozP=path.join(app.getPath('userData'),'oyna.json');let SOZ={};try{SOZ=JSON.parse(fs.readFileSync(sozP,'utf8'))||{}}catch{}
const sozYoz=o=>{Object.assign(SOZ,o);try{fs.writeFileSync(sozP,JSON.stringify(SOZ))}catch{}};
const jurnal=(...a)=>{const s=new Date().toISOString()+' '+a.map(x=>x instanceof Error?x.message:String(x)).join(' ');if(SINOV)console.log('[nd]',s);try{const f=path.join(app.getPath('userData'),'jurnal.txt');if(fs.existsSync(f)&&fs.statSync(f).size>2e5)fs.rmSync(f);fs.appendFileSync(f,s+'\n')}catch{}};

/* ---------- Tarmoq ---------- */
async function olish(u,{ms,eng}){let r;const c=new AbortController,v=setTimeout(()=>c.abort(),ms);try{try{r=await net.fetch(u,{signal:c.signal,cache:'no-store',credentials:'omit',bypassCustomProtocolHandlers:true})}catch(e){throw Object.assign(new Error('tarmoq: '+e.message),{tarmoq:1})}
    if(!r.ok)throw new Error(`javob ${r.status}: ${u}`);if(+r.headers.get('content-length')>eng)throw new Error('juda katta');const B=[];let n=0;for await(const b of r.body){n+=b.length;if(n>eng)throw new Error('juda katta');B.push(b)}return Buffer.concat(B)}finally{clearTimeout(v)}}

// shrift dastur ichida: internetsiz ham yozuvlar saytdagidek chiqadi. Sayt shriftini o'zgartirsa, yangisi internetdan olinadi
async function shrift(u){let f='';if(u.hostname=='fonts.googleapis.com'&&/^\?family=Archivo:wdth,wght@75\.\.125,400\.\.900(&display=swap)?$/.test(decodeURIComponent(u.search)))f='archivo.css';else if(u.hostname=='fonts.gstatic.com')f=/^\/nd\/(archivo-latin(?:-ext)?\.woff2)$/.exec(u.pathname)?.[1]||'';
  return f?new Response(await fsp.readFile(path.join(BU,'shrift',f)),{headers:{'content-type':f.endsWith('css')?TUR.css:TUR.woff2,'access-control-allow-origin':'*','cache-control':'no-cache'}}):null}

let N=null,OYNA=null,ochiqmi=false,yopilmoqda=false;
/* ---------- Sahifaga fayl berish ---------- */
async function ber(so){const u=new URL(so.url);
  if(!XOST.includes(u.hostname)){if(!RUXSAT.includes(u.hostname))return new Response('',{status:403});const sh=await shrift(u);if(sh)return sh;
    // so'rov shu yerdan o'tganda Origin yo'qoladi, server esa o'yin sahifasidan kelganini shundan biladi. Sahifaning haqiqiy manzili qo'yiladi
    const h=new Headers(so.headers);h.set('origin',SAYT);return net.fetch(so.url,{method:so.method,headers:h,...(['GET','HEAD'].includes(so.method)?{}:{body:await so.arrayBuffer()}),signal:so.signal,bypassCustomProtocolHandlers:true}).catch(()=>Response.error())}
  let p;try{p=decodeURIComponent(u.pathname).slice(1)||'index.html'}catch{return new Response('',{status:400})}
  const q=N.fayl(p);if(!q||!['GET','HEAD'].includes(so.method))return new Response('',{status:404,headers:{'content-type':'text/plain'}});
  const h={'content-type':TUR[p.split('.').pop().toLowerCase()]||'application/octet-stream','cache-control':'no-cache','accept-ranges':'bytes','x-content-type-options':'nosniff'};
  // qo'shiq va ovozlar bo'lib-bo'lib so'raladi
  const m=/^bytes=(\d*)-(\d*)$/.exec(so.headers.get('range')||'');if(m&&(m[1]||m[2])){const a=m[1]?+m[1]:Math.max(0,q.n-+m[2]),b=m[1]&&m[2]?Math.min(+m[2],q.n-1):q.n-1;if(a>b||a>=q.n)return new Response('',{status:416,headers:{'content-range':`bytes */${q.n}`}});
    const B=Buffer.alloc(b-a+1),F=await fsp.open(q.f);try{await F.read(B,0,B.length,a)}finally{await F.close()}return new Response(B,{status:206,headers:{...h,'content-length':String(B.length),'content-range':`bytes ${a}-${b}/${q.n}`}})}
  return new Response(so.method=='HEAD'?null:await fsp.readFile(q.f),{headers:{...h,'content-length':String(q.n)}})}

/* ---------- Oyna ---------- */
const tashqi=u=>{try{const x=new URL(u);if(['https:','http:','mailto:','tg:'].includes(x.protocol)){jurnal('brauzerda ochildi',x.host);if(MUH.ND_JIM)console.log('[nd] tashqi',u);else shell.openExternal(x.href)}}catch{}};
const bizniki=u=>{try{const x=new URL(u);return x.protocol=='https:'&&XOST.includes(x.hostname)}catch{return false}};
function oynaOch(){const w=new BrowserWindow({width:1280,height:760,minWidth:800,minHeight:480,show:false,backgroundColor:'#11101d',title:'Namangan Drive',icon:path.join(BU,'icon.png'),fullscreen:SOZ.ekran!==0&&!MUH.ND_OYNA,autoHideMenuBar:true,
    webPreferences:{preload:path.join(BU,'preload.cjs'),contextIsolation:true,sandbox:true,nodeIntegration:false,webviewTag:false,spellcheck:false,session:session.fromPartition('persist:oyin'),additionalArguments:[`--nd-nusxa=${app.getVersion()}`,`--nd-kochma=${KOCHMA?1:0}`],backgroundThrottling:true}});
  w.removeMenu();const C=w.webContents;
  C.setWindowOpenHandler(({url})=>{tashqi(url);return{action:'deny'}});
  C.on('will-navigate',e=>{if(!bizniki(e.url)){e.preventDefault();tashqi(e.url)}});C.on('will-redirect',e=>{if(!bizniki(e.url))e.preventDefault()});
  C.on('will-attach-webview',e=>e.preventDefault());
  // sahifa qayta ochilganda eng yangi to'liq nusxaga o'tiladi, ochiq turganda esa fayllar almashmaydi
  C.on('did-start-navigation',d=>{if(!d.isMainFrame||d.isSameDocument||!bizniki(d.url))return;ochiqmi=false;tarmoqUz();N.tanla();N.ochila();jurnal('sahifa ochilyapti, nusxa',N.faol?.c.slice(0,7))});
  C.on('before-input-event',(e,i)=>{if(i.type!='keyDown')return;if(i.key=='F11'||i.key=='Enter'&&i.alt){e.preventDefault();ekran()}else if(i.control&&['r','R'].includes(i.key)||i.key=='F5'){e.preventDefault()}else if(i.control&&['+','-','=','0'].includes(i.key))e.preventDefault();else if(SINOV&&i.key=='F12')C.toggleDevTools()});
  C.on('render-process-gone',(_,d)=>{jurnal('sahifa yopildi',d.reason);if(!yopilmoqda&&!['clean-exit','killed'].includes(d.reason))setTimeout(()=>{if(!w.isDestroyed())w.loadURL(MANZIL)},500)});
  C.on('did-fail-load',(_,k,s,u,asosiy)=>{if(asosiy&&k!=-3)jurnal('ochilmadi',k,s,u)});
  w.once('ready-to-show',()=>w.show());
  w.on('close',e=>{if(yopilmoqda||!bizniki(C.getURL()))return;e.preventDefault();yopilmoqda=true;C.send('yopilish');setTimeout(mezbonYop,1200);setTimeout(()=>app.exit(0),3000)});
  return w}
const ekran=()=>{const f=!OYNA.isFullScreen();OYNA.setFullScreen(f);sozYoz({ekran:f?1:0})};
// xabar faqat o'z oynamizdagi o'yin sahifasidan qabul qilinadi
const on=(n,f)=>ipcMain.on(n,(e,...a)=>{if(OYNA&&e.sender==OYNA.webContents&&e.senderFrame===OYNA.webContents.mainFrame&&bizniki(e.senderFrame.url))f(...a)});

/* ---------- Bitta tarmoqdagi kompyuterlar (tarmoq.js) ---------- */
// Port faqat o'yinchi o'zi o'yin ochganida ochiladi. Sahifa tarmoqqa o'zi chiqmaydi: faqat shu yerdagi bir nechta ishni so'raydi
let MZ=null;const TQ=new Map,tpx=MUH.ND_PORT?+MUH.ND_PORT:PORT;
const tHol=()=>({ochiq:MZ?{nom:MZ.nom,k:MZ.haqida().k,m:MZ.eng,ip:kartalar().map(k=>k.ip+(MZ.tcp==PORT?'':':'+MZ.tcp))}:null,tarmoq:kartalar().length>0});
const mezbonYop=()=>{MZ?.yop();MZ=null;powerSaveBlocker.isStarted(tpB)&&powerSaveBlocker.stop(tpB)};let tpB=-1;
function tarmoqQur(){const ol=(n,f)=>ipcMain.handle(n,(e,...a)=>{if(!OYNA||e.sender!=OYNA.webContents||e.senderFrame!==OYNA.webContents.mainFrame||!bizniki(e.senderFrame.url))throw new Error('ruxsat yo‘q');return f(...a)});
  ol('t-hol',tHol);ol('t-yop',()=>{mezbonYop();return tHol()});ol('t-qidir',()=>qidir({port:tpx,ozim:MZ?.id||''}));
  ol('t-och',async nom=>{if(!MZ){const m=new Mezbon({nom,port:tpx,jurnal});try{await m.och();MZ=m;tpB=powerSaveBlocker.start('prevent-app-suspension');jurnal('tarmoqda o‘yin ochildi, port',m.tcp)}catch(e){jurnal('tarmoq:',e);return{...tHol(),xato:1}}}return tHol()});
  // har ulanish o'z raqami bilan: sahifa qayta ochilsa, hammasi yopiladi
  on('t-ulan',(id,m)=>{if(!Number.isInteger(id)||TQ.size>3)return;const C=OYNA.webContents,ber=(k,x)=>{if(TQ.has(id)&&!C.isDestroyed())C.send('tq',id,k,x)},yopildi=s=>{ber('yopildi',s??0);TQ.delete(id)},xabar=x=>ber('xabar',Buffer.isBuffer(x)?new Uint8Array(x):JSON.stringify(x));
    if(m==='ozim'){if(!MZ){TQ.set(id,{yop(){}});return yopildi(3)}let c;TQ.set(id,{yubor:x=>c?.yubor(x),yop:()=>c?.yop()});c=MZ.ichdan(xabar,()=>yopildi(1));ber('ochildi');return}
    const a=manzilOqi(m);TQ.set(id,{yop(){}});if(!a)return yopildi(3);TQ.set(id,mijoz(a,{ochildi:()=>ber('ochildi'),xabar,yopildi}))});
  on('t-yubor',(id,x)=>{const q=TQ.get(id);if(!q?.yubor)return;if(typeof x=='string'){if(x.length>8000)return;let m;try{m=JSON.parse(x)}catch{return}q.yubor(m)}else if(x instanceof Uint8Array)q.yubor(Buffer.from(x))});
  on('t-uz',id=>{TQ.get(id)?.yop();TQ.delete(id)})}
const tarmoqUz=()=>{for(const q of TQ.values())q.yop();TQ.clear()};

/* ---------- Yangilik ---------- */
let ochT=0;
async function kutish(){ // ochilishdan oldin: net bor bo'lsa, yangilik shu yerning o'zida yuklanadi
  const K=new BrowserWindow({width:620,height:420,resizable:false,maximizable:false,fullscreenable:false,show:false,backgroundColor:'#11101d',title:'Namangan Drive',icon:path.join(BU,'icon.png'),autoHideMenuBar:true,webPreferences:{preload:path.join(BU,'kutish_preload.cjs'),contextIsolation:true,sandbox:true,nodeIntegration:false}});K.removeMenu();
  K.webContents.on('will-navigate',e=>e.preventDefault());K.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  let yopildi=false;K.on('close',()=>{yopildi=true;if(!K._tugadi)app.exit(0)});K.once('ready-to-show',()=>K.show());await K.loadFile(path.join(BU,'kutish.html'));
  const hol=h=>{if(!K.isDestroyed())K.webContents.send('hol',h)},eski=new Promise(r=>ipcMain.once('eski',(e)=>{if(e.sender==K.webContents)r('eski')}));ipcMain.on('chiq',e=>{if(!K.isDestroyed()&&e.sender==K.webContents)app.exit(0)});
  hol({m:'Yangilik tekshirilmoqda…'});const bosh=!N.faol;
  const ish=(async()=>{const y=await N.tekshir();if(!y)return'yoq';jurnal('yangilik',y.r.c.slice(0,7),y.kerak.length+' ta fayl',(y.hajm/1e6).toFixed(1)+' MB');
      await N.yukla(y,(bor,jami)=>hol({bor,jami,tugma:!bosh}));jurnal('yangilik tayyor');return'yangi'})().catch(e=>{jurnal('yangilik olinmadi:',e);return'xato'});
  // javob 4 soniyada kelmasa kutilmaydi; yuklash boshlangan bo'lsa, tugashi yoki tugma bosilishi kutiladi
  const t=Date.now();let r=await Promise.race([ish,new Promise(r=>setTimeout(r,4000,'kech'))]);if(r=='kech'&&N.ish)r=await Promise.race([ish,eski]);
  if(bosh&&!N.faol){if(r!='yangi')r=await ish;N.tanla();if(!N.faol){hol({x:'O‘yin fayllari topilmadi. Internetga ulanib, dasturni qayta oching.',tugma:1});await new Promise(()=>{})}}
  N.tanla();jurnal('kutish',r,Date.now()-t+' ms');return()=>{K._tugadi=1;if(!yopildi&&!K.isDestroyed())K.close()}}
// o'yin ochiq turganda: yarim soatda bir tekshiriladi, tayyor bo'lgach sahifaga aytiladi. O'yin o'zi uzilmaydi
async function fonda(){if(N.ish)return;try{const y=await N.tekshir();if(!y)return;jurnal('fonda yangilik',y.r.c.slice(0,7),y.kerak.length+' ta fayl');await N.yukla(y);if(OYNA&&!OYNA.isDestroyed())OYNA.webContents.send('yangilik')}catch(e){jurnal('fonda:',e)}}

app.on('second-instance',()=>{if(OYNA){if(OYNA.isMinimized())OYNA.restore();OYNA.focus()}});
app.on('window-all-closed',()=>{if(ochiqmi!==null&&OYNA)app.exit(0)});
app.on('web-contents-created',(_,C)=>C.on('select-hid-device',(e,d,f)=>{e.preventDefault();f(d.deviceList[0]?.deviceId||'')}));
app.whenReady().then(async()=>{
  const S=session.fromPartition('persist:oyin'),M=new Set(['media','fullscreen','pointerLock','hid','clipboard-sanitized-write','screen-wake-lock','keyboardLock']);
  S.setPermissionRequestHandler((C,p,f,d)=>f(M.has(p)&&bizniki(d.requestingUrl||C.getURL())&&!(p=='media'&&d.mediaTypes?.includes('video'))));S.setPermissionCheckHandler((C,p,o)=>M.has(p)&&bizniki(o));S.setDevicePermissionHandler(d=>d.deviceType=='hid'&&bizniki(d.origin));
  S.on('will-download',e=>e.preventDefault());
  // http va boshqa manzillarga umuman chiqilmaydi
  S.webRequest.onBeforeRequest((d,f)=>{let ok=false;try{const u=new URL(d.url);ok=['data:','blob:'].includes(u.protocol)||['https:','wss:'].includes(u.protocol)&&(XOST.includes(u.hostname)||RUXSAT.includes(u.hostname))||SINOV&&(u.protocol=='devtools:'||!!MUH.ND_XOST&&RUXSAT.includes(u.hostname))}catch{}f({cancel:!ok})});
  const asos=MUH.ND_ASOS||path.join(app.isPackaged?process.resourcesPath:BU,'asos');let shox='';try{shox=String(JSON.parse(fs.readFileSync(path.join(asos,'royxat.json'),'utf8')).shox||'')}catch{}
  N=new Nusxa({asos,joy:path.join(app.getPath('userData'),'nusxa'),manba:manba(olish,{shox,...(MUH.ND_MANBA?JSON.parse(MUH.ND_MANBA):{})})});
  await N.tozala();jurnal('dastur',app.getVersion(),KOCHMA?'ko‘chma':'','nusxa',N.faol?.c.slice(0,7)||'yo‘q');
  S.protocol.handle('https',q=>ber(q).catch(e=>{jurnal('fayl:',e);return new Response('',{status:502})}));
  const yop=await kutish();OYNA=oynaOch();powerSaveBlocker.start('prevent-display-sleep');
  tarmoqQur();on('tayyor',()=>{ochiqmi=true;clearTimeout(ochT);N.ochildi();jurnal('o‘yin ochildi')});on('xato',()=>{N.ochilmadi();jurnal('o‘yin ochilmadi, nusxa',N.faol?.c.slice(0,7))});on('yopil',()=>app.exit(0));on('ekran',ekran);on('chiq',()=>OYNA.close());
  OYNA.once('show',yop);OYNA.loadURL(MANZIL);setInterval(fonda,MUH.ND_TEZ?+MUH.ND_TEZ:18e5)}).catch(e=>{jurnal('xato',e?.stack||e);app.exit(1)});
