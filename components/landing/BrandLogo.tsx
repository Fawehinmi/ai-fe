import Link from "next/link";

interface BrandLogoProps {
  className?: string;
  /** Use "light" for dark backgrounds (white text) */
  variant?: "default" | "light";
}

export default function BrandLogo({ className = "", variant = "default" }: BrandLogoProps) {
  const textColor = variant === "light" ? "text-white" : "text-slate-900";
  const accentColor = variant === "light" ? "text-brand-300" : "text-brand-600";

  return (
    <Link href="/" className={`flex items-center gap-2.5 group ${className}`}>
      <LogoMark />
      <span className={`text-xl font-bold tracking-tight ${textColor}`}>
        AI<span className={accentColor}>-BBL</span>
      </span>
    </Link>
  );
}

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <div
      className="flex-shrink-0 rounded-xl bg-brand-600 flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      {/* Stylised "B" — two rounded bars, shorter top / wider bottom */}
      <svg
        width={Math.round(size * 0.5)}
        height={Math.round(size * 0.5)}
        viewBox="0 0 18 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Top bar */}
        <rect x="2" y="2" width="10" height="6" rx="2" fill="white" />
        {/* Bottom bar — slightly wider to echo the B stem */}
        <rect x="2" y="10" width="14" height="6" rx="2" fill="white" opacity="0.75" />
      </svg>
    </div>
  );
}
