#!/usr/bin/env python3
from __future__ import annotations

import csv
import hashlib
import json
import shutil
import sys
import argparse
from pathlib import Path

from PIL import Image

from paths import (
    ATLAS_BUILD,
    ATLAS_PLAN,
    BUILD_MANIFEST,
    MANIFEST_CSV,
    PROCESSED,
    PUBLIC_IMAGES,
    REPO,
    ASSET_VERSION,
    PUBLISH,
)

OPTIONAL_RUNTIME = {"player-bag-low", "player-bag-mid", "player-bag-full"}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    h.update(path.read_bytes())
    return h.hexdigest()


def pack(items: list[tuple[str, Image.Image, str, int]], max_w: int, max_h: int, padding: int):
    items = sorted(items, key=lambda x: x[0])
    x = y = padding
    row_h = 0
    placed = []
    for name, im, key, _ in items:
        if x + im.width + padding > max_w:
            x = padding
            y += row_h + padding
            row_h = 0
        if y + im.height + padding > max_h:
            raise RuntimeError(f"Atlas overflow at {name}")
        placed.append((name, im, key, x, y))
        x += im.width + padding
        row_h = max(row_h, im.height)
    used_w = max((px + im.width + padding for _, im, _, px, _py in placed), default=1)
    used_h = max((py + im.height + padding for _, im, _, _px, py in placed), default=1)
    cw = 1
    while cw < used_w:
        cw *= 2
    ch = 1
    while ch < used_h:
        ch *= 2
    if cw > max_w or ch > max_h:
        raise RuntimeError(f"Atlas exceeds max {cw}x{ch} > {max_w}x{max_h}")
    return placed, cw, ch


def extrude(canvas: Image.Image, im: Image.Image, x: int, y: int, pad: int) -> None:
    w, h = im.size
    left = im.crop((0, 0, 1, h))
    right = im.crop((w - 1, 0, w, h))
    top = im.crop((0, 0, w, 1))
    bottom = im.crop((0, h - 1, w, h))
    tl = im.crop((0, 0, 1, 1))
    tr = im.crop((w - 1, 0, w, 1))
    bl = im.crop((0, h - 1, 1, h))
    br = im.crop((w - 1, h - 1, w, h))
    for i in range(1, pad + 1):
        if x - i >= 0:
            canvas.paste(left, (x - i, y))
        if x + w + i - 1 < canvas.width:
            canvas.paste(right, (x + w + i - 1, y))
        if y - i >= 0:
            canvas.paste(top, (x, y - i))
        if y + h + i - 1 < canvas.height:
            canvas.paste(bottom, (x, y + h + i - 1))
        if x - i >= 0 and y - i >= 0:
            canvas.paste(tl, (x - i, y - i))
        if x + w + i - 1 < canvas.width and y - i >= 0:
            canvas.paste(tr, (x + w + i - 1, y - i))
        if x - i >= 0 and y + h + i - 1 < canvas.height:
            canvas.paste(bl, (x - i, y + h + i - 1))
        if x + w + i - 1 < canvas.width and y + h + i - 1 < canvas.height:
            canvas.paste(br, (x + w + i - 1, y + h + i - 1))


def pivot_for(name: str) -> dict[str, float]:
    if name.startswith(("player-", "machine-", "obstacle-", "shutter-", "exit-")):
        return {"x": 0.5, "y": 1.0}
    return {"x": 0.5, "y": 0.5}


