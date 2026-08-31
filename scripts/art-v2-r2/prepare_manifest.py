#!/usr/bin/env python3
"""Create the R2 *metadata* contract without manufacturing runtime frames.

R1 metadata is used only as an ID/key/schema reference.  No image is copied
into R2/selected and no pose is derived here; the missing required rows are an
intentional intake blocker until the human master and motion gates pass.
"""

from __future__ import annotations

import csv
import hashlib
import json
import shutil
from pathlib import Path


REPO = Path(__file__).resolve().parents[2]
R1 = REPO / "artifacts" / "asset-source" / "art-v2"
R2 = REPO / "artifacts" / "asset-source" / "art-v2-r2"
MOTION_SPEC = R2 / "metadata" / "motion-pilot-spec.json"


def canonical_hash(value: object) -> str:
    payload = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def main() -> None:
    source = R1 / "metadata" / "manifest" / "asset_manifest.csv"
    target_dir = R2 / "metadata" / "manifest"
    target_dir.mkdir(parents=True, exist_ok=True)
    rows = list(csv.DictReader(source.open(encoding="utf-8-sig", newline="")))
    motion = json.loads(MOTION_SPEC.read_text(encoding="utf-8"))
    pose_specs = {
        frame["assetId"]: frame
        for family in motion["families"].values()
        for frame in family["frames"]
    }
    extra = [
        "operation",
        "rawOutputHash",
        "normalizedOutputHash",
        "poseSpecHash",
        "derivation",
        "failureReason",
    ]
    fields = list(rows[0]) + [field for field in extra if field not in rows[0]]
    for row in rows:
        aid = row["asset_id"]
        row["selected_source"] = f"artifacts/asset-source/art-v2-r2/selected/{aid}.png"
        row["processed_path"] = f"artifacts/asset-build/art-v2-r2/processed/{aid}.png"
        row["qa_status"] = "BLOCKED_APPROVAL"
        row["qaStatus"] = "BLOCKED_APPROVAL"
        row["provider"] = "PENDING"
        row["model"] = "PENDING"
        row["promptHash"] = ""
        row["inputHashes"] = "[]"
        row["outputHash"] = ""
        row["attempt"] = "0"
        row["registrationReference"] = "R2 master approval pending; no frame generated"
        row["notes"] = "R2 metadata contract only; required frame blocked until approved master/pilot."
        row["operation"] = "pending"
        row["rawOutputHash"] = ""
        row["normalizedOutputHash"] = ""
        pose_spec = pose_specs.get(aid)
        row["poseSpecHash"] = canonical_hash(pose_spec) if pose_spec else ""
        row["derivation"] = "none"
        row["failureReason"] = "Awaiting human approval gate"
        if pose_spec:
            row["registrationReference"] = (
                f"metadata/motion-pilot-spec.json#{aid}; master and pose-board approval pending"
            )
            row["notes"] = (
                "R2 motion pose contract locked; provider frame generation remains blocked "
                "until master and pose-board approval."
            )
    with (target_dir / "asset_manifest.csv").open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
    for name in ("atlas_plan.json",):
        shutil.copy2(R1 / "metadata" / "manifest" / name, target_dir / name)
    # Keep a JSON mirror for tooling that consumes the older metadata format.
    (target_dir / "asset_manifest.json").write_text(
        json.dumps(rows, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    files = []
    for path in sorted(R2.rglob("*")):
        if not path.is_file() or path.name == "checksums-source.sha256":
            continue
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        files.append(f"{digest}  {path.relative_to(REPO).as_posix()}")
    (R2 / "checksums-source.sha256").write_text("\n".join(files) + "\n", encoding="utf-8")
    print(f"prepared R2 metadata rows={len(rows)} required={sum(r['required'].lower() == 'true' for r in rows)}")


if __name__ == "__main__":
    main()
