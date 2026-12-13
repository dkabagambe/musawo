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
  slug: string;
  tutor: { name: string };
  _count: { enrolments: number };
  intakes: Array<{ id: string; label: string | null; startDate: Date }>;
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
        description={canEdit ? "Manage your academic programmes" : "View-only. Programme changes require Director approval via the Principal."}
        actions={
          canEdit && (
            <button onClick={handleCreate} className="btn-primary text-sm font-semibold">
              + Create Programme
            </button>
          )
        }
      />

      {courses.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-5xl mb-4" aria-hidden="true">📚</p>
          <p className="text-gray-600 dark:text-gray-400 text-sm">No programmes found.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => {
            // Show November 2026 intake uniformly for all courses
            const nov2026Intake = c.intakes.find(i => i.label?.includes("November 2026"));
            const intakeLabel = nov2026Intake?.label;
            
            return (
              <ProgrammeCard
                key={c.id}
                title={c.title}
                status={c.status as "DRAFT" | "PUBLISHED" | "ARCHIVED"}
                description={c.shortDescription || c.description}
                tutor={c.tutor.name}
                enrolled={c._count.enrolments}
                intakeLabel={intakeLabel}
                fee={c.fullFeeUgx}
                href={`/courses/${c.slug}`}
                courseCode={c.courseCode}
              />
            );
          })}
        </div>
      )}

      {canEdit && (
        <div className="mt-8 card bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800">
          <p className="text-sm text-amber-900 dark:text-amber-200 mb-2">
            <strong>ℹ Director Approval Required:</strong>
          </p>
          <p className="text-sm text-amber-800 dark:text-amber-300">
            All programme changes (create, modify, archive) require Director approval before taking
            effect. When you create or edit a programme, an approval request is submitted
            automatically. Track status in{" "}
            <Link href="/principal/approval-tracking" className="underline font-medium">
              Approval Tracking
            </Link>
            .
          </p>
        </div>
      )}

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

