// Seed demo login data (auth accounts). Passwords/sessions are still a stub —
// this only creates the `User` records you'll later authenticate against.
import { prisma } from "@qagela/db";

const demoUsers = [
  "demo@qagela.co.za",
  "maker@qagela.co.za",
  "taker@qagela.co.za",
];

async function main() {
  for (const email of demoUsers) {
    await prisma.user.upsert({ where: { email }, update: {}, create: { email } });
  }
  console.log(`Seeded ${demoUsers.length} demo login users:`);
  for (const email of demoUsers) console.log(`  - ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());