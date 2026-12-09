import { ExternalLinkIcon } from "lucide-react";
import { Fragment } from "react";

import { Card, CardContent } from "@/components/ui/card";

import type { ConvertedDocument } from "../converted-document";
import { displayTitle, documentDomain } from "../export-markdown";

function formatPublished(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ko-KR", { dateStyle: "long" }).format(date);
}

/** Joins only the values defuddle actually returned, with a dot between them. */
function MetaRow({ items, lead }: { items: string[]; lead?: React.ReactNode }) {
  if (items.length === 0 && !lead) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
      {lead}
      {items.map((item, i) => (
        <Fragment key={item}>
          {i > 0 && <span aria-hidden="true">·</span>}
          <span>{item}</span>
        </Fragment>
      ))}
    </div>
  );
}

export function DocumentHeader({ doc }: { doc: ConvertedDocument }) {
  const domain = documentDomain(doc);
  const siteLabel = doc.site || domain;
  const top = [doc.site, doc.published && formatPublished(doc.published)].filter(Boolean);
  const bottom = [
    doc.author,
    doc.wordCount > 0 ? `약 ${doc.wordCount.toLocaleString("ko-KR")}단어` : "",
  ].filter(Boolean);

  return (
    <Card className="col-span-full">
      <CardContent className="gap-2">
        <MetaRow
          items={top}
          lead={
            <span
              aria-hidden="true"
              className="grid size-4 place-items-center rounded-sm bg-muted text-[10px] font-semibold text-foreground uppercase"
            >
              {siteLabel.charAt(0)}
            </span>
          }
        />
        <h2 className="font-heading text-2xl leading-snug font-semibold tracking-tight break-words">
          {displayTitle(doc)}
        </h2>
        <MetaRow items={bottom} />
        <a
          href={doc.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-start gap-1 text-sm break-all text-muted-foreground hover:text-foreground hover:underline"
        >
          <ExternalLinkIcon className="mt-0.5 size-4 shrink-0" />
          <span>{doc.url.replace(/^https?:\/\//, "")}</span>
        </a>
      </CardContent>
    </Card>
  );
}
