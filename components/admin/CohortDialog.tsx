"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button, Field, Input, useErrorDialog } from "@/components/ui";
import { Dialog } from "@/components/ui/Dialog";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextArea } from "@/components/ui/TextArea";
import { PeoplePicker } from "@/components/admin/PeoplePicker";
import {
  ALL_COHORT_STATUSES,
  ALL_LEARNING_MODES,
  COHORT_STATUS_LABELS,
  cohortProgramme,
  cohortProgrammeId,
  createCohort,
  deleteCohort,
  LEARNING_MODE_LABELS,
  personName,
  setCohortCoordinators,
  updateCohort,
  type Cohort,
  type CohortInput,
  type CohortStatus,
  type LearningMode,
} from "@/lib/api/cohorts";
import { ROLES } from "@/lib/roles";

export interface ProgrammeChoice {
  _id: string;
  title: string;
  learningModes: LearningMode[];
}

interface CohortDialogProps {
  /** The cohort to edit. Leave out to create a new one. */
  cohort?: Cohort | null;
  /** Programmes to choose from when creating */
  programmes: ProgrammeChoice[];
  /** Create the cohort in this programme without asking */
  fixedProgrammeId?: string;
  canManageCoordinators: boolean;
  canDelete: boolean;
  onClose: () => void;
  onSaved: (cohort: Cohort) => void;
  onDeleted?: (id: string) => void;
}

function dateInput(value?: string | null): string {
  return value ? value.slice(0, 10) : "";
}

