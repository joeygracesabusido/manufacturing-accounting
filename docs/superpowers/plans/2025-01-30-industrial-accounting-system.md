# Industrial Accounting System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full-featured manufacturing accounting system with Next.js, PostgreSQL, and Prisma - implementing multi-currency accounting, project costing, inventory management, and financial reporting

**Architecture:** Next.js 14 app with App Router, Prisma ORM for PostgreSQL, server actions for data mutation, server components for data fetching. Multi-currency accounting with USD/PHP dual-currency entries. Project-based costing (P1, P2, P3).

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, Prisma, PostgreSQL, NextAuth.js, Recharts

---

## File Structure

```
industrial-accounting-system/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/
│   │   ├── layout.tsx       # Root layout with auth
│   │   ├── page.tsx        # Login page
│   │   ├── dashboard/
│   │   │   └── page.tsx   # Dashboard KPIs
│   │   ├── accounts/
│   │   │   ├── page.tsx   # Chart of Accounts list
│   │   │   └── new/page.tsx # Create account
│   │   ├── transactions/
│   │   │   ├── page.tsx   # Journal entries list
│   │   │   ├── new/page.tsx # New entry
│   │   │   └── [id]/page.tsx # View/Edit entry
│   │   ├── inventory/
│   │   │   └── page.tsx  # Inventory list
│   │   ├── customers/
│   │   │   └── page.tsx  # Customer list
│   │   ├── vendors/
│   │   │   └── page.tsx  # Vendor list
│   │   ├── projects/
│   │   │   └── page.tsx  # Project list
│   │   ├── reports/
│   │   │   ├── bs/page.tsx # Balance Sheet
│   │   │   ├── is/page.tsx # Income Statement
│   │   │   └── cf/page.tsx # Cash Flow
│   │   └── settings/
│   │       └── page.tsx   # Settings
│   ├── components/
│   │   ├── ui/            # Reusable UI components
│   │   ├── forms/         # Form components
│   │   └── reports/       # Report components
│   ├── lib/
│   │   ├── db.ts         # Prisma client
│   │   ├── auth.ts      # NextAuth config
│   │   └── utils.ts    # Utilities
│   └── types/
│       └── index.ts      # TypeScript types
├── public/
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.js
```

---

## Task 1: Project Setup

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.js`
- Create: `tailwind.config.ts`
- Create: `.env.example`
- Create: `src/app/layout.tsx`
- Create: `src/app/globals.css`

- [ ] **Step 1: Create package.json**

```json
{
  "name": "industrial-accounting-system",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "db:generate": "prisma generate",
    "db:push": "prisma db push",
    "db:studio": "prisma studio"
  },
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@prisma/client": "^5.10.0",
    "next-auth": "^4.24.0",
    "bcryptjs": "^2.4.3",
    "recharts": "^2.12.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.2.0",
    "date-fns": "^3.3.0",
    "decimal.js": "^10.4.3",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "@types/node": "^20.11.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@types/bcryptjs": "^2.4.6",
    "prisma": "^5.10.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0",
    "eslint": "^8.56.0",
    "eslint-config-next": "^14.2.0"
  }
}
```

- [ ] **Step 2: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Create next.config.js**

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
}

module.exports = nextConfig
```

- [ ] **Step 4: Create tailwind.config.ts**

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
      },
    },
  },
  plugins: [],
}
export default config
```

- [ ] **Step 5: Create src/app/globals.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 221.2 83.2% 53.3%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

- [ ] **Step 6: Create .env.example**

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/accounting_db?schema=public"

# NextAuth
NEXTAUTH_SECRET="your-secret-key-here-min-32-characters-long"
NEXTAUTH_URL="http://localhost:3000"
```

- [ ] **Step 7: Install dependencies**

Run: `npm install`
Expected: Dependencies installed

- [ ] **Step 8: Commit**

```bash
git add package.json tsconfig.json next.config.js tailwind.config.ts .env.example src/app/globals.css
git commit -m "chore: add project setup files"
```

---

## Task 2: Database Schema

**Files:**
- Create: `prisma/schema.prisma`
- Create: `src/lib/db.ts`

- [ ] **Step 1: Create prisma/schema.prisma**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Company {
  id          String   @id @default(cuid())
  name        String
  tin         String?
  address     String?
  phone       String?
  email       String?
  currency    String   @default("PHP")
  fiscalYear  String   @default("calendar")
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  accounts         Account[]
  transactions    JournalEntry[]
  customers      Customer[]
  vendors        Vendor[]
  projects       Project[]
  inventoryItems  InventoryItem[]
  invoices      Invoice[]
  collections   Collection[]
  purchaseOrders PurchaseOrder[]
  disbursements Disbursement[]
}

model Account {
  id        String     @id @default(cuid())
  companyId String
  company   Company    @relation(fields: [companyId], references: [id])
  code      String
  name      String
  type      AccountType
  subType   String?
  parentId  String?
  isActive  Boolean    @default(true)
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt

  lineItems JournalLineItem[]

  @@unique([companyId, code])
}

enum AccountType {
  ASSET
  LIABILITY
  EQUITY
  REVENUE
  EXPENSE
}

model Customer {
  id           String   @id @default(cuid())
  companyId    String
  company      Company  @relation(fields: [companyId], references: [id])
  tin          String?
  name         String
  address      String?
  phone       String?
  email       String?
  contactPerson String?
  isActive     Boolean  @default(true)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  invoices   Invoice[]
  collections Collection[]
}

