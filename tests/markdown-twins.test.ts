import { describe, expect, it } from "vitest";
import { getCatalog } from "@/data/catalog";
import {
  markdownTwinFile,
  markdownTwinPaths,
  renderMarkdownTwin,
} from "@/data/markdown-twins.server";
import { displayWidth, fittedTitle, markdownTwinUrl } from "@/lib/seo";
import { INSTALL_TARGETS } from "@/lib/siteFacts";

const RELATIVE_LINK = /\]\((?!https?:\/\/|#|mailto:)[^)]*\)/;

describe("markdown twins", () => {
  const paths = markdownTwinPaths();

  it("covers the home page, the guide pages, every skill and every playbook", () => {
    const { skills, playbooks } = getCatalog();
    expect(paths).toHaveLength(5 + skills.length + playbooks.length);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("maps a site path to the file served next to its HTML page", () => {
    expect(markdownTwinFile("")).toBe("index.md");
    expect(markdownTwinFile("/skills/architect")).toBe("skills/architect.md");
    expect(markdownTwinUrl("")).toBe("https://tenten.co/pstack/index.md");
    expect(markdownTwinUrl("/guide")).toBe("https://tenten.co/pstack/guide.md");
  });

  it("renders every twin with front matter and absolute links only", () => {
    for (const path of paths) {
      const markdown = renderMarkdownTwin(path);
      expect(markdown, path).not.toBeNull();
      expect(markdown?.startsWith("---\ntitle: "), path).toBe(true);
      expect(markdown, path).toContain(`canonical: https://tenten.co/pstack${path}\n`);
      expect(markdown, path).not.toMatch(RELATIVE_LINK);
    }
  });

  it("returns null for a path that has no twin", () => {
    expect(renderMarkdownTwin("/router")).toBeNull();
    expect(renderMarkdownTwin("/skills/does-not-exist")).toBeNull();
  });

  it("puts every install command on the home and install twins", () => {
    for (const path of ["", "/install"]) {
      const markdown = renderMarkdownTwin(path) ?? "";
      for (const target of INSTALL_TARGETS) {
        expect(markdown, `${path} ${target.id}`).toContain(target.command);
      }
    }
  });

  it("shows each skill prompt in Cursor and Claude Code syntax", () => {
    const markdown = renderMarkdownTwin("/skills/architect") ?? "";
    expect(markdown).toContain("\n/architect ");
    expect(markdown).toContain("\n/pstack:architect ");
  });
});

describe("title fitting", () => {
  it("counts CJK characters as two columns", () => {
    expect(displayWidth("pstack")).toBe(6);
    expect(displayWidth("安裝 pstack")).toBe(11);
  });

  it("returns the first candidate that fits and falls back to the last", () => {
    expect(fittedTitle(["short", "shorter"])).toBe("short");
    expect(fittedTitle(["長".repeat(40), "短標題"])).toBe("短標題");
    expect(fittedTitle(["長".repeat(40), "長".repeat(39)])).toBe("長".repeat(39));
  });
});
