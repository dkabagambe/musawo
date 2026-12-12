#!/usr/bin/env tsx
/**
 * Script to identify and optionally delete overlapping classes
 * 
 * Two classes overlap if they:
 * 1. Are for the same tutor (or same venue)
 * 2. Have overlapping time ranges: startA < endB AND endA > startB
 * 3. Both have status SCHEDULED, LIVE, or RESCHEDULED
 */

import { db } from "@/lib/db";

interface ClassWithEnd {
  id: string;
  title: string;
  tutorId: string;
  venue: string | null;
  scheduledAt: Date;
  durationMin: number;
  status: string;
  endTime: number; // computed
  courseTitle: string;
}

function checkOverlap(a: ClassWithEnd, b: ClassWithEnd): boolean {
  const aStart = a.scheduledAt.getTime();
  const aEnd = a.endTime;
  const bStart = b.scheduledAt.getTime();
  const bEnd = b.endTime;
  
  // Two time ranges overlap if: startA < endB AND endA > startB
  return aStart < bEnd && aEnd > bStart;
}

async function main() {
  const dryRun = !process.argv.includes("--delete");
  
  console.log("🔍 Fetching all active classes...\n");
  
  // Fetch all SCHEDULED, LIVE, and RESCHEDULED classes
  const classes = await db.liveClass.findMany({
    where: {
      status: { in: ["SCHEDULED", "LIVE", "RESCHEDULED"] },
    },
    select: {
      id: true,
      title: true,
      tutorId: true,
      venue: true,
      scheduledAt: true,
      durationMin: true,
      status: true,
      course: {
        select: { title: true },
      },
    },
    orderBy: { scheduledAt: "asc" },
  });

  // Compute end times
  const classesWithEnd: ClassWithEnd[] = classes.map((c) => ({
    ...c,
    endTime: c.scheduledAt.getTime() + c.durationMin * 60_000,
    courseTitle: c.course.title,
  }));

  console.log(`Found ${classesWithEnd.length} active classes\n`);

  // Find all overlaps
  const overlaps: Array<{ a: ClassWithEnd; b: ClassWithEnd; reason: string }> = [];
  
  for (let i = 0; i < classesWithEnd.length; i++) {
    for (let j = i + 1; j < classesWithEnd.length; j++) {
      const a = classesWithEnd[i]!;
      const b = classesWithEnd[j]!;
      
      if (!checkOverlap(a, b)) continue;
      
      // Determine reason for overlap
      let reason = "";
      if (a.tutorId === b.tutorId) {
        reason = "Same tutor";
      }
      if (a.venue && b.venue && a.venue === b.venue) {
        reason = reason ? `${reason} + Same venue` : "Same venue";
      }
      
      if (reason) {
        overlaps.push({ a, b, reason });
      }
    }
  }

  if (overlaps.length === 0) {
    console.log("✅ No overlapping classes found!");
    return;
  }

  console.log(`⚠️  Found ${overlaps.length} overlapping class pair(s):\n`);

  // Group overlaps by date for clearer output
  const byDate = new Map<string, typeof overlaps>();
  for (const overlap of overlaps) {
    const dateKey = overlap.a.scheduledAt.toDateString();
    if (!byDate.has(dateKey)) byDate.set(dateKey, []);
    byDate.get(dateKey)!.push(overlap);
  }

  const classesToDelete = new Set<string>();

  for (const [date, dayOverlaps] of Array.from(byDate.entries())) {
    console.log(`📅 ${date}`);
    console.log("─".repeat(80));
    
    for (const { a, b, reason } of dayOverlaps) {
      const aTime = `${a.scheduledAt.toLocaleTimeString("en-UG", { hour: "2-digit", minute: "2-digit" })} - ${new Date(a.endTime).toLocaleTimeString("en-UG", { hour: "2-digit", minute: "2-digit" })}`;
      const bTime = `${b.scheduledAt.toLocaleTimeString("en-UG", { hour: "2-digit", minute: "2-digit" })} - ${new Date(b.endTime).toLocaleTimeString("en-UG", { hour: "2-digit", minute: "2-digit" })}`;
      
      console.log(`\n🔴 OVERLAP (${reason}):`);
      console.log(`   Class A: "${a.title}" (${a.courseTitle})`);
      console.log(`            ${aTime} - ${a.status}`);
      console.log(`            ID: ${a.id}`);
      console.log(`   Class B: "${b.title}" (${b.courseTitle})`);
      console.log(`            ${bTime} - ${b.status}`);
      console.log(`            ID: ${b.id}`);
      
      // For deletion, prefer to keep LIVE classes, then RESCHEDULED, then SCHEDULED
      // If same status, keep the one scheduled earlier (older one)
      let toDelete: ClassWithEnd;
      if (a.status === "LIVE") {
        toDelete = b;
      } else if (b.status === "LIVE") {
        toDelete = a;
      } else if (a.status === "RESCHEDULED" && b.status === "SCHEDULED") {
        toDelete = b;
      } else if (b.status === "RESCHEDULED" && a.status === "SCHEDULED") {
        toDelete = a;
      } else {
        // Same status - keep the older one
        toDelete = a.scheduledAt < b.scheduledAt ? b : a;
      }
      
      classesToDelete.add(toDelete.id);
      console.log(`   ➜ Would delete: "${toDelete.title}" (${toDelete.id})`);
    }
    console.log();
  }

  console.log("─".repeat(80));
  console.log(`\n📊 Summary: ${classesToDelete.size} class(es) to delete\n`);

  if (dryRun) {
    console.log("ℹ️  DRY RUN MODE - No classes were deleted");
    console.log("   Run with --delete flag to actually delete these classes");
  } else {
    console.log("⚠️  DELETING CLASSES...\n");
    
    for (const id of classesToDelete) {
      const cls = classesWithEnd.find((c) => c.id === id);
      if (!cls) continue;
      
      try {
        await db.liveClass.delete({ where: { id } });
        console.log(`✓ Deleted: "${cls.title}" (${id})`);
      } catch (err) {
        console.error(`✗ Failed to delete ${id}:`, err);
      }
    }
    
    console.log(`\n✅ Deleted ${classesToDelete.size} overlapping class(es)`);
  }
}

main()
  .then(() => {
    console.log("\n✨ Done");
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Error:", err);
    process.exit(1);
  });
