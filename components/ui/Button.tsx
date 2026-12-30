import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Spinner } from "./Spinner";

export type ButtonVariant = "primary" | "secondary" | "outline" | "soft" | "ghost" | "danger" | "danger-ghost" | "panel" | "panel-outline";
export type ButtonSize = "sm" | "md" | "lg" | "xl";

const base =
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors disabled:pointer-events-none disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-hover",
  secondary: "border border-border bg-surface text-foreground hover:border-border-strong hover:bg-muted",
  /** The second choice beside a primary button */
  outline: "border border-primary bg-surface text-primary hover:bg-primary-soft",
  soft: "bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground",
  ghost: "text-muted-foreground hover:bg-muted hover:text-foreground",
  danger: "bg-danger text-danger-foreground hover:bg-danger-hover",
  "danger-ghost": "text-danger hover:bg-danger-soft",
  panel: "bg-white text-[#17307f] hover:bg-panel-muted focus-visible:outline-white",
  "panel-outline": "border border-panel-muted/50 text-white hover:bg-white/10 focus-visible:outline-white",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-sm",
  xl: "h-12 px-6 text-base",
};

const iconSizes = { sm: "size-8", md: "size-10" } as const;

interface StyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function buttonClasses({ variant = "primary", size = "md", fullWidth = false }: StyleOptions = {}) {
  return cn(base, variants[variant], sizes[size], fullWidth && "w-full");
}

export function iconButtonClasses({ variant = "ghost", size = "md" }: { variant?: ButtonVariant; size?: "sm" | "md" } = {}) {
  return cn(base, variants[variant], iconSizes[size]);
}

type ButtonProps = ComponentProps<"button"> & StyleOptions & { loading?: boolean; icon?: ReactNode };

export function Button({ variant, size, fullWidth, loading = false, icon, children, className, disabled, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonClasses({ variant, size, fullWidth }), className)}
      {...props}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & StyleOptions & { icon?: ReactNode };

export function ButtonLink({ variant, size, fullWidth, icon, children, className, ...props }: ButtonLinkProps) {
  return (
    <Link className={cn(buttonClasses({ variant, size, fullWidth }), className)} {...props}>
      {icon}
      {children}
    </Link>
  );
}

type IconButtonProps = Omit<ComponentProps<"button">, "children"> & {
  label: string;
  icon: ReactNode;
  variant?: ButtonVariant;
  size?: "sm" | "md";
  loading?: boolean;
};

export function IconButton({ label, icon, variant, size, loading = false, className, disabled, type = "button", ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      disabled={disabled || loading}
      className={cn(iconButtonClasses({ variant, size }), className)}
      {...props}
    >
      {loading ? <Spinner /> : icon}
    </button>
  );
}
