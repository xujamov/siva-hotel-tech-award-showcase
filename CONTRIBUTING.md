# Contributing

Ushbu repository President Tech Award uchun sanitizatsiya qilingan evaluation showcase. U production SIVA Hotel PMS kod bazasiga contribution kanali emas.

## O'zgarish taklif qilish

1. Avval mavjud issue'larni tekshiring; zarur bo'lsa, o'zgarish scope'ini muhokama qiluvchi issue oching.
2. Kichik va bitta maqsadli branch yarating.
3. Mavjud arxitektura, type safety va locale tuzilmasini saqlang.
4. Tegishli testlarni qo'shing yoki yangilang.
5. Quyidagi lokal tekshiruvlarni bajaring.
6. PR tavsifida nima o'zgargani, nima uchun va qaysi buyruqlar ishlaganini aniq yozing.

Frontend:

```bash
cd frontend-demo
npm ci
npm run lint
npm run typecheck
npm run test
npm run build
```

Backend:

```bash
cd backend-sample
sbt compile
sbt test
sbt fmtCheck
```

Root katalogda publicatsiya auditini ham bajaring:

```bash
./scripts/publication-audit.sh
```

## Majburiy privacy va security qoidalari

- Faqat synthetic data, nom, rasm va identifier ishlating.
- `.env`, credential, token, certificate, private key, log, database dump yoki production konfiguratsiya yubormang.
- Production domeni, endpointi, IP manzili yoki internal network tafsilotini qo'shmang.
- Haqiqiy mehmon, xodim, mijoz, hamkor yoki moliyaviy ma'lumotni issue, test, screenshot va PR'ga joylamang.
- Payment va third-party integration sirlarini yoki ishlaydigan callback ma'lumotlarini qo'shmang.
- Validation, tenant check, lint yoki testni chetlab o'tmang.

Sensitive materialni xato commit qilgan bo'lsangiz, uni shunchaki keyingi commitda o'chirish yetarli emas: push qilishni to'xtating va maintainer bilan private channel orqali tarixni xavfsiz tozalash hamda zarur credential rotationni muvofiqlashtiring.

## Kod va matn sifati

- TypeScript'da `any` ishlatmang; aniq type yoki `unknown` bilan narrowing qiling.
- React komponentlarini named function sifatida yozing va UI matnlarini UZ/EN/RU locale fayllarida bir xil key bilan saqlang.
- Scala 2.13 sintaksisini saqlang; domain/service/repository/HTTP mas'uliyatlarini aralashtirmang.
- Tenant-scoped operatsiyalarda `HotelId`ni aniq uzating va noma'lum scope'ni rad eting.
- Commit uchun `type(scope): short summary` formatidan foydalaning.

## Pull request checklist

- [ ] O'zgarish award showcase scope'ida.
- [ ] Faqat synthetic data ishlatilgan.
- [ ] Secret va production detail qo'shilmagan.
- [ ] Locale keylari UZ/EN/RU bo'yicha mos.
- [ ] Tegishli lint, typecheck, test va build bajarilgan.
- [ ] `./scripts/publication-audit.sh` muvaffaqiyatli bajarilgan.
- [ ] Visible UI o'zgarishi uchun synthetic screenshot qo'shilgan.
- [ ] Xavfsizlik va repository scope hujjatlari bilan zidlik yo'q.

Contribution qabul qilinsa, u repositorydagi [`LICENSE`](./LICENSE) shartlari ostida bo'ladi. Xavfsizlik zaifligini oddiy issue orqali yubormang; [`SECURITY.md`](./SECURITY.md) ko'rsatmasidan foydalaning.
