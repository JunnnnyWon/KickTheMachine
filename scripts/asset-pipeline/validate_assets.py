#!/usr/bin/env python3
from __future__ import annotations

import csv
import json
import re
from pathlib import Path

from PIL import Image

from paths import MANIFEST_CSV, PROCESSED, REPORTS

NAME_RE = re.compile(r"^[a-z0-9-]+$")


def ahash(im: Image.Image, size: int = 8) -> int:
    g = im.convert("L").resize((size, size))
    vals = list(g.tobytes())
    avg = sum(vals) / len(vals)
    return sum((1 << i) for i, v in enumerate(vals) if v >= avg)


def hamming(a: int, b: int) -> int:
    return (a ^ b).bit_count()


def halo_ratio(im: Image.Image) -> float:
    pix = im.load()
    w, h = im.size
    edge = 0
    bad = 0
    for y in range(h):
        for x in range(w):
            r, g, b, a = pix[x, y]
            if a <= 8:
                continue
            neighbor_clear = False
            for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if nx < 0 or ny < 0 or nx >= w or ny >= h:
                    continue
                if pix[nx, ny][3] <= 8:
                    neighbor_clear = True
                    break
            if not neighbor_clear:
                continue
            edge += 1
            if g > max(r, b) + 24:
                bad += 1
    return 0.0 if edge == 0 else bad / edge


def transparent_rgb_dirty(im: Image.Image) -> int:
    pix = im.load()
    dirty = 0
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = pix[x, y]
            if a == 0 and (r or g or b):
                dirty += 1
    return dirty


def main() -> None:
    rows = list(csv.DictReader(MANIFEST_CSV.open(encoding="utf-8-sig")))
    errors: list[str] = []
    warnings: list[str] = []
    hashes: dict[str, int] = {}
    info = []
    seen: set[str] = set()
    for r in rows:
        aid = r["asset_id"]
        if aid in seen:
            errors.append(f"duplicate asset_id: {aid}")
        seen.add(aid)
        if not NAME_RE.match(aid):
            errors.append(f"bad asset id: {aid}")
        p = PROCESSED / f"{aid}.png"
        if not p.exists():
            if r["required"].lower() == "true":
                errors.append(f"missing required processed asset: {aid}")
            continue
        im = Image.open(p)
        target = (int(r["final_width"]), int(r["final_height"]))
        if im.size != target:
            errors.append(f"{aid}: size {im.size} != {target}")
        if r["atlas"] != "background":
            if im.mode != "RGBA":
                errors.append(f"{aid}: expected RGBA, got {im.mode}")
            else:
                a = im.getchannel("A")
                if a.getbbox() is None:
                    errors.append(f"{aid}: fully transparent")
                dirty = transparent_rgb_dirty(im)
                if dirty:
                    errors.append(f"{aid}: transparent RGB dirty {dirty}")
                ratio = halo_ratio(im)
                if ratio > 0.002:
                    msg = f"{aid}: green halo ratio {ratio:.4f} > 0.002"
                    if r["required"].lower() == "true":
                        errors.append(msg)
                    else:
                        warnings.append(msg)
        hashes[aid] = ahash(im)
        info.append({"asset_id": aid, "size": list(im.size), "mode": im.mode, "bytes": p.stat().st_size})

    snack_ids = [r["asset_id"] for r in rows if r["group"] == "snack" and r["asset_id"] in hashes]
    for i, a in enumerate(snack_ids):
        for b in snack_ids[i + 1 :]:
            if hamming(hashes[a], hashes[b]) < 6:
                warnings.append(f"snack silhouettes may be too similar: {a} / {b}")

    player_ids = [r["asset_id"] for r in rows if r["group"] == "player" and r["required"].lower() == "true" and r["asset_id"] in hashes]
    bottoms = []
    for aid in player_ids:
        im = Image.open(PROCESSED / f"{aid}.png").convert("RGBA")
        bbox = im.getchannel("A").point(lambda v: 255 if v > 16 else 0).getbbox()
        if bbox:
            bottoms.append((aid, bbox[3]))
    if bottoms:
        med = sorted(v for _, v in bottoms)[len(bottoms) // 2]
        for aid, v in bottoms:
            if abs(v - med) > 2:
                warnings.append(f"{aid}: feet baseline differs by {v - med:+d}px from median {med}")

    REPORTS.mkdir(parents=True, exist_ok=True)
    result = {"ok": not errors, "errors": errors, "warnings": warnings, "assets": info}
    (REPORTS / "asset-validation.json").write_text(
        json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(json.dumps({"ok": result["ok"], "errors": len(errors), "warnings": len(warnings)}))
    if errors:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
