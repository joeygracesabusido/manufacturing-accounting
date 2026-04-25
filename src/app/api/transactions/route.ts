import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma, getCompanyId } from '@/lib/db'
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

  const companyId = await getCompanyId()
  const entry = await prisma.journalEntry.create({
    data: {
      ...entryData,
      companyId,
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

  return NextResponse.json(entries)
}