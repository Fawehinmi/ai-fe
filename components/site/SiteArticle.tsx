import { SiteSection } from "./SiteChrome";
import { SiteMarkdown } from "./SiteMarkdown";

/** The website's longer texts: each "## heading" becomes a heading on the left with its text beside it. */
export function SiteArticle({ source }: { source: string }) {
  const parts = source
    .replace(/\r\n/g, "\n")
    .split(/^(?=## )/m)
    .map((part) => part.trim())
    .filter(Boolean);
  return (
    <div className="divide-y divide-border">
      {parts.map((part, index) => {
        const [, title, body] = part.match(/^## (.*)\n?([\s\S]*)$/) ?? [null, "", part];
        return (
          <div key={index} className="py-10 first:pt-0 last:pb-0">
            <SiteSection id={`part-${index}`} title={title}>
              <SiteMarkdown source={body} />
            </SiteSection>
          </div>
        );
      })}
    </div>
  );
}
