"use client";

import { ClipboardIcon, CopyIcon, DownloadIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import type { ConvertedDocument } from "../converted-document";
import {
  buildExportMarkdown,
  buildLlmText,
  exportFileName,
  type LlmService,
  planLlmOpen,
} from "../export-markdown";

const PRESET_PROMPTS = ["요약해줘", "한국어로 번역해줘", "쉽게 설명해줘"];
const NONE = "none";
const CUSTOM = "custom";
const PILL =
  "rounded-full aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground hover:aria-pressed:bg-primary/90";

function SectionHeading({ title, hint }: { title: string; hint: string }) {
  return (
    <div>
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">{hint}</p>
    </div>
  );
}

function download(fileName: string, text: string) {
  const href = URL.createObjectURL(new Blob([text], { type: "text/markdown;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = href;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(href);
}

export function ExportPanel({
  doc,
  action,
  className,
}: {
  doc: ConvertedDocument;
  /** An extra control in the export section, such as saving the document. */
  action?: React.ReactNode;
  className?: string;
}) {
  const [prompt, setPrompt] = useState(NONE);
  // Custom prompts live only in component state: never persisted.
  const [customPrompt, setCustomPrompt] = useState("");
  const markdown = buildExportMarkdown(doc);

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
      toast.success("Markdown을 복사했어요");
    } catch {
      toast.error("클립보드에 복사하지 못했어요");
    }
  }

  function save() {
    const fileName = exportFileName(doc);
    download(fileName, markdown);
    toast.success(`${fileName} 파일을 저장했어요`);
  }

  async function openIn(service: LlmService) {
    const promptText = prompt === CUSTOM ? customPrompt : prompt === NONE ? "" : prompt;
    const plan = planLlmOpen(service, buildLlmText(promptText, markdown));
    const lead = promptText.trim() ? `"${promptText.trim()}" 프롬프트와 함께 ` : "";

    if (plan.mode === "prefill") {
      window.open(plan.url, "_blank", "noopener,noreferrer");
      toast.success(`${service}에서 새 대화를 열었어요`, {
        description: `${lead}본문이 입력창에 채워져 있어요.`,
      });
      return;
    }
    try {
      // Copy before opening: the new tab takes focus and blocks clipboard writes here.
      await navigator.clipboard.writeText(buildLlmText(promptText, markdown));
    } catch {
      toast.error("클립보드에 복사하지 못했어요");
      return;
    }
    window.open(plan.url, "_blank", "noopener,noreferrer");
    toast("본문이 길어 클립보드에 복사했어요", {
      icon: <ClipboardIcon className="size-4" />,
      description: `${lead}새 ${service} 대화가 열렸어요. 입력창에 붙여넣기(Ctrl+V) 하세요.`,
    });
  }

  return (
    <Card size="sm" className={className}>
      <CardContent className="gap-4">
        <SectionHeading title="내보내기" hint="Markdown 원문 그대로 저장하거나 복사해요." />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-2">
          <Button variant="outline" onClick={copy}>
            <CopyIcon data-icon="inline-start" />
            복사하기
          </Button>
          <Button variant="outline" onClick={save}>
            <DownloadIcon data-icon="inline-start" />
            .md 다운로드
          </Button>
        </div>
        {action}

        <Separator />

        <SectionHeading title="AI로 열기" hint="선택한 프롬프트를 본문 앞에 붙여 새 대화를 열어요." />
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium" id="prompt-label">
            프롬프트
          </span>
          <ToggleGroup
            aria-labelledby="prompt-label"
            variant="outline"
            size="sm"
            className="w-full flex-wrap"
            value={[prompt]}
            onValueChange={(value) => {
              // Single choice that can't be cleared: ignore deselecting the current item.
              if (value.length > 0) setPrompt(value[value.length - 1]);
            }}
          >
            <ToggleGroupItem value={NONE} className={PILL}>없음</ToggleGroupItem>
            {PRESET_PROMPTS.map((p) => (
              <ToggleGroupItem key={p} value={p} className={PILL}>
                {p}
              </ToggleGroupItem>
            ))}
            <ToggleGroupItem value={CUSTOM} className={PILL}>직접 입력</ToggleGroupItem>
          </ToggleGroup>
          {prompt === CUSTOM && (
            <div className="flex flex-col gap-1">
              <Textarea
                autoFocus
                aria-label="직접 입력한 프롬프트"
                placeholder="예: 핵심 주장 3개와 반론을 정리해줘"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">이번에만 사용하고 저장하지 않아요.</p>
            </div>
          )}
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-2">
          <Button onClick={() => openIn("ChatGPT")}>ChatGPT로 열기</Button>
          <Button onClick={() => openIn("Claude")}>Claude로 열기</Button>
        </div>
      </CardContent>
    </Card>
  );
}