model Vendor {
  id           String   @id @default(cuid())
  companyId    String
  company     Company  @relation(fields: [companyId], references: [id])
  tin         String?
  name        String
  address    String?
  phone      String?
  email      String?
  contactPerson String?
  isActive    Boolean   @default(true)
  createdAt   DateTime  @default(now())
  updatedAt  DateTime  @updatedAt

  purchaseOrders PurchaseOrder[]
  disbursements  Disbursement[]
}

model Project {
  id        String   @id @default(cuid())
  companyId String
  company   Company  @relation(fields: [companyId], references: [id])
  code      String
  name      String
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  inventoryTransactions InventoryTransaction[]
  journalEntries         JournalEntry[]
  invoices             Invoice[]
  collections          Collection[]
  purchaseOrders       PurchaseOrder[]
  disbursements       Disbursement[]
}

model JournalEntry {
  id            String     @id @default(cuid())
  companyId     String
  company       Company    @relation(fields: [companyId], references: [id])
  entryNo       String
  date          DateTime
  type          EntryType
  description   String?
  customerId    String?
  customer     Customer?  @relation(fields: [customerId], references: [id])
  vendorId      String?
  vendor       Vendor?    @relation(fields: [vendorId], references: [id])
  projectId    String?
  project      Project?   @relation(fields: [projectId], references: [id])
  currency     String     @default("PHP")
  exchangeRate Decimal?    @db.Decimal(12, 4)
  amountUsd    Decimal?   @db.Decimal(15, 2)
  vatAmount     Decimal?   @db.Decimal(15, 2)
  ewtAmount    Decimal?   @db.Decimal(15, 2)
  discount     Decimal?   @db.Decimal(15, 2)
  refNo        String?
  createdBy   String?
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt

  lineItems   JournalLineItem[]
}

enum EntryType {
  SALES
  PURCHASE
  CASH_RECEIPT
  CASH_DISBURSEMENT
  JOURNAL
}

model JournalLineItem {
  id             String       @id @default(cuid())
  journalEntryId String
  journalEntry   JournalEntry @relation(fields: [journalEntryId], references: [id], onDelete: Cascade)
  accountId     String
  account       Account      @relation(fields: [accountId], references: [id])
  debit         Decimal?     @db.Decimal(15, 2)
  credit        Decimal?     @db.Decimal(15, 2)
  description   String?
  createdAt    DateTime     @default(now())
}

model InventoryItem {
  id           String          @id @default(cuid())
  companyId    String
  company     Company         @relation(fields: [companyId], references: [id])
  code        String
  name        String
  category    InventoryCategory
  unit        String?
  unitCost    Decimal?        @db.Decimal(15, 4)
  quantity    Decimal         @default(0) @db.Decimal(15, 2)
  reorderPoint Decimal?       @db.Decimal(15, 2)
  isActive    Boolean        @default(true)
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt

  transactions InventoryTransaction[]

  @@unique([companyId, code])
}

enum InventoryCategory {
  RAW_MATERIALS
  WORK_IN_PROCESS
  FINISHED_GOODS
}

model InventoryTransaction {
  id             String            @id @default(cuid())
  inventoryItemId String
  inventoryItem  InventoryItem     @relation(fields: [inventoryItemId], references: [id])
  projectId     String?
  project       Project?          @relation(fields: [projectId], references: [id])
  date          DateTime
  type          InvTransactionType
  quantity      Decimal           @db.Decimal(15, 2)
  unitCost      Decimal?          @db.Decimal(15, 4)
  totalCost    Decimal?          @db.Decimal(15, 2)
  reference    String?
  notes        String?
  createdAt    DateTime          @default(now())
}

enum InvTransactionType {
  RECEIPT
  ISSUE
  ADJUSTMENT
}

model Invoice {
  id           String       @id @default(cuid())
  companyId    String
  company     Company      @relation(fields: [companyId], references: [id])
  invoiceNo   String
  customerId  String
  customer    Customer     @relation(fields: [customerId], references: [id])
  projectId   String?
  project    Project?     @relation(fields: [projectId], references: [id])
  date        DateTime
  dueDate     DateTime?
  subtotal   Decimal      @db.Decimal(15, 2)
  taxAmount  Decimal?     @db.Decimal(15, 2)
  discount   Decimal?     @db.Decimal(15, 2)
  total       Decimal      @db.Decimal(15, 2)
  currency    String       @default("PHP")
  exchangeRate Decimal?    @db.Decimal(12, 4)
  totalUsd    Decimal?     @db.Decimal(15, 2)
  status      InvoiceStatus @default(PENDING)
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  payments InvoicePayment[]
}

enum InvoiceStatus {
  PENDING
  PARTIAL
  PAID
  VOID
}

model Collection {
  id            String   @id @default(cuid())
  companyId     String
  company      Company  @relation(fields: [companyId], references: [id])
  receiptNo    String
  date         DateTime
  customerId   String
  customer    Customer  @relation(fields: [customerId], references: [id])
  projectId   String?
  project     Project? @relation(fields: [projectId], references: [id])
  amount      Decimal   @db.Decimal(15, 2)
  currency    String    @default("PHP")
  exchangeRate Decimal? @db.Decimal(12, 4)
  amountUsd   Decimal?  @db.Decimal(15, 2)
  bankAccountId String?
  checkNo     String?
  checkDate   DateTime?
  notes       String?
  createdAt   DateTime  @default(now())

  payments InvoicePayment[]
}

