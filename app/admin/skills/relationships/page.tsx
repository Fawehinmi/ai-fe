"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  CardHeader,
  CheckboxField,
  EmptyState,
  ErrorState,
  Field,
  Input,
  PageHeader,
  PageLoader,
  Select,
  Spinner,
  useConfirm,
  useErrorDialog,
} from "@/components/ui";
import { Check, Search, Target } from "@/components/ui/icons";
import { getSkillRelationships, getSkills, updateSkillRelationships, type Skill } from "@/lib/api/skills";
import { refId } from "@/lib/utils";

function sameSet(a: string[], b: string[]) {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((id) => set.has(id));
}

export default function SkillRelationshipsPage() {
  const confirm = useConfirm();
  const showError = useErrorDialog();
  const [skills, setSkills] = useState<Skill[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [available, setAvailable] = useState<Skill[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [impliedIds, setImpliedIds] = useState<string[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailFailed, setDetailFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const load = useCallback(async () => {
    try {
      const data = [...(await getSkills())].sort((a, b) => a.name.localeCompare(b.name));
      setSkills(data);
      if (data.length > 0) setSelectedId((current) => current || data[0]._id);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const loadDetail = useCallback(async (id: string) => {
    setLoadingDetail(true);
    setDetailFailed(false);
    try {
      const data = await getSkillRelationships(id);
      const ids = (data.skill.impliesSkills ?? []).map(refId).filter(Boolean);
      setAvailable([...data.availableSkills].sort((a, b) => a.name.localeCompare(b.name)));
      setSavedIds(ids);
      setImpliedIds(ids);
    } catch {
      setDetailFailed(true);
    } finally {
      setLoadingDetail(false);
    }
  }, []);

  useEffect(() => {
    if (selectedId) loadDetail(selectedId);
  }, [selectedId, loadDetail]);

  const selected = skills?.find((skill) => skill._id === selectedId) ?? null;
  const dirty = !sameSet(savedIds, impliedIds);
  const nameOf = (id: string) => skills?.find((skill) => skill._id === id)?.name ?? available.find((skill) => skill._id === id)?.name ?? id;

  const categories = useMemo(() => Array.from(new Set(available.map((skill) => skill.category).filter(Boolean))).sort(), [available]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return available.filter((skill) => {
      if (category !== "all" && skill.category !== category) return false;
      return !term || skill.name.toLowerCase().includes(term) || skill.category.toLowerCase().includes(term);
    });
  }, [available, query, category]);

  async function changeSkill(id: string) {
    if (id === selectedId) return;
    if (dirty) {
      const discard = await confirm({
        title: "Discard unsaved changes?",
        description: `Your changes to ${selected?.name ?? "this skill"} haven't been saved.`,
        confirmLabel: "Discard changes",
        tone: "danger",
      });
      if (!discard) return;
    }
    setQuery("");
    setCategory("all");
    setSelectedId(id);
  }

  function toggle(id: string) {
    setImpliedIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  async function save() {
    if (!selectedId) return;
    setSaving(true);
    try {
      const updated = await updateSkillRelationships(selectedId, impliedIds);
      setSkills((current) => (current ?? []).map((skill) => (skill._id === updated._id ? updated : skill)));
      setSavedIds(impliedIds);
      toast.success("Relationships saved");
    } catch (error) {
      showError({ title: "The relationships weren't saved", error, actionLabel: "Try again", onAction: save });
    } finally {
      setSaving(false);
    }
  }

  const header = (
    <PageHeader
      back={{ href: "/admin/skills", label: "Skills" }}
      title="Skill relationships"
      description="When a learner masters a skill, they also get credit for every skill it includes."
    />
  );

  if (failed) {
    return (
      <>
        {header}
        <Card>
          <ErrorState
            title="Skills didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      </>
    );
  }

  if (!skills) {
    return (
      <>
        {header}
        <PageLoader />
      </>
    );
  }

  if (skills.length === 0) {
    return (
      <>
        {header}
        <Card>
          <EmptyState
            icon={<Target className="size-5" />}
            title="No skills yet"
            description="Create skills first, then come back to link them."
            action={<ButtonLink href="/admin/skills">Go to skills</ButtonLink>}
          />
        </Card>
      </>
    );
  }

  return (
    <>
      {header}

      <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card>
            <Field label="Skill" htmlFor="source-skill">
              <Select id="source-skill" value={selectedId} onChange={(event) => changeSkill(event.target.value)}>
                {skills.map((skill) => (
                  <option key={skill._id} value={skill._id}>
                    {skill.name} ({skill.category})
                  </option>
                ))}
              </Select>
            </Field>
            {selected?.description && <p className="mt-3 text-sm text-muted-foreground">{selected.description}</p>}
          </Card>

          <Card>
            <h2 className="text-sm font-semibold text-foreground">Mastering {selected?.name} also counts as</h2>
            {impliedIds.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">No other skills yet. Tick them in the list.</p>
            ) : (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {impliedIds.map((id) => (
                  <li key={id}>
                    <Badge tone="success" icon={<Check className="size-3" />}>
                      {nameOf(id)}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card padding="none" className="flex flex-col">
          <div className="border-b border-border p-5">
            <CardHeader
              title={`Skills included in ${selected?.name ?? "this skill"}`}
              description="Tick every foundation skill this one already covers."
              action={<Badge tone="primary">{impliedIds.length} selected</Badge>}
            />
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <div className="flex-1">
                <Input
                  type="search"
                  aria-label="Search skills"
                  placeholder="Search skills"
                  icon={<Search />}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <Select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)} wrapperClassName="sm:w-52">
                <option value="all">All categories</option>
                {categories.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="flex-1 p-5">
            {loadingDetail ? (
              <div role="status" className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
                <Spinner className="text-primary" />
                Loading skills
              </div>
            ) : detailFailed ? (
              <ErrorState title="This skill's relationships didn't load" onRetry={() => loadDetail(selectedId)} />
            ) : visible.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No skills match this search.</p>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {visible.map((skill) => (
                  <CheckboxField
                    key={skill._id}
                    label={skill.name}
                    description={skill.category}
                    checked={impliedIds.includes(skill._id)}
                    onChange={() => toggle(skill._id)}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-3 rounded-b-lg border-t border-border bg-surface p-4">
            {dirty && <span className="mr-auto text-sm font-medium text-warning">Unsaved changes</span>}
            <Button variant="secondary" disabled={!dirty || saving} onClick={() => setImpliedIds(savedIds)}>
              Discard
            </Button>
            <Button loading={saving} disabled={!dirty} onClick={save}>
              Save changes
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}
