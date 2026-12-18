# sedap-admin

Restoran xodimlari uchun boshqaruv paneli. [Umumiy arxitektura](https://github.com/3146sedap) · [API](https://github.com/3146sedap/sedap-backend#api)

> Bu loyiha rejasi. Kod hali yo'q, uni guruh o'zi yozadi.

**Stek:** React, Vite, React Router, Tailwind CSS, Recharts, Lucide. **Port:** 5173.
**Dizayn:** [Sedap maketi](https://themeforest.net/item/sedap-modern-restaurant-admin-dashboard-xd-template/31129012), 12 ta sahifa, yorug' va qorong'i ko'rinish.

## Boshlash

```bash
git clone https://github.com/3146sedap/sedap-admin.git
cd sedap-admin
git checkout -b ism/vazifa
npm create vite@latest . -- --template react --overwrite --no-interactive
git checkout README.md .gitignore
npm install react-router-dom lucide-react recharts
npm install tailwindcss @tailwindcss/vite
```

`--overwrite` README'ni ham almashtiradi, `git checkout` bizning arxitekturani qaytaradi. Bu buyruqlarni faqat karkasni yaratadigan kishi **bir marta** ishlatadi. Qolganlar karkas `main` ga tushgandan keyin `git clone`, `npm install` va `npm run dev` qiladi. Backend tayyor bo'lguncha sahifani vaqtinchalik JSON bilan qilish mumkin.

## Papkalar

```
src/
  main.jsx, App.jsx    ishga tushirish va sahifa manzillari
  config/              yon menyu: manzil, nom, ikonka, ruxsat
  context/             AuthContext: user, login, logout, can()
  hooks/               useApi: yuklash, xato, qayta urinish
  lib/                 api.js, pul va sana formati, holat nomlari
  components/
    layout/            Sidebar, Header, AppLayout
    ui/                Button, Card, Field, Table, Pagination, StatusBadge
    Guard.jsx          ruxsat bo'lmasa sahifani yopadi
  pages/               har bir sahifa alohida fayl
```

## Sahifalar

| Manzil | Sahifa | Ruxsat | Maketda nimalar bor |
|---|---|---|---|
| `/login` | Kirish | | maketda yo'q, o'zimiz qilamiz |
| `/dashboard` | Dashboard | `analytics.read` | 4 ta karta, 3 ta aylana diagramma, haftalik buyurtmalar, yillik tushum, mijozlar grafigi, sharhlar karuseli |
| `/orders` | Order List | `orders.read` | jadval, holat va sana filtri, qabul va rad tugmalari, sahifalash |
| `/orders/:id` | Order Detail | `orders.read` | mijoz, izoh, taomlar, holat tarixi, xarita, kuryer |
| `/customers` | Customer | `customers.read` | jadval, saralash, ko'rish, tahrirlash. Maketdagi "Delete" o'rniga bloklash: buyurtmalar tarixi saqlanishi kerak |
| `/customers/:id` | Customer Detail | `customers.read` | profil, ko'p buyurtma qilgan va yoqtirgan taomlari. Maketdagi balans kartasi o'rniga jami xarajat |
| `/analytics` | Analytics | `analytics.read` | buyurtma va tushum grafiklari, ko'p sotilgan, trenddagi va sevimli taomlar |
| `/reviews` | Reviews | `reviews.reply` | 3 ta tanlangan sharh, barcha sharhlar, saralash |
| `/foods` | Foods | `foods.write` | dumaloq rasmli kartochkalar, qidiruv, nusxalash, taqqoslash diagrammasi |
| `/foods/new`, `/foods/:id/edit` | Taom formasi | `foods.write` | bitta forma ikkala holat uchun |
| `/foods/:id` | Food Detail | `foods.write` | tarkibi, ozuqa qiymati, tushum grafigi, sharhlar |
| `/calendar` | Calendar | `calendar.read` | oy ko'rinishi, bir necha kunlik tadbirlar |
| `/chat` | Chat | `chat.reply` | suhbatlar ro'yxati va xabarlar |
| `/wallet` | Wallet | `wallet.read` | balans, kirim va chiqim, to'lovlar tarixi |
| `/staff` | Xodimlar | `staff.read` | maketda yo'q: xodim qo'shish, rol berish, bloklash |
| `/roles` | Rollar | `roles.manage` | maketda yo'q: yangi rol va uning ruxsatlari |

Maket yon menyusida "Order Detail", "Food Detail" va "Customer Detail" bor. Bizda ular menyuda bo'lmaydi: bunday sahifa ro'yxatdagi qator bosilganda ochiladi.

## Rollar panelda qanday ishlaydi

- Yon menyuda faqat xodimga ochiq bo'limlar ko'rinadi.
- Kirgandan keyin xodim o'ziga ochiq birinchi bo'limga tushadi. Masalan, oshpaz buyurtmalarga.
- Buyurtma tugmalari backend bergan `nextStatuses` ro'yxatidan chiqadi: oshpaz "Tayyorlashni boshlash"ni, kuryer "Yetkazildi"ni ko'radi.
- Tugmani yashirish himoya emas. Haqiqiy tekshiruv doim backendda.

## Ranglar va shrift

Shrift: Barlow. Asosiy `#00B074`, fon `#F3F2F7`, matn `#464255`, ko'k `#2D9CDB`, qizil `#FF5B5B`, sariq `#F7C604`.

## Har bir sahifa uchun shart

1. To'rtta holat: yuklanmoqda, xato va qayta urinish, bo'sh, ma'lumot bor.
2. Backend bilan faqat `lib/api.js` orqali ishlash.
3. Tugma va karta `components/ui` dan olinadi.
4. Telefonda (375px) ham ochiladi.
