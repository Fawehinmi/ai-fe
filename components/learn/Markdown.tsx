"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const MarkdownPreview = dynamic(() => import("@uiw/react-md-editor").then((mod) => mod.default.Markdown), {
  ssr: false,
  loading: () => <p className="text-sm text-muted-foreground">Loading</p>,
});

/** Follows the app's light or dark theme */
function useColorMode(): "light" | "dark" {
  const [mode, setMode] = useState<"light" | "dark">("light");
  useEffect(() => {
    const root = document.documentElement;
    const read = () =>
      setMode(root.classList.contains("dark") || root.dataset.theme === "dark" || root.style.colorScheme === "dark" ? "dark" : "light");
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    return () => observer.disconnect();
  }, []);
  return mode;
}

/** Lesson text in the reading typeface */
export function Markdown({ source, className }: { source: string; className?: string }) {
  const mode = useColorMode();
  return (
    <div data-color-mode={mode} className={cn("lesson-content", className)}>
      <MarkdownPreview source={source} style={{ background: "transparent", color: "inherit" }} />
    </div>
  );
}
