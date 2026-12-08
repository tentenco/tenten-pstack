import type { Metadata } from "next";
import { InstallView } from "@/components/InstallView";
import { JsonLd } from "@/components/JsonLd";
import { getCatalog } from "@/data/catalog";
import {
  articleJsonLd,
  breadcrumbJsonLd,
  contentModifiedDate,
  pageMetadata,
  SITE_LAUNCH_DATE,
} from "@/lib/seo";
import { faqEntries } from "@/lib/siteFacts";

const PATH = "/install";
const TITLE = "pstack 安裝教學：Cursor、Claude Code、Codex 指令一次看";
const DESCRIPTION =
  "Cursor 一行 /add-plugin pstack；Claude Code 兩行 /plugin 指令後改用 /pstack: 前綴。整理各工具的安裝指令、模型設定檔位置、更新方式與裝好後的第一個任務。";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  isTitleAbsolute: true,
  hasMarkdownTwin: true,
  type: "article",
});

export default function InstallPage() {
  const { meta } = getCatalog();
  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbJsonLd([{ name: "安裝教學", path: PATH }]),
          articleJsonLd({ path: PATH, headline: TITLE, description: DESCRIPTION, meta }),
        ]}
      />
      <InstallView
        meta={meta}
        faq={faqEntries(meta)}
        publishedDate={SITE_LAUNCH_DATE}
        modifiedDate={contentModifiedDate(meta)}
      />
    </>
  );
}
