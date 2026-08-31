# ASSET_INTAKE_REPORT

Ticket: KTM-060 / KTM-062-064
Date: 2026-08-21
Baseline tag: `v1.2.0` (`34f6551`)
Source freeze: `artifacts/asset-source/art-v2-r2/`
Checksums: `artifacts/asset-source/art-v2-r2/checksums-source.sha256` (36 files)

## Counts

| Class                                 | Manifest | Selected present |
| ------------------------------------- | -------: | ---------------: |
| Required                              |       98 |                0 |
| Optional                              |        7 |                0 |
| Extra selected (masters, not runtime) |        — |             0 () |
| Drop-folder selected PNG              |        — |                0 |

## Mapping

- Required unmapped: 98
- Optional unmapped: 7
- Duplicate asset_id / job_id / phaser_key: 0
- Case conflicts: 0

Snack domain IDs use underscore (`gum_pack`); manifest `asset_id` / Phaser keys use kebab (`snack-gum-pack` / `snack:gum-pack`). Mapping is exact (underscore → hyphen), not fuzzy.

## Provenance

- Generator: Banli gpt-image-2 first; imagegen fallback only after the recorded R2 retry gate, session 2026-08-21
- Prompt records: `artifacts/asset-source/art-v2-r2/prompts/`
- Generation ledger: `artifacts/asset-source/art-v2-r2/generation-ledger.json`
- References: team session masters under `metadata/references/` (not third-party packs)
- License field in manifest: `generated-banli-gpt-image-2-or-imagegen; commercial confirmation PENDING`
- Commercial-use confirmation: **PENDING** (HUMAN APPROVAL). Recorded, not invented.

## Visual sample (Codex inspected, not a human sign-off)

No R2 runtime frame is selected yet; master pilots were inspected separately and remain HUMAN REVIEW PENDING.

Known session notes (not auto-rejected): Banli and imagegen world-board raw outputs are 1672×941 despite a 2048×1152 request. No local resize is treated as provider generation or approval.

## HUMAN APPROVAL

| Item                                         | Status   | Approver | Date |
| -------------------------------------------- | -------- | -------- | ---- |
| Contact-sheet visual pass                    | PENDING  | —        | —    |
| Generated-image commercial terms             | PENDING  | —        | —    |
| Optional bag overlay (not in v1.3.0 runtime) | EXCLUDED | —        | —    |

Codex did not stamp approver names.

## Game source

Art V2 runtime integration preserves gameplay rules, physics constants, save schema, and input contracts.

## Errors

