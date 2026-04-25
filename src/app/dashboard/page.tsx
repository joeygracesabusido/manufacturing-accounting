import { prisma, getCompanyId } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import Link from 'next/link'

async function getKPIs(companyId: string) {
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  const accounts = await prisma.account.findMany({
    where: { companyId },
    include: { lineItems: true }
  })

  let cash = 0, receivables = 0, payables = 0, inventory = 0

  accounts.forEach(account => {
    const balance = account.lineItems.reduce((sum, li) => sum + Number(li.debit || 0) - Number(li.credit || 0), 0)
    if (account.code.startsWith('1000')) cash += balance
    else if (account.code.startsWith('1200')) receivables += balance
    else if (account.code.startsWith('2000')) payables += balance
    else if (account.code.startsWith('1500')) inventory += balance
  })

  const salesResult = await prisma.journalEntry.aggregate({
    where: { companyId, type: 'SALES', date: { gte: startOfMonth } },
    _sum: { amountUsd: true }
  })

  const expenseResult = await prisma.journalEntry.aggregate({
    where: { companyId, type: { in: ['PURCHASE', 'CASH_DISBURSEMENT'] }, date: { gte: startOfMonth } },
    _sum: { amountUsd: true }
  })

  return {
    cash, receivables, payables, inventory,
    monthlySales: Number(salesResult._sum.amountUsd || 0),
    monthlyExpenses: Number(expenseResult._sum.amountUsd || 0),
    accountCount: accounts.length
  }
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/')
  }

  const companyId = await getCompanyId()
  const kpis = await getKPIs(companyId)

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-gray-600">Welcome back, {session.user.name || 'User'}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-600">Cash</p>
          <p className="text-2xl font-bold">{new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(kpis.cash)}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-600">Accounts Receivable</p>
          <p className="text-2xl font-bold">{new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(kpis.receivables)}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-600">Accounts Payable</p>
          <p className="text-2xl font-bold">{new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(kpis.payables)}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-600">Inventory</p>
          <p className="text-2xl font-bold">{new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(kpis.inventory)}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-600">Monthly Sales</p>
          <p className="text-2xl font-bold text-green-600">{new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(kpis.monthlySales)}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-600">Monthly Expenses</p>
          <p className="text-2xl font-bold text-red-600">{new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(kpis.monthlyExpenses)}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-600">Accounts</p>
          <p className="text-2xl font-bold">{kpis.accountCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Quick Links</h2>
          <div className="space-y-2">
            <Link href="/transactions/new" className="block p-3 bg-blue-50 text-blue-700 rounded hover:bg-blue-100">
              + New Journal Entry
            </Link>
            <Link href="/reports/bs" className="block p-3 bg-gray-50 text-gray-700 rounded hover:bg-gray-100">
              Balance Sheet
            </Link>
            <Link href="/reports/is" className="block p-3 bg-gray-50 text-gray-700 rounded hover:bg-gray-100">
              Income Statement
            </Link>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Reports</h2>
          <div className="space-y-2">
            <Link href="/reports/bs" className="block p-3 bg-gray-50 text-gray-700 rounded hover:bg-gray-100">
              Balance Sheet
            </Link>
            <Link href="/reports/is" className="block p-3 bg-gray-50 text-gray-700 rounded hover:bg-gray-100">
              Income Statement
            </Link>
            <Link href="/reports/cf" className="block p-3 bg-gray-50 text-gray-700 rounded hover:bg-gray-100">
              Cash Flow Statement
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}