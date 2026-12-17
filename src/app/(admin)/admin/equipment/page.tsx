import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import PageHeader from "@/components/ui/PageHeader";
import EquipmentRequestForm from "./EquipmentRequestForm";
export const dynamic = "force-dynamic";


export const metadata = { title: "Equipment - Admin" };

export default async function AdminEquipmentPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "equipment.manage"))
    redirect("/403");

  // Load practical sessions with equipment, ordered by upcoming first
  const practicals = await db.practicalSession.findMany({
    orderBy: { startsAt: "asc" },
    take: 50,
    include: {
      venue: { select: { name: true } },
      equipment: {
        orderBy: { name: "asc" },
      },
    },
  });

  // Pending equipment approval requests submitted by Admin
  const pendingRequests = await db.approvalRequest.findMany({
    where: {
      type: "EQUIPMENT_REQUEST",
      initiatorId: session.user.id,
      status: { in: ["SUBMITTED", "IN_REVIEW"] },
    },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: {
      reviewer: { select: { name: true } },
    },
  });

  return (
    <div className="p-8">
      <PageHeader
        title="Skills Lab Equipment"
        subtitle="Preparation checklist for practical sessions. Submit requests for Principal approval."
      />

      {/* Pending approval requests */}
      {pendingRequests.length > 0 && (
        <div className="bg-white rounded-xl border border-portal-card-border border-l-4 border-l-yellow-500 shadow-sm p-6 mb-8">
          <h2 className="text-[15px] font-semibold text-portal-text mb-4">Pending Equipment Requests</h2>
          <div className="space-y-3">
            {pendingRequests.map((r) => (
              <div key={r.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4 pb-3 border-b border-portal-card-border last:border-0 last:pb-0">
                <p className="text-[14px] text-portal-text line-clamp-2 flex-1">{r.reason}</p>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    {r.status === "IN_REVIEW" ? "With Principal" : "Submitted"}
                  </span>
                  <span className="text-[13px] text-portal-muted whitespace-nowrap">
                    {new Date(r.createdAt).toLocaleDateString("en-UG")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Submit new request */}
      <div className="bg-white rounded-xl border border-portal-card-border shadow-sm p-6 mb-8">
        <h2 className="text-[15px] font-semibold text-portal-text mb-3">Submit Equipment Request</h2>
        <p className="text-[14px] text-portal-muted mb-5">
          Prepare an equipment request for a practical session. The Principal will approve it before procurement.
        </p>
        <EquipmentRequestForm
          practicals={practicals.map((p) => ({
            id: p.id,
            title: p.title,
            venue: p.venue.name,
            startsAt: p.startsAt.toISOString(),
            equipment: p.equipment.map((e) => ({
              name: e.name,
              needed: e.needed,
              available: e.available,
              notes: e.notes,
            })),
          }))}
        />
      </div>

      {/* Equipment checklist per session */}
      {practicals.length > 0 && (
        <div className="bg-white rounded-xl border border-portal-card-border shadow-sm p-6">
          <h2 className="text-[15px] font-semibold text-portal-text mb-5">Current Checklists</h2>
          <div className="space-y-8">
            {practicals.map((p) => (
              <div key={p.id} className="pb-6 border-b border-portal-card-border last:border-0 last:pb-0">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-4">
                  <h3 className="text-[14px] font-medium text-portal-text">{p.title}</h3>
                  <span className="text-[13px] text-portal-muted">
                    {p.venue.name} • {new Date(p.startsAt).toLocaleString("en-UG")}
                  </span>
                </div>
                {p.equipment.length === 0 ? (
                  <p className="text-[13px] text-portal-muted">No equipment items listed.</p>
                ) : (
                  <div className="overflow-x-auto -mx-6 px-6 sm:mx-0 sm:px-0">
                    <table className="w-full text-[13px] text-left min-w-[500px]">
                      <thead>
                        <tr className="text-portal-muted border-b border-portal-card-border">
                          <th className="pb-2 font-semibold pr-4">Item</th>
                          <th className="pb-2 font-semibold pr-4 text-center">Needed</th>
                          <th className="pb-2 font-semibold pr-4 text-center">Available</th>
                          <th className="pb-2 font-semibold">Notes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-portal-card-border">
                        {p.equipment.map((item) => (
                          <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                            <td className="py-2 pr-4 font-medium text-portal-text">{item.name}</td>
                            <td className="py-2 pr-4 text-center text-portal-text">{item.needed}</td>
                            <td className={`py-2 pr-4 text-center font-medium ${
                              item.available < item.needed ? "text-red-600" : "text-green-600"
                            }`}>
                              {item.available}
                            </td>
                            <td className="py-2 text-portal-muted">{item.notes ?? "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {practicals.length === 0 && (
        <div className="bg-white rounded-xl border border-portal-card-border shadow-sm p-12 text-center">
          <p className="text-3xl mb-3" aria-hidden="true">🔧</p>
          <p className="text-[14px] text-portal-muted">
            No practical sessions scheduled yet. Sessions are added in the Timetable.
          </p>
        </div>
      )}
    </div>
  );
}
