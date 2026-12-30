"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, useErrorDialog } from "@/components/ui";
import { CheckCircle } from "@/components/ui/icons";
import { claimCertificate, getCompletion, type Completion } from "@/lib/api/certificates";

export function CompletionCard({ courseId }: { courseId: string }) {
  const showError = useErrorDialog();
  const [data, setData] = useState<Completion | null>(null);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    getCompletion(courseId).then(setData).catch(() => setData(null));
  }, [courseId]);

  if (!data || !data.enrolled) return null;

  async function claim() {
    setClaiming(true);
    try {
      setData(await claimCertificate(courseId));
      toast.success("Your certificate is ready.");
    } catch (error) {
      showError({ title: "The certificate wasn't issued", error });
    } finally {
      setClaiming(false);
    }
  }

  return (
    <section aria-label="Completing the course" className="mb-8 rounded-lg border border-border bg-surface p-5">
      <h2 className="text-base font-semibold text-foreground">{data.certificate ? "Course completed" : "Completing this course"}</h2>
      {data.certificate ? (
        <p className="mt-2 text-sm text-foreground">
          Certificate {data.certificate.number}.{" "}
          <Link href={`/verify/${data.certificate.code}`} className="font-medium text-primary underline underline-offset-2">View and print it</Link>
        </p>
      ) : (
        <>
          <ul className="mt-3 space-y-2">
            {data.checks.map((check) => (
              <li key={check.key} className="flex items-start gap-3 text-sm">
                {check.done ? (
                  <CheckCircle className="mt-0.5 size-4 text-success" />
                ) : (
                  <span aria-hidden="true" className="mt-0.5 size-4 shrink-0 rounded-full border-[1.5px] border-border-strong" />
                )}
                <span>
                  <span className="block text-foreground">
                    <span className="sr-only">{check.done ? "Done: " : "Not yet: "}</span>
                    {check.label}
                  </span>
                  <span className="block text-muted-foreground">{check.detail}</span>
                </span>
              </li>
            ))}
          </ul>
          {data.eligible && (
            <Button className="mt-4" loading={claiming} onClick={claim}>Claim your certificate</Button>
          )}
        </>
      )}
    </section>
  );
}
