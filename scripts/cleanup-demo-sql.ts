import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("\n=== Cleaning up demo @example.com accounts with SQL ===\n");
  
  // Use raw SQL to delete with CASCADE
  const result = await prisma.$executeRaw`
    DELETE FROM users 
    WHERE email LIKE '%@example.com'
  `;
  
  console.log(`✓ Deleted ${result} demo accounts\n`);
  
  // Show remaining accounts
  const remaining = await prisma.user.findMany({
    where: {
      role: { in: ["DIRECTOR", "PRINCIPAL", "ADMIN", "SYSTEM_IT", "INSTRUCTOR", "STUDENT"] }
    },
    select: { email: true, name: true, role: true },
    orderBy: [{ role: "asc" }, { email: "asc" }]
  });
  
  console.log("=== Remaining Presentation Accounts ===\n");
  for (const user of remaining) {
    console.log(`${user.role.padEnd(12)} ${(user.email || "NO EMAIL").padEnd(30)} ${user.name}`);
  }
  console.log(`\nTotal: ${remaining.length} accounts`);
  
  await prisma.$disconnect();
}

main();
