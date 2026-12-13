# Stroy Simulator — Web Alpha 0.1

Brauzer uchun o‘zbekcha 3D qurilish mollari do‘koni. WebGL kerak. Qahramonlar va shahar geometriyasi kodda quriladi. Three.js r160 MIT litsenziyasi bilan birga berilgan.

## Ishga tushirish

- Oflayn o‘yin uchun index.html ni Chrome yoki Edge bilan oching. Barcha fayllar bitta papkada tursin.
- Onlayn xona uchun Node.js 20+ o‘rnatilgan kompyuterda loyiha papkasidan node server.js buyrug‘ini bajaring. Qo‘shimcha paket kerak emas.
- Kompyuterda http://localhost:3000 manziliga kiring. Bir Wi-Fi tarmog‘idagi telefonlardan kompyuterning mahalliy IPv4 manzili va 3000-port orqali kiring. Onlayn xona tugmasini bosib bir xil 4–10 belgili kodni kiriting.
- Internet orqali alohida joylardan o‘ynash uchun Node.js serverini HTTPS hostingda npm start bilan ishga tushirish kerak. Bitta server jarayoni va PORT o‘zgaruvchisi qo‘llanadi. Statik hostingda faqat mahalliy rejim ishlaydi.

## Boshqaruv

| O‘yinchi | Yurish | Ushlash / chek / joylash | Tushirish | Transport | Raqs |
|---|---|---|---|---|---|
| 1 yoki onlayn | WASD | E | Q | R | F |
| 2 | Strelkalar | / | . | , | O‘ng Shift |
| 3 | IJKL | O | U | P | Y |
| 4 | Numpad 8456 | Num 0 | Num 1 | Num 2 | Num 3 |

Bitta qurilmada 1–4 yoki P ⇄ bilan kamera va ekran tugmalarini kerakli o‘yinchiga o‘tkazing. Sensorda chap doirani suring. Bozor chapda, Ombor va Zavod o‘ngda. Xarid uchun peshtaxtaga yaqinlashing. Narxni uch marta tushirish mumkin. Yukni birinchi ushlagan odam olib yuradi. Qolganlar E bilan yordam beradi. Aravani ikki kishi R bilan ushlaydi. Q bilan bo‘shating. Yuk bilan R ortadi, bo‘sh qo‘l bilan R tushiradi. Chekni kassada chiqaring, keyin tokchaga joylang. 5 soniyadan keyin xaridor pulni to‘laydi. Kassada zal va pikap sotib olinadi.

## Sinov

node test.js bilan savdo va ko‘tarish sinovlari bajariladi. Server ishlab turganda boshqa terminalda node test.js --online orqali to‘rtta mijozni tekshiring.

## Cheklovlar

Sinov versiyasi do‘stlar bilan qisqa seanslar uchun. Xona kodi hammaga bir xil kirish beradi. Chat matnli. Hisoblar, doimiy saqlash, ovozli chat va moderatsiya yo‘q. Ulanish 15 soniyadan uzoq uzilsa o‘yinchi chiqadi. Server qayta boshlansa xonalar o‘chadi. Bitta kamera faol o‘yinchini kuzatadi. Transport va yuk fizikasi soddalashtirilgan. VR va konsol versiyalari hali yo‘q.
