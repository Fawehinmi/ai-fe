import { redirect } from "next/navigation";

export default async function CertificateRedirect({ params }: { params: Promise<{ code: string }> }) {
  redirect(`/verify/${(await params).code}`);
}
