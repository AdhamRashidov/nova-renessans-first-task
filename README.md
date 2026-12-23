# Sadax Host: domain and hosting dashboard

Next.js (App Router), TypeScript, Tailwind CSS 4, shadcn/ui, Zod, React Hook Form, TanStack Query.

**Demo account:** `admin@sadaxhost.com` / `Admin123!`

## Getting started

```bash
npm install
cp .env.example .env.local   # then set AUTH_SECRET: openssl rand -hex 32
npm run dev
```

`npm run build`, `npm run lint` and `npm run typecheck` are also available.
On Vercel, add `AUTH_SECRET` under **Settings → Environment Variables**.

## Features

- **Dashboard:** date range, stat cards, revenue chart, orders by status, recent orders, top services. Everything is calculated from the data, so each change on the Orders page is visible here.
- **Orders:** create, read, update, delete (with undo), status tabs, search, date range, filters, sorting, pagination, bulk actions, CSV/JSON export, CSV import with per-row validation. The view state lives in the URL.
- **Login:** signed JWT in an `httpOnly` cookie, verified in `proxy.ts` and again in the server layout.
- **Profile menu:** light, dark and system theme; English, Uzbek and Russian.

## Structure

```
src/
  app/          routes, layouts, API route handlers
  assets/       custom SVG icons as components, images
  components/   common/ = shared blocks, ui/ = untouched shadcn components
  config/       env validation, fetch wrapper
  custom/       shadcn components changed by hand (safe from CLI updates)
  data/         JSON seed data
  features/     auth, dashboard, orders: schema, service, hooks, components
  hooks/ utils/ lib/ types/
  i18n/         locale config and messages
  layout/       sidebar, mobile header, profile menu
  routes/       paths and navigation
```

## Data

`src/data/*.json` is the seed (`node scripts/generate-mock-data.mjs` regenerates it). Orders are then stored in the
browser's `localStorage`, because a deployed serverless app cannot write to its own JSON files. Each visitor gets an
independent, persistent copy. Storage sits behind the `OrdersRepository` interface, so a real API only needs a new
implementation of `load` and `save`.
