"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  IconButton,
  Input,
  PageHeader,
  PageLoader,
  Select,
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
import { ListChecks, Pencil, Plus, Route, Search, Target, Trash } from "@/components/ui/icons";
import { createSkill, deleteSkill, getSkills, updateSkill, type CreateSkillPayload, type Skill } from "@/lib/api/skills";
import { plural } from "@/lib/utils";

interface SkillForm {
  name: string;
  category: string;
  description: string;
}

const emptyForm: SkillForm = { name: "", category: "", description: "" };

const suggestedCategories = [
  "Programming",
  "Math & Statistics",
  "Machine Learning",
  "Deep Learning",
  "NLP & LLMs",
  "Data Engineering",
  "Computer Vision",
  "AI Ethics",
];

const byName = (list: Skill[]) => [...list].sort((a, b) => a.name.localeCompare(b.name));

export default function AdminSkillsPage() {
  const confirm = useConfirm();
  const showError = useErrorDialog();
  const [skills, setSkills] = useState<Skill[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Skill | null>(null);
  const [form, setForm] = useState<SkillForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setSkills(byName(await getSkills()));
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const categories = useMemo(() => Array.from(new Set((skills ?? []).map((skill) => skill.category).filter(Boolean))).sort(), [skills]);
  const categoryOptions = useMemo(() => Array.from(new Set([...categories, ...suggestedCategories])).sort(), [categories]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (skills ?? []).filter((skill) => {
      if (category !== "all" && skill.category !== category) return false;
      if (!term) return true;
      return [skill.name, skill.category, skill.description ?? ""].some((value) => value.toLowerCase().includes(term));
    });
  }, [skills, query, category]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setEditorOpen(true);
  }

  function openEdit(skill: Skill) {
    setEditing(skill);
    setForm({ name: skill.name, category: skill.category, description: skill.description ?? "" });
    setEditorOpen(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    const payload: CreateSkillPayload = {
      name: form.name.trim(),
      category: form.category.trim(),
      description: form.description.trim() || undefined,
    };
    try {
      if (editing) {
        const updated = await updateSkill(editing._id, payload);
        setSkills((current) => byName((current ?? []).map((skill) => (skill._id === updated._id ? updated : skill))));
        toast.success("Skill saved");
      } else {
        const created = await createSkill(payload);
        setSkills((current) => byName([...(current ?? []), created]));
        toast.success("Skill created");
      }
      setEditorOpen(false);
    } catch (error) {
      showError({ title: editing ? "The skill wasn't saved" : "The skill wasn't created", error });
    } finally {
      setSaving(false);
    }
  }

  async function remove(skill: Skill) {
    const confirmed = await confirm({
      title: `Delete ${skill.name}?`,
      description: "Courses that require or award this skill may be affected. This can't be undone.",
      confirmLabel: "Delete skill",
      tone: "danger",
    });
    if (!confirmed) return;
    setBusyId(skill._id);
    try {
      await deleteSkill(skill._id);
      setSkills((current) => (current ?? []).filter((item) => item._id !== skill._id));
      toast.success("Skill deleted");
    } catch (error) {
      showError({ title: "The skill wasn't deleted", error });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Skills"
        description="Skills power the placement check, course prerequisites and the skills each course awards."
        actions={
          <>
            <ButtonLink href="/admin/skills/relationships" variant="secondary" icon={<Route />}>
              Relationships
            </ButtonLink>
            <Button icon={<Plus />} onClick={openCreate}>
              New skill
            </Button>
          </>
        }
      />

      {failed ? (
        <Card>
          <ErrorState
            title="Skills didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      ) : !skills ? (
        <PageLoader />
      ) : skills.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Target className="size-5" />}
            title="No skills yet"
            description="Add skills to power placement checks and course prerequisites."
            action={
              <Button icon={<Plus />} onClick={openCreate}>
                New skill
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <Input
                type="search"
                aria-label="Search skills"
                placeholder="Search by name, category or description"
                icon={<Search />}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <Select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)} wrapperClassName="sm:w-60">
              <option value="all">All categories ({skills.length})</option>
              {categories.map((name) => (
                <option key={name} value={name}>
                  {name} ({skills.filter((skill) => skill.category === name).length})
                </option>
              ))}
            </Select>
          </div>

          {visible.length === 0 ? (
            <Card>
              <EmptyState title="No skills match" description="Try a different search or category." />
            </Card>
          ) : (
            <Table>
              <THead>
                <tr>
                  <TH>Skill</TH>
                  <TH>Category</TH>
                  <TH>Includes</TH>
                  <TH align="right">
                    <span className="sr-only">Actions</span>
                  </TH>
                </tr>
              </THead>
              <TBody>
                {visible.map((skill) => {
                  const includes = skill.impliesSkills?.length ?? 0;
                  return (
                    <TR key={skill._id}>
                      <TD>
                        <p className="font-medium text-foreground">{skill.name}</p>
                        {skill.description && <p className="mt-0.5 line-clamp-2 max-w-xl text-sm text-muted-foreground">{skill.description}</p>}
                      </TD>
                      <TD label="Category">
                        <Badge>{skill.category}</Badge>
                      </TD>
                      <TD label="Includes">
                        <span className="text-sm text-muted-foreground">{includes > 0 ? plural(includes, "skill") : "None"}</span>
                      </TD>
                      <TD>
                        <div className="flex items-center justify-end gap-1 pt-2 md:pt-0">
                          <ButtonLink href={`/admin/skills/${skill._id}/questions`} size="sm" variant="secondary" icon={<ListChecks />}>
                            Questions
                          </ButtonLink>
                          <IconButton label={`Edit ${skill.name}`} icon={<Pencil />} onClick={() => openEdit(skill)} />
                          <IconButton
                            label={`Delete ${skill.name}`}
                            variant="danger-ghost"
                            icon={<Trash />}
                            loading={busyId === skill._id}
                            onClick={() => remove(skill)}
                          />
                        </div>
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          )}
        </>
      )}

      <Dialog
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        dismissible={!saving}
        title={editing ? "Edit skill" : "New skill"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditorOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="skill-form" loading={saving}>
              {editing ? "Save changes" : "Create skill"}
            </Button>
          </>
        }
      >
        <form id="skill-form" onSubmit={save} className="space-y-4">
          <Field label="Name" htmlFor="skill-name">
            <Input
              id="skill-name"
              required
              placeholder="Python basics"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              data-autofocus=""
            />
          </Field>
          <Field label="Category" htmlFor="skill-category" hint="Pick a suggestion or type a new category.">
            <Input
              id="skill-category"
              required
              list="skill-categories"
              placeholder="Machine Learning"
              value={form.category}
              onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
            />
            <datalist id="skill-categories">
              {categoryOptions.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </Field>
          <Field label="Description" htmlFor="skill-description" optional>
            <Textarea
              id="skill-description"
              rows={3}
              placeholder="What someone with this skill can do"
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            />
          </Field>
        </form>
      </Dialog>
    </>
  );
}
