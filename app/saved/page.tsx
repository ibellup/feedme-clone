import { redirect } from "next/navigation";

import { getCurrentUser } from "@/features/auth/server";
import { listSavedDocuments, SavedDocumentList } from "@/features/saved-documents/server";

export default async function SavedDocumentsPage() {
  // The proxy only does an optimistic redirect; authorize here from server-verified identity.
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login?next=/saved");

  const documents = await listSavedDocuments();

  return (
    <main>
      <h1 className="mt-2 mb-4 font-heading text-2xl font-semibold tracking-tight">저장한 글</h1>
      <SavedDocumentList documents={documents} />
    </main>
  );
}
