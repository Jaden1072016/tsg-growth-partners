// Copies src/ to dist/, stamps the copyright year, and checks for broken
// in-page anchors and missing local files. Zero dependencies.
import { cpSync, rmSync, readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src");
const dist = join(root, "dist");

rmSync(dist, { recursive: true, force: true });
cpSync(src, dist, { recursive: true });

const errors = [];
const year = String(new Date().getFullYear());

for (const file of walk(dist).filter((f) => f.endsWith(".html"))) {
  let html = readFileSync(file, "utf8");
  html = html.replace(/(<span data-year>)\d{4}(<\/span>)/g, `$1${year}$2`);
  writeFileSync(file, html);

  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const [, ref] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (ref.startsWith("#")) {
      if (ref.length > 1 && !ids.has(ref.slice(1))) errors.push(`${rel(file)}: missing anchor ${ref}`);
    } else if (!/^(https?:|mailto:|tel:|data:)/.test(ref)) {
      const target = join(dirname(file), ref.split(/[?#]/)[0]);
      if (!existsSync(target)) errors.push(`${rel(file)}: missing file ${ref}`);
    }
  }
  for (const [, ref] of html.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g)) {
    for (const id of ref.split(/\s+/)) if (!ids.has(id)) errors.push(`${rel(file)}: aria reference to missing id ${id}`);
  }
}

if (errors.length) {
  console.error("Build check failed:\n  " + errors.join("\n  "));
  process.exit(1);
}
console.log(`Built ${walk(dist).length} files to dist/ (year ${year}). Checks passed.`);

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
function rel(p) { return p.slice(root.length + 1); }
