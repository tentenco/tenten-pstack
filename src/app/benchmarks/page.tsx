import type { Metadata } from "next";
import { BenchmarksView } from "@/components/BenchmarksView";
import { JsonLd } from "@/components/JsonLd";
import { getCatalog } from "@/data/catalog";
import { articleJsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

const PATH = "/benchmarks";
const HEADLINE = "pstack 中文資源比較與平台功能對照";
const TITLE = `${HEADLINE} | Tenten`;
const DESCRIPTION =
  "比較本站與 OpenFabrica pstack-guide、cursor.directory、skills.sh、prompts.chat、smithery.ai 及上游 README 的功能，並說明本站已上線的 7 項功能。";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  isTitleAbsolute: true,
  description: DESCRIPTION,
  path: PATH,
  socialDescription:
    "本站與 OpenFabrica pstack-guide、cursor.directory、skills.sh、prompts.chat、smithery.ai 及上游 README 的功能對照表，另附本站已上線的 7 項功能說明。",
  type: "article",
});

export default function BenchmarksPage() {
  const { meta } = getCatalog();
  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbJsonLd([{ name: "資源比較", path: PATH }]),
          articleJsonLd({ path: PATH, headline: HEADLINE, description: DESCRIPTION, meta }),
        ]}
      />
      <BenchmarksView />
    </>
  );
}
