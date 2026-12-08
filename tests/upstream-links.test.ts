import { describe, expect, it } from "vitest";
import { rewriteUpstreamLinks } from "../src/domain/upstreamLinks";

const ROUTES = new Map([
  ["skills/architect/SKILL.md", "/skills/architect"],
  ["skills/poteto-mode/playbooks/bug-fix.md", "/playbooks/bug-fix"],
  ["skills/principle-model-the-domain/SKILL.md", "/principles#principle-model-the-domain"],
]);
const SOURCE = "skills/poteto-help/SKILL.md";

describe("rewriteUpstreamLinks", () => {
  it("points sibling skills at their site page", () => {
    expect(rewriteUpstreamLinks("see [architect](../architect/SKILL.md).", SOURCE, ROUTES)).toBe(
      "see [architect](/skills/architect).",
    );
  });

  it("points playbooks and principles at their site route", () => {
    expect(
      rewriteUpstreamLinks(
        "[bug](../poteto-mode/playbooks/bug-fix.md) [p](../principle-model-the-domain/SKILL.md)",
        SOURCE,
        ROUTES,
      ),
    ).toBe("[bug](/playbooks/bug-fix) [p](/principles#principle-model-the-domain)");
  });

  it("sends files without a site page to the upstream repository", () => {
    expect(rewriteUpstreamLinks("[setup](../../docs/guide/01-setup.md#models)", SOURCE, ROUTES)).toBe(
      "[setup](https://github.com/cursor/plugins/blob/main/pstack/docs/guide/01-setup.md#models)",
    );
    expect(rewriteUpstreamLinks("[r](references/prompting.md)", SOURCE, ROUTES)).toBe(
      "[r](https://github.com/cursor/plugins/blob/main/pstack/skills/poteto-help/references/prompting.md)",
    );
  });

  it("sends folders to the upstream tree view", () => {
    expect(rewriteUpstreamLinks("[ex](references/feature-map-example/)", SOURCE, ROUTES)).toBe(
      "[ex](https://github.com/cursor/plugins/tree/main/pstack/skills/poteto-help/references/feature-map-example)",
    );
  });

  it("leaves absolute, anchor and root-relative links untouched", () => {
    const markdown = "[a](https://example.com) [b](#top) [c](/skills/tdd) [d](mailto:x@example.com)";
    expect(rewriteUpstreamLinks(markdown, SOURCE, ROUTES)).toBe(markdown);
  });
});
