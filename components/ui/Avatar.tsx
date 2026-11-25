import { cn, getInitials } from "@/lib/utils";

const sizes = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-14 text-lg",
} as const;

interface AvatarProps {
  name?: string | null;
  email?: string | null;
  size?: keyof typeof sizes;
  className?: string;
}

export function Avatar({ name, email, size = "md", className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-grid shrink-0 select-none place-items-center rounded-full bg-primary-soft font-semibold text-primary", sizes[size], className)}
    >
      {getInitials(name, email)}
    </span>
  );
}