- missing required player-idle-00 (PLR-IDLE-00)
- missing required player-idle-01 (PLR-IDLE-01)
- missing required player-idle-02 (PLR-IDLE-02)
- missing required player-idle-03 (PLR-IDLE-03)
- missing required player-charge-00 (PLR-CHARGE-00)
- missing required player-charge-01 (PLR-CHARGE-01)
- missing required player-charge-02 (PLR-CHARGE-02)
- missing required player-charge-03 (PLR-CHARGE-03)
- missing required player-charge-04 (PLR-CHARGE-04)
- missing required player-charge-05 (PLR-CHARGE-05)
- missing required player-kick-00 (PLR-KICK-00)
- missing required player-kick-01 (PLR-KICK-01)
- missing required player-kick-02 (PLR-KICK-02)
- missing required player-kick-03 (PLR-KICK-03)
- missing required player-kick-04 (PLR-KICK-04)
- missing required player-kick-05 (PLR-KICK-05)
- missing required player-run-00 (PLR-RUN-00)
- missing required player-run-01 (PLR-RUN-01)
- missing required player-run-02 (PLR-RUN-02)
- missing required player-run-03 (PLR-RUN-03)
- missing required player-run-04 (PLR-RUN-04)
- missing required player-run-05 (PLR-RUN-05)
- missing required player-run-06 (PLR-RUN-06)
- missing required player-run-07 (PLR-RUN-07)
- missing required player-jump-00 (PLR-JUMP-00)
- missing required player-jump-01 (PLR-JUMP-01)
- missing required player-jump-02 (PLR-JUMP-02)
- missing required player-stumble-00 (PLR-STUMBLE-00)
- missing required player-stumble-01 (PLR-STUMBLE-01)
- missing required player-stumble-02 (PLR-STUMBLE-02)
- missing required player-stumble-03 (PLR-STUMBLE-03)
- missing required player-stumble-04 (PLR-STUMBLE-04)
- missing required player-win-00 (PLR-WIN-00)
- missing required player-win-01 (PLR-WIN-01)
- missing required player-win-02 (PLR-WIN-02)
- missing required player-win-03 (PLR-WIN-03)
- missing required player-win-04 (PLR-WIN-04)
- missing required player-win-05 (PLR-WIN-05)
- missing required player-caught-00 (PLR-CAUGHT-00)
- missing required player-caught-01 (PLR-CAUGHT-01)
- missing required player-caught-02 (PLR-CAUGHT-02)
- missing required player-caught-03 (PLR-CAUGHT-03)
- missing required player-caught-04 (PLR-CAUGHT-04)
- missing required player-caught-05 (PLR-CAUGHT-05)
- missing required machine-idle (MCH-IDLE)
- missing required machine-charging (MCH-CHARGING)
- missing required machine-impact (MCH-IMPACT)
- missing required machine-damaged (MCH-DAMAGED)
- missing required machine-empty (MCH-EMPTY)
- missing required snack-gum-pack (SNK-01)
- missing required snack-cola-can (SNK-02)
- missing required snack-chips-bag (SNK-03)
- missing required snack-choco-bar (SNK-04)
- missing required snack-cookie-box (SNK-05)
- missing required snack-energy-can (SNK-06)
- missing required snack-donut-box (SNK-07)
- missing required snack-icecream-cup (SNK-08)
- missing required snack-golden-chips (SNK-09)
- missing required snack-mystery-snack (SNK-10)
- missing required snack-diamond-soda (SNK-11)
- missing required snack-jackpot-crate (SNK-12)
- missing required obstacle-can-active (OBS-CAN-ACTIVE)
- missing required obstacle-can-triggered (OBS-CAN-TRIGGERED)
- missing required obstacle-puddle-active (OBS-PUDDLE-ACTIVE)
- missing required obstacle-puddle-triggered (OBS-PUDDLE-TRIGGERED)
- missing required obstacle-box-active (OBS-BOX-ACTIVE)
- missing required obstacle-box-triggered (OBS-BOX-TRIGGERED)
- missing required obstacle-sign-active (OBS-SIGN-ACTIVE)
- missing required obstacle-sign-triggered (OBS-SIGN-TRIGGERED)
- missing required obstacle-cart-active (OBS-CART-ACTIVE)
- missing required obstacle-cart-triggered (OBS-CART-TRIGGERED)
- missing required shutter-far (SHU-FAR)
- missing required shutter-warning (SHU-WARNING)
- missing required shutter-danger (SHU-DANGER)
- missing required shutter-catch (SHU-CATCH)
- missing required exit-idle (EXT-IDLE)
- missing required exit-success (EXT-SUCCESS)
- missing required background-far (BKG-FAR)
- missing required background-mid (BKG-MID)
- missing required background-near (BKG-NEAR)
- missing required ui-sound-on (UI-01)
- missing required ui-sound-off (UI-02)
- missing required ui-motion-on (UI-03)
- missing required ui-motion-off (UI-04)
- missing required ui-pause (UI-05)
- missing required ui-value (UI-06)
- missing required ui-load (UI-07)
- missing required ui-shutter-safe (UI-08)
- missing required ui-shutter-warning (UI-09)
- missing required ui-shutter-danger (UI-10)
- missing required ui-shift (UI-11)
- missing required ui-reset-progress (UI-12)
- missing required vfx-dust (VFX-01)
- missing required vfx-spark (VFX-02)
- missing required vfx-ring (VFX-03)
- missing required vfx-star (VFX-04)
- missing required vfx-crown (VFX-05)
- missing required vfx-warning (VFX-06)

## Warnings

- R2 has no selected runtime frames yet; all 98 required rows remain blocked pending master and motion approval.
- Commercial use of Banli/imagegen outputs is PENDING human confirmation of applicable terms. Provenance is recorded, not stamped approved.
