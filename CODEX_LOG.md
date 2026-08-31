# CODEX_LOG

## Working tree — origin/dev/Kcw gameplay port

- **Purpose:** Apply `origin/dev/Kcw` (`fe38a03`) gameplay onto the local
  Art V2 working tree without replacing published WebP atlases.
- **Codex implementation:** RoundSelectScene, ExitGate, crouch atlas, double
  jump, dash, overhead patterns P11–P13, round-floor layout, HUD distance,
  result descriptions. ObstacleJudge gained overhead/slide/dash samples so
  Arcade overlap was not reintroduced.
- **Human decisions:** Keep Art V2 theme/webp; skip Kcw PNG atlas overwrite
  and `player-atlas-clean.png`.
- **Issues found:** Kcw diverged from v1.1.0; local v1.2.0/Art V2 files were
  merged by hand. `dev/Kcw` is still unmerged on origin/main.
- **Test results:** `npm run typecheck`, `npm run test` (76 passed), and
  `npm run format:check` passed.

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

## KTM-019 — Code-complete baseline audit and freeze

- **Purpose:** Tag `ktm-v1.0.0-code-complete`, branch `phase2/release-candidate`, re-run the quality suite, measure bundle/PLAY/network/FPS/pools, write `PHASE2_BASELINE_REPORT.md`. Do not fix gameplay.
- **Codex implementation:** `npm run audit:baseline` (`scripts/audit-baseline.mjs` + `e2e/baseline-runtime.spec.ts`). Dev-only snapshot fields for FPS/pools/listeners. Playwright mute for this machine (`--mute-audio` + WebAudio suspend). Report + `artifacts/baseline/*`.
- **Human decisions:** Live site `https://kickthemachine.junnnny.kr` matches local `dist` sha256. Spec1/Spec2 folder move stayed in stash, not on this branch.
- **Issues found:** P0/P1 none. P2: all 28 texture keys are procedural placeholders; no particle/VFX. P3: Phase 2 appendix B copy drift, MENU/RESULT missing BEST/WINS, empty `scripts/balance-sim.ts`, Vite chunk warning.
- **Test results:** `npm ci` ok; `npm run check` 51 tests + gzip JS 337.79 kB; e2e 24 passed (56.9s); prod 4 passed (21.0s). First PLAY median 393ms. Soak 10.2 min, 43 rounds, listeners 1→1, snack max 9/24, obstacle max 8/16, FPS avg 62.40 / 1% low 57.89, errors []. Network: 0 external. Live JS sha256 match, no `__KTM_TEST__`. KTM-020 may start.

## KTM-020 — Theme lock, copy, theme manifest

- **Purpose:** Lock one theme, move copy to `src/config/copy.ts`, typed `ThemeManifest`.
- **Codex implementation:** `docs/THEME_LOCK.md` default vending-machine theme. `COPY` + `THEME` / `THEME_ASSETS` / `PLAYER_ANIMS`. Domain class names unchanged.
- **Human decisions:** 원준 2026-08-19 approved completing Spec2 in ticket order with the default theme.
- **Issues found:** None.
- **Test results:** copy/theme unit tests included in 58 passing tests.

## KTM-021 — Asset manifest, audit, loader

- **Purpose:** Final asset layout, `audit:assets`, loud missing-key failure in dev, fallback counters in prod.
- **Codex implementation:** `scripts/audit-assets.mjs`, `src/systems/AssetLoader.ts`, `ASSET_LICENSES.md`. Dev throws on loaderror.
- **Human decisions:** No new npm asset-pipeline dependency.
- **Issues found:** None after atlas integration.
- **Test results:** `npm run audit:assets` ok; gzip assets ~23764 B, 26 files.

## KTM-022 — Production art integration

- **Purpose:** Player/world/UI/VFX atlases, 12 snacks, 5 obstacles, 3 backgrounds; no happy-path placeholders.
- **Codex implementation:** `scripts/generate-assets.mjs` PNG+JSON atlases. Boot loads atlases only. Parallax near 0.6.
- **Human decisions:** Original generated raster, not third-party packs.
- **Issues found:** Art is readable block silhouettes, not illustrated characters.
- **Test results:** audit:assets placeholder-path check (BootScene) passed.

