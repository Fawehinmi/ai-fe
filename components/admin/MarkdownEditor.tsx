"use client";

import dynamic from "next/dynamic";
import { useTheme } from "@/components/theme/use-theme";
import { Skeleton } from "@/components/ui/Spinner";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), {
  ssr: false,
  loading: () => <Skeleton className="h-[420px] w-full" />,
});

/** Markdown editor that follows the light or dark theme. */
export function MarkdownEditor({ value, onChange, height = 420 }: { value: string; onChange: (value: string) => void; height?: number }) {
  const { theme } = useTheme();
  return (
    <div className="md-editor" data-color-mode={theme}>
      <MDEditor value={value} onChange={(next) => onChange(next ?? "")} height={height} preview="live" />
    </div>
  );
}
