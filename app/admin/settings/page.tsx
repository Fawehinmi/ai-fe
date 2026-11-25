"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Alert, Button, Card, CardHeader, ErrorState, Field, Input, PageHeader, PageLoader, useErrorDialog } from "@/components/ui";
import { TextArea } from "@/components/ui/TextArea";
import { getSettings, updateSettings, type PlatformSettings, type SettingsUpdate, type SocialKey } from "@/lib/api/settings";

const SOCIALS: { key: SocialKey; label: string; placeholder: string }[] = [
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/..." },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/..." },
  { key: "x", label: "X", placeholder: "https://x.com/..." },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/company/..." },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@..." },
  { key: "tiktok", label: "TikTok", placeholder: "https://tiktok.com/@..." },
];

interface SettingsForm {
  instituteName: string;
  tagline: string;
  logoUrl: string;
  contactEmail: string;
  phone: string;
  whatsapp: string;
  address: string;
  mapUrl: string;
  socials: Record<SocialKey, string>;
  defaultPassMark: string;
  quizzes: string;
  assignments: string;
  project: string;
  studentIdPrefix: string;
  certificatePrefix: string;
}

function toForm(settings: PlatformSettings): SettingsForm {
  return {
    instituteName: settings.instituteName ?? "",
    tagline: settings.tagline ?? "",
    logoUrl: settings.logoUrl ?? "",
    contactEmail: settings.contactEmail ?? "",
    phone: settings.phone ?? "",
    whatsapp: settings.whatsapp ?? "",
    address: settings.address ?? "",
    mapUrl: settings.mapUrl ?? "",
    socials: {
      facebook: settings.socials?.facebook ?? "",
      instagram: settings.socials?.instagram ?? "",
      x: settings.socials?.x ?? "",
      linkedin: settings.socials?.linkedin ?? "",
      youtube: settings.socials?.youtube ?? "",
      tiktok: settings.socials?.tiktok ?? "",
    },
    defaultPassMark: String(settings.defaultPassMark ?? 60),
    quizzes: String(settings.gradingWeights?.quizzes ?? 20),
    assignments: String(settings.gradingWeights?.assignments ?? 40),
    project: String(settings.gradingWeights?.project ?? 40),
    studentIdPrefix: settings.studentIdPrefix ?? "AIBBI",
    certificatePrefix: settings.certificatePrefix ?? "AIBBI-CERT",
  };
}

