import { buildSearchIndex } from "@/data/search-index.server";

export const dynamic = "force-static";

export function GET(): Response {
  return Response.json(buildSearchIndex());
}
