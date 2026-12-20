import { prisma } from './db'

export const TRIAL_DAYS = 30
export const SUBSCRIPTION_DAYS = 30
export const SUBSCRIPTION_PRICE_CENTS = 999
export const SUBSCRIPTION_CURRENCY = 'EUR'

export type AccessStatus = 'trialing' | 'active' | 'expired'

export type Access = {
  status: AccessStatus
  allowed: boolean
  daysLeft: number
  trialEndsAt: Date | null
  paidUntil: Date | null
}

const DAY_MS = 24 * 60 * 60 * 1000

export function daysBetween(from: Date, to: Date): number {
  return Math.max(0, Math.ceil((to.getTime() - from.getTime()) / DAY_MS))
}

export function trialEndFor(createdAt: Date): Date {
  return new Date(createdAt.getTime() + TRIAL_DAYS * DAY_MS)
}

export function computeAccess(user: {
  createdAt: Date
  trialEndsAt: Date | null
  subscriptionPaidUntil: Date | null
}): Access {
  const now = new Date()
  const paidUntil = user.subscriptionPaidUntil
  if (paidUntil && paidUntil.getTime() > now.getTime()) {
    return {
      status: 'active',
      allowed: true,
      daysLeft: daysBetween(now, paidUntil),
      trialEndsAt: user.trialEndsAt,
      paidUntil,
    }
  }
  const trialEndsAt = user.trialEndsAt ?? trialEndFor(user.createdAt)
  if (trialEndsAt.getTime() > now.getTime()) {
    return {
      status: 'trialing',
      allowed: true,
      daysLeft: daysBetween(now, trialEndsAt),
      trialEndsAt,
      paidUntil,
    }
  }
  return { status: 'expired', allowed: false, daysLeft: 0, trialEndsAt, paidUntil }
}

export async function getAccess(userId: string): Promise<Access> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { createdAt: true, trialEndsAt: true, subscriptionPaidUntil: true },
  })
  if (!user) {
    return { status: 'expired', allowed: false, daysLeft: 0, trialEndsAt: null, paidUntil: null }
  }
  return computeAccess(user)
}

export function formatMoney(cents: number): string {
  return `${(cents / 100).toFixed(2)} €`
}

export async function accessDenied(userId: string): Promise<boolean> {
  const access = await getAccess(userId)
  return !access.allowed
}
