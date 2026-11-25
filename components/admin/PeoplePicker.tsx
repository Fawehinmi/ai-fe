"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, EmptyState, ErrorState, Input, PageLoader, useErrorDialog } from "@/components/ui";
import { Dialog } from "@/components/ui/Dialog";
import { Search } from "@/components/ui/icons";
import { displayName, listStaff, type StaffMember } from "@/lib/api/users";
import { ROLE_LABELS, type Role } from "@/lib/roles";

interface PeoplePickerProps {
  role: Role;
  title: string;
  description?: string;
  initialIds: string[];
  onClose: () => void;
  /** Should throw on failure; the picker shows the error and stays open. */
  onSave: (ids: string[]) => Promise<void>;
}

/** Choose people who have a given staff role, e.g. a course's instructors. */
export function PeoplePicker({ role, title, description, initialIds, onClose, onSave }: PeoplePickerProps) {
  const showError = useErrorDialog();
  const [people, setPeople] = useState<StaffMember[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<string[]>(initialIds);
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setPeople(await listStaff(role));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [role]);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (people ?? []).filter((person) => !term || `${displayName(person)} ${person.email}`.toLowerCase().includes(term));
  }, [people, query]);

  function toggle(id: string) {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  async function save() {
    setSaving(true);
    try {
      await onSave(selected);
    } catch (error) {
      showError({ title: "The change wasn't saved", error });
    } finally {
      setSaving(false);
    }
  }

  const roleLabel = ROLE_LABELS[role].toLowerCase();

  return (
    <Dialog open onClose={onClose} title={title}>
      <div className="space-y-4">
        {description && <p className="text-sm text-muted-foreground">{description}</p>}

        {failed ? (
          <ErrorState title="The list didn't load" onRetry={load} />
        ) : !people ? (
          <PageLoader />
        ) : people.length === 0 ? (
          <EmptyState
            title={`No one has the ${roleLabel} role yet`}
            description={`An admin can give someone the ${roleLabel} role on the People page.`}
          />
        ) : (
          <>
            <Input
              type="search"
              aria-label="Search people"
              placeholder="Search by name or email"
              icon={<Search />}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <ul className="max-h-80 space-y-2 overflow-y-auto">
              {visible.map((person) => (
                <li key={person._id}>
                  <label className="flex cursor-pointer items-center gap-3 rounded-md border border-border bg-surface p-3 text-sm transition-colors hover:border-border-strong has-checked:border-primary has-checked:bg-primary-soft">
                    <input
                      type="checkbox"
                      className="size-4 shrink-0"
                      checked={selected.includes(person._id)}
                      onChange={() => toggle(person._id)}
                    />
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-foreground">{displayName(person)}</span>
                      <span className="block truncate text-xs text-muted-foreground">{person.email}</span>
                    </span>
                  </label>
                </li>
              ))}
              {visible.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">No one matches your search.</li>}
            </ul>
          </>
        )}

        <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
          <span className="text-sm text-muted-foreground">{selected.length} selected</span>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button loading={saving} disabled={!people} onClick={save}>
              Save
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
