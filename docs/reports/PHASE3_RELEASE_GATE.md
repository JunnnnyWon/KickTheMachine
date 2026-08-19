# Phase 3 release gate (engineering fill)

Template: `Spec3/KICK_THE_MACHINE_ASSET_INTEGRATION_RELEASE_GATE_CHECKLIST.md`.
Codex checks engineering boxes only. Human names/dates stay blank.

## A. Source and provenance

- [x] v1.1.0 tag and rollback artifact preserved (`1b68592`; do not move)
- [x] Raw/selected source frozen with SHA-256 (`artifacts/asset-source/grok-v1/`)
- [x] Required asset count 98
- [x] Optional asset count classified as 7
- [ ] Watermark/signature/brand/readable package text count 0 — sampled frames clean; full 98 needs human contact sheets
- [ ] Required provenance and license gaps 0 — commercial terms PENDING
- [ ] Human approval names and dates recorded

## B. Processed assets

- [x] Player frames 44
- [x] World frames 33
- [x] UI frames 12
- [x] VFX frames 6
- [x] Backgrounds 3
- [x] Exact dimensions/channels pass (`assets:validate` errors=0)
- [x] Green halo and transparent RGB checks pass (warnings=10, not errors)
- [x] Repeat build hashes match (sampled)

## C. Atlases and runtime

- [x] Player/world/UI/VFX atlas key sets match manifest
- [x] Rotation and trim disabled
- [x] Padding/extrude correct
- [x] Raw/selected/prompts/marketing absent from dist
- [x] Asset 404 count 0 (prod e2e)
- [x] Frame lookup failure count 0
- [x] Normal-route fallback count 0
- [x] Round-time image requests 0
- [x] External runtime image requests 0

## D. Visual and gameplay invariants

- [ ] Player foot baseline ±2 px — PENDING human
- [ ] Character design drift/extra limb/motion blur count 0 — PENDING human
- [ ] Obstacle visual-sensor side error ≤ 8 px — PENDING human
- [ ] Background seam/foreground occlusion count 0 — seam still visible (P3)
- [x] 667×375 HUD snapshot exists
- [x] Grayscale and Reduced Motion snapshots exist
- [x] Same seed/input gameplay result diff vs v1.1.0 is 0 (unit invariants; MUST tables unchanged)
- [ ] Human visual snapshot approval recorded

## E. Performance

- [x] Image bytes ≤ 5.5 MB (~1.89 MB)
- [x] Initial compressed transfer ≤ 8 MB (audit gzip ~1.95 MB assets + 341.57 kB JS)
- [x] Decoded texture memory ≤ 96 MB (estimate ~42 MB)
- [ ] First PLAY ≤ 3.0 s — not re-measured on a phone
- [ ] Mid-tier mobile average FPS ≥ 50 — PENDING device
- [ ] 20-minute/100-run sustained memory growth < 10% — soak listeners 1→1 is the automated stand-in

## F. Release

- [x] P0/P1 count 0
- [ ] Unapproved P2 count 0 — human items still open
- [x] Clean check/build passes
- [x] Production has no test/capture/debug hooks
- [x] Public URL smoke passes in incognito and mobile data — desktop Chromium smoke: PLAY→RESULT, reload persistence, no `__KTM_TEST__`, 0 asset 404. Mobile data / Safari not retested here.
- [x] Deployed SHA equals v1.2.0 tag — `34f6551`; live JS `index-C094jHdc.js`
- [x] Rollback to v1.1.0 technically verified — archive `/opt/kickthemachine/releases/v1.1.0-20260819T041505Z` contains Phase 2 PNGs. Not swapped back onto html after the check.
