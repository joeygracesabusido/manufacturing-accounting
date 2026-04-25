# Industrial Accounting System - Design Specification

## Project Overview

**Project Name:** Industrial Accounting System (Manufacturing/Job Shop)
**Purpose:** Web-based accounting system for job shop manufacturing (electronics - heatsinks, buss bars)
**Based on:** RT BOOKS 2025 Excel template analysis

## Technology Stack

- **Frontend:** Next.js 14+ (App Router), TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes / Server Actions
- **Database:** PostgreSQL with Prisma ORM
- **Auth:** NextAuth.js
- **Charts:** Recharts

---

## Database Schema

### Models

```prisma
model Company {
  id            String   @id @default(cuid())
  name          String
  tin           String?
  address       String?
  phone         String?
  email         String?
  currency      String   @default("PHP") // Base currency
  fiscalYear    String   @default("calendar")
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  accounts      Account[]
  transactions JournalEntry[]
  customers    Customer[]
  vendors      Vendor[]
  projects     Project[]
  inventoryItems InventoryItem[]
}

model Account {
  id          String   @id @default(cuid())
  companyId    String
  company     Company  @relation(fields: [companyId], references: [id])
  code        String   // GL account code
  name        String   // e.g., "Cash in bank - Dollar (PNB)"
  type        AccountType // ASSET, LIABILITY, EQUITY, REVENUE, EXPENSE
  subType     String?  // e.g., "Current Asset", "Fixed Asset"
  parentId    String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  lineItems   JournalLineItem[]
  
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
  id          String   @id @default(cuid())
  companyId   String
  company    Company  @relation(fields: [companyId], references: [id])
  tin        String?
  name       String
  address    String?
  phone      String?
  email      String?
  contactPerson String?
  isActive   Boolean  @default(true)
  createdAt  DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  invoices   Invoice[]
  receipts  Collection[]
}

model Vendor {
  id          String   @id @default(cuid())
  companyId   String
  company    Company  @relation(fields: [companyId], references: [id])
  tin        String?
  name       String
  address    String?
  phone      String?
  email      String?
  contactPerson String?
  isActive   Boolean  @default(true)
  createdAt  DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  purchaseOrders PurchaseOrder[]
  payments     Disbursement[]
}

model Project {
  id          String   @id @default(cuid())
  companyId   String
  company    Company  @relation(fields: [companyId], references: [id])
  code       String   // P1, P2, P3
  name       String   // e.g., "HEATSINK / BUSS BAR"
  isActive   Boolean  @default(true)
  createdAt  DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  inventoryTransactions InventoryTransaction[]
}

model JournalEntry {
  id            String   @id @default(cuid())
  companyId     String
  company       Company  @relation(fields: [companyId], references: [id])
  entryNo       String   // JV # from Excel
  date          DateTime
  type          EntryType // SALES, PURCHASE, CASH_RECEIPT, CASH_DISBURSEMENT, JOURNAL
  description   String?
  customerId    String?
  customer     Customer? @relation(fields: [customerId], references: [id])
  vendorId     String?
  vendor       Vendor?   @relation(fields: [vendorId], references: [id])
  projectId    String?
  project     Project? @relation(fields: [projectId], references: [id])
  
  // Multi-currency fields
  currency     String   @default("PHP")
  exchangeRate Decimal? @db.Decimal(12, 4)
  amountUsd    Decimal? @db.Decimal(15, 2) // $ amount
  
  // Tax fields
  vatAmount    Decimal? @db.Decimal(15, 2)
  ewtAmount  Decimal? @db.Decimal(15, 2)
  discount   Decimal? @db.Decimal(15, 2)
  
  // Reference
  refNo       String?  // SI#, PV#, etc.
  
  createdBy   String?
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
  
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
  id            String   @id @default(cuid())
  journalEntryId String
  journalEntry JournalEntry @relation(fields: [journalEntryId], references: [id], onDelete: Cascade)
  accountId    String
  account     Account  @relation(fields: [accountId], references: [id])
  debit       Decimal? @db.Decimal(15, 2)
  credit      Decimal? @db.Decimal(15, 2)
  description String?
  createdAt   DateTime @default(now())
}

model InventoryItem {
  id          String   @id @default(cuid())
  companyId   String
  company    Company  @relation(fields: [companyId], references: [id])
  code       String
  name       String
  category   InventoryCategory // RAW_MATERIALS, WORK_IN_PROCESS, FINISHED_GOODS
  unit       String?  // kg, pcs, etc.
  unitCost   Decimal? @db.Decimal(15, 4)
  quantity   Decimal  @default(0) @db.Decimal(15, 2)
  reorderPoint Decimal? @db.Decimal(15, 2)
  isActive   Boolean  @default(true)
  createdAt  DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  transactions InventoryTransaction[]
  
  @@unique([companyId, code])
}

enum InventoryCategory {
  RAW_MATERIALS
  WORK_IN_PROCESS
  FINISHED_GOODS
}

model InventoryTransaction {
  id              String   @id @default(cuid())
  inventoryItemId  String
  inventoryItem  InventoryItem @relation(fields: [inventoryItemId], references: [id])
  projectId     String?
  project      Project?   @relation(fields: [projectId], references: [id])
  date         DateTime
  type         InvTransactionType // RECEIPT, ISSUE, ADJUSTMENT
  quantity     Decimal  @db.Decimal(15, 2)
  unitCost     Decimal?  @db.Decimal(15, 4)
  totalCost   Decimal?  @db.Decimal(15, 2)
  reference   String?
  notes       String?
  createdAt   DateTime @default(now())
}

enum InvTransactionType {
  RECEIPT
  ISSUE
  ADJUSTMENT
}

model Invoice {
  id            String   @id @default(cuid())
  companyId     String
  company       Company  @relation(fields: [companyId], references: [id])
  invoiceNo    String
  customerId   String
  customer    Customer @relation(fields: [customerId], references: [id])
  date        DateTime
  dueDate     DateTime?
  projectId   String?
  subtotal   Decimal  @db.Decimal(15, 2)
  taxAmount  Decimal?  @db.Decimal(15, 2)
  discount   Decimal?  @db.Decimal(15, 2)
  total      Decimal  @db.Decimal(15, 2)
  currency    String   @default("PHP")
  exchangeRate Decimal? @db.Decimal(12, 4)
  totalUsd   Decimal?  @db.Decimal(15, 2)
  status     InvoiceStatus @default(PENDING)
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
  
  payments    Collection[]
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
  company       Company  @relation(fields: [companyId], references: [id])
  receiptNo    String
  date        DateTime
  customerId   String
  customer    Customer @relation(fields: [customerId], references: [id])
  projectId   String?
  project     Project? @relation(fields: [projectId], references: [id])
  amount      Decimal  @db.Decimal(15, 2)
  currency    String   @default("PHP")
  exchangeRate Decimal? @db.Decimal(12, 4)
  amountUsd   Decimal?  @db.Decimal(15, 2)
  bankAccountId String?
  checkNo    String?
  checkDate  DateTime?
  notes      String?
  createdAt  DateTime @default(now())
  
  invoicePayments InvoicePayment[]
}

model InvoicePayment {
  id            String   @id @default(cuid())
  collectionId  String
  collection   Collection @relation(fields: [collectionId], references: [id])
  invoiceId    String
  invoice     Invoice   @relation(fields: [invoiceId], references: [id])
  amount       Decimal   @db.Decimal(15, 2)
  createdAt    DateTime @default(now())
}

model PurchaseOrder {
  id            String   @id @default(cuid())
  companyId     String
  company       Company  @relation(fields: [companyId], references: [id])
  poNo         String
  vendorId     String
  vendor       Vendor   @relation(fields: [vendorId], references: [id])
  date         DateTime
  dueDate      DateTime?
  projectId    String?
  subtotal    Decimal   @db.Decimal(15, 2)
  taxAmount   Decimal?   @db.Decimal(15, 2)
  discount    Decimal?   @db.Decimal(15, 2)
  total       Decimal   @db.Decimal(15, 2)
  currency     String   @default("PHP")
  exchangeRate Decimal?  @db.Decimal(12, 4)
  totalUsd    Decimal?   @db.Decimal(15, 2)
  status      POStatus  @default(PENDING)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  payments    Disbursement[]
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
  company       Company  @relation(fields: [companyId], references: [id])
  dvNo         String
  date         DateTime
  vendorId     String
  vendor       Vendor   @relation(fields: [vendorId], references: [id])
  projectId    String?
  project     Project? @relation(fields: [projectId], references: [id])
  amount      Decimal   @db.Decimal(15, 2)
  currency    String   @default("PHP")
  exchangeRate Decimal?  @db.Decimal(12, 4)
  amountUsd   Decimal?   @db.Decimal(15, 2)
  bankAccountId String?
  checkNo     String?
  checkDate   DateTime?
  notes       String?
  createdAt   DateTime @default(now())
  
  invoicePayments InvoicePayment[]
}
```

