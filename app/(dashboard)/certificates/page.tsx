"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, ButtonLink, Card, EmptyState, ErrorState, PageHeader, PageLoader } from "@/components/ui";
import { Award } from "@/components/ui/icons-extra";
import { getMyCertificates, typeLabel, type Certificate } from "@/lib/api/certificates";

const DATE = new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "long", year: "numeric" });

export default function CertificatesPage() {
  const [items, setItems] = useState<Certificate[] | null>(null);
  const [failed, setFailed] = useState(false);
  const load = () => getMyCertificates().then((list) => { setItems(list); setFailed(false); }).catch(() => setFailed(true));
  useEffect(() => { load(); }, []);

  return (
    <>
      <PageHeader title="Certificates" description="Every certificate has its own page. Share it, and anyone can check it is real." />
      {failed ? (
        <Card><ErrorState title="Your certificates didn't load" onRetry={load} /></Card>
      ) : !items ? (
        <PageLoader />
      ) : items.length === 0 ? (
        <Card>
          <EmptyState icon={<Award className="size-5" />} title="No certificates yet" description="Finish a course and claim your certificate from the course's Grades page." action={<ButtonLink href="/grades" variant="secondary">See your grades</ButtonLink>} />
        </Card>
      ) : (
        <ul className="divide-y divide-border rounded-md border border-border bg-surface">
          {items.map((item) => (
            <li key={item._id}>
              <Link href={`/verify/${item.code}`} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 transition-colors hover:bg-muted">
                <span>
                  <span className="block text-xs text-muted-foreground">{typeLabel(item.type)}</span>
                  <span className="block font-medium text-foreground">{item.title}</span>
                  <span className="block text-xs text-muted-foreground">{item.number}, issued {DATE.format(new Date(item.issuedAt))}</span>
                </span>
                {item.status === "revoked" ? <Badge tone="danger">Revoked</Badge> : <span className="text-sm font-medium text-primary">View and print</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
