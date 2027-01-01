// O'yindagi barcha gaplar: kim aytadi (rol) va nima deydi. Ovoz fayllari shu ro'yxatdan yaratiladi (yasa/ovoz.mjs).
// Suhbatlardagi voqealar o'yin shahriga oid, haqiqiy xabarlar emas.
const hash=s=>{let h=0x811c9dc5,g=0x1b873593;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h=Math.imul(h^c,16777619)>>>0;g=Math.imul(g^c,2246822519)>>>0;g^=g>>>13}return h.toString(36)+(g>>>0).toString(36).slice(0,4)};
export const ALL=new Map();
// k: ovoz ohangi uchun ko'rsatma, ekranda ko'rinmaydi. s: ovoz yaratuvchiga boradigan yozuv, tinish belgisi yoki talaffuz uchun t dan farq qilsa
const L=(r,t,k='',s='')=>{const o={r,t,k,id:r+'-'+hash(r+'|'+k+'|'+t+(s&&'|'+s))};if(s)o.s=s;ALL.set(o.id,o);return o};
const M=(r,a,k)=>a.map(t=>L(r,t,k));
/* ---- YPX xodimlari (ko'chada): har inspektorning ovozi har xil ---- */
export const YPX=['ypx1','ypx2'].map((r,i)=>({
 toxta:M(r,[['Haydovchi! Mashinani chetga oling va to‘xtating!','Oldinda to‘xtang! O‘ng tomonga oling!'][i]],'loud'),
 salom:L(r,['Assalomu alaykum, haydovchi! Yo‘l-patrul xizmati. Hujjatlaringizni ko‘rsating.','Assalomu alaykum! Yo‘l harakati xavfsizligi xodimiman. Guvohnoma va texpasportni bering.'][i]),
 speed:L(r,['Tezlikni oshirdingiz. Shahar ichida oltmishdan tez yurish mumkin emas.','Radar tezligingiz yuqori ekanini ko‘rsatdi. Bu yerda chegara oltmish kilometr.'][i]),
 red:L(r,['Siz qizil chiroqda o‘tib ketdingiz. Bu juda xavfli!','Svetofor qizil edi, siz esa to‘xtamadingiz.'][i]),
 wrong:L(r,['Siz qarama-qarshi yo‘nalishda yurdingiz. Odamlarning hayotini xavf ostiga qo‘ydingiz!','Bu yerda qarama-qarshi harakat taqiqlangan. Belgini ko‘rmadingizmi?'][i]),
 yoz:L(r,['Yaxshi. Hozir bayonnoma yozaman.','Tushunarli. Bayonnomani rasmiylashtiramiz.'][i]),
 yoq:L(r,['Uzringiz qabul, lekin qoida hammaga bir xil. Bayonnoma yozishga majburman.','Sizni tushunaman, biroq qonun hammaga teng. Jarima to‘laysiz.'][i]),
 kech:L(r,['Mayli, bu safar ogohlantirish bilan cheklanamiz. Tezlikka rioya qiling, oq yo‘l!','Bo‘pti, birinchi va oxirgi marta kechiraman. Ehtiyot bo‘lib haydang!'][i]),
 oqyol:L(r,['Mana hujjatlaringiz. Qoidalarga rioya qiling, oq yo‘l!','Rasmiylashtirildi. Boshqa qoida buzmang, yaxshi boring!'][i])}));
export const MEN={salom:L('men','Vaalaykum assalom. Mana, marhamat.'),uzr:L('men','Uzr, aka, e’tibor bermay qolibman. Bir safar kechiring.'),rozi:L('men','Roziman, ayb o‘zimda. Yozavering.'),rahmat:L('men','Rahmat, aka! Boshqa takrorlanmaydi.')};
/* ---- Quvish: ratsiya ---- */
export const RAT={
 bosh:[[L('rat1','Barcha ekipajlarga! Haydovchi to‘xtash talabiga bo‘ysunmadi, quvyapman!'),L('rat2','Markaz tushundi. Yaqin ekipajlar, yordamga chiqing!')],[L('rat3','Markaz, markaz! Mashina qochib ketyapti, ortidan ketyapman!'),L('rat2','Qabul qilindi. Uni yo‘qotmang!')]],
 // quvish boshidagi gaplar ortidan har safar aytiladi, yigit va qizga bitta yozuv
 press:L('rat1','Press Qahramonga xabar bering!'),
 yana:[L('rat1','Ikkinchi ekipaj ham quvishga qo‘shildi.'),L('rat3','O‘ttiz birinchi yetib keldi, chap tomondan kiraman.'),L('rat1','Yana bir ekipaj keldi. Yo‘lini to‘samiz!')],
 tez:[L('rat3','Juda tez ketyapti, yuzdan oshdi! Ehtiyot bo‘linglar, yo‘lda odam ko‘p!'),L('rat1','Tezligi juda baland! Piyodalarni ogohlantiring!')],
 oddiy:[L('rat3','qochishidan Damaschiga o‘xshayapti','quv','Qochishidan Damaschiga o‘xshayapti!'),L('rat1','Oldimda ketyapti, masofa ellik metr.'),L('rat3','Qatorlar orasidan o‘tyapti, ushlab turibman!'),L('rat2','Markaz so‘rayapti: hozir qayerdasizlar?'),L('rat1','Keyingi chorrahada yo‘lini to‘samiz.'),L('rat3','To‘xtaydigan ko‘rinmaydi. Davom etamiz!')],
 joy:{chorsu:L('rat1','Chorsu tomonga burildi! Chorsudagi ekipaj, kutib oling!'),bozor:L('rat3','Yangi bozor oldidan o‘tyapti, odam juda gavjum!'),park:L('rat1','Afsonalar vodiysi yonidan o‘tdi, tezligini pasaytirmayapti!'),aero:L('rat3','Aeroport tomonga qarab ketyapti!'),sardoba:L('rat1','Sardoba bozori tomonga ketdi!')},
 kor:[L('rat3','Ko‘zdan yo‘qotdim! Kim ko‘rib turibdi?'),L('rat2','Hamma ko‘chalarni tekshiring, uzoqqa ketolmaydi!')],
 yot:L('rat1','Diqqat! Yo‘lda odam jarohatlandi! Zudlik bilan tez yordam yuboring!'),
 tutdi:[L('rat1','Mashina to‘xtadi! O‘rab oling, qo‘lga olamiz!'),L('rat3','Bo‘ldi, to‘xtatdik! Hech kim yaqinlashmasin!')],
 qochdi:L('rat2','Uni yo‘qotdik. Mashina raqami bor, kameradan topamiz.'),
 // karnaydan, navbat bilan. Shevadagi gaplar egasi yozganidek turadi, adabiy tilga o'girilmaydi
 karnay:[L('ypx1','yetib olsam menikisan shoshmay tur','loud','Yetib olsam menikisan, shoshmay tur!'),L('ypx1','Haydovchi! Darhol to‘xtang! Qochishdan foyda yo‘q!','loud'),
  L('ypx1','vay achani imgur yetvolaylik, onangni uchqo‘rg‘ondan ko‘rsataman','loud','Vay, achani imgur! Yetvolaylik, onangni Uchqo‘rg‘ondan ko‘rsataman!'),L('ypx1','Oxirgi marta ogohlantiraman! Mashinani to‘xtating!','loud')]};
