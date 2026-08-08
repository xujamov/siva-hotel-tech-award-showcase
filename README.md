# SIVA Hotel PMS — President Tech Award Showcase

> **Baholash uchun ochiq, sanitizatsiya qilingan kod namunasi.** Ushbu repository SIVA Hotel PMS'ning to'liq production kodi emas va open-source distributiv hisoblanmaydi.

[![Frontend CI](https://github.com/xujamov/siva-hotel-tech-award-showcase/actions/workflows/frontend.yml/badge.svg)](https://github.com/xujamov/siva-hotel-tech-award-showcase/actions/workflows/frontend.yml)
[![Backend CI](https://github.com/xujamov/siva-hotel-tech-award-showcase/actions/workflows/backend.yml/badge.svg)](https://github.com/xujamov/siva-hotel-tech-award-showcase/actions/workflows/backend.yml)

SIVA Hotel PMS — mehmonxonaning kundalik operatsiyalarini boshqarishga mo'ljallangan ko'p tilli property management platformasi. Ushbu showcase President Tech Award texnik baholashi uchun tayyorlangan: u yechimning frontend tajribasi, typed backend arxitekturasi, testlash yondashuvi va xavfsizlik tamoyillarini kichik, ishga tushiriladigan misollar orqali ko'rsatadi.

![SIVA Hotel Tape Chart showcase](./docs/assets/tape-chart-showcase.jpg)

## Repository nimalarni ko'rsatadi?

| Qism | Mazmuni | Baholashda ko'rinadigan jihat |
| --- | --- | --- |
| [`frontend-demo`](./frontend-demo) | Synthetic ma'lumotli responsive Tape Chart va operational summary | React 19, TypeScript, React Query, i18n (UZ/EN/RU), komponent va holat dizayni |
| [`backend-sample`](./backend-sample) | Room Types uchun mustaqil API vertical slice | Scala 2.13, http4s, Cats Effect, qatlamli port/repository dizayni, tenant-scoped chegaralar |
| [`docs/architecture.md`](./docs/architecture.md) | Showcase va production arxitekturasi chegaralari | Modullilik, dependency direction, typed boundaries |
| [`docs/security.md`](./docs/security.md) | Ochiq repository uchun threat model | Defense in depth, ma'lumotlarni minimallashtirish, fail-closed yondashuv |

Bu ikki demo ataylab mustaqil ishlaydi. Frontend tashqi servisga ulanmaydi; backend esa in-memory repository va faqat demo uchun belgilangan identity bilan ishlaydi. Shu sabab repositoryni tekshirish uchun production infratuzilmasi, maxfiy kalit yoki haqiqiy mijoz ma'lumoti talab etilmaydi.

## Tez ishga tushirish

Talablar:

- Node.js 20.19+ yoki 22.12+ (LTS tavsiya etiladi) va npm;
- JDK 17+ va sbt;
- macOS, Linux yoki WSL kabi standart development muhiti.

### Frontend demo

```bash
cd frontend-demo
npm ci
npm run dev
```

Brauzerda terminal ko'rsatgan lokal manzilni oching. Demo standart holatda o'zbek tilida ishlaydi; ingliz va rus tillariga UI ichidan o'tish mumkin.

Frontend tekshiruvlari:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

### Backend sample

```bash
cd backend-sample
sbt run
```

Sample server faqat lokal loopback interfeysida `127.0.0.1:8080` manzilida ishga tushadi. Unda health check va Room Types bo'yicha kichik create/read ssenariysi mavjud. Demo identity autentifikatsiya implementatsiyasi emas; u tenant chegaralarini izchil uzatish va fail-closed tekshirishni ko'rsatish uchun qo'shilgan.

Boshqa terminaldan server holatini tekshiring:

```bash
curl --fail http://127.0.0.1:8080/health
```

Backend tekshiruvlari:

```bash
sbt compile
sbt test
sbt fmtCheck
```

### Public repository auditi

Push qilishdan oldin root katalogda sanitizatsiya auditini ishga tushiring:

```bash
./scripts/publication-audit.sh
```

Audit tracked sensitive fayl nomlari, private-key materiallari, keng tarqalgan credential patternlari va kutilmagan katta fayllarni tekshiradi. U manual review o'rnini bosmaydi, lekin publicatsiyadan oldingi avtomatik gate sifatida GitHub Actions'da ham ishlaydi.

## Arxitektura qisqacha

```mermaid
flowchart LR
    Reviewer["Texnik baholovchi"]

    subgraph FE["frontend-demo"]
        UI["React UI"] --> Query["React Query state"]
        Query --> Mock["Mustaqil synthetic mock adapter"]
    end

    subgraph BE["backend-sample"]
        Routes["http4s routes"] --> Service["Application service"]
        Service --> Port["Repository port"]
        Port --> Memory["In-memory adapter"]
    end

    Reviewer --> UI
    Reviewer --> Routes
```

Production SIVA arxitekturasi shu tamoyillarni kengroq ports-and-adapters (hexagonal) usulidagi modulli monolitda qo'llaydi: sof domain modellari, repository/data-access qatlami, business algebra/application qatlami va HTTP API qatlami. Frontendda server state React Query, global UI state Zustand, foydalanuvchi matnlari esa i18next orqali boshqariladi. Batafsil va xavfsiz darajadagi tavsif: [`docs/architecture.md`](./docs/architecture.md).

## Texnologiyalar

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Query, i18next, Vitest.
- **Backend:** Scala 2.13, http4s, Cats Effect, Circe, Doobie, sbt.
- **Production yo'nalishi:** PostgreSQL asosidagi tenant isolation, typed domain model va qatlamlararo aniq dependency direction.
- **Sifat nazorati:** lint, typecheck, unit/integration testlar, build va GitHub Actions.

## Ma'lumot va xavfsizlik chegaralari

Repositorydagi barcha mehmonxona, xona, bron va operatsion qiymatlar **sun'iy (synthetic)**. Ular real mehmon, xodim, mijoz yoki mehmonxonani anglatmaydi.

Ochiq repositoryga quyidagilar kiritilmagan:

- production endpointlari, domenlar, IP manzillar va deployment konfiguratsiyasi;
- `.env` fayllari, tokenlar, credentiallar, sertifikatlar va provider secretlari;
- real mehmon, xodim, hamkor yoki mijoz ma'lumotlari;
- payment va tashqi integration credentiallari yoki callback tafsilotlari;
- production database sxemasining to'liq nusxasi, migratsiyalar va operational loglar;
- to'liq proprietary business logic, private Git tarixi va ichki biznes materiallari.

Bu repository production security auditining o'rnini bosmaydi. Threat model va mas'uliyatli xabar berish tartibi: [`docs/security.md`](./docs/security.md) hamda [`SECURITY.md`](./SECURITY.md).

## Repository maqomi va litsenziya

Kodning GitHub'da ochiq ko'rinishi uni open source qilmaydi. Nusxa ko'chirish va ishlatish huquqlari [`LICENSE`](./LICENSE) bilan cheklangan; repository President Tech Award baholashi uchun taqdim etilgan. Production SIVA kod bazasi alohida, private source-control muhitida saqlanadi.

Taklif yoki tuzatish yuborishdan oldin [`CONTRIBUTING.md`](./CONTRIBUTING.md) bilan tanishing. Xavfsizlik muammosini public issue ichida batafsil yozmang.

---

## English overview

SIVA Hotel PMS is a multilingual property-management platform for day-to-day hotel operations. This public repository is a **curated, sanitized, runnable evaluation subset** prepared for the President Tech Award; it is not the complete production system and it is not an open-source release.

The repository contains a React/TypeScript Tape Chart powered exclusively by synthetic mock data, plus a standalone Scala/http4s Room Types vertical slice backed by an in-memory adapter. It demonstrates typed boundaries, layered design, localization, tenant-aware interfaces, automated tests, and secure-publication hygiene without exposing production infrastructure, credentials, customer data, integrations, or proprietary implementation details.

See [Architecture](./docs/architecture.md), [Security and threat model](./docs/security.md), and the [evaluation license](./LICENSE) for the exact scope.
