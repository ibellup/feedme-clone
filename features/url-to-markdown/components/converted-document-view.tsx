import { Card, CardContent } from "@/components/ui/card";

import type { ConvertedDocument } from "../converted-document";
import { DocumentHeader } from "./document-header";
import { ExportPanel } from "./export-panel";
import { MarkdownView } from "./markdown-view";
import { ResultLayout } from "./result-layout";

/**
 * The conversion result screen: header, body, and export panel. `exportAction`
 * joins the export section; `asideFooter` sits under the export panel.
 */
export function ConvertedDocumentView({
  doc,
  exportAction,
  asideFooter,
}: {
  doc: ConvertedDocument;
  exportAction?: React.ReactNode;
  asideFooter?: React.ReactNode;
}) {
  return (
    <ResultLayout
      header={<DocumentHeader doc={doc} />}
      aside={
        <div className="flex flex-col gap-3">
          <ExportPanel doc={doc} action={exportAction} />
          {asideFooter}
        </div>
      }
      body={
        <Card>
          <CardContent>
            <MarkdownView markdown={doc.markdown} />
          </CardContent>
        </Card>
      }
    />
  );
}
