"use client";

import { useState } from "react";
import { Bell, Send, Loader2, CheckCircle2, AlertTriangle, Mail, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";

interface Student {
  studentId: string;
  studentNumber: string;
  studentName: string;
  studentEmail: string;
  enrolmentId: string;
  courseCode: string;
  courseName: string;
  intakeLabel: string;
  balance: number;
  instalmentNumber: number;
  instalmentAmount: number;
  daysOverdue: number;
  status: string;
}

export default function PaymentRemindersClient({ students }: { students: Student[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ success: number; failed: number } | null>(null);
  const [error, setError] = useState("");

  const selectAll = () => setSelected(new Set(students.map((s) => s.studentId)));
  const deselectAll = () => setSelected(new Set());

  const toggleStudent = (studentId: string) => {
    const newSelected = new Set(selected);
    if (newSelected.has(studentId)) {
      newSelected.delete(studentId);
    } else {
      newSelected.add(studentId);
    }
    setSelected(newSelected);
  };

  async function sendReminders() {
    if (selected.size === 0) {
      setError("Please select at least one student");
      return;
    }

    setSending(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/admin/payments/send-reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentIds: Array.from(selected),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to send reminders");
      }

      setResult({ success: data.sent, failed: data.failed });
      setSelected(new Set());
      
      // Refresh the page after 2 seconds
      setTimeout(() => {
        router.refresh();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send reminders");
    } finally {
      setSending(false);
    }
  }

  // Group by urgency
  const urgent = students.filter((s) => s.daysOverdue > 7);
  const standard = students.filter((s) => s.daysOverdue > 3 && s.daysOverdue <= 7);
  const gentle = students.filter((s) => s.daysOverdue <= 3);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card bg-danger/5 border-danger/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Urgent (7+ days)</p>
              <p className="text-3xl font-bold text-danger">{urgent.length}</p>
            </div>
            <AlertTriangle className="w-10 h-10 text-danger/40" />
          </div>
        </div>
        <div className="card bg-warning/5 border-warning/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Standard (4-7 days)</p>
              <p className="text-3xl font-bold text-warning">{standard.length}</p>
            </div>
            <Bell className="w-10 h-10 text-warning/40" />
          </div>
        </div>
        <div className="card bg-blue-50 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Gentle (1-3 days)</p>
              <p className="text-3xl font-bold text-blue-600">{gentle.length}</p>
            </div>
            <Mail className="w-10 h-10 text-blue-400" />
          </div>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="card">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <button onClick={selectAll} className="btn-outline text-sm">
              Select All ({students.length})
            </button>
            <button onClick={deselectAll} className="btn-ghost text-sm">
              Deselect All
            </button>
            <span className="text-sm text-gray-500">
              {selected.size} selected
            </span>
          </div>

          <button
            onClick={sendReminders}
            disabled={sending || selected.size === 0}
            className="btn-primary inline-flex items-center gap-2"
          >
            {sending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Send Reminders ({selected.size})
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="mt-4 bg-danger/10 border border-danger/20 text-danger rounded-lg px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-4 bg-success/10 border border-success/20 text-success rounded-lg px-4 py-3 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            Successfully sent {result.success} reminder{result.success !== 1 ? "s" : ""}
            {result.failed > 0 && `, ${result.failed} failed`}
          </div>
        )}
      </div>

      {/* Automated Reminders Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <RefreshCw className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold text-blue-900 mb-1">Automated Reminders</h3>
            <p className="text-sm text-blue-800">
              Payment reminders are sent automatically every day at 9:00 AM to students with overdue
              payments. The system sends reminders every 3 days for recent overdues, and weekly for
              payments overdue by more than 7 days. You can also send manual reminders using this page.
            </p>
          </div>
        </div>
      </div>

      {/* Students List */}
      {students.length === 0 ? (
        <div className="card text-center py-16">
          <CheckCircle2 className="w-16 h-16 text-success mx-auto mb-4 opacity-40" />
          <p className="text-lg font-semibold text-gray-700 mb-2">No overdue payments</p>
          <p className="text-sm text-gray-500">All students are up to date with their payments!</p>
        </div>
      ) : (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">
            Students with Overdue Payments ({students.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 font-semibold">
                    <input
                      type="checkbox"
                      checked={selected.size === students.length && students.length > 0}
                      onChange={(e) => (e.target.checked ? selectAll() : deselectAll())}
                      className="rounded"
                    />
                  </th>
                  <th className="text-left p-3 font-semibold">Student</th>
                  <th className="text-left p-3 font-semibold">Course</th>
                  <th className="text-left p-3 font-semibold">Balance</th>
                  <th className="text-left p-3 font-semibold">Days Overdue</th>
                  <th className="text-left p-3 font-semibold">Urgency</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.studentId} className="border-b border-border hover:bg-surface">
                    <td className="p-3">
                      <input
                        type="checkbox"
                        checked={selected.has(student.studentId)}
                        onChange={() => toggleStudent(student.studentId)}
                        className="rounded"
                      />
                    </td>
                    <td className="p-3">
                      <div>
                        <p className="font-medium text-gray-900">{student.studentName}</p>
                        <p className="text-xs text-gray-500">
                          {student.studentNumber} • {student.studentEmail}
                        </p>
                      </div>
                    </td>
                    <td className="p-3">
                      <div>
                        <p className="font-medium text-gray-900">{student.courseCode}</p>
                        <p className="text-xs text-gray-500">{student.intakeLabel}</p>
                      </div>
                    </td>
                    <td className="p-3">
                      <div>
                        <p className="font-semibold text-danger">
                          UGX {student.balance.toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">
                          Phase {student.instalmentNumber}: UGX{" "}
                          {student.instalmentAmount.toLocaleString()}
                        </p>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className="font-semibold text-gray-900">{student.daysOverdue}</span>
                      <span className="text-xs text-gray-500"> days</span>
                    </td>
                    <td className="p-3">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          student.daysOverdue > 7
                            ? "bg-danger/10 text-danger"
                            : student.daysOverdue > 3
                            ? "bg-warning/10 text-warning"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {student.daysOverdue > 7
                          ? "Urgent"
                          : student.daysOverdue > 3
                          ? "Standard"
                          : "Gentle"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
