// Pre-deploy gate for the static export. Run after `next build`:
//   node scripts/check-export.mjs out
// Exits non-zero (which stops the GitHub Pages deploy) when the exported site
//  1. contains files that must never be public (source maps, env files, keys, source code),
//  2. contains text that looks like a credential,
//  3. has a page without the Content-Security-Policy meta tag or with the old brand name,
//  4. loads a script from another origin or uses a javascript: URL, or
//  5. links to an internal address that has no page (a 404 for visitors).

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? "out");
const base = (process.env.PAGES_BASE_PATH ?? "").replace(/\/$/, "");
const problems = [];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : [full];
    }),
  );
  return nested.flat();
}

const files = (await walk(root)).map((file) => path.relative(root, file).split(path.sep).join("/"));
const fileSet = new Set(files);

const forbiddenFiles = [
  [/\.map$/i, "source map (exposes source code)"],
  [/(^|\/)\.env/i, "environment file"],
  [/\.(pem|key|p12|pfx|crt)$/i, "key or certificate"],
  [/(^|\/)\.(git|github)(\/|$)/, "repository metadata"],
  [/\.(tsx?|jsx|mjs|cjs)$/i, "source file"],
];
for (const file of files) {
  for (const [pattern, reason] of forbiddenFiles) {
    if (pattern.test(file)) problems.push(`${file}: ${reason} must not be published`);
  }
}

const secretPatterns = [
  [/AKIA[0-9A-Z]{16}/, "AWS access key"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key"],
  [/\bgh[pousr]_[A-Za-z0-9]{36,}/, "GitHub token"],
  [/\bgithub_pat_[A-Za-z0-9_]{40,}/, "GitHub token"],
  [/\bsk-(ant-|proj-)?[A-Za-z0-9_-]{32,}/, "API secret key"],
  [/\bxox[abprs]-[A-Za-z0-9-]{10,}/, "Slack token"],
  [/\bAIza[0-9A-Za-z_-]{35}\b/, "Google API key"],
];
const textFile = /\.(html|js|css|txt|json|xml|svg|webmanifest)$/i;
// The site was renamed to LEAZE; the old name must not come back on any page.
const retiredBrandNames = ["Herba &amp; Recipe", "Herba & Recipe", "Herba <em>"];

function resolveLink(value, page) {
  const url = value.replace(/&amp;/g, "&").split(/[?#]/)[0];
  if (!url) return null;
  if (url.startsWith("/")) {
    if (base && url !== base && !url.startsWith(`${base}/`)) return { missingBase: true };
    return { target: url.slice(base.length) || "/" };
  }
  return { target: path.posix.resolve(path.posix.dirname(`/${page}`), url) };
}

function exists(target) {
  const clean = decodeURIComponent(target).replace(/^\//, "");
  if (clean === "") return fileSet.has("index.html");
  if (clean.endsWith("/")) return fileSet.has(`${clean}index.html`);
  return fileSet.has(clean) || fileSet.has(`${clean}.html`) || fileSet.has(`${clean}/index.html`);
}

for (const file of files.filter((name) => textFile.test(name))) {
  const text = await readFile(path.join(root, file), "utf8");
  for (const [pattern, reason] of secretPatterns) {
    if (pattern.test(text)) problems.push(`${file}: looks like a ${reason}`);
  }
  if (!file.endsWith(".html")) continue;

  for (const name of retiredBrandNames) {
    if (text.includes(name)) problems.push(`${file}: old brand name "${name}" (use brand from app/ui.tsx)`);
  }
  if (!/<meta[^>]+http-equiv="Content-Security-Policy"/i.test(text))
    problems.push(`${file}: missing Content-Security-Policy meta tag`);
  for (const [tag] of text.matchAll(/<script\b[^>]*\bsrc="(?:https?:)?\/\/[^"]*"[^>]*>/gi))
    problems.push(`${file}: external script ${tag}`);

  for (const [, value] of text.matchAll(/\s(?:href|src)="([^"]*)"/gi)) {
    if (/^\s*javascript:/i.test(value)) {
      problems.push(`${file}: javascript: URL`);
      continue;
    }
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(value)) continue;
    const link = resolveLink(value, file);
    if (!link) continue;
    if (link.missingBase) problems.push(`${file}: link ${value} is missing the base path ${base}`);
    else if (!exists(link.target)) problems.push(`${file}: link ${value} has no page (404)`);
  }
}

if (!fileSet.has("404.html")) problems.push("404.html is missing (app/not-found.tsx)");

if (problems.length) {
  console.error(`Export check failed with ${problems.length} problem(s):`);
  for (const problem of [...new Set(problems)]) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log(`Export check passed: ${files.length} files.`);
