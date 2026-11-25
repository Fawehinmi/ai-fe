"use client";

import { useState, type FormEvent } from "react";
import { Alert, Button, Field, Input } from "@/components/ui";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextArea } from "@/components/ui/TextArea";
import { jsonBody, request } from "@/lib/api/http";

const TOPICS = [
  { value: "programmes", label: "A programme or cohort" },
  { value: "short_courses", label: "A short course" },
  { value: "robotics", label: "The robotics bootcamp" },
  { value: "payments", label: "Fees and payments" },
  { value: "partnership", label: "Working with us" },
  { value: "other", label: "Something else" },
];

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [topic, setTopic] = useState("programmes");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setError(null);
    try {
      await request("/api/public/enquiries", jsonBody({ name, email, phone, topic, message, website }), "Your message wasn't sent.");
      setSent(true);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Your message wasn't sent. Try again, or reach us on WhatsApp.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-md border border-border bg-surface p-6">
        <p className="text-lg font-semibold text-foreground">Thanks, {name.split(" ")[0]}. Your message is with us.</p>
        <p className="mt-2 text-muted-foreground">We&apos;ll reply to {email}.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-md border border-border bg-surface p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" htmlFor="contact-name">
          <Input id="contact-name" required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="Email" htmlFor="contact-email">
          <Input id="contact-email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Phone (optional)" htmlFor="contact-phone">
          <Input id="contact-phone" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
        </Field>
        <Field label="What it's about" htmlFor="contact-topic">
          <SelectInput id="contact-topic" value={topic} onChange={(event) => setTopic(event.target.value)}>
            {TOPICS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectInput>
        </Field>
      </div>
      <Field label="Message" htmlFor="contact-message">
        <TextArea id="contact-message" required rows={6} value={message} onChange={(event) => setMessage(event.target.value)} />
      </Field>
      {/* Hidden from people; bots fill it in */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
      </div>
      {error && <Alert tone="danger">{error}</Alert>}
      <Button type="submit" loading={sending} disabled={!name.trim() || !email.trim() || !message.trim()}>
        Send message
      </Button>
    </form>
  );
}
