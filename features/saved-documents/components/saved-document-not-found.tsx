import { FileQuestionIcon } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

/** Shown alike for a deleted document and someone else's, so neither is revealed. */
export function SavedDocumentNotFound() {
  return (
    <Empty className="mt-6 border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FileQuestionIcon />
        </EmptyMedia>
        <EmptyTitle className="text-base">찾을 수 없는 글이에요</EmptyTitle>
        <EmptyDescription>삭제되었거나 내가 저장한 글이 아니에요.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link href="/saved" className={buttonVariants({ variant: "outline" })}>
          저장한 글 목록으로
        </Link>
      </EmptyContent>
    </Empty>
  );
}
