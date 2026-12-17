import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * GET /api/notifications/unread-count
 * Returns the number of unread IN_APP notifications for the current user.
 */
export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const count = await db.notification.count({
    where: {
      userId: session.user.id,
      channel: "IN_APP",
      readAt: null, // Only count notifications that haven't been read yet
    },
  });

  return NextResponse.json(
    { count },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
