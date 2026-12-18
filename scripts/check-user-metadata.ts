import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const tutorEmails = [
    "tutor@mtc.ac.ug", // Joel
    "tutor1@mtc.ac.ug", // Angella
    "shanitah.tutor@mtc.ac.ug", // Shanitah
    "mathias.tutor@mtc.ac.ug", // Mathias
  ];

  console.log("\n=== USER METADATA COMPARISON ===\n");

  for (const email of tutorEmails) {
    const user = await prisma.user.findFirst({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        professionalTitle: true,
        avatarUrl: true,
        themePreference: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      console.log(`${email} - NOT FOUND\n`);
      continue;
    }

    console.log(`${user.name} (${email})`);
    console.log(`  ID: ${user.id}`);
    console.log(`  Role: ${user.role}`);
    console.log(`  Status: ${user.status}`);
    console.log(`  Professional Title: ${user.professionalTitle || "none"}`);
    console.log(`  Avatar URL: ${user.avatarUrl || "none"}`);
    console.log(`  Theme: ${user.themePreference}`);
    console.log(`  Created: ${user.createdAt.toISOString()}`);
    console.log(`  Updated: ${user.updatedAt.toISOString()}`);

    // Check for any user-specific settings that might affect UI
    const sessions = await prisma.session.count({
      where: { userId: user.id },
    });
    console.log(`  Active Sessions: ${sessions}`);

    console.log("\n");
  }

  // Check if there are any system logs related to Joel's dashboard
  const joelUser = await prisma.user.findFirst({
    where: { email: "tutor@mtc.ac.ug" },
  });

  if (joelUser) {
    console.log("=== RECENT SYSTEM LOGS FOR JOEL ===\n");
    
    const logs = await prisma.systemLog.findMany({
      where: {
        OR: [
          { source: "dashboard-widget" },
          { message: { contains: joelUser.id } },
          { message: { contains: "Joel" } },
          { message: { contains: "tutor@mtc.ac.ug" } },
        ],
      },
      orderBy: { timestamp: "desc" },
      take: 10,
      select: {
        level: true,
        source: true,
        message: true,
        timestamp: true,
        metadata: true,
      },
    });

    if (logs.length > 0) {
      logs.forEach((log) => {
        console.log(`[${log.level}] ${log.timestamp.toISOString()}`);
        console.log(`  Source: ${log.source}`);
        console.log(`  Message: ${log.message}`);
        if (log.metadata) {
          console.log(`  Metadata: ${JSON.stringify(log.metadata, null, 2)}`);
        }
        console.log("");
      });
    } else {
      console.log("No dashboard-related errors found for Joel.\n");
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