/* ---- Qo'lga olish va militsiyaxona: qo'pol muomala ---- */
export const QOL={tush:L('ypx1','Motorni o‘chir! Ikki qo‘lingni ko‘tarib, mashinadan tush!','loud'),yot:L('ypx1','Yerga yot! Qimirlama!','loud'),tur:L('ypx1','Tur o‘rningdan. Bo‘limga ketdik!','rude'),tushing:L('ypx2','Mashinadan tushing. Biz bilan bo‘limga borasiz.')};
/* ---- Hokim korteji: oldindagi YPX mashinasi karnayidan ---- */
export const KRV={yol:[L('ypx1','Hurmatli haydovchilar, yo‘lni bo‘shatinglar! Viloyat hokimi o‘tyapti, o‘ng tomonga oling!','loud'),L('ypx1','Yo‘lni bo‘shatinglar! Viloyat hokimi o‘tyapti!','loud'),L('ypx1','Diqqat! Hokim kelyapti, yo‘l bo‘shating!','loud'),L('ypx1','Hurmatli haydovchilar! Hokim kelyapti. O‘ng tomonga oling, yo‘l bo‘shating!','loud')],sen:[L('ypx1','Oldindagi mashina! O‘ngga oling, yo‘l bering!','loud'),L('ypx1','Haydovchi! Yo‘lni to‘smang, tez chetga oling!','loud')],rah:L('ypx1','Rahmat. Harakatni davom ettirishingiz mumkin.')};
export const IIB={
 yur:[L('terg','Yur, yur! Tezroq qadam tashla!','rude'),L('terg','Mana bu yerda boshqacha gaplashamiz sen bilan!','rude')],
 foto:[L('nav1','Devorga tur! Kameraga qara, qimirlama!','rude'),L('nav1','Endi yoningga buril! Tez bo‘l!','rude')],
 ask:[L('terg','O‘tir! Ko‘zimga qarab gapir: nega to‘xtash talabiga bo‘ysunmading?','rude'),L('terg','Shuncha odamning hayotini xavf ostiga qo‘yding! Buni tushunasanmi o‘zi?','rude'),L('terg','Xo‘sh, endi seni nima qilaylik? O‘zing ayt!','rude')],
 // 2-savolning ikkinchi varianti, eskisi bilan almashib chiqadi. Shevada, egasi yozganidek
 davlat:L('terg','manga qarang sag‘zixon, Kim ruxsat berdi bunaqa qilib yurishga davlat bilang ekalashmang xo‘pmi?','rude','Manga qarang, sag‘zixon! Kim ruxsat berdi bunaqa qilib yurishga? Davlat bilang ekalashmang, xo‘pmi?'),
 jav:[[L('men','Qo‘rqib ketdim, aka.'),L('men','Juda shoshayotgan edim.'),L('men','Signalni ko‘rmay qoldim.')],[L('men','Ha, tushundim. Ayb o‘zimda.'),L('men','Hech kimga zarar yetmadi-ku.')],[L('men','Jarimasini to‘layman, aka.'),L('men','Sizlar bilasizlar.')]],
 rad:[L('terg','Bahonangni o‘zingga ol! Hammasi bayonnomaga yoziladi.','rude'),L('terg','Tushungan bo‘lsang, yaxshi. Boshqa takrorlanmasin!','rude'),L('terg','Bugun yetmadi, ertaga yetadi! Miyangga quyib ol buni!','rude'),L('terg','Unda gapni qisqa qilamiz.','rude')],
 // so'roqning oxirgi gapi, keyin uzr so'rash boshlanadi. Qizga ham aynan shu yozuv, shuning uchun pastdagi YM(IIB) da yo'q
 press:L('terg','Press Qahramonni chaqiringlar, uzr so‘ratib Namanganliklar kanalida chiqarsin!','tet'),
 uzr:L('terg','Endi kameraga qarab, butun Namangandan uzr so‘raysan! Seni Namanganliklar telegram kanaliga joylaymiz, hamma ko‘rib qo‘ysin!','rude'),kam:L('nav1','Kameralar yoniq, yozuv ketyapti. Boshla!'),
 men:L('men','Assalomu alaykum, aziz namanganliklar! Men qoidani buzib, xodimlardan qochdim va odamlarning hayotini xavf ostiga qo‘ydim. Butun Namangandan chin dildan uzr so‘rayman. Boshqa hech qachon takrorlanmaydi!'),
 menq:L('men','Assalomu alaykum, aziz namanganliklar! Men mashinada odamni urib yubordim va voqea joyidan qochdim. Jabrlanuvchidan va butun Namangandan chin dildan uzr so‘rayman. Boshqa hech qachon takrorlanmaydi!'),
 chiq:L('terg','Bo‘ldi, yozib oldik. Bugunoq kanalga chiqadi. Endi butun shahar seni taniydi!','rude'),
 imzo:L('terg','Mana bu yerga imzo qo‘y. Jarimani to‘la-da, ko‘zimdan yo‘qol!','rude'),
 ped:L('terg','Odamni urib yuboribsan! Yaxshiyamki, tirik qolgan. Yozganlarimni o‘qi va imzo chek!','rude'),qoch:L('terg','Yerda yotgan odamni tashlab qochding-a! Uyalmaysanmi? Buning uchun ikki barobar javob berasan!','rude'),
 bor:L('nav1','Bo‘ldi, ozodsan. Yana shu yerga tushsang, bunaqa oson qutulmaysan!','rude')};
