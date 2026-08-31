#!/usr/bin/env python3
from __future__ import annotations

import argparse
import csv
import math
from pathlib import Path

from PIL import Image

from paths import MANIFEST_CSV, PROCESSED, SELECTED

CHROMA = (0, 255, 0)


def sample_chroma(im: Image.Image) -> tuple[int, int, int]:
    rgb = im.convert("RGB")
    w, h = rgb.size
    pts = [
        (2, 2),
        (w - 3, 2),
        (2, h - 3),
        (w - 3, h - 3),
        (w // 2, 2),
        (w // 2, h - 3),
        (2, h // 2),
        (w - 3, h // 2),
    ]
    cols = [rgb.getpixel(p) for p in pts]
    greens = [c for c in cols if c[1] > 120 and c[1] > c[0] + 40 and c[1] > c[2] + 20]
    if len(greens) >= 4:
        return tuple(sum(c[i] for c in greens) // len(greens) for i in range(3))
    return CHROMA


def chroma_alpha(im: Image.Image, near: float = 64.0, far: float = 160.0) -> Image.Image:
    key = sample_chroma(im)
    rgba = im.convert("RGBA")
    pix = rgba.load()
    for y in range(rgba.height):
        for x in range(rgba.width):
            r, g, b, a = pix[x, y]
            d = math.sqrt((r - key[0]) ** 2 + (g - key[1]) ** 2 + (b - key[2]) ** 2)
            if d <= near:
                na = 0
            elif d >= far:
                na = a
            else:
                na = int(a * (d - near) / (far - near))
            if na == 0:
                pix[x, y] = (0, 0, 0, 0)
                continue
            if g > max(r, b) + 24:
                g = max(r, b)
            pix[x, y] = (r, g, b, na)
    return rgba


def despill_edge(im: Image.Image) -> Image.Image:
    pix = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = pix[x, y]
            if a <= 8 or g <= max(r, b) + 24:
                continue
            fringe = x == 0 or y == 0 or x == w - 1 or y == h - 1
            if not fringe:
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < w and 0 <= ny < h and pix[nx, ny][3] <= 8:
                        fringe = True
                        break
            if fringe:
                pix[x, y] = (r, max(r, b), b, a)
    return im


def trim_alpha(im: Image.Image) -> Image.Image:
    a = im.getchannel("A")
    bbox = a.point(lambda v: 255 if v > 8 else 0).getbbox()
    return im.crop(bbox) if bbox else im


def fit_canvas(im: Image.Image, w: int, h: int, anchor: str) -> Image.Image:
    side = 4 if w >= 64 else 2
    foot = 2
    max_w = max(1, w - 2 * side)
    max_h = max(1, h - foot - 2)
    scale = min(max_w / im.width, max_h / im.height, 1.0)
    nw = max(1, round(im.width * scale))
    nh = max(1, round(im.height * scale))
    if (nw, nh) != im.size:
        im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    x = (w - nw) // 2
    if anchor == "center":
        y = (h - nh) // 2
    else:
        y = h - foot - nh
        if y < 0:
            y = 0
    canvas.alpha_composite(im, (x, y))
    return canvas


def center_crop_background(im: Image.Image, w: int, h: int, preserve_alpha: bool = False) -> Image.Image:
    im = im.convert("RGBA" if preserve_alpha else "RGB")
    scale = max(w / im.width, h / im.height)
    nw = round(im.width * scale)
    nh = round(im.height * scale)
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    left = (nw - w) // 2
    top = (nh - h) // 2
    return im.crop((left, top, left + w, top + h))


def preserve_full_canvas(im: Image.Image, w: int, h: int) -> Image.Image:
    """Resize/crop without alpha trimming or changing registration."""

    im = im.convert("RGBA")
    if im.size == (w, h):
        return im
    scale = max(w / im.width, h / im.height)
    nw, nh = round(im.width * scale), round(im.height * scale)
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    left, top = max(0, (nw - w) // 2), max(0, (nh - h) // 2)
    return im.crop((left, top, left + w, top + h))


def edge_blend_tile(im: Image.Image, blend: int = 96) -> Image.Image:
    has_alpha = "A" in im.getbands()
    im = im.convert("RGBA" if has_alpha else "RGB")
    source = im.copy()
    px = im.load()
    src = source.load()
    w, h = im.size
    blend = min(blend, w // 4)
    # Blend mirrored edge pairs toward the same seam value.  The first and
    # last columns become byte-identical, while the blend falls back to the
    # original art before the 96px safety window ends.  This is deterministic
    # for RGB and alpha-bearing layers alike.
    for distance in range(blend):
        t = distance / max(1, blend - 1)
        left_x = distance
        right_x = w - 1 - distance
        for y in range(h):
            left = src[left_x, y]
            right = src[right_x, y]
            average = tuple(round((left[i] + right[i]) / 2) for i in range(4 if has_alpha else 3))
            left_mix = tuple(round((1 - t) * average[i] + t * left[i]) for i in range(4 if has_alpha else 3))
            right_mix = tuple(round((1 - t) * average[i] + t * right[i]) for i in range(4 if has_alpha else 3))
            if has_alpha:
                px[left_x, y] = left_mix
                px[right_x, y] = right_mix
            else:
                px[left_x, y] = left_mix
                px[right_x, y] = right_mix
    return im


def save_png(im: Image.Image, path: Path) -> None:
    clean = Image.frombytes(im.mode, im.size, im.tobytes())
    path.parent.mkdir(parents=True, exist_ok=True)
    clean.save(path, format="PNG", optimize=False, compress_level=9)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--asset")
    ap.add_argument("--no-tile-blend", action="store_true")
    ap.add_argument("--asset-version")
    ap.add_argument("--build-root")
    ap.add_argument("--publish", action="store_true")
    args = ap.parse_args()
    PROCESSED.mkdir(parents=True, exist_ok=True)
    rows = list(csv.DictReader(MANIFEST_CSV.open(encoding="utf-8-sig")))
    if args.asset:
        rows = [r for r in rows if r["asset_id"] == args.asset]
    for r in rows:
        src = SELECTED / f"{r['asset_id']}.png"
        if not src.exists():
            if r["required"].lower() == "true":
                raise SystemExit(f"MISSING {r['asset_id']}: {src}")
            continue
        im = Image.open(src)
        w, h = int(r["final_width"]), int(r["final_height"])
        mode = r.get("normalizeMode", "")
        if r["atlas"] == "background":
            preserve = r["asset_id"] in {"background-mid", "background-near"}
            out = center_crop_background(im, w, h, preserve_alpha=preserve)
            # All three parallax layers are authored as two-repeat tiles.  The
            # near layer is alpha-bearing but still receives the same edge
            # blend so camera positions at 0/2048/4096 cannot expose a seam.
            if not args.no_tile_blend:
                out = edge_blend_tile(out)
            save_png(out.convert("RGBA" if preserve else "RGB"), PROCESSED / f"{r['asset_id']}.png")
        elif mode == "preserve-full-canvas" or r["group"] == "shutter":
            out = preserve_full_canvas(chroma_alpha(im), w, h)
            save_png(out, PROCESSED / f"{r['asset_id']}.png")
        else:
            keyed = chroma_alpha(im)
            keyed = despill_edge(keyed)
            out = fit_canvas(trim_alpha(keyed), w, h, r["anchor"])
            for _ in range(3):
                out = despill_edge(out)
            save_png(out, PROCESSED / f"{r['asset_id']}.png")
        print(f"OK {r['asset_id']} -> {w}x{h}")


if __name__ == "__main__":
    main()
