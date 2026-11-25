import { BookOpen } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

/** Course thumbnail, or a neutral placeholder when there is none. Size it with className. */
export function CourseThumb({ src, alt = "", className }: { src?: string | null; alt?: string; className?: string }) {
  return (
    <div className={cn("relative shrink-0 overflow-hidden bg-muted", className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" className="absolute inset-0 size-full object-cover" />
      ) : (
        <div className="absolute inset-0 grid place-items-center text-faint-foreground">
          <BookOpen className="size-2/5 max-h-10 max-w-10" />
        </div>
      )}
    </div>
  );
}
