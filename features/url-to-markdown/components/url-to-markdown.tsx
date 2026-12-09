"use client";

import { AlertCircleIcon, FileTextIcon, XIcon } from "lucide-react";
import { useRef, useState } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

import type { ConvertedDocument } from "../converted-document";
import { DocumentHeader } from "./document-header";
import { ExportPanel } from "./export-panel";
import { MarkdownView } from "./markdown-view";
import { ResultLayout } from "./result-layout";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error" }
  | { status: "done"; doc: ConvertedDocument };

async function requestConversion(url: string): Promise<ConvertedDocument | null> {
  try {
    const res = await fetch("/api/convert", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url }),
    });
    if (!res.ok) return null;
    return ((await res.json()) as { document: ConvertedDocument }).document;
  } catch {
    return null;
  }
}

function ResultSkeleton() {
  return (
    <ResultLayout
      busy
      header={
        <Card className="col-span-full">
          <CardContent className="gap-3">
            <Skeleton className="h-3.5 w-3/10" />
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-3.5 w-2/5" />
          </CardContent>
        </Card>
      }
      aside={
        <Card size="sm">
          <CardContent>
            <Skeleton className="h-30" />
          </CardContent>
        </Card>
      }
      body={
        <Card>
          <CardContent className="gap-2.5">
            <Skeleton className="h-3.5" />
            <Skeleton className="h-3.5" />
            <Skeleton className="h-3.5 w-7/10" />
          </CardContent>
        </Card>
      }
    />
  );
}

export function UrlToMarkdown() {
  const [url, setUrl] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  // The input's error mark clears on edit; the alert stays until the next attempt.
  const [invalid, setInvalid] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // Ignores a response that arrives after the user cleared or started another conversion.
  const requestId = useRef(0);

  async function convert(e: React.FormEvent) {
    e.preventDefault();
    // Enter in the input still submits while the button is disabled.
    if (state.status === "loading") return;
    const value = url.trim();
    if (!value) {
      inputRef.current?.focus();
      return;
    }
    const id = ++requestId.current;
    setState({ status: "loading" });
    const doc = await requestConversion(value);
    if (id !== requestId.current) return;
    setState(doc ? { status: "done", doc } : { status: "error" });
    setInvalid(!doc);
  }

  function clear() {
    requestId.current++;
    setUrl("");
    setState({ status: "idle" });
    setInvalid(false);
    inputRef.current?.focus();
  }

  const loading = state.status === "loading";
  const error = state.status === "error";

  return (
    <>
      <form className="flex gap-2" onSubmit={convert} noValidate>
        <InputGroup className="h-10 flex-1">
          <InputGroupInput
            ref={inputRef}
            type="url"
            inputMode="url"
            autoComplete="off"
            placeholder="https://example.com/article"
            aria-label="웹 페이지 URL"
            aria-invalid={invalid || undefined}
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setInvalid(false);
            }}
          />
          {url && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton size="icon-sm" aria-label="지우기" title="지우기" onClick={clear}>
                <XIcon />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
        <Button type="submit" size="lg" disabled={loading}>
          {loading && <Spinner data-icon="inline-start" />}
          {loading ? "변환 중…" : "변환"}
        </Button>
      </form>

      {error && (
        <Alert variant="destructive" className="mt-3">
          <AlertCircleIcon />
          <AlertTitle>본문을 가져오지 못했어요</AlertTitle>
          <AlertDescription>
            페이지가 응답하지 않거나 로그인이 필요한 페이지일 수 있어요. 주소를 확인하고 다시
            시도해 주세요.
          </AlertDescription>
        </Alert>
      )}

      {(state.status === "idle" || error) && (
        <Empty className="mt-6 border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileTextIcon />
            </EmptyMedia>
            <EmptyTitle className="text-base">아직 변환한 페이지가 없어요</EmptyTitle>
            <EmptyDescription>블로그 글, 뉴스 기사, 문서 페이지 URL을 붙여넣어 보세요.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      {loading && <ResultSkeleton />}

      {state.status === "done" && (
        <ResultLayout
          header={<DocumentHeader doc={state.doc} />}
          aside={<ExportPanel key={state.doc.url} doc={state.doc} />}
          body={
            <Card>
              <CardContent>
                <MarkdownView markdown={state.doc.markdown} />
              </CardContent>
            </Card>
          }
        />
      )}
    </>
  );
}
