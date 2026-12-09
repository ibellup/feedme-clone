import { BookmarkIcon, ChevronRightIcon } from "lucide-react";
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
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item";

import { summaryLabels, type SavedDocumentSummary } from "../saved-document";

export function SavedDocumentList({ documents }: { documents: SavedDocumentSummary[] }) {
  if (documents.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BookmarkIcon />
          </EmptyMedia>
          <EmptyTitle className="text-base">아직 저장한 글이 없어요</EmptyTitle>
          <EmptyDescription>
            URL을 변환한 뒤 내보내기 영역의 저장 버튼을 누르면 여기에 모여요.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Link href="/" className={buttonVariants()}>
            URL 변환하러 가기
          </Link>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <ItemGroup className="gap-2">
      {documents.map((doc) => {
        const labels = summaryLabels(doc);
        return (
          <Item key={doc.id} variant="outline" render={<Link href={`/saved/${doc.id}`} />}>
            <ItemContent className="min-w-0">
              <ItemTitle className="line-clamp-1 break-all">{labels.title}</ItemTitle>
              <ItemDescription>
                {labels.site} · {labels.savedDate} 저장
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <ChevronRightIcon className="size-4 text-muted-foreground" />
            </ItemActions>
          </Item>
        );
      })}
    </ItemGroup>
  );
}