## KTM-023 — Final MENU / HUD / RESULT / copy

- **Purpose:** Appendix B copy, MENU records, HUD limit, RESULT count-up/skip/lock.
- **Codex implementation:** BEST/WINS on MENU and RESULT. Count-up 700ms; `consumePrimary()` skip then run-again. Storage toast. Charge meter uses COPY for PERFECT/TOO MUCH.
- **Human decisions:** Extra copy keys (`shift`, `bagFull`, `on`/`off`) stay in `copy.ts`.
- **Issues found:** None blocking.
- **Test results:** E2E-006/007 two-Enter RESULT flow passed.

## KTM-024 — VFX, shutter warning, reduced motion

- **Purpose:** Event-driven VFX, 250ms warn hysteresis, reduced-motion branches.
- **Codex implementation:** `VfxSystem` pool 40; `displayWarn` SAFE/NOTICE/WARNING/DANGER; HUD labels from warn band; physics `shutterStage` unchanged.
- **Human decisions:** Kick flash remains 60ms overlay, not `timeScale` (KTM-014).
- **Issues found:** None.
- **Test results:** hysteresis unit test passed.

## KTM-025 — Final SFX and mix

- **Purpose:** Licensed/original files, voice/rate limits, no BGM.
- **Codex implementation:** 14 MP3s from ffmpeg; Phaser file playback + osc fallback; COMMON 60ms and 3-voice cap; total voices 12; loops pause/resume without duplicate; alarm rate on DANGER.
- **Human decisions:** ffmpeg is a local binary, not an npm dependency.
- **Issues found:** Safari unlock not retested on a physical device this session.
- **Test results:** E2E-012 mute save; production play with files loaded.

## KTM-026 — Input feel and Run 0–2 onboarding

- **Purpose:** Lifetime Run 0/1/2 profiles, one-shot tips, no tutorial scene.
- **Codex implementation:** `Onboarding.ts` (≤1 / ≤2 obstacles, shutter ×0.88, bag-full off on run 0; ground snacks run 1; rare guarantee run 2). `TutorialSystem` 1.8s one-shots. Held Space after PLAY starts charge.
- **Human decisions:** None.
- **Issues found:** None.
- **Test results:** onboarding + bag-full-disabled unit tests; e2e keyboard/pointer.

## KTM-027 — Balance simulator

- **Purpose:** 2000 seeds × shifts × CAUTIOUS/NORMAL/GREEDY using real formulas.
- **Codex implementation:** `scripts/simulate-balance.ts` via Node strip-types. RoundStateMachine constructor rewritten so strip-types can load `pickEndReason`. Outputs `artifacts/balance/*`.
- **Human decisions:** MUST numbers not changed. 1D policy model (no jump physics) does not hit §12.4 NORMAL bands; no CR to retune shutter/speed.
- **Issues found:** Shift 1–4 NORMAL success too high; Shift 5 too low in this model.
- **Test results:** command completed; see `docs/BALANCE_CHANGELOG.md`.

## KTM-028 — BEST/WINS and result restart

- **Purpose:** Records from SaveDataV1; skip vs run-again mutually exclusive.
- **Codex implementation:** RESULT uses pre-settlement best for NEW BEST; WINS after `applyResult`. Upgrade vs run-again still one lock.
- **Human decisions:** No save version bump.
- **Issues found:** None.
- **Test results:** E2E-006/007.

## KTM-029 — Human playtest

- **Purpose:** Five non-team playtesters, issue register, validated fixes.
- **Codex implementation:** `docs/reports/PLAYTEST_REPORT.md` and `PLAYTEST_ISSUES.md` with empty sample. No fabricated T01–T05.
- **Human decisions:** Blocked until 원준 runs the protocol.
- **Issues found:** G5 cannot pass.
- **Test results:** n/a.

## KTM-030 — Mobile, a11y, orientation

- **Purpose:** Safe area, visualViewport, 64px targets, keyboard loop, pointercancel, storage block.
- **Codex implementation:** `viewport-fit=cover` + safe-area padding; visualViewport resize; E2E-017/018. Pause/mute 64×64. Reduced motion + mute remain MENU toggles.
- **Human decisions:** No iPhone/Android device farm this session.
- **Issues found:** Device matrix not run.
- **Test results:** E2E-010/017/018 Chromium+WebKit passed.

