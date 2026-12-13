"use client";

import { useState } from "react";
import ProgrammeFormDialog from "./ProgrammeFormDialog";
import ProgrammeCard from "@/components/ui/ProgrammeCard";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";
import Link from "next/link";

interface Programme {
  id: string;
  title: string;
  courseCode: string | null;
  description: string;
  shortDescription: string | null;
  category: string;
  status: string;
  fullFeeUgx: number | null;
  internationalFeeUgx: number | null;
  instalmentCount: number;
  durationMonths: number | null;
  eligibilityText: string | null;
  targetAudience: string | null;
  intakeLabel: string | null;
  tutor: { name: string };
  enrolments: Array<{ id: string }>;
  intakes: Array<{ id: string; label: string | null }>;
  departments: Array<{
    department: { id: string; name: string };
  }>;
}

interface Props {
  courses: Programme[];
  departments: Array<{ id: string; name: string }>;
  canEdit: boolean;
  canPublish: boolean;
}

export default function ProgrammesClient({ courses, departments, canEdit, canPublish }: Props) {
  const [showDialog, setShowDialog] = useState(false);
  const [editingProgramme, setEditingProgramme] = useState<Programme | null>(null);
  const [filter, setFilter] = useState<string>("ALL");

  const filteredCourses = courses.filter((c) => {
    if (filter === "ALL") return true;
    return c.status === filter;
  });

  const handleEdit = (prog: Programme) => {
    setEditingProgramme(prog);
    setShowDialog(true);
  };

  const handleCreate = () => {
    setEditingProgramme(null);
    setShowDialog(true);
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
    setEditingProgramme(null);
  };

  return (
    <Container>
      <PageHeader 
        title="Academic Programmes" 
        description={`${courses.length} programme${courses.length !== 1 ? "s" : ""}`}
        actions={
          <div className="flex gap-2">
            {canEdit && (
              <button onClick={handleCreate} className="btn-primary text-sm font-semibold">
                + Create Programme
              </button>
            )}
            <Link href="/principal/courses" className="btn-ghost text-sm font-semibold no-underline">
              Manage Course Units
            </Link>
          </div>
        }
      />

      <div className="flex items-center gap-2 mb-6">
        <label className="text-sm font-bold">Filter:</label>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="input text-sm"
        >
          <option value="ALL">All ({courses.length})</option>
          <option value="PUBLISHED">
            Published ({courses.filter((c) => c.status === "PUBLISHED").length})
          </option>
          <option value="DRAFT">
            Draft ({courses.filter((c) => c.status === "DRAFT").length})
          </option>
          <option value="ARCHIVED">
            Archived ({courses.filter((c) => c.status === "ARCHIVED").length})
          </option>
        </select>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-5xl mb-4" aria-hidden="true">📚</p>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            {filter === "ALL"
              ? "No programmes configured yet."
              : `No ${filter.toLowerCase()} programmes.`}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((c) => (
            <ProgrammeCard
              key={c.id}
              title={c.title}
              status={c.status as "DRAFT" | "PUBLISHED" | "ARCHIVED"}
              description={c.shortDescription || c.description}
              tutor={c.tutor.name}
              enrolled={c.enrolments.length}
              intakeLabel={c.intakes[0]?.label || undefined}
              fee={c.fullFeeUgx}
              href={`/courses/${c.id}`}
              courseCode={c.courseCode}
            />
          ))}
        </div>
      )}

      <div className="mt-8 card bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800">
        <p className="text-sm text-amber-900 dark:text-amber-200 mb-2">
          <strong>ℹ Director Approval Required:</strong>
        </p>
        <p className="text-sm text-amber-800 dark:text-amber-300">
          New programmes and modifications require Director approval before taking effect.
        </p>
      </div>

      {showDialog && (
        <ProgrammeFormDialog
          programme={editingProgramme}
          departments={departments}
          onClose={handleCloseDialog}
        />
      )}
    </Container>
  );
}
        </p>
        <p className="text-sm text-amber-700">
          All programme changes (create, modify, archive) require Director approval before taking
          effect. When you create or edit a programme, an approval request is submitted
          automatically. Track status in{" "}
          <Link href="/principal/approval-tracking" className="underline font-medium">
            Approval Tracking
          </Link>
          .
        </p>
      </div>

      {showDialog && (
        <ProgrammeFormDialog
          programme={editingProgramme}
          departments={departments}
          onClose={handleCloseDialog}
        />
      )}
    </div>
  );
}
