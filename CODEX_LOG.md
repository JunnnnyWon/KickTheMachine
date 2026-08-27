# CODEX_LOG

## Working tree — crouch render correction

- Added sequential round unlock data to RoundSelectScene; initial entry unlocks only Round 1, and result navigation unlocks/selects the next round while blocking further movement and entry into locked rounds.
- Verification pending after this change.
- Passed the completed round into RoundSelectScene and defaulted the selection to the next round, clamped to Round 5.
- Verification pending after this change.
- Recolored the shutter atlas to a visible warning wall palette and removed the navy/ink border treatment that made the collision area look like a debug rectangle.
- Verification pending after this change. Image generation updated the world atlas; the full asset command still reports the existing ffmpeg charge-loop failure.
- Reset RoundSelectScene node state on recreation so reload/navigation cannot call setRadius on destroyed Phaser circles.
- Verification pending after this change.
- Extended JumpModel to permit one mid-air jump per airborne cycle while preserving coyote time and landing input buffering; added unit coverage for second/third jump behavior.
- Verification pending after this change.
- Restored the closed exit gate when RUN_ACTIVE begins and open it immediately on SUCCESS; moved it above world-object render layers.
- Verification pending after this change.
- Changed the result restart callback to return to RoundSelectScene, allowing the next round to be selected after every completed run.
- Verification pending after this change.
- Normalized all populated standing frames to alpha-bottom y=112 and aligned the crouch visual at GROUND_Y + 1 for Phaser's bottom-origin pixel mapping; both poses now share the same world-space foot line.
- Verification pending after this change.
- Fixed the remaining crouch foot sink by separating visual and physics baselines: the normalized crouch sprite is anchored at GROUND_Y, while the physics sprite retains GROUND_Y + PLAYER_FOOT_PADDING.
- Verification pending after this change.
- Rebuilt the crouch atlas with per-frame alpha-bound normalization; all populated frames now end on row 127.
- Removed the round-entry gate/camera intro: selecting a round immediately transitions to READY, centers the player and vending machine together, and leaves the kick gauge visible.
- Verification pending after this change.
- Corrected obstacle placement: obstacle layout `worldY` is a sensor-center value, so visuals now use the ground baseline while collision logic remains unchanged.
- Fixed obstacle/collectible visibility: `bg-near` is depth 2, so pooled world objects now use depth 5.
- Added explicit render-depth isolation: the collision sprite remains active for physics but is hidden/depth-sent behind the scene while crouching; only `playerCrouch` is visible.
- Rebuilt `player-crouch-atlas.png` with one contiguous lower-body pass overlapping the native-size head; the destination ends at the frame bottom (`y=128`).
- Removed the unused split crouch layer references from `GameScene` and `Player`; crouch mode now renders only the dedicated atlas sprite while the physics sprite is hidden.
- Verification: `npm run typecheck`, `npm run test` (58 passed), and `npm run build` passed.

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

## Current gameplay follow-up

- Audio loops now stop and destroy their Phaser sound instances when deactivated; round-end update exits immediately.
- HUD now reports remaining distance and run completion percentage with stronger contrast.
- Result upgrade cards now explain Kick Power, Shoes, Luck, and Bag effects.
- Validation: `npm run typecheck`, `npm run test` (58 passed), and `npm run build` passed. Repository-wide `npm run format:check` still reports pre-existing formatting drift across many files.

## Gameplay follow-up

- Player physics now follows the full 96x128 player frame; slide keeps the lower 52px body for crouch clearance.
- Result upgrade cards use the compact 360x140 layout again so the image/UI proportion is not oversized.
- Added the `P11_LOW_CART` overhead cart pattern. It is positioned above the ground and is intended to be passed by holding `S` or `ArrowDown`.
- Validation: typecheck, 58 unit tests, and production build passed.

# 2026-08-24

- Implemented character body hitbox alignment, right-aligned distance HUD, and the Round 1-5 selection scene.
- Updated gameplay E2E entry helpers for the Menu -> RoundSelect -> Game flow.
- Fixed crouch falling, atlas border visibility, and round carousel movement at rounds 1 and 5.
- Kept the yellow active round centered and refined crouch composition and intro visibility.
- Refined carousel role swapping for left/current/right round buttons during movement.
- Fixed round carousel transitions so the active round changes only at the centered slot; boundary neighbors remain hidden.
- Fixed exit-gate visibility, connected the player body by rendering one full frame, and made crouch visibly compress toward the grounded feet. Validation: typecheck, 58 unit tests, and build passed.

