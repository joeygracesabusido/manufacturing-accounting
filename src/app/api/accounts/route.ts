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
  const companyId = await getCompanyId()

  const account = await prisma.account.create({
    data: {
      ...body,
      companyId,
    },
  })

  revalidatePath('/accounts')
  return NextResponse.json(account)
}

export async function GET() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const companyId = await getCompanyId()
  const accounts = await prisma.account.findMany({
    where: { companyId },
    orderBy: { code: 'asc' },
  })

  return NextResponse.json(accounts)
}