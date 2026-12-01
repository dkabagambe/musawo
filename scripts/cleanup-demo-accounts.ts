import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("\n=== Cleaning up demo @example.com accounts ===\n");
  
  // Delete all @example.com accounts
  const result = await prisma.user.deleteMany({
    where: {
      email: {
        endsWith: "@example.com"
      }
    }
  });
  
  console.log(`✓ Deleted ${result.count} demo accounts\n`);
  
  // Show remaining accounts
  const remaining = await prisma.user.findMany({
    where: {
      role: { in: ["DIRECTOR", "PRINCIPAL", "ADMIN", "SYSTEM_IT", "INSTRUCTOR", "STUDENT"] }
    },
    select: { email: true, name: true, role: true },
    orderBy: [{ role: "asc" }, { email: "asc" }]
  });
  
  console.log("=== Remaining accounts ===\n");
  for (const user of remaining) {
    console.log(`${user.role.padEnd(12)} ${(user.email || "NO EMAIL").padEnd(30)} ${user.name}`);
  }
  
  await prisma.$disconnect();
}

main();
