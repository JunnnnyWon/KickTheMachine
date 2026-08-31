#!/usr/bin/env python3
"""Retired Art V2 R1 generator.

R1 used local PIL pose/state synthesis and was rejected.  Keeping a fail-fast
entry point prevents accidental regeneration while preserving the already
frozen R1 source/build artifacts.  R2 assets must be produced by the Banli
first/imagegen fallback workflow and then passed through the packaging tools.
"""

raise SystemExit(
    "R1 Art V2 generator is retired (R1 REJECTED); use provider outputs under "
    "artifacts/asset-source/art-v2-r2/"
)
