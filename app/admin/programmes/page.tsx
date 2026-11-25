"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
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
import { GraduationCap } from "@/components/ui/icons-extra";
import { TextArea } from "@/components/ui/TextArea";
import { personName } from "@/lib/api/cohorts";
import { createProgramme, listProgrammes, type ProgrammeListItem } from "@/lib/api/programmes";
import { hasRole, rolesOf, ROLES } from "@/lib/roles";

export default function ProgrammesPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const isAdmin = hasRole(rolesOf(session), ROLES.ADMIN);

  const [programmes, setProgrammes] = useState<ProgrammeListItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    try {
      setProgrammes(await listProgrammes());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const header = (
    <PageHeader
      title="Programmes"
      description={isAdmin ? "Programmes, their levels, courses and cohorts." : "The programmes you coordinate."}
      actions={
        isAdmin ? (
          <Button icon={<Plus />} onClick={() => setCreating(true)}>
            New programme
          </Button>
        ) : undefined
      }
    />
  );

  return (
    <>
      {header}

      {failed ? (
        <Card>
          <ErrorState title="Programmes didn't load" onRetry={load} />
        </Card>
      ) : !programmes ? (
        <PageLoader />
      ) : programmes.length === 0 ? (
        <Card>
          <EmptyState
            icon={<GraduationCap className="size-5" />}
            title={isAdmin ? "No programmes yet" : "You don't coordinate any programmes yet"}
            description={
              isAdmin
                ? "A programme groups courses into levels and runs in cohorts. Create the first one to start."
                : "An admin can add you as a coordinator of a programme."
            }
            action={
              isAdmin ? (
                <Button icon={<Plus />} onClick={() => setCreating(true)}>
                  New programme
                </Button>
              ) : undefined
            }
          />
        </Card>
      ) : (
        <Table>
          <THead>
            <tr>
              <TH>Programme</TH>
              <TH align="right">Levels</TH>
              <TH align="right">Courses</TH>
              <TH align="right">Cohorts</TH>
              <TH>Coordinators</TH>
              <TH>Status</TH>
            </tr>
          </THead>
          <TBody>
            {programmes.map((programme) => (
              <TR key={programme._id}>
                <TD label="Programme">
                  <Link href={`/admin/programmes/${programme._id}`} className="block font-medium text-foreground hover:text-primary">
                    {programme.title}
                  </Link>
                  {programme.summary && <span className="mt-0.5 line-clamp-1 block text-xs text-muted-foreground">{programme.summary}</span>}
                </TD>
                <TD label="Levels" align="right">
                  <span className="tabular-nums">{programme.levels?.length ?? 0}</span>
                </TD>
                <TD label="Courses" align="right">
                  <span className="tabular-nums">{programme.courseCount}</span>
                </TD>
                <TD label="Cohorts" align="right">
                  <span className="tabular-nums">{programme.cohortCount}</span>
                </TD>
                <TD label="Coordinators">
                  <span className="text-muted-foreground">
                    {programme.coordinators?.length ? programme.coordinators.map(personName).join(", ") : "None yet"}
                  </span>
                </TD>
                <TD label="Status">
                  {programme.isPublished ? (
                    <Badge tone="success" dot>
                      Published
                    </Badge>
                  ) : (
                    <Badge dot>Draft</Badge>
                  )}
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}

      {creating && (
        <NewProgrammeDialog
          onClose={() => setCreating(false)}
          onCreated={(id) => {
            setCreating(false);
            router.push(`/admin/programmes/${id}`);
          }}
        />
      )}
    </>
  );
}

function NewProgrammeDialog({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const showError = useErrorDialog();
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const programme = await createProgramme({ title: title.trim(), summary: summary.trim() || undefined });
      toast.success("Programme created");
      onCreated(programme._id);
    } catch (error) {
      showError({ title: "The programme wasn't created", error });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onClose={onClose} title="New programme">
      <form onSubmit={submit} className="space-y-5">
        <Field label="Title" htmlFor="programme-title">
          <Input
            id="programme-title"
            required
            placeholder="Professional Diploma in Applied AI"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </Field>
        <Field label="Short summary" htmlFor="programme-summary">
          <TextArea
            id="programme-summary"
            rows={3}
            placeholder="One or two sentences for the programme card on the website."
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
          />
        </Field>
        <p className="text-sm text-muted-foreground">
          You can add the full description, levels, coordinators and cohorts on the next page. The programme stays a draft until you
          publish it.
        </p>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} disabled={!title.trim()}>
            Create programme
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
