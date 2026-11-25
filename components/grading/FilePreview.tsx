"use client";

import { useEffect, useState } from "react";
import { Download } from "@/components/ui/icons-extra";
import type { SubmittedFile } from "@/lib/api/learner-submissions";
import { extensionOf, formatBytes } from "@/lib/upload";

const TEXT = ["py", "txt", "csv", "md", "json", "ino", "c", "cpp", "h", "js", "ts", "r", "java", "html", "css", "yaml", "yml", "sql"];
const IMAGE = ["jpg", "jpeg", "png", "gif", "webp"];
const VIDEO = ["mp4", "mov", "webm", "m4v"];
const OFFICE = ["doc", "docx", "ppt", "pptx", "xls", "xlsx"];
const TEXT_LIMIT = 200_000;

function TextFile({ url }: { url: string }) {
  const [text, setText] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    fetch(url)
      .then((response) => (response.ok ? response.text() : Promise.reject()))
      .then((body) => !cancelled && setText(body.length > TEXT_LIMIT ? `${body.slice(0, TEXT_LIMIT)}\n\n(File cut short. Download it to see the rest.)` : body))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [url]);
  if (failed) return <p className="p-4 text-sm text-muted-foreground">This file can&apos;t be shown here. Download it to read it.</p>;
  if (text === null) return <p className="p-4 text-sm text-muted-foreground">Loading</p>;
  return <pre className="max-h-[75vh] overflow-auto whitespace-pre p-4 font-mono text-xs leading-relaxed text-foreground">{text}</pre>;
}

/** Shows a handed-in file inside the page where the browser can */
export function FilePreview({ file }: { file: SubmittedFile }) {
  const format = (file.format ?? extensionOf(file.name) ?? "").toLowerCase();

  let body: React.ReactNode;
  if (format === "pdf") body = <iframe src={file.url} title={file.name} className="h-[75vh] w-full bg-surface" />;
  else if (IMAGE.includes(format)) body = <img src={file.url} alt={file.name} className="max-h-[75vh] w-full object-contain" />;
  else if (VIDEO.includes(format)) body = <video src={file.url} controls className="max-h-[75vh] w-full bg-black" />;
  else if (OFFICE.includes(format))
    body = <iframe src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(file.url)}`} title={file.name} className="h-[75vh] w-full bg-surface" />;
  else if (format === "ipynb")
    body = <iframe src={`https://nbviewer.org/url/${file.url.replace(/^https?:\/\//, "")}`} title={file.name} className="h-[75vh] w-full bg-surface" />;
  else if (TEXT.includes(format)) body = <TextFile url={file.url} />;
  else body = <p className="p-4 text-sm text-muted-foreground">This kind of file can&apos;t be shown here. Download it to open it.</p>;

  return (
    <div className="overflow-hidden rounded-md border border-border">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-3 py-2">
        <span className="min-w-0 truncate text-sm text-foreground">
          {file.name}
          {file.sizeBytes ? <span className="text-muted-foreground"> ({formatBytes(file.sizeBytes)})</span> : null}
        </span>
        <a href={file.url} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary hover:underline">
          <Download className="size-4" />
          Download
        </a>
      </div>
      <div className="bg-background">{body}</div>
    </div>
  );
}
