# CODEX_LOG

## KTM-001 — Project scaffold and quality gates

- **Purpose:** Create the Vite TypeScript project, pinned versions, quality scripts, documentation skeleton, and spec directory layout.
- **Codex implementation:** Added `package.json` with spec 16.2 scripts and versions, strict `tsconfig.json`, Vite/Vitest/Playwright/Prettier configs, a minimal title page, empty source directories, and agent docs with actual spec filenames.
- **Human decisions:** None required.
- **Issues found:** None yet; public URL deploy is out of scope until KTM-018.
- **Test results:** `npm run typecheck`, `format:check`, `test`, and `build` succeeded.

## KTM-002 — Authoritative data, types, constants, and SeededRng

- **Purpose:** Freeze spec tables, hash32, SeededRng, and startup invariants.
- **Codex implementation:** Typed snack/upgrade/shift/pattern/obstacle catalogs, FNV-1a `hash32`, Mulberry32 `SeededRng`, `assertStartupInvariants()`.
- **Human decisions:** Extra `src/data/obstacles.ts` and `src/data/strings.ts`.
- **Issues found:** None.
- **Test results:** typecheck, format:check, and test succeeded.

## KTM-003 — SaveSystem and GameSession

- **Purpose:** LocalStorage SaveDataV1 with validation, corrupt backup, memory fallback, and immutable round snapshots.
- **Codex implementation:** Sanitizes/clamps, backs up corrupt JSON, falls back to memory, two-step reset. `GameSession` freezes seed/shift/upgrades and honors `?seed=`.
- **Human decisions:** `installId` uses `crypto.getRandomValues`.
- **Issues found:** None.
- **Test results:** 18+ save tests passed.

## KTM-004 — Boot, Menu, scale, and fatal error fallback

- **Purpose:** Phaser 1280×720 FIT/CENTER, Boot/Menu, placeholders, rotate/error overlays.
- **Codex implementation:** `createGame`, Boot/Menu/Game scenes, procedural textures, DOM overlays.
- **Human decisions:** Phaser 3.90 has no GameConfig `resolution`.
- **Issues found:** None.
- **Test results:** typecheck, format:check, test passed.

## KTM-005 — RoundStateMachine and GameScene skeleton

- **Purpose:** Allowed transitions, reset without Scene restart, idempotent endRound.
- **Codex implementation:** `RoundStateMachine`, `TypedEventBus`, GameScene bind-once + timer reset.
- **Human decisions:** None.
- **Issues found:** None.
- **Test results:** UT-014/015 and 10-reset listener test passed.

## KTM-006 — InputSystem, charge meter, and KickSystem

- **Purpose:** Unified input, charge bands, spawn count, once-per-round kick.
- **Codex implementation:** `InputRouter`, `KickSystem`, 150ms jump lock, ChargeMeter.
- **Human decisions:** None.
- **Issues found:** None.
- **Test results:** UT-003/004 and kick-once tests passed.

## KTM-007 — PlayerController, ground, jump, and camera

- **Purpose:** Auto-run, coyote/buffer, camera follow, cached speed.
- **Codex implementation:** `JumpModel`, `SpeedCache`, arcade player, follow offset 420px.
- **Human decisions:** None.
- **Issues found:** None.
- **Test results:** UT-007/008 and jump tests passed.

## KTM-008 — PatternSpawner and object pools

- **Purpose:** 7 segments, 11 patterns, pools, seed replay.
- **Codex implementation:** `generateLayout` / `selectPatterns`, snack and obstacle pools (24/16).
- **Human decisions:** Fallback repair for consecutive difficulty 3.
- **Issues found:** None.
- **Test results:** UT-016 50×5 plus reproduction tests passed.

## KTM-009 — Snack collection, weight, combo, and HUD

- **Purpose:** Atomic collect, bag full, combo, HUD.
- **Codex implementation:** `ScoreWeightSystem`, Hud panels, bag-full reject + cooldown.
- **Human decisions:** None.
- **Issues found:** None.
- **Test results:** UT-009 passed.

## KTM-010 — Obstacles and CollisionResolver

- **Purpose:** Five sensors, invuln, drops, no physical block.
- **Codex implementation:** Overlap-only obstacles, stumble replacement, exact drop math.
- **Human decisions:** None.
- **Issues found:** None.
- **Test results:** UT-010 passed.