/* ---- Viloyat sudi: sudya gapi kayfiyatiga qarab o'zgaradi (0 - g'azabda ... 4 - xushkayfiyat) ---- */
export const SUD={
 iib:L('terg','Bu uchinchi marta! Endi men bilan emas, sudya bilan gaplashasan. Ishingni viloyat sudiga oshirdim!','rude'),
 tur:L('kot','Hamma o‘rnidan tursin! Sud keldi.'),
 och:[L('sud','O‘tiring! Yana shu haydovchimi? Uch marta odam urgansiz! Sabrim tugadi!','angry'),L('sud','O‘tiring. Ertalabdan beri bunaqa ishlardan charchadim. Uch marta odam urib yuboribsiz!','angry'),L('sud','O‘tiringlar. Sud majlisini ochiq deb e’lon qilaman. Siz uch marta odam urib yuborganlikda ayblanyapsiz.'),L('sud','Marhamat, o‘tiringlar. Shoshmasdan ko‘rib chiqamiz. Uch marta odam urib yuborgansiz.'),L('sud','Assalomu alaykum, o‘tiringlar. Bugun kayfiyatim yaxshi, lekin ishingiz jiddiy: uch marta odam urib yuborgansiz.')],
 sav:[L('sud','Aybingizga iqrormisiz?'),L('sud','Jabrlanganlarga nima deysiz?')],
 jav:[[L('men','Ha, hurmatli sudya, aybimga to‘liq iqrorman.'),L('men','Ataylab qilmadim, bilmay qoldim.'),L('men','Ularning o‘zi yo‘lga chiqib qoldi!')],[L('men','Ulardan chin dildan kechirim so‘rayman, davolanishini ham to‘layman.'),L('men','Boshqa takrorlanmaydi.'),L('men','Shoshib turgandim, vaqtim yo‘q edi.')]],
 rad:[L('sud','Iqror bo‘lganingiz hisobga olinadi.'),L('sud','Gapingiz bayonnomaga yozildi.'),L('sud','Bunday gap sizga yordam bermaydi!','angry')],
 // uchinchidan boshqa har qanday marta, beshinchi va o'ninchi: son aytilmaydi, chunki bitta voqeada bir necha odam urilishi mumkin
 iibk:L('terg','Yana odam urding-a! Endi sen bilan sud gaplashadi. Ketdik!','rude'),
 ochk:L('sud','O‘tiringlar. Sud majlisini ochiq deb e’lon qilaman. Siz odamlarni qayta-qayta urib yuborganlikda ayblanyapsiz.','angry'),
 och10:L('sud','O‘tiring! Shuncha odamni urib yuborgan haydovchini ko‘chada qoldirib bo‘lmaydi!','angry'),
 qamoq:[L('sud','Sud hukmi: besh daqiqa qamoq jazosi! Mahkumni qamoqxonaga olib boring!','angry'),L('sud','Sud hukmi: o‘n daqiqa qamoq jazosi! Mahkumni qamoqxonaga olib boring!','angry')],
 hukm:[L('sud','Sud hukmi: eng og‘ir jazo! Katta jarima, mashina jarima maydoniga, haydash huquqi to‘xtatiladi!','angry'),L('sud','Sud hukmi: katta jarima, mashina esa jarima maydoniga olib qo‘yiladi!','angry'),L('sud','Sud hukmi: jarima, haydash huquqi vaqtincha to‘xtatiladi.'),L('sud','Sud hukmi: jarima. Mashinangiz o‘zingizda qoladi.'),L('sud','Sud hukmi: yengil jarima va ogohlantirish. Boshqa bu yerga tushmang.')]};
/* ---- Qamoqxona: nazoratchi ---- */
export const QAM={tur:L('naz','To‘xta! Yuzing bilan devorga qarab tur!','rude'),kir:L('naz','Kir ichkariga! Muddating tugamaguncha shu yerda o‘tirasan.','rude'),
 qayt:L('naz','Qochib qutulaman deb o‘yladingmi? Muddating tugaguncha shu yerdasan!','rude'),
 taq:[L('naz','Taqillatma! Muddating tugasa, eshikni o‘zim ochaman.','rude'),L('naz','Nima deysan? Joyingga borib, jim o‘tir!','rude'),L('naz','Soat o‘zi yuradi, sen esa kut. Boshqa bezovta qilma!','rude')],
 yangi:L('naz','Yana bittasini olib keldim. Joy beringlar unga!','rude'),bir:L('naz','Tayyorlan, bir daqiqang qoldi.'),
 chiq:L('naz','Muddating tugadi, ozodsan. Endi mashinani odamga o‘xshab hayda!','rude')};
// kameradagi hofiz bilan suhbat (egasi aytgan gaplar)
export const HOF={sav:L('gtr','Nima uchun keldingiz?'),bes:L('men','Besh marta odam urib yubordim.'),on:L('men','O‘n marta odam urib yubordim.'),qosh:L('men','Hofiz, qo‘shiqdan eshitaylik!')};
/* ---- Avariya ---- */
export const AVA={
 ular:[L('odr','Hoy, nima qilyapsiz! Yo‘lga qaramaysizmi?','angry'),L('odr','Eh, mashinamni rasvo qildingiz-ku!','angry')],kech:L('odr','Uzr, aka, tormoz berishga ulgurmadim. Ayb menda.'),
 men:L('men','Uzr, birodar. O‘zingiz sog‘misiz? Hozir hal qilamiz.'),menb:L('men','Orqadan urdingiz-ku, birodar! Masofa saqlash kerak edi.'),
 t102:L('men','Allo, bir yuz ikkimi? Avariya bo‘ldi, xodim yuboring.'),j102:L('mark','Tushundim. Ekipaj yo‘lga chiqdi, joyingizdan qimirlamang.'),
 t103:L('men','Allo, tez yordammi? Avariya bo‘ldi, tezroq keling!'),j103:L('mark','Tez yordam yo‘lga chiqdi, kutib turing.'),
 ypx:L('ypx2','Assalomu alaykum. Hamma sog‘-omonmi? Mashinalarni joyidan qimirlatmang, suratga olaman.'),
 ayb:L('ypx2','Hujjatlarni tekshirdim. Bu avariyada siz aybdorsiz, jarima yoziladi.'),aybb:L('ypx2','Hujjatlarni tekshirdim. Aybdor boshqa haydovchi, u sizga zararni qoplab beradi.'),yard:L('ypx2','Mashinangiz yura olmaydi. Evakuator chaqirdim, jarima maydoniga olib boradi.'),
 med:L('med','Tinchlaning, hozir hammangizni ko‘rib chiqamiz.'),medok:L('med','Tekshirib chiqdik, hammangiz sog‘-omonsiz. Endi avariyani rasmiylashtiring.'),kel:L('odr','Mayli, kelishdik. Ehtiyot bo‘lib yuring, birodar.')};
export const EVA={sal:[L('eva','Assalomu alaykum. Mashinani hozir ohista yuklaymiz, chetroqqa turing.'),L('eva','Yaxshimisiz? Xavotir olmang, mashinangizni avaylab ortaman.')],ilg:L('eva','Ilgakni taqdim, tortyapman. Orqada turmang!'),bol:L('eva','Bo‘ldi, mahkamladim. Jarima maydoniga olib ketdik.'),bols:L('eva','Bo‘ldi, mahkamladim. Ustaxonaga olib boraman.')};
export const URD={guvoh:[L('ayol1','Voy! Odam urib yubordi! Tez yordam chaqiringlar!','scared'),L('yigit2','Hoy, to‘xta! Odam urib yubording!','angry')],men:L('men','Aka, eshityapsizmi? Qimirlamang, hozir tez yordam chaqiraman.','scared'),t:L('men','Allo, tez yordammi? Odam urilib ketdi, hushida. Tezroq keling!','scared'),
 med:L('med','Chetga turing. Hushida ekan, oyog‘i lat yegan. Shifoxonaga olib ketamiz.'),ypx:L('ypx2','Bu mashinani siz haydayotganmidingiz? Bayonnoma uchun bo‘limga borasiz.')};
