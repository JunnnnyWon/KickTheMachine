#!/usr/bin/env python3
"""Build a labelled review sheet for R2 master candidates only.

This is a review/package operation; it never writes selected runtime frames or
changes a pose, state, color, or registration.
"""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


REPO = Path(__file__).resolve().parents[2]
MASTERS = REPO / "artifacts/asset-source/art-v2-r2/masters"
OUT = REPO / "artifacts/asset-build/art-v2-r2/reports/master-contact-sheet.png"
LEDGER = REPO / "artifacts/asset-source/art-v2-r2/generation-ledger.json"


def main() -> None:
    files = sorted(MASTERS.glob("*.png"))
    if not files:
        raise SystemExit("no R2 masters found")
    ledger = json.loads(LEDGER.read_text(encoding="utf-8"))
    provenance = {
        (REPO / entry["sourceFile"]).resolve(): entry for entry in ledger["entries"]
    }
    cell_w, cell_h = 640, 448
    columns = 2
    rows = (len(files) + columns - 1) // columns
    sheet = Image.new("RGB", (cell_w * columns, cell_h * rows), "#141B2D")
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 20)
    except OSError:
        font = ImageFont.load_default()
    for index, path in enumerate(files):
        image = Image.open(path).convert("RGB")
        image.thumbnail((cell_w - 24, cell_h - 82), Image.Resampling.LANCZOS)
        x = (index % columns) * cell_w + (cell_w - image.width) // 2
        y = (index // columns) * cell_h + 12
        sheet.paste(image, (x, y))
        draw.text(
            ((index % columns) * cell_w + 12, (index // columns) * cell_h + cell_h - 56),
            path.stem,
            fill="#FFF3D6",
            font=font,
        )
        entry = provenance.get(path.resolve())
        status = entry["qaStatus"] if entry else "UNRECORDED"
        provider = entry["provider"] if entry else "unknown"
        status_color = {
            "PENDING_HUMAN_REVIEW": "#4DE2C5",
            "REJECTED_DRAFT": "#FF5A5F",
            "BLOCKED_QUALITY": "#FFD447",
        }.get(status, "#FFF3D6")
        draw.text(
            ((index % columns) * cell_w + 12, (index // columns) * cell_h + cell_h - 30),
            f"{provider} · {status}",
            fill=status_color,
            font=font,
        )
    OUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUT, format="PNG", optimize=False)
    print(OUT)


if __name__ == "__main__":
    main()
