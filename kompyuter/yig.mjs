// Windows uchun to'liq yig'ish: node yig.mjs [shox]   (oldin: npm ci)
// Natija: chiqish/NamanganDrive-<versiya>-ornatish.exe, shu faylning zip ichidagi nusxasi va chiqish/NamanganDrive-<versiya>-fleshka.zip. Linux'da ham, Windows'da ham yig'iladi, wine kerak emas.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const D=import.meta.dirname,ch=path.join(D,'chiqish'),v=JSON.parse(fs.readFileSync(path.join(D,'package.json'))).version,ish=(f,a,o={})=>execFileSync(f,a,{cwd:D,stdio:'inherit',...o});
ish(process.execPath,['asos.mjs','..','asos',...process.argv.slice(2,3)]);
ish(process.execPath,[path.join(D,'node_modules','electron-builder','cli.js'),'--win','dir','--x64','--publish','never']);
// makensis: electron-builder o'zi uchun yuklab qo'yadigan NSIS yoki NSISDIR da ko'rsatilgani
const topNsis=()=>{if(process.env.NSISDIR)return process.env.NSISDIR;const c=path.join(os.homedir(),'.cache','electron-builder');for(const a of fs.existsSync(c)?fs.readdirSync(c):[])if(/^nsis-\d/.test(a))for(const b of fs.readdirSync(path.join(c,a)))if(fs.existsSync(path.join(c,a,b,'Include')))return path.join(c,a,b);throw new Error('NSIS topilmadi: NSISDIR ni bering')};
const n=topNsis(),mk=process.platform=='win32'?path.join(n,'makensis.exe'):path.join(n,'linux','makensis'),ico=fs.readdirSync(path.join(ch,'.icon-ico')).find(f=>f.endsWith('.ico'));
// olib tashlaganda faqat o'zimiz qo'ygan fayllar o'chishi uchun ularning ro'yxati
const W=path.join(ch,'win-unpacked'),roy=path.join(ch,'fayllar.nsh');
fs.writeFileSync(roy,'\uFEFF'+fs.readdirSync(W,{withFileTypes:true}).map(f=>(f.isDirectory()?'RMDir /r':'Delete')+` "$YOL\\${f.name}"`).join('\r\n')+'\r\n');
ish(mk,['-V2','-WX','-INPUTCHARSET','UTF8',`-DVERSIYA=${v}`,`-DMANBA=${W}`,`-DROYXAT=${roy}`,`-DCHIQISH=${path.join(ch,`NamanganDrive-${v}-ornatish.exe`)}`,`-DBELGI=${path.join(ch,'.icon-ico',ico)}`,'ornatgich.nsi'],{cwd:path.join(D,'ornatgich'),env:{...process.env,NSISDIR:n}});
// Brauzer yoki messenjer .exe nomini o'zgartirib yubormasligi uchun o'rnatgich zip ichida ham beriladi
ish(process.execPath,['zip.mjs']);
ish(process.execPath,['kochma.mjs']);
for(const f of fs.readdirSync(ch))if(/\.(exe|zip)$/.test(f))console.log(f,(fs.statSync(path.join(ch,f)).size/1e6).toFixed(0)+' MB');
