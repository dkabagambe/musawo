import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  // PENDING_ACCEPTANCE and DETAILS_DISPUTED accounts should have no password hash
  // (they can't log in until they accept/resolve)
  const specialAccounts = [
    "student.waiting@example.com",
    "student.waiting2@example.com",
    "student.disputed@example.com",
  ];
  
  for (const email of specialAccounts) {
    const result = await db.user.updateMany({
      where: { email },
      data: { passwordHash: null }
    });
    if (result.count > 0) {
      console.log(`✓ Cleared password hash for ${email}`);
    }
  }
  
  console.log("\nDone! Special-state accounts have no password hash.");
  await db.$disconnect();
}

main();
