"use client";

import { iconButtonClasses } from "@/components/ui/Button";
import { Moon, Sun } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { useTheme } from "./use-theme";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button type="button" onClick={toggleTheme} aria-label={label} title={label} className={cn(iconButtonClasses(), className)}>
      <Moon className="size-[18px] dark:hidden" />
      <Sun className="hidden size-[18px] dark:block" />
    </button>
  );
}
