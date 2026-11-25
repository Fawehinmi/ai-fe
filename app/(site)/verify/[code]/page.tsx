import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { CertificateDocument } from "@/components/certificates/CertificateDocument";
import { PrintButton } from "@/components/certificates/PrintButton";
import { SitePage } from "@/components/site/SiteChrome";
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
      <SitePage narrow>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">No certificate found</h1>
        <p className="mt-3 text-muted-foreground">No AI-BBI certificate has the code {code}. Check it carefully: codes have ten letters and numbers.</p>
        <Link href="/verify" className="mt-6 inline-block font-medium text-primary underline underline-offset-2">Try another code</Link>
      </SitePage>
    );
  }

  const valid = certificate.status === "valid";
  return (
    <SitePage>
      <style>{`@media print { header, footer, .no-print { display: none !important; } main { padding: 0 !important; } body { background: #fff !important; } @page { size: A4 landscape; margin: 0; } .certificate { max-width: none !important; width: 100vw; height: 100vh; aspect-ratio: auto; } }`}</style>
      <div className={`no-print mb-8 rounded-md border p-5 ${valid ? "border-success bg-success-soft" : "border-danger bg-danger-soft"}`}>
        <p className={`text-lg font-semibold ${valid ? "text-success" : "text-danger"}`}>{valid ? "This certificate is valid" : "This certificate has been revoked"}</p>
        <p className="mt-1 text-foreground">
          {certificate.typeLabel} issued to <strong>{certificate.recipientName}</strong> for {certificate.title} on {longDate(certificate.issuedAt)}, number {certificate.number}.
        </p>
        {!valid && certificate.revokedReason && <p className="mt-1 text-foreground">Reason: {certificate.revokedReason}</p>}
      </div>
      <CertificateDocument certificate={certificate} verifyUrl={verifyUrl} />
      <div className="no-print mt-6 flex flex-wrap items-center gap-4">
        {valid && <PrintButton />}
        <p className="text-sm text-muted-foreground">Share this page&apos;s address so anyone can check the certificate.</p>
      </div>
    </SitePage>
  );
}