---

## Page Routes

| Route | Description | Access |
|-------|------------|--------|
| `/` | Login page | Public |
| `/dashboard` | KPIs dashboard | Auth |
| `/accounts` | Chart of Accounts | Auth |
| `/accounts/[id]` | Account details | Auth |
| `/transactions` | Journal entries list | Auth |
| `/transactions/new` | Create entry | Auth |
| `/transactions/[id]` | View/Edit entry | Auth |
| `/inventory` | Inventory items | Auth |
| `/customers` | Customer list | Auth |
| `/vendors` | Vendor list | Auth |
| `/projects` | Project list | Auth |
| `/reports/bs` | Balance Sheet | Auth |
| `/reports/is` | Income Statement | Auth |
| `/reports/cf` | Cash Flow | Auth |
| `/settings` | Company settings | Admin |
| `/settings/users` | User management | Admin |

---

## Features Summary

1. **Multi-currency Accounting**
   - PHP base currency
   - USD tracking with exchange rates
   - Auto-calculation of PHP amounts from USD × rate
   - Forex gain/loss recognition

2. **Project Costing**
   - Track P1, P2, P3 projects
   - Cost allocation per project
   - Project-wise P&L

3. **Tax Accounting**
   - VAT Input/Output tracking
   - Withholding tax (EWT) tracking
   - Creditable Withholding Tax

