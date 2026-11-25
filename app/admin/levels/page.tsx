"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Field,
  Input,
  PageHeader,
  PageLoader,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  useErrorDialog,
} from "@/components/ui";
import { Dialog } from "@/components/ui/Dialog";
import { Plus } from "@/components/ui/icons";
import { Layers } from "@/components/ui/icons-extra";
import { TextArea } from "@/components/ui/TextArea";
import { createLevel, deleteLevel, getLevels, updateLevel, type LearnerLevel } from "@/lib/api/learner-levels";

export default function DifficultyPage() {
  const [levels, setLevels] = useState<LearnerLevel[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState<{ level: LearnerLevel | null } | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await getLevels();
      setLevels([...data].sort((a, b) => a.order - b.order));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <PageHeader
        title="Difficulty"
        description="Labels such as Beginner, Intermediate and Advanced that tell learners how hard a course is. These are separate from programme levels."
        actions={
          <Button icon={<Plus />} onClick={() => setEditing({ level: null })}>
            New difficulty
          </Button>
        }
      />

      {failed ? (
        <Card>
          <ErrorState title="Difficulty levels didn't load" onRetry={load} />
        </Card>
      ) : !levels ? (
        <PageLoader />
      ) : levels.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Layers className="size-5" />}
            title="No difficulty levels yet"
            description="Every course needs one. Start with Beginner, Intermediate and Advanced."
            action={
              <Button icon={<Plus />} onClick={() => setEditing({ level: null })}>
                New difficulty
              </Button>
            }
          />
        </Card>
      ) : (
        <Table>
          <THead>
            <tr>
              <TH>Name</TH>
              <TH>Description</TH>
              <TH align="right">Order</TH>
              <TH>Status</TH>
              <TH align="right">
                <span className="sr-only">Actions</span>
              </TH>
            </tr>
          </THead>
          <TBody>
            {levels.map((level) => (
              <TR key={level._id}>
                <TD label="Name">
                  <span className="font-medium text-foreground">{level.name}</span>
                </TD>
                <TD label="Description">
                  <span className="line-clamp-2 text-muted-foreground">{level.description}</span>
                </TD>
                <TD label="Order" align="right">
                  <span className="tabular-nums">{level.order}</span>
                </TD>
                <TD label="Status">
                  {level.isActive ? (
                    <Badge tone="success" dot>
                      In use
                    </Badge>
                  ) : (
                    <Badge dot>Hidden</Badge>
                  )}
                </TD>
                <TD label="Actions" align="right">
                  <span className="inline-flex flex-wrap justify-end gap-2">
                    <Link
                      href={`/admin/levels/${level._id}/questions`}
                      className="inline-flex h-8 items-center rounded-md px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      Placement questions
                    </Link>
                    <Button size="sm" variant="secondary" onClick={() => setEditing({ level })}>
                      Edit
                    </Button>
                  </span>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}

      {editing && (
        <DifficultyDialog
          level={editing.level}
          nextOrder={(levels?.length ?? 0) + 1}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            await load();
          }}
        />
      )}
    </>
  );
}

function DifficultyDialog({
  level,
  nextOrder,
  onClose,
  onSaved,
}: {
  level: LearnerLevel | null;
  nextOrder: number;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const showError = useErrorDialog();
  const [name, setName] = useState(level?.name ?? "");
  const [description, setDescription] = useState(level?.description ?? "");
  const [order, setOrder] = useState(String(level?.order ?? nextOrder));
  const [isActive, setIsActive] = useState(level?.isActive ?? true);
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload = { name: name.trim(), description: description.trim(), order: Number.parseInt(order, 10) || 1, isActive };
      if (level) await updateLevel(level._id, payload);
      else await createLevel(payload);
      toast.success(level ? "Difficulty saved" : "Difficulty created");
      await onSaved();
    } catch (error) {
      showError({ title: "The difficulty wasn't saved", error });
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!level) return;
    setDeleting(true);
    try {
      await deleteLevel(level._id);
      toast.success("Difficulty deleted");
      await onSaved();
    } catch (error) {
      setConfirmingDelete(false);
      showError({ title: "The difficulty wasn't deleted", error });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Dialog open onClose={onClose} title={level ? `Edit ${level.name}` : "New difficulty"}>
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <Field label="Name" htmlFor="difficulty-name">
            <Input id="difficulty-name" required placeholder="Beginner" value={name} onChange={(event) => setName(event.target.value)} />
          </Field>
          <Field label="Order" htmlFor="difficulty-order">
            <Input id="difficulty-order" type="number" min={1} value={order} onChange={(event) => setOrder(event.target.value)} />
          </Field>
        </div>
        <Field label="Description" htmlFor="difficulty-description">
          <TextArea
            id="difficulty-description"
            required
            rows={3}
            placeholder="No experience needed."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" className="mt-0.5 size-4" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} />
          <span>
            <span className="block font-medium text-foreground">In use</span>
            <span className="block text-muted-foreground">Hidden difficulties can&apos;t be chosen for new courses.</span>
          </span>
        </label>

        {level && (
          <div className="border-t border-border pt-4">
            {confirmingDelete ? (
              <div className="space-y-3 rounded-md bg-danger-soft p-4">
                <p className="text-sm text-foreground">Delete this difficulty? Courses that use it must be moved to another one first.</p>
                <div className="flex gap-2">
                  <Button type="button" size="sm" variant="secondary" className="text-danger" loading={deleting} onClick={remove}>
                    Delete difficulty
                  </Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setConfirmingDelete(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button type="button" size="sm" variant="ghost" className="text-danger" onClick={() => setConfirmingDelete(true)}>
                Delete difficulty
              </Button>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} disabled={!name.trim() || !description.trim()}>
            {level ? "Save" : "Create"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
