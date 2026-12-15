// Minimal static file server for local and hosted use: node tools/serve.mjs [dir] [port]
// - On the canonical domain (www.tsggrowth.com) pages are indexable.
// - On any other host (Railway preview URL, localhost) it sends X-Robots-Tag: noindex.
// - tsggrowth.com, if it ever reaches this server, permanently redirects to https://www.tsggrowth.com.
//   (At GoDaddy the bare domain is handled by GoDaddy's own forwarding to www.)
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize, resolve } from "node:path";

const CANONICAL_HOST = "www.tsggrowth.com";
const BARE_HOST = "tsggrowth.com";
const dir = resolve(process.argv[2] || "dist");
const port = Number(process.argv[3] || process.env.PORT || 4173);
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml",
};

createServer(async (req, res) => {
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(":")[0].toLowerCase();

  if (host === BARE_HOST) {
    res.writeHead(301, { Location: "https://" + CANONICAL_HOST + req.url });
    return res.end();
  }

  const headers = {};
  if (host !== CANONICAL_HOST) headers["X-Robots-Tag"] = "noindex";

  try {
    let path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
    let file = join(dir, path);
    if (!file.startsWith(dir)) throw new Error("outside root");
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    const body = await readFile(file);
    headers["Content-Type"] = types[extname(file)] || "application/octet-stream";
    headers["Cache-Control"] = extname(file) === ".html" ? "no-cache" : "public, max-age=3600";
    res.writeHead(200, headers);
    res.end(body);
  } catch {
    res.writeHead(404, { ...headers, "Content-Type": "text/plain" });
    res.end("Not found");
  }
}).listen(port, () => console.log(`Serving ${dir} at http://localhost:${port}`));
