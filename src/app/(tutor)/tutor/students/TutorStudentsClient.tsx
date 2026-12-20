"use client";

import { useState, useMemo } from "react";
import { Mail, Search, Download, ChevronRight, Users } from "lucide-react";
import AvatarOrInitials from "@/components/ui/AvatarOrInitials";
import MessageDrawer from "@/components/messaging/MessageDrawer";
import Link from "next/link";
import type { ConversationUser } from "@/components/messaging/ConversationPanel";

export interface StudentRow {
  id: string; // enrolment id
  status: string;
  createdAt: string;
  attendancePct: number | null;
  lastActiveDaysAgo: number | null;
  user: {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    studentNumber: string | null;
    avatarUrl: string | null;
    role: string;
  };
  courseTitle: string;
  courseId: string;
}

interface Props {
  currentUserId: string;
  rows: StudentRow[];
  courseOptions: { id: string; title: string }[];
  totalStudents: number;
}

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Active",
  COMPLETED: "Completed",
  PARTIALLY_PAID: "Partial payment",
  OVERDUE: "Overdue",
  PENDING_PAYMENT: "Pending payment",
};

const STATUS_CLS: Record<string, string> = {
  ACTIVE: "bg-success/10 text-success",
  COMPLETED: "bg-blue-100 text-blue-800",
  PARTIALLY_PAID: "bg-amber-100 text-amber-800",
  OVERDUE: "bg-danger/10 text-danger",
  PENDING_PAYMENT: "bg-gray-100 text-gray-600",
};

