"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  PageHeader,
  PageLoader,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  type BadgeTone,
} from "@/components/ui";
import { Plus } from "@/components/ui/icons";
import { CalendarDays } from "@/components/ui/icons-extra";
import { SelectInput } from "@/components/ui/SelectInput";
import { CohortDialog } from "@/components/admin/CohortDialog";
import {
  ALL_COHORT_STATUSES,
  COHORT_STATUS_LABELS,
  cohortProgramme,
  cohortProgrammeId,
  LEARNING_MODE_LABELS,
  listCohorts,
  personName,
  type Cohort,
  type CohortStatus,
} from "@/lib/api/cohorts";
import { listProgrammes, type ProgrammeListItem } from "@/lib/api/programmes";
import { hasRole, rolesOf, ROLES } from "@/lib/roles";
import { formatDate } from "@/lib/utils";

const STATUS_TONES: Record<CohortStatus, BadgeTone> = {
  planned: "neutral",
  open: "primary",
  running: "success",
  completed: "neutral",
  cancelled: "danger",
};

export default function CohortsPage() {
  const { data: session } = useSession();
  const isAdmin = hasRole(rolesOf(session), ROLES.ADMIN);

  const [cohorts, setCohorts] = useState<Cohort[] | null>(null);
  const [programmes, setProgrammes] = useState<ProgrammeListItem[]>([]);
  const [failed, setFailed] = useState(false);
  const [programmeFilter, setProgrammeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<CohortStatus | "all">("all");
  const [dialog, setDialog] = useState<{ cohort: Cohort | null } | null>(null);

  const load = useCallback(async () => {
    try {
      const [cohortList, programmeList] = await Promise.all([listCohorts(), listProgrammes()]);
      setCohorts(cohortList);
      setProgrammes(programmeList);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(
    () =>
      (cohorts ?? []).filter(
        (cohort) =>
          (programmeFilter === "all" || cohortProgrammeId(cohort) === programmeFilter) &&
          (statusFilter === "all" || cohort.status === statusFilter)
      ),
    [cohorts, programmeFilter, statusFilter]
  );

  function handleSaved(saved: Cohort) {
    setCohorts((current) => {
      if (!current) return current;
      const exists = current.some((item) => item._id === saved._id);
      return exists ? current.map((item) => (item._id === saved._id ? { ...item, ...saved } : item)) : [saved, ...current];
    });
    setDialog(null);
  }

  return (
    <>
      <PageHeader
        title="Cohorts"
        description="Groups of learners who take a programme together."
        actions={
          <Button icon={<Plus />} disabled={programmes.length === 0} onClick={() => setDialog({ cohort: null })}>
            New cohort
          </Button>
        }
      />

      {failed ? (
        <Card>
          <ErrorState title="Cohorts didn't load" onRetry={load} />
        </Card>
      ) : !cohorts ? (
        <PageLoader />
      ) : (
        <>
          {programmes.length === 0 && (
            <p className="mb-4 text-sm text-muted-foreground">
              Cohorts belong to a programme.{" "}
              {isAdmin ? (
                <Link href="/admin/programmes" className="font-medium text-primary hover:underline">
                  Create a programme first.
                </Link>
              ) : (
                "You don't coordinate any programmes yet."
              )}
            </p>
          )}

          {cohorts.length > 0 && (
            <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="lg:w-72">
                <SelectInput aria-label="Programme" value={programmeFilter} onChange={(event) => setProgrammeFilter(event.target.value)}>
                  <option value="all">All programmes</option>
                  {programmes.map((programme) => (
                    <option key={programme._id} value={programme._id}>
                      {programme.title}
                    </option>
                  ))}
                </SelectInput>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                <Chip selected={statusFilter === "all"} onClick={() => setStatusFilter("all")}>
                  Any status
                </Chip>
                {ALL_COHORT_STATUSES.map((status) => (
                  <Chip key={status} selected={statusFilter === status} onClick={() => setStatusFilter(status)}>
                    {COHORT_STATUS_LABELS[status]}
                  </Chip>
                ))}
              </div>
            </div>
          )}

          {visible.length === 0 ? (
            <Card>
              <EmptyState
                icon={<CalendarDays className="size-5" />}
                title={cohorts.length === 0 ? "No cohorts yet" : "No cohorts match"}
                description={
                  cohorts.length === 0
                    ? "Create a cohort for each intake, for example January 2027."
                    : "Try a different programme or status."
                }
              />
            </Card>
          ) : (
            <Table>
              <THead>
                <tr>
                  <TH>Cohort</TH>
                  <TH>Programme</TH>
                  <TH>Dates</TH>
                  <TH>Mode</TH>
                  <TH>Coordinators</TH>
                  <TH>Status</TH>
                  <TH align="right">
                    <span className="sr-only">Actions</span>
                  </TH>
                </tr>
              </THead>
              <TBody>
                {visible.map((cohort) => (
                  <TR key={cohort._id}>
                    <TD label="Cohort">
                      <span className="font-medium text-foreground">{cohort.name}</span>
                      {cohort.capacity ? <span className="block text-xs text-muted-foreground">{cohort.capacity} places</span> : null}
                    </TD>
                    <TD label="Programme">
                      <Link href={`/admin/programmes/${cohortProgrammeId(cohort)}`} className="text-foreground hover:text-primary">
                        {cohortProgramme(cohort)?.title ?? "Programme"}
                      </Link>
                    </TD>
                    <TD label="Dates">
                      <span className="whitespace-nowrap text-muted-foreground">
                        {formatDate(cohort.startDate)}
                        {cohort.endDate ? ` to ${formatDate(cohort.endDate)}` : ""}
                      </span>
                      {cohort.applicationDeadline && (
                        <span className="block text-xs text-muted-foreground">Applications close {formatDate(cohort.applicationDeadline)}</span>
                      )}
                    </TD>
                    <TD label="Mode">{LEARNING_MODE_LABELS[cohort.mode] ?? cohort.mode}</TD>
                    <TD label="Coordinators">
                      <span className="text-muted-foreground">
                        {cohort.coordinators?.length ? cohort.coordinators.map(personName).join(", ") : "Programme coordinators"}
                      </span>
                    </TD>
                    <TD label="Status">
                      <Badge tone={STATUS_TONES[cohort.status] ?? "neutral"} dot>
                        {COHORT_STATUS_LABELS[cohort.status] ?? cohort.status}
                      </Badge>
                    </TD>
                    <TD label="Actions" align="right">
                      <Button size="sm" variant="secondary" onClick={() => setDialog({ cohort })}>
                        Edit
                      </Button>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </>
      )}

      {dialog && (
        <CohortDialog
          cohort={dialog.cohort}
          programmes={programmes}
          canManageCoordinators={isAdmin}
          canDelete={isAdmin}
          onClose={() => setDialog(null)}
          onSaved={handleSaved}
          onDeleted={(id) => {
            setCohorts((current) => current?.filter((item) => item._id !== id) ?? current);
            setDialog(null);
          }}
        />
      )}
    </>
  );
}
