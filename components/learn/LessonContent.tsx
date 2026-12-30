"use client";

import { useState } from "react";
import { Button, useErrorDialog } from "@/components/ui";
import { Download, ExternalLink } from "@/components/ui/icons-extra";
import { Markdown } from "@/components/learn/Markdown";
import { ATTACHMENT_KIND_LABELS, getLessonSolution, type Lesson } from "@/lib/api/lessons";
import { formatBytes } from "@/lib/upload";

function isPdf(url?: string, name?: string): boolean {
  return /\.pdf($|\?)/i.test(name ?? "") || /\.pdf($|\?)/i.test(url ?? "");
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function FileFrame({ url, title, name }: { url: string; title: string; name?: string }) {
  const pdf = isPdf(url, name);
  const office = /\.(pptx?|docx?|xlsx?)($|\?)/i.test(name ?? url);
  const src = pdf ? url : office ? `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}` : null;
  return (
    <div className="space-y-3">
      {src && <iframe src={src} title={title} className="h-[75vh] w-full rounded-md border border-border bg-surface" />}
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        <Download className="size-4" />
        Download {name || "the file"}
      </a>
    </div>
  );
}

export function LessonContent({ lesson }: { lesson: Lesson }) {
  const showError = useErrorDialog();
  const [solution, setSolution] = useState<{ solutionContent: string; solutionUrl: string } | null>(null);
  const [revealing, setRevealing] = useState(false);

  async function reveal() {
    setRevealing(true);
    try {
      setSolution(await getLessonSolution(lesson._id));
    } catch (error) {
      showError({ title: "The solution couldn't be shown", error });
    } finally {
      setRevealing(false);
    }
  }

  const text = lesson.textContent?.trim() ?? "";

  return (
    <div className="space-y-8">
      {lesson.contentType === "video" &&
        (lesson.videoUrl ? (
          <video src={lesson.videoUrl} controls preload="metadata" className="aspect-video w-full rounded-lg bg-black" />
        ) : lesson.embedUrl ? (
          <iframe
            src={lesson.embedUrl}
            title={lesson.title}
            className="aspect-video w-full rounded-lg border border-border"
            allow="accelerometer; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
          />
        ) : null)}

      {["pdf", "slides", "file"].includes(lesson.contentType) && lesson.fileUrl && (
        <FileFrame url={lesson.fileUrl} title={lesson.title} name={lesson.fileName} />
      )}

      {lesson.contentType === "link" && lesson.externalUrl && (
        <a
          href={lesson.externalUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-muted"
        >
          <span className="min-w-0">
            <span className="block font-medium text-foreground">Open the resource</span>
            <span className="block truncate text-sm text-muted-foreground">{hostOf(lesson.externalUrl)}</span>
          </span>
          <ExternalLink className="size-5 shrink-0 text-muted-foreground" />
        </a>
      )}

      {text && <Markdown source={text} />}

      {lesson.contentType === "lab" && lesson.fileUrl && (
        <div className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">Practical guide</h2>
          <FileFrame url={lesson.fileUrl} title={`${lesson.title} practical guide`} name={lesson.fileName} />
        </div>
      )}

      {lesson.contentType === "coding" && (
        <div className="space-y-4 border-t border-border pt-6">
          {lesson.starterUrl && (
            <a
              href={lesson.starterUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 font-medium text-primary hover:underline"
            >
              <ExternalLink className="size-4" />
              Open the starter notebook ({hostOf(lesson.starterUrl)})
            </a>
          )}
          {lesson.hasSolution &&
            (solution ? (
              <div className="space-y-3">
                <h2 className="text-base font-semibold text-foreground">Solution</h2>
                {solution.solutionContent && <Markdown source={solution.solutionContent} />}
                {solution.solutionUrl && (
                  <a href={solution.solutionUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                    <ExternalLink className="size-4" />
                    Open the solution ({hostOf(solution.solutionUrl)})
                  </a>
                )}
              </div>
            ) : (
              <div>
                <Button variant="secondary" loading={revealing} onClick={reveal}>
                  Show the solution
                </Button>
                <p className="mt-2 text-xs text-muted-foreground">Try the exercise first. You learn more from getting stuck than from reading the answer.</p>
              </div>
            ))}
        </div>
      )}

      {lesson.contentType === "project" && (
        <p className="border-t border-border pt-6 text-sm text-muted-foreground">Submitting your project opens here once project submissions are switched on.</p>
      )}

      {(lesson.attachments?.length ?? 0) > 0 && (
        <section aria-label="Files for this lesson" className="border-t border-border pt-6">
          <h2 className="text-base font-semibold text-foreground">Files for this lesson</h2>
          <ul className="mt-3 divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {lesson.attachments!.map((attachment) => (
              <li key={attachment._id}>
                <a href={attachment.url} target="_blank" rel="noreferrer" className="group flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-foreground group-hover:text-foreground">{attachment.title}</span>
                    <span className="block text-xs text-muted-foreground">
                      {[ATTACHMENT_KIND_LABELS[attachment.kind] ?? "File", attachment.format?.toUpperCase(), attachment.sizeBytes ? formatBytes(attachment.sizeBytes) : null]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </span>
                  <Download className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
