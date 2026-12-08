const UPSTREAM_FILE_BASE = "https://github.com/cursor/plugins/blob/main/pstack/";
const UPSTREAM_FOLDER_BASE = "https://github.com/cursor/plugins/tree/main/pstack/";
const INLINE_LINK_TARGET = /\]\(([^)\s]+)\)/g;
const NON_RELATIVE_HREF = /^(?:[a-z][a-z0-9+.-]*:|#|\/)/i;

function resolveUpstreamPath(sourcePath: string, relativeTarget: string): string {
  const segments = sourcePath.split("/").slice(0, -1);
  for (const part of relativeTarget.split("/")) {
    if (part === "" || part === ".") {
      continue;
    }
    if (part === "..") {
      segments.pop();
      continue;
    }
    segments.push(part);
  }
  return segments.join("/");
}

export function rewriteUpstreamLinks(
  markdown: string,
  sourcePath: string,
  siteRouteBySourcePath: ReadonlyMap<string, string>,
): string {
  return markdown.replace(INLINE_LINK_TARGET, (match, href: string) => {
    if (NON_RELATIVE_HREF.test(href)) {
      return match;
    }
    const [target = "", fragment] = href.split("#");
    const upstreamPath = resolveUpstreamPath(sourcePath, target);
    const siteRoute = siteRouteBySourcePath.get(upstreamPath);
    if (siteRoute) {
      return `](${siteRoute})`;
    }
    const base = target.endsWith("/") ? UPSTREAM_FOLDER_BASE : UPSTREAM_FILE_BASE;
    const suffix = fragment ? `#${fragment}` : "";
    return `](${base}${upstreamPath}${suffix})`;
  });
}