# 2026-08-26

- Round-specific layout difficulty now uses the selected round as a floor for pattern selection, while preserving shift speed and progression rules. The overhead cart crouch pattern is available from Round 1 and is guaranteed in every generated layout.
- Validation: `npm run typecheck`, `npm run test -- --run` (60 passed), and `npm run build` passed.

- Redistributed obstacle patterns across the route instead of allowing them to cluster near the start. The minimum covered segments now increases from 4 in Round 1 to 6 in Round 5, while the existing seeded layout and obstacle-count rules remain intact.
- Validation: `npm run typecheck`, `npm run test -- --run` (61 passed), multi-seed distribution check, and build pending.
- Removed the onboarding obstacle caps so the complete obstacle layout is shown from the first Round 1 run onward.
- Added overhead sign and box patterns. Overhead obstacles are positioned above the ground so standing collides while crouching passes beneath them.
- Validation: `npm run typecheck`, `npm run test -- --run` (61 passed), and `npm run build` passed.
- Lowered overhead obstacle bottoms from 86px to 60px above the ground. Standing players now overlap them while the 52px crouch body passes below; pooled sensor dimensions are refreshed per obstacle type.

- Removed the 1px inset crop from both normal and crouch player sprites. The cleaned atlas already has transparent borders, and cropping changed the frame coordinate system so crouch feet could render below the shared baseline for one frame.
- Validation: `npm run typecheck`, `npm run test -- --run` (58 passed), and `npm run build` passed.

- Kept the dedicated crouch sprite fixed to `GROUND_Y + PLAYER_FOOT_PADDING` instead of following the physics sprite during body-size correction, removing the visible one-frame foot dip.
- Validation: `npm run typecheck`, `npm run test -- --run` (58 passed), and `npm run build` passed.

- Fixed a one-frame foot dip when crouch starts by immediately resynchronizing the resized Arcade Body and updating the crouch sprite after the physics `POST_UPDATE` phase.
- Validation: `npm run typecheck`, `npm run test -- --run` (58 passed), and `npm run build` passed.

- Corrected the ground baseline using the atlas inspection: player pixels end at y=112 with 16px transparent bottom padding. Added `PLAYER_FOOT_PADDING`, placed the sprite at `GROUND_Y + 16`, aligned both normal/crouch bodies to the y=112 foot line, and made crouch rendering follow the player's actual Y.
- Validation: `npm run typecheck`, `npm run test -- --run` (58 passed), and `npm run build` passed.

- Fixed crouch release sinking by aligning the normal 42x93 body offset to 35px so its bottom matches the crouch body's 76px offset plus 52px height at the shared 128px frame baseline.
- Validation: `npm run typecheck`, `npm run test -- --run` (58 passed), and `npm run build` passed.

- Removed direct `body.y` writes during crouch maintenance and transition; Phaser now derives the body position from the bottom-origin sprite, preventing a one-frame hop when the full body is restored.
- Validation: `npm run typecheck`, `npm run test -- --run` (58 passed), and `npm run build` passed.

- Fixed crouch release popping by anchoring the physics body's bottom and player sprite to `GROUND_Y` whenever the crouch body height changes, and clearing vertical velocity during the transition.
- Validation: `npm run typecheck`, `npm run test -- --run` (58 passed), and `npm run build` passed.

- Expanded the crouch torso and leg crops and added controlled overlap between layers so the head sits closer to the body and the torso no longer appears cut in half.
- Rebuilt crouch layer placement from the feet upward using the scaled leg and torso heights, preventing the head layer from overlapping the body stack.
- Matched crouch layer display sizes to their cropped regions (head 56x34, torso 60x49, legs 52x36) so the layers no longer retain the full source-frame geometry.
- Reapplied fixed head, torso, and leg crops after each atlas frame update to prevent a layer from rendering the full player frame.
- Added alpha and per-animation synchronization guards so the original atlas frame cannot remain visible behind the crouch layers.
- Kept crouch layer visibility synchronized every gameplay frame, preventing the full player frame from showing through or clipping the crouched pose.
- Reworked crouch rendering into cropped head, torso/arms, and legs layers. The head keeps its scale, the torso and legs fold toward the grounded feet, and the full-frame sprite is hidden only while crouching.
- Cleaned the player atlas frame borders by making only connected navy pixels at each 96x128 frame edge transparent.
- Kept player-atlas.png unchanged and switched the theme loader to player-atlas-clean.png.
- Visual check confirmed the navy frame lines are removed while character pixels and status markers remain.
