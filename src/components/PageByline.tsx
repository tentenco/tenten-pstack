"use client";

import { Text } from "@astryxdesign/core/Text";
import { useAppState } from "@/components/AppProvider";
import type { RawCatalog } from "@/domain/pstack";

interface PageBylineProps {
  readonly publishedDate: string;
  readonly modifiedDate: string;
  readonly meta: RawCatalog["meta"];
}

export function PageByline({ publishedDate, modifiedDate, meta }: PageBylineProps) {
  const { locale } = useAppState();
  return (
    <Text size="sm" color="secondary" as="p" className="pstack-byline">
      {locale === "zh" ? "整理與審校：Tenten 工程團隊 · 發布 " : "Compiled and reviewed by the Tenten engineering team · Published "}
      <time dateTime={publishedDate}>{publishedDate}</time>
      {locale === "zh" ? " · 更新 " : " · Updated "}
      <time dateTime={modifiedDate}>{modifiedDate}</time>
      {locale === "zh"
        ? ` · 對應上游 pstack v${meta.version}（${meta.shortCommit}）`
        : ` · Tracks upstream pstack v${meta.version} (${meta.shortCommit})`}
    </Text>
  );
}