function toNumber(value: string): number {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toPayload(form: SettingsForm): SettingsUpdate {
  return {
    instituteName: form.instituteName.trim(),
    tagline: form.tagline.trim(),
    logoUrl: form.logoUrl.trim(),
    contactEmail: form.contactEmail.trim(),
    phone: form.phone.trim(),
    whatsapp: form.whatsapp.trim(),
    address: form.address.trim(),
    mapUrl: form.mapUrl.trim(),
    socials: Object.fromEntries(SOCIALS.map(({ key }) => [key, form.socials[key].trim()])) as Record<SocialKey, string>,
    defaultPassMark: toNumber(form.defaultPassMark),
    gradingWeights: {
      quizzes: toNumber(form.quizzes),
      assignments: toNumber(form.assignments),
      project: toNumber(form.project),
    },
    studentIdPrefix: form.studentIdPrefix.trim().toUpperCase(),
    certificatePrefix: form.certificatePrefix.trim().toUpperCase(),
  };
}

function TextField({
  id,
  label,
  value,
  onChange,
  hint,
  type = "text",
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  type?: string;
  placeholder?: string;
}) {
  return (
    <Field label={label} htmlFor={id}>
      <Input id={id} type={type} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
      {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
    </Field>
  );
}

export default function SettingsPage() {
  const showError = useErrorDialog();
  const [saved, setSaved] = useState<SettingsForm | null>(null);
  const [form, setForm] = useState<SettingsForm | null>(null);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const settings = await getSettings();
      setSaved(toForm(settings));
      setForm(toForm(settings));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const header = <PageHeader title="Settings" description="Institute details, contact information and teaching defaults." />;

  if (failed) {
    return (
      <>
        {header}
        <Card>
          <ErrorState title="Settings didn't load" onRetry={load} />
        </Card>
      </>
    );
  }
  if (!form || !saved) {
    return (
      <>
        {header}
        <PageLoader />
      </>
    );
  }

  const set = <K extends keyof SettingsForm>(key: K, value: SettingsForm[K]) => setForm({ ...form, [key]: value });
  const setSocial = (key: SocialKey, value: string) => setForm({ ...form, socials: { ...form.socials, [key]: value } });

  const weightTotal = toNumber(form.quizzes) + toNumber(form.assignments) + toNumber(form.project);
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);
  const year = new Date().getFullYear();

  async function save() {
    if (!form) return;
    setSaving(true);
    try {
      const updated = await updateSettings(toPayload(form));
      setSaved(toForm(updated));
      setForm(toForm(updated));
      toast.success("Settings saved");
    } catch (error) {
      showError({ title: "Settings weren't saved", error });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {header}

      <div className="space-y-6">
        <Card>
          <CardHeader title="Institute" description="Shown on the public website and in emails." />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <TextField id="instituteName" label="Institute name" value={form.instituteName} onChange={(value) => set("instituteName", value)} />
            <TextField
              id="logoUrl"
              label="Logo address"
              value={form.logoUrl}
              onChange={(value) => set("logoUrl", value)}
              placeholder="https://..."
              hint="A link to an image. Uploading a logo comes with the public website update."
            />
            <div className="sm:col-span-2">
              <Field label="Tagline" htmlFor="tagline">
                <TextArea id="tagline" rows={2} value={form.tagline} onChange={(event) => set("tagline", event.target.value)} />
              </Field>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Contact" description="How people reach you. Shown on the contact page and in the footer." />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <TextField id="contactEmail" label="Email" type="email" value={form.contactEmail} onChange={(value) => set("contactEmail", value)} />
            <TextField id="phone" label="Phone" type="tel" value={form.phone} onChange={(value) => set("phone", value)} />
            <TextField
              id="whatsapp"
              label="WhatsApp number"
              value={form.whatsapp}
              onChange={(value) => set("whatsapp", value)}
              placeholder="2348012345678"
              hint="International format, digits only. Used for the chat link."
            />
            <TextField
              id="mapUrl"
              label="Google Maps link"
              value={form.mapUrl}
              onChange={(value) => set("mapUrl", value)}
              placeholder="https://maps.google.com/..."
            />
            <div className="sm:col-span-2">
              <Field label="Address" htmlFor="address">
                <TextArea id="address" rows={3} value={form.address} onChange={(event) => set("address", event.target.value)} />
              </Field>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Social links" description="Leave any you don't use empty." />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {SOCIALS.map((social) => (
              <TextField
                key={social.key}
                id={`social-${social.key}`}
                label={social.label}
                value={form.socials[social.key]}
                onChange={(value) => setSocial(social.key, value)}
                placeholder={social.placeholder}
              />
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Teaching defaults" description="Used for new courses. Each course can change these later." />
          <div className="mt-5 grid gap-4 sm:grid-cols-4">
            <TextField
              id="defaultPassMark"
              label="Pass mark (%)"
              type="number"
              value={form.defaultPassMark}
              onChange={(value) => set("defaultPassMark", value)}
            />
            <TextField id="weight-quizzes" label="Quizzes (%)" type="number" value={form.quizzes} onChange={(value) => set("quizzes", value)} />
            <TextField
              id="weight-assignments"
              label="Assignments (%)"
              type="number"
              value={form.assignments}
              onChange={(value) => set("assignments", value)}
            />
            <TextField id="weight-project" label="Project (%)" type="number" value={form.project} onChange={(value) => set("project", value)} />
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            The course grade is the weighted average of quizzes, assignments and the project. The weights add up to{" "}
            <span className={weightTotal === 100 ? "font-medium text-foreground" : "font-medium text-danger"}>{weightTotal}%</span>.
          </p>
          {weightTotal !== 100 && (
            <Alert tone="warning" className="mt-3">
              The three weights must add up to 100% before you can save.
            </Alert>
          )}
        </Card>

        <Card>
          <CardHeader title="Numbering" description="The start of student IDs and certificate numbers." />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <TextField
              id="studentIdPrefix"
              label="Student ID prefix"
              value={form.studentIdPrefix}
              onChange={(value) => set("studentIdPrefix", value.toUpperCase())}
              hint={`New IDs look like ${form.studentIdPrefix || "AIBBI"}/${year}/0001. Existing IDs don't change.`}
            />
            <TextField
              id="certificatePrefix"
              label="Certificate number prefix"
              value={form.certificatePrefix}
              onChange={(value) => set("certificatePrefix", value.toUpperCase())}
              hint="Used at the start of every certificate number."
            />
          </div>
        </Card>
      </div>

      <div className="sticky bottom-0 mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-border bg-background py-4">
        {dirty && <span className="mr-auto text-sm text-muted-foreground">You have unsaved changes.</span>}
        <Button variant="ghost" disabled={!dirty || saving} onClick={() => setForm(saved)}>
          Discard changes
        </Button>
        <Button loading={saving} disabled={!dirty || weightTotal !== 100} onClick={save}>
          Save settings
        </Button>
      </div>
    </>
  );
}
