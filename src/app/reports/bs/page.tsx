import { prisma } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'

export default async function BalanceSheetPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/')
  }

  const companyId = 'default'

  // Get account balances directly
  const accounts = await prisma.account.findMany({
    where: { companyId, isActive: true },
    include: { lineItems: true },
    orderBy: { code: 'asc' },
  })

  // Calculate balances by account type
  const balances = { ASSET: 0, LIABILITY: 0, EQUITY: 0 }

  accounts.forEach(account => {
    account.lineItems.forEach(li => {
      const amount = Number(li.debit || 0) - Number(li.credit || 0)
      if (account.type === 'ASSET') balances.ASSET += amount
      else if (account.type === 'LIABILITY') balances.LIABILITY += amount
      else if (account.type === 'EQUITY') balances.EQUITY += amount
    })
  })

  const isBalanced = Math.abs(balances.ASSET - (balances.LIABILITY + balances.EQUITY)) < 0.01

  const formatCurrency = (value: number) => {
    return value.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-2">Balance Sheet</h1>
      <p className="text-gray-600 mb-6">As of {new Date().toLocaleDateString()}</p>

      <div className="grid grid-cols-2 gap-8">
        <div>
          <h2 className="text-lg font-semibold mb-4">Assets</h2>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="py-2">Total Assets: {formatCurrency(balances.ASSET)}</p>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-4">Liabilities & Equity</h2>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="py-2">Liabilities: {formatCurrency(balances.LIABILITY)}</p>
            <p className="py-2">Equity: {formatCurrency(balances.EQUITY)}</p>
            <p className="py-2 font-semibold">Total: {formatCurrency(balances.LIABILITY + balances.EQUITY)}</p>
          </div>
        </div>
      </div>

      <div className={`mt-4 p-3 rounded ${isBalanced ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
        Balance Check: {isBalanced ? 'PASSED' : 'FAILED'}
      </div>
    </div>
  )
}