import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Get email from command line argument
  const userEmail = process.argv[2];

  if (!userEmail) {
    console.log("\n❌ Usage: npx tsx scripts/reset-user-dashboard.ts <user-email>");
    console.log("\nExample:");
    console.log("  npx tsx scripts/reset-user-dashboard.ts tutor@mtc.ac.ug");
    process.exit(1);
  }

  // Find the user
  const user = await prisma.user.findFirst({
    where: { email: userEmail },
    select: { id: true, name: true, email: true, role: true },
  });

  if (!user) {
    console.log(`\n❌ User not found: ${userEmail}`);
    process.exit(1);
  }

  console.log("\n=== RESETTING DASHBOARD FOR ===");
  console.log(user);

  // Check current preferences
  const beforeCount = await prisma.dashboardWidgetPreference.count({
    where: { userId: user.id },
  });

  console.log(`\nCurrent preferences: ${beforeCount}`);

  if (beforeCount === 0) {
    console.log(`\n${user.name} already has default dashboard settings (no custom preferences)`);
    return;
  }

  // Show what will be deleted
  const prefs = await prisma.dashboardWidgetPreference.findMany({
    where: { userId: user.id },
    orderBy: [{ tab: "asc" }, { position: "asc" }],
  });

  console.log("\nPreferences to be deleted:");
  prefs.forEach((pref) => {
    console.log(
      `  ${pref.tab.padEnd(15)} | ${pref.widgetId.padEnd(30)} | col:${pref.column} pos:${pref.position} visible:${pref.visible}`
    );
  });

  // Delete all preferences
  const result = await prisma.dashboardWidgetPreference.deleteMany({
    where: { userId: user.id },
  });

  console.log(`\n✅ Deleted ${result.count} dashboard widget preferences`);
  console.log(`${user.name}'s dashboard will now use default widget layout and order`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
