import { NextResponse } from 'next/server'
import { getMicrosoftAuthUrl, microsoftConfigured } from '@/lib/microsoft'
import { getCurrentUserId } from '@/lib/session-helpers'

export const dynamic = 'force-dynamic'

export async function GET() {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  if (!microsoftConfigured()) {
    return NextResponse.json(
      { error: 'Microsoft OAuth is not configured on the server. Ask an administrator to set MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET.' },
      { status: 400 },
    )
  }

  return NextResponse.json({ url: getMicrosoftAuthUrl(userId) })
}
