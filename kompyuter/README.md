# Namangan Drive, kompyuter dasturi (Windows)

Electron qobig'i. Oyna `https://namangandrive.uz` ni ochadi, lekin fayllarni diskdagi to'liq nusxadan beradi: internetsiz ham ochiladi, akkaunt va onlayn o'yin esa saytdagidek ishlaydi.

| Fayl | Vazifasi |
|---|---|
| `main.js` | oyna, ruxsatlar, sahifaga fayl berish, yangilikni tekshirish |
| `nusxa.js`, `manba.js` | diskdagi nusxa va uni yangilash: faqat o'zgargan fayllar, xeshi tekshiriladi, hammasi kelgach almashadi, ochilmasa oldingisiga qaytadi |
| `tarmoq.js` | bitta tarmoqdagi kompyuterlar internetsiz birga o'ynashi |
| `preload.cjs` | sahifa dasturdan so'ray oladigan bir nechta ish (`window.NDK`) |
| `yig.mjs`, `asos.mjs`, `ornatish.nsi`, `kochma.mjs` | yig'ish: o'rnatgich va fleshka nusxasi |

Sayt tomonida: `dastur.js`, `mahalliy.js` (faqat dasturda yuklanadi), `yuqori.js` («Eng yuqori» sifat), `joystik.js`.

## Yangilanish

- Saytga chiqarilgan har bir o'zgarish dasturga o'zi boradi: ochilishda va o'yin ochiq turganda yarim soatda bir tekshiriladi.
- Ro'yxat `nusxa` shoxidagi `royxat.json` dan olinadi (`.github/workflows/nusxa.yml` yozadi), u bo'lmasa GitHub API'dan.
- Yangi o'rnatgich faqat shu papkadagi fayllar yoki Electron o'zgarsa kerak bo'ladi.

## Sinash va yig'ish

```
cd kompyuter
npm ci
npm run sinov
node yig.mjs                 # chiqish/ ichida o'rnatgich va fleshka uchun zip
node yig.mjs <shox>          # sinov nusxasi: shox o'chirilguncha yangilikni shu shoxdan oladi
```

## Qoidalar

- Dastur bepul tarqatiladi: o'yindagi ba'zi modellar faqat notijorat foydalanishga ruxsat etilgan (`CREDITS.md`). `CREDITS.md` dastur papkasiga ham qo'yiladi.
- Mahalliy tarmoqdagi mezbonga ishonilmaydi: pul, sovg'a, admin xabari va akkaunt ma'lumoti u orqali o'tmaydi.
- Yangi manzil kerak bo'lsa, `main.js` dagi `RUXSAT` ro'yxatiga qo'shiladi va yangi o'rnatgich chiqariladi.
