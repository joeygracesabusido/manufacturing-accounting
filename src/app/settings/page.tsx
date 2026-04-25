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
    where: { id: 'default' },
  })

  return (
    <div className="p-8">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold mb-6">Settings</h1>

        <div className="bg-white rounded-lg shadow p-6">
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

          <div className="mt-6 pt-6 border-t">
            <h2 className="text-lg font-semibold mb-4">Database Status</h2>
            <p className="text-green-600">PostgreSQL Connected (via Prisma)</p>
          </div>
        </div>
      </div>
    </div>
  )
}