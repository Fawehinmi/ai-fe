"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { IconButton } from "./Button";
import { X } from "./icons";

type DialogSize = "sm" | "md" | "lg" | "xl";
type Placement = "center" | "right" | "left";

const sizeClasses: Record<DialogSize, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: DialogSize;
  /** "right" and "left" open as a full-height drawer */
  placement?: Placement;
  /** Set false while saving so Esc and clicking outside don't close it */
  dismissible?: boolean;
  /** Set false to let the content control its own padding */
  padded?: boolean;
  bodyClassName?: string;
}

/**
 * The single modal used across the app. Built on the native <dialog>
 * element: focus is trapped, Esc closes it, focus returns afterwards.
 * Add data-autofocus to the element that should receive focus first.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  placement = "center",
  dismissible = true,
  padded = true,
  bodyClassName,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      element.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  let placementClass: string;
  if (placement === "right") {
    placementClass = cn("my-0 ml-auto mr-0 h-dvh max-h-none w-full border-l border-border open:animate-sheet-right", sizeClasses[size]);
  } else if (placement === "left") {
    placementClass = "my-0 ml-0 mr-auto h-dvh max-h-none w-[min(18rem,85vw)] max-w-none border-r border-border open:animate-sheet-left";
  } else {
    placementClass = cn(
      "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] rounded-xl border border-border shadow-overlay open:animate-dialog-in",
      sizeClasses[size]
    );
  }

  const showHeader = Boolean(title) || dismissible;

  return (
    <dialog
      ref={ref}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        if (dismissible) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && dismissible) onClose();
      }}
      className={cn("bg-surface p-0 text-foreground open:flex open:flex-col", placementClass)}
    >
      {open && (
        <>
          {showHeader && (
            <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6">
              <div className="min-w-0">
                {title && (
                  <h2 id={titleId} className="text-lg font-semibold text-foreground">
                    {title}
                  </h2>
                )}
                {description && (
                  <div id={descriptionId} className="mt-1 text-sm text-muted-foreground">
                    {description}
                  </div>
                )}
              </div>
              {dismissible && <IconButton label="Close" icon={<X className="size-[18px]" />} size="sm" onClick={onClose} className="-mr-2 -mt-1" />}
            </div>
          )}
          {children ? (
            <div className={cn("min-h-0 flex-1 overflow-y-auto", padded && "px-5 py-5 sm:px-6", bodyClassName)}>{children}</div>
          ) : (
            <div className="pb-2" />
          )}
          {footer && <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border px-5 py-4 sm:px-6">{footer}</div>}
        </>
      )}
    </dialog>
  );
}