/* ---- Jarima maydoni ---- */
export const MAY={qarz:L('bud','Mashinangiz shu yerda. Avval qarzni to‘lang, keyin ruxsatnoma beraman.'),vaqt:L('bud','Bir soat o‘tibdi. Mashinangizni to‘lovsiz olib ketishingiz mumkin.'),ol:L('bud','Mana ruxsatnoma. Mashinangizni olib ketavering.'),
 tan:[L('men','Allo, assalomu alaykum, aka! Mashinam jarima maydoniga tushib qoldi.'),L('men','Rahmat, aka! Mana, sizni so‘rashyapti, gaplashib yuboring.'),L('bud','Xo‘p bo‘ladi, tushundim. Hozir chiqarib beramiz.'),L('bud','Mana ruxsatnoma, mashinangizni olib ketavering.')],oxir:L('tan','Bu oxirgisi, boshqa qo‘ng‘iroq qilma!'),
 sal:L('bud','Assalomu alaykum! Mashinangiz bu yerda emas, xotirjam bo‘ling. Oq yo‘l!'),kir:L('bud','To‘xtang! Bu yerga faqat ruxsatnoma bilan kiriladi.'),och:L('bud','Shlagbaum ochiq. Oq yo‘l, ehtiyot bo‘lib haydang!')};
/* ---- Ko'chadagi odamlar: [erkaklar], [ayollar] ovozlari bo'yicha ---- */
const PD=(r,say,bor,yoq)=>({r,say:M(r,say),bor:M(r,bor),yoq:M(r,yoq)});
export const ODAM={e:[
 PD('yigit1',['Assalomu alaykum! Yaxshi yuribsizmi?','Mashinangiz zo‘r ekan, haydab yuring!','Taksi qilsangiz, bozor tomonda yo‘lovchi ko‘p.'],['Mayli, aka, shuni oling. Mashinangizni olib chiqing.'],['Uzr, yonimda pul yo‘q edi.']),
 PD('yigit2',['Ehtiyot bo‘ling, chorrahada yo‘l-patrul xodimi turibdi.','Osh tayyor bo‘lay dedi, shoshilyapman.','Internet judayam tezlashib ketibdi, ko‘chada ham kino ko‘rsa bo‘ladi.'],['Hammaning boshiga tushadi. Mana, yordam bo‘lsin.'],['O‘zim ham oylik kutib yuribman, birodar.']),
 PD('amaki',['Namangan gullar shahri-da, o‘g‘lim!','Yangi bozorda bugun non issiqqina ekan.','Oq yo‘l! Salomat bo‘ling.'],['Savob bo‘lsin, o‘g‘lim, oling. Endi qoidaga rioya qiling.'],['Kecha ham bittasi so‘ragandi. Uzr, bolam.'])],
 a:[PD('ayol1',['Bolalarni karuselga olib boryapman.','Piyodaga yo‘l bering, zebrani unutmang.','Kechqurun favvoralar oldi juda chiroyli bo‘ladi.'],['Mayli, shuni oling, yordam bo‘lsin.'],['Shoshib turibman, kechiring.']),
 PD('ayol2',['Afsonalar vodiysiga bordingizmi? Charxpalakdan butun shahar ko‘rinadi.','Vaalaykum assalom! Ob-havo juda yaxshi-a bugun?','Bozordan gul olib kelyapman, juda arzon ekan.'],['Mana, oling. Ehtiyot bo‘lib haydang endi.'],['Uzr, hamyonim uyda qolibdi.'])]};
export const QAYTA=ODAM.e.concat(ODAM.a).reduce((o,p)=>(o[p.r]=L(p.r,'Hozirgina so‘radingiz-ku!'),o),{});
/* ---- O'zingiz taksi bo'lganda: yo'lovchilar ---- */
export const YOLOV={e:[L('yigit1','Assalomu alaykum! Tezroq bora qolaylik, kechikyapman.'),L('amaki','O‘g‘lim, sekin yuring, shoshilmaymiz.'),L('yigit2','Yaxshimisiz? Shu manzilga olib boring.'),L('yigit1','Bozordan keyin uyga ketyapman, charchab ketdim.')],
 gap:[L('yigit1','Yo‘llar ancha ravon bo‘lib qolibdi-a?'),L('yigit2','Telefonimda film ko‘rib ketyapman, internet uchyapti!'),L('amaki','Yaxshi haydar ekansiz, barakalla.')],ava:L('yigit2','Hozirgina Namanganliklar uz kanalida ko‘rdim, yaqin joyda avariya bo‘libdi. Ehtiyot bo‘ling.'),tash:[L('yigit1','Rahmat, aka! Pulni telefonga o‘tkazdim.'),L('amaki','Rahmat, o‘g‘lim. Yo‘lingiz ochiq bo‘lsin!')]};
