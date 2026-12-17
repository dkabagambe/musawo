/**
 * /admin/messages
 *
 * The Admin can message instructors and her students, and receive messages.
 */

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import PageHeader from "@/components/ui/PageHeader";
import AdminMessagesClient from "./AdminMessagesClient";

export const dynamic = "force-dynamic";

export const metadata = { title: "Messages - Admin" };

export default async function AdminMessagesPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "messaging.students.own"))
    redirect("/403");

  // Get instructors and students the Admin can message
  const [instructors, students] = await Promise.all([
    db.user.findMany({
      where: { role: "INSTRUCTOR", status: "ACTIVE" },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    }),
    db.user.findMany({
      where: { role: "STUDENT", status: "ACTIVE" },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <main className="p-8">
      <PageHeader
        title="Messages"
        subtitle="Send and receive direct messages"
      />
      <div className="mt-8">
        <AdminMessagesClient
          instructors={instructors}
          students={students}
        />
      </div>
    </main>
  );
}
