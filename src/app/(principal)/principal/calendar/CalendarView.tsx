"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Calendar, FileText, GraduationCap, CalendarDays, Download, Edit2, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";

type UnifiedEvent = {
  id: string;
  date: Date;
  endDate?: Date | null;
  label: string;
  description?: string | null;
  type: "intake" | "exam" | "class" | "calendar_event";
  eventType?: string;
  isAllDay?: boolean;
  createdBy?: { id: string; name: string };
};

type Props = {
  events: UnifiedEvent[];
  canEdit: boolean;
};

export default function CalendarView({ events: initialEvents, canEdit }: Props) {
  const router = useRouter();
  const [events, setEvents] = useState(initialEvents);
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<UnifiedEvent | null>(null);
  const [deletingEventId, setDeletingEventId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const TYPE_ICON: Record<string, React.ComponentType<any>> = {
    intake: Calendar,
    exam: FileText,
    class: GraduationCap,
    calendar_event: CalendarDays,
  };

  const TYPE_COLOR: Record<string, string> = {
    intake: "border-l-amber-500",
    exam: "border-l-orange-500",
    class: "border-l-green-500",
    calendar_event: "border-l-blue-500",
  };

  const TYPE_LABEL: Record<string, string> = {
    INTAKE: "Intake Date",
    EXAM_PERIOD: "Exam Period",
    HOLIDAY: "Holiday",
    OTHER: "Other Event",
  };

  const handleCreateOrUpdate = async (formData: FormData) => {
    setLoading(true);
    try {
      const data = {
        title: formData.get("title") as string,
        description: formData.get("description") as string,
        eventDate: formData.get("eventDate") as string,
        endDate: formData.get("endDate") as string || undefined,
        eventType: formData.get("eventType") as string,
        isAllDay: formData.get("isAllDay") === "on",
      };

      if (editingEvent) {
        const response = await fetch("/api/principal/calendar", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingEvent.id, ...data }),
        });

        if (!response.ok) throw new Error("Failed to update event");
      } else {
        const response = await fetch("/api/principal/calendar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        if (!response.ok) throw new Error("Failed to create event");
      }

      setShowForm(false);
      setEditingEvent(null);
      router.refresh();
    } catch (error) {
      console.error(error);
      alert("Failed to save event");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (eventId: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/principal/calendar?id=${eventId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete event");

      router.refresh();
      setDeletingEventId(null);
    } catch (error) {
      console.error(error);
      alert("Failed to delete event");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (event: UnifiedEvent) => {
    setEditingEvent(event);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingEvent(null);
  };

  const handleExport = () => {
    window.open("/api/principal/calendar/export", "_blank");
  };

  return (
    <div className="max-w-5xl mx-auto px-8 py-6">
      <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={handleExport}
          >
            <Download className="w-4 h-4" />
            Export .ics
          </Button>
          {canEdit && (
            <Button onClick={() => setShowForm(true)}>
              <CalendarDays className="w-4 h-4" />
              Add Event
            </Button>
          )}
        </div>
      </div>

      {showForm && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            {editingEvent ? "Edit Event" : "Create Calendar Event"}
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleCreateOrUpdate(new FormData(e.currentTarget));
            }}
          >
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  required
                  defaultValue={editingEvent?.label}
                  className="w-full h-11 px-3 py-2.5 bg-white dark:bg-gray-950 border border-gray-300 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                  placeholder="e.g., Winter Break, Exam Period"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
                <textarea
                  name="description"
                  rows={3}
                  defaultValue={editingEvent?.description || ""}
                  className="w-full px-3 py-2.5 bg-white dark:bg-gray-950 border border-gray-300 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                  placeholder="Additional details..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Event Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="eventType"
                    required
                    defaultValue={editingEvent?.eventType || "OTHER"}
                    className="w-full h-11 px-3 py-2.5 bg-white dark:bg-gray-950 border border-gray-300 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                  >
                    <option value="INTAKE">Intake Date</option>
                    <option value="EXAM_PERIOD">Exam Period</option>
                    <option value="HOLIDAY">Holiday</option>
                    <option value="OTHER">Other Event</option>
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mt-7">
                    <input
                      type="checkbox"
                      name="isAllDay"
                      defaultChecked={editingEvent?.isAllDay ?? true}
                      className="w-4 h-4 text-amber-600 border-gray-300 rounded focus:ring-amber-500"
                    />
                    All-day event
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Start Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="eventDate"
                    required
                    defaultValue={
                      editingEvent?.date
                        ? new Date(editingEvent.date).toISOString().split("T")[0]
                        : ""
                    }
                    className="w-full h-11 px-3 py-2.5 bg-white dark:bg-gray-950 border border-gray-300 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">End Date (Optional)</label>
                  <input
                    type="date"
                    name="endDate"
                    defaultValue={
                      editingEvent?.endDate
                        ? new Date(editingEvent.endDate).toISOString().split("T")[0]
                        : ""
                    }
                    className="w-full h-11 px-3 py-2.5 bg-white dark:bg-gray-950 border border-gray-300 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : editingEvent ? "Update Event" : "Create Event"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={handleCancel}
                disabled={loading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No events scheduled"
          description="Create calendar events for holidays, deadlines, and important dates."
          action={
            canEdit ? (
              <Button onClick={() => setShowForm(true)}>Add Event</Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {events.map((e) => {
            const IconComponent = TYPE_ICON[e.type];
            return (
              <div
                key={`${e.type}-${e.id}`}
                className={`bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 border-l-4 ${TYPE_COLOR[e.type]} p-4`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg">
                      <IconComponent className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">{e.label}</p>
                      {e.description && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{e.description}</p>
                      )}
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1.5">
                        {format(new Date(e.date), "d MMM yyyy")}
                        {e.endDate && ` - ${format(new Date(e.endDate), "d MMM yyyy")}`}
                      </p>
                      {e.eventType && (
                        <Badge variant="neutral" className="mt-2">
                          {TYPE_LABEL[e.eventType] || e.eventType}
                        </Badge>
                      )}
                    </div>
                  </div>

                  {canEdit && e.type === "calendar_event" && (
                    <div className="flex gap-2 flex-shrink-0">
                      {deletingEventId === e.id ? (
                        <div className="flex items-center gap-2 bg-red-50 dark:bg-red-900/20 px-3 py-1.5 rounded-lg">
                          <span className="text-xs text-red-700 dark:text-red-300 font-medium whitespace-nowrap">Delete?</span>
                          <button
                            onClick={() => handleDelete(e.id)}
                            disabled={loading}
                            className="text-xs font-semibold text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => setDeletingEventId(null)}
                            disabled={loading}
                            className="text-xs font-semibold text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => handleEdit(e)}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                            title="Edit event"
                            aria-label="Edit event"
                          >
                            <Edit2 className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                          </button>
                          <button
                            onClick={() => setDeletingEventId(e.id)}
                            className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            title="Delete event"
                            aria-label="Delete event"
                          >
                            <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 rounded-xl text-sm">
        <p className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Calendar Notes</p>
        <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1 ml-5 list-disc">
          <li>Exam periods are derived from published exams</li>
          <li>Classes show all scheduled live sessions</li>
          <li>Custom calendar events can be created for holidays, deadlines, important dates, etc.</li>
          <li>Export the calendar as .ics to subscribe in Outlook, Google Calendar, or Apple Calendar</li>
        </ul>
      </div>
    </div>
  );
}
