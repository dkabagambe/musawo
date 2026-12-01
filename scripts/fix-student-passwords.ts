import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const db = new PrismaClient();
const DEMO_PW = "Demo1234!";
const BCRYPT_SALT_ROUNDS = 10;

async function main() {
  const hashedPw = await hash(DEMO_PW, BCRYPT_SALT_ROUNDS);
  
  const studentEmails = [
    "student.new@example.com",
    "student.pending@example.com",
    "student.25@example.com",
    "student.50@example.com",
    "student.75@example.com",
    "student.full@example.com",
    "student.overdue@example.com",
    "student.completed@example.com",
    "student.waiting@example.com",
    "student.waiting2@example.com",
    "student.disputed@example.com",
  ];
  
  for (const email of studentEmails) {
    const result = await db.user.updateMany({
      where: { email },
      data: { passwordHash: hashedPw }
    });
    if (result.count > 0) {
      console.log(`✓ Updated ${email}`);
    }
  }
  
  console.log("\nDone! All student passwords updated to bcrypt.");
  await db.$disconnect();
}

main();
