"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { MessageSquare, Pin, Lock, Unlock, Eye, Trash2, Search } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";

type Thread = {
  id: string;
  title: string;
  body: string;
  pinned: boolean;
  locked: boolean;
  createdAt: Date;
  updatedAt: Date;
  author: {
    id: string;
    name: string;
    role: string;
  };
  course: {
    id: string;
    title: string;
    courseCode: string | null;
  } | null;
  _count: {
    replies: number;
  };
};

type Props = {
  threads: Thread[];
  courses: { id: string; title: string; courseCode: string | null }[];
  selectedCourseId: string | null;
  searchQuery: string;
  filterType: string;
  pinnedCount: number;
  lockedCount: number;
  canModerate: boolean;
};

export default function ForumModerationViewNew({
  threads,
  courses,
  selectedCourseId,
  searchQuery,
  filterType,
  pinnedCount,
  lockedCount,
  canModerate,
}: Props) {
  const router = useRouter();
  const [search, setSearch] = useState(searchQuery);

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams();
    
    if (key === "courseId") params.set("courseId", value);
    else if (selectedCourseId) params.set("courseId", selectedCourseId);
    
    if (key === "filter") params.set("filter", value);
    else if (filterType) params.set("filter", filterType);
    
    if (key === "search") params.set("search", value);
    else if (search) params.set("search", search);
    
    router.push(`/principal/forum?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    handleFilterChange("search", search);
  };

  const clearFilters = () => {
    setSearch("");
    router.push("/principal/forum");
  };

  const getRoleBadge = (role: string) => {
    if (role === "INSTRUCTOR") return { label: "Instructor", variant: "info" as const };
    if (role === "STUDENT") return { label: "Student", variant: "neutral" as const };
    return { label: role, variant: "neutral" as const };
  };

  const hasActiveFilters = selectedCourseId || search || filterType !== "all";

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: "Assessment", href: "/principal" },
          { label: "Discussion Forum" },
        ]}
        className="mb-4"
      />

      {/* Header */}
      <PageHeader
        title="Discussion Forum"
        subtitle="Moderate discussions, pin important threads, and manage community"
      />

      {/* Toolbar */}
      <div className="mb-6">
        <div className="flex items-center gap-3 flex-wrap mb-4">
          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 min-w-[240px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search threads..."
                className="input pl-10 w-full h-11"
              />
            </div>
          </form>

          {/* Course Filter */}
          <select
            value={selectedCourseId || ""}
            onChange={(e) => handleFilterChange("courseId", e.target.value)}
            className="input h-11 min-w-[180px]"
          >
            <option value="">All Courses</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.courseCode ? `${course.courseCode} - ` : ""}{course.title}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="btn-ghost text-sm px-4 h-11"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={() => handleFilterChange("filter", "all")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterType === "all" || !filterType
                ? "bg-primary text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            All
          </button>
          <button
            onClick={() => handleFilterChange("filter", "pinned")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterType === "pinned"
                ? "bg-primary text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            Pinned ({pinnedCount})
          </button>
          <button
            onClick={() => handleFilterChange("filter", "locked")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterType === "locked"
                ? "bg-primary text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            Locked ({lockedCount})
          </button>
          <button
            onClick={() => handleFilterChange("filter", "no-replies")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterType === "no-replies"
                ? "bg-primary text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            No replies
          </button>
        </div>

        <div className="text-sm text-gray-600 dark:text-gray-400">
          {threads.length} {threads.length === 1 ? "thread" : "threads"}
        </div>
      </div>

      {/* Thread List */}
      {threads.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="w-16 h-16" />}
          title="No threads found"
          description={hasActiveFilters ? "No threads match your filters" : "No discussion threads yet"}
          action={
            hasActiveFilters ? (
              <button onClick={clearFilters} className="btn-secondary">
                Clear filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {threads.map((thread) => {
            const roleBadge = getRoleBadge(thread.author.role);
            return (
              <div
                key={thread.id}
                className="card p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center text-sm font-semibold flex-shrink-0">
                    {thread.author.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2">
                      {thread.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                      {thread.body}
                    </p>
                    <div className="flex items-center gap-3 flex-wrap">
                      {thread.course && (
                        <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                          {thread.course.title}
                        </span>
                      )}
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {thread.author.name}
                      </span>
                      <Badge variant={roleBadge.variant} className="text-xs">
                        {roleBadge.label}
                      </Badge>
                      <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                        <MessageSquare className="w-4 h-4" />
                        <span>{thread._count.replies}</span>
                      </div>
                      <span className="text-sm text-gray-500 dark:text-gray-500">
                        {format(new Date(thread.createdAt), "d MMM yyyy")}
                      </span>
                      {thread.pinned && (
                        <Badge variant="warning">Pinned</Badge>
                      )}
                      {thread.locked && (
                        <Badge variant="danger">Locked</Badge>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  {canModerate && (
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        className="btn-primary text-sm px-4 h-9"
                        title="View thread"
                      >
                        View thread
                      </button>
                      <button
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        title={thread.pinned ? "Unpin" : "Pin"}
                        aria-label={thread.pinned ? "Unpin thread" : "Pin thread"}
                      >
                        <Pin className={`w-4 h-4 ${thread.pinned ? "text-amber-600" : "text-gray-600 dark:text-gray-400"}`} />
                      </button>
                      <button
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        title={thread.locked ? "Unlock" : "Lock"}
                        aria-label={thread.locked ? "Unlock thread" : "Lock thread"}
                      >
                        {thread.locked ? (
                          <Lock className="w-4 h-4 text-red-600" />
                        ) : (
                          <Unlock className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                        )}
                      </button>
                      <button
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        title="Delete thread"
                        aria-label="Delete thread"
                      >
                        <Trash2 className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
