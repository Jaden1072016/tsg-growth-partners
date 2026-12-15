# TSG Growth Partners: website

A one-page marketing site for TSG Growth Partners, built with static HTML, CSS and a small amount of vanilla JS.
It has no runtime dependencies, frameworks, external fonts, analytics or tracking.

## Structure

```
src/                  ← the site (edit here)
  index.html
  styles.css
  main.js             ← mobile menu, email panel (app/Gmail/Outlook/copy), footer year, subtle reveal
  robots.txt, sitemap.xml
  assets/
    apple-touch-icon.png
    logo/             ← logo system (transparent SVGs)
tools/
  build.mjs           ← copies src → dist, stamps year, checks anchors/local files
  serve.mjs           ← tiny static server (local preview and Railway); noindex except on www.tsggrowth.com, bare domain → www redirect
  build-logos.py      ← regenerates every logo SVG from one geometric construction
  render-icons.cjs    ← optional: re-renders apple-touch-icon.png (needs Playwright)
docs/previews/        ← screenshots + logo sheet for review
```

## Run locally

Requires Node 18 or later. There is nothing to install.

```bash
npm run preview
```

Then open http://localhost:4173. Use `npm run dev` to serve `src/` directly while editing.

## Build

```bash
npm run build
```

This writes the deployable site to `dist/`. The build fails if an in-page anchor, ARIA reference or local file is missing.

## Deploy (when you're ready; nothing has been published)

`dist/` is plain static files and works on any static host:

- **Netlify / Cloudflare Pages / Vercel:** build command `npm run build`, output directory `dist`.
- **Any web server or S3-style bucket:** upload the contents of `dist/`.

Then point the domain at the host following that host's custom-domain guide.
Do this only after you've reviewed the site, because it replaces the current website.
The canonical URL is `https://www.tsggrowth.com/`. GoDaddy can't point a bare domain at a hostname, so `www` is the main address and GoDaddy forwards `tsggrowth.com` to it (301).

**Current live setup:** Railway service `website` (project `tsg-growth-partners`) serves `www.tsggrowth.com` and redeploys on every push to `main`. DNS at GoDaddy: `www` CNAME → Railway, `_railway-verify.www` TXT, and domain forwarding `tsggrowth.com` → `https://www.tsggrowth.com`.

## Logo files (`src/assets/logo/`)

| File | Use |
| --- | --- |
| `tsg-logo-horizontal-dark.svg` | Horizontal logo for light backgrounds (navy tile, near-black wordmark) |
| `tsg-logo-horizontal-light.svg` | Horizontal logo for dark backgrounds (white tile, white wordmark) |
| `tsg-monogram.svg` | Standalone monogram, navy tile |
| `tsg-monogram-light.svg` | Standalone monogram, white tile (for dark backgrounds) |
| `favicon.svg` | Favicon: heavier strokes and larger letters to hold up at 16px |

All files are transparent outside the tile. The lettering is drawn as vector strokes, so no font is needed.
To adjust colours, stroke weights or spacing, edit `tools/build-logos.py` and run `npm run logos`.

Colours: navy `#12305A`, ink `#0E1116`, white `#FFFFFF`.

## Common edits

- **Email buttons:** every email button opens a small panel with the address, a Copy button, and links to compose in the visitor's email app, Gmail or Outlook. A plain `mailto:` link silently does nothing when no email app is set up, so the panel always gives a working path. Without JavaScript the buttons fall back to `mailto:` links.
- **Email address / pre-filled message:** `EMAIL`, `SUBJECT` and `BODY` at the top of `src/main.js`. Also update the address in `index.html` (the `mailto:` hrefs and the panel).
- **Booking link:** none exists yet. When you have one, add a second button next to the email button in the Contact section.
- **Pricing:** there's a marked placeholder comment in `index.html` between How It Works and Why TSG. Add a `<section id="pricing">` there and a nav link.
