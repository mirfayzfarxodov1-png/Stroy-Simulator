# Stroy Simulator 0.3

Birinchi shaxs ko‘rinishidagi 1–4 kishilik o‘yin. 3D sahna Three.js yordamida kodda quriladi. WebGL bo‘lmasa, yengil Canvas rejimi ishga tushadi.

## Ishga tushirish

- Yakka yoki bitta klaviaturada o‘ynash uchun index.html faylini oching.
- Onlayn jamoa uchun Node.js 24 bilan npm start buyrug‘ini bajaring. Qo‘shimcha paketlar kerak emas. Kompyuterda http://localhost:3000, bir xil Wi-Fi tarmog‘idagi boshqa qurilmada kompyuterning mahalliy IP manzili va 3000-port orqali kiring.
- Har kim alohida brauzerda Jamoa oynasini ochadi. Do‘stingizning sakkiz belgili ID sini kiriting va Taklif qilish tugmasini bosing. Siz Xonaga kirish, do‘stingiz Qabul qilish tugmasini bosadi. Boshqa o‘yinchi chaqirish uchun o‘yin ichida + ID ni tanlang. Taklif 60 soniya amal qiladi. ID brauzer seansiga tegishli. O‘yin ID si saytga kirish ruxsatini bermaydi.
- Seanslar vaqtinchalik. 20 soniya aloqasiz qolgan o‘yinchi chiqariladi. Mahalliy server qayta boshlansa xonalar yopiladi.

## O‘ynash

WASD bilan yuring, tasvirni sichqoncha yoki barmoq bilan surib qarang. Yakka rejimda chap va o‘ng strelka bilan ham aylanish mumkin. M yoki kompasni bosib manzil tanlang. Sotuvchi oldida savdolashing. E bilan kassada chek chiqaring, keyin tokchaga joylang. Q bilan yukni qo‘yib yuboring. R bilan aravani boshqaring yoki yuk orting. Yukni olish tugmasi aravadagi yukni tushiradi. Aravani bir kishi sekin, ikki kishi tez tortadi. F bilan raqsga tushing.

Bitta klaviaturada 1–4 orqali kamera almashadi. Har kim o‘z tugmalaridan foydalanadi.

| O‘yinchi | Yurish | Olish | Qo‘yish | Transport | Raqs |
|---|---|---|---|---|---|
| 1 yoki onlayn | WASD | E | Q | R | F |
| 2 | Strelkalar | / | . | , | O‘ng Shift |
| 3 | IJKL | O | U | P | Y |
| 4 | Num 8456 | Num 0 | Num 1 | Num 2 | Num 3 |

Sinov uchun npm test, server ishlab turganda esa boshqa terminalda node test.js --online buyrug‘ini bajaring.

## Ustalar ko‘chasi

Bo‘rondan keyin kinoteatrni ochishga yordam bering. To‘rtta buyurtma kerak. Menyudan Kinoteatr hikoyasini tanlang. Kerakli tovar sotilganda jamoa keyingi bo‘limga o‘tadi. 50 soniya ichida kassaga topshirilgan yuk uchun qo‘shimcha $25 beriladi. G imolarni ochadi, B o‘rta barmoq, V so‘kish, H savdogarga zarba. Politsiya o‘yin vaqti bo‘yicha 10 soniyadan keyin quvishni boshlaydi.

Ismni profil orqali kiriting. 3D ustaxonadagi 5×5 maydonda rang tanlab 6 qavatgacha blok joylang. Model va ismlar shu brauzerda saqlanadi. Boshqa o‘yinchilar ismni ko‘radi, model esa mahalliy bezak. Musiqa birinchi bosishdan keyin boshlanadi. RoundedBoxGeometry Three.js r160 qo‘shimchasidan moslashtirilgan.
