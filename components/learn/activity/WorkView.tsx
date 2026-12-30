"use client";

import { Download, ExternalLink } from "@/components/ui/icons-extra";
import { Markdown } from "@/components/learn/Markdown";
import type { SubmittedFile, SubmittedLink } from "@/lib/api/learner-submissions";
import { formatBytes } from "@/lib/upload";

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function WorkView({ files, links, text }: { files: SubmittedFile[]; links: SubmittedLink[]; text: string }) {
  if (!files.length && !links.length && !text.trim()) return <p className="text-sm text-muted-foreground">Nothing was handed in.</p>;
  return (
    <div className="space-y-4">
      {files.length > 0 && (
        <ul className="divide-y divide-border rounded-lg border border-border">
          {files.map((file) => (
            <li key={file.url}>
              <a href={file.url} target="_blank" rel="noreferrer" className="group flex items-center justify-between gap-3 px-3 py-2.5">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-foreground group-hover:text-foreground">{file.name}</span>
                  <span className="block text-sm text-muted-foreground">
                    {[file.format?.toUpperCase(), file.sizeBytes ? formatBytes(file.sizeBytes) : null].filter(Boolean).join(", ")}
                  </span>
                </span>
                <Download className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
              </a>
            </li>
          ))}
        </ul>
      )}
      {links.length > 0 && (
        <ul className="space-y-1.5">
          {links.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                <ExternalLink className="size-4" />
                {link.label || hostOf(link.url)}
              </a>
            </li>
          ))}
        </ul>
      )}
      {text.trim() && (
        <div className="rounded-lg border border-border p-4">
          <Markdown source={text} />
        </div>
      )}
    </div>
  );
}
