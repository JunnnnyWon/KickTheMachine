# ASSET_INTAKE_REPORT

Ticket: KTM-034  
Date: 2026-08-19  
Baseline tag: `v1.1.0` (`1b68592`)  
Source freeze: `artifacts/asset-source/grok-v1/`  
Checksums: `artifacts/asset-source/grok-v1/checksums-source.sha256` (390 files)

## Counts

| Class                                 | Manifest |                                                                      Selected present |
| ------------------------------------- | -------: | ------------------------------------------------------------------------------------: |
| Required                              |       98 |                                                                                    98 |
| Optional                              |        7 |                                                                                     7 |
| Extra selected (masters, not runtime) |        — | 4 (environment-master.png, machine-master.png, player-master.png, ui-icon-master.png) |
| Drop-folder selected PNG              |        — |                                                                                   109 |

## Mapping

- Required unmapped: 0
- Optional unmapped: 0
- Duplicate asset_id / job_id / phaser_key: 0
- Case conflicts: 0

Snack domain IDs use underscore (`gum_pack`); Grok `asset_id` / Phaser keys use kebab (`snack-gum-pack` / `snack:gum-pack`). Mapping is exact (underscore → hyphen), not fuzzy.

## Provenance

- Generator: xAI Grok Imagine (`image_gen` / `image_edit`), session 2026-08-19
- Prompt records: `artifacts/asset-source/grok-v1/prompts/`
- Job index: `artifacts/asset-source/grok-v1/prompts/GROK_GENERATION_JOBS.jsonl`
- References: team session masters under `metadata/references/` (not third-party packs)
- License field in manifest: `generated-xai-grok-imagine`
- Commercial-use confirmation: **PENDING** (HUMAN APPROVAL). Recorded, not invented.

## Visual sample (Codex inspected, not a human sign-off)

Inspected selected frames: player-idle-00, player-kick-03, machine-idle, shutter-far, snack-cola-can, snack-jackpot-crate, obstacle-box-active, background-far, ui-load, promo-app-icon.

No Grok watermark, signature, or readable brand/package lettering was visible on those samples. Chroma-green isolation backgrounds are expected and are not watermarks. Remaining frames: **UNKNOWN** without OCR / human contact sheets.

Known session notes (not auto-rejected): shutter-far is a hanging panel; exit includes surrounding wall; `ui-load` copies the backpack master; snack 8×8 ahash collisions in the package validator.

## HUMAN APPROVAL

| Item                                         | Status   | Approver | Date |
| -------------------------------------------- | -------- | -------- | ---- |
| Contact-sheet visual pass                    | PENDING  | —        | —    |
| xAI commercial terms                         | PENDING  | —        | —    |
| Optional bag overlay (not in v1.2.0 runtime) | EXCLUDED | —        | —    |

Codex did not stamp approver names.

## Game source

KTM-034 does not modify `src/`. Freeze + reports + `v1.1.0` tag / `phase3/grok-asset-integration` branch only.

## Errors

- none

## Warnings

- OCR unavailable; watermark/brand/readable-text status for unsampled files is UNKNOWN pending human contact-sheet review.
- ui-load.png matches ui-icon-master (backpack glyph), not a distinct LOAD meter icon. Present and mapped; visual QA PENDING.
- Commercial use of xAI Grok Imagine outputs is PENDING human confirmation of current xAI terms. Provenance is recorded, not stamped approved.
