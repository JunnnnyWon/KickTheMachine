# Changelog

## 1.0.0 — submission build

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
