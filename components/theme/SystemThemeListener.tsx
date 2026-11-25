"use client";

import { useEffect } from "react";
import { THEME_STORAGE_KEY } from "./theme-script";
import { applyTheme } from "./use-theme";

/** Follows the device setting until the user picks a theme themselves. */
export function SystemThemeListener() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (event: MediaQueryListEvent) => {
      try {
        if (localStorage.getItem(THEME_STORAGE_KEY)) return;
      } catch {
        // ignore
      }
      applyTheme(event.matches ? "dark" : "light");
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return null;
}
