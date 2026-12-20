import { PrismaClient } from '@prisma/client'
import { TRIAL_DAYS } from '../lib/access'

const prisma = new PrismaClient()

const DAY_MS = 24 * 60 * 60 * 1000

async function main() {
  const now = new Date()
  const trialEndsAt = new Date(now.getTime() + TRIAL_DAYS * DAY_MS)

  const pending = await prisma.user.findMany({
    where: {
      trialEndsAt: null,
      OR: [{ subscriptionPaidUntil: null }, { subscriptionPaidUntil: { lte: now } }],
    },
    select: { id: true, email: true, createdAt: true },
  })

  if (pending.length === 0) {
    console.log('No accounts need a trial backfill.')
    return
  }

  for (const user of pending) {
    await prisma.user.update({
      where: { id: user.id },
      data: { trialEndsAt, subscriptionStatus: 'trialing' },
    })
    console.log(`Backfilled ${user.email} (created ${user.createdAt.toISOString()}) -> trial ends ${trialEndsAt.toISOString()}`)
  }

  console.log(`Done. ${pending.length} account(s) now have a ${TRIAL_DAYS}-day trial.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
