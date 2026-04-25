import { prisma, getCompanyId } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import Link from 'next/link'

export default async function TransactionsPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/')
  }

  const companyId = await getCompanyId()
  const entries = await prisma.journalEntry.findMany({
    where: { companyId },
    include: { 
      customer: true, 
      vendor: true, 
      project: true, 
      lineItems: { include: { account: true } }
    },
    orderBy: { date: 'desc' },
    take: 100,
  })

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Journal Entries</h1>
        <Link
          href="/transactions/new"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          New Entry
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Date</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Entry No.</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Type</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Description</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Debit</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Credit</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => {
              const totalDebit = entry.lineItems.reduce((sum, li) => sum + Number(li.debit || 0), 0)
              const totalCredit = entry.lineItems.reduce((sum, li) => sum + Number(li.credit || 0), 0)
              
              return (
                <tr key={entry.id} className="border-t">
                  <td className="px-4 py-3">{entry.date.toLocaleDateString()}</td>
                  <td className="px-4 py-3 font-mono">{entry.entryNo}</td>
                  <td className="px-4 py-3">{entry.type}</td>
                  <td className="px-4 py-3">{entry.description || '-'}</td>
                  <td className="px-4 py-3 text-right">{totalDebit.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                  <td className="px-4 py-3 text-right">{totalCredit.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                </tr>
              )
            })}
            {entries.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  No journal entries found. Create your first entry.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}