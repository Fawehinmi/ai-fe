import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\)|\[[^\]]+\])/g;

function safeHref(href: string): string | null {
  return /^(https?:|mailto:|tel:|\/)/i.test(href) ? href : null;
}

function inline(text: string, key: string): ReactNode[] {
  return text.split(INLINE).map((part, index) => {
    const id = `${key}-${index}`;
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={id}>{part.slice(2, -2)}</strong>;
    if (/^`[^`]+`$/.test(part)) return <code key={id} className="rounded bg-muted px-1 py-0.5 text-[0.9em]">{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const href = safeHref(link[2]);
      return href ? (
        <a key={id} href={href} className="font-medium text-primary underline underline-offset-4">
          {link[1]}
        </a>
      ) : (
        link[1]
      );
    }
    // Text in square brackets is unfinished: make it impossible to miss
    if (/^\[[^\]]+\]$/.test(part)) return <mark key={id} className="rounded bg-warning-soft px-1 text-warning">{part}</mark>;
    return part;
  });
}

/** A small, safe Markdown renderer for the website's own text: headings, paragraphs, lists, bold, code and links */
export function SiteMarkdown({ source, className }: { source: string; className?: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];

  const flush = () => {
    if (paragraph.length) {
      blocks.push(
        <p key={`p${blocks.length}`} className="my-4">
          {inline(paragraph.join(" "), `p${blocks.length}`)}
        </p>
      );
      paragraph = [];
    }
    if (list.length) {
      blocks.push(
        <ul key={`l${blocks.length}`} className="my-4 list-disc space-y-2 pl-5 marker:text-faint-foreground">
          {list.map((item, index) => (
            <li key={index}>{inline(item, `l${blocks.length}-${index}`)}</li>
          ))}
        </ul>
      );
      list = [];
    }
  };

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    if (line.trim().startsWith("```")) {
      flush();
      const code: string[] = [];
      index++;
      while (index < lines.length && !lines[index].trim().startsWith("```")) code.push(lines[index++]);
      blocks.push(
        <pre key={`c${blocks.length}`} className="my-4 overflow-x-auto rounded-md bg-muted p-4 text-sm">
          <code>{code.join("\n")}</code>
        </pre>
      );
    } else if (line.startsWith("### ")) {
      flush();
      blocks.push(
        <h3 key={`h${blocks.length}`} className="mb-2 mt-8 text-lg font-semibold text-foreground">
          {inline(line.slice(4), `h${blocks.length}`)}
        </h3>
      );
    } else if (line.startsWith("## ")) {
      flush();
      blocks.push(
        <h2 key={`h${blocks.length}`} className="mb-3 mt-10 text-xl font-semibold text-foreground">
          {inline(line.slice(3), `h${blocks.length}`)}
        </h2>
      );
    } else if (/^\s*[-*]\s+/.test(line)) {
      if (paragraph.length) flush();
      list.push(line.replace(/^\s*[-*]\s+/, ""));
    } else if (!line.trim()) {
      flush();
    } else {
      if (list.length) flush();
      paragraph.push(line.trim());
    }
  }
  flush();

  return <div className={cn("max-w-[65ch] leading-7 text-foreground [&>*:first-child]:mt-0 [&>*:last-child]:mb-0", className)}>{blocks}</div>;
}
