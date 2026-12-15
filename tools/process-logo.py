#!/usr/bin/env python3
"""Build web assets from the supplied TSG Growth logo (brand/source/tsg-logo-original.webp).

Outputs to src/assets/brand/:
  tsg-logo.png         full logo, transparent background (for light backgrounds)
  tsg-logo-light.png   same, navy turned white (for dark backgrounds); green kept
  tsg-mark.png         the large TSG mark only, transparent
  favicon-32.png, favicon-192.png, ../apple-touch-icon.png  mark on a white square
Usage: python3 tools/process-logo.py
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "brand/source/tsg-logo-original.webp"
OUT = ROOT / "src/assets/brand"
EXPORTS = ROOT / "brand/exports"
WEB_WIDTH = 640


def save_both(im, name):
    im.save(EXPORTS / name, optimize=True)
    web = im.copy()
    if web.width > WEB_WIDTH:
        web = web.resize((WEB_WIDTH, round(web.height * WEB_WIDTH / web.width)), Image.LANCZOS)
    # Two-colour logo: a 128-colour palette (alpha kept) is visually identical and far smaller.
    web.quantize(colors=128, method=Image.Quantize.FASTOCTREE).save(OUT / name, optimize=True)
PAD = 6

def color_to_alpha(im):
    """Remove the white background while keeping anti-aliased edges."""
    im = im.convert("RGB")
    out = Image.new("RGBA", im.size)
    src, dst = im.load(), out.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b = src[x, y]
            a = max(255 - r, 255 - g, 255 - b) / 255
            if a < 0.03:
                dst[x, y] = (255, 255, 255, 0)
                continue
            a = min(1.0, a * 1.04)
            un = [max(0, min(255, round((c - (1 - a) * 255) / a))) for c in (r, g, b)]
            dst[x, y] = (*un, round(a * 255))
    return out

def to_light(im):
    """Navy -> white; green stays green."""
    out = im.copy()
    px = out.load()
    w, h = out.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a and not (g > r + 35 and g > b + 15):
                px[x, y] = (255, 255, 255, a)
    return out

def crop(im, box):
    l, t, r, b = box
    return im.crop((l - PAD, t - PAD, r + PAD, b + PAD))

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    EXPORTS.mkdir(parents=True, exist_ok=True)
    full = color_to_alpha(Image.open(SRC))
    bbox = full.getbbox()                      # whole logo
    logo = crop(full, bbox)
    save_both(logo, "tsg-logo.png")
    save_both(to_light(logo), "tsg-logo-light.png")

    # Mark only: rows above the gap between the mark and the "TSG Growth" line.
    alpha = full.getchannel("A")
    w, h = full.size
    rows = [any(alpha.getpixel((x, y)) > 20 for x in range(0, w, 2)) for y in range(h)]
    top = rows.index(True)
    gap = next(y for y in range(top, h) if not rows[y])
    mark = full.crop((0, top, w, gap))
    mark = crop(full, (mark.getbbox()[0], top, mark.getbbox()[2], gap))
    save_both(mark, "tsg-mark.png")

    for size, name in [(32, "favicon-32.png"), (192, "favicon-192.png"), (180, "../apple-touch-icon.png")]:
        canvas = Image.new("RGBA", (size * 4, size * 4), (255, 255, 255, 255))
        m = mark.copy()
        m.thumbnail((int(size * 4 * 0.9), int(size * 4 * 0.9)), Image.LANCZOS)
        canvas.alpha_composite(m, ((canvas.width - m.width) // 2, (canvas.height - m.height) // 2))
        canvas.resize((size, size), Image.LANCZOS).save(OUT / name, optimize=True)

    for p in sorted(list(OUT.glob("*.png")) + list(EXPORTS.glob("*.png"))):
        print(p.relative_to(ROOT), Image.open(p).size, p.stat().st_size // 1024, "KB")

if __name__ == "__main__":
    main()
