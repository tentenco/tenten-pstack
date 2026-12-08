import {
  markdownTwinFile,
  markdownTwinPaths,
  renderMarkdownTwin,
} from "@/data/markdown-twins.server";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams(): { path: string[] }[] {
  return markdownTwinPaths().map((path) => ({ path: markdownTwinFile(path).split("/") }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
): Promise<Response> {
  const { path } = await params;
  const file = path.join("/");
  const sitePath = markdownTwinPaths().find((candidate) => markdownTwinFile(candidate) === file);
  const markdown = sitePath === undefined ? null : renderMarkdownTwin(sitePath);
  if (markdown === null) {
    return new Response("Not found", { status: 404 });
  }
  return new Response(markdown, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
