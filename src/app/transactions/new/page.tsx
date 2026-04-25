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
    { accountId: '', debit: '', credit: '', description: '' },
  ])

  const totalDebit = lineItems.reduce((sum, li) => sum + (parseFloat(li.debit) || 0), 0)
  const totalCredit = lineItems.reduce((sum, li) => sum + (parseFloat(li.credit) || 0), 0)
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01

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
    
    if (!isBalanced) {
      alert('Debits must equal credits')
      return
    }
    
    setLoading(true)

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, lineItems }),
      })

      if (res.ok) {
        router.push('/transactions')
        router.refresh()
      } else {
        const data = await res.json()
        alert(data.error || 'Failed to create entry')
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">New Journal Entry</h1>
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-1">Entry No.</label>
              <input type="text" value={form.entryNo} onChange={(e) => setForm({ ...form, entryNo: e.target.value })} className="w-full p-2 border rounded" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Date</label>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full p-2 border rounded" required />
            </div>
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Description</label>
            <input type="text" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full p-2 border rounded" />
          </div>

          <h2 className="text-lg font-semibold mb-4">Line Items</h2>
          <table className="w-full mb-4">
            <thead>
              <tr>
                <th className="text-left pb-2 text-sm font-medium text-gray-500">Account</th>
                <th className="text-right pb-2 text-sm font-medium text-gray-500">Debit</th>
                <th className="text-right pb-2 text-sm font-medium text-gray-500">Credit</th>
              </tr>
            </thead>
            <tbody>
              {lineItems.map((item, index) => (
                <tr key={index}>
                  <td className="pr-2 pb-2">
                    <input type="text" value={item.accountId} onChange={(e) => updateLineItem(index, 'accountId', e.target.value)} className="w-full p-2 border rounded" />
                  </td>
                  <td className="pr-2 pb-2">
                    <input type="number" step="0.01" value={item.debit} onChange={(e) => updateLineItem(index, 'debit', e.target.value)} className="w-full p-2 border rounded text-right" />
                  </td>
                  <td className="pb-2">
                    <input type="number" step="0.01" value={item.credit} onChange={(e) => updateLineItem(index, 'credit', e.target.value)} className="w-full p-2 border rounded text-right" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!isBalanced && <div className="bg-red-50 text-red-600 p-3 rounded mb-4">Debits must equal Credits</div>}

          <button type="submit" disabled={loading || !isBalanced} className="bg-blue-600 text-white px-4 py-2 rounded">Save</button>
        </form>
      </div>
    </div>
  )
}