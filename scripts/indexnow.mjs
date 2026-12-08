import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(rootDir, "public");
const sitemapPath = path.join(rootDir, "dist", "pstack", "sitemap.xml");
const SITE_HOST = "tenten.co";
const KEY_SCOPE = "https://tenten.co/pstack/";
const ENDPOINT = "https://api.indexnow.org/indexnow";
const KEY_FILE = /^([a-f0-9]{32})\.txt$/;

async function readKey() {
  const keyFiles = (await readdir(publicDir)).filter((name) => KEY_FILE.test(name));
  if (keyFiles.length !== 1) {
    throw new Error(`expected exactly one IndexNow key file in public/, found ${keyFiles.length}`);
  }
  const [fileName] = keyFiles;
  const key = fileName.replace(KEY_FILE, "$1");
  const content = (await readFile(path.join(publicDir, fileName), "utf8")).trim();
  if (content !== key) {
    throw new Error(`${fileName} must contain its own name without the extension`);
  }
  return { key, keyLocation: `${KEY_SCOPE}${fileName}` };
}

async function readSitemapUrls() {
  const xml = await readFile(sitemapPath, "utf8");
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
}

const { key, keyLocation } = await readKey();
const urls = await readSitemapUrls();
const urlList = urls.filter((url) => url.startsWith(KEY_SCOPE));
const outOfScope = urls.filter((url) => !url.startsWith(KEY_SCOPE));

const keyResponse = await fetch(keyLocation);
if (!keyResponse.ok || (await keyResponse.text()).trim() !== key) {
  throw new Error(`key file is not live at ${keyLocation}; deploy first`);
}

const response = await fetch(ENDPOINT, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: SITE_HOST, key, keyLocation, urlList }),
});

console.log(`IndexNow ${response.status} ${response.statusText}: submitted ${urlList.length} URLs`);
if (outOfScope.length > 0) {
  console.log(`outside the key scope, submit by hand: ${outOfScope.join(", ")}`);
}
if (!response.ok) {
  console.log(await response.text());
  process.exitCode = 1;
}
