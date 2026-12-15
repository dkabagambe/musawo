import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  const all = await db.liveClass.findMany({
    where: { status: "COMPLETED" },
    select: { id: true, title: true, status: true, scheduledAt: true, updatedAt: true, course: { select: { title: true } } },
    orderBy: { updatedAt: "desc" },
    take: 10,
  });
  console.log("Recent COMPLETED classes:");
  all.forEach(c => console.log(`  ${c.id} | ${c.title} | ${c.course.title} | scheduled: ${c.scheduledAt} | updated: ${c.updatedAt}`));

  // Reset the two stuck classes - match by title keywords
  const stuck = all.filter(c => 
    c.title.includes("Basic Human Body") || 
    c.title.includes("Care of Older Persons") ||
    c.title.includes("BHC 102") ||
    c.title.includes("MHC 202")
  );

  if (stuck.length > 0) {
    for (const cls of stuck) {
      await db.liveClass.update({ where: { id: cls.id }, data: { status: "SCHEDULED" } });
      console.log(`✓ Reset to SCHEDULED: ${cls.title}`);
    }
  } else {
    console.log("\nNo matching classes found by title. Reset ALL recent COMPLETED? Edit the script to confirm.");
  }
}

main().catch(console.error).finally(() => db.$disconnect());
