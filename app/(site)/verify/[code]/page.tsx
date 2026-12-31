import type { Metadata } from "next";
import { headers } from "next/headers";
import { CertificateDocument } from "@/components/certificates/CertificateDocument";
import { PrintButton } from "@/components/certificates/PrintButton";
import { SitePage } from "@/components/site/SiteChrome";
import { VerifyForm } from "@/components/site/VerifyForm";
import { Badge } from "@/components/ui";
import { getCertificate, longDate } from "@/lib/site-data";

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const certificate = await getCertificate((await params).code);
  return certificate ? { title: `${certificate.recipientName}: ${certificate.title} | AI-BBI`, robots: { index: false } } : { title: "Certificate not found | AI-BBI" };
}

export default async function VerifiedCertificatePage({ params }: Props) {
  const { code } = await params;
  const certificate = await getCertificate(code);
  const host = (await headers()).get("host") ?? "aibbi";
  const verifyUrl = `${host.replace(/^www\./, "")}/verify`;

  if (!certificate) {
    return (
      <SitePage title="No certificate found" intro={`No AI-BBI certificate has the code ${code}. Check it carefully: codes have ten letters and numbers.`}>
        <VerifyForm />
      </SitePage>
    );
  }

  const valid = certificate.status === "valid";
  return (
    <SitePage
      title={valid ? "This certificate is valid" : "This certificate has been revoked"}
      intro={`${certificate.typeLabel} issued to ${certificate.recipientName} for ${certificate.title} on ${longDate(certificate.issuedAt)}, number ${certificate.number}.`}
      extra={
        <>
          <Badge dot tone={valid ? "success" : "danger"}>
            {valid ? "Checked against our records" : certificate.revokedReason ? `Reason: ${certificate.revokedReason}` : "No longer valid"}
          </Badge>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            {valid && <PrintButton />}
            <p className="text-sm text-muted-foreground">Share this page&apos;s address so anyone can check the certificate.</p>
          </div>
        </>
      }
    >
      <style>{`@media print { header, footer, .no-print { display: none !important; } main > div { padding: 0 !important; max-width: none !important; } body { background: #fff !important; } @page { size: A4 landscape; margin: 0; } .certificate { max-width: none !important; width: 100vw; height: 100vh; aspect-ratio: auto; border: 0 !important; } }`}</style>
      <CertificateDocument certificate={certificate} verifyUrl={verifyUrl} />
    </SitePage>
  );
}
