import { NextRequest, NextResponse } from 'next/server'
import { exchangeMicrosoftCode, getMicrosoftProfile, microsoftConfigured } from '@/lib/microsoft'
import { prisma } from '@/lib/db'
import { getCurrentUserId } from '@/lib/session-helpers'

export const dynamic = 'force-dynamic'

function appUrl(path: string): URL {
  const base = (process.env.NEXTAUTH_URL ?? '').replace(/\/$/, '')
  return new URL(path, base)
}

export async function GET(req: NextRequest) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.redirect(appUrl('/login'))

  const { searchParams } = new URL(req.url)
  const code = searchParams.get('code')
  const error = searchParams.get('error')
  const errorDescription = searchParams.get('error_description')

  if (error) {
    const msg = errorDescription || error
    return NextResponse.redirect(appUrl(`/dashboard?microsoft=error&msg=${encodeURIComponent(msg)}`))
  }
  if (!code) {
    return NextResponse.redirect(appUrl('/dashboard?microsoft=error&msg=missing_code'))
  }
  if (!microsoftConfigured()) {
    return NextResponse.redirect(appUrl('/dashboard?microsoft=error&msg=oauth_not_configured'))
  }

  try {
    const tokens = await exchangeMicrosoftCode(code)
    const profile = await getMicrosoftProfile(tokens.access_token)
    const expiry = tokens.expires_in ? new Date(Date.now() + tokens.expires_in * 1000) : null

    await prisma.microsoftAccount.upsert({
      where: { userId },
      create: {
        userId,
        msEmail: profile.email,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token ?? null,
        tokenExpiry: expiry,
        needsReconnect: false,
      },
      update: {
        msEmail: profile.email ?? undefined,
        accessToken: tokens.access_token,
        ...(tokens.refresh_token ? { refreshToken: tokens.refresh_token } : {}),
        tokenExpiry: expiry,
        needsReconnect: false,
      },
    })

    return NextResponse.redirect(appUrl('/dashboard?microsoft=connected'))
  } catch (e: any) {
    return NextResponse.redirect(
      appUrl(`/dashboard?microsoft=error&msg=${encodeURIComponent(e?.message ?? 'token_error')}`),
    )
  }
}
