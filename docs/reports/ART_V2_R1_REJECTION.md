# Art V2 R1 rejection record

Status: **REJECTED**  
Decision: KTM-060  
Date: 2026-08-21  
Approval authority: human review required (not stamped by Codex)

The `art-v2` candidate is retained as an immutable diagnostic reference only.
It is not promoted to R2 and is not eligible for another public publish.

## Frozen R1 references

| Reference                                                            | SHA-256                                                            |
| -------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `artifacts/asset-source/art-v2/generation-ledger.json`               | `df39194f689443ef64e7f9ac212d8699f2dff7e3089fbbfc3ff8e024e46955e8` |
| `artifacts/asset-source/art-v2/metadata/manifest/asset_manifest.csv` | `52daaf55b0ff57b2f29f4b57e244d0eb5bd389b703307145c89d42e3f5737362` |
| `artifacts/asset-build/art-v2/asset-build-manifest.json`             | `778f80ccc2fd6a4458d87c623adce5faf615f428d18cfc33dcf5bc2e8075080e` |
| `artifacts/asset-build/art-v2/atlases/player-atlas.webp`             | `a3d2edb6472f15a47cefcc2c89b634f786840c970ab48639526e49c4d3734635` |
| `artifacts/asset-build/art-v2/reports/contact-sheets/player.png`     | `041cab68eaea23031165f4884542e5c930623402e103c4753519b77cdf737ef6` |
| `artifacts/asset-build/art-v2/reports/contact-sheets/background.png` | `8e9cf570dd31a01f98f4e0770a892df0d654dee9d0491d0921edcc17f351a295` |
| `artifacts/baseline/art-v2/visual-baseline.json`                     | `dc11bfe6596532cd90b400978c5ffa7c9a8ce0d087890b34b3485fb72d68904f` |
| `artifacts/baseline/first-play.json`                                 | `329c236e300c4d67e3f396b1b9ad31e37c917bf28da877cbd469bba5aa6804eb` |
| `artifacts/baseline/runtime-counters.json`                           | `ad86642bdd5369210c15a866af70d07fb263b5bb6f95137fd3a62634df05f1e2` |

## Rejection findings

- Player motion families contain exact and near-identical frames; run 0–3 are repeated as 4–7 and kick/caught/win contain repeated poses.
- The generation ledger labels local PIL derivatives as direct provider outputs, so provenance is not trustworthy for release.
- The near background is too opaque and obscures the far/mid depth stack; state variants change registration.
- Existing full-AABB obstacle overlap makes a cart/sign jump fail even at the optimal jump time.
- Runtime visual baselines are diagnostic captures, not human approval.

## R2 isolation rule

R2 uses `artifacts/asset-source/art-v2-r2/` and
`artifacts/asset-build/art-v2-r2/`. Required rows remain blocked until the
Banli-first master and run/kick pilot gates are approved. No R1 image is copied
into `selected/`, no local pose synthesis is allowed, and `public/assets` stays
unchanged.
