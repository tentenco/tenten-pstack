import type { JsonLdNode } from "@/lib/seo";

export function JsonLd({ nodes }: { readonly nodes: readonly JsonLdNode[] }) {
  const payload = JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(
    /</g,
    "\\u003c",
  );
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: payload }} />;
}
