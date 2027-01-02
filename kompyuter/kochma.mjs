// Fleshkaga yoziladigan (o'rnatilmaydigan) nusxa: chiqish/win-unpacked papkasidan zip. Ichidagi kochma.txt dasturga o'yin xotirasini shu papkada saqlashni aytadi.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const ch=path.join(import.meta.dirname,'chiqish'),v=JSON.parse(fs.readFileSync(path.join(import.meta.dirname,'package.json'))).version,d=path.join(ch,'Namangan Drive'),z=path.join(ch,`NamanganDrive-${v}-fleshka.zip`);
fs.rmSync(d,{recursive:true,force:true});fs.cpSync(path.join(ch,'win-unpacked'),d,{recursive:true});
fs.writeFileSync(path.join(d,'kochma.txt'),"Shu fayl turgan joyda o'yin xotirasi ham shu papkadagi \"malumot\" ichida saqlanadi va fleshka bilan birga yuradi.\r\nO'chirilsa, o'yin kompyuterning o'ziga saqlaydi.\r\n");
fs.rmSync(z,{force:true});process.platform=='win32'?execFileSync(path.join(process.env.SystemRoot,'System32','tar.exe'),['-a','-c','-f',z,'-C',ch,'Namangan Drive'],{stdio:'inherit'}):execFileSync('zip',['-q','-r','-1',z,'Namangan Drive'],{cwd:ch,stdio:'inherit'});
fs.rmSync(d,{recursive:true,force:true});console.log(path.basename(z),(fs.statSync(z).size/1e6).toFixed(0)+' MB');
