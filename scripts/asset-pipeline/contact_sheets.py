#!/usr/bin/env python3
from __future__ import annotations

import csv
import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from paths import MANIFEST_CSV, PROCESSED, REPORTS

FONT_CANDIDATES = [
    "/System/Library/Fonts/Supplemental/Arial.ttf",
    "/Library/Fonts/Arial Unicode.ttf",
    "/System/Library/Fonts/AppleSDGothicNeo.ttc",
]


def font() -> ImageFont.ImageFont:
    path = next((p for p in FONT_CANDIDATES if Path(p).exists()), None)
    return ImageFont.truetype(path, 16) if path else ImageFont.load_default()


def sheet_for(items: list[tuple[dict, Path]], out: Path, cols: int = 6) -> None:
    f = font()
    cell_w, cell_h = 220, 220
    rows_n = (len(items) + cols - 1) // cols
    canvas = Image.new("RGB", (cols * cell_w, max(1, rows_n) * cell_h), (245, 247, 250))
    d = ImageDraw.Draw(canvas)
    for i, (row, path) in enumerate(items):
        x = (i % cols) * cell_w
        y = (i // cols) * cell_h
        im = Image.open(path).convert("RGBA")
        scale = min(160 / im.width, 150 / im.height, 1)
        im = im.resize(
            (max(1, round(im.width * scale)), max(1, round(im.height * scale))),
            Image.Resampling.LANCZOS,
        )
        checker = Image.new("RGB", (180, 160), (230, 230, 230))
        cd = ImageDraw.Draw(checker)
        for yy in range(0, 160, 16):
            for xx in range(0, 180, 16):
                if ((xx // 16) + (yy // 16)) % 2:
                    cd.rectangle((xx, yy, xx + 15, yy + 15), fill=(250, 250, 250))
        px = x + 20 + (180 - im.width) // 2
        py = y + 10 + (160 - im.height) // 2
        canvas.paste(checker, (x + 20, y + 10))
        canvas.paste(im, (px, py), im)
        d.text((x + 10, y + 177), row["asset_id"], font=f, fill=(31, 41, 55))
        d.text(
            (x + 10, y + 199),
            f"{row['final_width']}×{row['final_height']}",
            font=f,
            fill=(90, 100, 115),
        )
    out.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out)
    print(out)


def main() -> None:
    # paths.py consumes these flags before import; argparse keeps the command
    # self-documenting and rejects accidental positional inputs cleanly.
    ap = argparse.ArgumentParser()
    ap.add_argument("--asset-version")
    ap.add_argument("--build-root")
    ap.parse_args()
    rows = list(csv.DictReader(MANIFEST_CSV.open(encoding="utf-8-sig")))
    groups: dict[str, list[tuple[dict, Path]]] = {}
    player_states: dict[str, list[tuple[dict, Path]]] = {}
    for r in rows:
        if r["required"].lower() != "true":
            continue
        p = PROCESSED / f"{r['asset_id']}.png"
        if not p.exists():
            continue
        groups.setdefault(r["group"], []).append((r, p))
        if r["group"] == "player":
            state = r["asset_id"].split("-")[1]
            player_states.setdefault(state, []).append((r, p))
    out = REPORTS / "contact-sheets"
    for group, items in groups.items():
        sheet_for(items, out / f"{group}.png")
    for state, items in player_states.items():
        sheet_for(items, out / f"player-{state}.png", cols=min(8, len(items)))


if __name__ == "__main__":
    main()
