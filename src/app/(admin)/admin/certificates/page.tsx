import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";

export const metadata = { title: "Certificate Lists - Admin" };
export const dynamic = "force-dynamic";

export default async function AdminCertificatesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!can(session.user.role, "certificates.view")) redirect("/403");

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-portal-text mb-2">Certificate Lists</h1>
        <p className="text-[14px] text-portal-muted">
          Students who meet all requirements for certificate issuance
        </p>
      </div>

      <div className="bg-white rounded-xl border border-portal-card-border shadow-sm p-6">
        <p className="text-[14px] text-portal-text mb-4">
          List students who meet every requirement: lessons complete, exams passed,
          practicals signed, log book signed, attendance met, fees at 100 percent.
          Prepare the list for the Principal, who requests issuance from the Director.
        </p>
        <p className="text-[14px] text-portal-muted">
          Full implementation in A5.
        </p>
      </div>
    </div>
  );
}
