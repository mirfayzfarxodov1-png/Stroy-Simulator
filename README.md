# Stroy Simulator 0.38

## Shahar qatnovi va uy garaji

**Ochiq dunyo** rejimida uchta chorrahada svetoforlar, piyodalar va yon ko‘chalarda aylanadigan sakkizta mashina bor. Xaritani M bilan oching. Yukni olib, qizil chiroqdan o‘tmasdan va mashinani urmasdan yetkazing. Ehtiyotkor haydovchiga 40 000 so‘m qo‘shiladi. Ta’mir avvalgi zarbani reys hisobidan o‘chirmaydi.

**Amaliy mashqlar → 24** orqali uy, garaj va mebel sotib oling. Orzu S ni 209 m dagi garajga haydab, to‘xtating va E bilan ta’mirlang. Birinchi mashq uchun 100 000 so‘m olasiz. Garaj kuniga bir marta bepul ta’mirlaydi.

G‘ildiraklar oldinga va orqaga yurgan masofasiga, radiusiga hamda burilishdagi ichki va tashqi yoyga mos aylanadi. `npm test` real GLB fayllarini, g‘ildirak o‘qlarini, transport va yetkazish qoidalarini tekshiradi.

Olti modelning manbalari va fayl nomlari [CITY38-LICENSE.txt](CITY38-LICENSE.txt) ichida. Asl GLB fayllarini ko‘rsatilgan nomlar bilan bitta katalogga joylang. Loyiha ildizidan `blender -b --python-exit-code 1 -P tools/city38.py -- /path/to/source_glbs` buyrug‘i orqali qayta ishlang.


## Orzu S va shahar navigatsiyasi

**Ochiq dunyo** orqali boshlang. M bilan xaritani oching va raqamli belgi yoki manzil tugmasini bosing. Masofa chorrahalar orqali hisoblanadi. Yuk olib ketayotganingizda topshirish manzili saqlanadi. Keng kompyuter ekranida kichik xarita burilishlarni ko‘rsatadi. Burilish chiroqlari uchun [ va ] tugmalaridan, avariya chiroqlari uchun X tugmasidan foydalaning.

![Orzu S](Orzu37.jpg)

![Shahar xaritasi](City37.jpg)

Kuzov va g‘ildiraklar alohida harakatlanadi. Tashqi kamera burilish va tezlikka moslashadi. Tog‘ yonbag‘irlari birinchi chorrahadan oldin shahar tashqarisiga surildi. Ikki xil bulut modeli bitta GLB faylida saqlanadi. WebGL sahnasida shu modellardan 22 nusxa ishlatiladi. Canvas rejimi oddiy bulutlardan foydalanadi.

Blender 4.3 da modellarni qayta yaratish uchun loyiha ildizida quyidagi buyruqlarni bajaring.

```sh
blender -b --python-exit-code 1 -P tools/sedan29.py
blender -b --python-exit-code 1 -P tools/cloud37.py
npm run offline
```

Natija `Stroy-WebGL-38.html` fayliga yoziladi. Tarmoq rejimi uchun Node.js 24 da `npm start` buyrug‘ini ishlating.

## Ochiq dunyo

Bosh menyudan Ochiq dunyoni tanlang. Orzu S bilan 858-metrdan boshlaysiz. W/S bilan harakatlaning, A/D bilan buriling, Space bilan tormozlang, C bilan kamerani almashtiring va Q bilan mashinadan tushing. M yoki yo‘nalish tugmasi shahar xaritasini ochadi. Magistral tugmasi orqali eski 27 rastani topasiz.

880, 1000 va 1132-metrdagi chorrahalar ikki aylanma yo‘lga olib chiqadi. Chorsu bozori, Aloqa minorasi, Yashil bog‘ va Temiryo‘l bekatini istalgan tartibda toping. Dastlabki uch manzilga birinchi bor kelganingizda har biriga 25 000 so‘mdan, to‘rtinchisiga 150 000 so‘m olasiz. Bu bir o‘yin davomida bir martalik mukofotlar.

Belgilangan joyda bo‘sh mashina bilan 1,5 soniya to‘xtang. Yuk avtomatik olinadi. Xarita ko‘rsatgan manzilda yana 1,5 soniya to‘xtab topshiring. Yo‘lda mashinaga shikast yetmasa 40 000 so‘m bonus bor. Keyingi reys uchun belgilangan joydan chiqib, istalgan manzilda qayta to‘xtang. Ochiq dunyo reyslari yakka o‘yin uchun. Yangi yo‘llardan oddiy smenada ham foydalanish mumkin.

## 23 · Supermarket

Bosh menyudan Supermarketni tanlang. Tayyor zalda 12 ta tovar, omborda 6 dona zaxira va ikki ishchi bor. B tugmasi yoki Market orqali 3 dona mahsulot buyurtma qiling. Uchta savdo tugagach, 180 000 so‘m bir marta beriladi.

Oddiy smenada kassaga borib B ni bosing yoki kompyuterdan Marketni oching. 100 turdagi mahsulotni 27 rastadan xarid qilish mumkin. Masofadan 1 yoki 3 dona buyurtma qilsangiz, 10% yetkazish haqi qo‘shilib, narx ming so‘mgacha yuqoriga yaxlitlanadi. Yorliqli tovar Zaxiraga tushadi. Uni qo‘lda yoki omborchi yordamida tokchaga chiqaring.

Kassir Dilshod bir smenaga 95 000 so‘m, omborchi Anvar 65 000 so‘m oladi. Omborchi bo‘sh joy bo‘lsa har 5 soniyada bitta mahsulot joylaydi. Zal bo‘limida dastlabki 4 tokcha va 8 zaxira joyini 550 000 so‘mga 8 va 18 taga, keyin 850 000 so‘mga 12 va 36 taga yetkazing.


## Xarita va do‘kon

