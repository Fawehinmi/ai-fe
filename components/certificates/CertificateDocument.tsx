import type { VerifiedCertificate } from "@/lib/site-data";

const DATE = new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });
const VERBS: Record<string, string> = {
  course_completion: "has completed",
  level: "has completed",
  semester: "has completed",
  professional_diploma: "has been awarded the professional diploma in",
  full_programme: "has completed the programme",
  project_excellence: "is recognised for an outstanding project in",
  micro_credential: "has earned the micro-credential",
};

/** A4 landscape. Prints edge to edge. */
export function CertificateDocument({ certificate, verifyUrl }: { certificate: VerifiedCertificate; verifyUrl: string }) {
  return (
    <article className="certificate mx-auto aspect-[297/210] w-full max-w-5xl bg-white p-[3%] text-[#172033] shadow-overlay print:shadow-none">
      <div className="relative flex h-full flex-col justify-between border border-[#172033]/25 p-[5%]">
        <div className="flex items-start justify-between gap-6">
          <p className="text-[clamp(0.7rem,1.4vw,1rem)] font-semibold tracking-wide">{certificate.institute.name}</p>
          <p className="text-right text-[clamp(0.55rem,1vw,0.8rem)] text-[#172033]/70">{certificate.number}</p>
        </div>

        <div>
          <p className="text-[clamp(0.8rem,1.6vw,1.15rem)] text-[#172033]/70">{certificate.typeLabel}</p>
          <p className="mt-[2%] text-[clamp(0.65rem,1.2vw,0.9rem)] text-[#172033]/70">This certifies that</p>
          <p className="mt-[1%] font-serif text-[clamp(1.6rem,5vw,3.6rem)] leading-tight" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
            {certificate.recipientName}
          </p>
          <div aria-hidden="true" className="relative mt-[2%] h-3 w-[55%]">
            <span className="absolute left-0 right-0 top-1/2 h-0.5 -translate-y-1/2 bg-[#155EEF]" />
            {[0, 50, 100].map((left) => (
              <span key={left} className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#155EEF] bg-white" style={{ left: `${left}%` }} />
            ))}
          </div>
          <p className="mt-[3%] text-[clamp(0.75rem,1.5vw,1.1rem)] text-[#172033]/80">{VERBS[certificate.type] ?? "has completed"}</p>
          <p className="mt-[0.5%] text-[clamp(1rem,2.6vw,1.9rem)] font-semibold">{certificate.title}</p>
          {certificate.description && <p className="text-[clamp(0.7rem,1.3vw,1rem)] text-[#172033]/70">{certificate.description}</p>}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-6 text-[clamp(0.55rem,1vw,0.8rem)]">
          <div className="space-y-0.5">
            <p>Issued {DATE.format(new Date(certificate.issuedAt))}</p>
            {certificate.grade !== null && <p>Final grade {certificate.grade}%</p>}
          </div>
          <div className="text-right">
            <p>Verification code <span className="font-semibold">{certificate.code}</span></p>
            <p className="text-[#172033]/70">Check it at {verifyUrl}</p>
          </div>
        </div>

        {certificate.status === "revoked" && (
          <p className="absolute inset-0 flex items-center justify-center text-[clamp(2rem,8vw,6rem)] font-semibold text-[#D92D20]/25 [transform:rotate(-12deg)]">Revoked</p>
        )}
      </div>
    </article>
  );
}
