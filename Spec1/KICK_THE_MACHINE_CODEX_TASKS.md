# CODEX_TASKS.md — KICK THE MACHINE!


Execute tickets in numerical order. Work on one ticket per request. A later ticket may not be started until all dependencies pass their acceptance checks. The detailed game rules remain in `KICK_THE_MACHINE_DEVELOPMENT_SPEC.md`; this file defines implementation sequencing and ticket completion.


## KTM-001 — Project scaffold and quality gates

**Dependencies:** None

### Requirements

- Create Vite TypeScript project with exact pinned versions.

- Add scripts from the specification.

- Configure strict tsconfig, Prettier, Vitest, Playwright skeleton.

- Create required documentation files and empty directories.

### Acceptance

- [ ] `npm ci` succeeds.

- [ ] `npm run typecheck`, `format:check`, `test`, `build` succeed.

- [ ] A minimal page renders without console errors.

### Forbidden / Out of scope

- Do not install Phaser plugins or UI frameworks.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```

## KTM-002 — Authoritative data, types, constants, and SeededRng

**Dependencies:** KTM-001

### Requirements

- Implement constants, snack, upgrade, shift, and pattern typed data exactly as specified.

- Implement hash32 and deterministic SeededRng.

- Add startup invariant validation.

### Acceptance

- [ ] Unit tests cover duplicate IDs, weights, ranges, rarity sums, seed determinism, fallback IDs.

### Forbidden / Out of scope

- Do not create Phaser entities yet.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```

## KTM-003 — SaveSystem and GameSession

**Dependencies:** KTM-002

### Requirements

- Implement SaveDataV1 defaults, validation, corruption backup, memory fallback.

- Implement GameSession with immutable round snapshots and settings.

- Add reset with two-step confirmation API.

### Acceptance

- [ ] Save unit tests cover normal, missing, corrupt, blocked storage.

- [ ] No PII or network calls.

### Forbidden / Out of scope

- Do not build menu visuals beyond test fixtures.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```

## KTM-004 — Boot, Menu, scale, and fatal error fallback

**Dependencies:** KTM-001, KTM-003

### Requirements

- Create Phaser game config at 1280x720 FIT/CENTER.

- Implement BootScene and MenuScene.

- Create procedural placeholder textures.

- Implement rotate and fatal error DOM overlays.

### Acceptance

- [ ] PLAY visible and actionable.

- [ ] Landscape resize works.

- [ ] Portrait pauses and shows overlay.

- [ ] Asset failure uses placeholder.

### Forbidden / Out of scope

- No game loop yet.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```

## KTM-005 — RoundStateMachine and GameScene skeleton

**Dependencies:** KTM-002, KTM-004

### Requirements

- Implement allowed transitions and hooks.

- Implement GameScene lifecycle and reset without Scene restart.

- Implement idempotent endRound shell.

### Acceptance

- [ ] All valid/invalid transitions tested.

- [ ] Ten resets do not increase listener count.

### Forbidden / Out of scope

- No physics behavior beyond placeholders.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```

## KTM-006 — InputSystem, charge meter, and KickSystem

**Dependencies:** KTM-005

### Requirements

- Unify keyboard/mouse/touch semantic input.

- Implement charge boundaries, auto overcharge, spawn count calculation.

- Implement kick timeline and charge UI.

### Acceptance

- [ ] Boundary tests pass.

- [ ] Release input cannot become immediate jump.

- [ ] Kick occurs exactly once per round.

### Forbidden / Out of scope

- Do not implement snack placement yet; emit typed result.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```

## KTM-007 — PlayerController, ground, jump, and camera

**Dependencies:** KTM-005, KTM-006

### Requirements

- Implement player body, auto-run, coyote time, jump buffer, input lock.

- Implement camera modes and parallax placeholders.

- Implement cached speed formula and stumble API.

### Acceptance

- [ ] Keyboard/touch jump parity.

- [ ] Speed monotonic tests.

- [ ] No double jump.

### Forbidden / Out of scope

- Do not add obstacle collision yet.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```

## KTM-008 — PatternSpawner and object pools

**Dependencies:** KTM-002, KTM-005

### Requirements

- Implement 7 segments, 11 patterns, constraints, 50-attempt fallback.

- Implement snack and obstacle pools.

- Assign generated snack definitions to typed slots.

### Acceptance

- [ ] 50 seeds × 5 shifts satisfy constraints.

- [ ] Same seed reproduces pattern and snack layout.

- [ ] Pool counts remain bounded.

### Forbidden / Out of scope

- No scoring or collision effects yet.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```

## KTM-009 — Snack collection, weight, combo, and HUD

**Dependencies:** KTM-007, KTM-008

### Requirements

- Implement atomic snack collection and bag-full rejection.

- Implement collected record list, combo, potential value, weight, speed recalc.

- Implement HUD panels and proximity placeholder.

### Acceptance

- [ ] Collection is idempotent.

