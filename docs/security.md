# Xavfsizlik yondashuvi va threat model

## Scope

Ushbu threat model aynan public showcase repository va uning lokal demo runtime'lariga tegishli. Production SIVA Hotel PMS uchun xavfsizlik nazoratlari kengroq; ularning operatsion konfiguratsiyasi va batafsil implementatsiyasi ataylab bu repositoryga kiritilmagan.

Showcase xavfsizligining asosiy maqsadlari:

- credential, production konfiguratsiya va shaxsiy ma'lumot tarqalishini oldini olish;
- demo kodini production-ready authentication yoki deployment sifatida noto'g'ri talqin qilishga yo'l qo'ymaslik;
- tenant contextning barcha backend chegaralarida aniq bo'lishini ko'rsatish;
- dependency va contribution o'zgarishlarini avtomatik tekshiruvdan o'tkazish;
- baholovchi uchun production servislariga ulanmasdan tekshiriladigan, self-contained misol berish.

## Aktivlar va trust boundarylar

| Aktiv yoki boundary | Ushbu repositorydagi holat |
| --- | --- |
| Demo source code | Public, evaluation litsenziyasi bilan himoyalangan |
| Demo ma'lumot | To'liq synthetic; real shaxs yoki mehmonxonaga bog'lanmagan |
| Frontend browser boundary | Mock adapterdan nariga chiqmaydi |
| Backend process boundary | Loopback'da ishlaydi; state in-memory |
| Production identity/data/infrastructure | Scope'dan tashqarida va repositoryda mavjud emas |
| Third-party integratsiyalar | Ulanmagan; credential va callbacklar mavjud emas |

## Tahdidlar va nazoratlar

| Tahdid | Ehtimoliy ta'sir | Showcase nazorati | Production tamoyili |
| --- | --- | --- | --- |
| Secret yoki konfiguratsiya tarqalishi | Tashqi tizimga ruxsatsiz kirish | Sanitizatsiya, kuchli `.gitignore`, CI'da tracked sensitive-file tekshiruvi | Secretlar source'dan tashqarida, minimal privilege va rotation |
| Real PII tasodifan commit qilinishi | Maxfiylik buzilishi | Faqat synthetic fixtures; contribution checklist | Data minimization, masking va audit qilinadigan access |
| Tenant contextni almashtirish | Boshqa mehmonxona ma'lumotiga murojaat | Route va service'da fail-closed check; repository metodlari `HotelId` talab qiladi | Har bir qatlamda server-side authorization va defense in depth |
| Noto'g'ri input / injection | State buzilishi yoki kod ijrosi | Typed decoding, validation va in-memory adapter | Typed boundaries, parametrli data access va qat'iy validation |
| Demo identity'ni haqiqiy auth deb qabul qilish | Xavfsiz bo'lmagan deployment | README va source'da aniq disclaimer; loopback binding | Production authn/authz alohida va server tomonida majburiy |
| Zararli yoki buzilgan dependency | Build/runtime compromise | Lockfile, minimal dependencylar, Dependabot va CI | Review, yangilash siyosati va artifact nazorati |
| Log orqali data chiqishi | PII/secret oshkor bo'lishi | Demo'da secret va PII yo'q; minimal loglar | Sensitive qiymatlarni log qilmaslik va structured redaction |
| Public forkni productionga deploy qilish | Noto'g'ri yoki himoyasiz tizim | Evaluation-only license, production config/integration yo'q | Alohida release va deployment controls |

## Xavfsizlik invariantlari

Showcase'da quyidagi invariantlar saqlanishi kerak:

1. Barcha fixture va screenshotlar synthetic bo'lishi kerak.
2. Hech bir `.env`, private key, credential, database dump yoki production log track qilinmasligi kerak.
3. Frontend runtime tashqi endpointga murojaat qilmasligi kerak.
4. Backend default holatda faqat loopback interfeysiga bind bo'lishi kerak.
5. Tenant-scoped backend operatsiyasi aniq `HotelId` qabul qilishi kerak.
6. Demo identity faqat namuna bo'lib, authentication sifatida hujjatlashtirilmasligi kerak.
7. Validation, lint, test va build checklari o'chirilmasligi yoki zaiflashtirilmasligi kerak.

## Nimalar xavfsizlik isboti hisoblanmaydi?

- In-memory sample production database isolationini to'liq isbotlamaydi.
- Fixed demo identity authentication yoki session security implementatsiyasi emas.
- Unit/integration testlar mustaqil security audit yoki penetration test o'rnini bosmaydi.
- Public arxitektura diagrammasi production network topologiyasi emas.
- GitHub Actions muvaffaqiyati supply-chain riskini butunlay bartaraf qilmaydi.

## Repositoryni public qilishdan oldingi checklist

- [ ] `git status` va `git ls-files` faqat showcase fayllarini ko'rsatadi.
- [ ] Git tarixida `.env`, key, token, log, dump yoki real PII yo'q.
- [ ] Fixture nomlari, identifikatorlari va summalar synthetic ekanligi tasdiqlangan.
- [ ] Source ichida production domain, endpoint, IP va bucket nomlari yo'q.
- [ ] Frontend va backend CI noldan muvaffaqiyatli ishlaydi.
- [ ] Dependency lockfile va build metadata review qilingan.
- [ ] GitHub secret scanning/private vulnerability reporting imkonlari yoqilgan.
- [ ] README va LICENSE public repository scope'ini aniq bildiradi.

Xavfsizlik muammosini xabar qilish uchun root [`SECURITY.md`](../SECURITY.md) ko'rsatmasiga amal qiling.
