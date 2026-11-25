"use client";

import type { CSSProperties } from "react";
import { Toaster } from "sonner";
import { useTheme } from "@/components/theme/use-theme";

/** Success messages only. Failures use the error modal from useErrorDialog. */
export function AppToaster() {
  const { theme } = useTheme();
  return (
    <Toaster
      theme={theme}
      position="bottom-right"
      style={
        {
          "--normal-bg": "var(--surface)",
          "--normal-text": "var(--foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "0.5rem",
          fontFamily: "var(--font-sans-family), ui-sans-serif, system-ui, sans-serif",
        } as CSSProperties
      }
    />
  );
}
