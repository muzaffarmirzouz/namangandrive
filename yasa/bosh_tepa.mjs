// yasa/bosh_tepa.py uchun ma'lumot: binolar va mahalla ko'chalari. Ishlatish: node yasa/bosh_tepa.mjs <repo> > bino.json
import fs from 'node:fs';import path from 'node:path';const R=path.resolve(process.argv[2]||'.')+'/',A=[];
for(const f of fs.readdirSync(R+'shahar'))if(/^b_/.test(f)){const[,i,j]=f.match(/b_(\d+)_(-?\d+)/).map(Number),b=Buffer.from((await import(R+'shahar/'+f)).default,'base64');for(let q=0;q+8<=b.length;q+=8)A.push([-7200+i*1200+b.readUInt16LE(q)/50,-3600+j*1200+b.readUInt16LE(q+2)/50,b[q+4]/2,b[q+5]/2,b[q+6]/256*Math.PI,b[q+7]&15,b[q+7]>>4])}
const{OSMB}=await import(R+'bino_data.js'),K=await import(R+'shahar/ichki.js');let m=0;for(const a of K.KOC)for(let i=4;i<a.length;i+=2)m+=Math.hypot(a[i],a[i+1])/2;
console.error('binolar',A.length,'mahalla ko‘chalari, km',Math.round(m/1e3),'ko‘cha nomlari',new Set(K.NOM).size);process.stdout.write(JSON.stringify({A,O:OSMB,KOC:K.KOC}));
