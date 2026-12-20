import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUserId } from '@/lib/session-helpers'
import { SUBSCRIPTION_DAYS } from '@/lib/access'

export const dynamic = 'force-dynamic'

const DAY_MS = 24 * 60 * 60 * 1000

export async function POST(req: NextRequest) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const me = await prisma.user.findUnique({ where: { id: userId }, select: { isAdmin: true, email: true } })
  if (!me?.isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json().catch(() => ({}))
  const id = typeof body?.id === 'string' ? body.id : ''
  const action = body?.action === 'approve' ? 'approve' : body?.action === 'reject' ? 'reject' : null
  if (!id || !action) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })

  const payment = await prisma.paymentRequest.findUnique({ where: { id } })
  if (!payment) return NextResponse.json({ error: 'Payment notice not found' }, { status: 404 })
  if (payment.status !== 'pending') {
    return NextResponse.json({ error: 'This notice was already reviewed' }, { status: 409 })
  }

  if (action === 'reject') {
    await prisma.paymentRequest.update({
      where: { id },
      data: { status: 'rejected', reviewedAt: new Date(), reviewedBy: me.email },
    })
    return NextResponse.json({ ok: true })
  }

  const user = await prisma.user.findUnique({
    where: { id: payment.userId },
    select: { subscriptionPaidUntil: true },
  })
  const now = Date.now()
  const base = user?.subscriptionPaidUntil && user.subscriptionPaidUntil.getTime() > now
    ? user.subscriptionPaidUntil.getTime()
    : now
  const paidUntil = new Date(base + SUBSCRIPTION_DAYS * DAY_MS)

  await prisma.$transaction([
    prisma.paymentRequest.update({
      where: { id },
      data: { status: 'approved', reviewedAt: new Date(), reviewedBy: me.email },
    }),
    prisma.user.update({
      where: { id: payment.userId },
      data: { subscriptionStatus: 'active', subscriptionPaidUntil: paidUntil },
    }),
  ])

  return NextResponse.json({ ok: true, paidUntil: paidUntil.toISOString() })
}
