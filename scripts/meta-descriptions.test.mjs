import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { sitemapUrls } from "./indexnow-submit.mjs";

const app = ".next/server/app";
const sitemap = `${app}/sitemap.xml.body`;

function decodeDescription(value) {
  const entities = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " };
  return value.replace(/&(amp|quot|apos|lt|gt|nbsp|#\d+|#[xX][\da-fA-F]+);/g, (_, key) =>
    entities[key] ?? String.fromCodePoint(Number(key.slice(1).replace(/^[xX]/, "0x")))
  ).replace(/\s+/g, " ").trim();
}

test("English and Chinese sitemap pages each have one unique 101–158 character meta description", {
  skip: !existsSync(sitemap) && "Run npm run build first to generate the sitemap and HTML.",
}, () => {
  const urls = sitemapUrls(readFileSync(sitemap, "utf8"), "https://www.navokit.com");
  const seen = new Map();
  const failures = [];
  const languages = new Set();
  for (const url of urls) {
    const { pathname } = new URL(url);
    languages.add(pathname.split("/")[1]);
    const html = readFileSync(`${app}${pathname}.html`, "utf8");
    const tags = html.match(/<meta\b[^>]*\sname\s*=\s*["']description["'][^>]*>/gi) ?? [];
    if (tags.length !== 1) {
      failures.push(`${pathname} has ${tags.length} description tags`);
      continue;
    }
    const description = decodeDescription(tags[0].match(/\scontent\s*=\s*(["'])(.*?)\1/is)?.[2] ?? "");
    const length = [...description].length;
    if (length < 101 || length > 158) failures.push(`${pathname} has ${length} characters`);
    if (seen.has(description)) failures.push(`${pathname} duplicates ${seen.get(description)}`);
    seen.set(description, pathname);
  }
  assert.deepEqual(languages, new Set(["en", "zh"]));
  assert.equal(failures.length, 0, failures.join("\n"));
});
