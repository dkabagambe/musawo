"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, AlertTriangle } from "lucide-react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import Dialog from "@/components/ui/Dialog";

type Props = {
  view: string;
  data: any;
  canEdit: boolean;
};

export default function AttendanceView({ view, data, canEdit }: Props) {
  const router = useRouter();
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleChangeView = (newView: string) => {
    router.push(`/principal/attendance?view=${newView}`);
  };

  const handleEditAttendance = async (formData: FormData) => {
    setLoading(true);
    try {
      const response = await fetch("/api/principal/attendance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attendanceId: formData.get("attendanceId"),
          markedPresent: formData.get("markedPresent") === "true",
          editReason: formData.get("editReason"),
        }),
      });

      if (!response.ok) throw new Error("Failed to update attendance");

      setEditingRecord(null);
      router.refresh();
    } catch (error) {
      console.error(error);
      alert("Failed to update attendance record");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    const params = new URLSearchParams({ view });
    if (view === "by-class" && data.selectedClassId) {
      params.set("classId", data.selectedClassId);
    } else if (view === "by-course" && data.selectedCourseId) {
      params.set("courseId", data.selectedCourseId);
    } else if (view === "by-instructor" && data.selectedInstructorId) {
      params.set("instructorId", data.selectedInstructorId);
    } else if (view === "by-student" && data.selectedStudentId) {
      params.set("studentId", data.selectedStudentId);
    }

    window.open(`/api/principal/attendance/export?${params.toString()}`, "_blank");
  };

  return (
    <div className="max-w-7xl mx-auto px-8 py-6">
      <div className="mb-6 flex items-start justify-between flex-wrap gap-4">
        <Button variant="secondary" onClick={handleExport}>
          <Download className="w-4 h-4" />
          Export CSV
        </Button>
      </div>

      {/* View selector */}
      <div className="mb-6 flex gap-2 flex-wrap">
        {[
          { value: "by-class", label: "By Class" },
          { value: "by-course", label: "By Course" },
          { value: "by-instructor", label: "By Instructor" },
          { value: "by-student", label: "By Student" },
          { value: "low-attendance", label: "Low Attendance", icon: AlertTriangle },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => handleChangeView(tab.value)}
            className={`px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap flex items-center gap-2 ${
              view === tab.value
                ? "bg-amber-500 text-white"
                : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
            }`}
          >
            {tab.icon && <tab.icon className="w-4 h-4" />}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Edit modal */}
      {editingRecord && (
        <Dialog
          isOpen={true}
          onClose={() => setEditingRecord(null)}
          title="Edit Attendance Record"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleEditAttendance(new FormData(e.currentTarget));
            }}
          >
            <input type="hidden" name="attendanceId" value={editingRecord.id} />

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  <span className="font-medium">Student:</span> {editingRecord.user.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500 mb-4">
                  Current status:{" "}
                  {editingRecord.markedPresent ? (
                    <Badge variant="success">Present</Badge>
                  ) : (
                    <Badge variant="danger">Absent</Badge>
                  )}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  New Status <span className="text-red-500">*</span>
                </label>
                <select
                  name="markedPresent"
                  required
                  defaultValue={editingRecord.markedPresent ? "true" : "false"}
                  className="w-full h-11 px-3 py-2.5 bg-white dark:bg-gray-950 border border-gray-300 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                >
                  <option value="true">Present</option>
                  <option value="false">Absent</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Reason for Change <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="editReason"
                  required
                  rows={3}
                  className="w-full px-3 py-2.5 bg-white dark:bg-gray-950 border border-gray-300 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                  placeholder="Explain why this attendance record is being modified..."
                />
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  All attendance edits are audited and logged
                </p>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save Changes"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditingRecord(null)}
                disabled={loading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Dialog>
      )}

      {/* Content based on view */}
      {view === "by-class" && <ByClassView data={data} canEdit={canEdit} onEdit={setEditingRecord} />}
      {view === "by-course" && <ByCourseView data={data} />}
      {view === "by-instructor" && <ByInstructorView data={data} />}
      {view === "by-student" && <ByStudentView data={data} canEdit={canEdit} onEdit={setEditingRecord} />}
      {view === "low-attendance" && <LowAttendanceView data={data} />}
    </div>
  );
}

