"use client";

import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge, Button, Card, EmptyState, ErrorState, Field, Input, PageHeader, PageLoader, useErrorDialog } from "@/components/ui";
import { Search } from "@/components/ui/icons";
import { Award } from "@/components/ui/icons-extra";
import { Dialog } from "@/components/ui/Dialog";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextArea } from "@/components/ui/TextArea";
import { awardCertificate, CERTIFICATE_TYPES, listCertificates, revokeCertificate, typeLabel, type Certificate } from "@/lib/api/certificates";
import { request } from "@/lib/api/http";
import { hasRole, rolesOf, ROLES } from "@/lib/roles";

const DATE = new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric" });
type Person = { _id: string; firstName?: string; lastName?: string; email: string; studentId?: string };

export default function CertificatesRegisterPage() {
  const { data: session } = useSession();
  const admin = hasRole(rolesOf(session), ROLES.ADMIN);
  const showError = useErrorDialog();
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Awaited<ReturnType<typeof listCertificates>> | null>(null);
  const [failed, setFailed] = useState(false);
  const [revoking, setRevoking] = useState<Certificate | null>(null);
  const [reason, setReason] = useState("");
  const [awarding, setAwarding] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => { const timer = setTimeout(() => { setSearch(searchInput.trim()); setPage(1); }, 300); return () => clearTimeout(timer); }, [searchInput]);
  const load = useCallback(() => {
    listCertificates({ type, status, search, page }).then((result) => { setData(result); setFailed(false); }).catch(() => setFailed(true));
  }, [type, status, search, page]);
  useEffect(load, [load]);

  async function revoke() {
    if (!revoking) return;
    setBusy(true);
    try {
      await revokeCertificate(revoking._id, reason.trim());
      toast.success("Certificate revoked");
      setRevoking(null);
      setReason("");
      load();
    } catch (error) {
      showError({ title: "The certificate wasn't revoked", error });
    } finally {
      setBusy(false);
    }
  }

  const lastPage = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <>
      <PageHeader title="Certificates" description="Every certificate issued, automatically or by staff." actions={<Button icon={<Award />} onClick={() => setAwarding(true)}>Award a certificate</Button>} />
      <div className="mb-5 flex flex-col gap-3 lg:flex-row">
        <div className="flex-1"><Input type="search" aria-label="Search" placeholder="Name, number, title or student ID" icon={<Search />} value={searchInput} onChange={(event) => setSearchInput(event.target.value)} /></div>
        <div className="lg:w-64">
          <SelectInput aria-label="Type" value={type} onChange={(event) => { setType(event.target.value); setPage(1); }}>
            <option value="">Every type</option>
            {CERTIFICATE_TYPES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </SelectInput>
        </div>
        <div className="lg:w-40">
          <SelectInput aria-label="Status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
            <option value="">Valid and revoked</option>
            <option value="valid">Valid</option>
            <option value="revoked">Revoked</option>
          </SelectInput>
        </div>
      </div>

      {failed ? (
        <Card><ErrorState title="Certificates didn't load" onRetry={load} /></Card>
      ) : !data ? (
        <PageLoader />
      ) : data.items.length === 0 ? (
        <Card><EmptyState icon={<Award className="size-5" />} title="No certificates yet" description="Certificates appear here when learners complete courses or staff award them." /></Card>
      ) : (
        <ul className="divide-y divide-border rounded-md border border-border bg-surface">
          {data.items.map((item) => (
            <li key={item._id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
              <div className="min-w-0">
                <p className="font-medium text-foreground">{item.recipientName} <span className="font-normal text-muted-foreground">{item.studentId}</span></p>
                <p className="text-sm text-muted-foreground">{typeLabel(item.type)}, {item.title}</p>
                <p className="text-xs text-muted-foreground">{item.number}, {DATE.format(new Date(item.issuedAt))}</p>
              </div>
              <div className="flex items-center gap-2">
                {item.status === "revoked" ? <Badge tone="danger">Revoked</Badge> : <Badge tone="success" dot>Valid</Badge>}
                <a href={`/verify/${item.code}`} target="_blank" className="inline-flex h-8 items-center rounded-md px-3 text-sm font-medium text-foreground hover:bg-muted">View</a>
                {admin && item.status === "valid" && <Button size="sm" variant="ghost" className="text-danger" onClick={() => setRevoking(item)}>Revoke</Button>}
              </div>
            </li>
          ))}
        </ul>
      )}
      {lastPage > 1 && (
        <div className="mt-4 flex justify-end gap-2">
          <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <Button size="sm" variant="secondary" disabled={page >= lastPage} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}

      <Dialog open={revoking !== null} onClose={() => setRevoking(null)} title="Revoke this certificate?">
        <div className="space-y-4">
          <p className="text-sm text-foreground">Anyone checking {revoking?.number} will see it is revoked, with your reason.</p>
          <TextArea aria-label="Reason" placeholder="Reason, shown on the verification page" rows={3} value={reason} onChange={(event) => setReason(event.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setRevoking(null)}>Cancel</Button>
            <Button className="bg-danger hover:bg-danger/90" loading={busy} disabled={!reason.trim()} onClick={revoke}>Revoke</Button>
          </div>
        </div>
      </Dialog>

      {awarding && <AwardDialog admin={admin} onClose={() => setAwarding(false)} onDone={() => { setAwarding(false); load(); }} />}
    </>
  );
}

function AwardDialog({ admin, onClose, onDone }: { admin: boolean; onClose: () => void; onDone: () => void }) {
  const showError = useErrorDialog();
  const [query, setQuery] = useState("");
  const [people, setPeople] = useState<Person[]>([]);
  const [person, setPerson] = useState<Person | null>(null);
  const [type, setType] = useState("project_excellence");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!admin || query.trim().length < 2) return setPeople([]);
    const timer = setTimeout(() => {
      request<any>(`/api/admin/users?search=${encodeURIComponent(query.trim())}&limit=8`)
        .then((result) => setPeople(Array.isArray(result) ? result : result?.items ?? result?.users ?? []))
        .catch(() => setPeople([]));
    }, 300);
    return () => clearTimeout(timer);
  }, [query, admin]);

  async function submit() {
    if (!person) return;
    setSaving(true);
    try {
      await awardCertificate({ userId: person._id, type, title: title.trim(), description: description.trim() || undefined });
      toast.success("Certificate issued. The learner has been told.");
      onDone();
    } catch (error) {
      showError({ title: "The certificate wasn't issued", error });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onClose={onClose} title="Award a certificate">
      <div className="space-y-4">
        {!admin ? (
          <p className="text-sm text-muted-foreground">Ask an admin to award certificates by hand. Learners get course certificates automatically, and you can issue level and programme certificates from Progression.</p>
        ) : person ? (
          <div className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm">
            <span>{[person.firstName, person.lastName].filter(Boolean).join(" ") || person.email} <span className="text-muted-foreground">{person.email}</span></span>
            <Button size="sm" variant="ghost" onClick={() => setPerson(null)}>Change</Button>
          </div>
        ) : (
          <div className="space-y-2">
            <Input aria-label="Find the learner" placeholder="Search by name or email" value={query} onChange={(event) => setQuery(event.target.value)} />
            <ul className="divide-y divide-border rounded-md border border-border">
              {people.map((item) => (
                <li key={item._id}>
                  <button type="button" onClick={() => setPerson(item)} className="w-full px-3 py-2 text-left text-sm hover:bg-muted">
                    {[item.firstName, item.lastName].filter(Boolean).join(" ") || item.email} <span className="text-muted-foreground">{item.email}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {admin && (
          <>
            <Field label="Type" htmlFor="award-type">
              <SelectInput id="award-type" value={type} onChange={(event) => setType(event.target.value)}>
                {CERTIFICATE_TYPES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </SelectInput>
            </Field>
            <Field label="Title" htmlFor="award-title"><Input id="award-title" placeholder="Smart irrigation with Arduino" value={title} onChange={(event) => setTitle(event.target.value)} /></Field>
            <Field label="Line under the title (optional)" htmlFor="award-description"><Input id="award-description" placeholder="AI Foundations, February 2027 cohort" value={description} onChange={(event) => setDescription(event.target.value)} /></Field>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={onClose}>Cancel</Button>
              <Button loading={saving} disabled={!person || !title.trim()} onClick={submit}>Issue certificate</Button>
            </div>
          </>
        )}
      </div>
    </Dialog>
  );
}
