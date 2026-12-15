// Dev-only: renders PNG fallbacks (apple-touch-icon, logo previews) from the SVGs.
// Requires Playwright (not a project dependency): node tools/render-icons.cjs
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const logo = path.join(__dirname, "..", "src", "assets", "logo");
const out = path.join(__dirname, "..", "src", "assets");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 1 });
  const svg = fs.readFileSync(path.join(logo, "tsg-monogram.svg"), "utf8")
    .replace(/rx="[\d.]+"/, 'rx="0"'); // iOS applies its own corner mask
  await p.setViewportSize({ width: 180, height: 180 });
  await p.setContent(`<style>*{margin:0}svg{width:180px;height:180px;display:block}</style>${svg}`);
  await p.screenshot({ path: path.join(out, "apple-touch-icon.png") });
  await b.close();
  console.log("wrote assets/apple-touch-icon.png");
})();
