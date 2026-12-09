import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Check if Prisma client has the correct schema
export async function GET() {
  try {
    // Try to query StorageCleanupJob to verify the model exists
    const jobCount = await db.$queryRaw<Array<{ count: bigint }>>`
      SELECT COUNT(*) as count FROM storage_cleanup_jobs
    `.catch(() => null);

    // Check if LiveClass has durationMin field
    const classCheck = await db.liveClass.findFirst({
      select: { id: true, durationMin: true },
      where: { id: "test" }
    }).catch((e: Error) => ({ error: e.message }));

    // Check if ShortAnswerReview has reviewedAt field
    const reviewCheck = await db.shortAnswerReview.findFirst({
      select: { id: true, reviewedAt: true },
      where: { id: "test" }
    }).catch((e: Error) => ({ error: e.message }));

    return NextResponse.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      checks: {
        storageCleanupJob: jobCount ? "✅ Table exists" : "❌ Table missing",
        liveClassDurationMin: classCheck && !('error' in classCheck) ? "✅ Field exists" : "❌ Field issue",
        shortAnswerReviewReviewedAt: reviewCheck && !('error' in reviewCheck) ? "✅ Field exists" : "❌ Field issue",
      },
      prismaVersion: "5.22.0",
      schemaGenerated: "Fresh build with cache bust"
    });
  } catch (error) {
    return NextResponse.json({
      status: "error",
      error: error instanceof Error ? error.message : "Unknown error",
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
