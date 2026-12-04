import { Prisma } from "@prisma/client";
import { loadEnvConfig } from "@next/env";
import { db } from "../src/lib/db";

loadEnvConfig(process.cwd());

const REAL_ACCOUNT_EMAILS = [
  "director@mtc.ac.ug",
  "principal@mtc.ac.ug",
  "admin@mtc.ac.ug",
  "itadmin@mtc.ac.ug",
  "tutor@mtc.ac.ug",
  "tutor1@mtc.ac.ug",
  "student1@mtc.ac.ug",
  "student2@mtc.ac.ug",
  "student3@mtc.ac.ug",
  "student4@mtc.ac.ug",
  "student5@mtc.ac.ug",
];

const LEGACY_DEMO_EMAILS = [
  "registrar@mtc.ac.ug",
  "tutor2@mtc.ac.ug",
  "tutor3@mtc.ac.ug",
];

async function deleteByIds(
  tx: Prisma.TransactionClient,
  table: string,
  column: string,
  ids: string[],
): Promise<number> {
  if (ids.length === 0) return 0;

  const placeholders = ids.map((_, index) => `$${index + 1}`).join(", ");
  return tx.$executeRawUnsafe(
    `DELETE FROM "${table}" WHERE "${column}" IN (${placeholders})`,
    ...ids,
  );
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl || !new URL(databaseUrl).hostname.endsWith(".neon.tech")) {
    throw new Error("Refusing to run: expected the configured Neon database.");
  }
  if (process.env.CONFIRM_DEMO_ACCOUNT_REMOVAL !== "yes") {
    throw new Error(
      "Confirmation required. Set CONFIRM_DEMO_ACCOUNT_REMOVAL=yes to remove synthetic accounts and their linked data.",
    );
  }

  const result = await db.$transaction(
    async (tx) => {
      const targets = await tx.user.findMany({
        where: {
          OR: [
            { email: { endsWith: "@example.com" } },
            { email: { in: LEGACY_DEMO_EMAILS } },
          ],
        },
        select: { id: true, email: true },
      });
      const protectedTargets = targets.filter((user) =>
        user.email !== null && REAL_ACCOUNT_EMAILS.includes(user.email),
      );
      if (protectedTargets.length > 0) {
        throw new Error("Refusing to delete a configured real mailbox.");
      }

      if (targets.length === 0) {
        return { accountsDeleted: 0, linkedRecordsDeleted: {} };
      }

      const userIds = targets.map((user) => user.id);
      const preservedBefore = await tx.user.count({
        where: { email: { in: REAL_ACCOUNT_EMAILS } },
      });
      const realTutor = await tx.user.findUnique({
        where: { email: "tutor@mtc.ac.ug" },
        select: { id: true },
      });
      if (!realTutor) {
        throw new Error("Refusing to delete without the real tutor account.");
      }

      const reassignedCourses = await tx.course.updateMany({
        where: { tutorId: { in: userIds } },
        data: { tutorId: realTutor.id },
      });
      const enrolments = await tx.enrolment.findMany({
        where: { userId: { in: userIds } },
        select: { id: true },
      });
      const certificates = await tx.certificate.findMany({
        where: { userId: { in: userIds } },
        select: { id: true },
      });
      const forumThreads = await tx.forumThread.findMany({
        where: { authorId: { in: userIds } },
        select: { id: true },
      });
      const enrolmentIds = enrolments.map((item) => item.id);
      const certificateIds = certificates.map((item) => item.id);
      const forumThreadIds = forumThreads.map((item) => item.id);

      const linkedRecordsDeleted: Record<string, number> = {
        forumReplies:
          (await deleteByIds(tx, "forum_replies", "authorId", userIds)) +
          (await deleteByIds(
            tx,
            "forum_replies",
            "threadId",
            forumThreadIds,
          )),
        certificateVerifications: await deleteByIds(
          tx,
          "cert_verifications",
          "certificateId",
          certificateIds,
        ),
        certificates: await deleteByIds(
          tx,
          "certificates",
          "id",
          certificateIds,
        ),
        ledgerEntries: await deleteByIds(
          tx,
          "ledger_entries",
          "enrolmentId",
          enrolmentIds,
        ),
        payments: await deleteByIds(
          tx,
          "payments",
          "enrolmentId",
          enrolmentIds,
        ),
      };

      linkedRecordsDeleted.manualPaymentClaims =
        (await deleteByIds(
          tx,
          "manual_payment_claims",
          "claimantId",
          userIds,
        )) +
        (await deleteByIds(
          tx,
          "manual_payment_claims",
          "enrolmentId",
          enrolmentIds,
        ));
      linkedRecordsDeleted.enrolments = await deleteByIds(
        tx,
        "enrolments",
        "id",
        enrolmentIds,
      );

      const userOwnedTables = [
        ["announcements", "authorId"],
        ["approval_requests", "initiatorId"],
        ["assignment_submissions", "userId"],
        ["board_documents", "authorId"],
        ["break_glass_grants", "requesterId"],
        ["calendar_events", "createdById"],
        ["class_presentations", "uploadedBy"],
        ["exam_attempts", "userId"],
        ["forum_threads", "authorId"],
        ["leave_requests", "userId"],
        ["live_classes", "tutorId"],
        ["resources", "uploadedBy"],
        ["short_answer_reviews", "tutorId"],
        ["staff_invites", "createdById"],
        ["statement_imports", "uploadedById"],
        ["student_documents", "uploadedById"],
        ["support_replies", "authorId"],
        ["support_tickets", "userId"],
      ] as const;

      for (const [table, column] of userOwnedTables) {
        linkedRecordsDeleted[table] = await deleteByIds(
          tx,
          table,
          column,
          userIds,
        );
      }

      const deleted = await tx.user.deleteMany({
        where: { id: { in: userIds } },
      });
      const remaining = await tx.user.count({
        where: {
          OR: [
            { email: { endsWith: "@example.com" } },
            { email: { in: LEGACY_DEMO_EMAILS } },
          ],
        },
      });
      const preservedAfter = await tx.user.count({
        where: { email: { in: REAL_ACCOUNT_EMAILS } },
      });

      if (
        deleted.count !== targets.length ||
        remaining !== 0 ||
        preservedBefore !== preservedAfter
      ) {
        throw new Error("Post-delete verification failed; transaction rolled back.");
      }

      return {
        accountsDeleted: deleted.count,
        linkedRecordsDeleted,
        courseInstructorAssignmentsReassigned: reassignedCourses.count,
        protectedAccountsPreserved: preservedAfter,
      };
    },
    { maxWait: 15_000, timeout: 120_000 },
  );

  console.log(JSON.stringify(result, null, 2));
}

main()
  .catch((error) => {
    console.error("Synthetic account cleanup failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
