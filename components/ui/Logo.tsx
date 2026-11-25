import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

/** The B mark. Used everywhere the brand appears. */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  const glyph = Math.round(size * 0.5);
  return (
    <span
      aria-hidden="true"
      className={cn("inline-grid shrink-0 place-items-center rounded-md bg-primary text-primary-foreground", className)}
      style={{ width: size, height: size }}
    >
      <svg width={glyph} height={glyph} viewBox="0 0 18 18" fill="currentColor">
        <rect x="2" y="2" width="10" height="6" rx="2" />
        <rect x="2" y="10" width="14" height="6" rx="2" opacity="0.75" />
      </svg>
    </span>
  );
}

export function Logo({ href = "/", size = 32, className }: { href?: string; size?: number; className?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5 rounded-md", className)}>
      <LogoMark size={size} />
      <span className="text-lg font-semibold tracking-tight text-foreground">{siteConfig.name}</span>
    </Link>
  );
}
