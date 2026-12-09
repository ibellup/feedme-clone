"use client";

import { BookmarkCheckIcon, BookmarkIcon } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { saveDocument } from "../actions";
import type { DocumentSnapshot } from "../saved-document";

/**
 * Saves the conversion result on screen. "저장됨" belongs to this result only:
 * a new conversion mounts a fresh button even for a URL saved before.
 */
export function SaveButton({ doc, signedIn }: { doc: DocumentSnapshot; signedIn: boolean }) {
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!signedIn) {
    return (
      <p className="text-sm text-muted-foreground">
        <Link href="/auth/login" className="font-medium text-foreground underline underline-offset-4">
          로그인
        </Link>
        하면 저장할 수 있어요
      </p>
    );
  }

  function save() {
    startTransition(async () => {
      let ok = false;
      try {
        ok = (await saveDocument(doc)).ok;
      } catch {
        // A network failure reaches the same error toast as a rejected save.
      }
      if (ok) {
        setSaved(true);
        toast.success("저장했어요");
      } else {
        toast.error("저장하지 못했어요. 다시 시도해 주세요.");
      }
    });
  }

  return (
    <Button variant={saved ? "secondary" : "default"} disabled={pending || saved} onClick={save}>
      {pending ? (
        <Spinner data-icon="inline-start" />
      ) : saved ? (
        <BookmarkCheckIcon data-icon="inline-start" />
      ) : (
        <BookmarkIcon data-icon="inline-start" />
      )}
      {pending ? "저장 중…" : saved ? "저장됨" : "저장"}
    </Button>
  );
}