M tugmasi bilan xaritani oching. 100 xil mahsulot va 27 ta rasta bor. Masalan, kabel yoki uzatgich deb yozing. Eng yaqin savdo nuqtasi birinchi chiqadi. Boshqa rastani ro‘yxatdan tanlab narxini ko‘ring. Enter yoki masofa tugmasi bilan yo‘nalishni belgilang. Yangi bekat 1200-metrda, zapravka o‘ngda va ta’mirlash ustaxonasi qarshi tomonda.

## 21 va 22 · Tungi reyslar

68-metrdan yomg‘irda yo‘lga chiqing. 21-mashqda 155 soniyada Suv rastasiga (974 m), 22-mashqda 215 soniyada Nur rastasiga (1364 m) boring. W bilan yuring, Space bilan tormozlang va yukni topshiring. 45 km/soatdan oshmasdan va yukni shikastlamasdan yetkazsangiz 425 000 yoki 610 000 so‘m olasiz. Bonus yo‘qolsa to‘lov 300 000 yoki 450 000 so‘m. Ikkala buyurtma oddiy smenada ham 68-metrdagi bekatda mavjud.


## 19 · Teshilgan shina

Amaliy mashqlarda 19-mashqni tanlang. Har bosqichda Enter yoki Bajarish tugmasini bosing. Avariya chiroqlarini yoqing, eshik va yukxonani oching, domkrat bilan g‘ildirakni almashtiring. Kapotni tekshirgach W bilan 144-metrgacha haydang. Belgilangan joyda Space bilan to‘xtang. Zarbasiz yetib kelsangiz 285 000 so‘m, shikast bilan 160 000 so‘m olasiz.

## 20 · Evakuator

Evakuatorni chaqiring, platformani tushiring, trosni ulang va Orzu S ni torting. Platformani mahkamlab, ustaxonaga olib boring va sedanni tushiring. Yetti qadamdan keyin 215 000 so‘m beriladi.

Yangi modellar ushbu ikki mashqda talab bo‘yicha yuklanadi. Blender manbasi `tools/service33.py`. WebGL geometriyasini tekshirish uchun `node tools/detail23.cjs`, o‘yin sinovlari uchun `npm test` ishlating.


## 17 · Patrul va avtoyuvish

115 soniya ichida 68-metrdan OQIM avtoyuvish shoxobchasiga boring. Radar yonida tezlik 40 km/soatdan oshsa, o‘yindagi jarima 35 000 so‘mgacha. Radarlar 92, 185, 316 va 535-metrda. Oddiy smenada qatnovni avtosalonda yoqing. Eski haydash mashqlarida jarimalar qo‘llanmaydi.

234-metrda o‘ng yo‘lakka tekis kiring. Space bilan to‘xtang, Y yoki Yuvish tugmasini bosing va 6 soniya kuting. Tirkamani avval ajrating. To‘lov 15 000 so‘m, xizmat tugamasidan harakatlansangiz pul yechilmaydi. 263-metrda Mis do‘koni yonida yo‘l markaziga yaqin to‘xtang. Mukofot 195 000 so‘m, zarbasiz, qizilda o‘tmasdan va tezlikni oshirmasdan borsangiz 320 000 so‘m.

Amaliy mashqlar menyusida namoyish ham bor. Mashina yo‘lni o‘zi bosib o‘tadi. Harakat tugmasini bosish boshqaruvni sizga beradi. Namoyish o‘zi tugasa mukofot yo‘q.

## 18 · Uch mehmon

Sobir usta, Lola opa va Jasur tokchadan tovar tanlaydi. Mijoz kassaga kelgach, savoliga javob bering. Skaner bilan barcha tovarlarni o‘qib, chekni bering va pulni kassaga qo‘ying. Har bir to‘g‘ri javob uchun 25 000 so‘m, uchta savdoni tugatish uchun 90 000 so‘m beriladi.

## Fayllar

Blender 4.3 orqali modelni qayta yaratish uchun `blender -b -P tools/wash32.py` buyrug‘idan foydalaning. `npm test` simulyatsiya va boshqaruvni tekshiradi. `npm run offline` o‘yinning mustaqil HTML nusxasini yaratadi.

## 0.31

## 0.31 · Yo‘lda yordam

