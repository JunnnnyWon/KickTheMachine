from __future__ import annotations

import os
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]


def _flag_value(flag: str, default: str) -> str:
    for index, value in enumerate(sys.argv):
        if value == flag and index + 1 < len(sys.argv):
            return sys.argv[index + 1]
        if value.startswith(f"{flag}="):
            return value.split("=", 1)[1]
    return default


ASSET_VERSION = os.environ.get("KTM_ASSET_VERSION", _flag_value("--asset-version", "art-v2"))
BUILD_ROOT = Path(
    os.environ.get(
        "KTM_ASSET_BUILD_ROOT",
        _flag_value("--build-root", str(REPO / "artifacts" / "asset-build")),
    )
)
if not BUILD_ROOT.is_absolute():
    BUILD_ROOT = REPO / BUILD_ROOT

SOURCE = REPO / "artifacts" / "asset-source" / ASSET_VERSION
MANIFEST_CSV = SOURCE / "metadata" / "manifest" / "asset_manifest.csv"
MANIFEST_JSON = SOURCE / "metadata" / "manifest" / "asset_manifest.json"
ATLAS_PLAN = SOURCE / "metadata" / "manifest" / "atlas_plan.json"
SELECTED = SOURCE / "selected"
PROCESSED = BUILD_ROOT / "processed"
ATLAS_BUILD = BUILD_ROOT / "atlases"
REPORTS = BUILD_ROOT / "reports"
PUBLIC_IMAGES = REPO / "public" / "assets" / "images"
LOCK_PATH = BUILD_ROOT / "asset-lock.json"
BUILD_MANIFEST = BUILD_ROOT / "asset-build-manifest.json"
PUBLISH = "--publish" in sys.argv or os.environ.get("KTM_ASSET_PUBLISH") == "1"