/* ---- Taksi haydovchilari ---- */
export const OPR={sal:L('mark2','Assalomu alaykum, taksi xizmati. Qayerga borasiz?'),yol:L('mark2','Mashina yo‘lga chiqdi. Yo‘l chetida kutib turing.'),men:L('men','Allo, taksi kerak edi. Tezroq yuborsangiz.')};
const S=(t,k)=>L('men',t,k);
const TX=(r,o)=>{const H=(t,k)=>L(r,t,k);return o(H)};
export const TAX=[
 TX('tx1',H=>({r:'tx1',salom:[[H('Assalomu alaykum! Joylashib oldingizmi? Kamarni taqib qo‘ying.'),S('Vaalaykum assalom! Ha, ketdik.')]],
  yangi:[
   [S('Aka, shaharda nima yangiliklar?'),H('Yangilik ko‘p! Afsonalar vodiysida yangi attraksionlar ishga tushibdi, akvaparkda navbat ketib qoldi.'),S('Rostdanmi? Dam olish kuni bolalarni olib boraman.'),H('Ertaroq boring, kechqurun odam juda ko‘payadi.')],
   [H('Shahrimiz kundan kunga o‘zgaryapti. Yo‘llar kengaydi, Chorsuda ko‘prik qurildi.'),S('Ha, tirbandlik ham ancha kamayibdi.'),H('Ilgari shu yerda yarim soat turib qolardik!')]],
  net:[[H('Internetni ko‘ring, qanday tez bo‘lib ketdi! Ilgari bitta rasm yarim soatda ochilardi.'),S('To‘g‘ri, hozir hamma ish telefonda.'),H('Buyurtma ham, to‘lov ham, xarita ham telefonda. Qayerdan qayerga keldik-a!')]],
  ish:[[S('Taksida ko‘pdan beri ishlaysizmi?'),H('O‘n ikki yil bo‘ldi. Shaharning har bir ko‘chasini yoddan bilaman.')]],
  shahar:[[S('Namanganda qayerni aylansam bo‘ladi?'),H('Afsonalar vodiysiga boring. Charxpalakka chiqsangiz, butun shahar kaftdek ko‘rinadi.')]],
  futbol:[[S('Futbol ko‘rasizmi, aka?'),H('Ko‘raman-da! Navbahor o‘ynasa, ishni ham tashlab ketaman.')]],
  ava:[[H('Eshitdingizmi? Boya shu atrofda avariya bo‘libdi. Telegramda Namanganliklar uz kanaliga chiqibdi.'),S('Ha, xabarim bor. O‘sha mashinada o‘zim edim…'),H('Yo‘g‘-e! Xudo saqlabdi. Video ostida odamlar ming xil izoh yozib tashlabdi.')]],
  quv:[[H('Namanganliklar uz kanalida video ko‘rdim: bitta haydovchi yo‘l-patruldan qochib, butun shaharni aylantiribdi!'),S('Ha, shunaqalar ham bor ekan-a…'),H('Baribir ushlashadi. Hamma joyda kamera!')]],
  urd:[[H('Kanalda yozishibdi: kimdir zebra oldida piyodani urib yuboribdi. Yaxshiyamki, odam tirik ekan.'),S('Juda yomon bo‘libdi. Sekin haydash kerak ekan.')]],
  moy:[[H('GTA Avtomoykagami? Reklamasini Namanganliklar kanalida ko‘rdim. Pushti ko‘pikda yuvib berisharkan!'),S('Ha, qahvasi ham bor ekan.')]],
  piyoda:M('tx1',['Piyodaga yo‘l beramiz, shoshilmaymiz.','Zebra-da, o‘tib olishsin.']),aylan:M('tx1',['Mashinani yo‘l o‘rtasiga qo‘yib ketibdi-ya. Aylanib o‘tamiz.']),qizil:M('tx1',['Qizil yondi, kutamiz.']),qosh:H('Yo‘l zerikarli bo‘lmasin, qo‘shiq qo‘yaymi?'),qoy:[H('Zo‘r tanlov! O‘zim ham shuni eshitaman.')],jim:H('Xo‘p, bemalol dam oling.'),yetdik:[H('Mana, yetib keldik. Yaxshi boring!'),S('Rahmat, aka! Yaxshi haydar ekansiz.')]})),
 TX('tx2',H=>({r:'tx2',salom:[[H('Keling, aka, o‘tiring! Bir zumda yetkazib qo‘yaman.'),S('Salom! Sekinroq haydasangiz ham bo‘ladi.')]],
  yangi:[
   [S('Shaharda nima gaplar?'),H('Namcity Gamesda joy topilmayapti! Yoshlar navbat kutib o‘ynayapti, kompyuterlari juda zo‘r ekan.'),S('Men ham borib ko‘raman.'),H('Avvaldan telefon qilib boring, joy band qilib qo‘yishadi.')],
   [H('Svetoforlarning hammasiga radar qo‘yishibdi. Oltmishdan oshsangiz, darrov jarima keladi.'),S('To‘g‘ri qilishibdi, piyodalarga xavfsiz.'),H('Shuning uchun men ham sekin yuradigan bo‘ldim!')]],
  net:[[S('Telefoningiz internetga yaxshi ulanarkan-a?'),H('Besh ji keldi, aka! Bitta kino bir daqiqada yuklanadi. Kechqurun navbatda turib serial ko‘raman.'),S('Ha, internet juda tez rivojlanyapti.')]],
  ish:[[S('Ishlar qalay?'),H('Shukr, yomon emas. Ertalab bozor, kechqurun park tomon. Ilova orqali buyurtma yog‘ilib turibdi.')]],
  shahar:[[S('Osh qayerda yaxshi?'),H('Oshxona ko‘p, lekin uydagi oshga yetadigani yo‘q!'),S('Bu gapingizga qo‘shilaman!')]],
  futbol:[[S('Navbahor o‘yinini ko‘rdingizmi?'),H('Stadionda edim! Tomog‘im bitib qoldi, shunaqa baqirdik.')]],
  ava:[[H('Aka, hozirgina avariya bo‘libdi! Namanganliklar uz telegram kanalida videosi turibdi, qarang.'),S('Bilaman, o‘sha mening mashinam edi.'),H('Voy, jiddiymisiz? Mashhur bo‘lib ketibsiz-ku, aka!')]],
  quv:[[H('Kanalda ko‘rdingizmi? Beshta patrul bitta mashinani quvibdi, xuddi kinodagidek!'),S('Ko‘rmabman… Kim ekan o‘sha?'),H('Yuzini yopib qo‘yishibdi, lekin ovozi sizga o‘xsharkan!')]],
  urd:[[H('Aka, sekin yurganim yaxshi. Hozir kanalda yozishdi, bitta odamni mashina urib yuboribdi.'),S('Ha, tezlik yaxshilikka olib bormaydi.')]],
  moy:[[H('Shu moykaning reklamasi Namanganliklar kanaliga chiqdi! O‘zim ham yuvdirmoqchi edim.'),S('Birga yuvdiramiz unda.')]],
  piyoda:M('tx2',['O‘ting, o‘ting, bemalol!','Avval piyoda, keyin biz.']),aylan:M('tx2',['Bu kimning mashinasi ekan? Yonidan o‘tamiz.']),qizil:M('tx2',['Eh, qizilga tushdik. Bir nafas olamiz.']),qosh:H('Aka, musiqa qo‘yaymi? Kayfiyat ko‘tariladi!'),qoy:[H('Mana, qo‘ydim! Ovozi yaxshimi?')],jim:H('Xo‘p, aka, jim ketamiz.'),yetdik:[H('Yetib keldik, aka! Besh yulduz qo‘yib qo‘ying.'),S('Albatta! Rahmat, omad sizga.')]})),
 TX('tx3',H=>({r:'tx3',salom:[[H('Assalomu alaykum, xush kelibsiz. Yo‘limiz bexatar bo‘lsin.'),S('Rahmat, aka. Bemalol haydayvering.')]],
  yangi:[
   [S('Yangiliklardan gapiring, aka.'),H('Aeroportni ta’mirlab, kengaytirishibdi. Endi chet eldan ham to‘g‘ri uchib kelishyapti.'),S('Demak, mehmonlar ko‘payadi.'),H('Mehmonxonalar ham shuning uchun birin-ketin ochilyapti-da.')],
   [H('Chorsu tomonda yangi bog‘ ochilibdi, favvoralari ham bor. Kechalari juda fayzli.'),S('Oilam bilan borib ko‘raman.')]],
  net:[[H('Nabiram qishloqda turib, chet eldagi o‘qituvchidan dars oladi. Internet yetib borgan-da!'),S('Zo‘r-ku! Ilgari bunaqa imkoniyat yo‘q edi.'),H('Ha, bolam, zamon tez o‘zgaryapti. Faqat undan foydali narsaga foydalanish kerak.')]],
  ish:[[S('Charchamaysizmi, aka?'),H('Yaxshi yo‘lovchi chiqsa, charchoq bilinmaydi. Mana, siz bilan gaplashib ketyapmiz-da.')]],
  shahar:[[S('Shahar ancha o‘zgaribdi-a?'),H('Juda o‘zgardi. Lekin gullar shahri degan nomi o‘zgarmadi. Bahorda ko‘ring, hamma yoq gul!')]],
  futbol:[[S('Bolalar futbolga qiziqadimi?'),H('Kenjam darvozabon bo‘laman deydi. Kiyimini har kuni yuvamiz!')]],
  ava:[[H('Boya avariya bo‘lgan ekan. Namanganliklar uz telegram kanali darrov yozibdi, xabar juda tez tarqaladi endi.'),S('Ha, men ham o‘sha yerda edim.'),H('Omon qolganingizga shukr qiling, bolam. Mashina topiladi, jon topilmaydi.')]],
  quv:[[H('Bitta haydovchi patruldan qochibdi. Kanalda videosi bor, butun shahar gapiryapti.'),S('Nima bo‘libdi unga?'),H('Nima bo‘lardi, qonundan qochib qutulib bo‘lmaydi.')]],
  urd:[[H('Kanalda o‘qidim, bir piyodani mashina urib yuboribdi. Shuning uchun zebrada doim to‘xtayman.'),S('To‘g‘ri qilasiz, aka.')]],
  moy:[[H('Avtomoykagami? Namanganliklar kanalida reklamasini ko‘rib, o‘zim ham bordim. Yap-yangidek qilib berishdi.'),S('Unda to‘g‘ri tanlabman.')]],
  piyoda:M('tx3',['Zebrada doim to‘xtayman. Besh soniya kutsam, dunyo to‘xtab qolmaydi.','O‘tib olsin, bolasi bor ekan.']),aylan:M('tx3',['Yo‘lni to‘sib qo‘yibdi. Sekin yonidan o‘tamiz.']),qizil:M('tx3',['Svetofor-da, bolam. Sabr qilamiz.']),qosh:H('Radioni qo‘yaymi, yoki shunday gaplashib ketamizmi?'),qoy:[H('Yaxshi kuy. Yo‘l ham qisqaradi.')],jim:H('Mayli, bolam, dam oling.'),yetdik:[H('Yetib keldik. Salomat bo‘ling, bolam.'),S('Rahmat, aka! Sog‘ bo‘ling.')]}))];
