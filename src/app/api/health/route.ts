import { NextResponse } from "next/server";

// Simple health check endpoint that shows the build timestamp
export async function GET() {
  return NextResponse.json({
    status: "ok",
    buildTime: new Date().toISOString(),
    version: "2026-12-09-20-25-UTC-cache-bust",
    fixes: [
      "durationMin field fix",
      "reviewedAt field fix", 
      "staff.edit permission",
      "StorageCleanupJob model",
      "Aggressive cache clearing"
    ]
  });
}
