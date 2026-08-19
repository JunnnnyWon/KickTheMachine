from __future__ import annotations

from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
SOURCE = REPO / "artifacts" / "asset-source" / "grok-v1"
MANIFEST_CSV = SOURCE / "metadata" / "manifest" / "asset_manifest.csv"
MANIFEST_JSON = SOURCE / "metadata" / "manifest" / "asset_manifest.json"
ATLAS_PLAN = SOURCE / "metadata" / "manifest" / "atlas_plan.json"
SELECTED = SOURCE / "selected"
PROCESSED = REPO / "artifacts" / "asset-build" / "processed"
ATLAS_BUILD = REPO / "artifacts" / "asset-build" / "atlases"
REPORTS = REPO / "artifacts" / "asset-build" / "reports"
PUBLIC_IMAGES = REPO / "public" / "assets" / "images"
LOCK_PATH = REPO / "artifacts" / "asset-build" / "asset-lock.json"
BUILD_MANIFEST = REPO / "artifacts" / "asset-build" / "asset-build-manifest.json"
