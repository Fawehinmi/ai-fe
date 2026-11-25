"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Button,
  ButtonLink,
  Card,
  CheckboxField,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  IconButton,
  Input,
  PageHeader,
  PageLoader,
  Switch,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  Textarea,
  useConfirm,
  useErrorDialog,
} from "@/components/ui";
import { BarChart, ListChecks, Pencil, Plus, Trash } from "@/components/ui/icons";
import { createLevel, deleteLevel, getLevels, updateLevel, type CreateLevelPayload, type LearnerLevel } from "@/lib/api/learner-levels";

interface LevelForm {
  name: string;
  description: string;
  order: string;
  isActive: boolean;
}

const emptyForm: LevelForm = { name: "", description: "", order: "1", isActive: true };
const byOrder = (list: LearnerLevel[]) => [...list].sort((a, b) => a.order - b.order);

export default function LevelsPage() {
  const confirm = useConfirm();
  const showError = useErrorDialog();
  const [levels, setLevels] = useState<LearnerLevel[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<LearnerLevel | null>(null);
  const [form, setForm] = useState<LevelForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLevels(byOrder(await getLevels()));
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setForm({ ...emptyForm, order: String((levels?.length ?? 0) + 1) });
    setEditorOpen(true);
  }

  function openEdit(level: LearnerLevel) {
    setEditing(level);
    setForm({ name: level.name, description: level.description, order: String(level.order), isActive: level.isActive });
    setEditorOpen(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    const payload: CreateLevelPayload = {
      name: form.name.trim(),
      description: form.description.trim(),
      order: parseInt(form.order, 10) || 1,
      isActive: form.isActive,
    };
    try {
      if (editing) {
        const updated = await updateLevel(editing._id, payload);
        setLevels((current) => byOrder((current ?? []).map((level) => (level._id === updated._id ? updated : level))));
        toast.success("Level saved");
      } else {
        const created = await createLevel(payload);
        setLevels((current) => byOrder([...(current ?? []), created]));
        toast.success("Level created");
      }
      setEditorOpen(false);
    } catch (error) {
      showError({ title: editing ? "The level wasn't saved" : "The level wasn't created", error });
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(level: LearnerLevel) {
    setBusyId(level._id);
    try {
      const updated = await updateLevel(level._id, { isActive: !level.isActive });
      setLevels((current) => (current ?? []).map((item) => (item._id === updated._id ? updated : item)));
      toast.success(updated.isActive ? "Level activated" : "Level deactivated");
    } catch (error) {
      showError({ title: "The level wasn't updated", error });
    } finally {
      setBusyId(null);
    }
  }

  async function remove(level: LearnerLevel) {
    const confirmed = await confirm({
      title: `Delete ${level.name}?`,
      description: "Courses and placement questions linked to this level may stop working. This can't be undone.",
      confirmLabel: "Delete level",
      tone: "danger",
    });
    if (!confirmed) return;
    setBusyId(level._id);
    try {
      await deleteLevel(level._id);
      setLevels((current) => (current ?? []).filter((item) => item._id !== level._id));
      toast.success("Level deleted");
    } catch (error) {
      showError({ title: "The level wasn't deleted", error });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Levels"
        description="Progression tiers for learners. Lower numbers come first."
        actions={
          <Button icon={<Plus />} onClick={openCreate}>
            New level
          </Button>
        }
      />

      {failed ? (
        <Card>
          <ErrorState
            title="Levels didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      ) : !levels ? (
        <PageLoader />
      ) : levels.length === 0 ? (
        <Card>
          <EmptyState
            icon={<BarChart className="size-5" />}
            title="No levels yet"
            description="Create your first level, for example Beginner, so courses have somewhere to belong."
            action={
              <Button icon={<Plus />} onClick={openCreate}>
                New level
              </Button>
            }
          />
        </Card>
      ) : (
        <Table>
          <THead>
            <tr>
              <TH className="w-20">Order</TH>
              <TH>Level</TH>
              <TH>Status</TH>
              <TH align="right">
                <span className="sr-only">Actions</span>
              </TH>
            </tr>
          </THead>
          <TBody>
            {levels.map((level) => (
              <TR key={level._id}>
                <TD label="Order">
                  <span className="grid size-8 place-items-center rounded-md bg-primary-soft text-sm font-semibold tabular-nums text-primary">{level.order}</span>
                </TD>
                <TD>
                  <p className="font-medium text-foreground">{level.name}</p>
                  {level.description && <p className="mt-0.5 line-clamp-2 max-w-xl text-sm text-muted-foreground">{level.description}</p>}
                </TD>
                <TD label="Status">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={level.isActive}
                      disabled={busyId === level._id}
                      onCheckedChange={() => toggleActive(level)}
                      aria-label={`${level.name} is active`}
                    />
                    <span className="text-sm text-muted-foreground">{level.isActive ? "Active" : "Inactive"}</span>
                  </div>
                </TD>
                <TD>
                  <div className="flex items-center justify-end gap-1 pt-2 md:pt-0">
                    <ButtonLink href={`/admin/levels/${level._id}/questions`} size="sm" variant="secondary" icon={<ListChecks />}>
                      Questions
                    </ButtonLink>
                    <IconButton label={`Edit ${level.name}`} icon={<Pencil />} onClick={() => openEdit(level)} />
                    <IconButton
                      label={`Delete ${level.name}`}
                      variant="danger-ghost"
                      icon={<Trash />}
                      loading={busyId === level._id}
                      onClick={() => remove(level)}
                    />
                  </div>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}

      <Dialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        dismissible={!saving}
        title={editing ? "Edit level" : "New level"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditorOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="level-form" loading={saving}>
              {editing ? "Save changes" : "Create level"}
            </Button>
          </>
        }
      >
        <form id="level-form" onSubmit={save} className="space-y-4">
          <Field label="Name" htmlFor="level-name">
            <Input
              id="level-name"
              required
              placeholder="Beginner"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              data-autofocus=""
            />
          </Field>
          <Field label="Description" htmlFor="level-description" hint="What learners at this level already know.">
            <Textarea
              id="level-description"
              required
              rows={3}
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            />
          </Field>
          <Field label="Order" htmlFor="level-order" hint="Lower numbers appear first.">
            <div className="w-28">
              <Input
                id="level-order"
                type="number"
                min={1}
                value={form.order}
                onChange={(event) => setForm((current) => ({ ...current, order: event.target.value }))}
              />
            </div>
          </Field>
          <CheckboxField
            label="Active"
            description="Inactive levels are hidden from learners."
            checked={form.isActive}
            onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))}
          />
        </form>
      </Dialog>
    </>
  );
}
