import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUserId } from '@/lib/session-helpers'
import { clientKey, rateLimit } from '@/lib/rate-limit'
import { SUBSCRIPTION_PRICE_CENTS } from '@/lib/access'
import { paymentReference } from '@/lib/billing'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const limit = rateLimit(clientKey(req, `billing:${userId}`), 3, 60 * 60 * 1000)
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'Too many requests. Try again later.' },
      { status: 429, headers: { 'retry-after': String(limit.retryAfter) } },
    )
  }

  const body = await req.json().catch(() => ({}))
  const note = typeof body?.note === 'string' ? body.note.trim().slice(0, 1000) : null

  const pending = await prisma.paymentRequest.findFirst({
    where: { userId, status: 'pending' },
    select: { id: true },
  })
  if (pending) {
    return NextResponse.json({ error: 'A payment notice is already pending review' }, { status: 409 })
  }

  const request = await prisma.paymentRequest.create({
    data: {
      userId,
      amount: SUBSCRIPTION_PRICE_CENTS,
      reference: paymentReference(userId),
      note: note || null,
    },
  })

  return NextResponse.json({ ok: true, id: request.id })
}