## KTM-031 — Performance

- **Purpose:** Budgets, soak, no debug in prod.
- **Codex implementation:** `docs/reports/PHASE2_PERF_REPORT.md`. Soak 100 rounds. Prod JS has no `__KTM_TEST__`.
- **Human decisions:** Phaser stays one chunk (Vite warning >500 kB raw; gzip 340.72 kB < 1.5 MB).
- **Issues found:** None vs hard JS/asset gzip caps.
- **Test results:** soak 100 / 287604ms / listeners 1→1; `test:e2e:prod` 4 passed.

## KTM-032 — RC QA

- **Purpose:** Golden seeds, visual snapshot, full regression, RELEASE_SIGNOFF draft.
- **Codex implementation:** `tests/fixtures/golden-seeds.json` (25). `e2e/visual.spec.ts` MENU baseline. Sign-off draft with G5 fail.
- **Human decisions:** Snapshot auto-created once; later diffs need approval.
- **Issues found:** G4 sim bands, G5 playtest.
- **Test results:** unit 58; e2e 28; prod 4; visual 1; soak 100.

## KTM-033 — Release / deploy / handoff

- **Purpose:** Public deploy, tag `v1.1.0`, rollback dry-run.
- **Codex implementation:** README rollback, `npm run report:release`. **Not tagged, not deployed.** Live site remains v1.0.0 until G5.
- **Human decisions:** Do not overwrite `kickthemachine.junnnny.kr` without playtest.
- **Issues found:** G5 blocker.
- **Test results:** local `dist/` build only.

## KTM-034 — Grok intake freeze

- **Purpose:** Freeze Grok sources, checksum, audit 98+7, no game-code edits.
- **Codex implementation:** Tagged `v1.1.0` at `1b68592`. Branch `phase3/grok-asset-integration`. Copied raw/selected/prompts/metadata/reviews to `artifacts/asset-source/grok-v1/`. Intake 98/98 required.
- **Human decisions:** Contact-sheet and commercial-terms approval left PENDING.
- **Issues found:** `ui-load` is a backpack duplicate; no sampled watermarks.
- **Test results:** `npm run assets:intake` required=98/98 optional=7/7 extra=4 checksums=390.

## KTM-035 — Manifest lock

- **Purpose:** 1:1 lock, licenses, snack key map.
- **Codex implementation:** `artifacts/asset-build/asset-lock.json`, `ASSET_LICENSES.md` actual Grok rows.
- **Human decisions:** qaStatus PENDING on all art.
- **Test results:** required unmapped 0.

## KTM-036 — Normalize

- **Purpose:** Deterministic processed PNG.
- **Codex implementation:** `scripts/asset-pipeline/postprocess_assets.py` via `npm run assets:normalize`.
- **Human decisions:** Pillow local tool.
- **Test results:** validate ok errors=0; repeat SHA match.

## KTM-037–039 — Atlases

- **Purpose:** Player 44, world 33, UI 12, VFX 6, backgrounds 3. Marketing out of runtime.
- **Codex implementation:** lossless WebP, no rotation/trim, edge extrude, `asset_id` pack order.
- **Human decisions:** Contact sheets generated; approval PENDING.
- **Test results:** atlas keys match manifest; optional/marketing not in `public/`.

## KTM-040–043 — Runtime

- **Purpose:** Loader, anims, world, UI/VFX without physics/balance changes.
- **Codex implementation:** `theme.ts` Phaser keys + `?v=grok-v1`. Jump by velocity. flipX for charge/kick. HUD/menu icons over unchanged hit areas.
- **Human decisions:** None.
- **Test results:** unit asset-contract; typecheck.

## KTM-044–046 — QA

- **Purpose:** Readability, perf, visual regression, invariants.
- **Codex implementation:** 14 visual snapshots. Kick freeze pins `player:kick:3` after Scene pause (not `game.pause()`, which never flushed WebGL). E2E waits retry Enter until `__KTM_TEST__` exists because Phaser text is not in the DOM.
- **Human decisions:** Snapshot / contact-sheet / commercial-terms approval left PENDING. Codex did not stamp a name.
- **Test results:** unit 62; `audit:assets` ok gzip ~1.95 MB / 26 files; visual 14 passed twice; e2e 30 passed; `test:e2e:prod` 4 passed (no `__KTM_TEST__`); soak 100 / 358485ms / listeners 1→1. JS gzip 341.57 kB.

