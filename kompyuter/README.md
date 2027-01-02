# Namangan Drive, kompyuter dasturi (Windows)

Electron qobig'i. Oyna `https://namangandrive.uz` ni ochadi, lekin fayllarni diskdagi to'liq nusxadan beradi: internetsiz ham ochiladi, akkaunt va onlayn o'yin esa saytdagidek ishlaydi.

| Fayl | Vazifasi |
|---|---|
| `main.js` | oyna, ruxsatlar, sahifaga fayl berish, yangilikni tekshirish |
| `nusxa.js`, `manba.js` | diskdagi nusxa va uni yangilash: faqat o'zgargan fayllar, xeshi tekshiriladi, hammasi kelgach almashadi, ochilmasa oldingisiga qaytadi |
| `tarmoq.js` | bitta tarmoqdagi kompyuterlar internetsiz birga o'ynashi |
| `preload.cjs` | sahifa dasturdan so'ray oladigan bir nechta ish (`window.NDK`) |
| `yig.mjs`, `asos.mjs`, `zip.mjs`, `kochma.mjs` | yig'ish: o'rnatgich, uning zip ichidagi nusxasi va fleshka nusxasi |
| `ornatgich/` | o'rnatgich: sahifalari, o'zbekcha matnlari va rasmlari |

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

O'rnatgich haqiqiy Windows'da `.github/workflows/ornatgich.yml` orqali sinaladi (`sinov/ornatgich.ps1`): sahifalar, kirillcha papka, qayta o'rnatish, ko'chirish, olib tashlash, o'yinning ochilishi.

## O'rnatgich

- Odatda administrator so'ralmaydi, dastur foydalanuvchining o'z papkasiga o'rnatiladi. Program Files kabi papka tanlansa, Windows ruxsat so'raydi va dastur hamma foydalanuvchiga o'rnatiladi.
- Yangiliklar o'rnatilgan papkaga emas, `%APPDATA%\Namangan Drive` ga yoziladi, shuning uchun har qanday papkada yangilanadi.
- Olib tashlaganda faqat o'zimiz qo'ygan fayllar o'chadi, yutuqlar so'ralsagina o'chadi.
- Imzo yo'q. Antivirus adashmasligi uchun: siqib yashiruvchi (packer) ishlatilmaydi, versiya ma'lumoti to'liq, internetdan qo'shimcha dastur yuklanmaydi.

## Hammaga chiqarish

`package.json` dagi versiyani oshirib, main'ga qo'shing va `dastur-v<versiya>` belgisini qo'ying. `.github/workflows/dastur-chiqarish.yml` o'rnatgichni yig'adi, Windows'da sinaydi va sinalgan faylni Releases'ga `NamanganDrive-ornatish.exe` nomi bilan qo'yadi. Saytdagi tugma doim oxirgisini beradi.

## Qoidalar

- Dastur bepul tarqatiladi: o'yindagi ba'zi modellar faqat notijorat foydalanishga ruxsat etilgan (`CREDITS.md`). `CREDITS.md` dastur papkasiga ham qo'yiladi.
- Mahalliy tarmoqdagi mezbonga ishonilmaydi: pul, sovg'a, admin xabari va akkaunt ma'lumoti u orqali o'tmaydi.
- Yangi manzil kerak bo'lsa, `main.js` dagi `RUXSAT` ro'yxatiga qo'shiladi va yangi o'rnatgich chiqariladi.
