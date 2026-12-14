"use client";

import { Download, BarChart2 } from "lucide-react";

type Totals = {
  students: number;
  active: number;
  completions: number;
  upcomingClasses: number;
  attendanceRecords: number;
  examAttempts: number;
  assignments: number;
  assignmentSubmissions: number;
};

type CourseStats = {
  id: string;
  title: string;
  enrolled: number;
  completed: number;
  completionRate: number;
  totalClasses: number;
  attendanceRecords: number;
  assignments: number;
  submissionsTotal: number;
  examAttempts: number;
  passRate: number | null;
};

export default function ReportsClient({
  totals,
  perCourse,
}: {
  totals: Totals;
  perCourse: CourseStats[];
}) {
  function exportCSV() {
    const cols = [
      "Course", "Enrolled", "Completed", "Completion %",
      "Classes held", "Attendance records", "Assignments",
      "Assignment submissions", "Exam attempts", "Pass rate %",
    ];
    const dataRows = perCourse.map((c) => [
      c.title, c.enrolled, c.completed, c.completionRate,
      c.totalClasses, c.attendanceRecords, c.assignments,
      c.submissionsTotal, c.examAttempts, c.passRate ?? "N/A",
    ]);
    const csv = [cols, ...dataRows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "reports.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const globalStats = [
    { label: "Total students",         value: totals.students },
    { label: "Active enrolments",      value: totals.active },
    { label: "Completions",            value: totals.completions },
    { label: "Upcoming classes",       value: totals.upcomingClasses },
    { label: "Attendance records",     value: totals.attendanceRecords },
    { label: "Exam attempts",          value: totals.examAttempts },
    { label: "Assignments",            value: totals.assignments },
    { label: "Assignment submissions", value: totals.assignmentSubmissions },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-[28px] font-bold text-gray-900 dark:text-gray-100 leading-tight">Reports</h1>
          <p className="text-sm text-gray-500 mt-1">
            {perCourse.length > 0
              ? `Summary across ${perCourse.length} course${perCourse.length !== 1 ? "s" : ""}`
              : "No courses assigned yet"}
          </p>
        </div>
        {perCourse.length > 0 && (
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border-2 border-primary text-primary text-sm font-semibold hover:bg-primary hover:text-white transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        )}
      </div>

      {perCourse.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-border shadow-card text-center py-16 px-6">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <BarChart2 className="w-7 h-7 text-primary/40" />
          </div>
          <p className="font-semibold text-gray-500">No data yet</p>
          <p className="text-sm text-gray-400 mt-1">
            Reports will appear here once you have courses and student activity.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {globalStats.map((s) => (
              <div
                key={s.label}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-border shadow-card text-center py-5 px-4"
              >
                <p className="text-3xl font-extrabold text-primary">{s.value.toLocaleString()}</p>
                <p className="text-xs text-gray-500 mt-1 font-medium">{s.label}</p>
              </div>
            ))}
          </div>

          <section>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Per-course breakdown</h2>
            <div className="space-y-4">
              {perCourse.map((c) => (
                <div
                  key={c.id}
                  className="bg-white dark:bg-gray-900 rounded-2xl border border-border shadow-card p-5 space-y-4"
                >
                  <h3 className="font-bold text-gray-900 dark:text-gray-100">{c.title}</h3>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Course completion</span>
                        <span className="font-semibold">{c.completionRate}%</span>
                      </div>
                      <div className="bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-primary rounded-full h-2 transition-all"
                          style={{ width: `${c.completionRate}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        {c.completed} of {c.enrolled} students completed
                      </p>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>Exam pass rate</span>
                        <span className="font-semibold">
                          {c.passRate != null ? `${c.passRate}%` : "No data"}
                        </span>
                      </div>
                      <div className="bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className={`rounded-full h-2 transition-all ${
                            c.passRate != null && c.passRate >= 70
                              ? "bg-success"
                              : c.passRate != null
                              ? "bg-warning"
                              : "bg-gray-200"
                          }`}
                          style={{ width: `${c.passRate ?? 0}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        {c.examAttempts > 0 ? `${c.examAttempts} attempts` : "No attempts yet"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 pt-3 border-t border-border">
                    {[
                      { label: "Enrolled",     value: c.enrolled },
                      { label: "Classes held", value: c.totalClasses },
                      { label: "Attendance",   value: c.attendanceRecords },
                      { label: "Assignments",  value: c.assignments },
                      { label: "Submissions",  value: c.submissionsTotal },
                    ].map((s) => (
                      <div key={s.label} className="text-center">
                        <p className="text-xl font-bold text-primary">{s.value > 0 ? s.value : "-"}</p>
                        <p className="text-xs text-gray-500">{s.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