function ByClassView({ data, canEdit, onEdit }: any) {
  const { classes, selectedClassId, attendanceRecords } = data;
  const selectedClass = classes?.find((c: any) => c.id === selectedClassId);
  
  // Count only records that have been marked (id !== null)
  const markedRecords = attendanceRecords?.filter((a: any) => a.id !== null) || [];
  const presentCount = markedRecords.filter((a: any) => a.markedPresent).length;
  const absentCount = markedRecords.filter((a: any) => !a.markedPresent).length;
  const notMarkedCount = attendanceRecords?.filter((a: any) => a.id === null).length || 0;
  const totalCount = attendanceRecords?.length || 0;

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Class list */}
      <div className="lg:col-span-1">
        <h2 className="font-semibold text-sm mb-3 text-gray-500 dark:text-gray-400 uppercase tracking-wide">
          Recent Classes ({classes?.length || 0})
        </h2>
        {!classes || classes.length === 0 ? (
          <EmptyState
            title="No classes yet"
            description="No classes with attendance records."
          />
        ) : (
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {classes.map((c: any) => (
              <a
                key={c.id}
                href={`/principal/attendance?view=by-class&classId=${c.id}`}
                className={`block rounded-xl px-4 py-3 text-sm no-underline transition-all ${
                  selectedClassId === c.id
                    ? "bg-amber-500 text-white shadow-sm"
                    : "bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-800"
                }`}
              >
                <p className="font-semibold truncate">{c.title}</p>
                <p
                  className={`text-xs mt-1 ${
                    selectedClassId === c.id ? "text-white/80" : "text-gray-500 dark:text-gray-400"
                  }`}
                >
                  {c.course.title}
                </p>
                <p
                  className={`text-xs mt-0.5 ${
                    selectedClassId === c.id ? "text-white/70" : "text-gray-400 dark:text-gray-500"
                  }`}
                >
                  {new Date(c.scheduledAt).toLocaleDateString("en-UG", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}{" "}
                  · {c._count.attendance} students
                </p>
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Attendance detail */}
      <div className="lg:col-span-2">
        {!selectedClass ? (
          <EmptyState
            title="Select a class"
            description="Choose a class from the list to view attendance records."
          />
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <div className="mb-5">
              <h2 className="font-semibold text-base text-gray-900 dark:text-gray-100">{selectedClass.title}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {selectedClass.course.title} · {selectedClass.tutor.name} ·{" "}
                {new Date(selectedClass.scheduledAt).toLocaleString("en-UG", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
            {!attendanceRecords || attendanceRecords.length === 0 ? (
              <EmptyState
                title="No attendance records"
                description="No attendance has been taken for this class yet."
              />
            ) : (
              <>
                <div className="flex items-center gap-6 mb-5 pb-5 border-b border-gray-200 dark:border-gray-800">
                  <div>
                    <span className="text-2xl font-bold text-green-600 dark:text-green-500">{presentCount}</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">present</span>
                  </div>
                  <div>
                    <span className="text-2xl font-bold text-red-600 dark:text-red-500">
                      {absentCount}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">absent</span>
                  </div>
                  {notMarkedCount > 0 && (
                    <div>
                      <span className="text-2xl font-bold text-gray-400 dark:text-gray-500">
                        {notMarkedCount}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">not marked</span>
                    </div>
                  )}
                  <div>
                    <span className="text-sm text-gray-400 dark:text-gray-500">
                      {markedRecords.length > 0
                        ? `${Math.round((presentCount / markedRecords.length) * 100)}% attendance rate`
                        : "No attendance marked"
                      }
                    </span>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
                        <th className="pb-3 font-semibold pr-4">Student</th>
                        <th className="pb-3 font-semibold pr-4">Student No.</th>
                        <th className="pb-3 font-semibold pr-4">Status</th>
                        {canEdit && <th className="pb-3 font-semibold">Actions</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {attendanceRecords.map((a: any) => (
                        <tr key={a.id || `placeholder-${a.userId}`} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                          <td className="py-3 pr-4 font-medium text-gray-900 dark:text-gray-100">{a.user.name}</td>
                          <td className="py-3 pr-4 font-mono text-xs text-gray-500 dark:text-gray-400">
                            {a.user.studentNumber ?? "-"}
                          </td>
                          <td className="py-3 pr-4">
                            {a.id === null ? (
                              <Badge variant="default">Not Marked</Badge>
                            ) : (
                              <>
                                <Badge variant={a.markedPresent ? "success" : "danger"}>
                                  {a.markedPresent ? "Present" : "Absent"}
                                </Badge>
                                {process.env.NODE_ENV === "development" && (
                                  <span className="text-xs text-gray-400 ml-2">
                                    {a.startMark && `Start: ${a.startMark}`}
                                    {a.startMark && a.endMark && " | "}
                                    {a.endMark && `End: ${a.endMark}`}
                                  </span>
                                )}
                              </>
                            )}
                          </td>
                          {canEdit && (
                            <td className="py-3">
                              {a.id !== null && (
                                <Button
                                  variant="secondary"
                                  size="small"
                                  onClick={() => onEdit(a)}
                                >
                                  Edit
                                </Button>
                              )}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ByCourseView({ data }: any) {
  const { courses, selectedCourseId, attendanceStats } = data;

  // Group by student
  const studentStats = new Map<string, any>();
  attendanceStats?.forEach((a: any) => {
    if (!studentStats.has(a.user.id)) {
      studentStats.set(a.user.id, {
        id: a.user.id,
        name: a.user.name,
        studentNumber: a.user.studentNumber,
        totalClasses: 0,
        presentCount: 0,
      });
    }
    const stats = studentStats.get(a.user.id)!;
    stats.totalClasses++;
    if (a.markedPresent) stats.presentCount++;
  });

  const studentList = Array.from(studentStats.values()).map((s) => ({
    ...s,
    attendanceRate: s.totalClasses > 0 ? (s.presentCount / s.totalClasses) * 100 : 0,
  }));

  return (
    <div className="grid lg:grid-cols-4 gap-6">
      <div className="lg:col-span-1">
        <h2 className="font-semibold text-sm mb-3 text-gray-500 dark:text-gray-400 uppercase tracking-wide">
          Courses
        </h2>
        {!courses || courses.length === 0 ? (
          <EmptyState title="No courses" description="No courses with attendance records." />
        ) : (
          <div className="space-y-2">
            {courses.map((c: any) => (
              <a
                key={c.id}
                href={`/principal/attendance?view=by-course&courseId=${c.id}`}
                className={`block rounded-xl px-4 py-3 text-sm no-underline transition-all ${
                  selectedCourseId === c.id
                    ? "bg-amber-500 text-white shadow-sm"
                    : "bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-800"
                }`}
              >
                <p className="font-semibold">{c.title}</p>
                <p
                  className={`text-xs mt-1 ${
                    selectedCourseId === c.id ? "text-white/70" : "text-gray-400 dark:text-gray-500"
                  }`}
                >
                  {c.courseCode}
                </p>
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="lg:col-span-3">
        {!selectedCourseId ? (
          <EmptyState title="Select a course" description="Choose a course to view attendance summary." />
        ) : studentList.length === 0 ? (
          <EmptyState title="No attendance records" description="No attendance records for this course yet." />
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <h2 className="font-semibold mb-5 text-gray-900 dark:text-gray-100">Student Attendance Summary</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
                    <th className="pb-3 font-semibold pr-4 whitespace-nowrap">Student</th>
                    <th className="pb-3 font-semibold pr-4 whitespace-nowrap">Student No.</th>
                    <th className="pb-3 font-semibold pr-4 text-right whitespace-nowrap">Classes</th>
                    <th className="pb-3 font-semibold pr-4 text-right whitespace-nowrap">Present</th>
                    <th className="pb-3 font-semibold text-right whitespace-nowrap">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {studentList.map((s: any) => (
                    <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="py-3 pr-4 font-medium text-gray-900 dark:text-gray-100">{s.name}</td>
                      <td className="py-3 pr-4 font-mono text-xs text-gray-500 dark:text-gray-400">
                        {s.studentNumber ?? "-"}
                      </td>
                      <td className="py-3 pr-4 text-right">{s.totalClasses}</td>
                      <td className="py-3 pr-4 text-right">{s.presentCount}</td>
                      <td className="py-3 text-right">
                        <span
                          className={`font-semibold ${
                            s.attendanceRate >= 75
                              ? "text-green-600 dark:text-green-500"
                              : s.attendanceRate >= 50
                              ? "text-yellow-600 dark:text-yellow-500"
                              : "text-red-600 dark:text-red-500"
                          }`}
                        >
                          {s.attendanceRate.toFixed(1)}%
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
    </div>
  );
}

function ByInstructorView({ data }: any) {
  const { instructors, selectedInstructorId, attendanceStats } = data;

  // Group by student
  const studentStats = new Map<string, any>();
  attendanceStats?.forEach((a: any) => {
    if (!studentStats.has(a.user.id)) {
      studentStats.set(a.user.id, {
        id: a.user.id,
        name: a.user.name,
        studentNumber: a.user.studentNumber,
        totalClasses: 0,
        presentCount: 0,
      });
    }
    const stats = studentStats.get(a.user.id)!;
    stats.totalClasses++;
    if (a.markedPresent) stats.presentCount++;
  });

  const studentList = Array.from(studentStats.values()).map((s) => ({
    ...s,
    attendanceRate: s.totalClasses > 0 ? (s.presentCount / s.totalClasses) * 100 : 0,
  }));

  return (
    <div className="grid lg:grid-cols-4 gap-6">
      <div className="lg:col-span-1">
        <h2 className="font-semibold text-sm mb-3 text-gray-500 dark:text-gray-400 uppercase tracking-wide">
          Instructors
        </h2>
        {!instructors || instructors.length === 0 ? (
          <EmptyState title="No instructors" description="No instructors with classes yet." />
        ) : (
          <div className="space-y-2">
            {instructors.map((i: any) => (
              <a
                key={i.id}
                href={`/principal/attendance?view=by-instructor&instructorId=${i.id}`}
                className={`block rounded-xl px-4 py-3 text-sm no-underline transition-all ${
                  selectedInstructorId === i.id
                    ? "bg-amber-500 text-white shadow-sm"
                    : "bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-800"
                }`}
              >
                <p className="font-semibold">{i.name}</p>
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="lg:col-span-3">
        {!selectedInstructorId ? (
          <EmptyState title="Select an instructor" description="Choose an instructor to view attendance summary." />
        ) : studentList.length === 0 ? (
          <EmptyState title="No attendance records" description="No attendance records for this instructor yet." />
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <h2 className="font-semibold mb-5 text-gray-900 dark:text-gray-100">Student Attendance Summary</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
                    <th className="pb-3 font-semibold pr-4 whitespace-nowrap">Student</th>
                    <th className="pb-3 font-semibold pr-4 whitespace-nowrap">Student No.</th>
                    <th className="pb-3 font-semibold pr-4 text-right whitespace-nowrap">Classes</th>
                    <th className="pb-3 font-semibold pr-4 text-right whitespace-nowrap">Present</th>
                    <th className="pb-3 font-semibold text-right whitespace-nowrap">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {studentList.map((s: any) => (
                    <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="py-3 pr-4 font-medium text-gray-900 dark:text-gray-100">{s.name}</td>
                      <td className="py-3 pr-4 font-mono text-xs text-gray-500 dark:text-gray-400">
                        {s.studentNumber ?? "-"}
                      </td>
                      <td className="py-3 pr-4 text-right">{s.totalClasses}</td>
                      <td className="py-3 pr-4 text-right">{s.presentCount}</td>
                      <td className="py-3 text-right">
                        <span
                          className={`font-semibold ${
                            s.attendanceRate >= 75
                              ? "text-green-600 dark:text-green-500"
                              : s.attendanceRate >= 50
                              ? "text-yellow-600 dark:text-yellow-500"
                              : "text-red-600 dark:text-red-500"
                          }`}
                        >
                          {s.attendanceRate.toFixed(1)}%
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
    </div>
  );
}

function ByStudentView({ data, canEdit, onEdit }: any) {
  const { students, selectedStudentId, attendanceRecords, attendanceRate } = data;

  return (
    <div className="grid lg:grid-cols-4 gap-6">
      <div className="lg:col-span-1">
        <h2 className="font-semibold text-sm mb-3 text-gray-500 dark:text-gray-400 uppercase tracking-wide">
          Students ({students?.length || 0})
        </h2>
        {!students || students.length === 0 ? (
          <EmptyState title="No students" description="No students with attendance records." />
        ) : (
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {students.map((s: any) => (
              <a
                key={s.id}
                href={`/principal/attendance?view=by-student&studentId=${s.id}`}
                className={`block rounded-xl px-4 py-3 text-sm no-underline transition-all ${
                  selectedStudentId === s.id
                    ? "bg-amber-500 text-white shadow-sm"
                    : "bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-800"
                }`}
              >
                <p className="font-semibold">{s.name}</p>
                <p
                  className={`text-xs mt-1 ${
                    selectedStudentId === s.id ? "text-white/70" : "text-gray-400 dark:text-gray-500"
                  }`}
                >
                  {s.studentNumber ?? "No number"}
                </p>
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="lg:col-span-3">
        {!selectedStudentId ? (
          <EmptyState title="Select a student" description="Choose a student to view their attendance history." />
        ) : !attendanceRecords || attendanceRecords.length === 0 ? (
          <EmptyState title="No attendance records" description="This student has no attendance records yet." />
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-200 dark:border-gray-800">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">Attendance History</h2>
              <div className="text-left sm:text-right">
                <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{attendanceRate.toFixed(1)}%</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Overall attendance</p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
                    <th className="pb-3 font-semibold pr-4 whitespace-nowrap">Class</th>
                    <th className="pb-3 font-semibold pr-4 whitespace-nowrap">Course</th>
                    <th className="pb-3 font-semibold pr-4 whitespace-nowrap">Date</th>
                    <th className="pb-3 font-semibold pr-4 whitespace-nowrap">Status</th>
                    {canEdit && <th className="pb-3 font-semibold whitespace-nowrap">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {attendanceRecords.map((a: any) => (
                    <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="py-3 pr-4 font-medium text-gray-900 dark:text-gray-100">{a.liveClass.title}</td>
                      <td className="py-3 pr-4 text-xs text-gray-500 dark:text-gray-400">
                        {a.liveClass.course.title}
                      </td>
                      <td className="py-3 pr-4 text-xs whitespace-nowrap">
                        {new Date(a.liveClass.scheduledAt).toLocaleDateString("en-UG", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge variant={a.markedPresent ? "success" : "danger"}>
                          {a.markedPresent ? "Present" : "Absent"}
                        </Badge>
                      </td>
                      {canEdit && (
                        <td className="py-3">
                          <Button
                            variant="secondary"
                            size="small"
                            onClick={() => onEdit({ ...a, user: students.find((s: any) => s.id === selectedStudentId) })}
                          >
                            Edit
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function LowAttendanceView({ data }: any) {
  const { lowAttendanceStudents, minimumAttendance, minimumClasses } = data;

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
      <div className="mb-5 pb-5 border-b border-gray-200 dark:border-gray-800">
        <h2 className="font-semibold text-lg flex items-center gap-2 text-gray-900 dark:text-gray-100">
          <AlertTriangle className="w-5 h-5 text-orange-500" />
          Students Below Minimum Attendance
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          Students with less than {minimumAttendance}% attendance (minimum {minimumClasses} classes
          attended)
        </p>
      </div>

      {!lowAttendanceStudents || lowAttendanceStudents.length === 0 ? (
        <EmptyState
          title="No students below threshold"
          description="All students are meeting the minimum attendance requirement."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
                <th className="pb-3 font-semibold pr-4 whitespace-nowrap">Student</th>
                <th className="pb-3 font-semibold pr-4 whitespace-nowrap">Student No.</th>
                <th className="pb-3 font-semibold pr-4 text-right whitespace-nowrap">Total Classes</th>
                <th className="pb-3 font-semibold pr-4 text-right whitespace-nowrap">Present</th>
                <th className="pb-3 font-semibold pr-4 text-right whitespace-nowrap">Absent</th>
                <th className="pb-3 font-semibold text-right whitespace-nowrap">Attendance Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {lowAttendanceStudents.map((s: any) => (
                <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="py-3 pr-4 font-medium text-gray-900 dark:text-gray-100">{s.name}</td>
                  <td className="py-3 pr-4 font-mono text-xs text-gray-500 dark:text-gray-400">
                    {s.studentNumber ?? "-"}
                  </td>
                  <td className="py-3 pr-4 text-right">{s.totalClasses}</td>
                  <td className="py-3 pr-4 text-right text-green-600 dark:text-green-500 font-semibold">
                    {s.presentCount}
                  </td>
                  <td className="py-3 pr-4 text-right text-red-600 dark:text-red-500 font-semibold">
                    {s.absentCount}
                  </td>
                  <td className="py-3 text-right">
                    <span className="font-bold text-red-600 dark:text-red-500">{s.attendanceRate.toFixed(1)}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