## KTM-047–048 — RC / release

- **Purpose:** Tag `v1.2.0-rc.1` then `v1.2.0`, deploy, preserve `v1.1.0`.
- **Codex implementation:** Tagged `v1.2.0-rc.1` and `v1.2.0` at `34f6551` without moving `v1.1.0` (`1b68592`). Archived live html to `/opt/kickthemachine/releases/v1.1.0-20260819T041505Z`, rsynced `dist/` to `/opt/kickthemachine/html`. Caddy `connect-src` changed from `none` to `self` so Phaser XHR can load atlases. Live Chromium smoke: no `__KTM_TEST__`, PLAY→RESULT success, reload persistence coins unchanged, 0 asset 404. Cloudflare insights beacon is host telemetry, not game code.
- **Human decisions:** Visual/commercial HUMAN APPROVAL still PENDING; G5 playtest still empty. Engineering deploy on owner instruction to finish Spec3.
- **Test results:** same as KTM-044–046 plus live success/persistence smoke. Live shutter-fail not forced (short-charge run still escaped).

## KTM-049 — Art V2 contract and baseline

- **Purpose:** Replace the v1.2 visual contract while preserving gameplay and
  the v1.1.0/v1.2.0/grok-v1 rollback references.
- **Codex implementation:** Created `CR-ART-001`, the Spec4 Art V2 spec/tasks,
  `ART_DIRECTION_V2.md`, branch `codex/art-v2-rebuild`, and a 14-snapshot /
  seven-atlas baseline under `artifacts/baseline/art-v2/`.
- **Human decisions:** Art direction and commercial-use approval remain
  **PENDING**; no approver name or tag was added.
- **Test results:** baseline hashes recorded; gameplay regression command is
  retained for the final RC gate.

## KTM-050 — Versioned Art V2 pipeline

- **Purpose:** Isolate source and staging builds and make publishing explicit.
- **Codex implementation:** Added `--asset-version`, `--build-root`, and
  `--publish` to intake, lock, normalize, and atlas scripts. Manifest rows now
  carry normalize mode, state family, registration reference, provider/model,
  prompt/input/output hashes, attempt, and qa status. Default Art V2 build is
  staging-only; `assets:publish` is explicit.
- **Human decisions:** Generated-image terms remain **PENDING**.
- **Test results:** intake 98/98; duplicate IDs/jobs/keys 0; validate errors 0;
  repeat hashes recorded in the source lock and baseline.

## KTM-051–053 — Visual masters and pilots

- **Purpose:** Establish one visual language, player motion continuity, and
  three-layer background behavior before runtime integration.
- **Codex implementation:** Banli masters and targeted edits are frozen under
  `artifacts/asset-source/art-v2/masters/`; the Banli near retry is selected
  after the initial HTTP 502 and preserved imagegen fallback. Near contains
  only ceiling lights/floor reflection and all backgrounds preserve their
  channel/registration contract.
- **Human decisions:** Master/contact-sheet/onion-skin approval is **PENDING**.
- **Test results:** selected source generation is deterministic; no placeholder
  was used.

## KTM-054–057 — Runtime asset replacement and UI integration

- **Purpose:** Replace all 98 required runtime images without changing game
  rules, physics constants, save schema, or input contracts.
- **Codex implementation:** Generated player 44, world 33, UI 12, VFX 6,
  background 3; corrected parallax depth/alpha, obstacle sensor registration,
  fixed 52×96 player body, VFX scales, duplicate HOLD cue, and code-based UI
  theme. Runtime cache version is `art-v2`; app version is `1.3.0`.
- **Human decisions:** Commercial and visual approval remain **PENDING**.
- **Test results:** `npm run check` passed; asset validate/audit passed; 14
  visual baselines regenerated for review.

## KTM-058–059 — Local RC verification

- **Purpose:** Verify staging/publish/rollback paths and submit the local RC.
- **Codex implementation:** Updated intake/blocker/visual approval reports and
  kept publish and rollback commands explicit. No Git tag or external deploy.
