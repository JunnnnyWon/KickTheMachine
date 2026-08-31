#!/usr/bin/env python3
from __future__ import annotations

import csv
import hashlib
import json
import re
from collections import defaultdict
from pathlib import Path

from PIL import Image

from paths import ASSET_VERSION, MANIFEST_CSV, PROCESSED, REPORTS, SELECTED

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


def file_sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def alpha_stats(im: Image.Image) -> tuple[float, float]:
    alpha = list(im.convert("RGBA").getchannel("A").getdata())
    if not alpha:
        return 0.0, 0.0
    return sum(alpha) / len(alpha), sum(value == 0 for value in alpha) / len(alpha)


def masked_similarity(a: Image.Image, b: Image.Image) -> tuple[float, float]:
    """Return a deterministic lightweight SSIM proxy and alpha IoU."""

    ar, br = a.convert("RGBA"), b.convert("RGBA")
    if ar.size != br.size:
        return 0.0, 0.0
    ap, bp = list(ar.getdata()), list(br.getdata())
    active_a = {i for i, px in enumerate(ap) if px[3] > 16}
    active_b = {i for i, px in enumerate(bp) if px[3] > 16}
    union = active_a | active_b
    inter = active_a & active_b
    iou = len(inter) / len(union) if union else 1.0
    if not union:
        return 1.0, iou
    mae = sum(
        sum(abs(ap[i][channel] - bp[i][channel]) for channel in range(3)) / 765
        for i in union
    ) / len(union)
    return max(0.0, 1.0 - mae), iou


def main() -> None:
    rows = list(csv.DictReader(MANIFEST_CSV.open(encoding="utf-8-sig")))
    errors: list[str] = []
    warnings: list[str] = []
    hashes: dict[str, int] = {}
    info = []
    seen: set[str] = set()
    jobs: set[str] = set()
    keys: set[str] = set()
    required = [r for r in rows if r["required"].lower() == "true"]
    if ASSET_VERSION.startswith("art-v2"):
        if len(required) != 98:
            errors.append(f"required manifest count {len(required)} != 98")
        if len(rows) - len(required) != 7:
            errors.append(f"optional manifest count {len(rows) - len(required)} != 7")
    for r in rows:
        aid = r["asset_id"]
        if aid in seen:
            errors.append(f"duplicate asset_id: {aid}")
        seen.add(aid)
        if r["job_id"] in jobs:
            errors.append(f"duplicate job_id: {r['job_id']}")
        jobs.add(r["job_id"])
        if r["phaser_key"] and r["phaser_key"] != "none":
            if r["phaser_key"] in keys:
                errors.append(f"duplicate phaser_key: {r['phaser_key']}")
            keys.add(r["phaser_key"])
        if not NAME_RE.match(aid):
            errors.append(f"bad asset id: {aid}")
        p = PROCESSED / f"{aid}.png"
        if not p.exists():
            if r["required"].lower() == "true":
                errors.append(f"missing required processed asset: {aid}")
            continue
        im = Image.open(p)
        target = (int(r["final_width"]), int(r["final_height"]))
        if ASSET_VERSION.startswith("art-v2") and r["required"].lower() == "true":
            allowed_modes = {"bottom-register", "center-register", "preserve-full-canvas"}
            if r.get("normalizeMode") not in allowed_modes:
                errors.append(f"{aid}: invalid normalizeMode {r.get('normalizeMode')!r}")
            fields = ("stateFamily", "registrationReference", "provider", "model", "promptHash", "inputHashes", "outputHash", "attempt", "qaStatus")
            if ASSET_VERSION == "art-v2-r2":
                fields += ("operation", "rawOutputHash", "normalizedOutputHash", "poseSpecHash", "derivation")
            for field in fields:
                if not r.get(field):
                    errors.append(f"{aid}: missing manifest field {field}")
            if ASSET_VERSION == "art-v2-r2":
                if r.get("operation") not in {"generate", "edit"}:
                    errors.append(f"{aid}: operation must be provider generate/edit")
                if r.get("derivation") not in {"none", "local-normalize"}:
                    errors.append(f"{aid}: forbidden local derivation {r.get('derivation')!r}")
                if r.get("provider") not in {"banli", "imagegen"}:
                    errors.append(f"{aid}: provider must be banli or imagegen")
            selected = SELECTED / f"{aid}.png"
            if selected.exists():
                selected_hash = file_sha256(selected)
                if r.get("outputHash") and r.get("outputHash") != selected_hash:
                    errors.append(f"{aid}: outputHash does not match selected source")
                if ASSET_VERSION == "art-v2-r2" and r.get("rawOutputHash") != selected_hash:
                    errors.append(f"{aid}: rawOutputHash does not match provider source")
            prompt = SELECTED.parent / "prompts" / f"{r['job_id']}_{aid}.txt"
            if not prompt.exists():
                errors.append(f"{aid}: missing prompt record {prompt.name}")
            elif r.get("promptHash") != file_sha256(prompt):
                errors.append(f"{aid}: promptHash does not match prompt record")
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
        elif ASSET_VERSION.startswith("art-v2"):
            expected_mode = "RGB" if aid == "background-far" else "RGBA"
            if im.mode != expected_mode:
                errors.append(f"{aid}: expected {expected_mode}, got {im.mode}")
            if ASSET_VERSION == "art-v2-r2" and aid in {"background-mid", "background-near"}:
                avg_alpha, transparent_ratio = alpha_stats(im)
                if aid == "background-mid":
                    if avg_alpha > 170:
                        errors.append(f"{aid}: average alpha {avg_alpha:.1f} > 170")
                    if transparent_ratio < 0.25:
                        errors.append(f"{aid}: transparent ratio {transparent_ratio:.3f} < 0.25")
                if aid == "background-near" and transparent_ratio < 0.65:
                    errors.append(f"{aid}: transparent ratio {transparent_ratio:.3f} < 0.65")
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

    if ASSET_VERSION == "art-v2-r2":
        # A frame count is not motion.  Block exact duplicates and poses whose
        # masked similarity reaches the release threshold within a motion
        # family.  Missing R2 frames remain intake blockers, so this only runs
        # once the pilot/production files actually exist.
        families: dict[str, list[str]] = defaultdict(list)
        for aid in player_ids:
            family = aid.rsplit("-", 1)[0]
            families[family].append(aid)
            im = Image.open(PROCESSED / f"{aid}.png").convert("RGBA")
            bbox = im.getchannel("A").point(lambda v: 255 if v > 16 else 0).getbbox()
            if bbox:
                height = bbox[3] - bbox[1]
                if height < 118 or height > 124:
                    errors.append(f"{aid}: alpha bbox height {height} outside 118-124px")
        for family, ids in families.items():
            for index, aid in enumerate(ids):
                first = Image.open(PROCESSED / f"{aid}.png").convert("RGBA")
                for other in ids[index + 1 :]:
                    second = Image.open(PROCESSED / f"{other}.png").convert("RGBA")
                    similarity, iou = masked_similarity(first, second)
                    if similarity >= 0.985 and iou >= 0.985:
                        errors.append(f"{family}: near-duplicate poses {aid} / {other} ({similarity:.4f}, {iou:.4f})")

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
