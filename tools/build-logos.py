#!/usr/bin/env python3
"""Generate the TSG Growth Partners logo system as clean, transparent SVGs.

All letterforms are drawn from one monoline construction (stroke centerlines,
butt caps, miter joins) and clipped to the cap-height band, so the monogram and
wordmark share a consistent geometry and need no font files.

Usage: python3 tools/build-logos.py   (writes to brand/concept-logo/)
"""
import math
import os

NAVY = "#12305A"
INK = "#0E1116"
WHITE = "#FFFFFF"

OUT = os.path.join(os.path.dirname(__file__), "..", "brand", "concept-logo")


def f(v):
    return f"{v:.2f}".rstrip("0").rstrip(".")


def glyph(ch, H, s):
    """Return (width, [path d strings]) for a capital letter.

    H = cap height, s = stroke width. Geometry may overshoot 0..H vertically;
    the caller clips to that band so terminals land flat on the baseline and
    cap line.
    """
    t, b, m = s / 2, H - s / 2, H / 2
    o = s  # overshoot for clipped ends

    if ch == "T":
        W = 0.72 * H
        return W, [f"M0 {f(t)}H{f(W)}", f"M{f(W/2)} 0V{f(H+o)}"]

    if ch == "H":
        W = 0.74 * H
        return W, [f"M{f(t)} {f(-o)}V{f(H+o)}", f"M{f(W-t)} {f(-o)}V{f(H+o)}",
                   f"M{f(t)} {f(m)}H{f(W-t)}"]

    if ch == "E":
        W = 0.6 * H
        return W, [f"M{f(W)} {f(t)}H{f(t)}V{f(b)}H{f(W)}",
                   f"M{f(t)} {f(m)}H{f(W*0.92)}"]

    if ch in ("P", "R"):
        W = 0.64 * H
        p = 0.56 * H
        r = (p - t) / 2
        cx = W - t - r
        d = [f"M{f(t)} {f(H+o)}V{f(t)}H{f(cx)}A{f(r)} {f(r)} 0 0 1 {f(cx)} {f(p)}H{f(t)}"]
        if ch == "R":
            W = 0.68 * H
            d.append(f"M{f(cx-0.05*H)} {f(p)}L{f(W-t)} {f(H+o*0.4)}")
        return W, d

    if ch == "A":
        W = 0.8 * H
        apex = -0.12 * H
        # extend legs below the baseline along the same slope
        k = (H + o - apex) / (H - apex)
        x0 = W / 2 - (W / 2 - t) * k
        x1 = W / 2 + (W / 2 - t) * k
        bar = 0.66 * H
        frac = (bar - apex) / (H - apex)
        bx0 = W / 2 - (W / 2 - t) * frac
        bx1 = W / 2 + (W / 2 - t) * frac
        return W, [f"M{f(x0)} {f(H+o)}L{f(W/2)} {f(apex)}L{f(x1)} {f(H+o)}",
                   f"M{f(bx0)} {f(bar)}H{f(bx1)}"]

    if ch == "N":
        W = 0.74 * H
        return W, [f"M{f(t)} {f(H+o)}V{f(-o*0.2)}L{f(W-t)} {f(H+o*0.2)}V{f(-o)}"]

    if ch == "W":
        W = 1.06 * H
        q = W / 4
        return W, [f"M{f(t*0.6)} {f(-o)}L{f(q)} {f(H+o*0.25)}L{f(2*q)} {f(-o*0.25)}"
                   f"L{f(3*q)} {f(H+o*0.25)}L{f(W-t*0.6)} {f(-o)}"]

    if ch == "O":
        W = 0.98 * H
        rx, ry = (W - s) / 2, (H - s) / 2
        cx = W / 2
        return W, [f"M{f(cx-rx)} {f(m)}A{f(rx)} {f(ry)} 0 1 1 {f(cx+rx)} {f(m)}"
                   f"A{f(rx)} {f(ry)} 0 1 1 {f(cx-rx)} {f(m)}Z"]

    if ch == "G":
        W = 0.94 * H
        rx, ry = (W - s) / 2, (H - s) / 2
        cx = W / 2
        a = math.radians(-42)
        sx, sy = cx + rx * math.cos(a), m + ry * math.sin(a)
        return W, [f"M{f(sx)} {f(sy)}A{f(rx)} {f(ry)} 0 1 0 {f(cx+rx)} {f(m+0.02*H)}"
                   f"V{f(m)}H{f(cx+0.04*H)}"]

    if ch == "S":
        W = 0.66 * H
        rx = (W - s) / 2
        ry = (b - t) / 4
        cx = W / 2
        c1, c2 = t + ry, b - ry
        a1 = math.radians(-28)
        a2 = math.radians(152)
        p1 = (cx + rx * math.cos(a1), c1 + ry * math.sin(a1))
        p2 = (cx + rx * math.cos(a2), c2 + ry * math.sin(a2))
        return W, [f"M{f(p1[0])} {f(p1[1])}A{f(rx)} {f(ry)} 0 1 0 {f(cx)} {f(m)}"
                   f"A{f(rx)} {f(ry)} 0 1 1 {f(p2[0])} {f(p2[1])}"]

    raise ValueError(ch)