- **Human decisions:** Final human visual review, device QA, and commercial
  confirmation are open blockers.
- **Test results:** `npm run check` (62 unit), asset intake/normalize/build /
  validate (0 errors, 0 warnings), `audit:assets`, 14 visual snapshots, 30 E2E,
  4 production E2E, and 100-round soak (`370205ms`, listeners `1→1`) passed.

## KTM-060 — R1 rejection and R2 isolation

- **Purpose:** Reject the non-continuous R1 motion candidate while preserving a
  rollback reference and preventing accidental publication of unapproved art.
- **Codex implementation:** Frozen R1 source/build/runtime hashes in
  `docs/reports/ART_V2_R1_REJECTION.md`; created isolated R2 source/build roots,
  metadata-only 105-row manifest, dev-only staging preview, approval-gated
  publish, and the packaging-only master contact sheet. R2 has no selected
  runtime frame and no placeholder path.
- **Human decisions:** R1 is **REJECTED**. R2 master, commercial, and device
  approvals remain **PENDING**; app stays `1.3.0` and public assets are not
  republished.
- **Test results:** R2 intake reports 98 required files missing by design;
  normalize/build/validate/publish refuse to proceed without provider outputs
  and human approval.

## KTM-061 — CR-PLAY-001 deterministic centre-line judge

- **Purpose:** Remove the full-AABB timing failure without changing speed,
  shutter, score, spawn, save, body-size, or jump constants.
- **Codex implementation:** Added centre-line crossing interpolation,
  puddle-airborne handling, one-shot `CollisionResolver` dispatch, optional
  debug sensor/centre-line overlay, and test-only player/velocity/hit/outcome/
  transition diagnostics. Added a fixed-step route solver that accounts for
  the 150 ms input lock and landing separation; no probabilistic obstacle
  avoidance remains in the balance simulator.
- **Human decisions:** Automated playability is **VERIFIED**; human route and
  physical-device approval remain **PENDING**.
- **Test results:** 11 authored patterns × 3 speeds and 25 golden seeds × 3
  speeds pass (`108/108`); Shift 2 seed 23 puddle/cart natural keyboard route
  passes in Chromium and WebKit (8 repeats each) with `obstacleHits=0`.

## KTM-062–065 — Banli R2 pilots and runtime corrections

- **Purpose:** Re-establish the visual direction before any 98-frame bulk
  generation and fix the runtime defects that can be validated independently.
- **Codex implementation:** Banli-first world-board options A/B/C, corrected
  player and vending masters, environment/UI/VFX pilots, prompt/input/output
  hashes, provenance ledger, and 14 unique run/kick pose-spec hashes. Added fixed VFX scales, Result badge
  containment, pointer boot retry, inline favicon, R2 staging selection, and
  fail-fast Art V2 asset loading.
- **Human decisions:** Banli world/player candidates failed strict QA. The
  prescribed imagegen world/player/environment drafts plus targeted corrections
  were run; corrected world and three-strip environment candidates remain
  **PENDING HUMAN REVIEW**, while the player master is **BLOCKED_QUALITY** after
  both providers exhausted their allowed attempts. No run/kick frame or required
  runtime frame is selected.
- **Test results:** Natural keyboard, mouse, and mobile-touch success/failure
  routes pass in Chromium/WebKit; production E2E has no test hook and no asset
  request errors; 14 visual snapshots pass without baseline refresh.

## KTM-066–067 — Approval gate and local RC

- **Status:** NOT COMPLETE. A ten-round natural-input soak (no `forceEnd`,
  `grantCoins`, or runtime `setSeed`) passed once in the dedicated Chromium
  playability config; approval, publish, `1.3.1` local RC, Git tag, and public
  deployment remain blocked until human visual/device/commercial sign-off.
- **Engineering verification:** `npm run check` passes 71 tests and the
  production build; the discrete playability matrix is `108/108`; full
  Chromium/WebKit E2E is `44/44`; Shift 2 seed 23 is `8/8` per engine; R1
  staging validates with 0 errors/warnings; R2 correctly blocks all 98 missing
  provider outputs and refuses publish. A later browser repeat was prevented
  before app startup by the managed sandbox (`listen EPERM` and Chromium Mach
  rendezvous `Permission denied`) and is not represented as a product pass.
