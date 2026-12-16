-- CreateEnum
CREATE TYPE "NotificationStatus" AS ENUM ('UNREAD', 'READ', 'RESOLVED');

-- AlterTable notifications: Add new columns
ALTER TABLE "notifications" ADD COLUMN "entityType" TEXT;
ALTER TABLE "notifications" ADD COLUMN "entityId" TEXT;
ALTER TABLE "notifications" ADD COLUMN "href" TEXT;
ALTER TABLE "notifications" ADD COLUMN "status" "NotificationStatus" NOT NULL DEFAULT 'UNREAD';
ALTER TABLE "notifications" ADD COLUMN "resolvedAt" TIMESTAMP(3);

-- CreateTable approval_views
CREATE TABLE "approval_views" (
    "id" TEXT NOT NULL,
    "approvalId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "viewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "approval_views_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "notifications_userId_channel_status_idx" ON "notifications"("userId", "channel", "status");

-- CreateIndex
CREATE INDEX "notifications_userId_entityType_entityId_idx" ON "notifications"("userId", "entityType", "entityId");

-- CreateIndex
CREATE INDEX "notifications_entityType_entityId_idx" ON "notifications"("entityType", "entityId");

-- CreateIndex
CREATE UNIQUE INDEX "approval_views_approvalId_userId_key" ON "approval_views"("approvalId", "userId");

-- CreateIndex
CREATE INDEX "approval_views_approvalId_idx" ON "approval_views"("approvalId");

-- CreateIndex
CREATE INDEX "approval_views_userId_idx" ON "approval_views"("userId");

-- AddForeignKey
ALTER TABLE "approval_views" ADD CONSTRAINT "approval_views_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Data migration: Set existing notifications to UNREAD status (default will handle new ones)
-- Existing readAt = null means UNREAD, readAt != null means READ
UPDATE "notifications" SET "status" = 'READ' WHERE "readAt" IS NOT NULL;
UPDATE "notifications" SET "status" = 'UNREAD' WHERE "readAt" IS NULL;
