import type { CSSProperties, ReactNode } from "react";
import qrcode from "qrcode-generator";
import type { VerifiedCertificate } from "@/lib/site-data";
import styles from "./CertificateDocument.module.css";

const DATE = new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });
const VERBS: Record<string, string> = {
  course_completion: "has completed the course",
  level: "has completed",
  semester: "has completed",
  professional_diploma: "has been awarded the professional diploma in",
  full_programme: "has completed the programme",
  project_excellence: "is recognised for an outstanding project in",
  micro_credential: "has earned the micro-credential",
};

/**
 * Text placed by its baseline. All sizes are in millimetres on an A4 sheet.
 * `middle` is how far a font's baseline sits below the middle of its line, per unit of size.
 */
function Written({
  on,
  left,
  width,
  size,
  leading = 8,
  middle = 0.375,
  className,
  children,
}: {
  on: number;
  left: number;
  width: number;
  size: number;
  leading?: number;
  middle?: number;
  className?: string;
  children: ReactNode;
}) {
  const place = {
    "--top": on - leading / 2 - middle * size,
    "--left": left,
    "--width": width,
    "--size": size,
    "--leading": leading,
  } as CSSProperties;
  return (
    <p className={`${styles.written} ${className ?? ""}`} style={place}>
      {children}
    </p>
  );
}

function QrCode({ value }: { value: string }) {
  const code = qrcode(0, "M");
  code.addData(value);
  code.make();
  const count = code.getModuleCount();
  let path = "";
  for (let row = 0; row < count; row++) {
    for (let column = 0; column < count; column++) {
      if (code.isDark(row, column)) path += `M${column} ${row}h1v1h-1z`;
    }
  }
  return (
    <svg className={styles.qr} viewBox={`-2 -2 ${count + 4} ${count + 4}`} role="img" aria-label="QR code that opens this certificate's page" shapeRendering="crispEdges">
      <rect x="-2" y="-2" width={count + 4} height={count + 4} fill="#fff" />
      <path d={path} fill="#171718" />
    </svg>
  );
}

/** Roughly how wide a name is in the reading font, for a size of 1. Set a little high so the name always fits on one line. */
function nameWidth(name: string) {
  let width = 0;
  for (const letter of name.normalize("NFD").replace(/\p{M}/gu, "")) {
    if (/[mwMW]/.test(letter)) width += 0.98;
    else if (/[ijltfrI .,'’-]/.test(letter)) width += 0.4;
    else if (/\p{Lu}/u.test(letter)) width += 0.76;
    else width += 0.6;
  }
  return Math.max(width, 1);
}

/** A4 landscape sheet. It scales as one piece, so the screen, the phone and the printed page all match. */
export function CertificateDocument({ certificate, verifyUrl }: { certificate: VerifiedCertificate; verifyUrl: string }) {
  const nameSize = Math.min(24, 249 / nameWidth(certificate.recipientName));
  const titleSize = certificate.title.length <= 30 ? 12 : 8;
  const facts = [
    { label: "Issued", value: DATE.format(new Date(certificate.issuedAt)), width: 50 },
    ...(certificate.grade !== null ? [{ label: "Final grade", value: `${certificate.grade}%`, width: 32 }] : []),
    { label: "Certificate number", value: certificate.number, width: 66 },
    { label: "Verification code", value: certificate.code, width: 46 },
  ];
  let factLeft = 24;

  return (
    <article className={`certificate ${styles.sheet}`}>
      <div className={styles.page}>
        <svg className={styles.paper} viewBox="0 0 297 210" aria-hidden="true">
          <rect x="9" y="9" width="279" height="191.5" fill="none" stroke="#1d46c2" strokeWidth="0.6" />
          <g transform="translate(24 24)">
            <rect width="12" height="12" rx="2.6" fill="#17307f" />
            <g transform="translate(3 3) scale(0.3333)" fill="#fff">
              <rect x="2" y="2" width="10" height="6" rx="2" />
              <rect x="2" y="10" width="14" height="6" rx="2" opacity="0.75" />
            </g>
          </g>
        </svg>

        <Written on={32.4} left={40} width={90} size={6.4} className={styles.strong}>{certificate.institute.name}</Written>
        <Written on={32.4} left={133} width={140} size={6.4} className={styles.right}>{certificate.typeLabel}</Written>

        <Written on={70} left={24} width={249} size={5} className={styles.quiet}>This certifies that</Written>
        <Written on={98} left={24} width={249} size={nameSize} leading={32} middle={0.435} className={styles.name}>{certificate.recipientName}</Written>
        <Written on={114} left={24} width={249} size={5} className={styles.quiet}>{VERBS[certificate.type] ?? "has completed"}</Written>

        <div className={styles.award}>
          <p className={styles.strong} style={{ "--size": titleSize, "--leading": titleSize * 1.3 } as CSSProperties}>{certificate.title}</p>
          {certificate.description && <p className={styles.description} style={{ "--size": 4.6, "--leading": 7 } as CSSProperties}>{certificate.description}</p>}
        </div>

        {facts.map((fact) => {
          const left = factLeft;
          factLeft += fact.width;
          return (
            <div key={fact.label}>
              <Written on={171} left={left} width={fact.width} size={3.6} className={styles.quiet}>{fact.label}</Written>
              <Written on={178} left={left} width={fact.width} size={4.6} className={styles.figure}>{fact.value}</Written>
            </div>
          );
        })}

        <QrCode value={`https://${verifyUrl}/${certificate.code}`} />
        <Written on={186} left={24} width={200} size={3.6} className={styles.quiet}>Scan the code or go to {verifyUrl} to check this certificate</Written>

        {certificate.status === "revoked" && <p className={styles.revoked}>Revoked</p>}
      </div>
    </article>
  );
}