export const JIM=S('Aka, biroz jim ketsak, boshim og‘rib turibdi.'),QOSH=S('Aka, bitta yaxshi qo‘shiq qo‘yib bering.');
/* ---- Navigator ---- */
const N=t=>L('nav',t);
export const NAV={o:[N('Hozir o‘ngga buriling.'),N('Yuz metrdan keyin o‘ngga buriling.'),N('Uch yuz metrdan keyin o‘ngga buriling.')],c:[N('Hozir chapga buriling.'),N('Yuz metrdan keyin chapga buriling.'),N('Uch yuz metrdan keyin chapga buriling.')],u:[N('Hozir orqaga qayriling.'),N('Yuz metrdan keyin orqaga qayriling.'),N('Uch yuz metrdan keyin orqaga qayriling.')],
 bosh:N('Yo‘nalish tuzildi. Yo‘ldagi strelka bo‘yicha yuring.'),qayta:N('Yo‘nalish qayta tuzildi.'),togri:N('To‘g‘riga yuring.'),yaqin:N('Manzilga yaqin qoldi.'),yetdi:N('Manzilga yetib keldingiz.'),orqa:N('Imkon bo‘lishi bilan orqaga qayriling.'),
 qarshi:N('Diqqat! Siz qarama-qarshi yo‘nalishda ketyapsiz. Buning uchun jarima bor!'),kam:N('Oldinda kamera. Tezlikni pasaytiring.'),yoq:N('Yoqilg‘i kam qoldi.'),piy:N('Ehtiyot bo‘ling, oldinda piyoda bor!')};
/* ---- Moyka, klub, shoxobcha ---- */
/* ---- Avto servis: ishchi (avus) mijozni kutib oladi va ish paytida gapiradi ---- */
export const SERV={kel:L('avus','Kiravering, bemalol! To‘g‘ri, to‘g‘ri. Bo‘ldi, to‘xtang!'),sal:L('avus','Assalomu alaykum, xush kelibsiz! Mashinangizni yasatamizmi? Disk, migalka, antenna, hammasi bor.'),men:L('men','Vaalaykum assalom! Eng zo‘rlarini ko‘rsating-chi.'),boshla:L('avus','Juda yaxshi tanladingiz! Mashinani ko‘targichga olaman, siz tomosha qilib turing.'),yech:L('avus','Xo‘p bo‘ladi, ortiqcha jihozlarni yechib, mashinani avvalgi holiga qaytaraman.'),
 d:L('avus','Eski g‘ildiraklarni yechib, yangi disklarni o‘rnatyapman.'),m:L('avus','Migalkani chiroqlaringizga ulayapman. Chiroqni o‘chirsangiz, u ham o‘chadi.'),a:L('avus','Endi antennani joyiga burab qo‘yaman.'),r:L('avus','Raqamni ham yopib qo‘yaman, uzoqdan o‘qib bo‘lmaydi.'),u:L('avus','Siz tanlagan maxsus raqamni joyiga mahkamlayapman.'),
 s:L('avus','Sirenani ham chiroqqa ulayapman. Chiroq yoniq bo‘lsa, signalni bossangiz chaladi.'),band:L('avus','Hozir band, boshqa mashinani yasayapmiz. Biroz navbat kuting, bo‘shashi bilan chaqiraman.'),navb:L('avus','Navbatingiz keldi, marhamat, kiravering!'),kam:L('avus','Kechirasiz, pulingiz yetmaydi. Eng arzon jihoz yuz ming so‘m, pul yig‘ib keling.'),
 tay:L('avus','Tayyor! Qarang, mashinangiz butunlay boshqacha bo‘ldi.'),zor:L('men','Zo‘r chiqibdi! Qo‘lingiz dard ko‘rmasin.'),rah:L('avus','Rahmat! Faqat YPX xodimlariga ko‘rinmang, bunday mashinani darrov taniydi. Oq yo‘l!'),rah0:L('avus','Rahmat! Yana keling, oq yo‘l!'),xay:L('avus','Mayli, o‘ylab ko‘ring. Eshigimiz doim ochiq, oq yo‘l!')};