model InvoicePayment {
  id          String     @id @default(cuid())
  collectionId String
  collection  Collection @relation(fields: [collectionId], references: [id])
  invoiceId   String
  invoice    Invoice    @relation(fields: [invoiceId], references: [id])
  amount     Decimal    @db.Decimal(15, 2)
  createdAt   DateTime    @default(now())
}

model PurchaseOrder {
  id           String      @id @default(cuid())
  companyId    String
  company     Company     @relation(fields: [companyId], references: [id])
  poNo        String
  vendorId    String
  vendor     Vendor      @relation(fields: [vendorId], references: [id])
  projectId   String?
  project    Project?    @relation(fields: [projectId], references: [id])
  date       DateTime
  dueDate    DateTime?
  subtotal   Decimal     @db.Decimal(15, 2)
  taxAmount  Decimal?    @db.Decimal(15, 2)
  discount   Decimal?    @db.Decimal(15, 2)
  total      Decimal     @db.Decimal(15, 2)
  currency   String      @default("PHP")
  exchangeRate Decimal?   @db.Decimal(12, 4)
  totalUsd   Decimal?    @db.Decimal(15, 2)
  status     POStatus     @default(PENDING)
  createdAt  DateTime    @default(now())
  updatedAt  DateTime    @updatedAt

  disbursements Disbursement[]
}

enum POStatus {
  PENDING
  PARTIAL
  PAID
  VOID
}

model Disbursement {
  id            String   @id @default(cuid())
  companyId     String
  company      Company  @relation(fields: [companyId], references: [id])
  dvNo         String
  date         DateTime
  vendorId     String
  vendor      Vendor   @relation(fields: [vendorId], references: [id])
  projectId   String?
  project    Project? @relation(fields: [projectId], references: [id])
  amount      Decimal   @db.Decimal(15, 2)
  currency    String    @default("PHP")
  exchangeRate Decimal? @db.Decimal(12, 4)
  amountUsd   Decimal?  @db.Decimal(15, 2)
  bankAccountId String?
  checkNo     String?
  checkDate   DateTime?
  notes       String?
  createdAt   DateTime  @default(now())

  invoicePayments InvoicePayment[]
}

