import { ChevronLeftIcon } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/features/auth/server";
import { DeleteSavedDocumentButton } from "@/features/saved-documents";
import { getSavedDocument, SavedDocumentNotFound } from "@/features/saved-documents/server";
import { ConvertedDocumentView } from "@/features/url-to-markdown";

export default async function SavedDocumentPage({ params }: PageProps<"/saved/[id]">) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/auth/login?next=${encodeURIComponent(`/saved/${id}`)}`);

  // The stored snapshot is shown as is; the source page is never fetched again.
  const doc = await getSavedDocument(id);

  return (
    <main>
      <Link href="/saved" className={buttonVariants({ variant: "ghost", size: "sm" })}>
        <ChevronLeftIcon data-icon="inline-start" />
        저장한 글
      </Link>
      {doc ? (
        <ConvertedDocumentView doc={doc} asideFooter={<DeleteSavedDocumentButton id={doc.id} />} />
      ) : (
        <SavedDocumentNotFound />
      )}
    </main>
  );
}
