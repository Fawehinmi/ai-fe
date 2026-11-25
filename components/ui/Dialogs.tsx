"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { errorMessage } from "@/lib/utils";
import { Button } from "./Button";
import { Dialog } from "./Dialog";
import { AlertTriangle } from "./icons";

export interface ConfirmOptions {
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
}

export interface ErrorDialogOptions {
  /** What failed, e.g. "Couldn't delete the course" */
  title?: string;
  /** What to do about it. Falls back to the error's own message. */
  message?: ReactNode;
  error?: unknown;
  actionLabel?: string;
  onAction?: () => void;
}

interface DialogsContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  showError: (options: ErrorDialogOptions) => void;
}

const DialogsContext = createContext<DialogsContextValue | null>(null);

/**
 * Standard confirmation and error modals.
 *   const confirm = useConfirm();
 *   if (await confirm({ title: "Delete course?", tone: "danger", confirmLabel: "Delete" })) { ... }
 *
 *   const showError = useErrorDialog();
 *   showError({ title: "Couldn't save the lesson", error });
 */
export function DialogsProvider({ children }: { children: ReactNode }) {
  const [confirmOptions, setConfirmOptions] = useState<ConfirmOptions | null>(null);
  const [errorOptions, setErrorOptions] = useState<ErrorDialogOptions | null>(null);
  const resolveRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback((options: ConfirmOptions) => {
    resolveRef.current?.(false);
    setConfirmOptions(options);
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
    });
  }, []);

  const settle = useCallback((value: boolean) => {
    resolveRef.current?.(value);
    resolveRef.current = null;
    setConfirmOptions(null);
  }, []);

  const showError = useCallback((options: ErrorDialogOptions) => setErrorOptions(options), []);
  const closeError = useCallback(() => setErrorOptions(null), []);

  const value = useMemo(() => ({ confirm, showError }), [confirm, showError]);
  const isDanger = confirmOptions?.tone === "danger";
  const errorAction = errorOptions?.onAction;

  return (
    <DialogsContext.Provider value={value}>
      {children}

      <Dialog
        open={confirmOptions !== null}
        onClose={() => settle(false)}
        size="sm"
        title={confirmOptions?.title}
        footer={
          <>
            <Button variant="secondary" onClick={() => settle(false)} data-autofocus={isDanger ? "" : undefined}>
              {confirmOptions?.cancelLabel ?? "Cancel"}
            </Button>
            <Button variant={isDanger ? "danger" : "primary"} onClick={() => settle(true)} data-autofocus={isDanger ? undefined : ""}>
              {confirmOptions?.confirmLabel ?? "Confirm"}
            </Button>
          </>
        }
      >
        {confirmOptions?.description ? <div className="text-sm text-muted-foreground">{confirmOptions.description}</div> : null}
      </Dialog>

      <Dialog
        open={errorOptions !== null}
        onClose={closeError}
        size="sm"
        title={errorOptions?.title ?? "That didn't work"}
        footer={
          errorAction ? (
            <>
              <Button variant="secondary" onClick={closeError}>
                Close
              </Button>
              <Button
                data-autofocus=""
                onClick={() => {
                  closeError();
                  errorAction();
                }}
              >
                {errorOptions?.actionLabel ?? "Try again"}
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={closeError} data-autofocus="">
              Close
            </Button>
          )
        }
      >
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-danger-soft text-danger">
            <AlertTriangle className="size-[18px]" />
          </span>
          <div className="pt-1.5 text-sm text-muted-foreground">{errorOptions?.message ?? errorMessage(errorOptions?.error)}</div>
        </div>
      </Dialog>
    </DialogsContext.Provider>
  );
}

function useDialogs() {
  const context = useContext(DialogsContext);
  if (!context) throw new Error("useConfirm and useErrorDialog must be used inside DialogsProvider.");
  return context;
}

export function useConfirm() {
  return useDialogs().confirm;
}

export function useErrorDialog() {
  return useDialogs().showError;
}
