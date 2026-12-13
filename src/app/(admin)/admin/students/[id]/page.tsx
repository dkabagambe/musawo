import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import Link from "next/link";
import { ArrowLeft, DollarSign, GraduationCap } from "lucide-react";
import RecordPaymentForm from "./RecordPaymentForm";
import ApplyBursaryForm from "./ApplyBursaryForm";

export const metadata = { title: "Student Detail - Admin" };
export const dynamic = "force-dynamic";

interface Props {
  params: { id: string };
}

export default async function AdminStudentDetailPage({ params }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "students.view"))
    redirect("/403");

  const student = await db.user.findUnique({
    where: { id: params.id, role: "STUDENT" },
    include: {
      enrolments: {
        include: {
          course: { select: { title: true, courseCode: true, fullFeeUgx: true } },
          intake: { select: { label: true } },
          payments: {
            where: { status: "COMPLETED" },
            select: { amount: true, paidAt: true, method: true },
            orderBy: { paidAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!student) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="card text-center py-16">
          <p className="text-3xl mb-3" aria-hidden="true">
            🔍
          </p>
          <p className="text-gray-500 text-sm">Student not found.</p>
          <Link href="/admin/students" className="btn-primary text-sm mt-4 inline-block">
            Back to students
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <Link
          href="/admin/students"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary mb-3 no-underline transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to students
        </Link>
        <h1 className="text-2xl font-bold text-primary">{student.name}</h1>
        <p className="text-sm text-gray-500 mt-1">
          {student.studentNumber || "Registration pending"}
        </p>
      </div>

      <div className="card">
        <h2 className="font-semibold text-lg mb-4">Profile Information</h2>
        <dl className="space-y-3 text-sm">
          <div className="grid grid-cols-3 gap-2">
            <dt className="text-gray-500">Email:</dt>
            <dd className="col-span-2">{student.email}</dd>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <dt className="text-gray-500">Phone:</dt>
            <dd className="col-span-2">{student.phone || "N/A"}</dd>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <dt className="text-gray-500">Status:</dt>
            <dd className="col-span-2">
              <span
                className={`badge ${
                  student.status === "ACTIVE"
                    ? "badge-success"
                    : student.status === "PENDING"
                    ? "badge-warning"
                    : "badge-danger"
                }`}
              >
                {student.status}
              </span>
            </dd>
          </div>
          {student.dateOfBirth && (
            <div className="grid grid-cols-3 gap-2">
              <dt className="text-gray-500">Date of Birth:</dt>
              <dd className="col-span-2">
                {new Date(student.dateOfBirth).toLocaleDateString("en-UG")}
              </dd>
            </div>
          )}
          {student.gender && (
            <div className="grid grid-cols-3 gap-2">
              <dt className="text-gray-500">Gender:</dt>
              <dd className="col-span-2">{student.gender}</dd>
            </div>
          )}
          {student.district && (
            <div className="grid grid-cols-3 gap-2">
              <dt className="text-gray-500">District:</dt>
              <dd className="col-span-2">{student.district}</dd>
            </div>
          )}
          {student.highestQualification && (
            <div className="grid grid-cols-3 gap-2">
              <dt className="text-gray-500">Highest Qualification:</dt>
              <dd className="col-span-2">{student.highestQualification}</dd>
            </div>
          )}
          {student.emergencyContact && (
            <div className="grid grid-cols-3 gap-2">
              <dt className="text-gray-500">Emergency Contact:</dt>
              <dd className="col-span-2">{student.emergencyContact}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="card">
        <h2 className="font-semibold text-lg mb-4">Enrolments & Payments</h2>
        {student.enrolments.length === 0 ? (
          <p className="text-sm text-gray-500">No enrolments found.</p>
        ) : (
          <div className="space-y-4">
            {student.enrolments.map((enrolment) => {
              const originalFee = enrolment.course.fullFeeUgx || 0;
              const courseFees = enrolment.totalAmountUgx || originalFee;
              const totalPaid = enrolment.paidAmountUgx || 0;
              const balance = courseFees - totalPaid;
              const hasDiscount = enrolment.bursaryApplied || (enrolment.discountAmountUgx ?? 0) > 0;

              return (
                <div key={enrolment.id} className="border border-border rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="font-medium">
                        {enrolment.course.title} ({enrolment.course.courseCode})
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {enrolment.intake?.label || "No intake"} &middot; Enrolled{" "}
                        {new Date(enrolment.createdAt).toLocaleDateString("en-UG")}
                      </p>
                    </div>
                    <span
                      className={`badge text-xs whitespace-nowrap ${
                        enrolment.status === "ACTIVE"
                          ? "badge-success"
                          : enrolment.status === "PENDING_PAYMENT"
                          ? "badge-warning"
                          : enrolment.status === "COMPLETED"
                          ? "badge-info"
                          : enrolment.status === "PARTIALLY_PAID"
                          ? "badge-warning"
                          : "badge-danger"
                      }`}
                    >
                      {enrolment.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  {/* Payment Summary */}
                  <div className="bg-surface rounded-lg p-3 space-y-1.5 text-sm">
                    {hasDiscount && (
                      <>
                        <div className="flex items-center justify-between pb-2 border-b border-border">
                          <div className="flex items-center gap-2">
                            <GraduationCap className="w-4 h-4 text-primary" />
                            <span className="font-medium text-primary">
                              {enrolment.discountReason || "Bursary"} Applied
                            </span>
                          </div>
                          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                            -UGX {(enrolment.discountAmountUgx ?? 0).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between text-gray-400">
                          <span>Original Course Fee:</span>
                          <span className="line-through">UGX {originalFee.toLocaleString()}</span>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-500">{hasDiscount ? "Discounted" : "Course"} Fee:</span>
                      <span className="font-medium">UGX {courseFees.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Total Paid:</span>
                      <span className="font-medium text-success">
                        UGX {totalPaid.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between pt-1.5 border-t border-border">
                      <span className="text-gray-500 font-medium">Balance:</span>
                      <span
                        className={`font-bold ${
                          balance > 0 ? "text-danger" : "text-success"
                        }`}
                      >
                        UGX {balance.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Recent Payments */}
                  {enrolment.payments.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-2">
                        Recent Payments ({enrolment.payments.length})
                      </p>
                      <div className="space-y-1.5">
                        {enrolment.payments.slice(0, 3).map((payment, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-xs bg-white rounded px-2 py-1.5"
                          >
                            <div className="flex items-center gap-2">
                              <DollarSign className="w-3 h-3 text-success" />
                              <span className="text-gray-600">
                                {payment.paidAt
                                  ? new Date(payment.paidAt).toLocaleDateString("en-UG")
                                  : "N/A"}
                              </span>
                              <span className="text-gray-400">&middot;</span>
                              <span className="text-gray-500">
                                {payment.method.replace(/_/g, " ")}
                              </span>
                            </div>
                            <span className="font-medium">
                              UGX {payment.amount.toLocaleString()}
                            </span>
                          </div>
                        ))}
                        {enrolment.payments.length > 3 && (
                          <p className="text-xs text-gray-400 text-center pt-1">
                            +{enrolment.payments.length - 3} more payment
                            {enrolment.payments.length - 3 !== 1 ? "s" : ""}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  {(can(session.user.role, "students.manage") || can(session.user.role, "payments.collect")) && (
                    <div className="pt-2 flex gap-2 flex-wrap">
                      {can(session.user.role, "students.manage") && (
                        <ApplyBursaryForm
                          enrolmentId={enrolment.id}
                          courseName={enrolment.course.title}
                          originalFee={originalFee}
                          currentTotalFee={courseFees}
                          currentPaid={totalPaid}
                          studentName={student.name}
                          bursaryApplied={hasDiscount}
                          currentDiscount={enrolment.discountAmountUgx ?? 0}
                          currentDiscountReason={enrolment.discountReason}
                        />
                      )}
                      {can(session.user.role, "payments.collect") && balance > 0 && (
                        <RecordPaymentForm
                          enrolmentId={enrolment.id}
                          courseName={enrolment.course.title}
                          courseFees={courseFees}
                          totalPaid={totalPaid}
                          studentName={student.name}
                          studentId={student.id}
                        />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="font-semibold text-lg mb-4">Account Metadata</h2>
        <dl className="space-y-2 text-xs text-gray-500">
          <div className="grid grid-cols-3 gap-2">
            <dt>Created:</dt>
            <dd className="col-span-2">
              {new Date(student.createdAt).toLocaleString("en-UG")}
            </dd>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <dt>Last Updated:</dt>
            <dd className="col-span-2">
              {new Date(student.updatedAt).toLocaleString("en-UG")}
            </dd>
          </div>
          {student.emailVerified && (
            <div className="grid grid-cols-3 gap-2">
              <dt>Email Verified:</dt>
              <dd className="col-span-2">
                {new Date(student.emailVerified).toLocaleString("en-UG")}
              </dd>
            </div>
          )}
        </dl>
      </div>
    </div>
  );
}
