import { PrismaClient } from "@prisma/client";
import { compare } from "bcryptjs";

const db = new PrismaClient();
const DEMO_PW = "Demo1234!";

async function main() {
  const users = await db.user.findMany({
    where: {
      email: {
        in: [
          "director@mtc.ac.ug",
          "student.full@example.com",
          "student.new@example.com"
        ]
      }
    },
    select: { email: true, passwordHash: true }
  });
  
  for (const user of users) {
    if (!user.passwordHash) {
      console.log(`${user.email}: NO HASH`);
      continue;
    }
    const ok = await compare(DEMO_PW, user.passwordHash);
    console.log(`${user.email}: ${ok ? "✓ PASS" : "✗ FAIL"} (hash: ${user.passwordHash.substring(0, 20)}...)`);
  }
  
  await db.$disconnect();
}

main();
