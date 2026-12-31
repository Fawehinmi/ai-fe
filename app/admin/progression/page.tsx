"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge, Button, Card, EmptyState, ErrorState, PageHeader, PageLoader, useErrorDialog } from "@/components/ui";
import { Dialog } from "@/components/ui/Dialog";
import { Check } from "@/components/ui/icons";
import { SelectInput } from "@/components/ui/SelectInput";
import { advanceLevel, completeProgramme, getProgression, type ProgressionRow } from "@/lib/api/certificates";
import { listCohorts, type Cohort } from "@/lib/api/cohorts";
import { listProgrammes, type ProgrammeListItem } from "@/lib/api/programmes";
import { cn } from "@/lib/utils";

export default function ProgressionPage() {
  const showError = useErrorDialog();
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [programmes, setProgrammes] = useState<ProgrammeListItem[]>([]);
  const [target, setTarget] = useState("");
  const [data, setData] = useState<Awaited<ReturnType<typeof getProgression>> | null>(null);
  const [failed, setFailed] = useState(false);
  const [confirm, setConfirm] = useState<{ row: ProgressionRow; action: "advance" | "complete" } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([listCohorts().catch(() => []), listProgrammes().catch(() => [])]).then(([cohortList, programmeList]) => {
      setCohorts(cohortList);
      setProgrammes(programmeList);
      if (cohortList[0]) setTarget(`cohort:${cohortList[0]._id}`);
    });
  }, []);

  const load = () => {
    if (!target) return;
    const [kind, id] = target.split(":");
    setData(null);
    getProgression(kind === "cohort" ? { cohortId: id } : { programmeId: id })
      .then((result) => { setData(result); setFailed(false); })
      .catch(() => setFailed(true));
  };
  useEffect(load, [target]);

  async function act() {
    if (!confirm) return;
    setBusy(true);
    try {
      if (confirm.action === "advance") await advanceLevel(confirm.row.placeId);
      else await completeProgramme(confirm.row.placeId);
      toast.success(confirm.action === "advance" ? "Moved up a level. The level certificate is issued." : "Programme completed. The certificate is issued.");
      setConfirm(null);
      load();
    } catch (error) {
      showError({ title: "That didn't work", error });
    } finally {
      setBusy(false);
    }
  }

  const levels = data?.programme.levels ?? [];

  return (
    <>
      <PageHeader title="Progression" description="Where each learner is in the programme's levels. Move them up when they've completed every course in their level." />
      <div className="mb-6 max-w-sm">
        <SelectInput aria-label="Cohort or programme" value={target} onChange={(event) => setTarget(event.target.value)}>
          {cohorts.length > 0 && <optgroup label="Cohorts">{cohorts.map((cohort) => <option key={cohort._id} value={`cohort:${cohort._id}`}>{cohort.name}</option>)}</optgroup>}
          {programmes.length > 0 && <optgroup label="Self-paced learners">{programmes.map((programme) => <option key={programme._id} value={`programme:${programme._id}`}>{programme.title}</option>)}</optgroup>}
        </SelectInput>
      </div>

      {!target ? (
        <Card><EmptyState title="No cohorts or programmes yet" description="Progression appears once learners are in a programme." /></Card>
      ) : failed ? (
        <Card><ErrorState title="Progression didn't load" onRetry={load} /></Card>
      ) : !data ? (
        <PageLoader />
      ) : data.rows.length === 0 ? (
        <Card><EmptyState title="No learners here yet" description="Learners appear once they have a paid place." /></Card>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
          {data.rows.map((row) => (
            <li key={row.placeId} className="grid gap-3 px-4 py-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)_13rem] lg:gap-6 lg:items-center">
              <div>
                <p className="font-medium text-foreground">{row.learner?.name ?? "Learner"}</p>
                <p className="text-sm text-muted-foreground">{row.learner?.studentId ?? ""}{!row.feesPaid ? `${row.learner?.studentId ? ", " : ""}fees not fully paid` : ""}</p>
              </div>
              <div>
                <p className="flex items-center gap-3 text-foreground">
                  {row.level?.name ?? "No level"}
                  <span className="flex gap-1" role="img" aria-label={`Level ${row.levelIndex + 1} of ${levels.length}`}>
                    {levels.map((level, index) => (
                      <span key={level._id} className={cn("h-1.5 w-6 rounded-full", index <= row.levelIndex ? "bg-primary" : "bg-border-strong")} />
                    ))}
                  </span>
                </p>
                {row.courses.length ? (
                  <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {row.courses.map((course) => (
                      <li key={course.title} className={cn("flex items-center gap-1.5", course.completed ? "text-foreground" : "text-muted-foreground")}>
                        {course.completed ? <Check className="size-4 text-success" /> : <span aria-hidden="true" className="mx-1 size-2 rounded-full border border-border-strong" />}
                        {course.title}
                        <span className="sr-only">{course.completed ? "done" : "not done yet"}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-sm text-muted-foreground">No courses in this level</p>
                )}
              </div>
              <div className="flex items-center gap-2 lg:justify-end">
                {row.status === "completed" ? (
                  <Badge tone="success" dot>Completed</Badge>
                ) : row.ready ? (
                  row.finalLevel ? (
                    <Button size="sm" disabled={!row.feesPaid} title={row.feesPaid ? undefined : "The fee must be paid in full first"} onClick={() => setConfirm({ row, action: "complete" })}>Complete the programme</Button>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => setConfirm({ row, action: "advance" })}>Move up to level {row.levelIndex + 2}</Button>
                  )
                ) : (
                  <span className="text-sm text-muted-foreground">In progress</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={confirm !== null} onClose={() => setConfirm(null)} title={confirm?.action === "complete" ? "Complete the programme?" : "Move up a level?"}>
        <div className="space-y-4">
          <p className="text-sm text-foreground">
            {confirm?.action === "complete"
              ? `${confirm.row.learner?.name} receives the ${data?.programme.title} certificate and the programme is marked complete.`
              : `${confirm?.row.learner?.name} receives the certificate for ${confirm?.row.level?.name} and moves on to ${levels[(confirm?.row.levelIndex ?? 0) + 1]?.name ?? "the next level"}.`}
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirm(null)}>Cancel</Button>
            <Button loading={busy} onClick={act}>{confirm?.action === "complete" ? "Complete and issue" : "Move up and issue"}</Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
