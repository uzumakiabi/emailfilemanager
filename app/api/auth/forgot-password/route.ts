import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { prisma } from '@/lib/db'
import { sendMailAsUser } from '@/lib/mailer'

export const dynamic = 'force-dynamic'

const TOKEN_TTL_MS = 60 * 60 * 1000 // 1 hour

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

function baseUrl(req: NextRequest): string {
  const configured = process.env.NEXTAUTH_URL
  if (configured) return configured.replace(/\/$/, '')
  const proto = req.headers.get('x-forwarded-proto') ?? 'https'
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? 'localhost:3000'
  return `${proto}://${host}`
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const email = body?.email?.toString?.().trim?.().toLowerCase?.() ?? ''

  if (!email) {
    return NextResponse.json({ error: 'Email is required' }, { status: 400 })
  }

  // Always answer the same way so the endpoint cannot be used to enumerate accounts.
  const generic = NextResponse.json({
    ok: true,
    message: 'If that address has an account, a reset link has been sent.',
  })

  try {
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) return generic

    const token = crypto.randomBytes(32).toString('hex')
    const tokenHash = hashToken(token)
    const expiresAt = new Date(Date.now() + TOKEN_TTL_MS)

    await prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash, expiresAt } })

    const link = `${baseUrl(req)}/reset-password?token=${token}`
    const text = [
      'Someone requested a password reset for your Prati Plati account.',
      '',
      `Open this link within one hour to choose a new password:`,
      link,
      '',
      'If you did not request this, you can ignore this email — your password stays unchanged.',
    ].join('\n')

    const result = await sendMailAsUser(user.id, {
      to: user.email,
      subject: 'Reset your Prati Plati password',
      text,
    })

    if (!result.ok) {
      // Do not leak delivery problems to anonymous callers; record it for the operator.
      console.error('[forgot-password] delivery failed:', result.error)
    }

    return generic
  } catch (err: any) {
    console.error('[forgot-password] error:', err?.message)
    return generic
  }
}
