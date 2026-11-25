"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Alert, Button, Card, ErrorState, Field, Input, PageHeader, PageLoader, useErrorDialog } from "@/components/ui";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextArea } from "@/components/ui/TextArea";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import { FAQ_GROUPS, getSiteContent, saveSiteContent, unfinished, type EditableSiteContent, type FaqGroup } from "@/lib/api/site-admin";
import { cn } from "@/lib/utils";

type Tab = "home" | "about" | "faqs" | "legal";
type LegalKey = "privacy" | "terms" | "refunds";
const LEGAL: { key: LegalKey; label: string; href: string }[] = [
  { key: "privacy", label: "Privacy notice", href: "/privacy" },
  { key: "terms", label: "Terms of use", href: "/terms" },
  { key: "refunds", label: "Refund policy", href: "/refunds" },
];

export default function WebsiteEditorPage() {
  const showError = useErrorDialog();
  const [saved, setSaved] = useState<EditableSiteContent | null>(null);
  const [draft, setDraft] = useState<EditableSiteContent | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<Tab>("home");
  const [legalKey, setLegalKey] = useState<LegalKey>("privacy");
  const [saving, setSaving] = useState(false);

  const load = () =>
    getSiteContent()
      .then((content) => {
        setSaved(content);
        setDraft(content);
        setFailed(false);
      })
      .catch(() => setFailed(true));

  useEffect(() => {
    load();
  }, []);

  if (failed) return <Card><ErrorState title="The website words didn't load" onRetry={load} /></Card>;
  if (!draft || !saved) return <PageLoader />;

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const update = (changes: Partial<EditableSiteContent>) => setDraft({ ...draft, ...changes });
  const legalText = LEGAL.map((page) => draft.legal[page.key]).join("\n");
  const counts: Record<Tab, number> = {
    home: unfinished(draft.hero.headline + draft.hero.intro),
    about: unfinished(draft.about),
    faqs: unfinished(draft.faqs.map((faq) => faq.answer).join("\n")),
    legal: unfinished(legalText),
  };

  async function save() {
    if (!draft) return;
    setSaving(true);
    try {
      const result = await saveSiteContent(draft);
      setSaved(result);
      setDraft(result);
      toast.success("Saved. The website updates within a few minutes.");
    } catch (error) {
      showError({ title: "The website words weren't saved", error });
    } finally {
      setSaving(false);
    }
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "home", label: "Home page" },
    { key: "about", label: "About" },
    { key: "faqs", label: "FAQs" },
    { key: "legal", label: "Legal pages" },
  ];

  return (
    <>
      <PageHeader title="Website" description="The words on the public website. Contact details and socials come from Settings." />

      <div className="mb-6 flex gap-1 overflow-x-auto border-b border-border" role="tablist">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={cn(
              "-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium",
              tab === item.key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
            {counts[item.key] > 0 && <span className="ml-1.5 rounded bg-warning-soft px-1.5 text-xs text-warning">{counts[item.key]}</span>}
          </button>
        ))}
      </div>

      {counts[tab] > 0 && (
        <Alert tone="warning" className="mb-6">
          {counts[tab]} part{counts[tab] === 1 ? " is" : "s are"} still in [square brackets]. Replace them before launch. They show highlighted on the website.
        </Alert>
      )}

      <Card>
        {tab === "home" && (
          <div className="max-w-2xl space-y-5">
            <Field label="Headline" htmlFor="hero-headline" hint={`${draft.hero.headline.length} of 140 characters`}>
              <Input id="hero-headline" maxLength={140} value={draft.hero.headline} onChange={(event) => update({ hero: { ...draft.hero, headline: event.target.value } })} />
            </Field>
            <Field label="Introduction" htmlFor="hero-intro" hint={`${draft.hero.intro.length} of 400 characters`}>
              <TextArea id="hero-intro" rows={4} maxLength={400} value={draft.hero.intro} onChange={(event) => update({ hero: { ...draft.hero, intro: event.target.value } })} />
            </Field>
            <a href="/" target="_blank" className="inline-block text-sm font-medium text-primary underline underline-offset-2">View the home page</a>
          </div>
        )}

        {tab === "about" && (
          <div className="space-y-3">
            <MarkdownEditor value={draft.about} onChange={(value: string) => update({ about: value ?? "" })} />
            <a href="/about" target="_blank" className="inline-block text-sm font-medium text-primary underline underline-offset-2">View the About page</a>
          </div>
        )}

        {tab === "faqs" && (
          <div className="space-y-4">
            {draft.faqs.map((faq, index) => {
              const change = (changes: Partial<(typeof draft.faqs)[number]>) =>
                update({ faqs: draft.faqs.map((item, position) => (position === index ? { ...item, ...changes } : item)) });
              return (
                <div key={index} className="space-y-3 rounded-md border border-border p-4">
                  <div className="grid gap-3 sm:grid-cols-[1fr_14rem]">
                    <Input aria-label="Question" placeholder="Question" value={faq.question} onChange={(event) => change({ question: event.target.value })} />
                    <SelectInput aria-label="Group" value={faq.group} onChange={(event) => change({ group: event.target.value as FaqGroup })}>
                      {FAQ_GROUPS.map((group) => (
                        <option key={group.value} value={group.value}>{group.label}</option>
                      ))}
                    </SelectInput>
                  </div>
                  <TextArea aria-label="Answer" placeholder="Answer" rows={3} value={faq.answer} onChange={(event) => change({ answer: event.target.value })} />
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" disabled={index === 0} onClick={() => {
                      const list = [...draft.faqs];
                      [list[index - 1], list[index]] = [list[index], list[index - 1]];
                      update({ faqs: list });
                    }}>Up</Button>
                    <Button size="sm" variant="ghost" disabled={index === draft.faqs.length - 1} onClick={() => {
                      const list = [...draft.faqs];
                      [list[index + 1], list[index]] = [list[index], list[index + 1]];
                      update({ faqs: list });
                    }}>Down</Button>
                    <Button size="sm" variant="ghost" className="text-danger" onClick={() => update({ faqs: draft.faqs.filter((_, position) => position !== index) })}>Remove</Button>
                  </div>
                </div>
              );
            })}
            <Button variant="secondary" size="sm" disabled={draft.faqs.length >= 40} onClick={() => update({ faqs: [...draft.faqs, { question: "", answer: "", group: "general" }] })}>
              Add a question
            </Button>
          </div>
        )}

        {tab === "legal" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-56">
                <SelectInput aria-label="Page" value={legalKey} onChange={(event) => setLegalKey(event.target.value as LegalKey)}>
                  {LEGAL.map((page) => (
                    <option key={page.key} value={page.key}>{page.label}</option>
                  ))}
                </SelectInput>
              </div>
              <a href={LEGAL.find((page) => page.key === legalKey)!.href} target="_blank" className="text-sm font-medium text-primary underline underline-offset-2">View this page</a>
            </div>
            <MarkdownEditor key={legalKey} value={draft.legal[legalKey]} onChange={(value: string) => update({ legal: { ...draft.legal, [legalKey]: value ?? "" } })} />
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input type="checkbox" className="mt-0.5 size-4" checked={draft.legalReviewed} onChange={(event) => update({ legalReviewed: event.target.checked })} />
              <span>
                <span className="block font-medium text-foreground">A lawyer has reviewed these pages</span>
                <span className="block text-muted-foreground">These are drafts until checked by a lawyer qualified in Nigeria.</span>
              </span>
            </label>
          </div>
        )}
      </Card>

      {dirty && (
        <div className="sticky bottom-0 mt-6 flex items-center justify-between gap-3 border-t border-border bg-background/95 py-4 backdrop-blur">
          <span className="text-sm text-muted-foreground">Unsaved changes</span>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setDraft(saved)}>Undo changes</Button>
            <Button loading={saving} onClick={save}>Save</Button>
          </div>
        </div>
      )}
    </>
  );
}