/* ---- Qayta jihozlangan mashina: YPX uni ko'rib qolganda va bo'limda ---- */
export const TUNG={kor:[L('rat2','Diqqat! Qayta jihozlangan avtomashina aniqlandi!'),L('rat2','Diqqat, hamma ekipajlarga! Qayta jihozlangan avtomashina aniqlandi, to‘xtating!')],qab:[L('rat1','Qabul qildim, ortidan chiqyapmiz!'),L('rat3','Tushundim, ko‘rib turibman, quvyapmiz!')],
 // raqami yopilgan mashina
 raq:L('rat2','Diqqat! Avtoterrorist raqamsiz harakatlanmoqda. Barcha kameralarni nazorat qiling.'),
 video:L('terg','Sening videoing Namanganliklar kanalida tarqab ketibdi, ko‘ryapsanmi?','rude'),men:L('men','Voy, bu rostdan ham menman-ku.'),bir:L('terg','Yana bir marta shunday mashinada ushlansang, mashinang nazoratga qo‘yiladi. Eslab qol!','rude'),ikki:L('terg','Bu ikkinchi marta! Mashinang nazoratga qo‘yildi, uch daqiqa haydamaysan!','rude'),yana:L('terg','Yana o‘sha ahvolmi! Mashinang yana nazoratga qo‘yildi, uch daqiqa haydamaysan!','rude'),
 // migalka yoki sirena bilan ushlanganlar sanog'i: qoldi[n] - yana n marta qoldi
 qoldi:[null,L('terg','Yana bir marta ushlansang, migalka va sirenang olib qo‘yiladi!','rude'),L('terg','Yana ikki marta ushlansang, migalka va sirenang olib qo‘yiladi!','rude'),L('terg','Yana uch marta ushlansang, migalka va sirenang olib qo‘yiladi!','rude'),L('terg','Yana to‘rt marta ushlansang, migalka va sirenang olib qo‘yiladi!','rude')],
 olindi:L('terg','Bu beshinchi marta! Migalka va sirenangni olib qo‘yamiz, boshqa taqma!','rude'),bosh:L('nav1','Nazorat muddati tugadi, mashinangizni olib ketishingiz mumkin.')};
export const MOY={sal:L('yuv','Xush kelibsiz! Kutish zalida dam oling, qahva tayyor.'),tay:L('yuv','Aka, mashinangiz tayyor! Yap-yangidek bo‘ldi.'),zor:L('men','Zo‘r yuvar ekansizlar! Mashinam yarqirab ketdi.'),rah:L('yuv','Rahmat, aka! Yana keling, oq yo‘l!'),
 kut:[[L('mij','Assalomu alaykum. Men taksistman, shu moykaning reklamasini Namanganliklar kanalidan ko‘rib keldim.'),L('men','Vaalaykum assalom. Men ham o‘sha yerdan bildim. Yoqdimi?'),L('mij','Juda zo‘r! Mashina toza bo‘lsa, yo‘lovchi ham xursand.')]]};
export const KLB={band:[L('adm','Assalomu alaykum! Telefonda band qilgandingiz-a? Joyingiz tayyor.'),L('men','Vaalaykum assalom! Ha, o‘sha men. Rahmat!')],sal:[L('adm','Assalomu alaykum! Namcity Games klubiga xush kelibsiz!'),L('men','Vaalaykum assalom! Menga bitta kompyuter kerak edi.'),L('adm','Hozir hammasi band, aka. Biroz kutib turasiz, bo‘shasa aytaman.'),L('men','Mayli, unda xonalarni bir aylanib chiqaman.')],
 hali:L('adm','Hali bo‘shamadi, yana ozgina kuting. Bardan qahva-choy olib turing.'),tol:L('adm','To‘lov qilingan, birinchi zaldagi uchinchi kompyuter sizniki.'),och:L('adm','Ochib berdim. Birinchi zal, uchinchi kompyuter. Yaxshi o‘yin!'),bosh:L('adm','Aka, birinchi zaldan joy bo‘shadi! Kassaga keling.'),bar:L('bar','Mana, marhamat. Yoqimli ishtaha!'),tel:L('men','Allo, Namcity Gamesmi? Bitta kompyuter band qilmoqchi edim, eshik oldidaman.'),
 bye:[[L('men','Zo‘r ekan kompyuterlar! Juda tez ishlaydi, kreslolari ham qulay ekan.'),L('men','Klubingiz zo‘r ekan, lekin bugun joy yo‘q ekan.')],L('adm','Rahmat, aka! Yoqqanidan xursandmiz.'),L('men','Raqamingizni ayting, yozib olay. Bu safar avvaldan band qilib kelamiz.'),L('adm','Yozing: to‘qson to‘qqiz, olti yuz to‘qson bir, to‘qson bir, to‘qson bir.'),L('men','Yozib oldim! Xonalar ham juda chiroyli ekan, do‘stlarim bilan kelaman.'),L('adm','Albatta, kutib qolamiz. Oq yo‘l!')]};
/* ---- Zapravkada navbatsiz kirgan mashinaga: kutib turgan haydovchilar ---- */
export const NAVB=[L('odr','Ey, navbatga tur! Biz navbat turib chirib ketdik!','angry'),L('tx2','Oka, navbatsiz kirmang!','angry'),L('amaki','Hoy, ko‘zingiz qayoqda? Hamma navbatda turibdi, orqaga o‘ting!','angry'),L('yigit2','Ertalabdan beri kutyapmiz! Navbat hammaga bir, aka!','angry')];
export const YOQ={ben:L('shox','Bak to‘ldi. Oq yo‘l!'),met:L('shox','Ballon to‘ldi, haydayvering. Oq yo‘l!'),kam:L('shox','Pulingizga yetganicha quydim.'),usta:L('usta','Mashinangiz tayyor. Yangidek yuradi, ehtiyot qiling!')};
/* ---- Ayol personaj: o'yinchining o'z gaplari ayol ovozida (mena), unga «aka», «o'g'lim» deydigan gaplar esa o'sha odamning o'zi aytadigan «opa», «qizim» bilan.
   Ro'yxat yuqoridagilardan o'zi tuziladi: yangi gap qo'shilsa, ayol uchun ham ovozi yaratiladi. Boshqa odam haqidagi gapda (o'yinchiga emas) bu so'zlar bo'lmasin ---- */
