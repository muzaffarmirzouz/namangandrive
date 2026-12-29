// Radio boshlovchilarining gaplari. Ovozi yasa/ovoz.mjs orqali yaratiladi, keyin jingl va fon musiqasi bilan radio/ papkasidagi mp3 larga montaj qilinadi.
// rnam1, rnam2: Namangan radiosi; rxit: XIT FM; rclub: Club Radio
const R=(id,...a)=>({id,a:a.map(([r,t,k],i)=>({id:`radio-${id}-${i}`,r,t,k:k||''}))});
export const EFIR=[
 R('n0',['rnam1','Assalomu alaykum, aziz tinglovchilar! Bu Namangan radiosi, gullar shahrining o‘z ovozi. Qayerda bo‘lsangiz ham, yo‘lingiz oq, kayfiyatingiz gulday bo‘lsin!','quv']),
 R('n1',['rnam2','Bilasizmi, shahrimizning nomi qayerdan kelgan? Olimlar uni forscha «namak kon», ya’ni «tuz koni» degan so‘zga bog‘laydi. Qadimda bu yerda tuz qazib olingan ekan.'],['rnam1','Demak, Namangan azaldan odamlarning dasturxoniga ta’m berib kelgan! Zahiriddin Muhammad Bobur ham «Boburnoma» kitobida Namangan qishlog‘ini tilga olgan.','quv']),
 R('n2',['rnam1','Endi gullar haqida gaplashamiz. Birinchi gullar bayrami shahrimizda bir ming to‘qqiz yuz oltmish birinchi yilning avgust oyida o‘tgan. O‘shandan beri bu bayram Namanganning tashrif qog‘oziga aylandi.'],['rnam2','Ikki ming o‘n to‘qqizinchi yildan esa u xalqaro festival. Bobur nomidagi bog‘ gulga burkanadi, dunyoning turli burchagidan mehmon keladi.'],['rnam1','Bayramga hali bormagan bo‘lsangiz, bu yil albatta boring. Fotoaparatni ham unutmang!','quv']),
 R('n3',['rnam2','Shahar markazida Mulla Qirg‘iz madrasasi bor. U yigirmanchi asrning boshida, bir ming to‘qqiz yuz o‘ninchi va o‘n ikkinchi yillar orasida qurilgan. Peshtoqidagi naqshlarga qarab, vaqt o‘tganini ham sezmaysiz.'],['rnam1','Tarixni sevganlar qadimiy Axsikentga ham borsin. Aytishlaricha, kuchli zilziladan keyin u yerning aholisi Namanganga ko‘chib kelgan.']),
 R('n4',['rnam1','Namangan deganda faqat gul emas, hunar ham esga tushadi. Chust pichog‘i bilan Chust do‘ppisini kim bilmaydi?'],['rnam2','Boborahim Mashrab, Is’hoqxon Ibrat kabi buyuk insonlar ham shu zamin farzandlari. Shuning uchun bu yerda har ikkinchi odam she’r biladi, qolgani esa qo‘shiq aytadi!','quv']),
 R('n5',['rnam2','Hurmatli haydovchilar! Kamaringizni taqing va shoshilmang. Palov sovib qolmaydi, qozon ustida kutib turadi.'],['rnam1','Piyodalar yo‘lakchasida esa albatta to‘xtang. Balki o‘tayotgan odam qo‘shningizdir!','quv']),
 R('n6',['rnam1','Kechki sayr uchun eng zo‘r joylar: Afsonalar vodiysi, Chorsu va gul shaklidagi favvora. Telefoningizni zaryadlab oling, suratga tushmasdan ketolmaysiz.','quv']),
 R('n7',['rnam1','Namangan radiosi! Bu yerda faqat Namangan haqidagi qo‘shiqlar yangraydi. Ovozini balandroq qiling!','quv']),
 R('n8',['rnam2','Navbatdagi qo‘shiqni Namanganni sog‘inganlarga, uzoq yurtlarda yurgan hamshaharlarimizga atadik. Eshiting va esga oling!']),
 R('x0',['rxit','XIT FM! Faqat o‘zbekcha qo‘shiqlar, faqat zo‘r kayfiyat! Ruldamisiz? Unda ovozini balandlating!','xush']),
 R('x1',['rxit','XIT FM! Hozir hammani o‘rnidan turg‘izadigan qo‘shiq: «Raqsga tush»! Rulda raqsga tushmang, qizil chiroqda esa ozgina mumkin!','xush']),
 R('x2',['rxit','Do‘stingiz onlayn-u, javob yozmayaptimi? Unda bu qo‘shiq aynan siz haqingizda! XIT FMda «Onlayn»!','xush']),
 R('x3',['rxit','Endi biroz sekinroq. Kimnidir sog‘inganlarga atalgan qo‘shiq. XIT FMda «Qaytib kel».']),
 R('x4',['rxit','Oynani tushiring, shamol kirsin! Yo‘lga chiqdik! XIT FMda «Yozgi yo‘l»!','xush']),
 R('x5',['rxit','Mashinangiz chang bosib, rangi ko‘rinmay qoldimi? GTA Avtomoykaga kiring, yaltirab chiqadi! Reklama tugadi, xitlar davom etadi!','xush']),
 R('x6',['rxit','Do‘stlar bilan o‘ynagingiz kelyaptimi? Namcity Games klubi kutyapti! Kuchli kompyuterlar, qulay kreslolar, issiq qahva!','xush']),
 R('x7',['rxit','XIT FM eslatadi: radar kulib suratga olmaydi. Tezlikni kuzating, pulingizni avaylang!','xush']),
 R('c0',['rclub','Club Radio. Faqat xorij qo‘shiqlari. Tun endi boshlandi.']),
 R('c1',['rclub','Club Radio. Chiroqlar yonyapti, shahar uxlamaydi. Ketdik!']),
 R('c2',['rclub','Bass kuchli, yo‘l silliq. Kamar taqilgan bo‘lsa, ovozini oxirigacha burang.']),
 R('c3',['rclub','Siz bilan yana Club Radio. Navbat raqs maydonchasini yoqib yuboradigan kuyga.']),
 R('c4',['rclub','Club Radio. Tong otguncha to‘xtamaymiz. Lekin qizil chiroqda, albatta, to‘xtaymiz.'])];
export const GAPR=EFIR.flatMap(e=>e.a);
