"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { FileText, Video, Link as LinkIcon, Eye, Edit, Archive, Search, X } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";

type Material = {
  id: string;
  title: string;
  type: string;
  bunnyVideoId: string | null;
  notesS3Key: string | null;
  isFreePreview: boolean;
  archivedAt: Date | null;
  durationSec: number | null;
  visibleScope: string;
  createdAt: Date;
  block: {
    id: string;
    title: string;
    course: {
      id: string;
      title: string;
      courseCode: string;
    };
  };
  _count: {
    progress: number;
  };
};

type Props = {
  materials: Material[];
  courses: { id: string; title: string; courseCode: string }[];
  selectedCourseId: string | null;
  searchQuery: string;
  statusFilter: string;
  typeFilter: string;
  archivedCount: number;
  canUpload: boolean;
  canArchive: boolean;
  userId: string;
};

export default function MaterialsViewNew({
  materials,
  courses,
  selectedCourseId,
  searchQuery,
  statusFilter,
  typeFilter,
  archivedCount,
  canUpload,
}: Props) {
  const router = useRouter();
  const [search, setSearch] = useState(searchQuery);

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams();
    if (key === "courseId") params.set("courseId", value);
    else if (selectedCourseId) params.set("courseId", selectedCourseId);
    
    if (key === "type") params.set("type", value);
    else if (typeFilter) params.set("type", typeFilter);
    
    if (key === "status") params.set("status", value);
    else if (statusFilter) params.set("status", statusFilter);
    
    if (key === "search") params.set("search", value);
    else if (search) params.set("search", search);
    
    router.push(`/principal/materials?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    handleFilterChange("search", search);
  };

  const clearFilters = () => {
    setSearch("");
    router.push("/principal/materials");
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "VIDEO": return <Video className="w-4 h-4" />;
      case "NOTES": return <FileText className="w-4 h-4" />;
      case "QUIZ": return <FileText className="w-4 h-4" />;
      default: return <LinkIcon className="w-4 h-4" />;
    }
  };

  const getTypeBadge = (type: string) => {
    const labels: Record<string, string> = {
      VIDEO: "Video",
      NOTES: "Notes",
      QUIZ: "Quiz",
      LINK: "Link",
    };
    return labels[type] || type;
  };

  const getVisibilityBadge = (scope: string, isFreePreview: boolean) => {
    if (isFreePreview) return { label: "Free Preview", variant: "info" as const };
    if (scope === "PUBLIC") return { label: "Public", variant: "success" as const };
    return { label: "Enrolled Only", variant: "neutral" as const };
  };

  const hasActiveFilters = selectedCourseId || search || typeFilter || statusFilter !== "active";

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: "Assessment", href: "/principal" },
          { label: "Learning Materials" },
        ]}
        className="mb-4"
      />

      {/* Header */}
      <PageHeader
        title="Learning Materials"
        subtitle="Manage course content, videos, notes, and resources"
        action={
          canUpload && (
            <button className="btn-primary">
              Upload Material
            </button>
          )
        }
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
                placeholder="Search materials..."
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

          {/* Type Filter */}
          <select
            value={typeFilter || ""}
            onChange={(e) => handleFilterChange("type", e.target.value)}
            className="input h-11 min-w-[140px]"
          >
            <option value="">All Types</option>
            <option value="VIDEO">Video</option>
            <option value="NOTES">Notes</option>
            <option value="QUIZ">Quiz</option>
            <option value="LINK">Link</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter || "active"}
            onChange={(e) => handleFilterChange("status", e.target.value)}
            className="input h-11 min-w-[140px]"
          >
            <option value="active">Active</option>
            <option value="archived">Archived ({archivedCount})</option>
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

        <div className="text-sm text-gray-600 dark:text-gray-400">
          {materials.length} {materials.length === 1 ? "material" : "materials"}
        </div>
      </div>

      {/* Materials Table/List */}
      {materials.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-16 h-16" />}
          title="No materials yet"
          description={hasActiveFilters ? "No materials match your filters" : "Upload your first learning material"}
          action={
            canUpload && !hasActiveFilters ? (
              <button className="btn-primary">
                Upload Material
              </button>
            ) : hasActiveFilters ? (
              <button onClick={clearFilters} className="btn-secondary">
                Clear filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Type
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Title
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Course
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Visibility
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Views
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Uploaded
                  </th>
                  <th className="text-right px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {materials.map((material) => {
                  const visibility = getVisibilityBadge(material.visibleScope, material.isFreePreview);
                  return (
                    <tr key={material.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <div className="text-gray-600 dark:text-gray-400">
                            {getTypeIcon(material.type)}
                          </div>
                          <Badge variant="neutral" className="text-xs">
                            {getTypeBadge(material.type)}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div>
                          <div className="font-semibold text-gray-900 dark:text-gray-100">
                            {material.title}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {material.block.title}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm text-gray-900 dark:text-gray-100">
                          {material.block.course.courseCode && (
                            <span className="font-medium">{material.block.course.courseCode} - </span>
                          )}
                          {material.block.course.title}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant={visibility.variant}>
                          {visibility.label}
                        </Badge>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-sm text-gray-900 dark:text-gray-100">
                          {material._count.progress}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {format(new Date(material.createdAt), "d MMM yyyy")}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                            title="Preview"
                            aria-label="Preview material"
                          >
                            <Eye className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                          </button>
                          <button
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                            title="Edit"
                            aria-label="Edit material"
                          >
                            <Edit className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                          </button>
                          <button
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                            title={material.archivedAt ? "Restore" : "Archive"}
                            aria-label={material.archivedAt ? "Restore material" : "Archive material"}
                          >
                            <Archive className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
