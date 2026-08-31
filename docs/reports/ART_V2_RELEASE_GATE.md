# ART V2 R2 LOCAL RC GATE

Version: `1.3.0` (RC not cut) · Asset version: `art-v2-r2` · Date: 2026-08-21  
R1 status: **REJECTED**  
R2 status: **BLOCKED_QUALITY / HUMAN APPROVAL PENDING**

## Current automated state

| Gate                        | Result                                                                     |
| --------------------------- | -------------------------------------------------------------------------- |
| R1 preservation             | Frozen hashes recorded in `ART_V2_R1_REJECTION.md`                         |
| R2 metadata contract        | 105 rows / 98 required / duplicate IDs, jobs and keys 0                    |
| Motion pilot contract       | 8 run + 6 kick pose specs; 14/14 unique `poseSpecHash`, generation blocked |
| R2 selected runtime files   | 0/98 — intentionally blocked before master approval                        |
| R2 normalize/build/validate | **BLOCKED** until all provider outputs exist                               |
| Public assets               | Unchanged; publish command refuses while approval is pending               |
| Gameplay correction         | CR-PLAY-001 center-line judge implemented with unit coverage               |
| Runtime UI fixes            | Result badge containment, pointer boot retry, inline favicon implemented   |
| Production version          | Remains `1.3.0`; `1.3.1` is reserved for approved local RC                 |

## Engineering verification

| Check                      | Result                                                                            |
| -------------------------- | --------------------------------------------------------------------------------- |
| Static quality gate        | `npm run check`: 14 files / 71 tests, typecheck, format and production build pass |
| Authored-route solver      | 11 patterns and 25 golden seeds at 180/260/330 px/s: `108/108` feasible           |
| Shift 2 seed 23 regression | Real keyboard input, Chromium `8/8` and WebKit `8/8`; `obstacleHits=0`            |
| Full browser regression    | Chromium + WebKit `44/44` with two real-time workers                              |
| Natural soak               | 10 rounds, persisted runs `10`, listeners `1→1`, forbidden mutators `[]`          |
| Published-asset audit      | 26 files, gzip approximately 1.84 MB; production test diagnostics absent          |
| R1 staging pipeline        | 98/98 intake; normalize/build/validate pass with 0 errors and 0 warnings          |
| R2 staging pipeline        | 0/98 selected; intake/lock/normalize/build/validate and publish all fail closed   |

After the successful browser runs, the execution sandbox changed and prohibited
both local socket binding and Chromium Mach rendezvous registration. Attempts to
repeat browser E2E/soak then failed before application execution (`EPERM` /
`Permission denied`). This is recorded as an environment limitation, not counted
as a product pass. Physical-device and final browser approval remain pending.

## Pilot outputs inspected by Codex (not approval)

- Banli world board: `artifacts/asset-source/art-v2-r2/masters/world-board-banli-draft.png`
- Banli world-board comparison option B: `artifacts/asset-source/art-v2-r2/masters/world-board-banli-option-b.png`
- Banli world-board comparison option C: `artifacts/asset-source/art-v2-r2/masters/world-board-banli-option-c.png`
- Imagegen world-board fallback draft: retained as rejected provenance
- Imagegen corrected world-board fallback: `artifacts/asset-source/art-v2-r2/masters/world-board-imagegen-fallback-corrected.png`
- Banli player draft: retained as `REJECTED_DRAFT` provenance
- Banli corrected player master: rejected for proportion drift
- Imagegen player draft and targeted correction: both rejected; corrected status `BLOCKED_QUALITY`
- Prompt, provider, attempt and raw/normalized hashes: `artifacts/asset-source/art-v2-r2/generation-ledger.json`
- Master comparison sheet: `artifacts/asset-build/art-v2-r2/reports/master-contact-sheet.png`

All three Banli boards failed automated/Codex QA. The corrected imagegen
world-board fallback removes the product silhouettes, and the corrected
imagegen environment fallback separates the three depth strips; both remain
human-review candidates. Every Banli/imagegen world-board raw is 1672×941 despite the
recorded 2048×1152 request, so any packaging-only upscale remains a human
decision. Both providers exhausted the allowed player-master draft/correction
attempts without producing an adult 4–4.5-head character. Player master is
therefore `BLOCKED_QUALITY`; no run/kick or bulk generation has started.

## Blocking approvals

- World/player/environment/machine/UI/VFX master direction
- Eight unique run poses and six unique kick poses with contact/onion-skin/GIF review
- All 98 runtime frames, background alpha/tile captures and contact sheets
- Commercial-use confirmation for Banli/imagegen outputs
- Physical iPhone Safari and Android Chrome review; device approval remains `PENDING`

No human approver is stamped. No Git tag, public deployment, or asset publish was
performed. Rollback is the preserved `v1.2.0`/`grok-v1` baseline.
