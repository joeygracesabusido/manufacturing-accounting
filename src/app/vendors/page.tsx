import { prisma, getCompanyId } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'

export default async function VendorsPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/')
  }

  const companyId = await getCompanyId()
  const vendors = await prisma.vendor.findMany({
    where: { companyId },
    orderBy: { name: 'asc' },
  })

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Vendors</h1>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Name</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">TIN</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Address</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Phone</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Email</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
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
            {vendors.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  No vendors found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}