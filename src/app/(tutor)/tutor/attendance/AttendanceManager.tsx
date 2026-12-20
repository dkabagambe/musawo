"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type ClassItem = { id: string; courseId: string; title: string; course: string; scheduledAt: string; status: string };
type Student = {
  id: string;
  name: string;
  studentNumber: string | null;
  present: boolean;
  joinedAt?: string | null;   // ← from attendance.joinedAt — was student seen in the room?
  selfCheckedInAt?: string | null;  // ← from attendance.selfCheckedInAt — did student click "Mark attendance"?
  startMark?: string | null;
  endMark?: string | null;
  startComment?: string | null;
  endComment?: string | null;
  canSpeak?: boolean;
  isMuted?: boolean;
  isPresenter?: boolean;
  speakStatus?: string | null;
};
type WaitingStudent = { userId: string; name: string; studentNumber: string | null; admissionRequestedAt: string; handRaisedAt?: string | null };
type Presence = { id: string; name: string; status: string; lastSeenAt: string | null; classTitle: string | null };

/** Derive the best default mark for a student who has no saved mark yet. */
function defaultMark(joinedAt: string | null | undefined): string {
  return joinedAt ? "PRESENT" : "ABSENT";
}

export default function AttendanceManager({
  classes,
  initialClassId,
  canMark,
  canAdmit,
  canExport,
}: {
  classes: ClassItem[];
  initialClassId?: string;
  canMark: boolean;
  canAdmit: boolean;
  canExport: boolean;
}) {
  const router = useRouter();
  const [classId, setClassId] = useState(initialClassId ?? classes[0]?.id ?? "");
  const [students, setStudents] = useState<Student[]>([]);
  const [waiting, setWaiting] = useState<WaitingStudent[]>([]);
  const [raisedHands, setRaisedHands] = useState<WaitingStudent[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [autoFilled, setAutoFilled] = useState(false); // true when marks were pre-filled from join data
  const [notifications, setNotifications] = useState<Array<{ id: string; message: string; type: "checkin" | "join" }>>([]);
  const [previousSelfCheckIns, setPreviousSelfCheckIns] = useState<Set<string>>(new Set());
  const [presence, setPresence] = useState<{
    online: number;
    inClass: number;
    total: number;
    students: Presence[];
  }>({ online: 0, inClass: 0, total: 0, students: [] });
  const [rollCallPoint, setRollCallPoint] = useState<"start" | "end">("start");

  // ── Load students + marks ───────────────────────────────────────────────
  useEffect(() => {
    if (!classId) return;
    setLoading(true);
    setAutoFilled(false);

    const load = () =>
      fetch(`/api/tutor/attendance?classId=${encodeURIComponent(classId)}`)
        .then((r) => r.json())
        .then((data) => {
          let anyAutoFilled = false;
          const mapped: Student[] = (data.students ?? []).map((student: Student) => {
            const mark = (data.marks ?? []).find(
              (row: { userId: string }) => row.userId === student.id,
            );
            const joinedAt: string | null = mark?.joinedAt ?? null;
            const selfCheckedInAt: string | null = mark?.selfCheckedInAt ?? null;

            // If a mark was already saved by the tutor, keep it.
            // Otherwise pre-fill from join data: joined → PRESENT, no join → ABSENT.
            const hadSavedStartMark = mark?.startMark != null;
            const hadSavedEndMark   = mark?.endMark   != null;

            if (!hadSavedStartMark) anyAutoFilled = true;

            return {
              ...student,
              joinedAt,
              selfCheckedInAt,
              startMark:    hadSavedStartMark ? mark!.startMark  : defaultMark(joinedAt),
              endMark:      hadSavedEndMark   ? mark!.endMark    : null,
              startComment: mark?.startComment ?? null,
              endComment:   mark?.endComment   ?? null,
              canSpeak:     mark?.canSpeak,
              isMuted:      mark?.isMuted,
              isPresenter:  mark?.isPresenter,
              speakStatus:  mark?.speakStatus,
            };
          });

          setStudents(mapped);
          setWaiting(data.waiting ?? []);
          setRaisedHands(data.raisedHands ?? []);
          
          // Detect new self check-ins for notifications
          const currentSelfCheckIns = new Set(
            mapped.filter(s => s.selfCheckedInAt).map(s => s.id)
          );
          
          // Find new check-ins (not in previous set)
          if (previousSelfCheckIns.size > 0) {
            mapped.forEach(student => {
              if (student.selfCheckedInAt && !previousSelfCheckIns.has(student.id)) {
                // New check-in detected!
                const notificationId = `checkin-${student.id}-${Date.now()}`;
                setNotifications(prev => [...prev, {
                  id: notificationId,
                  message: `${student.name} self-checked in`,
                  type: "checkin"
                }]);
                // Auto-remove notification after 10 seconds
                setTimeout(() => {
                  setNotifications(prev => prev.filter(n => n.id !== notificationId));
                }, 10000);
              }
            });
          }
          
          setPreviousSelfCheckIns(currentSelfCheckIns);
          
          // Only show the banner on the first load when there is real join data
          if (anyAutoFilled && mapped.some((s) => s.joinedAt)) {
            setAutoFilled(true);
          }
        })
        .catch(() => setMessage("Could not load the class list."))
        .finally(() => setLoading(false));

    void load();
    const timer = setInterval(load, 10_000);
    return () => clearInterval(timer);
  }, [classId]);

  // ── Live presence via SSE ───────────────────────────────────────────────
  useEffect(() => {
    const selectedClass = classes.find((item) => item.id === classId);
    if (!selectedClass) return;
    let active = true;

    const load = () =>
      fetch(`/api/tutor/presence?courseId=${encodeURIComponent(selectedClass.courseId)}`, {
        cache: "no-store",
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => { if (active && data) setPresence(data); })
        .catch(() => undefined);

    void load();
    const timer = setInterval(load, 30_000);

    const stream = new EventSource(
      `/api/tutor/presence/stream?courseId=${encodeURIComponent(selectedClass.courseId)}`,
    );
    stream.onmessage = (event) => {
      try {
        const update = JSON.parse(event.data) as {
          userId?: string;
          presence?: { lastSeenAt: number; classId: string | null } | null;
          users?: Array<{ userId: string; presence: { lastSeenAt: number; classId: string | null } | null }>;
        };
        const updates =
          update.users ??
          (update.userId ? [{ userId: update.userId, presence: update.presence ?? null }] : []);
        if (!updates.length) return;
        setPresence((current) => {
          const byId = new Map(updates.map((item) => [item.userId, item.presence]));
          const students = current.students.map((student) => {
            if (!byId.has(student.id)) return student;
            const item = byId.get(student.id);
            return {
              ...student,
              status: !item ? "offline" : item.classId ? "in_class" : "online",
              lastSeenAt: item ? new Date(item.lastSeenAt).toISOString() : student.lastSeenAt,
            };
          });
          return {
            ...current,
            students,
            online: students.filter((s) => s.status !== "offline").length,
            inClass: students.filter((s) => s.status === "in_class").length,
          };
        });
      } catch { /* keep the last good presence snapshot */ }
    };

    return () => {
      active = false;
      clearInterval(timer);
      stream.close();
    };
  }, [classId, classes]);

  // ── Bulk mark ───────────────────────────────────────────────────────────
  function setAll(mark: string) {
    setStudents((rows) =>
      rows.map((row) => ({
        ...row,
        ...(rollCallPoint === "start"
          ? { startMark: mark, present: ["PRESENT", "LATE"].includes(mark) }
          : { endMark: mark,   present: ["PRESENT", "LATE"].includes(mark) }),
      })),
    );
  }

  // ── Save roll call ──────────────────────────────────────────────────────
  async function save() {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/tutor/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "rollcall",
          classId,
          point: rollCallPoint,
          marks: students.map((student) => {
            const status =
              rollCallPoint === "start"
                ? student.startMark ?? defaultMark(student.joinedAt)
                : student.endMark   ?? defaultMark(student.joinedAt);
            const comment =
              rollCallPoint === "start" ? student.startComment : student.endComment;
            return {
              studentId: student.id,
              status,
              ...(comment && comment.trim() ? { comment: comment.trim() } : {}),
            };
          }),
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setMessage(`Attendance saved for ${data.saved} students.`);
        setAutoFilled(false); // banner no longer needed once saved
      } else {
        setMessage(data.error ?? "Could not save attendance.");
      }
    } catch {
      setMessage("Could not save attendance.");
    } finally {
      setSaving(false);
    }
  }

  // ── Admission helpers ───────────────────────────────────────────────────
  async function admit(studentIds: string[]) {
    const response = await fetch("/api/tutor/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "admit", classId, studentIds }),
    });
    if (response.ok) setWaiting((rows) => rows.filter((row) => !studentIds.includes(row.userId)));
    else setMessage("Could not admit the selected student or students.");
  }

  async function admitAllEnrolled() {
    const response = await fetch("/api/tutor/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "admit_all", classId }),
    });
    if (response.ok) setWaiting([]);
    else setMessage("Could not admit all enrolled students.");
  }

  // ── Interaction controls ────────────────────────────────────────────────
  async function control(
    studentId: string,
    update: { canSpeak?: boolean; isMuted?: boolean; isPresenter?: boolean },
  ) {
    const response = await fetch("/api/tutor/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "controls", classId, studentId, ...update }),
    });
    const data = await response.json();
    if (!response.ok) setMessage(data.error ?? "Could not update interaction controls.");
    else setMessage(data.providerSupport ?? "Updated.");
    if (response.ok) {
      setStudents((rows) =>
        rows.map((row) =>
          row.id !== studentId
            ? row
            : {
                ...row,
                ...update,
                speakStatus:
                  update.canSpeak === true
                    ? "CAN_SPEAK"
                    : update.canSpeak === false
                    ? "LISTEN_ONLY"
                    : row.speakStatus,
              },
        ),
      );
    }
  }

  async function controlAll(isMuted: boolean) {
    const response = await fetch("/api/tutor/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "controls_all", classId, canSpeak: !isMuted, isMuted }),
    });
    const data = await response.json();
    if (response.ok) {
      setStudents((rows) => rows.map((row) => ({ ...row, canSpeak: !isMuted, isMuted })));
      setMessage(data.providerSupport ?? "Updated all microphones.");
    } else {
      setMessage(data.error ?? "Could not update all microphones.");
    }
  }

  const selected = classes.find((item) => item.id === classId);

  // Count how many marks have been auto-filled from join data (not yet saved)
  const autoFilledCount = autoFilled
    ? students.filter((s) => s.joinedAt && !s.present).length +
      students.filter((s) => s.joinedAt).length
    : 0;
  const joinedCount  = students.filter((s) => s.joinedAt).length;
  const presentCount = students.filter((s) =>
    ["PRESENT", "LATE"].includes(
      rollCallPoint === "start"
        ? (s.startMark ?? "ABSENT")
        : (s.endMark ?? s.startMark ?? "ABSENT"),
    ),
  ).length;

  return (
    <main className="attendance-page">
      <div className="attendance-content">
        {/* Floating Notifications */}
        {notifications.length > 0 && (
          <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className="bg-primary text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-slide-in"
              >
                <span className="text-2xl">✓</span>
                <div className="flex-1">
                  <p className="font-semibold text-sm">{notification.message}</p>
                  <p className="text-xs opacity-85">Student marked their own attendance</p>
                </div>
                <button
                  onClick={() => setNotifications(prev => prev.filter(n => n.id !== notification.id))}
                  className="text-white opacity-75 hover:opacity-100 transition-opacity"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="attendance-header">
          <div className="attendance-header-top">
            <div className="attendance-header-left">
              <h1 className="attendance-title">Class attendance</h1>
              <p className="attendance-subtitle">
                Mark and review attendance for your assigned courses.
              </p>
            </div>
            <button
              onClick={() => router.back()}
              className="attendance-back-btn"
              aria-label="Go back"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                  clipRule="evenodd"
                />
              </svg>
              Back
            </button>
          </div>
        </div>

      {classes.length === 0 ? (
        <div className="attendance-empty">
          <div className="attendance-empty-icon">📅</div>
          <h3 className="attendance-empty-title">No classes scheduled</h3>
          <p className="attendance-empty-text">
            No classes are scheduled for your assigned courses yet.
          </p>
        </div>
      ) : (
        <>
          {/* Class picker */}
          <div className="attendance-class-card">
            <div className="attendance-class-header">
              <div className="attendance-class-info">
                <label className="attendance-class-label">Class</label>
                <select
                  className="attendance-class-select"
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                >
                  {classes.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.course} · {item.title} ·{" "}
                      {new Date(item.scheduledAt).toLocaleDateString("en-UG")}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="attendance-class-card">
            {/* Card Header: Title + Course on left, Badges on right */}
            <div className="attendance-card-header-row">
              <div className="attendance-card-header-left">
                <h2 className="attendance-card-title">{selected?.title}</h2>
                <p className="attendance-card-course">{selected?.course}</p>
              </div>
              {!loading && students.length > 0 && (
                <div className="attendance-card-badges">
                  <span className="attendance-badge present">
                    {presentCount} present
                  </span>
                  <span className="attendance-badge absent">
                    {students.length - presentCount} absent / other
                  </span>
                  {joinedCount > 0 && (
                    <span className="attendance-badge joined">
                      {joinedCount} joined the room
                    </span>
                  )}
                  {students.filter(s => s.selfCheckedInAt).length > 0 && (
                    <span className="attendance-badge checked-in">
                      {students.filter(s => s.selfCheckedInAt).length} self-checked in
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Toolbar with grouped buttons */}
            <div className="attendance-toolbar">
              {canMark && (
                <>
                  <div className="attendance-toolbar-group">
                    <select
                      className="attendance-mark-select"
                      style={{width: '140px', height: '40px'}}
                      value={rollCallPoint}
                      onChange={(e) => setRollCallPoint(e.target.value as "start" | "end")}
                    >
                      <option value="start">Start roll call</option>
                      <option value="end">End roll call</option>
                    </select>
                  </div>
                  <span className="attendance-toolbar-divider"></span>
                  <div className="attendance-toolbar-group">
                    <button
                      type="button"
                      className="attendance-btn-primary"
                      onClick={() => setAll("PRESENT")}
                    >
                      Mark all present
                    </button>
                    <button
                      type="button"
                      className="attendance-btn-outline-gray danger"
                      onClick={() => setAll("ABSENT")}
                    >
                      Mark all absent
                    </button>
                  </div>
                </>
              )}
              {canAdmit && selected?.status === "LIVE" && (
                <>
                  <span className="attendance-toolbar-divider"></span>
                  <div className="attendance-toolbar-group">
                    <button
                      type="button"
                      className="attendance-btn-outline"
                      onClick={() => controlAll(false)}
                    >
                      Allow all microphones
                    </button>
                    <button
                      type="button"
                      className="attendance-btn-outline-gray"
                      onClick={() => controlAll(true)}
                    >
                      Mute all
                    </button>
                  </div>
                </>
              )}
              {canExport && (
                <>
                  <span className="attendance-toolbar-divider"></span>
                  <div className="attendance-toolbar-group ml-auto">
                    <a
                      className="attendance-btn-outline"
                      href={`/api/tutor/attendance/export?classId=${classId}&format=csv`}
                    >
                      Download attendance CSV
                    </a>
                    <a
                      className="attendance-btn-outline"
                      href={`/api/tutor/attendance/export?classId=${classId}&format=pdf`}
                    >
                      Download attendance PDF
                    </a>
                  </div>
                </>
              )}
            </div>

            {/* Info Boxes */}
            {(students.filter(s => s.selfCheckedInAt).length > 0 || (autoFilled && joinedCount > 0)) && canMark && (
              <div className="attendance-info-boxes">
                {/* Self-check-in info banner */}
                {students.filter(s => s.selfCheckedInAt).length > 0 && (
                  <div className="attendance-info-box checked-in">
                    <span className="attendance-info-box-icon">✓</span>
                    <div className="attendance-info-box-content">
                      <strong>{students.filter(s => s.selfCheckedInAt).length} student{students.filter(s => s.selfCheckedInAt).length !== 1 ? "s" : ""}</strong> self-checked in by clicking "Mark attendance" button — 
                      their attendance is <strong>already saved</strong> as Present. No action needed from you.
                    </div>
                  </div>
                )}

                {/* Auto-fill info banner — shown only when marks were pre-filled and not yet saved */}
                {autoFilled && joinedCount > 0 && (
                  <div className="attendance-info-box joined">
                    <span className="attendance-info-box-icon">ℹ️</span>
                    <div className="attendance-info-box-content">
                      <strong>{joinedCount} student{joinedCount !== 1 ? "s" : ""}</strong> joined
                      this class — their marks have been pre-filled as{" "}
                      <strong>Present</strong>. Students who did not join are marked{" "}
                      <strong>Absent</strong>. Review, adjust if needed, then save.
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Student list */}
            {loading ? (
              <div className="attendance-loading">Loading students…</div>
            ) : students.length === 0 ? (
              <div className="attendance-empty">
                <div className="attendance-empty-icon">👥</div>
                <h3 className="attendance-empty-title">No enrolled students</h3>
                <p className="attendance-empty-text">
                  No enrolled students for this class.
                </p>
              </div>
            ) : (
              <div className="attendance-list">
                {students.map((student) => {
                  const currentMark =
                    rollCallPoint === "start"
                      ? student.startMark ?? defaultMark(student.joinedAt)
                      : student.endMark   ?? defaultMark(student.joinedAt);

                  return (
                    <div
                      key={student.id}
                      className="attendance-list-row"
                    >
                      {/* Name + attendance badges */}
                      <div className="attendance-student-cell">
                        <span className="attendance-student-name">{student.name}</span>
                        <div className="attendance-student-badges">
                          {student.selfCheckedInAt && (
                            <span
                              className="attendance-student-badge checked-in"
                              title={`Self-checked in at ${new Date(student.selfCheckedInAt).toLocaleTimeString("en-UG")}`}
                            >
                              ✓ checked in
                            </span>
                          )}
                          {student.joinedAt && (
                            <span
                              className="attendance-student-badge joined"
                              title={`Joined at ${new Date(student.joinedAt).toLocaleTimeString("en-UG")}`}
                            >
                              ● joined
                            </span>
                          )}
                          {!student.selfCheckedInAt && !student.joinedAt && (
                            <span className="attendance-student-badge not-seen">
                              ○ not seen
                            </span>
                          )}
                        </div>
                      </div>

                      <span className="attendance-student-id">
                        {student.studentNumber ?? "—"}
                      </span>

                      {canMark && (
                        <>
                          <select
                            className={`attendance-mark-select ${currentMark === 'PRESENT' ? 'present' : currentMark === 'ABSENT' ? 'absent' : ''}`}
                            value={currentMark}
                            onChange={(e) =>
                              setStudents((rows) =>
                                rows.map((row) =>
                                  row.id !== student.id
                                    ? row
                                    : {
                                        ...row,
                                        ...(rollCallPoint === "start"
                                          ? { startMark: e.target.value }
                                          : { endMark:   e.target.value }),
                                        present: ["PRESENT", "LATE"].includes(e.target.value),
                                      },
                                ),
                              )
                            }
                          >
                            <option value="PRESENT">Present</option>
                            <option value="LATE">Late</option>
                            <option value="ABSENT">Absent</option>
                            <option value="EXCUSED">Excused</option>
                          </select>

                          <input
                            className="attendance-comment-input"
                            aria-label={`Roll call comment for ${student.name}`}
                            placeholder="Comment (optional)"
                            value={
                              rollCallPoint === "start"
                                ? student.startComment ?? ""
                                : student.endComment   ?? ""
                            }
                            onChange={(e) =>
                              setStudents((rows) =>
                                rows.map((row) =>
                                  row.id !== student.id
                                    ? row
                                    : {
                                        ...row,
                                        ...(rollCallPoint === "start"
                                          ? { startComment: e.target.value }
                                          : { endComment:   e.target.value }),
                                      },
                                ),
                              )
                            }
                          />
                        </>
                      )}

                      {/* Interaction controls (live class only) */}
                      {canAdmit && selected?.id && (
                        <div className="attendance-mic-actions">
                          <span className="attendance-mic-status">
                            {student.speakStatus === "CAN_SPEAK"
                              ? "Speaking"
                              : student.speakStatus === "REQUESTED"
                              ? "Requested"
                              : "Listen only"}
                          </span>
                          <button
                            type="button"
                            className={`attendance-mic-btn primary ${student.canSpeak ? 'active' : ''}`}
                            title="Allow or revoke speaking"
                            onClick={() =>
                              control(student.id, {
                                canSpeak: !student.canSpeak,
                                isMuted: Boolean(student.canSpeak),
                              })
                            }
                          >
                            {student.canSpeak ? "Revoke" : "Allow to speak"}
                          </button>
                          <button
                            type="button"
                            className={`attendance-mic-btn ${student.isPresenter ? 'active' : ''}`}
                            title="Grant or revoke presenter rights"
                            onClick={() =>
                              control(student.id, { isPresenter: !student.isPresenter })
                            }
                          >
                            {student.isPresenter ? "Revoke presenter" : "Presenter"}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Save row */}
            {canMark && students.length > 0 && (
              <div className="attendance-save-row">
                <p className="attendance-save-message">{message}</p>
                <button
                  type="button"
                  className="attendance-save-btn"
                  disabled={saving || loading}
                  onClick={save}
                >
                  {saving ? "Saving…" : "Save attendance"}
                </button>
              </div>
            )}
          </div>

          {/* Waiting room */}
          {(waiting.length > 0 || (canAdmit && selected?.status === "LIVE")) && (
            <div className="attendance-waiting-card">
              <div className="attendance-waiting-header">
                <div>
                  <h2 className="attendance-waiting-title">Waiting room</h2>
                  <p className="attendance-waiting-subtitle">
                    {waiting.length} student{waiting.length === 1 ? "" : "s"} waiting for entry
                  </p>
                </div>
                {canAdmit && (
                  <div className="attendance-actions">
                    <button
                      type="button"
                      className="attendance-btn-outline"
                      disabled={!waiting.length}
                      onClick={() => admit(waiting.map((row) => row.userId))}
                    >
                      Admit requests
                    </button>
                    <button
                      type="button"
                      className="attendance-btn-primary"
                      onClick={admitAllEnrolled}
                    >
                      Admit all enrolled
                    </button>
                  </div>
                )}
              </div>
              {waiting.length === 0 ? (
                <div className="attendance-waiting-empty">No current requests</div>
              ) : (
                <div className="attendance-waiting-list">
                  {waiting.map((row) => (
                    <div key={row.userId} className="attendance-waiting-row">
                      <div className="attendance-waiting-student">
                        <div className="attendance-waiting-name">
                          {row.name}
                          {row.handRaisedAt && (
                            <span className="text-xs text-amber-700 ml-2">Raised hand</span>
                          )}
                        </div>
                        {row.studentNumber && (
                          <div className="attendance-waiting-id">{row.studentNumber}</div>
                        )}
                      </div>
                      {canAdmit && (
                        <button
                          type="button"
                          className="attendance-btn-outline"
                          onClick={() => admit([row.userId])}
                        >
                          Admit
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Raised hands */}
          {raisedHands.length > 0 && (
            <div className="attendance-class-card">
              <h2 className="attendance-section-title" style={{marginBottom: '12px'}}>Raised hands</h2>
              <div className="attendance-waiting-list">
                {raisedHands.map((row) => (
                  <div key={row.userId} className="attendance-waiting-row">
                    <span className="attendance-waiting-name">{row.name}</span>
                    <button
                      type="button"
                      className="attendance-btn-outline"
                      onClick={() => control(row.userId, { canSpeak: true, isMuted: false })}
                    >
                      Allow to speak
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Student presence */}
          <div className="attendance-presence-card">
            <div className="attendance-presence-header">
              <div>
                <h2 className="attendance-waiting-title">Student presence</h2>
                <p className="attendance-waiting-subtitle">
                  Refreshes every 30 seconds. Online means a recent platform heartbeat.
                </p>
              </div>
              <div className="attendance-presence-summary">
                <div className="attendance-presence-stat">
                  <strong>{presence.online}</strong>
                  <span>online</span>
                </div>
                <div className="attendance-presence-stat">
                  <strong>{presence.inClass}</strong>
                  <span>in class</span>
                </div>
                <div className="attendance-presence-stat">
                  <span>{presence.total} enrolled</span>
                </div>
              </div>
            </div>
            <div className="attendance-presence-list">
              {presence.students.map((student) => (
                <div key={student.id} className="attendance-presence-row">
                  <div className="attendance-presence-student">
                    <span
                      className={`attendance-presence-dot ${
                        student.status === "in_class"
                          ? "in-class"
                          : student.status === "online"
                          ? "online"
                          : "offline"
                      }`}
                    />
                    <span className="attendance-presence-name">{student.name}</span>
                  </div>
                  <div className="attendance-presence-status">
                    {student.lastSeenAt && (
                      <span className="attendance-presence-time">
                        {new Date(student.lastSeenAt).toLocaleTimeString("en-UG", {hour: '2-digit', minute: '2-digit'})}
                      </span>
                    )}
                    {student.status === "in_class" && (
                      <span className="attendance-presence-badge">in class</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      </div>
    </main>
  );
}
