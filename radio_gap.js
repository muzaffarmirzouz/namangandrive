// Radio boshlovchilarining gaplari. Ovozi yasa/ovoz.mjs orqali yaratiladi, keyin jingl va fon musiqasi bilan radio/ papkasidagi mp3 larga montaj qilinadi.
// rnam1, rnam2: boshlovchilar; rxit: reklama ovozi
const R=(id,...a)=>({id,a:a.map(([r,t,k],i)=>({id:`radio-${id}-${i}`,r,t,k:k||''}))});
export const EFIR=[
 R('n0',['rnam1','Assalomu alaykum, aziz tinglovchilar! Bu Namanganliklar radiosi, gullar shahrining o‘z ovozi. Qayerda bo‘lsangiz ham, yo‘lingiz oq, kayfiyatingiz gulday bo‘lsin!','quv']),
 R('n1',['rnam2','Bilasizmi, shahrimizning nomi qayerdan kelgan? Olimlar uni forscha «namak kon», ya’ni «tuz koni» degan so‘zga bog‘laydi. Qadimda bu yerda tuz qazib olingan ekan.'],['rnam1','Demak, Namangan azaldan odamlarning dasturxoniga ta’m berib kelgan! Zahiriddin Muhammad Bobur ham «Boburnoma» kitobida Namangan qishlog‘ini tilga olgan.','quv']),
 R('n2',['rnam1','Endi gullar haqida gaplashamiz. Birinchi gullar bayrami shahrimizda bir ming to‘qqiz yuz oltmish birinchi yilning avgust oyida o‘tgan. O‘shandan beri bu bayram Namanganning tashrif qog‘oziga aylandi.'],['rnam2','Ikki ming o‘n to‘qqizinchi yildan esa u xalqaro festival. Bobur nomidagi bog‘ gulga burkanadi, dunyoning turli burchagidan mehmon keladi.'],['rnam1','Bayramga hali bormagan bo‘lsangiz, bu yil albatta boring. Fotoaparatni ham unutmang!','quv']),
 R('n3',['rnam2','Shahar markazida Mulla Qirg‘iz madrasasi bor. U yigirmanchi asrning boshida, bir ming to‘qqiz yuz o‘ninchi va o‘n ikkinchi yillar orasida qurilgan. Peshtoqidagi naqshlarga qarab, vaqt o‘tganini ham sezmaysiz.'],['rnam1','Tarixni sevganlar qadimiy Axsikentga ham borsin. Aytishlaricha, kuchli zilziladan keyin u yerning aholisi Namanganga ko‘chib kelgan.']),
 R('n4',['rnam1','Namangan deganda faqat gul emas, hunar ham esga tushadi. Chust pichog‘i bilan Chust do‘ppisini kim bilmaydi?'],['rnam2','Boborahim Mashrab, Is’hoqxon Ibrat kabi buyuk insonlar ham shu zamin farzandlari. Shuning uchun bu yerda har ikkinchi odam she’r biladi, qolgani esa qo‘shiq aytadi!','quv']),
 R('n5',['rnam2','Hurmatli haydovchilar! Kamaringizni taqing va shoshilmang. Palov sovib qolmaydi, qozon ustida kutib turadi.'],['rnam1','Piyodalar yo‘lakchasida esa albatta to‘xtang. Balki o‘tayotgan odam qo‘shningizdir!','quv']),
 R('n6',['rnam1','Kechki sayr uchun eng zo‘r joylar: Afsonalar vodiysi, Chorsu va gul shaklidagi favvora. Telefoningizni zaryadlab oling, suratga tushmasdan ketolmaysiz.','quv']),
 R('n7',['rnam1','Namanganliklar radiosi! Musiqa, yangiliklar va yaxshi kayfiyat bir joyda. Ovozini balandroq qiling!','quv']),
 R('n8',['rnam2','Navbatdagi qo‘shiqni Namanganni sog‘inganlarga, uzoq yurtlarda yurgan hamshaharlarimizga atadik. Eshiting va esga oling!']),
 R('x5',['rxit','Mashinangiz chang bosib, rangi ko‘rinmay qoldimi? GTA Avtomoykaga kiring, yaltirab chiqadi! Reklama tugadi, xitlar davom etadi!','xush']),
 R('x6',['rxit','Do‘stlar bilan o‘ynagingiz kelyaptimi? Namcity Games klubi kutyapti! Kuchli kompyuterlar, qulay kreslolar, issiq qahva!','xush']),
 // qo'shiqlar oldidan
 R('s1',['rnam1','Endi shahrimiz haqidagi qo‘shiq: «Gullar shahri». Ovozini balandroq qiling!','quv']),
 R('s2',['rnam2','Chiroqlar yonganda shaharni bir aylanib chiqqanmisiz? Unda bu qo‘shiq sizga tanish: «Tungi Namangan».']),
 R('s3',['rnam1','Endi bozorga tushamiz! Savdolashishni bilmaganlar ham jo‘r bo‘ladi. «Chorsu bozori»!','quv']),
 R('s4',['rnam2','Bog‘da tanishganlarga, bir-birini topganlarga atalgan qo‘shiq: «Afsonalar bog‘ida».']),
 R('s5',['rnam1','Hammani o‘rnidan turg‘izadigan qo‘shiq keldi: «Raqsga tush»! Faqat rulda emas, kelishdikmi?','xush']),
 R('s6',['rnam1','Do‘stingiz onlayn-u, javob yozmayaptimi? Bu qo‘shiq aynan siz haqingizda: «Onlayn»!','quv']),
 R('s7',['rnam2','Kimnidir sog‘inganlarga atalgan qo‘shiq. «Qaytib kel».']),
 R('s8',['rnam1','Oynani tushiring, shamol kirsin! «Yozgi yo‘l»!','xush']),
 R('sa',['rnam2','Navbatdagi qo‘shiq ham ona shahrimizga atalgan. Nomi ham o‘zidek: «Namangan». Yoqimli tinglang!']),
 R('sb',['rnam1','Yana bitta «Namangan»! Bu shahar haqida nechta qo‘shiq aytilsa ham, baribir kam!','quv']),
 R('s9',['rnam1','Endi navbat siz tanlagan qo‘shiqqa. Marhamat!','quv']),
 // eskirmaydigan yangiliklar: sana yo'q, doimiy aylanadi
 R('y1',['rnam1','Namanganliklar radiosida yangiliklar. Avval sport, ya’ni Navbahor!','quv'],['rnam2','Namanganda ob-havodan keyin eng ko‘p beriladigan savol bitta: Navbahor qanday o‘ynadi? Lochinlarimiz bir ming to‘qqiz yuz to‘qson oltinchi yilda O‘zbekiston chempioni bo‘lgan, mamlakat kubogini esa uch marta yutgan.'],['rnam1','Markaziy stadionga yigirma mingdan ortiq muxlis sig‘adi. Qolganlar televizor oldida o‘tirib, murabbiydan ham yaxshi maslahat beradi!','quv'],['rnam2','Yutsa ham, yutqazsa ham, o‘zimizning jamoa. Olg‘a, Navbahor!','quv']),
 R('y2',['rnam1','Namanganliklar radiosi. Yo‘llardan xabar: metan shoxobchalarida yana navbat!'],['rnam2','Navbat shunchalik uzunki, oxirida turganlar boshidagilar bilan telefonda gaplashyapti. Kimdir choy damladi, kimdir yonidagi haydovchi bilan quda bo‘lib oldi.','quv'],['rnam1','Haydovchilarga maslahat: gaz tugashini kutib o‘tirmang, odam kam paytda, ertaroq yoki kechroq boring.'],['rnam2','Navbatsiz kirmoqchi bo‘lganlarga bitta gap: hamma ko‘rib turibdi, uyat bo‘ladi! Gaz quyilayotganda esa mashinadan tushing va cheka ko‘rmang.']),
 R('y3',['rnam1','Namanganliklar radiosida shahar yangiliklari.'],['rnam2','Gullar shahrida hammasi joyida: choyxonada osh damlandi, Chorsuda savdo qizg‘in, favvora oldida yana kimdir suratga tushyapti.'],['rnam1','Choyxonadagi muhokama ham o‘sha-o‘sha: birinchi mavzu Navbahor, ikkinchisi gaz navbati, uchinchisi kimning palovi mazaliroq. Uchinchisida hali ham kelisholmadik!','quv'],['rnam2','Boshqa xabarlarni Namanganliklar uz saytida va telegram kanalida o‘qing.']),
 R('y4',['rnam2','Yo‘l holati. Chorsu atrofida mashina ko‘p. Signal chalgan bilan yo‘l ochilmaydi, buni hammamiz sinab ko‘rganmiz.'],['rnam1','Shoshilmang! Namanganda hamma bir-birini taniydi, svetoforda ham salomlashib olasiz. Namanganliklar radiosi esa yo‘lda siz bilan!','quv']),
 // o'yin ko'chalaridagi voqealar: qo'shiq pasayadi, ustidan aytiladi
 R('zq',['rnam1','Tezkor xabar! O‘yin ko‘chalarida militsiyadan qochayotgan mashina ta’qib qilinyapti. Haydovchilar, ehtiyot bo‘ling va yo‘l bering!','quv']),
 R('zu',['rnam2','Namanganliklar uz xabar beradi: o‘yin ko‘chalarida qochgan haydovchi qo‘lga olindi va kameralar oldida butun Namangandan uzr so‘radi.']),
 R('za',['rnam2','O‘yin ko‘chalaridan xabar: yo‘lda avariya bo‘ldi, yordam yetib keldi. Tezlikni pasaytiring va masofa saqlang.']),
 R('ze',['rnam1','O‘yin ko‘chalaridan xabar: yana bir mashina jarima maydoniga olib ketildi. Yo‘lda to‘xtashdan oldin belgilarga qarang!']),
 R('zqish',['rnam1','Ob-havo. Shaharga qor yog‘yapti, yo‘llar sirpanchiq. Sekin haydang va issiq kiyining!']),
 R('zbahor',['rnam1','Ob-havo. Bahor keldi, daraxtlar gulladi. Oynani tushirib, gul hididan bahra oling!','quv']),
 R('zyoz',['rnam1','Ob-havo. Yoz keldi, kun issiq. Suv ichishni va soyada dam olishni unutmang!']),
 R('zkuz',['rnam1','Ob-havo. Kuz keldi, yo‘llarda barglar ko‘p. Burilishlarda sekinroq yuring!'])];
export const GAPR=EFIR.flatMap(e=>e.a);