# optical side bearings (fraction of H) to even out spacing
BEAR = {"T": (-0.02, -0.02), "A": (-0.03, -0.03), "W": (-0.02, -0.02),
        "O": (0.01, 0.01), "G": (0.01, 0.0), "S": (0.0, 0.0)}


def word(text, H, s, track, x0=0.0, y0=0.0, cid="c"):
    """Lay out a word; returns (width, svg group string)."""
    parts, x = [], x0
    chars = [c for c in text]
    for i, ch in enumerate(chars):
        if ch == " ":
            x += 0.62 * H
            continue
        lb, rb = BEAR.get(ch, (0, 0))
        x += lb * H
        w, ds = glyph(ch, H, s)
        for d in ds:
            parts.append(f'<path transform="translate({f(x)} {f(y0)})" d="{d}"/>')
        x += w + rb * H
        if i < len(chars) - 1 and chars[i + 1] != " ":
            x += track * H
    width = x - x0
    return width, parts


def stroke_group(parts, color, s, clip):
    return (f'<g fill="none" stroke="{color}" stroke-width="{f(s)}" '
            f'stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="10" '
            f'clip-path="url(#{clip})">' + "".join(parts) + "</g>")


def monogram_tile(size, tile, ink, idp, H_frac=0.3, s_frac=0.075, radius=0.22):
    """Rounded-square tile with the TSG monogram centred inside."""
    H = size * H_frac
    s = size * s_frac
    w, _ = word("TSG", H, s, 0.17)
    x0 = (size - w) / 2
    y0 = (size - H) / 2
    _, parts = word("TSG", H, s, 0.17, x0, y0)
    clip = f'<clipPath id="{idp}m"><rect x="0" y="{f(y0)}" width="{f(size)}" height="{f(H)}"/></clipPath>'
    rect = f'<rect width="{f(size)}" height="{f(size)}" rx="{f(size*radius)}" fill="{tile}"/>'
    return clip, rect + stroke_group(parts, ink, s, f"{idp}m")


def svg(w, h, body, defs, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(w)} {f(h)}" '
            f'width="{f(w)}" height="{f(h)}" role="img" aria-labelledby="t">'
            f'<title id="t">{title}</title><defs>{defs}</defs>{body}</svg>\n')


def horizontal(tile, tile_ink, text_ink, idp):
    T = 64                       # tile size
    clip_m, tile_svg = monogram_tile(T, tile, tile_ink, idp)
    H, gap = 17, 20               # wordmark cap height, tile→text gap
    y0 = (T - H) / 2
    s1, s2 = 3.3, 1.9             # TSG weight, GROWTH PARTNERS weight
    w1, p1 = word("TSG", H, s1, 0.16, T + gap, y0)
    w2, p2 = word("GROWTH PARTNERS", H, s2, 0.2, T + gap + w1 + 0.5 * H, y0)
    total = T + gap + w1 + 0.5 * H + w2 + 2
    clip_w = (f'<clipPath id="{idp}w"><rect x="{T}" y="{f(y0)}" '
              f'width="{f(total)}" height="{H}"/></clipPath>')
    body = (tile_svg + stroke_group(p1, text_ink, s1, f"{idp}w")
            + stroke_group(p2, text_ink, s2, f"{idp}w"))
    return svg(total, T, body, clip_m + clip_w, "TSG Growth Partners")


def main():
    os.makedirs(OUT, exist_ok=True)
    files = {
        "tsg-logo-horizontal-dark.svg": horizontal(NAVY, WHITE, INK, "a"),
        "tsg-logo-horizontal-light.svg": horizontal(WHITE, NAVY, WHITE, "b"),
    }
    for name, tile, ink in [("tsg-monogram.svg", NAVY, WHITE),
                            ("tsg-monogram-light.svg", WHITE, NAVY)]:
        clip, body = monogram_tile(128, tile, ink, "m")
        files[name] = svg(128, 128, body, clip, "TSG Growth Partners monogram")
    # Favicon: larger letters and heavier stroke so it holds up at 16px.
    clip, body = monogram_tile(32, NAVY, WHITE, "f", H_frac=0.3, s_frac=0.09, radius=0.2)
    files["favicon.svg"] = svg(32, 32, body, clip, "TSG")

    for name, content in files.items():
        with open(os.path.join(OUT, name), "w") as fh:
            fh.write(content)
        print("wrote", name)


if __name__ == "__main__":
    main()