4. **Inventory Management**
   - Raw Materials
   - Work in Process
   - Finished Goods
   - FIFO cost method

5. **Bank Reconciliation**
   - Match checks to entries
   - Dollar/Peso accounts

6. **Audit Trail**
   - Created by / Modified by
   - Timestamps on all entries

---

## Design Reference: Excel Patterns Preserved

From `RT BOOKS 2025 for jerome trial.xlsx`:

- Account names: "Cash in bank - Dollar (PNB)", "Accounts Receivables Trade"
- Projects: P1, P2, P3 (HEATSINK / BUSS BAR)
- Transaction fields: DATE, PARTICULARS, JV #, DEBIT, CREDIT, $ AMOUNT, EXCHANGE RATE
- Reports: Balance Sheet, Income Statement format

---

## Acceptance Criteria

1. [ ] User can create/edit Chart of Accounts
2. [ ] User can create journal entries (Sales, Purchase, Cash, General)
3. [ ] System auto-calculates totals and balances (Debits = Credits)
4. [ ] Multi-currency entries calculate PHP from USD amounts
5. [ ] Balance Sheet shows assets = liabilities + equity
6. [ ] Income Statement shows gross profit, operating income, net income
7. [ ] Inventory tracking works (receipts, issues)
8. [ ] Project filtering works
9. [ ] Export to Excel/PDF works

---

**Spec Version:** 1.0
**Created:** 2025-01-30
**Author:** Development Team