Amaliy mashqlar → 16. Yomg‘irda 100 soniya ichida yordam yetkazing. Birinchi svetofordan so‘ng ] bilan o‘ng chiroqni yoqing. 130-metrda konuslar orasida to‘xtang. X bilan avariya chirog‘ini yoqib 3 soniya kuting. [ bilan chap burilishni ko‘rsating va 200-metrda zavod oldida to‘xtang. Ekrandagi ◀ △ ▶ tugmalari ham ishlaydi.

Asosiy mukofot 185 000 so‘m. Zarbasiz va qizilda o‘tmasdan yetib kelish uchun 85 000, ikkala burilishni ko‘rsatish uchun 60 000 so‘m qo‘shiladi. Blender modeli uchun loyiha ildizida `blender -b -P tools/rescue31.py` buyrug‘ini ishlating.

## 0.30 · Yirtilgan yorliq

Amaliy mashqlar → 15. Skanerni oling va beshta tovarning kodini bosing. Ikkita yirtilgan yorliq uchun oxirgi to‘rtta raqamni kiriting va OK yoki Enter bosing. Chekni bering va pulni kassaga qo‘ying. Xatosiz bajarish uchun 125 000 so‘m, xato bilan 65 000 so‘m mukofot beriladi.

## 0.29 · Orzu S

- Amaliy mashqlar → 14. Yomg‘irda 68-metrdan 200-metrgacha boring. Svetoforlarga rioya qilib, 65 soniyada yashil chiziqlar orasida to‘xtang. Manzilga vaqtida yetib kelish uchun 120 000 so‘m, zarbasiz va qizilda o‘tmasdan yetkazish uchun yana 140 000 so‘m.
- Orzu S avtomobil bozorida 830 000 so‘m turadi. Maksimal tezlik quruq yo‘lda 72 km/soat, Sport bilan 90 km/soat. C kamerani, Z salon chiroqlarini, T oyna tozalagichlarni boshqaradi.
- Blender 4.3 da avval `tools/sedan29.py` va `tools/van28.py` ni, keyin `tools/traffic29.py` ni loyiha ildizidan ishga tushiring. NPC mashinalari soddalashtirilgan umumiy modellardan foydalanadi. `node tools/detail23.cjs` o‘yinchi modellarining WebGL geometriyasini tekshiradi.

## 0.28 · Zarafshon Cargo

- Amaliy mashqlar → 13. 68-metrdan Yoritish do‘konigacha 260 metr yuring. 60 soniya ichida yashil chiziqlar orasida Space bilan to‘xtang. Asosiy haq 140 000 so‘m, zarbasiz yetkazish bonusi 100 000 so‘m.
- Amaliy mashqlar → 04. Avtomobil bozorida furgon 920 000 so‘m, Sport 95 000 so‘m, yomg‘ir shinalari 65 000 so‘m. Tezlik 54 km/soat, Sport bilan 67,5 km/soat. Bitta mashina joyi mavjud.
- 14 ta NPC ikkala yo‘nalishda qatnaydi. 13-mashqda va furgon xaridida qatnov boshlanadi. Avtomobil bozorida uni bepul o‘zgartirish mumkin. Yaqindagi transport ko‘rsatiladi. N orqali brauzer va chizish tezligini tekshiring.
- Van28.jpg asosida tayyorlangan modelni Blender 4.3 da qayta yaratish uchun `blender -b --python-exit-code 1 -P tools/van28.py`. GLB kuzov va to‘rtta mustaqil g‘ildirakdan iborat.

## 0.27 · Yuk va parkovka

- 11-mashq. Oynani 48 soniyada 200-metrdagi zavodga olib boring. 120 000 so‘m va zarbasiz haydash uchun 60 000 so‘m bonus.
- 12-mashq. 80 soniyada 650-metrga bo‘yoq yetkazing. 220 000 so‘m va zarbasiz, 45 km/soatdan oshirmay yetkazish uchun 100 000 so‘m bonus. Har ikki topshiriqda manzil chizig‘ida to‘xtab E bosing. Buyurtmalar 68-metrdagi bekatda ham bor.
- C salonni ko‘rsatadi. Z yoki quyosh tugmasi chiroqni avtomatik, yoqilgan yoki o‘chirilgan holatga o‘tkazadi. WebGL yon oynalari ikki kameradan navbat bilan yangilanadi. Canvas rejimida yo‘l va yaqin obyektlar soddalashtirib chiziladi.
- Orqaga yurganda sensor 4,5 metrgacha bo‘lgan masofada yo‘l chegarasi, do‘kon, bekat va 10-mashqdagi chiziqni tekshiradi. Tirkama ulanganida masofa undan hisoblanadi. Kuzovdagi old, orqa va yon izlar servisda tuzatiladi.

## 0.26 · Tirkama bilan parkovka

- Amaliy mashqlar → 10. S bilan orqaga yuring. Kamera avtomatik almashadi. Yashil joyda Space bilan to‘xtang va 95 000 so‘m oling. C kamerani almashtiradi.
- Mototsikl burilishi tezlik va nam yo‘lga moslashadi. Tirkama g‘ildiraklari harakat yo‘nalishiga qarab aylanadi.
- Blenderda salon polini, pedallarni va konsolni qayta yaratish uchun `blender -b --factory-startup --python-exit-code 1 -P tools/cabin26.py`.
- WebGL uchun to‘liq GLB modeliga 50 000 dan ortiq uchburchak mo‘ljallangan. Canvas asosiy geometriyadan foydalanadi. N ko‘rsatkichlarni ochadi.

## 0.25 · Bekat 68

- Amaliy mashqlar → 09. M xaritada Zapravka yoki Avtoservisni tanlang. 68-metrda transportni to‘xtatib E bosing. Yoqilg‘i AI-95 tomonida, kuzov ta’miri qarshi tomonda. Bak bo‘shasa, bepul 15% zaxira mavjud.
- Bekat buyurtmasida mashina manzilga buriladi. 14-metrga moy (85 000 so‘m) yoki 136-metrga akkumulyator (125 000 so‘m) olib boring. Belgida to‘xtab E bosing. Zarba yetkazish haqini 25 000 so‘mga kamaytiradi.
- C kamera, ← → yoki ekranni surish yon tomonga qarash, V markazlash, Space tormoz, N unumdorlik. Mototsiklning quruq yo‘lda tirkamasiz eng yuqori tezligi 93,6 km/soat.
- Blender 4.3 va glTF eksporti bilan nasosni yaratish uchun `blender -b --factory-startup --python-exit-code 1 -P tools/pump25.py`. Canvas va WebGL alohida modellarni ishlatadi.

## 0.24 · Sinov haydovi

- «Amaliy mashqlar → 08» yoki yakka smenada «Avtosalon → Bepul sinov haydovi». Uch darvozadan o‘ting va 60 soniya ichida yashil maydonda 0,75 soniya to‘xtang. W gaz, A va D rul, Space tormoz. Har bir transport rekordi brauzerda alohida saqlanadi.
- Smenadan kirgan bo‘lsangiz, ☰ → Smenaga qaytish orqali avvalgi pul va tovarlar bilan davom etasiz. Sahifani qayta yuklash smenani tugatadi.
- Blender 4.3 da `blender -b --factory-startup --python-exit-code 1 -P tools/build_gate.py` Stroy Rally Gate qo‘shimchasini o‘rnatadi va models/gate24.glb ni qayta yaratadi. Darvoza WebGL sinovi boshlanganda yuklanadi. Canvas uchun alohida geometrik nusxa bor.

## 0.23 · Tovuq taksisi

- Amaliy mashqlar → 07. W bilan yuring, S bilan orqaga qayting. Yashil chiziqlar ichida Space bilan 0,65 soniya to‘xtang. Uch jo‘jani 65 soniyada olib ketsangiz, 110 000 so‘m olasiz. Smenada avtosalonga bo‘sh pikap bilan kelib, kuniga bir marta yutish mumkin.
- Kengaytirilgan avtosalonda uchta transport namoyishi bor. Ombor va cheklar nom yoki barkod bo‘yicha qidiriladi. Narx bilan saralash va natijalar summasi mavjud.
- WebGL rejimida batafsil GLB modellarining har biri 20 mingdan ortiq uchburchakdan iborat. Bu hisob butun model uchun. Tekshirish uchun `node tools/detail23.cjs`.
- N tugmasi diagnostikani ko‘rsatadi. Canvas rejimida brauzer kadr so‘rovlarini sekinlashtirsa, zaxira taymer ishga tushadi. RAF/s brauzer chaqiruvlari, chizma/s tayyorlangan kadrlar soni. Ekranga chiqqan kadrlar soni farq qilishi mumkin.

## 0.22 · Atlas va yangi menyular

- WebGL rejimida Atlas pikapi 20 136 uchburchakdan iborat. Atlas Express shu asosga 2 424 uchburchakli yukxonani qo‘shadi. Canvas eski 7 400 uchburchakli asosdan foydalanadi. 3D fayl yuklanmasa, odatiy model ishlatiladi.
- M xaritani ochadi. Oltita tezkor manzil yoki ro‘yxatdan birini tanlang, so‘ng masofa ko‘rsatilgan tugmani bosing.
- Kassa kompyuterida ilovani sarlavhasidan siljiting yoki ikki marta bosib kattalashtiring. Pastdagi ◩ tugmasi fonni almashtiradi.
- Modelni qayta qurish uchun Blender 4.3 da `blender -b --python-exit-code 1 -P tools/atlas22.py`, menyu rasmlari uchun `blender -b --python-exit-code 1 -P tools/poster22.py` buyrug‘ini ishlating. `node tools/atlas22.cjs` geometriya va g‘ildirak o‘qlarini tekshiradi.
- Menyu ochiq turganda uning ostidagi 3D sahna chizilmaydi. Menyudagi rasm Blender Cycles yordamida tayyorlangan.

Birinchi shaxs ko‘rinishidagi 1–4 kishilik o‘yin. Salim, arava, mototsikl va pikap Blenderda tayyorlangan GLB modellari. Transportda C tugmasi kamerani almashtiradi. WebGL bo‘lmasa, Canvas rejimi ishga tushadi.

## 0.21 · Mustaqil xarid va yangi ish stoli

- Kassa kompyuteridagi **Ombor** ilovasida tovarlar, tokcha, shtrixkod va sotuv narxi ko‘rinadi. Mijoz tovarni olishi bilan ro‘yxat yangilanadi. **Cheklar** ilovasi sotilgan tovarlar, kassir, summa va kodlarni oxirgi savdodan boshlab ko‘rsatadi.
- Haydashda 45 FPS yoki undan yuqorida to‘liq o‘lchamli soya xaritasi soniyasiga 30 martagacha yangilanadi. Asosiy tasvir tezligiga cheklov qo‘yilmaydi.

- **Darhol o‘ynash** uchun Node.js bilan loyiha ichida `npm run offline` buyrug‘ini bajaring. Chiqqan `Stroy-WebGL-26.html` faylini boshqa kompyuterga ham ko‘chirish mumkin. Modellar, tovush va teksturalar ichiga joylangan. Bir kompyuterda 1–4 o‘yinchi ishlaydi. Do‘stlarni ID orqali ulash uchun serverli nusxani `npm start` bilan ishga tushiring.
- **E** yoningizdagi amalni bajaradi. Tovar, yuk, naqd pul yoki transportni olish uchun tugmani 2 soniya bosib turing. Masofa uzilsa yoki tugmani erta qo‘yib yuborsangiz, olish bekor bo‘ladi. **Tab** bilan keyingi amalni, **Shift + Tab** bilan oldingisini tanlang. **Q** yukni qo‘yadi yoki transportdan tushiradi. **R** ni 2 soniya ushlab transportdan foydalaning. Telefonlarda joystik va «2 s» yozilgan tugma chiqadi.
- Do‘kon ochiq va birinchi tovar tokchada bo‘lganda xaridor 12–23 o‘yin soniyasidan keyin yo‘lga chiqadi. O‘zi tanlab savatga soladi, so‘ng kassaga boradi. Navbatdagi xaridorlarga alohida xizmat ko‘rsatiladi.
- **Prixod** kirimni yozadi va yorliq chiqaradi. **Kassa** har bir shtrixkodni tekshiradi. Oynani kichraytirish, kattalashtirish va pastki paneldan ilovalarni almashtirish mumkin. 3D peshtaxtadagi narx displeyi va printer Spline’dagi «Stroy • 0.21 | Kassa» maketi o‘lchamlari bo‘yicha qurilgan.
- **Amaliy mashqlar → 05** orqali Atlas Expressni haydang. **N** haqiqiy FPS va grafik rejimini ko‘rsatadi. «CPU» belgisi dasturiy grafikani bildiradi. 60 FPS uchun har bir kadrga taxminan 16,7 ms vaqt bor. Natija videokarta, drayver va brauzerga bog‘liq.
- Three.js WebGL rejimida harakatlanuvchi GLB qismlari bitta model sifatida chiziladi. Kamera va soyadan tashqaridagi nusxalar o‘tkazib yuboriladi. Piksel masshtabi, soya aniqligi va HD rejimi saqlangan. Daraxtlar shoxli va bargli. Terrain3D relyefi yo‘lni to‘liq qamraydi.

![Stroy OS ish stoli](Stroy-Desk-21.jpg)

## 0.20 · Atlas Express va uch xaridor

- **05 · Atlas Express** mashqida W bilan tezlaning. A va D rulni buradi. S bilan avval sekinlang, so‘ng orqaga yuring. Space yoki ekrandagi Tormoz tugmasini ushlab to‘xtang. C kabina va tashqi kamerani almashtiradi. Old g‘ildiraklarning burilish burchaklari alohida hisoblanadi. Yuk, tirkama va nam yo‘l tezlanish hamda tormozga ta’sir qiladi.
- **04 · Avtosalon** mashqida 1 200 000 so‘m bor. Atlas 4×4 narxi 700 000 so‘m, yopiq Express 855 000 so‘m. 155 000 so‘mga kuzov yoki 95 000 so‘mga Sport to‘plami oling. Xarid qilingan kuzovlarni bepul almashtirish mumkin. Mashinadan tushib, yukxonaga yaqinlashsangiz, orqa eshik ko‘tariladi.
- **06 · Uch xaridor** mashqida oldingi mijozning buyurtmasini tugating. Kassa yonida E bilan kompyuterni oching. Birinchi savdoda ikki mahsulot bor. Qolgan ikkita xaridor navbat bilan oldinga chiqadi. Uchinchi tushumni kassaga qo‘yganda 90 000 so‘m mukofot beriladi.
- Canvas kamera tinch turganda o‘zgargan joylarni qayta chizadi. Kamera, ob-havo yoki ekran o‘lchami o‘zgarsa, tasvir yangilanadi. Uzoq binolar va yo‘l qismlari hududlar bo‘yicha guruhlanadi. Tanlangan tasvir masshtabi saqlanadi. N kadr tezligi va grafik rejimni ko‘rsatadi. FPS qurilma va sahnaga bog‘liq.
- Blender 4.3 da kuzovni qayta tayyorlash uchun loyiha ildizida `blender -b --python-exit-code 1 -P tools/express_body.py` buyrug‘ini bajaring. Model Blender glTF 2.0 eksporti va Three.js GLTFLoader orqali ishlaydi.
- Sinovlar uchun `npm test`, `node tools/frame.cjs`, `node vr-test.cjs`, `node tools/detail.cjs`, `node tools/raster.cjs` buyruqlarini ishlating.

![0.10 Blender modellari](Crew.jpg)

## Ishga tushirish

- Loyihaning ko‘p faylli nusxasini npm start orqali oching. index.html bevosita ochilsa, brauzer GLB fayllarini bloklashi mumkin.
- Onlayn jamoa uchun Node.js 24 bilan npm start buyrug‘ini bajaring. Qo‘shimcha paketlar kerak emas. Kompyuterda http://localhost:3000, bir xil Wi-Fi tarmog‘idagi boshqa qurilmada kompyuterning mahalliy IP manzili va 3000-port orqali kiring.
- Har kim alohida brauzerda Jamoa oynasini ochadi. Do‘stingizning sakkiz belgili ID sini kiriting va Taklif qilish tugmasini bosing. Siz Xonaga kirish, do‘stingiz Qabul qilish tugmasini bosadi. Boshqa o‘yinchi chaqirish uchun o‘yin ichida + ID ni tanlang. Taklif 60 soniya amal qiladi. ID brauzer seansiga tegishli. O‘yin ID si saytga kirish ruxsatini bermaydi.
- Seanslar vaqtinchalik. 20 soniya aloqasiz qolgan o‘yinchi chiqariladi. Mahalliy server qayta boshlansa xonalar yopiladi.

## 0.15 • Savat va skaner

- Piyoda bo‘sh qo‘l bilan Space yoki ↑ Sakrash tugmasini bosing. Mototsiklda Space avvalgidek ishlaydi.
- Prixodda tovarni saqlang va chop eting. «Yorliqni qo‘lga olish»ni bosing. E yoki «Yorliqni yopishtirish» bilan qutiga yopishtiring.
- Zaxiraga qarab xaridor 1–3 ta mahsulotni o‘zi tanlaydi. Xaridor kassaga kelgach E → Kassa → Skanerni qo‘lga olish tugmasini tanlang. Har bir kodning o‘zini bosing. Jami summani tekshiring va chekni bering. Pulni oling, tortmani oching va joylang.
- Narxlar, tushum va mukofotlar so‘mda. Hisoblashda bir birlik 1 000 so‘mga teng. Bu o‘yin iqtisodiyoti uchun belgilangan qiymat.
- Relyef uchun Godot 4.7.2 va Terrain3D 1.1.0 ishlatilgan. tools/bake.gd ni Terrain3D o‘rnatilgan Godot loyihasida godot --headless -s bake.gd bilan ishga tushiring. ridge.bin faylining base64 ko‘rinishi atmosphere.js ichidagi heights o‘zgaruvchisiga yozilgan. Brauzerda Godot talab qilinmaydi.

## O‘ynash

WASD bilan yuring, tasvirni sichqoncha yoki barmoq bilan surib qarang. Yakka rejimda chap va o‘ng strelka bilan ham aylanish mumkin. M yoki kompasni bosib manzil tanlang. Sotuvchi oldida savdolashing. Kassada E bilan kompyuterni oching. Prixod → Tovar yaratish orqali qutidagi nomni yozing. Zavod barkodi bo‘lsa skanerlang. Saqlang, chek chiqaring va yorliqni yopishtiring. Tokchada E ni bosing. Q bilan yukni qo‘yib yuboring. R bilan aravani boshqaring yoki yuk orting. Yukni olish tugmasi aravadagi yukni tushiradi. Aravani bir kishi sekin, ikki kishi tez tortadi. F bilan raqsga tushing.

Bitta klaviaturada 1–4 orqali kamera almashadi. Har kim o‘z tugmalaridan foydalanadi.

| O‘yinchi | Yurish | Olish | Qo‘yish | Transport | Raqs |
|---|---|---|---|---|---|
| 1 yoki onlayn | WASD | E | Q | R | F |
| 2 | Strelkalar | / | . | , | O‘ng Shift |
| 3 | IJKL | O | U | P | Y |
| 4 | Num 8456 | Num 0 | Num 1 | Num 2 | Num 3 |

Sinov uchun npm test, server ishlab turganda esa boshqa terminalda node test.js --online buyrug‘ini bajaring.

## Ustalar ko‘chasi

Bo‘rondan keyin kinoteatrni ochishga yordam bering. To‘rtta buyurtma kerak. Menyudan Kinoteatr hikoyasini tanlang. Kerakli tovar sotilganda jamoa keyingi bo‘limga o‘tadi. Masofaga qarab belgilangan muddat ichida kassaga topshirilgan yuk uchun qo‘shimcha 25 000 so‘m beriladi. G imolarni ochadi, B o‘rta barmoq, V so‘kish, H savdogarga zarba. Politsiya o‘yin vaqti bo‘yicha 10 soniyadan keyin quvishni boshlaydi.

Ismni profil orqali kiriting. Musiqa birinchi bosishdan keyin boshlanadi. Three.js r160 kutubxonasining Sky va RoundedBoxGeometry qo‘shimchalari moslashtirilgan.

## Smena

1. Tovarni kassada nomi bilan ro‘yxatdan o‘tkazing. Har bir qutiga EAN-8 shtrixkodi beriladi. Uni tokchaga joylang.
2. Ekran tepasidagi «Yopiq»ni bosing. Yakka rejimda O ham ishlaydi. Do‘kon yopilganda yangi xaridor kelmaydi. Ichkarida kutayotgan xaridorning savdosini yakunlang.
3. Xaridor savatini to‘ldirguncha kassaga boring. Shtrixkodni skanerlang, savdoni kassaga uring, pulni oling, tortmani oching va pulni joylang.
4. Soatni bosib cheklarni ko‘ring. Soat 20:00 da yoki kassada smenani tugatgach, «Hisobot va taqsimot»ni bosing. Tushum hozirgi o‘yinchilar o‘rtasida teng bo‘linadi. Qoldiq ming so‘mdan o‘rin tartibida beriladi. Topshiriq bonuslari alohida hisoblanadi.
5. M orqali uy maydonini belgilang. Jamoa uyi 240 000 so‘m, karavot 80 000 so‘m turadi. Karavot bo‘lmasa kassada tunash mumkin. Hamma uxlashni tanlaganda yangi kun boshlanadi.

Kassa yonidagi xaridlar orqali mototsikl (350 000 so‘m) yoki pikap (700 000 so‘m) oling. R ni 2 soniya ushlab minib, aravaga yaqinlashing va «Aravani ulash»ni bosing. Yukni tushirish uchun avval aravani ajrating.

## Uzoq qatnov va kuzatuv

1391 metrlik yo‘lda arava yoki unga ulangan transport bilan yurganda tasodifiy xavflar paydo bo‘ladi. Lava ustida aravani sariq chiziqlar orasida tuting, tosh yo‘ldan chiqishini kuting va suv oqimiga qarshi boshqaring. Eng uzoq rasta 200 metrda. Izolenta, bolt, ruletka va rozetka ham sotiladi.

Kassadagi «Xaridlar» bo‘limida zalni 550 000 so‘m ga kengaytiring. Ikkita kuzatuv kamerasi 110 000 so‘m, televizor 160 000 so‘m turadi. Ikkalasi o‘rnatilgach kassada «Kameralarni ko‘rish» orqali rakursni almashtirish mumkin. Tovarni olib qochayotgan xaridorni uning yonida yoki kuzatuv ekranidan to‘xtating. Aks holda tovar yo‘qoladi. Kameralar faqat o‘yin sahnasini ko‘rsatadi.

ParametricGeometry moduli Three.js r160 dan moslashtirilgan. Litsenziya THREE-LICENSE.txt faylida.

## Girdob va ovozlar

Arava yoki unga ulangan transport bilan yo‘lga chiqqaningizda yangi hodisa sifatida girdob ham chiqishi mumkin. U 24 metr ichidagi o‘yinchilarni va aravani tortadi, 13 soniyadan so‘ng tarqaladi. Tosh parchalanganda qisqa muddat yo‘l ochiladi.

Savdogar haqoratga tanbeh, kinoya, turtki yoki telefon qo‘ng‘irog‘i bilan javob qaytaradi. Urilsa patrul chaqiradi. Reaksiya barcha o‘yinchilarda bir xil. Dialoglar o‘zbekcha matn sifatida chiqadi.

Menyuda «Ovoz sozlamalari» orqali musiqa va effektlarni alohida boshqaring. «Ustalar ko‘chasi» va «Girdob» instrumental kuylari FluidSynth va TimGM6mb yordamida yozildi. Ovoz effektlari sounds-for-focus 0.1.0 to‘plamidagi shamol, gulxan, suv, yomg‘ir, shag‘al, qurilish, do‘kon, sirena, qog‘oz va klaviatura yozuvlaridan aralashtirildi. AUDIO-LICENSE.txt faylida manba litsenziyasi bor. Ovozlar tracks.js ichida, alohida tarmoq so‘rovi talab qilinmaydi.

Tosh geometriyasi Three.js ConvexGeometry va ConvexHull orqali quriladi. Asfalt, lava va tosh teksturalari simplex-noise orqali hisoblanadi. Litsenziyalar THREE-LICENSE.txt va NOISE-LICENSE.txt fayllarida.

## 0.8 · Qo‘lqop va mimika

G yoki Imolar menyusidan Salom, Zo‘r!, G‘alaba, Ko‘rsatish, Qarsak, Raqs yoki O‘rta barmoqni tanlang. Imo 3,5 soniya davom etadi. Yaqindagi sotuvchilar, xaridor, jamoadoshlar va Salim bitta modelning rangli variantlaridan foydalanadi.

![Blenderda qo‘lqopning uch holati](Hands.jpg)

Blender 4.3 glTF eksporti va glTF Transform 4.5.1 ishlatilgan. GLB fayllarini tahrirlash uchun Blender ichida File → Import → glTF 2.0 ni tanlang. glove.glb ichidagi Grip klipida 15 ta bo‘g‘im bor. O‘yin bu klipdagi turli kadrlarni tanlab barmoqlarni alohida boshqaradi. Salimning qismlari o‘yin vaqtida buriladi.

Ikkita yangilangan modelni manbadan qayta yaratish uchun loyiha ildizida quyidagilarni bajaring. Bu buyruqlar models/glove.glb va models/salim.glb ni almashtiradi.

```sh
npm install --prefix art --no-save @gltf-transform/core@4.5.1 @gltf-transform/functions@4.5.1
blender -b --python-exit-code 1 -P art/studio.py
node art/opt.mjs
```

## 0.9 · Do‘kon va VR sinovi

![Salim, ventilyator va gullar Blenderda](Shopfront.jpg)

Yangi modellar uchun loyiha ildizida `blender -b --python-exit-code 1 -P art/shopfront.py` buyrug‘ini bajaring. WebGL rejimida oynalar, yog‘och, nam asfalt va shamolda hilpiraydigan bayroqchalar bor. Three.js r160 RoomEnvironment uchun THREE-LICENSE.txt fayliga qarang. WebGL ishlamasa, brauzer chetlari silliqlangan Canvas rejimiga o‘tadi.

### VR beta

- WebXR va WebGL ishlaydigan VR brauzerida o‘yinni HTTPS orqali alohida oynada oching. Ikki kontroller va pol balandligi sozlangan local-floor rejimi kerak.
- Bosh menyuda «VR» yoki smenada «☰ → VR ko‘zoynak»ni bosing va «VR’ga kirish»ni tanlang.
- Chap stik yurishga, o‘ng stik yon tomonga 30° burilishga va yuqori yoki pastga amal tanlashga xizmat qiladi. Chap trigger menyuni ochadi yoki yopadi. O‘ng trigger tanlangan amalni bajaradi.
- VR’da kamera ko‘zoynak holatini kuzatadi. Avtomatik tebranish, kassa tomon siljish va transportni orqadan kuzatish o‘chadi. Kassa kompyuterida nom avtomatik to‘ldiriladi. Barkod va saqlashni o‘yinchi tasdiqlaydi. Ism va jamoa taklifini VR’ga kirishdan oldin sozlang.
- Kontrollerlar asosiy amallar uchun moslangan. VR ichida chat klaviaturasi va kuzatuv kamerasi tasvirini ko‘rish hali qo‘llanmaydi. Oddiy rejimga qaytish uchun chap trigger menyusidan «VR’dan chiqish»ni tanlang.
- `node vr-test.cjs` orqali sessiya va boshqaruvni simulyatsiyada tekshirish mumkin. Haqiqiy ko‘zoynak va telefonda sinov hali zarur.

## 0.10 · Usta, pikap va kassa

Salim va o‘yinchilarning yangi modeli foreman.glb ichida. Blenderda ochib, Walk klipini ijro etish mumkin. 28 suyakli modelda har bir detal bitta suyakka bog‘langan. O‘yin yuklanganda bu detallar bevosita suyaklarga biriktiriladi. Qo‘l va bosh imo-ishoralari yurish harakatiga qo‘shiladi. Eski salim.glb avvalgi versiya uchun saqlangan.

- Pikapni kassa yonidagi Xaridlar orqali 700 000 so‘m ga oling. Pikapga chiqqach C bilan ichki va tashqi ko‘rinishni almashtiring. Rul va tezlik o‘lchagich oddiy ekranning ichki ko‘rinishida chiqadi. VR’da kamera ko‘zoynakka bog‘langan.
- Bo‘yoqning o‘z idishi bor. Kassada mahsulotni ro‘yxatdan o‘tkazib, chekni chop eting. Yangi skaner, printer va kassa ekrani shu jarayonda ishlaydi.
- Diagnostika uchun node test.js va node vr-test.cjs buyruqlaridan foydalaning.

Blender 4.3 va Node.js bilan loyiha ildizidan yangi GLB fayllarini qayta yaratish mumkin. Quyidagi amallar mos modellarni almashtiradi.

```sh
npm install --prefix art --no-save @gltf-transform/core@4.5.1 @gltf-transform/functions@4.5.1
blender -b --python-exit-code 1 -P art/crew.py
node art/rig.mjs
blender -b --python-exit-code 1 -P art/equipment.py
blender -b --python-exit-code 1 -P art/paint.py
```

## 0.11 · Ish stoli va yangi mahalla

- Kassa oldida E ni bosing yoki 3D monitordagi ilovani tanlang. Prixodda tovarni kiriting va yorliqni chop etib yopishtiring. Mijoz tovar bilan peshtaxtaga kelgach Kassani oching, skanerlang va chekni bering. Naqd pulni olib, tortmani ochib pulni joylang.
- M xaritasida 27 ta savdo nuqtasi, uy, transport va jamoa ko‘rinadi. Manzil ustiga bosing, so‘ng masofa ko‘rsatilgan tugma bilan tasdiqlang.
- Ta’qib 20 soniya davom etadi. Patrul 1,8 soniya yoningizda qolsa jarima yoziladi. Ulgurmasa jarima bekor bo‘ladi.
- Ko‘cha musiqasi va qarsak namunasi art/score.py orqali FluidSynth, TimGM6mb va FFmpeg yordamida tayyorlandi. Kompyuter modelini Blender 4.3 da loyiha ildizidan blender -b -P art/desktop.py bilan qayta yarating.

## 0.12 — Kassir va yo‘l

- Peshtaxta ortiga o‘ting. E bilan kompyuterga kiring. Prixod va Kassa ish stolida turadi.
- Mototsiklda W gaz beradi, A va D rulni buradi, S yoki Space tormozlaydi. C kamerani almashtiradi. Tezlik va uzatma pastda ko‘rinadi. Nam yo‘lda tormoz masofasi uzayadi.
- M bilan xaritani oching. Xaritani sudrang, g‘ildirak yoki + va − bilan masshtabni o‘zgartiring. Manzilni tanlab masofa tugmasini bosing.
- Qadam izlari 13 soniya ichida yo‘qoladi. Motor va qadam tovushlarining manbalari AUDIO-LICENSE.txt faylida.

## 0.13 — Express 312

M tugmasi bilan xaritadan Express 312 ni tanlang va masofa tugmasini bosing. Bekatda transportdan tushing. To‘q sariq shkafga yaqinlashib E ni bosing. 90 soniya ichida Stroy Shop kassasiga qayting, qo‘lingizni bo‘shatib E ni bosing. Har bir o‘yinchi o‘yin kunida bir marta 145 000 so‘m olishi mumkin. Vaqt tugasa bekatdan qayta boshlash mumkin.

Bekatning tahrirlanadigan Spline sahnasi va express.js bir xil o‘lchamlar jadvalidan qurilgan. O‘yin sahnani Three.js bilan mahalliy chizadi. Spline tahrirlari avtomatik ko‘chmaydi.

## 0.14 — Yangi Stroy Shop

Yangi peshtoq, kassa, yog‘och panellar va yoritilgan tokchalar Spline sahnasidagi o‘lchamlar bo‘yicha store14.js da quriladi. Tahrirlash uchun ikkinchi sahna Stroy Shop • 0.14 deb nomlangan. Birinchi sahnada Express bekati saqlangan. O‘yin haqiqiy zaxira sonini A va B tokchalarda, mijoz narxini esa peshtaxta oldida ko‘rsatadi. Ikkinchi tokcha do‘kon kengayganda ochiladi.

## 0.16 · Grafika va tezkor kassa mashqi

Bosh menyudan «Kassada mashq»ni tanlang. Sement, izolenta va ruletka jami 307 000 so‘m turadi. Uch kodni o‘qing, chek bering, pulni olib tortmaga joylang. Asosiy smena alohida boshlanadi.

Grafika menyusida Tejamkor, Muvozanatli va Yuqori rejimlari bor. WebGL va mos rang buferi bo‘lganda yuqori sifat rejimi yomg‘irda do‘kon oldiga aks qo‘shadi. WebGL bo‘lmasa Canvas ishlaydi.

Poly Haven materiallari (CC0, WebP, 768 px) — https://polyhaven.com/a/asphalt_02, https://polyhaven.com/a/concrete_floor_02, https://polyhaven.com/a/grey_plaster, https://polyhaven.com/a/wood_table_001. Reflector Three.js r160 dan moslashtirildi (THREE-LICENSE.txt).

## 0.17 · Aravani sinash

«Aravani sinash» bilan yo‘lning 14-metridan boshlang. W va S oldinga va orqaga yurgizadi, A va D buradi, C kamera almashtiradi, Q aravani qo‘yadi. Ikkinchi o‘yinchi qarama-qarshi tutqichda turadi. Kaft joylashuvi kamera va arava silkinishi hisoblangandan keyin aniqlanadi.

Grafika oynasining sarlavhasi faol chizish rejimini ko‘rsatadi. Brauzer WebGL 2 yoki WebGL 1 konteksti yaratmasa Canvas ishga tushadi. WebGL rejimida ash.glb daraxti EZ-Tree (Ash Small) bilan yaratilgan, ash.webp shu paketdagi barglar teksturasi. THREE.Terrain 3.1.1 fromHeightmap funksiyasi Poly Haven asphalt_02 balandlik tasviridan yo‘l yuzasini hosil qiladi. Tegishli litsenziyalar EZ-TREE-LICENSE.txt va TERRAIN-IMAGE-LICENSE.txt fayllarida.

## 0.18 • Arava mashqi va tezlik

«Aravani sinash» orqali uchta darvozadan navbat bilan o‘ting. W va S bilan yuring, A va D bilan buriling, C bilan kamerani almashtiring. Vaqt birinchi harakatdan hisoblanadi. Mukofot mashq davomida bir marta 30 000 so‘m.

N tugmasi chizish rejimi, FPS va tasvir masshtabini ko‘rsatadi. Canvas rejimida harakat hisobi ekrandagi kadrlar tezligidan ajratilgan.

Tekshiruv uchun `node test.js`, `node vr-test.cjs` va `node tools/raster.cjs` ishlating. Oxirgi sinov CPU vaqtini o‘lchaydi. Brauzer oynasini yangilash vaqti bunga kirmaydi.

Qo‘lqopni qayta yaratish uchun 0.17 dagi glove.glb faylini manba sifatida oling. Blender 4.3 da `blender -b -P tools/glove.py -- original.glb models/glove.glb` ishlating. 16 ta qism, 6 880 ta uchburchak va Grip animatsiyasining 15 ta kanali saqlangan.

## 0.19 — Avtosalon va arava ustaxonasi

M bilan xaritani oching. Avtosalonda transport sotib oling, ustaxonada aravani Pro darajasiga ko‘taring. Amaliy mashqlarda tirkamani ulash, arava slalomi, kassada mijozni kutib olish va avtosalonda xarid qilishni sinab ko‘ring. Mijoz kassaga yetganda o‘yin to‘xtab qolishi tuzatildi.

N orqali FPS va faol grafik rejimni ko‘ring. WebGL uchun grafik sozlamalarda yaqin model va har bir qo‘lqopga bir milliondan ortiq uchburchak beruvchi rejim bor. GPU yukini cheklash uchun dastlab o‘chirilgan. Canvas tezligi sahna va qurilmaga bog‘liq.

Sinovlar uchun `node test.js`, `node vr-test.cjs`, `node tools/detail.cjs` va `node tools/raster.cjs` ishlating. Blender 4.3 da asl 0.18 modellarining alohida nusxasidan qayta yaratish uchun loyiha ildizida `blender -b --python-exit-code 1 -P tools/finish.py -- /path/to/original-models` buyrug‘ini bajaring.
