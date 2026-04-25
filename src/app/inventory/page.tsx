import { prisma, getCompanyId } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'

export default async function InventoryPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/')
  }

  const companyId = await getCompanyId()
  const items = await prisma.inventoryItem.findMany({
    where: { companyId },
    orderBy: { code: 'asc' },
  })

  const byCategory = {
    RAW_MATERIALS: items.filter(i => i.category === 'RAW_MATERIALS'),
    WORK_IN_PROCESS: items.filter(i => i.category === 'WORK_IN_PROCESS'),
    FINISHED_GOODS: items.filter(i => i.category === 'FINISHED_GOODS'),
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Inventory</h1>

      {Object.entries(byCategory).map(([category, categoryItems]) => (
        <div key={category} className="mb-8">
          <h2 className="text-lg font-semibold mb-4">{category.replace('_', ' ')}</h2>
          
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Code</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Name</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Quantity</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Unit Cost</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Total Value</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Unit</th>
                </tr>
              </thead>
              <tbody>
                {categoryItems.map((item) => (
                  <tr key={item.id} className="border-t">
                    <td className="px-4 py-3 font-mono">{item.code}</td>
                    <td className="px-4 py-3">{item.name}</td>
                    <td className="px-4 py-3 text-right">{Number(item.quantity).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-4 py-3 text-right">{Number(item.unitCost || 0).toLocaleString('en-PH', { minimumFractionDigits: 4 })}</td>
                    <td className="px-4 py-3 text-right">{(Number(item.quantity) * Number(item.unitCost || 0)).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-4 py-3">{item.unit || '-'}</td>
                  </tr>
                ))}
                {categoryItems.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-4 text-center text-gray-500">
                      No items
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  )
}