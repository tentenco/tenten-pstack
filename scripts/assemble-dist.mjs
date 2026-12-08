import { cp, mkdir, rm, stat } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const exportDir = path.join(root, "out");
const distDir = path.join(root, "dist");
const mountDir = path.join(distDir, "pstack");
const headersSource = path.join(root, "cloudflare", "_headers");

const exported = await stat(path.join(exportDir, "index.html")).catch(() => null);
if (!exported) {
  throw new Error("out/index.html is missing: run `next build` with output: \"export\" first");
}

await rm(distDir, { recursive: true, force: true });
await mkdir(distDir, { recursive: true });
await cp(exportDir, mountDir, { recursive: true });
await Promise.all(
  ["_not-found", "_not-found.html", "_not-found.txt"].map((entry) =>
    rm(path.join(mountDir, entry), { recursive: true, force: true }),
  ),
);
const markdownTwinsDir = path.join(mountDir, "md");
await cp(markdownTwinsDir, mountDir, { recursive: true });
await rm(markdownTwinsDir, { recursive: true, force: true });
await cp(headersSource, path.join(distDir, "_headers"));

console.log(`assembled ${path.relative(root, mountDir)} for tenten.co/pstack`);
