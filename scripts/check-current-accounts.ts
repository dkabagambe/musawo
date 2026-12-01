import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("\n=== Current Accounts in Database ===\n");
  
  const users = await prisma.user.findMany({
    where: {
      role: { in: ["DIRECTOR", "PRINCIPAL", "ADMIN", "SYSTEM_IT", "INSTRUCTOR", "STUDENT"] }
    },
    select: {
      email: true,
      name: true,
      role: true,
      status: true,
      emailVerified: true,
    },
    orderBy: [{ role: "asc" }, { email: "asc" }]
  });

  console.log(`Total accounts: ${users.length}\n`);
  
  for (const user of users) {
    const verified = user.emailVerified ? "✓" : "✗";
    const email = user.email || "NO EMAIL";
    console.log(`${verified} ${user.role.padEnd(12)} ${email.padEnd(35)} ${user.name} (${user.status})`);
  }
  
  await prisma.$disconnect();
}

main();