- [ ] Bag capacity boundary tested.

- [ ] HUD values match domain snapshot.

### Forbidden / Out of scope

- Do not implement settlement or upgrades.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```

## KTM-010 — Obstacles and CollisionResolver

**Dependencies:** KTM-007, KTM-008, KTM-009

### Requirements

- Implement 5 sensors and severity effects.

- Implement invulnerability, stumble replacement, combo reset, item drops.

- Deactivate triggered obstacle.

### Acceptance

- [ ] Repeated callbacks affect state once.

- [ ] Drop subtracts exact stored value and weight.

- [ ] Minimum speed maintained.

### Forbidden / Out of scope

- Obstacles must not physically block player.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```

## KTM-011 — ShutterSystem and round ending

**Dependencies:** KTM-007, KTM-010

### Requirements

- Implement shift speed curve, gap stages, HUD/audio events.

- Implement exit, shutter, timeout endings and priority.

- Implement settle animations within 1200ms.

### Acceptance

- [ ] Success and failure deterministic seeds.

- [ ] Concurrent triggers produce one result.

- [ ] Pause freezes elapsed time.

### Forbidden / Out of scope

- No result upgrade UI yet.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```

## KTM-012 — Settlement, ResultOverlay, upgrades, and shifts

**Dependencies:** KTM-003, KTM-009, KTM-011

### Requirements

- Implement combo-aware settlement, escape multiplier, bonuses, failure payout.

- Implement 2x2 upgrade cards, one purchase, recommendation, run again.

- Persist stats and compute shift from wins.

### Acceptance

- [ ] First win bonus occurs once.

- [ ] Duplicate purchase blocked.

- [ ] Reload keeps progress.

### Forbidden / Out of scope

- No monetization or separate shop scene.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```

## KTM-013 — Tutorial, pause, rotate, and settings polish

**Dependencies:** KTM-004, KTM-006, KTM-012

### Requirements

- Implement contextual tutorial sequence.

- Implement pause/blur/visibility and 3-2-1 resume.

- Implement sound and reduced-motion settings persistence.

### Acceptance

- [ ] Charging pause returns to READY.

- [ ] Run pause resumes exact state.

- [ ] Tutorial saves after first result.

### Forbidden / Out of scope

- Tutorial must not stop gameplay.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```

## KTM-014 — Audio and game juice

**Dependencies:** KTM-006, KTM-009, KTM-011, KTM-013

### Requirements

- Implement audio unlock, channels, rate limits, fallback.

- Implement specified kick/collect/warning/result feedback.

- Implement reduced-motion branch.

### Acceptance

- [ ] Muted play remains understandable.

- [ ] Audio failure does not block play.

- [ ] No prohibited flash frequency.

### Forbidden / Out of scope

- Do not add background music.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```

## KTM-015 — Complete unit and integration test suite

**Dependencies:** KTM-002, KTM-003, KTM-004, KTM-005, KTM-006, KTM-007, KTM-008, KTM-009, KTM-010, KTM-011, KTM-012, KTM-013, KTM-014

### Requirements

- Implement all UT-001..UT-016 and integration checks.

- Remove flaky time dependence using injected clocks/fake timers.

- Add coverage for error fallback and listener cleanup.

### Acceptance

- [ ] `npm run test` passes repeatedly 5 times.

- [ ] No test depends on random wall-clock values.

### Forbidden / Out of scope

- Do not weaken assertions to make tests pass.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```

## KTM-016 — Playwright E2E and test hooks

**Dependencies:** KTM-015

### Requirements

- Implement dev/test-only `window.__KTM_TEST__`.

- Implement E2E-001..E2E-014.

- Capture traces/screenshots only on failure.

### Acceptance

- [ ] `npm run test:e2e` passes in Chromium and configured WebKit.

- [ ] Production build has no test hook.

### Forbidden / Out of scope

- Do not expose cheats in production.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```

## KTM-017 — Performance, memory, and browser QA

**Dependencies:** KTM-016

### Requirements

- Profile object counts, allocations, bundle, network, memory.

- Fix listener/pool leaks.

- Run desktop and mobile landscape manual matrix.

### Acceptance

- [ ] Meet performance budgets or document measured exception for human approval.

- [ ] 10-minute run has stable pool/listener counts.

### Forbidden / Out of scope

- No feature additions.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```

## KTM-018 — Deployment, documentation, and submission build

**Dependencies:** KTM-017

### Requirements

- Finalize README, CODEX_LOG, CHANGELOG, DECISIONS, ASSET_LICENSES.

- Build static dist and deploy.

- Run incognito/public URL smoke checks.

### Acceptance

- [ ] All Definition of Done checks completed.

- [ ] Public URL requires no login and has no runtime external requests.

### Forbidden / Out of scope

- Do not change gameplay balance except documented release-blocking fix.

### Required completion commands

```bash

npm run typecheck

npm run format:check

npm run test

```