const QIZ=new Map(),OPA={aka:'opa',oka:'opa',birodar:'opa','o‘g‘lim':'qizim'},MURO=/(^|[^\p{L}‘’])(aka|oka|birodar|o‘g‘lim)(?![\p{L}‘’])/giu;
const opa=s=>s&&s.replace(MURO,(_,p,w)=>{const y=OPA[w.toLowerCase()];return p+(w[0]==w[0].toUpperCase()?y[0].toUpperCase()+y.slice(1):y)});
for(const o of[...ALL.values()])if(o.r=='men')QIZ.set(o.id,L('mena',o.t.replace('birodar','aka'),o.k,o.s||''));else{const t=opa(o.t);if(t!=o.t)QIZ.set(o.id,L(o.r,t,o.k,opa(o.s||'')))}
/* Ayol haydovchiga YPX va sud muloyimroq gapiradi: jazo va ma'nosi o'sha, faqat so'zi va ohangi boshqa. Ovoz egalari o'zgarmaydi. Shakli yuqoridagi guruhlarniki bilan bir xil */
// yum - muloyim, tet - hurmat bilan, lekin tetik va ishonchli (ko'chada qo'lga olish)
const yum=(o,t,q)=>{QIZ.set(o.id,L(o.r,t,q))},YM=(A,B,q='yum')=>{for(const k in B)B[k]&&(typeof B[k]=='string'?yum(A[k],B[k],q):YM(A[k],B[k],q))};
YM(QOL,{tush:'Motorni o‘chiring, opa! Qo‘llaringizni ko‘tarib, mashinadan tushing!',yot:'Qo‘llaringizni orqaga qiling, opa!',tur:'Yuring, opa! Bo‘limga boramiz.',tushing:'Opa, mashinadan tushing! Biz bilan bo‘limga borasiz.'},'tet');
YM(IIB,{yur:['Yuravering, opa. Shoshilmang.','Bu yerda xotirjam gaplashib olamiz.'],foto:['Devor oldiga turing, iltimos. Kameraga qarang.','Endi yoningizga buriling. Rahmat.'],
 ask:['O‘tiring, opa. Ayting-chi, nega to‘xtash talabiga bo‘ysunmadingiz?','Shuncha odamning hayoti xavf ostida qoldi. Buni tushunasiz-a?','Xo‘sh, endi nima qilamiz? O‘zingiz ayting.'],davlat:'Opa, bunaqa yurishga kim ruxsat berdi? Boshqa bunday qilmang, xo‘pmi?',
 rad:['Tushunaman, lekin buni bayonnomaga yozishim kerak.','Tushunganingiz yaxshi. Boshqa takrorlanmasin.','Bugun yetmagan bo‘lsa, ertaga yetishi mumkin. Shuni o‘ylab ko‘ring.','Mayli, unda qisqa qilamiz.'],
 uzr:'Endi kameraga qarab, butun Namangandan uzr so‘raysiz. Namanganliklar telegram kanaliga joylaymiz. Hayajonlanmang.',kam:'Kameralar yoniq, yozuv ketyapti. Bemalol boshlang.',chiq:'Bo‘ldi, yozib oldik. Bugunoq kanalga chiqadi. Yaxshi gapirdingiz.',
 imzo:'Mana bu yerga imzo qo‘ying. Jarimani to‘lab, uyingizga boravering.',ped:'Opa, odamni urib yuboribsiz. Yaxshiyamki, tirik qolgan. Yozganlarimni o‘qib, imzo qo‘ying.',qoch:'Yerda yotgan odamni tashlab ketibsiz, opa. Bunday qilib bo‘lmaydi. Buning uchun ikki barobar javob berasiz.',bor:'Bo‘ldi, ozodsiz. Boshqa bu yerga tushmang, ehtiyot bo‘ling.'});
YM(TUNG,{video:'Opa, videongiz Namanganliklar kanalida tarqab ketibdi, ko‘rdingizmi?',bir:'Yana bir marta shunday mashinada ushlansangiz, mashinangiz nazoratga qo‘yiladi. Eslab qoling.',ikki:'Bu ikkinchi marta. Mashinangiz nazoratga qo‘yildi, uch daqiqa haydamaysiz.',yana:'Yana o‘sha ahvol. Mashinangiz yana nazoratga qo‘yildi, uch daqiqa haydamaysiz.',
 qoldi:[0,...['bir','ikki','uch','to‘rt'].map(n=>`Yana ${n} marta ushlansangiz, migalka va sirenangiz olib qo‘yiladi.`)],olindi:'Bu beshinchi marta. Migalka va sirenangizni olib qo‘yamiz, boshqa taqmang.'});
YM(SUD,{iib:'Bu uchinchi marta. Endi ishingizni viloyat sudi ko‘radi. Xavotir olmang, hammasini tushuntirasiz.',iibk:'Yana odam urib yuboribsiz. Endi ishingizni sud ko‘radi. Ketdik, opa.',
 och:['O‘tiring. Yana sizmi? Uch marta odam uribsiz. Ayol kishisiz, baqirmayman, lekin bu juda jiddiy.','O‘tiring. Kunim og‘ir o‘tyapti, lekin sizni eshitaman. Uch marta odam urib yuboribsiz.','Marhamat, o‘tiring. Sud majlisini ochiq deb e’lon qilaman. Siz uch marta odam urib yuborganlikda ayblanyapsiz.','Marhamat, o‘tiring. Hayajonlanmang, shoshmasdan ko‘rib chiqamiz. Uch marta odam urib yuborgansiz.','Assalomu alaykum, marhamat, o‘tiring. Xotirjam bo‘ling. Lekin ishingiz jiddiy: uch marta odam urib yuborgansiz.'],
 sav:['Ayting-chi, aybingizga iqrormisiz?','Jabrlanganlarga nima demoqchisiz?'],rad:['Iqror bo‘lganingiz uchun rahmat. Bu hisobga olinadi.','Gapingizni eshitdim, bayonnomaga yozildi.','Bunday gap sizga yordam bermaydi. O‘ylab gapiring, iltimos.'],
 ochk:'Marhamat, o‘tiring. Sud majlisini ochiq deb e’lon qilaman. Siz odamlarni qayta-qayta urib yuborganlikda ayblanyapsiz.',och10:'O‘tiring. Shuncha odamni uribsiz. Afsuski, bunday haydovchini ko‘chada qoldirib bo‘lmaydi.',
 qamoq:['Sud hukmi: besh daqiqa qamoq jazosi. Og‘ir ekanini tushunaman, lekin qonun hammaga bir xil. Ehtiyotlab olib boring.','Sud hukmi: o‘n daqiqa qamoq jazosi. Og‘ir ekanini tushunaman, lekin qonun hammaga bir xil. Ehtiyotlab olib boring.'],
 hukm:['Sud hukmi: eng og‘ir jazo. Katta jarima, mashina jarima maydoniga, haydash huquqi to‘xtatiladi. Afsusdaman, lekin qonun shunday.','Sud hukmi: katta jarima, mashina esa jarima maydoniga olib qo‘yiladi. To‘g‘ri tushunasiz deb umid qilaman.','Sud hukmi: jarima, haydash huquqi vaqtincha to‘xtatiladi. Ehtiyot bo‘ling.','Sud hukmi: jarima. Mashinangiz o‘zingizda qoladi, ehtiyot bo‘lib haydang.','Sud hukmi: yengil jarima va ogohlantirish. Yaxshi boring, boshqa bu yerga tushmang.']});
/** Ayol uzr so'raganda kechirgan YPX xodimining gapi (ypx1, ypx2): har qanday qoidabuzarlikka mos */
export const KECH=[L('ypx1','Mayli, opa, bu safar kechirdim. Ehtiyot bo‘lib haydang, oq yo‘l!','yum'),L('ypx2','Bo‘pti, opa, uzringizni qabul qildim. Boshqa qoida buzmang, oq yo‘l!','yum')];
/* ---- Aeroport: kirishda kutib oladigan styuardessa ---- */
export const AERO={salom:L('stu','Assalomu alaykum! Hozirda aeroportimizda qurilish ishlari ketmoqda. Bemalol aylanib, samolyotlarimizni ko‘rib chiqsangiz bo‘ladi.','xush')};
let ayolmi=false;
/** Endi aytiladigan gaplar ayol personajga moslansinmi */
export const gapJins=g=>{ayolmi=g===2};
/** Gapning ayol uchun varianti */
export const juft=o=>QIZ.get(o.id)||o;
/** Gapning shu personajga mos ko'rinishi */
export const mos=o=>ayolmi&&o&&QIZ.get(o.id)||o;
