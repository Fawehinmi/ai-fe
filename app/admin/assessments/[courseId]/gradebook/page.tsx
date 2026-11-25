"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Badge, Button, Card, Chip, EmptyState, ErrorState, Input, PageHeader, PageLoader, Stat, type BadgeTone } from "@/components/ui";
import { ChevronLeft, Search } from "@/components/ui/icons";
import { Download, UserCheck } from "@/components/ui/icons-extra";
import { SelectInput } from "@/components/ui/SelectInput";
import { ACTIVITY_KIND_LABELS, CATEGORIES, CATEGORY_LABELS, type ActivityKind, type GradeCategory } from "@/lib/api/activities";
import { cellText, getGradebook, LEARNER_STATUS_LABELS, type Gradebook, type GradebookRow, type GradeColumn, type LearnerStatus } from "@/lib/api/gradebook";
import { cn } from "@/lib/utils";

const STATUS_TONES: Record<LearnerStatus, BadgeTone> = { on_track: "neutral", at_risk: "danger", passed: "success", failed: "danger" };

function kindLabel(column: GradeColumn): string {
  return column.kind === "lesson_quiz" ? "Lesson quiz" : ACTIVITY_KIND_LABELS[column.kind as ActivityKind] ?? column.kind;
}

function csvEscape(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function downloadCsv(book: Gradebook, rows: GradebookRow[], categories: GradeCategory[]) {
  const header = [
    "Name",
    "Email",
    "Student ID",
    "Cohort",
    ...book.columns.map((column) => column.title),
    ...categories.map((category) => `${CATEGORY_LABELS[category]} (${book.grading.weights[category]}%)`),
    "Course grade",
    "Status",
  ];
  const lines = rows.map((row) => [
    row.name,
    row.email,
    row.studentId ?? "",
    row.cohortName ?? (row.track === "self_paced" ? "Self-paced" : "Single course"),
    ...book.columns.map((column) => cellText(row.cells[column.id]) || "Not handed in"),
    ...categories.map((category) => (row.categories[category] === null ? "" : `${row.categories[category]}%`)),
    row.grade === null ? "" : `${row.grade}%`,
    LEARNER_STATUS_LABELS[row.status],
  ]);
  const csv = "\uFEFF" + [header, ...lines].map((line) => line.map(csvEscape).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${book.course.title} gradebook ${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function GradebookPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [cohortId, setCohortId] = useState("");
  const [book, setBook] = useState<Gradebook | null>(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<LearnerStatus | "">("");

  const load = useCallback(async () => {
    try {
      setBook(await getGradebook(courseId, cohortId || undefined));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [courseId, cohortId]);

  useEffect(() => {
    load();
  }, [load]);

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (book?.rows ?? []).filter(
      (row) =>
        (!status || row.status === status) &&
        (!term || [row.name, row.email, row.studentId ?? ""].some((value) => value.toLowerCase().includes(term)))
    );
  }, [book, search, status]);

  const back = (
    <Link href={`/admin/assessments/${courseId}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" />
      Back to the course&apos;s assessments
    </Link>
  );

  if (failed) {
    return (
      <>
        {back}
        <Card>
          <ErrorState title="The gradebook didn't load" onRetry={load} />
        </Card>
      </>
    );
  }
  if (!book) {
    return (
      <>
        {back}
        <PageLoader />
      </>
    );
  }

  const categories = CATEGORIES.filter((category) => book.grading.weights[category] > 0);
  const counts = Object.fromEntries(
    (Object.keys(LEARNER_STATUS_LABELS) as LearnerStatus[]).map((key) => [key, book.rows.filter((row) => row.status === key).length])
  ) as Record<LearnerStatus, number>;

  return (
    <>
      {back}
      <PageHeader
        title={`Gradebook, ${book.course.title}`}
        description={`Weights: ${categories.map((category) => `${CATEGORY_LABELS[category]} ${book.grading.weights[category]}%`).join(", ")}. Pass mark ${book.grading.passMark}%.`}
        actions={
          <Button variant="secondary" icon={<Download />} disabled={rows.length === 0} onClick={() => downloadCsv(book, rows, categories)}>
            Download CSV
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <Stat label="Learners" value={book.summary.learners} icon={<UserCheck />} />
        <Stat label="Average grade" value={book.summary.average === null ? "None yet" : `${book.summary.average}%`} />
        <Stat label="At risk" value={book.summary.atRisk} tone={book.summary.atRisk ? "danger" : undefined} />
        <Stat label="Passed" value={book.summary.passed} tone="success" />
      </div>

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        {book.cohorts.length > 0 && (
          <div className="lg:w-56">
            <SelectInput aria-label="Cohort" value={cohortId} onChange={(event) => setCohortId(event.target.value)}>
              <option value="">Everyone</option>
              {book.cohorts.map((cohort) => (
                <option key={cohort._id} value={cohort._id}>
                  {cohort.name}
                </option>
              ))}
            </SelectInput>
          </div>
        )}
        <div className="flex-1 lg:max-w-xs">
          <Input type="search" aria-label="Search learners" placeholder="Name, email or student ID" icon={<Search />} value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Chip selected={status === ""} count={book.rows.length} onClick={() => setStatus("")}>
            Everyone
          </Chip>
          {(["at_risk", "on_track", "passed", "failed"] as LearnerStatus[]).map((key) => (
            <Chip key={key} selected={status === key} count={counts[key]} onClick={() => setStatus(key)}>
              {LEARNER_STATUS_LABELS[key]}
            </Chip>
          ))}
        </div>
      </div>

      {book.columns.length === 0 ? (
        <Card>
          <EmptyState title="Nothing to grade yet" description="Publish an activity, or add a lesson quiz, and it appears here as a column." />
        </Card>
      ) : rows.length === 0 ? (
        <Card>
          <EmptyState title="No learners match" description="Try another cohort, status or search." />
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-md border border-border bg-surface">
          <table className="min-w-full border-separate border-spacing-0 text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground">
                <th scope="col" className="sticky left-0 z-10 min-w-[13rem] border-b border-r border-border bg-surface px-3 py-2.5 font-medium">
                  Learner
                </th>
                <th scope="col" className="border-b border-border px-3 py-2.5 font-medium">
                  Status
                </th>
                <th scope="col" className="border-b border-border px-3 py-2.5 text-right font-medium">
                  Grade
                </th>
                {categories.map((category) => (
                  <th key={category} scope="col" className="whitespace-nowrap border-b border-border px-3 py-2.5 text-right font-medium">
                    {CATEGORY_LABELS[category]}
                  </th>
                ))}
                {book.columns.map((column) => (
                  <th key={column.id} scope="col" title={`${column.title}, ${kindLabel(column)}`} className="border-b border-l border-border px-3 py-2.5 font-medium">
                    <span className="block max-w-[8rem] truncate text-foreground">{column.title}</span>
                    <span className="block text-[11px] font-normal">{kindLabel(column)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.userId} className="group">
                  <th scope="row" className="sticky left-0 z-10 border-b border-r border-border bg-surface px-3 py-2 text-left font-normal group-hover:bg-muted">
                    <span className="block truncate font-medium text-foreground">{row.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {row.studentId ?? row.email}
                      {row.cohortName ? `, ${row.cohortName}` : row.track === "self_paced" ? ", self-paced" : ""}
                    </span>
                  </th>
                  <td className="border-b border-border px-3 py-2 group-hover:bg-muted">
                    <Badge tone={STATUS_TONES[row.status]} dot>
                      {LEARNER_STATUS_LABELS[row.status]}
                    </Badge>
                  </td>
                  <td className="border-b border-border px-3 py-2 text-right font-semibold tabular-nums text-foreground group-hover:bg-muted">
                    {row.grade === null ? "" : `${row.grade}%`}
                  </td>
                  {categories.map((category) => (
                    <td key={category} className="border-b border-border px-3 py-2 text-right tabular-nums text-muted-foreground group-hover:bg-muted">
                      {row.categories[category] === null ? "" : `${row.categories[category]}%`}
                    </td>
                  ))}
                  {book.columns.map((column) => {
                    const cell = row.cells[column.id];
                    const below = cell && (cell.status === "missing" || (cell.status === "graded" && (cell.percent ?? 0) < column.passPercent));
                    return (
                      <td
                        key={column.id}
                        className={cn(
                          "whitespace-nowrap border-b border-l border-border px-3 py-2 tabular-nums group-hover:bg-muted",
                          below ? "text-danger" : cell?.status === "graded" ? "text-foreground" : "text-muted-foreground"
                        )}
                      >
                        {cell?.status === "missing" ? "Missed" : cellText(cell) || <span aria-label="Not handed in">-</span>}
                        {cell?.late && <span className="ml-1 inline-block size-1.5 rounded-full bg-warning align-middle" title="Handed in late" />}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-xs text-muted-foreground">
        Red scores are below the activity&apos;s pass mark. A small dot means the work was late. Missed work counts as zero once a cohort deadline passes.
      </p>
    </>
  );
}
