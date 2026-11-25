import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown } from "./icons";

type ControlSize = "sm" | "md" | "lg";

const controlBase =
  "w-full rounded-md border border-border bg-surface text-foreground placeholder:text-faint-foreground transition-colors hover:border-border-strong focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-danger";

const heights: Record<ControlSize, string> = {
  sm: "h-8 text-sm",
  md: "h-10 text-sm",
  lg: "h-12 text-base",
};

export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label className={cn("text-sm font-medium text-foreground", className)} {...props} />;
}

interface FieldProps {
  label?: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  error?: ReactNode;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}

/** Label + control + hint or error, with consistent spacing. */
export function Field({ label, htmlFor, hint, error, optional, className, children }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <Label htmlFor={htmlFor}>
          {label}
          {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
        </Label>
      )}
      {children}
      {error ? (
        <p className="text-sm text-danger">{error}</p>
      ) : hint ? (
        <p className="text-sm text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

type InputProps = Omit<ComponentProps<"input">, "size"> & { icon?: ReactNode; size?: ControlSize };

const inputPadding: Record<ControlSize, { plain: string; withIcon: string; icon: string }> = {
  sm: { plain: "px-2.5", withIcon: "pl-8 pr-2.5", icon: "left-2.5" },
  md: { plain: "px-3", withIcon: "pl-9 pr-3", icon: "left-3" },
  lg: { plain: "px-3.5", withIcon: "pl-11 pr-3.5", icon: "left-3.5" },
};

export function Input({ icon, size = "md", className, ...props }: InputProps) {
  const padding = inputPadding[size];
  const input = <input className={cn(controlBase, heights[size], icon ? padding.withIcon : padding.plain, className)} {...props} />;
  if (!icon) return input;
  return (
    <div className="relative">
      <span className={cn("pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground", padding.icon)}>{icon}</span>
      {input}
    </div>
  );
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(controlBase, "min-h-24 resize-y px-3 py-2.5 text-sm leading-relaxed", className)} {...props} />;
}

type SelectProps = Omit<ComponentProps<"select">, "size"> & { size?: ControlSize; wrapperClassName?: string };

const selectPadding: Record<ControlSize, string> = { sm: "pl-2.5 pr-8", md: "pl-3 pr-9", lg: "pl-3.5 pr-10" };

export function Select({ size = "md", className, wrapperClassName, children, ...props }: SelectProps) {
  return (
    <div className={cn("relative", wrapperClassName)}>
      <select className={cn(controlBase, heights[size], selectPadding[size], "cursor-pointer appearance-none", className)} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}

type CheckboxFieldProps = Omit<ComponentProps<"input">, "type"> & { label: ReactNode; description?: ReactNode };

/** A checkbox with a label and optional description, inside a bordered box. */
export function CheckboxField({ label, description, className, ...props }: CheckboxFieldProps) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-md border border-border bg-surface p-3 transition-colors hover:border-border-strong has-checked:border-primary has-checked:bg-primary-soft",
        className
      )}
    >
      <input type="checkbox" className="mt-1 size-4 shrink-0 cursor-pointer" {...props} />
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-medium text-foreground">{label}</span>
        {description && <span className="text-sm text-muted-foreground">{description}</span>}
      </span>
    </label>
  );
}

type SwitchProps = Omit<ComponentProps<"button">, "onChange" | "children"> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

export function Switch({ checked, onCheckedChange, className, disabled, ...props }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-primary" : "bg-border-strong",
        className
      )}
      {...props}
    >
      <span className={cn("inline-block size-4 rounded-full bg-white shadow-raised transition-transform", checked ? "translate-x-5" : "translate-x-1")} />
    </button>
  );
}
