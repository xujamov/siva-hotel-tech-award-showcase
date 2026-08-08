# Arxitektura va showcase chegaralari

## Maqsad

Ushbu hujjat SIVA Hotel PMS'ning asosiy engineering tamoyillarini texnik baholovchiga xavfsiz, yuqori darajada tushuntiradi. U production deployment blueprinti, to'liq API contracti yoki barcha ichki modullarning katalogi emas.

Showcase ikki mustaqil executable namunadan iborat:

1. `frontend-demo` — synthetic ma'lumotlar bilan ishlaydigan mehmonxona Tape Chart interfeysi;
2. `backend-sample` — Room Types use case'ini qatlamlar bo'ylab ko'rsatuvchi Scala/http4s API.

Ularni ajratish baholovchiga har bir stackni mustaqil build/test qilish imkonini beradi va production servislariga tasodifiy ulanish xavfini yo'qotadi.

## Repository ichidagi arxitektura

```mermaid
flowchart TB
    subgraph Browser["Frontend trust boundary"]
        View["Tape Chart va operational UI"]
        ClientState["Component / UI state"]
        ServerState["React Query cache"]
        Adapter["Synthetic mock adapter"]
        View --> ClientState
        View --> ServerState
        ServerState --> Adapter
    end

    subgraph ApiProcess["Backend sample process"]
        Http["http4s routes"]
        App["Application service / algebra"]
        RepoPort["Repository port"]
        RepoAdapter["In-memory repository"]
        Http --> App
        App --> RepoPort
        RepoPort --> RepoAdapter
    end

    Evaluator["Evaluator"] --> View
    Evaluator --> Http
```

Frontend va backend sample orasida runtime dependency yo'q. Frontend hech qanday production yoki third-party endpointga murojaat qilmaydi. Backend o'z process memorysidan tashqarida ma'lumot saqlamaydi va qayta ishga tushirilganda demo state tiklanadi.

## Production arxitekturasidan ko'rsatiladigan tamoyillar

Production SIVA PMS ports-and-adapters (hexagonal) tamoyillariga tayangan kengroq modulli monolit sifatida tashkil qilingan. Showcase quyidagi dependency directionni soddalashtirib namoyish qiladi:

```mermaid
flowchart LR
    Domain["Pure domain"] --> RepoContract["Repository contracts"]
    RepoContract --> Core["Business algebra / application"]
    Core --> API["HTTP API"]
    RepoContract --> DataAdapter["Data-access adapters"]

    I18n["Localization"] -.-> API
    Tenant["Tenant context"] -.-> Core
    Tenant -.-> DataAdapter
    Audit["Audit boundary"] -.-> Core
```

Diagram logical dependency va responsibilitylarni ko'rsatadi; u repositorydagi barcha production komponentlar mavjud degani emas.

### 1. Typed domain chegaralari

- Identifikatorlar, request/response modellari va xatolar aniq tiplarga ega.
- Noto'g'ri holatlar imkon qadar compile-time yoki kirish chegarasida rad etiladi.
- Domain qatlami HTTP, database yoki UI frameworkga bog'lanmaydi.

### 2. Qatlamlarning bir yo'nalishli bog'liqligi

- HTTP route transport vazifasini bajaradi.
- Application/service qatlami use case va policylarni muvofiqlashtiradi.
- Repository contract persistence tafsilotini yashiradi.
- Adapterlar contractni konkret storage uchun amalga oshiradi.

Bu ajratish business qoidalarini server yoki database ishga tushirmasdan testlashga yordam beradi.

### 3. Tenant-aware dizayn

Ko'p mehmonxonali tizimda hotel context oddiy UI filtri emas. Sample'da `HotelId` route, service va repository chegaralaridan izchil o'tadi, noma'lum context esa fail-closed rad etiladi. Production himoyalari bundan kengroq va ushbu public repositoryda ochilmagan.

### 4. Frontend state va lokalizatsiya

- Serverga o'xshash async state React Query orqali boshqariladi.
- Mahalliy UI interaction state komponent darajasida saqlanadi.
- Foydalanuvchi matnlari o'zbek, ingliz va rus locale resurslaridan olinadi.
- Tape Chart vaqt bosimi ostida ishlaydigan mehmonxona xodimi uchun operatsion holatlarni tez ko'rishga yo'naltirilgan.

## Tipik backend request oqimi

```mermaid
sequenceDiagram
    actor Reviewer
    participant Route as HTTP route
    participant Service as Application service
    participant Repo as Repository port
    participant Memory as In-memory adapter

    Reviewer->>Route: Typed request + demo hotel context
    Route->>Route: Decode and validate
    Route->>Service: Call use case with HotelId
    Service->>Service: Enforce allowed scope and invariants
    Service->>Repo: Tenant-scoped operation
    Repo->>Memory: Read/write synthetic state
    Memory-->>Repo: Typed result
    Repo-->>Service: Domain value
    Service-->>Route: Success or typed failure
    Route-->>Reviewer: JSON response
```

## Showcase va production o'rtasidagi farq

| Mavzu | Ushbu showcase | Production tizim |
| --- | --- | --- |
| Data | Synthetic va self-contained | Maxfiy operational data; bu yerga kiritilmagan |
| Persistence | In-memory backend adapter | Production persistence va migratsiyalar private |
| Identity | Fixed demo identity, auth emas | Server tomonidan boshqariladigan authentication/authorization private |
| Tenant scope | Bir necha qatlamda aniq `HotelId` tekshiruvi | Qo'shimcha defense-in-depth nazoratlari private |
| Integratsiyalar | Yo'q | Provider adapterlari va credentiallari private |
| Deployment | Lokal development | Infrastructure, domenlar va konfiguratsiya private |
| Observability | Lokal log/test natijalari | Production monitoring va runbooklar private |

## Texnik baholash uchun tavsiya etilgan yo'l

1. Root `README.md` bo'yicha ikkala modulni build qiling.
2. Frontendda responsive layout, til almashtirish va Tape Chart interactionlarini tekshiring.
3. Backend testlarida service/repository chegaralari va tenant isolation holatlarini ko'ring.
4. Source tree'da framework dependencylar qaysi qatlamda tugashini solishtiring.
5. [`security.md`](./security.md) orqali ochiq repository threat modelini baholang.

## Cheklov

Bu hujjat arxitektura intentini tushuntiradi, lekin production penetration test, compliance attestatsiyasi, availability va performance benchmarki haqida da'vo qilmaydi.