export default function TutorStudentsClient({ currentUserId, rows, courseOptions, totalStudents }: Props) {
  const [messagingUser, setMessagingUser] = useState<ConversationUser | null>(null);
  const [search, setSearch] = useState("");
  const [filterCourse, setFilterCourse] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (filterCourse !== "all" && r.courseId !== filterCourse) return false;
      if (filterStatus !== "all" && r.status !== filterStatus) return false;
      if (q) {
        return (
          r.user.name.toLowerCase().includes(q) ||
          (r.user.studentNumber ?? "").toLowerCase().includes(q) ||
          (r.user.email ?? "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [rows, search, filterCourse, filterStatus]);

  // Export visible rows as CSV
  function exportCSV() {
    const cols = ["Name", "Student No.", "Course", "Status", "Attendance %", "Last Active", "Enrolled"];
    const dataRows = filtered.map((r) => [
      r.user.name,
      r.user.studentNumber ?? "",
      r.courseTitle,
      STATUS_LABEL[r.status] ?? r.status,
      r.attendancePct != null ? `${r.attendancePct}%` : "",
      r.lastActiveDaysAgo != null ? (r.lastActiveDaysAgo === 0 ? "Today" : `${r.lastActiveDaysAgo}d ago`) : "",
      new Date(r.createdAt).toLocaleDateString("en-UG"),
    ]);
    const csv = [cols, ...dataRows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "students.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function openMessage(row: StudentRow) {
    setMessagingUser({
      id: row.user.id,
      name: row.user.name,
      role: row.user.role,
      avatarUrl: row.user.avatarUrl,
      studentNumber: row.user.studentNumber,
    });
  }

  return (
    <div className="students-page">
      <div className="students-content">
        {/* Header */}
        <div className="students-header">
          <div className="students-header-title-row">
            <h1 className="students-title">My Students</h1>
            <span className="students-count-badge">{totalStudents} total</span>
          </div>
          <p className="students-subtitle">
            Students enrolled in courses you teach
          </p>
        </div>

        {totalStudents === 0 ? (
          <div className="students-empty">
            <Users className="students-empty-icon" style={{ width: 64, height: 64, opacity: 0.2 }} />
            <h3 className="students-empty-title">No students yet</h3>
            <p className="students-empty-text">
              Students will appear here once they enrol in your courses
            </p>
          </div>
        ) : (
          <>
            {/* Toolbar */}
            <div className="students-toolbar">
              <div className="students-search">
                <Search className="students-search-icon" />
                <input
                  type="search"
                  placeholder="Search by name or student number..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="students-search-input"
                  aria-label="Search students"
                />
              </div>
              <select
                value={filterCourse}
                onChange={(e) => setFilterCourse(e.target.value)}
                className="students-filter-select course"
                aria-label="Filter by course"
              >
                <option value="all">All courses</option>
                {courseOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="students-filter-select status"
                aria-label="Filter by status"
              >
                <option value="all">All statuses</option>
                {Object.entries(STATUS_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <button
                onClick={exportCSV}
                className="students-export-btn"
                aria-label="Export student list as CSV"
              >
                <Download />
                Export CSV
              </button>
            </div>

            <p className="students-count-text">
              {filtered.length} student{filtered.length !== 1 ? "s" : ""}
            </p>

            {/* Student list */}
            {filtered.length === 0 ? (
              <div className="students-empty">
                <p className="students-empty-text">No students match your filter.</p>
              </div>
            ) : (
              <>
                {/* Desktop table */}
                <div className="students-table-card">
                  <table className="students-table">
                    <thead className="students-table-header">
                      <tr>
                        <th>STUDENT</th>
                        <th>STUDENT NO.</th>
                        <th>COURSE</th>
                        <th>STATUS</th>
                        <th>ATTENDANCE</th>
                        <th>ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((row) => (
                        <tr key={row.id} className="students-table-row">
                          <td>
                            <div className="students-student-cell">
                              <AvatarOrInitials
                                name={row.user.name}
                                avatarUrl={row.user.avatarUrl}
                                size={40}
                                className="students-avatar-initials"
                              />
                              <span className="students-name">{row.user.name}</span>
                            </div>
                          </td>
                          <td>
                            <span className="students-student-no">
                              {row.user.studentNumber ?? "-"}
                            </span>
                          </td>
                          <td>
                            <span className="students-course-name">{row.courseTitle}</span>
                          </td>
                          <td>
                            <span
                              className={`students-status-badge ${
                                row.status === "ACTIVE"
                                  ? "active"
                                  : row.status === "COMPLETED"
                                  ? "completed"
                                  : row.status === "PARTIALLY_PAID"
                                  ? "partial"
                                  : row.status === "OVERDUE"
                                  ? "overdue"
                                  : "pending"
                              }`}
                            >
                              {STATUS_LABEL[row.status] ?? row.status}
                            </span>
                          </td>
                          <td>
                            {row.attendancePct != null ? (
                              <div className="students-attendance-cell">
                                <div className="students-progress-track">
                                  <div
                                    className="students-progress-fill"
                                    style={{ width: `${row.attendancePct}%` }}
                                  />
                                </div>
                                <span
                                  className={`students-progress-text ${
                                    row.attendancePct === 0 ? "zero" : ""
                                  }`}
                                >
                                  {row.attendancePct}%
                                </span>
                              </div>
                            ) : (
                              <span className="students-progress-text zero">-</span>
                            )}
                          </td>
                          <td>
                            <div className="students-actions-cell">
                              <button
                                type="button"
                                onClick={() => openMessage(row)}
                                className="students-message-btn"
                                aria-label={`Message ${row.user.name}`}
                              >
                                <Mail />
                                Message
                              </button>
                              <Link
                                href={`/tutor/students/${row.user.id}`}
                                className="students-view-btn"
                                aria-label={`View ${row.user.name}`}
                              >
                                View
                                <ChevronRight />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards */}
                <div className="students-mobile-list">
                  {filtered.map((row) => (
                    <div key={row.id} className="students-mobile-card">
                      <div className="students-mobile-header">
                        <AvatarOrInitials
                          name={row.user.name}
                          avatarUrl={row.user.avatarUrl}
                          size={40}
                          className="students-avatar-initials"
                        />
                        <div className="students-mobile-info">
                          <div className="students-mobile-name">{row.user.name}</div>
                          <div className="students-mobile-meta">
                            {row.user.studentNumber ?? "No student number"}
                          </div>
                          <div className="students-mobile-meta">{row.courseTitle}</div>
                        </div>
                        <span
                          className={`students-status-badge ${
                            row.status === "ACTIVE"
                              ? "active"
                              : row.status === "COMPLETED"
                              ? "completed"
                              : row.status === "PARTIALLY_PAID"
                              ? "partial"
                              : row.status === "OVERDUE"
                              ? "overdue"
                              : "pending"
                          }`}
                        >
                          {STATUS_LABEL[row.status] ?? row.status}
                        </span>
                      </div>
                      {row.attendancePct != null && (
                        <div className="students-mobile-attendance">
                          <div className="students-progress-track" style={{ flex: 1 }}>
                            <div
                              className="students-progress-fill"
                              style={{ width: `${row.attendancePct}%` }}
                            />
                          </div>
                          <span
                            className={`students-progress-text ${
                              row.attendancePct === 0 ? "zero" : ""
                            }`}
                          >
                            {row.attendancePct}%
                          </span>
                        </div>
                      )}
                      <div className="students-mobile-actions">
                        <button
                          type="button"
                          onClick={() => openMessage(row)}
                          className="students-message-btn"
                          aria-label={`Message ${row.user.name}`}
                        >
                          <Mail />
                          Message
                        </button>
                        <Link
                          href={`/tutor/students/${row.user.id}`}
                          className="students-view-btn"
                          aria-label={`View ${row.user.name}`}
                        >
                          View
                          <ChevronRight />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* Message Drawer */}
      {messagingUser && (
        <MessageDrawer
          currentUserId={currentUserId}
          openWithUser={messagingUser}
          onClose={() => setMessagingUser(null)}
        />
      )}
    </div>
  );
}
