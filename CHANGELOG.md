# Changelog

## Working tree

- Added sequential round unlocking: a fresh session exposes only Round 1; completing a round opens the next round in the center, while locked rounds are dark red and non-interactive.
- Result navigation now opens the next round by default: Round 1 leads to Round 2, through Round 5, which remains selected after the final round.
- Reworked shutter artwork so the approaching wall uses orange, yellow, and red warning colors instead of the navy collision-looking fill and dark border.
- Fixed Round Select reload crashes by resetting cached round-button references whenever the scene is recreated.
- Added a standard double jump: one grounded/coyote jump plus one additional mid-air jump, reset on landing; a third input remains buffered for landing.
- Restored the destination gate during the run and switch it to the open frame immediately on success; raised its depth so it remains visible above world obstacles.
- Changed post-run restart flow so RUN AGAIN and post-purchase continuation return to Round Select instead of starting a new run immediately.
- Normalized the cleaned player atlas to a common y=112 foot line and aligned the crouch atlas to it, so standing and crouching share one grounded baseline while the crouch pose compresses upward.
- Corrected crouch visual grounding: the normalized crouch atlas reaches the frame bottom, so its bottom-origin sprite now sits on GROUND_Y instead of inheriting the normal sprite's 16px transparent padding.
- Normalized every crouch-atlas frame to a shared opaque foot baseline, eliminating the one-frame foot drop caused by inconsistent source alpha bounds.
- Round entry now opens directly on the player and vending-machine kick preparation view with the charge meter visible; the exit gate stays hidden until a successful result.
- Fixed late-run obstacle visibility by grounding every obstacle texture at `GROUND_Y`, keeping full world scroll (`scrollFactor 1`) and preserving a higher world-object depth.
- Restored visible snacks and obstacles by placing world pickups above the `bg-near` depth layer; their pooled physics and overlap behavior remain unchanged.
- Prevented duplicate head rendering during crouch by removing the physics sprite from the render path and isolating the dedicated crouch sprite at its own depth.
- Rebuilt the crouch atlas from a single composited frame per animation frame: the head remains connected to the compressed lower body, and the feet share the normal ground baseline. Removed the unused split head/torso/legs crouch render layers so no stale pixels can remain visible.
- Fixed charge/alarm loop cleanup to stop and destroy sounds at round end, preventing stacked audio instances.
- Improved HUD contrast and added remaining-distance/run-progress display.
- Added functional descriptions to permanent upgrade cards.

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
- Player hitbox now matches the full character frame; added a slide-only overhead cart obstacle and restored compact upgrade-card proportions.

# Unreleased

- Added progressive round-based obstacle layouts and guaranteed an overhead cart crouch obstacle in every round, including the onboarding layouts.
- Distributed obstacles across the full route. Later rounds cover more segments and retain more complex obstacle combinations.
- Removed the first-run onboarding obstacle reduction; all generated obstacles now remain visible in every round.
- Added varied overhead sign and box obstacles that can be avoided by crouching.
- Lowered overhead obstacles into the standing hitbox while keeping clearance above the crouch hitbox, and synchronized pooled obstacle sensor sizes.

- Removed the redundant atlas crop from player and crouch sprites so both use the same unshifted 96x128 frame coordinates and stable foot baseline.

- Anchored the crouch visual to the fixed artwork foot line instead of the physics sprite position, preventing a visible dip during collider correction.

- Fixed the crouch-start frame where the feet briefly dipped below the ground by syncing the resized body immediately and refreshing crouch visuals after physics completes.

- Matched the player and crouch pose to the actual sprite foot pixels, accounting for the atlas's 16px transparent bottom padding so the feet sit on the ground.

- Aligned normal and crouch collision-body bottoms to the same frame baseline, preventing the player from sinking below the ground when crouch is released.

- Removed direct Arcade Body position writes during crouch, preventing Phaser's sprite/body resynchronization from producing a release hop.

- Fixed the player appearing to jump when releasing crouch by keeping the feet anchored to the ground while restoring the full collision body.

- Adjusted crouch layer crops and overlap offsets to lower the head, restore the missing middle torso pixels, and keep the folded body connected.
- Repositioned crouch layers as a grounded stack, eliminating overlapping head/body regions that made the normal head appear to remain behind the crouched pose.
- Sized crouch layers to their crop rectangles instead of retaining the full 96x128 source frame, preventing hidden source areas from affecting the folded pose.
- Reapplied crouch layer crop rectangles after every animation frame change so the head layer cannot expand back to the full source frame.
- Fully suppressed the source player frame during crouch with visibility and alpha guards, preventing the original head from showing through after animation frame updates.
- Fixed crouch rendering so the original full-frame player sprite stays hidden for the entire crouch state and cannot show through the folded layers.
- Reworked crouch rendering into head, torso/arms, and legs layers so the pose folds at the joints instead of uniformly shrinking the full character.
- Applied player-atlas-clean.png, a cleaned copy of the player atlas with connected navy frame-border pixels made transparent. The original atlas remains unchanged.
- Added Round 1-5 selection between the main menu and gameplay.
- Tightened the player hitbox and kept crouch visuals independent from physics body sizing.
- Right-aligned the distance HUD with a 32px screen margin.
- Fixed crouch ground handling, removed the player atlas frame border, and corrected round carousel edge visibility and motion.
- Kept the active round centered, separated crouch head/body visuals, and hid the exit gate during gameplay.
- Refined round carousel transitions so the selected round remains centered and neighboring rounds rotate into place.
- Fixed carousel direction mapping so a right move resolves to previous on the left, selected next in the center, and following next on the right.
- Restored the exit gate during gameplay, removed the detached head overlay, and changed crouch to a foot-anchored squash transition.
