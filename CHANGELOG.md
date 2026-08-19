# Changelog

## 1.2.0 — Grok production art

Engineering complete for KTM-034–046. Runtime art is Grok Imagine output packed as lossless WebP atlases. Gameplay, physics, and save schema are unchanged vs `v1.1.0`. **HUMAN APPROVAL is still PENDING** (contact sheets, commercial-use terms, visual snapshot sign-off). Codex did not stamp approver names.

### KTM-034–039

- Frozen source under `artifacts/asset-source/grok-v1/` with SHA-256. Required 98/98 mapped. Optional bag/marketing excluded from runtime.
- Deterministic `assets:normalize` / `assets:build` (Python/Pillow). Repeat-build hashes match. Player 44, world 33, UI 12, VFX 6, backgrounds 3.

### KTM-040–043

- Theme/loader uses manifest Phaser keys (`player:idle:0`, `snack:gum-pack`) and `?v=grok-v1` cache busting. Jump frames follow vertical velocity. Machine/shutter/exit states are visual only.

### KTM-044–048

- Visual snapshots exist but are **not human-approved**. `freezeVisual` pauses the Scene and pins the kick frame so Playwright is stable. Image budget is under the 5.5 MB hard cap. Tags `v1.2.0-rc.1` / `v1.2.0` do not move `v1.1.0`.

## 1.1.0-rc.1 — Phase 2 technical candidate

Engineering complete for KTM-020–028 and KTM-030–033 automation. **KTM-029 / G5 is blocked** (no five-person playtest; no fabricated T01–T05). Public URL is still the v1.0.0 dist. No `v1.1.0` tag and no production deploy until G5.

### KTM-020–022

- Locked the default vending-machine theme in `docs/THEME_LOCK.md`. User-facing copy lives in `src/config/copy.ts`; `src/config/theme.ts` maps atlas/audio keys.
- `npm run generate:assets` writes PNG atlases + MP3 into `public/assets/`. `npm run audit:assets` passed (gzip assets ~23.8 kB). Boot no longer creates placeholders on the happy path.

### KTM-023–026, 028

- MENU shows tagline, BEST, WINS. RUN HUD is VALUE / LOAD / SHUTTER / SHIFT / COMBO. RESULT count-up 700ms, first input skips, second starts the next run; BEST/WINS/NEW BEST on the card.
- VFX pool (40), shutter warn hysteresis 250ms, reduced-motion branches. File SFX with voice cap 12 and COMMON 60ms/3-voice limits. Run 0–2 onboarding profiles. Held Space after PLAY starts charge.

### KTM-027, 031–032

- `simulate:balance` 2000 seeds × 5 shifts × 3 profiles. MUST numbers unchanged; 1D policy model does not match §12.4 NORMAL bands (see `docs/BALANCE_CHANGELOG.md`). Soak 100 rounds, listeners 1→1. Visual MENU snapshot locked. JS gzip 340.72 kB.

### KTM-029, 033

- Playtest report is honestly empty. Release sign-off: G5 fail. Rollback remains checkout `ktm-v1.0.0-code-complete`.

## 1.0.0 — submission build

### KTM-019

- Tagged `ktm-v1.0.0-code-complete` at `4177b81` and branched `phase2/release-candidate`. Added `audit:baseline` and `docs/reports/PHASE2_BASELINE_REPORT.md`. No gameplay, balance, or asset changes.
- Measured: JS gzip 337.79 kB, first PLAY median 393ms, 10 min soak 43 rounds / FPS avg 62.4, 0 runtime external requests, live `dist` sha256 match. P0/P1 none.

### QA

- Re-ran unit tests (51) and Playwright E2E-001–014 on Chromium + WebKit (24 passed).
- Added `npm run test:e2e:prod`: production `dist` preview, no `__KTM_TEST__`, PLAY→RESULT, asset 200s, no console errors, portrait overlay. Chromium + WebKit 4 passed. Visual smoke confirmed menu, run HUD, and ESCAPED result cards.

### KTM-018

- Finalized README, logs, licenses, and the static `dist` submission build. Public URL hosting is an environment leftover.

### KTM-017

- Confirmed gzip JS ~338KB, pool caps 24/16, and 10-round e2e stability. No feature additions.

### KTM-016

- Added Playwright Chromium/WebKit coverage for E2E-001–014 and a production-bundle hook check. `window.__KTM_TEST__` exists only in non-production builds.

### KTM-015

- Completed UT-001–016 style coverage with fake clocks where needed. `npm run test` passed five times in a row.

### KTM-014

- Procedural SFX, charge/alarm loops, reduced-motion shake/flash skip, mute-safe visuals.

### KTM-013

- Contextual tutorial, blur/pause with 3-2-1 resume, charging pause returns to READY, settings persistence.

### KTM-012

- Combo-aware settlement, 2×2 upgrades, one purchase per result, Shift = min(5, 1 + wins), first-win bonus once.

### KTM-011

- Shutter speed curves, proximity stages, SUCCESS > SHUTTER > TIMEOUT, pause-frozen elapsed time.

### KTM-010

- Five obstacle sensors, invulnerability, stumble replacement, exact drop subtraction, no physical blocking.

### KTM-009

- Atomic snack collection, bag-full reject, combo window, HUD panels matching domain snapshot.

### KTM-008

- 7 segments, 11 patterns, 50-attempt fallback, object pools, seed-reproducible layouts.

### KTM-007

- Auto-run, coyote/buffer jump, camera follow, cached speed formula.

### KTM-006

- Unified input, charge bands, overcharge auto-release, once-per-round kick, 150ms jump lock.

### KTM-005

- RoundStateMachine with allowed transitions, GameScene reset without Scene restart, idempotent endRound.

### KTM-004

- Phaser 1280×720 FIT/CENTER, Boot/Menu, procedural placeholders, rotate and fatal error overlays.

### KTM-003

- SaveDataV1 load/save, corrupt backup, blocked-storage memory fallback, two-step reset, frozen snapshots.

### KTM-002

- Authoritative constants, catalogs, hash32, SeededRng, startup invariant checks.

### KTM-001

- Scaffolded Vite + TypeScript with pinned Phaser 3.90.0 and quality-gate scripts.
