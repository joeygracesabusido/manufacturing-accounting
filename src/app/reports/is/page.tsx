import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'

export default async function IncomeStatementPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/')
  }

  const companyId = 'default'

  const accounts = await prisma.account.findMany({
    where: { companyId, isActive: true, type: { in: ['REVENUE', 'EXPENSE'] } },
    include: { lineItems: true },
    orderBy: { code: 'asc' },
  })

  let revenue = 0
  let costOfSales = 0
  let operatingExpenses = 0

  accounts.forEach(account => {
    account.lineItems.forEach(li => {
      const amount = Number(li.credit || 0) - Number(li.debit || 0)
      if (account.type === 'REVENUE') revenue += amount
      else if (account.type === 'EXPENSE') {
        if (account.subType === 'Cost of Sales') costOfSales += amount
        else operatingExpenses += amount
      }
    })
  })

  const grossProfit = revenue - costOfSales
  const operatingIncome = grossProfit - operatingExpenses

  const formatCurrency = (value: number) => {
    return value.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-2">Income Statement</h1>
      <p className="text-gray-600 mb-6">For the year {new Date().getFullYear()}</p>

      <div className="bg-white rounded-lg shadow p-6 max-w-2xl">
        <p className="py-2 font-semibold">Sales, Net: {formatCurrency(revenue)}</p>
        <p className="py-2 pl-4">Cost of Sales: ({formatCurrency(costOfSales)})</p>
        <p className="py-2 font-semibold">Gross Profit: {formatCurrency(grossProfit)}</p>
        <p className="py-2">Operating Expenses: ({formatCurrency(operatingExpenses)})</p>
        <p className="py-2 font-semibold">Operating Income: {formatCurrency(operatingIncome)}</p>
        <p className="py-2 font-bold text-lg">Net Income: {formatCurrency(operatingIncome)}</p>
      </div>
    </div>
  )
}