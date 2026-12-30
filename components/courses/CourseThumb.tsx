import { cn } from "@/lib/utils";

/** Course thumbnail, or a page of quiet ruled paper when there is none. Size it with className. */
export function CourseThumb({ src, alt = "", className }: { src?: string | null; alt?: string; className?: string }) {
  return (
    <div className={cn("relative shrink-0 overflow-hidden bg-muted", className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" className="absolute inset-0 size-full object-cover" />
      ) : (
        <div aria-hidden="true" className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,transparent_0_19px,var(--border)_19px_20px)]">
          <span className="absolute inset-y-0 left-8 w-px bg-margin-line/50" />
        </div>
      )}
    </div>
  );
}
