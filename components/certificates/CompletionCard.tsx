"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button, useErrorDialog } from "@/components/ui";
import { claimCertificate, getCompletion, type Completion } from "@/lib/api/certificates";
import { cn } from "@/lib/utils";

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
      toast.success("Congratulations. Your certificate is ready.");
    } catch (error) {
      showError({ title: "The certificate wasn't issued", error });
    } finally {
      setClaiming(false);
    }
  }

  return (
    <section aria-label="Completing the course" className="mb-8 rounded-md border border-border bg-surface p-5">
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
                <span aria-hidden="true" className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-bold", check.done ? "border-success bg-success text-white" : "border-border-strong text-transparent")}>
                  {check.done ? "âœ“" : "."}
                </span>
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
