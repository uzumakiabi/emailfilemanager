import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const email = (process.argv[2] ?? process.env.ADMIN_EMAIL ?? '').trim().toLowerCase()

  if (!email) {
    console.error('Usage: npm run make:admin -- <email>')
    process.exit(1)
  }

  const user = await prisma.user.findFirst({
    where: { email: { equals: email, mode: 'insensitive' } },
    select: { id: true, email: true, isAdmin: true },
  })

  if (!user) {
    console.error(`No account found for ${email}.`)
    console.error('Sign up with that address first, then run this again.')
    process.exit(1)
  }

  if (user.isAdmin) {
    console.log(`${user.email} is already an admin. Nothing to do.`)
    return
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { isAdmin: true },
  })

  console.log(`${user.email} is now an admin. Open /admin to use it.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
