"use client";

import { useEffect, useState } from "react";
import { Badge, ButtonLink, Card, EmptyState, ErrorState, List, PageHeader, PageLoader, RowLink, RowText } from "@/components/ui";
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
        <List>
          {items.map((item) => (
            <li key={item._id}>
              <RowLink href={`/verify/${item.code}`}>
                <RowText title={item.title} detail={`${typeLabel(item.type)} ${item.number}, issued ${DATE.format(new Date(item.issuedAt))}`} />
                <span className="shrink-0 text-sm">
                  {item.status === "revoked" ? <Badge tone="danger" dot>Revoked</Badge> : <span className="text-foreground">View and print</span>}
                </span>
              </RowLink>
            </li>
          ))}
        </List>
      )}
    </>
  );
}
