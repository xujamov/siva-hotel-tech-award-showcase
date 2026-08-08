# SIVA Hotel — Operations Showcase

Standalone, public-safe frontend showcase of a hotel operations Tape Chart.
It demonstrates a compact room calendar, booking status visibility, daily
operational indicators, responsive controls, and Uzbek/English/Russian UI.

## Safety boundary

- Every hotel, room, guest, reservation and amount is synthetic.
- The demo has no production API URL, credentials, analytics, payment flow or
  customer data.
- The mock API runs locally and is intentionally read-only.
- This folder was authored as a showcase; it is not a copy of the production
  frontend repository.

## Stack

- React 19 and TypeScript
- Vite and Tailwind CSS
- TanStack React Query for mock server state
- i18next for `uz` (default), `en` and `ru`
- Vitest for date, booking-layout and translation parity tests

## Run locally

Requires Node.js 20.19+ or 22.12+ (LTS recommended) and npm.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. Use the language controls, 7/14-day view,
date navigation, refresh action and reservation detail dialog to explore the
demo.

## Verify

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```