## KTM-011 — ShutterSystem and round ending

- **Purpose:** Shift curves, gap stages, ending priority, pause freeze.
- **Codex implementation:** `ShutterSystem.ending` uses SUCCESS > SHUTTER > TIMEOUT.
- **Human decisions:** None.
- **Issues found:** None.
- **Test results:** UT-011 passed.

## KTM-012 — Settlement, ResultOverlay, upgrades, and shifts

- **Purpose:** Settlement, 2×2 cards, one purchase, Shift from wins.
- **Codex implementation:** `settleRound`, `UpgradeSystem`, ResultOverlay, persist on buy.
- **Human decisions:** None.
- **Issues found:** None.
- **Test results:** UT-012 and first-win tests passed.

## KTM-013 — Tutorial, pause, rotate, and settings polish

- **Purpose:** Contextual tutorial, pause/blur 3-2-1, settings save.
- **Codex implementation:** TutorialSystem, PauseOverlay wall-clock countdown, charging pause → READY.
- **Human decisions:** Resume countdown uses `window.setTimeout` so Phaser time can pause.
- **Issues found:** None.
- **Test results:** e2e blur/portrait/mute passed.

## KTM-014 — Audio and game juice

- **Purpose:** Unlock, channels, rate limits, reduced motion.
- **Codex implementation:** WebAudio beeps/loops, no BGM, flash instead of timeScale hit-stop.
- **Human decisions:** Procedural tones; audio failure disables sound.
- **Issues found:** None.
- **Test results:** muted play still shows HUD/result; no 3Hz+ fullscreen strobe (single 60ms flash).

## KTM-015 — Complete unit and integration test suite

- **Purpose:** UT-001–016, injected clocks, listener cleanup.
- **Codex implementation:** Vitest files under `src/tests/unit`.
- **Human decisions:** None.
- **Issues found:** None.
- **Test results:** `npm run test` passed 5 consecutive runs (51 tests).

## KTM-016 — Playwright E2E and test hooks

- **Purpose:** `window.__KTM_TEST__` in dev/test only; E2E-001–014.
- **Codex implementation:** Hook gated on `__KTM_ENABLE_TEST_HOOKS__`; Playwright Chromium+WebKit.
- **Human decisions:** None.
- **Issues found:** None.
- **Test results:** `npm run test:e2e` 24 passed (Chromium + WebKit). Production dist has no `__KTM_TEST__`.

## KTM-017 — Performance, memory, and browser QA

- **Purpose:** Pool/bundle/network budgets.
- **Codex implementation:** Pool caps, no runtime network, gzip JS 337.75KB.
- **Human decisions:** 10-minute device memory session not executed here; 10-round e2e used instead.
- **Issues found:** Vite chunk-size warning (Phaser in one bundle) is under the gzip budget.
- **Test results:** typecheck, format, test, build succeeded.

## KTM-018 — Deployment, documentation, and submission build

- **Purpose:** README/logs/licenses, static dist, public URL.
- **Codex implementation:** Docs updated; `npm run build` writes static `dist/`.
- **Human decisions:** Public URL not deployed from this environment.
- **Issues found:** Environment leftover: public URL + incognito hosted smoke. Local `dist/` + `npm run preview` works with zero runtime external requests.
- **Test results:** `npm run check` succeeded after the submission build.

## QA — production e2e (post KTM-018)

- **Purpose:** Real-browser QA on the static `dist` without test hooks, then land the tree.
- **Codex implementation:** `e2e/production.spec.ts` + `playwright.prod.config.ts` serving `vite preview` on :4174. Asserts no `window.__KTM_TEST__`, all same-origin 200s, no console errors, localStorage `stats.runs >= 1` after a live PLAY/HOLD/RELEASE round, portrait overlay.
- **Human decisions:** Screenshots stay under gitignored `test-results/qa`.
- **Issues found:** None blocking. Placeholders are procedural blocks; result overlay timing needs 1200ms after settle before capture.
- **Test results:** `npm run test` 51 passed; `npm run test:e2e` 24 passed (~1.0m); `npm run test:e2e:prod` 4 passed. Visual: menu PLAY, RUN_ACTIVE TAP TO JUMP, ESCAPED 2×2 upgrades (58 × 1.15 + first-win 25 = 91).
