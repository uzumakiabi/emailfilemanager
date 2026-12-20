import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'crypto'
import { prisma } from '@/lib/db'
import { clientKey, rateLimit } from '@/lib/rate-limit'
import { CONTACT_EMAIL } from '@/lib/legal/locales'

export const dynamic = 'force-dynamic'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function clean(value: unknown, max: number): string {
  return (value?.toString?.() ?? '').trim().slice(0, max)
}

async function notifyByEmail(payload: {
  name: string
  email: string
  subject: string
  message: string
}) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return false
  const from = process.env.CONTACT_FROM_EMAIL ?? 'Prati Plati <onboarding@resend.dev>'
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [CONTACT_EMAIL],
        reply_to: payload.email,
        subject: `[Prati Plati] ${payload.subject}`,
        text: `From: ${payload.name} <${payload.email}>\n\n${payload.message}`,
      }),
    })
    return res.ok
  } catch {
    return false
  }
}

export async function POST(req: NextRequest) {
  const limit = rateLimit(clientKey(req, 'contact'), 5, 10 * 60 * 1000)
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'Too many messages. Try again later.' },
      { status: 429, headers: { 'retry-after': String(limit.retryAfter) } },
    )
  }

  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Invalid body' }, { status: 400 })

  if (clean(body.website, 200)) {
    return NextResponse.json({ ok: true })
  }

  const name = clean(body.name, 120)
  const email = clean(body.email, 200).toLowerCase()
  const subject = clean(body.subject, 200)
  const message = clean(body.message, 5000)

  if (!name || !email || !subject || !message) {
    return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'Invalid email address' }, { status: 400 })
  }
  if (message.length < 10) {
    return NextResponse.json({ error: 'Message is too short' }, { status: 400 })
  }

  const forwarded = req.headers.get('x-forwarded-for') ?? ''
  const ip = forwarded.split(',')[0].trim() || req.headers.get('x-real-ip') || ''
  const ipHash = ip ? createHash('sha256').update(ip).digest('hex').slice(0, 32) : null

  try {
    await prisma.contactMessage.create({
      data: { name, email, subject, message, ipHash },
    })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Could not save the message' }, { status: 500 })
  }

  await notifyByEmail({ name, email, subject, message })

  return NextResponse.json({ ok: true })
}
