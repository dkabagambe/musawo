/**
 * Set all users without a theme preference to "light" (the new default)
 * Run with: npx tsx scripts/set-default-theme.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Setting default theme to 'light' for all users...");
  
  const result = await prisma.user.updateMany({
    where: {
      OR: [
        { themePreference: null },
        { themePreference: "system" }
      ]
    },
    data: {
      themePreference: "light"
    }
  });

  console.log(`✅ Updated ${result.count} users to have 'light' theme`);
}

main()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