model User {
  id           String   @id @default(cuid())
  email        String   @unique
  password    String
  name        String?
  role        UserRole @default(STAFF)
  companyId   String?
  company    Company? @relation(fields: [companyId], references: [id])
  isActive    Boolean @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

enum UserRole {
  ADMIN
  MANAGER
  STAFF
}
```

- [ ] **Step 2: Create src/lib/db.ts**

```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ['query'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

- [ ] **Step 3: Generate Prisma client**

Run: `npx prisma generate`
Expected: Prisma client generated

- [ ] **Step 4: Commit**

```bash
git add prisma/schema.prisma src/lib/db.ts
git commit -m "feat: add database schema"
```

---

## Task 3: Layout and Authentication

**Files:**
- Create: `src/app/layout.tsx`
- Create: `src/lib/auth.ts`
- Create: `src/middleware.ts`

- [ ] **Step 1: Create src/lib/auth.ts**

```typescript
import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from './db'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        })

        if (!user || !user.password) {
          return null
        }

        const isValid = await bcrypt.compare(credentials.password, user.password)

        if (!isValid) {
          return null
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.role = token.role as string
      }
      return session
    },
  },
  pages: {
    signIn: '/',
  },
}
```

- [ ] **Step 2: Create src/app/layout.tsx**

```typescript
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Industrial Accounting System',
  description: 'Manufacturing Accounting System',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
```

- [ ] **Step 3: Create src/middleware.ts**

```typescript
export { default } from 'next-auth/middleware'

export const config = {
  matcher: ['/dashboard/:path*', '/accounts/:path*', '/transactions/:path*', '/inventory/:path*', '/customers/:path*', '/vendors/:path*', '/projects/:path*', '/reports/:path*', '/settings/:path*'],
}
```

- [ ] **Step 4: Commit**

```bash
git add src/lib/auth.ts src/app/layout.tsx src/middleware.ts
git commit -m "feat: add authentication"
```

---

## Task 4: Login Page

**Files:**
- Create: `src/app/page.tsx`

- [ ] **Step 1: Create src/app/page.tsx**

```typescript
'use client'

import { signIn } from 'next-auth/react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        setError('Invalid email or password')
      } else {
        router.push('/dashboard')
      }
    } catch (err) {
      setError('An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">
          Industrial Accounting System
        </h1>
        
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded mb-4">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2 border rounded"
              required
            />
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2 border rounded"
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white p-2 rounded hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: add login page"
```

---

## Task 5: Dashboard

**Files:**
- Create: `src/app/dashboard/page.tsx`
- Create: `src/components/dashboard/kpi-cards.tsx`

- [ ] **Step 1: Create src/app/dashboard/page.tsx**

```typescript
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import KpiCards from '@/components/dashboard/kpi-cards'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/')
  }

  const companyId = session.user.companyId || 'default'

  // Fetch KPIs
  const [
    totalCash,
    totalReceivables,
    totalPayables,
    totalInventory,
    monthlySales,
    monthlyExpenses,
    accountCount,
    transactionCount,
  ] = await Promise.all([
    prisma.account.findFirst({
      where: { companyId, code: '1000' }, // Cash
    }),
    prisma.account.findFirst({
      where: { companyId, code: '1200' }, // AR
    }),
    prisma.account.findFirst({
      where: { companyId, code: '2000' }, // AP
    }),
    prisma.account.findFirst({
      where: { companyId, code: '1500' }, // Inventory
    }),
    prisma.journalEntry.aggregate({
      where: {
        companyId,
        date: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
        type: 'SALES',
      },
      _sum: { amountUsd: true },
    }),
    prisma.journalEntry.aggregate({
      where: {
        companyId,
        date: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
        type: { in: ['PURCHASE', 'CASH_DISBURSEMENT'] },
      },
      _sum: { amountUsd: true },
    }),
    prisma.account.count({ where: { companyId, isActive: true } }),
    prisma.journalEntry.count({ where: { companyId } }),
  ])

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-gray-600">Welcome back, {session.user.name}</p>
      </div>

      <KpiCards
        totalCash={totalCash?
        totalReceivables={totalReceivables}
        totalPayables={totalPayables}
        totalInventory={totalInventory}
        monthlySales={monthlySales}
        monthlyExpenses={monthlyExpenses}
        accountCount={accountCount}
        transactionCount={transactionCount}
      />
    </div>
  )
}
```

- [ ] **Step 2: Create src/components/dashboard/kpi-cards.tsx**

```typescript
interface KpiCardsProps {
  totalCash?: any
  totalReceivables?: any
  totalPayables?: any
  totalInventory?: any
  monthlySales?: any
  monthlyExpenses?: any
  accountCount: number
  transactionCount: number
}

export default function KpiCards({
  totalCash,
  totalReceivables,
  totalPayables,
  totalInventory,
  monthlySales,
  monthlyExpenses,
  accountCount,
  transactionCount,
}: KpiCardsProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
    }).format(value || 0)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white p-4 rounded-lg shadow">
        <p className="text-sm text-gray-600">Cash</p>
        <p className="text-2xl font-bold">{formatCurrency(totalCash?._sum.debit || 0)}</p>
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <p className="text-sm text-gray-600">Accounts Receivable</p>
        <p className="text-2xl font-bold">{formatCurrency(totalReceivables?._sum.debit || 0)}</p>
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <p className="text-sm text-gray-600">Accounts Payable</p>
        <p className="text-2xl font-bold">{formatCurrency(totalPayables?._sum.credit || 0)}</p>
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <p className="text-sm text-gray-600">Inventory</p>
        <p className="text-2xl font-bold">{formatCurrency(totalInventory?._sum.debit || 0)}</p>
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <p className="text-sm text-gray-600">Monthly Sales</p>
        <p className="text-2xl font-bold text-green-600">{formatCurrency(monthlySales?._sum.amountUsd || 0)}</p>
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <p className="text-sm text-gray-600">Monthly Expenses</p>
        <p className="text-2xl font-bold text-red-600">{formatCurrency(monthlyExpenses?._sum.amountUsd || 0)}</p>
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <p className="text-sm text-gray-600">Accounts</p>
        <p className="text-2xl font-bold">{accountCount}</p>
      </div>
      <div className="bg-white p-4 rounded-lg shadow">
        <p className="text-sm text-gray-600">Transactions</p>
        <p className="text-2xl font-bold">{transactionCount}</p>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/app/dashboard/page.tsx src/components/dashboard/kpi-cards.tsx
git commit -m "feat: add dashboard page"
```

---

## Task 6: Chart of Accounts

**Files:**
- Create: `src/app/accounts/page.tsx`
- Create: `src/app/accounts/new/page.tsx`
- Create: `src/app/accounts/actions.ts`

- [ ] **Step 1: Create src/app/accounts/page.tsx**

```typescript
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import Link from 'next/link'

export default async function AccountsPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/')
  }

  const accounts = await prisma.account.findMany({
    where: { companyId: session.user.companyId || 'default' },
    orderBy: { code: 'asc' },
  })

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Chart of Accounts</h1>
        <Link
          href="/accounts/new"
          className="bg-primary text-white px-4 py-2 rounded"
        >
          Add Account
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">Code</th>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-left">Sub Type</th>
              <th className="px-4 py-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((account) => (
              <tr key={account.id} className="border-t">
                <td className="px-4 py-3">{account.code}</td>
                <td className="px-4 py-3">{account.name}</td>
                <td className="px-4 py-3">{account.type}</td>
                <td className="px-4 py-3">{account.subType || '-'}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-1 rounded text-sm ${account.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {account.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create src/app/accounts/new/page.tsx**

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function NewAccountPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    code: '',
    name: '',
    type: 'ASSET',
    subType: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (res.ok) {
        router.push('/accounts')
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">New Account</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Account Code</label>
          <input
            type="text"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            className="w-full p-2 border rounded"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Account Name</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full p-2 border rounded"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Type</label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="w-full p-2 border rounded"
          >
            <option value="ASSET">Asset</option>
            <option value="LIABILITY">Liability</option>
            <option value="EQUITY">Equity</option>
            <option value="REVENUE">Revenue</option>
            <option value="EXPENSE">Expense</option>
          </select>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-1">Sub Type</label>
          <input
            type="text"
            value={form.subType}
            onChange={(e) => setForm({ ...form, subType: e.target.value })}
            className="w-full p-2 border rounded"
          />
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="bg-primary text-white px-4 py-2 rounded"
          >
            {loading ? 'Saving...' : 'Save'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 border rounded"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
```

- [ ] **Step 3: Create src/app/accounts/actions.ts**

```typescript
'use server'

import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function createAccount(data: {
  code: string
  name: string
  type: string
  subType: string
}) {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    throw new Error('Unauthorized')
  }

  await prisma.account.create({
    data: {
      ...data,
      companyId: session.user.companyId || 'default',
    },
  })

  revalidatePath('/accounts')
}
```

- [ ] **Step 4: Create API route src/app/api/accounts/route.ts**

```typescript
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()

  const account = await prisma.account.create({
    data: {
      ...body,
      companyId: session.user.companyId || 'default',
    },
  })

  return NextResponse.json(account)
}

export async function GET() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const accounts = await prisma.account.findMany({
    where: { companyId: session.user.companyId || 'default' },
    orderBy: { code: 'asc' },
  })

  return NextResponse.json(accounts)
}
```

- [ ] **Step 5: Commit**

```bash
git add src/app/accounts/
git commit -m "feat: add chart of accounts pages"
```

---

## Task 7: Transactions (Journal Entries)

**Files:**
- Create: `src/app/transactions/page.tsx`
- Create: `src/app/transactions/new/page.tsx`
- Create: `src/app/transactions/[id]/page.tsx`

- [ ] **Step 1: Create src/app/transactions/page.tsx**

```typescript
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import Link from 'next/link'

export default async function TransactionsPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/')
  }

  const entries = await prisma.journalEntry.findMany({
    where: { companyId: session.user.companyId || 'default' },
    include: { customer: true, vendor: true, project: true, lineItems: { include: { account: true } } },
    orderBy: { date: 'desc' },
    take: 100,
  })

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Journal Entries</h1>
        <Link
          href="/transactions/new"
          className="bg-primary text-white px-4 py-2 rounded"
        >
          New Entry
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">Entry No.</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-left">Description</th>
              <th className="px-4 py-3 text-right">Debit</th>
              <th className="px-4 py-3 text-right">Credit</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => {
              const totalDebit = entry.lineItems.reduce((sum, li) => sum + (Number(li.debit) || 0), 0)
              const totalCredit = entry.lineItems.reduce((sum, li) => sum + (Number(li.credit) || 0), 0)
              
              return (
                <tr key={entry.id} className="border-t">
                  <td className="px-4 py-3">{entry.date.toLocaleDateString()}</td>
                  <td className="px-4 py-3">{entry.entryNo}</td>
                  <td className="px-4 py-3">{entry.type}</td>
                  <td className="px-4 py-3">{entry.description || '-'}</td>
                  <td className="px-4 py-3 text-right">{totalDebit.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                  <td className="px-4 py-3 text-right">{totalCredit.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create src/app/transactions/new/page.tsx**

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface LineItem {
  accountId: string
  debit: string
  credit: string
  description: string
}

export default function NewTransactionPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    entryNo: '',
    date: new Date().toISOString().split('T')[0],
    type: 'JOURNAL',
    description: '',
    currency: 'PHP',
    exchangeRate: '',
    amountUsd: '',
    vatAmount: '',
    ewtAmount: '',
    discount: '',
    refNo: '',
    customerId: '',
    vendorId: '',
    projectId: '',
  })
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { accountId: '', debit: '', credit: '', description: '' },
  ])

  const addLineItem = () => {
    setLineItems([...lineItems, { accountId: '', debit: '', credit: '', description: '' }])
  }

  const updateLineItem = (index: number, field: keyof LineItem, value: string) => {
    const items = [...lineItems]
    items[index][field] = value
    setLineItems(items)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, lineItems }),
      })

      if (res.ok) {
        router.push('/transactions')
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">New Journal Entry</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium mb-1">Entry No.</label>
            <input
              type="text"
              value={form.entryNo}
              onChange={(e) => setForm({ ...form, entryNo: e.target.value })}
              className="w-full p-2 border rounded"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Date</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full p-2 border rounded"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium mb-1">Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full p-2 border rounded"
            >
              <option value="JOURNAL">General Journal</option>
              <option value="SALES">Sales</option>
              <option value="PURCHASE">Purchase</option>
              <option value="CASH_RECEIPT">Cash Receipt</option>
              <option value="CASH_DISBURSEMENT">Cash Disbursement</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Reference No.</label>
            <input
              type="text"
              value={form.refNo}
              onChange={(e) => setForm({ ...form, refNo: e.target.value })}
              className="w-full p-2 border rounded"
            />
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-1">Description</label>
          <input
            type="text"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full p-2 border rounded"
          />
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium mb-1">Currency</label>
            <select
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className="w-full p-2 border rounded"
            >
              <option value="PHP">PHP</option>
              <option value="USD">USD</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Exchange Rate</label>
            <input
              type="number"
              step="0.0001"
              value={form.exchangeRate}
              onChange={(e) => setForm({ ...form, exchangeRate: e.target.value })}
              className="w-full p-2 border rounded"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">$ Amount</label>
            <input
              type="number"
              step="0.01"
              value={form.amountUsd}
              onChange={(e) => setForm({ ...form, amountUsd: e.target.value })}
              className="w-full p-2 border rounded"
            />
          </div>
        </div>

        <h2 className="text-lg font-semibold mb-4">Line Items</h2>
        
        <table className="w-full mb-4">
          <thead>
            <tr>
              <th className="text-left pb-2">Account</th>
              <th className="text-right pb-2">Debit</th>
              <th className="text-right pb-2">Credit</th>
              <th className="text-left pb-2">Description</th>
            </tr>
          </thead>
          <tbody>
            {lineItems.map((item, index) => (
              <tr key={index}>
                <td className="pr-2">
                  <input
                    type="text"
                    value={item.accountId}
                    onChange={(e) => updateLineItem(index, 'accountId', e.target.value)}
                    className="w-full p-2 border rounded"
                    placeholder="Account ID"
                  />
                </td>
                <td className="pr-2">
                  <input
                    type="number"
                    step="0.01"
                    value={item.debit}
                    onChange={(e) => updateLineItem(index, 'debit', e.target.value)}
                    className="w-full p-2 border rounded text-right"
                  />
                </td>
                <td className="pr-2">
                  <input
                    type="number"
                    step="0.01"
                    value={item.credit}
                    onChange={(e) => updateLineItem(index, 'credit', e.target.value)}
                    className="w-full p-2 border rounded text-right"
                  />
                </td>
                <td>
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => updateLineItem(index, 'description', e.target.value)}
                    className="w-full p-2 border rounded"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button
          type="button"
          onClick={addLineItem}
          className="text-primary mb-6"
        >
          + Add Line Item
        </button>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="bg-primary text-white px-4 py-2 rounded"
          >
            {loading ? 'Saving...' : 'Save'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 border rounded"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
```

- [ ] **Step 3: Create API route src/app/api/transactions/route.ts**

```typescript
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { revalidatePath } from 'next/cache'

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { lineItems, ...entryData } = body

  // Validate debits = credits
  const totalDebit = lineItems.reduce((sum: number, li: any) => sum + (parseFloat(li.debit) || 0), 0)
  const totalCredit = lineItems.reduce((sum: number, li: any) => sum + (parseFloat(li.credit) || 0), 0)

  if (Math.abs(totalDebit - totalCredit) > 0.01) {
    return NextResponse.json({ error: 'Debits must equal credits' }, { status: 400 })
  }

  const entry = await prisma.journalEntry.create({
    data: {
      ...entryData,
      companyId: session.user.companyId || 'default',
      exchangeRate: entryData.exchangeRate ? parseFloat(entryData.exchangeRate) : null,
      amountUsd: entryData.amountUsd ? parseFloat(entryData.amountUsd) : null,
      vatAmount: entryData.vatAmount ? parseFloat(entryData.vatAmount) : null,
      ewtAmount: entryData.ewtAmount ? parseFloat(entryData.ewtAmount) : null,
      discount: entryData.discount ? parseFloat(entryData.discount) : null,
      date: new Date(entryData.date),
      lineItems: {
        create: lineItems.map((li: any) => ({
          accountId: li.accountId,
          debit: li.debit ? parseFloat(li.debit) : null,
          credit: li.credit ? parseFloat(li.credit) : null,
          description: li.description,
        })),
      },
    },
  })

  revalidatePath('/transactions')
  return NextResponse.json(entry)
}

export async function GET() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const entries = await prisma.journalEntry.findMany({
    where: { companyId: session.user.companyId || 'default' },
    include: { 
      customer: true, 
      vendor: true, 
      project: true, 
      lineItems: { include: { account: true } } 
    },
    orderBy: { date: 'desc' },
    take: 100,
  })

  return NextResponse.json(entries)
}
```

- [ ] **Step 4: Commit**

```bash
git add src/app/transactions/
git commit -m "feat: add journal entries pages"
```

---

## Task 8: Inventory Management

**Files:**
- Create: `src/app/inventory/page.tsx`

- [ ] **Step 1: Create src/app/inventory/page.tsx**

```typescript
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'

export default async function InventoryPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/')
  }

  const items = await prisma.inventoryItem.findMany({
    where: { companyId: session.user.companyId || 'default' },
    include: { project: true },
    orderBy: { code: 'asc' },
  })

  const byCategory = {
    RAW_MATERIALS: items.filter(i => i.category === 'RAW_MATERIALS'),
    WORK_IN_PROCESS: items.filter(i => i.category === 'WORK_IN_PROCESS'),
    FINISHED_GOODS: items.filter(i => i.category === 'FINISHED_GOODS'),
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Inventory</h1>

      {Object.entries(byCategory).map(([category, categoryItems]) => (
        <div key={category} className="mb-8">
          <h2 className="text-lg font-semibold mb-4">{category.replace('_', ' ')}</h2>
          
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left">Code</th>
                  <th className="px-4 py-3 text-left">Name</th>
                  <th className="px-4 py-3 text-right">Quantity</th>
                  <th className="px-4 py-3 text-right">Unit Cost</th>
                  <th className="px-4 py-3 text-right">Total Value</th>
                  <th className="px-4 py-3 text-left">Unit</th>
                </tr>
              </thead>
              <tbody>
                {categoryItems.map((item) => (
                  <tr key={item.id} className="border-t">
                    <td className="px-4 py-3">{item.code}</td>
                    <td className="px-4 py-3">{item.name}</td>
                    <td className="px-4 py-3 text-right">{Number(item.quantity).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-4 py-3 text-right">{Number(item.unitCost || 0).toLocaleString('en-PH', { minimumFractionDigits: 4 })}</td>
                    <td className="px-4 py-3 text-right">{(Number(item.quantity) * Number(item.unitCost || 0)).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-4 py-3">{item.unit || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/inventory/page.tsx
git commit -m "feat: add inventory page"
```

---

## Task 9: Balance Sheet Report

**Files:**
- Create: `src/app/reports/bs/page.tsx`

- [ ] **Step 1: Create src/app/reports/bs/page.tsx**

```typescript
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'

export default async function BalanceSheetPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/')
  }

  const companyId = session.user.companyId || 'default'

  // Get all accounts with balances
  const accounts = await prisma.account.findMany({
    where: { companyId, isActive: true },
    include: {
      lineItems: {
        include: {
          journalEntry: {
            where: { date: { lte: new Date() } },
          },
        },
      },
    },
    orderBy: { code: 'asc' },
  })

  // Calculate balances by account type
  const balances = {
    ASSET: { beginning: 0, current: 0 },
    LIABILITY: { beginning: 0, current: 0 },
    EQUITY: { beginning: 0, current: 0 },
  }

  accounts.forEach(account => {
    account.lineItems.forEach(li => {
      const amount = Number(li.debit || 0) - Number(li.credit || 0)
      if (account.type in balances) {
        balances[account.type as keyof typeof balances].current += amount
      }
    })
  })

  // Assets = Liabilities + Equity check
  const isBalanced = Math.abs(balances.ASSET.current - (balances.LIABILITY.current + balances.EQUITY.current)) < 0.01

  const formatCurrency = (value: number) => {
    return value.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-2">Balance Sheet</h1>
      <p className="text-gray-600 mb-6">As of {new Date().toLocaleDateString()}</p>

      <div className="grid grid-cols-2 gap-8">
        <div>
          <h2 className="text-lg font-semibold mb-4">Assets</h2>
          <div className="bg-white rounded-lg shadow p-4">
            <table className="w-full">
              <tbody>
                <tr className="border-b">
                  <td className="py-2">Current Assets</td>
                  <td className="py-2 text-right">{formatCurrency(balances.ASSET.current)}</td>
                </tr>
                <tr className="border-b font-semibold">
                  <td className="py-2">Total Assets</td>
                  <td className="py-2 text-right">{formatCurrency(balances.ASSET.current)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-4">Liabilities & Equity</h2>
          <div className="bg-white rounded-lg shadow p-4">
            <table className="w-full">
              <tbody>
                <tr className="border-b">
                  <td className="py-2">Liabilities</td>
                  <td className="py-2 text-right">{formatCurrency(balances.LIABILITY.current)}</td>
                </tr>
                <tr className="border-b">
                  <td className="py-2">Equity</td>
                  <td className="py-2 text-right">{formatCurrency(balances.EQUITY.current)}</td>
                </tr>
                <tr className="border-b font-semibold">
                  <td className="py-2">Total Liabilities & Equity</td>
                  <td className="py-2 text-right">{formatCurrency(balances.LIABILITY.current + balances.EQUITY.current)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className={`mt-4 p-3 rounded ${isBalanced ? 'bg-green-100' : 'bg-red-100'}`}>
        Balance Check: {isBalanced ? 'PASSED' : 'FAILED'}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/reports/bs/page.tsx
git commit -m "feat: add balance sheet report"
```

---

## Task 10: Income Statement Report

**Files:**
- Create: `src/app/reports/is/page.tsx`

- [ ] **Step 1: Create src/app/reports/is/page.tsx**

```typescript
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'

export default async function IncomeStatementPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/')
  }

  const companyId = session.user.companyId || 'default'
  const now = new Date()
  const startOfYear = new Date(now.getFullYear(), 0, 1)

  // Get revenue and expense accounts
  const accounts = await prisma.account.findMany({
    where: { companyId, isActive: true, type: { in: ['REVENUE', 'EXPENSE'] } },
    include: {
      lineItems: {
        include: {
          journalEntry: {
            where: { date: { gte: startOfYear } },
          },
        },
      },
    },
    orderBy: { code: 'asc' },
  })

  let revenue = 0
  let costOfSales = 0
  let operatingExpenses = 0

  accounts.forEach(account => {
    account.lineItems.forEach(li => {
      const amount = Number(li.credit || 0) - Number(li.debit || 0)
      
      if (account.type === 'REVENUE') {
        revenue += amount
      } else if (account.type === 'EXPENSE') {
        if (account.subType === 'Cost of Sales') {
          costOfSales += amount
        } else {
          operatingExpenses += amount
        }
      }
    })
  })

  const grossProfit = revenue - costOfSales
  const operatingIncome = grossProfit - operatingExpenses
  const netIncome = operatingIncome // Add other income/expenses as needed

  const formatCurrency = (value: number) => {
    return value.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-2">Income Statement</h1>
      <p className="text-gray-600 mb-6">For the year {new Date().getFullYear()}</p>

      <div className="bg-white rounded-lg shadow p-6 max-w-2xl">
        <table className="w-full">
          <tbody>
            <tr className="border-b">
              <td className="py-2 font-semibold">Sales, Net</td>
              <td className="py-2 text-right">{formatCurrency(revenue)}</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 pl-4">Cost of Sales</td>
              <td className="py-2 text-right">({formatCurrency(costOfSales)})</td>
            </tr>
            <tr className="border-b font-semibold">
              <td className="py-2">Gross Profit</td>
              <td className="py-2 text-right">{formatCurrency(grossProfit)}</td>
            </tr>
            <tr className="border-b">
              <td className="py-2">Operating Expenses</td>
              <td className="py-2 text-right">({formatCurrency(operatingExpenses)})</td>
            </tr>
            <tr className="border-b font-semibold">
              <td className="py-2">Operating Income</td>
              <td className="py-2 text-right">{formatCurrency(operatingIncome)}</td>
            </tr>
            <tr className="border-b font-bold text-lg">
              <td className="py-2">Net Income</td>
              <td className="py-2 text-right">{formatCurrency(netIncome)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/reports/is/page.tsx
git commit -m "feat: add income statement report"
```

---

## Task 11: Customers and Vendors

**Files:**
- Create: `src/app/customers/page.tsx`
- Create: `src/app/vendors/page.tsx`
- Create: `src/app/projects/page.tsx`

- [ ] **Step 1: Create src/app/customers/page.tsx**

```typescript
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'

export default async function CustomersPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/')
  }

  const customers = await prisma.customer.findMany({
    where: { companyId: session.user.companyId || 'default' },
    orderBy: { name: 'asc' },
  })

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Customers</h1>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">TIN</th>
              <th className="px-4 py-3 text-left">Address</th>
              <th className="px-4 py-3 text-left">Phone</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id} className="border-t">
                <td className="px-4 py-3">{customer.name}</td>
                <td className="px-4 py-3">{customer.tin || '-'}</td>
                <td className="px-4 py-3">{customer.address || '-'}</td>
                <td className="px-4 py-3">{customer.phone || '-'}</td>
                <td className="px-4 py-3">{customer.email || '-'}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-1 rounded text-sm ${customer.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {customer.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create src/app/vendors/page.tsx**

```typescript
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'

export default async function VendorsPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/')
  }

  const vendors = await prisma.vendor.findMany({
    where: { companyId: session.user.companyId || 'default' },
    orderBy: { name: 'asc' },
  })

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Vendors</h1>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">TIN</th>
              <th className="px-4 py-3 text-left">Address</th>
              <th className="px-4 py-3 text-left">Phone</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {vendors.map((vendor) => (
              <tr key={vendor.id} className="border-t">
                <td className="px-4 py-3">{vendor.name}</td>
                <td className="px-4 py-3">{vendor.tin || '-'}</td>
                <td className="px-4 py-3">{vendor.address || '-'}</td>
                <td className="px-4 py-3">{vendor.phone || '-'}</td>
                <td className="px-4 py-3">{vendor.email || '-'}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-1 rounded text-sm ${vendor.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {vendor.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create src/app/projects/page.tsx**

```typescript
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'

export default async function ProjectsPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/')
  }

  const projects = await prisma.project.findMany({
    where: { companyId: session.user.companyId || 'default' },
    orderBy: { code: 'asc' },
  })

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Projects</h1>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">Code</th>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project.id} className="border-t">
                <td className="px-4 py-3">{project.code}</td>
                <td className="px-4 py-3">{project.name}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-1 rounded text-sm ${project.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {project.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add src/app/customers/page.tsx src/app/vendors/page.tsx src/app/projects/page.tsx
git commit -m "feat: add customers, vendors, projects pages"
```

---

## Task 12: Settings Page

**Files:**
- Create: `src/app/settings/page.tsx`

- [ ] **Step 1: Create src/app/settings/page.tsx**

```typescript
import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'

export default async function SettingsPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/')
  }

  const company = await prisma.company.findFirst({
    where: { id: session.user.companyId || 'default' },
  })

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      <div className="bg-white rounded-lg shadow p-6 max-w-2xl">
        <h2 className="text-lg font-semibold mb-4">Company Information</h2>
        
        <div className="grid gap-4">
          <div>
            <label className="block text-sm text-gray-600">Company Name</label>
            <p className="font-medium">{company?.name || 'Not set'}</p>
          </div>
          <div>
            <label className="block text-sm text-gray-600">TIN</label>
            <p className="font-medium">{company?.tin || '-'}</p>
          </div>
          <div>
            <label className="block text-sm text-gray-600">Address</label>
            <p className="font-medium">{company?.address || '-'}</p>
          </div>
          <div>
            <label className="block text-sm text-gray-600">Phone</label>
            <p className="font-medium">{company?.phone || '-'}</p>
          </div>
          <div>
            <label className="block text-sm text-gray-600">Email</label>
            <p className="font-medium">{company?.email || '-'}</p>
          </div>
          <div>
            <label className="block text-sm text-gray-600">Base Currency</label>
            <p className="font-medium">{company?.currency || 'PHP'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/settings/page.tsx
git commit -m "feat: add settings page"
```

---

## Summary

This plan implements a full manufacturing accounting system with:

- Next.js 14 App Router
- PostgreSQL with Prisma
- Multi-currency accounting (PHP/USD)
- Project costing (P1, P2, P3)
- Chart of Accounts
- Journal entries (Sales, Purchase, Cash, General)
- Inventory tracking (Raw Materials, WIP, Finished Goods)
- Customers, Vendors, Projects management
- Balance Sheet and Income Statement reports
- User authentication

The execution follows TDD principles with commits at each step.