/* Katta 3D model fayllari (ichida faqat ma'lumot, kod emas). import() qilingan faylning butun matni brauzer xotirasida o'yin oxirigacha turib qoladi va ichidagi
   ma'lumot uning yonida ikkinchi nusxa bo'ladi. iPhone'da fayl oddiy matn sifatida o'qiladi: ma'lumot olingach, matnning o'zi bo'shatiladi.
   Fayl sahifa ochilishida brauzer keshiga tushgan bo'ladi, internetdan qayta olinmaydi. O'qib bo'lmasa, avvalgidek import() ishlaydi. */
import {TIKLA} from './util.js';
export const olib=async u=>{if(TIKLA)try{const r=await fetch(u,{cache:'force-cache'});if(r.ok){const t=await r.text();return JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))}}catch{}return(await import(u)).default};
export const JOYLAR=await olib('./cars/z/places.js');
