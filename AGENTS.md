# AGENTS.md - Industrial Accounting System

## Quick Start

```bash
npm run dev          # Start dev server on http://localhost:3000
npm run build      # Production build
npm run lint      # ESLint check
```

## Database Setup

```bash
# Requires PostgreSQL. Set DATABASE_URL in .env
npm run db:generate  # Generate Prisma client
npm run db:push     # Push schema to DB
npm run db:seed     # Seed initial data
```

Environment variables required:
- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_SECRET` - NextAuth secret (min 32 chars)
- `NEXTAUTH_URL` - Usually `http://localhost:3000`

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript (strict mode)
- **Database:** PostgreSQL + Prisma ORM
- **Auth:** NextAuth.js with credentials provider
- **Styling:** Tailwind CSS
- **Charts:** Recharts

## Project Structure

```
src/
├── app/              # Next.js pages (App Router)
│   ├── api/         # API routes
│   ├── accounts/    # Chart of Accounts
│   ├── transactions/# Journal entries
│   ├── inventory/   # Inventory management
│   ├── customers/   # Customers
│   ├── vendors/     # Vendors
│   ├── projects/    # Projects (P1, P2, P3)
│   ├── reports/    # Financial reports
│   └── dashboard/  # KPIs dashboard
├── lib/
│   ├── db.ts       # Prisma client (singleton)
│   └── auth.ts     # NextAuth configuration
└── components/     # React components
```

## Key Conventions

- Auth-protected routes redirect to `/` (login page)
- All data queries filtered by `companyId` from session
- Decimal fields use `@db.Decimal(15, 2)` or similar precision
- Date handling via `date-fns`

## Routes

| Route | Access | Description |
|-------|--------|-------------|
| `/` | Public | Login |
| `/dashboard` | Auth | KPIs |
| `/accounts` | Auth | Chart of Accounts |
| `/transactions` | Auth | Journal Entries |
| `/inventory` | Auth | Inventory Items |
| `/customers` | Auth | Customers |
| `/vendors` | Auth | Vendors |
| `/projects` | Auth | Projects |
| `/reports/bs` | Auth | Balance Sheet |
| `/reports/is` | Auth | Income Statement |
| `/settings` | Auth | Settings |

## DB Model Notes

- **Multi-currency:** `JournalEntry` has `currency`, `exchangeRate`, `amountUsd` fields
- **Projects:** P1, P2, P3 job costing; linked to transactions and inventory
- **Inventory:** Categories: RAW_MATERIALS, WORK_IN_PROCESS, FINISHED_GOODS
- **Entry types:** SALES, PURCHASE, CASH_RECEIPT, CASH_DISBURSEMENT, JOURNAL

## Lint & Typecheck

```bash
npm run lint   # Runs next lint
```

No separate typecheck script - use `npx tsc --noEmit` if needed.

## References

- Spec: `docs/superpowers/specs/2025-01-30-industrial-accounting-system-design.md`
- Plan: `docs/superpowers/plans/2025-01-30-industrial-accounting-system.md`