def write_json(path: Path, data: dict) -> None:
    path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def report_path(path: Path) -> str:
    """Render repo-relative paths while permitting an external staging root."""

    try:
        return str(path.relative_to(REPO)).replace("\\", "/")
    except ValueError:
        return str(path).replace("\\", "/")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--asset-version")
    ap.add_argument("--build-root")
    ap.add_argument("--publish", action="store_true")
    args = ap.parse_args()
    publish = PUBLISH or args.publish
    if publish and ASSET_VERSION.startswith("art-v2"):
        lock_path = BUILD_MANIFEST.parent / "asset-lock.json"
        if not lock_path.exists():
            raise SystemExit(
                f"REFUSING publish for {ASSET_VERSION}: asset-lock.json is missing; human approval is required"
            )
        lock = json.loads(lock_path.read_text(encoding="utf-8"))
        status = lock.get("humanApproval", {}).get("status")
        if status != "APPROVED":
            raise SystemExit(
                f"REFUSING publish for {ASSET_VERSION}: humanApproval.status={status!r}; staging only"
            )
    ATLAS_BUILD.mkdir(parents=True, exist_ok=True)
    plan = json.loads(ATLAS_PLAN.read_text(encoding="utf-8"))
    rows = list(csv.DictReader(MANIFEST_CSV.open(encoding="utf-8-sig")))
    outputs = []
    for atlas, cfg in plan.items():
        items = []
        for r in rows:
            if r["atlas"] != atlas:
                continue
            if r["required"].lower() != "true":
                continue
            if r["asset_id"] in OPTIONAL_RUNTIME:
                continue
            p = PROCESSED / f"{r['asset_id']}.png"
            if not p.exists():
                raise SystemExit(f"MISSING processed {p}")
            items.append(
                (r["asset_id"], Image.open(p).convert("RGBA"), r["phaser_key"], int(r["final_width"]))
            )
        padding = int(cfg["padding"])
        placed, w, h = pack(items, cfg["max_size"][0], cfg["max_size"][1], padding)
        canvas = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        frames = {}
        for name, im, key, x, y in [(n, i, k, x, y) for n, i, k, x, y in placed]:
            extrude(canvas, im, x, y, padding)
            canvas.alpha_composite(im, (x, y))
            frames[key] = {
                "frame": {"x": x, "y": y, "w": im.width, "h": im.height},
                "rotated": False,
                "trimmed": False,
                "spriteSourceSize": {"x": 0, "y": 0, "w": im.width, "h": im.height},
                "sourceSize": {"w": im.width, "h": im.height},
                "pivot": pivot_for(name),
            }
        stem = Path(cfg["output_image"]).stem
        img_path = ATLAS_BUILD / f"{stem}.webp"
        json_path = ATLAS_BUILD / f"{stem}.json"
        canvas.save(img_path, "WEBP", lossless=True, method=6)
        atlas_json = {
            "frames": frames,
            "meta": {
                "app": "KTM Art Asset Pipeline",
                "version": ASSET_VERSION,
                "image": img_path.name,
                "format": "RGBA8888",
                "size": {"w": w, "h": h},
                "scale": "1",
            },
        }
        write_json(json_path, atlas_json)
        dest_dir = PUBLIC_IMAGES / ("player" if atlas == "player" else atlas if atlas != "world" else "world")
        if atlas == "ui":
            dest_dir = PUBLIC_IMAGES / "ui"
        elif atlas == "vfx":
            dest_dir = PUBLIC_IMAGES / "vfx"
        elif atlas == "player":
            dest_dir = PUBLIC_IMAGES / "player"
        else:
            dest_dir = PUBLIC_IMAGES / "world"
        if publish:
            dest_dir.mkdir(parents=True, exist_ok=True)
            shutil.copy2(img_path, dest_dir / img_path.name)
            shutil.copy2(json_path, dest_dir / json_path.name)
        print(f"BUILT {atlas}: {w}x{h}, {len(items)} frames")
        outputs.append(
            {
                "path": report_path((dest_dir if publish else ATLAS_BUILD) / img_path.name),
                "sha256": sha256_file(img_path),
                "bytes": img_path.stat().st_size,
                "width": w,
                "height": h,
                "frames": len(items),
            }
        )
        outputs.append(
            {
                "path": report_path((dest_dir if publish else ATLAS_BUILD) / json_path.name),
                "sha256": sha256_file(json_path),
                "bytes": json_path.stat().st_size,
            }
        )

    bg_out = ATLAS_BUILD / "background"
    bg_pub = PUBLIC_IMAGES / "background"
    bg_out.mkdir(parents=True, exist_ok=True)
    bg_pub.mkdir(parents=True, exist_ok=True)
    for name in ("far", "mid", "near"):
        src = PROCESSED / f"background-{name}.png"
        if not src.exists():
            raise SystemExit(f"MISSING {src}")
        dest = bg_out / f"bg-{name}.webp"
        source = Image.open(src)
        mode = "RGB" if name == "far" else "RGBA"
        source.convert(mode).save(dest, "WEBP", quality=82, method=6)
        if publish:
            bg_pub.mkdir(parents=True, exist_ok=True)
            shutil.copy2(dest, bg_pub / dest.name)
        outputs.append(
            {
                "path": report_path((bg_pub if publish else bg_out) / dest.name),
                "sha256": sha256_file(dest),
                "bytes": dest.stat().st_size,
                "width": 2048,
                "height": 720,
            }
        )
        print(f"BUILT background bg-{name}.webp")

    for leftover in (
        PUBLIC_IMAGES / "player" / "player-atlas.png",
        PUBLIC_IMAGES / "world" / "world-atlas.png",
        PUBLIC_IMAGES / "ui" / "ui-atlas.png",
        PUBLIC_IMAGES / "vfx" / "vfx-atlas.png",
        PUBLIC_IMAGES / "background" / "bg-far.png",
        PUBLIC_IMAGES / "background" / "bg-mid.png",
        PUBLIC_IMAGES / "background" / "bg-near.png",
    ):
        if publish and leftover.exists():
            leftover.unlink()

    py_ver = sys.version.split()[0]
    import PIL

    script = Path(__file__).resolve()
    BUILD_MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    write_json(
        BUILD_MANIFEST,
        {
            "assetVersion": ASSET_VERSION,
            "sourceLockSha256": sha256_file(REPO / f"artifacts/asset-source/{ASSET_VERSION}/checksums-source.sha256"),
            "published": publish,
            "tools": {
                "python": py_ver,
                "pillow": PIL.__version__,
                "atlasBuilder": sha256_file(script),
            },
            "outputs": outputs,
        },
    )


if __name__ == "__main__":
    main()