/** Create or edit a cohort. Mount it when needed; it opens immediately. */
export function CohortDialog({
  cohort,
  programmes,
  fixedProgrammeId,
  canManageCoordinators,
  canDelete,
  onClose,
  onSaved,
  onDeleted,
}: CohortDialogProps) {
  const showError = useErrorDialog();
  const editing = Boolean(cohort);

  const [programmeId, setProgrammeId] = useState(
    cohort ? cohortProgrammeId(cohort) : (fixedProgrammeId ?? programmes[0]?._id ?? "")
  );
  const programme: ProgrammeChoice | null =
    programmes.find((item) => item._id === programmeId) ?? (cohort ? cohortProgramme(cohort) : null);
  const modes = programme?.learningModes?.length ? programme.learningModes : ALL_LEARNING_MODES;

  const [name, setName] = useState(cohort?.name ?? "");
  const [startDate, setStartDate] = useState(dateInput(cohort?.startDate));
  const [endDate, setEndDate] = useState(dateInput(cohort?.endDate));
  const [deadline, setDeadline] = useState(dateInput(cohort?.applicationDeadline));
  const [mode, setMode] = useState<LearningMode>(cohort?.mode ?? modes[0]);
  const [venue, setVenue] = useState(cohort?.venue ?? "");
  const [meetingInfo, setMeetingInfo] = useState(cohort?.meetingInfo ?? "");
  const [capacity, setCapacity] = useState(cohort?.capacity ? String(cohort.capacity) : "");
  const [price, setPrice] = useState(String(cohort?.price ?? 0));
  const [instalmentCount, setInstalmentCount] = useState(String(cohort?.instalmentCount ?? 1));
  const [status, setStatus] = useState<CohortStatus>(cohort?.status ?? "planned");
  const [notes, setNotes] = useState(cohort?.notes ?? "");
  const [coordinators, setCoordinators] = useState(cohort?.coordinators ?? []);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [pickingCoordinators, setPickingCoordinators] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const input: CohortInput = {
      name: name.trim(),
      startDate,
      endDate: endDate || undefined,
      applicationDeadline: deadline || undefined,
      mode,
      venue: venue.trim(),
      meetingInfo: meetingInfo.trim(),
      capacity: capacity ? Number.parseInt(capacity, 10) : undefined,
      price: Math.max(0, Number(price) || 0),
      instalmentCount: Number.parseInt(instalmentCount, 10) || 1,
      status,
      notes: notes.trim(),
    };
    setSaving(true);
    try {
      const saved = cohort
        ? await updateCohort(cohort._id, input)
        : await createCohort({ ...input, programmeId, name: input.name ?? "", startDate });
      toast.success(cohort ? "Cohort saved" : "Cohort created");
      onSaved(saved);
    } catch (error) {
      showError({ title: cohort ? "The cohort wasn't saved" : "The cohort wasn't created", error });
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!cohort) return;
    setDeleting(true);
    try {
      await deleteCohort(cohort._id);
      toast.success("Cohort deleted");
      onDeleted?.(cohort._id);
    } catch (error) {
      showError({ title: "The cohort wasn't deleted", error });
    } finally {
      setDeleting(false);
    }
  }

  async function saveCoordinators(ids: string[]) {
    if (!cohort) return;
    const updated = await setCohortCoordinators(cohort._id, ids);
    setCoordinators(updated.coordinators);
    setPickingCoordinators(false);
    toast.success("Coordinators saved");
    onSaved({ ...cohort, ...updated });
  }

  return (
    <>
      <Dialog open onClose={onClose} title={editing ? `Edit ${cohort?.name}` : "New cohort"}>
        <form onSubmit={submit} className="space-y-5">
          {!editing && !fixedProgrammeId && (
            <Field label="Programme" htmlFor="cohort-programme">
              <SelectInput id="cohort-programme" value={programmeId} onChange={(event) => setProgrammeId(event.target.value)}>
                {programmes.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.title}
                  </option>
                ))}
              </SelectInput>
            </Field>
          )}

          <Field label="Name" htmlFor="cohort-name">
            <Input id="cohort-name" required placeholder="January 2027" value={name} onChange={(event) => setName(event.target.value)} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Starts" htmlFor="cohort-start">
              <Input id="cohort-start" type="date" required value={startDate} onChange={(event) => setStartDate(event.target.value)} />
            </Field>
            <Field label="Ends" htmlFor="cohort-end">
              <Input id="cohort-end" type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
            </Field>
            <Field label="Applications close" htmlFor="cohort-deadline">
              <Input id="cohort-deadline" type="date" value={deadline} onChange={(event) => setDeadline(event.target.value)} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Learning mode" htmlFor="cohort-mode">
              <SelectInput id="cohort-mode" value={mode} onChange={(event) => setMode(event.target.value as LearningMode)}>
                {modes.map((item) => (
                  <option key={item} value={item}>
                    {LEARNING_MODE_LABELS[item]}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Status" htmlFor="cohort-status">
              <SelectInput id="cohort-status" value={status} onChange={(event) => setStatus(event.target.value as CohortStatus)}>
                {ALL_COHORT_STATUSES.map((item) => (
                  <option key={item} value={item}>
                    {COHORT_STATUS_LABELS[item]}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Places" htmlFor="cohort-capacity">
              <Input
                id="cohort-capacity"
                type="number"
                min={1}
                placeholder="No limit"
                value={capacity}
                onChange={(event) => setCapacity(event.target.value)}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Fee in naira (0 for free)" htmlFor="cohort-price">
              <Input id="cohort-price" type="number" min={0} value={price} onChange={(event) => setPrice(event.target.value)} />
            </Field>
            <Field label="Pay in" htmlFor="cohort-instalments">
              <SelectInput id="cohort-instalments" value={instalmentCount} onChange={(event) => setInstalmentCount(event.target.value)}>
                <option value="1">One payment</option>
                <option value="2">2 instalments</option>
                <option value="3">3 instalments</option>
              </SelectInput>
            </Field>
          </div>
          {Number(instalmentCount) > 1 && Number(price) > 0 && (
            <p className="-mt-2 text-xs text-muted-foreground">
              The first part secures the place. The others are due one and two months after the start date. Changes only apply to
              people admitted after you save.
            </p>
          )}

          {mode !== "online" && (
            <Field label="Venue" htmlFor="cohort-venue">
              <Input id="cohort-venue" placeholder="Building, street, city" value={venue} onChange={(event) => setVenue(event.target.value)} />
            </Field>
          )}

          <Field label="Class schedule and meeting link" htmlFor="cohort-meeting">
            <TextArea
              id="cohort-meeting"
              rows={2}
              placeholder="Tuesdays and Thursdays, 6pm to 8pm. Google Meet: https://..."
              value={meetingInfo}
              onChange={(event) => setMeetingInfo(event.target.value)}
            />
          </Field>

          <Field label="Notes for staff" htmlFor="cohort-notes">
            <TextArea id="cohort-notes" rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} />
          </Field>

          {editing && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">Coordinators</p>
              <p className="text-sm text-muted-foreground">
                {coordinators.length ? coordinators.map(personName).join(", ") : "No cohort coordinators. Programme coordinators look after it."}
              </p>
              {canManageCoordinators && (
                <Button type="button" size="sm" variant="secondary" onClick={() => setPickingCoordinators(true)}>
                  Choose coordinators
                </Button>
              )}
            </div>
          )}

          {editing && canDelete && (
            <div className="border-t border-border pt-4">
              {confirmingDelete ? (
                <div className="space-y-3 rounded-md bg-danger-soft p-4">
                  <p className="text-sm text-foreground">Delete this cohort? This can&apos;t be undone.</p>
                  <div className="flex gap-2">
                    <Button type="button" size="sm" variant="secondary" className="text-danger" loading={deleting} onClick={remove}>
                      Delete cohort
                    </Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setConfirmingDelete(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <Button type="button" size="sm" variant="ghost" className="text-danger" onClick={() => setConfirmingDelete(true)}>
                  Delete cohort
                </Button>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={saving} disabled={!name.trim() || !startDate || !programmeId}>
              {editing ? "Save cohort" : "Create cohort"}
            </Button>
          </div>
        </form>
      </Dialog>

      {pickingCoordinators && cohort && (
        <PeoplePicker
          role={ROLES.COORDINATOR}
          title="Cohort coordinators"
          description="They can see and update this cohort. Programme coordinators can always see it."
          initialIds={coordinators.map((person) => (typeof person === "string" ? person : person._id))}
          onClose={() => setPickingCoordinators(false)}
          onSave={saveCoordinators}
        />
      )}
    </>
  );
}
