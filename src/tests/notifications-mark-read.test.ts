import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  notification: {
    count: vi.fn(),
    findFirst: vi.fn(),
    findMany: vi.fn(),
    updateMany: vi.fn(),
  },
}));

vi.mock("@/lib/auth/server", () => ({ auth: mocks.auth }));
vi.mock("@/lib/db", () => ({ db: { notification: mocks.notification } }));

import { NextRequest } from "next/server";
import { POST } from "@/app/api/notifications/mark-read/route";

function request(body: unknown) {
  return new NextRequest("http://localhost/api/notifications/mark-read", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/notifications/mark-read", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.mockResolvedValue({ user: { id: "user-1" } });
    mocks.notification.updateMany.mockResolvedValue({ count: 2 });
    mocks.notification.count.mockResolvedValue(3);
  });

  it("limits type reads to the current user's unread in-app notifications", async () => {
    const response = await POST(request({ type: "ANNOUNCEMENT" }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ updated: 2, unreadCount: 3 });
    expect(mocks.notification.updateMany).toHaveBeenCalledWith({
      where: {
        userId: "user-1",
        channel: "IN_APP",
        readAt: null,
        type: "ANNOUNCEMENT",
      },
      data: { readAt: expect.any(Date) },
    });
  });

  it("only updates notifications linked to the requested announcement", async () => {
    mocks.notification.findMany.mockResolvedValue([
      { id: "matching", metadata: { announcementId: "announcement-1" } },
      { id: "similar", metadata: { announcementId: "announcement-10" } },
    ]);

    const response = await POST(request({
      types: ["ANNOUNCEMENT", "COURSE_ANNOUNCEMENT"],
      announcementId: "announcement-1",
    }));

    expect(response.status).toBe(200);
    expect(mocks.notification.updateMany).toHaveBeenCalledWith({
      where: {
        userId: "user-1",
        channel: "IN_APP",
        readAt: null,
        id: { in: ["matching"] },
        type: { in: ["ANNOUNCEMENT", "COURSE_ANNOUNCEMENT"] },
      },
      data: { readAt: expect.any(Date) },
    });
  });

  it("rejects ambiguous read filters", async () => {
    const response = await POST(request({ id: "notification-1", type: "ANNOUNCEMENT" }));

    expect(response.status).toBe(400);
    expect(mocks.notification.updateMany).not.toHaveBeenCalled();
  });
});
