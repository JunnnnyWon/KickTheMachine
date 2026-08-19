# KICK_THE_MACHINE_POST_MVP_TASKS.md

KTM-001~018 완료 이후 실행하는 Phase 2 티켓이다. 숫자 순서를 바꾸지 않는다. 한 요청에는 한 티켓만 수행한다. 상세 제품 규칙은 `KICK_THE_MACHINE_POST_MVP_DEVELOPMENT_SPEC.md`와 v1.0.0 명세가 우선한다.

공통 완료 명령:

```bash
npm run typecheck
npm run format:check
npm run test
npm run build
```

각 티켓은 `CODEX_LOG.md`, `CHANGELOG.md`, 필요 시 `DECISIONS.md`를 갱신한다.

## KTM-019 — Code-complete baseline audit and freeze

**Dependencies:** KTM-018

### Requirements

- Verify clean working tree or record every pre-existing change.
- Create immutable tag `ktm-v1.0.0-code-complete` at the accepted commit.
- Create or switch to `phase2/release-candidate`.
- Run the full existing test/build/E2E suite without changing gameplay.
- Measure bundle, assets, first PLAY, runtime network, pool/listener counts, FPS, and visible placeholders.
- Create `PHASE2_BASELINE_REPORT.md` and baseline artifacts.
- Add `audit:baseline` using existing dependencies or Node built-ins.

### Acceptance

- [ ] Existing tests and build pass from a clean install.
- [ ] Every current failure or mismatch has a reproducible entry.
- [ ] No gameplay, balance, UI, or asset behavior changed.
- [ ] Tag and branch are documented.
- [ ] Baseline report contains actual numbers, not estimates.

### Release blockers

- Any P0/P1 existing defect.
- Missing source commit for the deployed build.
- Test result cannot be reproduced.

### Forbidden

- Do not fix discovered gameplay issues inside this ticket.
- Do not replace assets or rebalance.

### Extra commands

```bash
npm run audit:baseline
npm run test:e2e
```

## KTM-020 — Theme lock, copy separation, and theme manifest

**Dependencies:** KTM-019

### Requirements

- Create `docs/THEME_LOCK.md` with all required fields and approval slots.
- If no approved alternative exists, lock the vending-machine theme.
- Move user-facing strings to `src/config/copy.ts`.
- Create typed `ThemeManifest` and `src/config/theme.ts`.
- Map every required production asset key without importing final assets yet.
- Preserve internal domain class names and core gameplay.

### Acceptance

- [ ] HUMAN APPROVAL is recorded before ticket completion.
- [ ] No duplicate user-facing gameplay string remains outside approved copy modules except tests.
- [ ] Theme manifest has one and only one value for every required key.
- [ ] Existing tests still pass with unchanged rules.

### Forbidden

- No bulk rename of KickSystem/SnackSystem/ShutterSystem.
- No multi-theme selector or conditional balance.
- No final asset production in this ticket.

## KTM-021 — Production asset manifest, audit, and loader contract

**Dependencies:** KTM-020

### Requirements

- Add final asset directory structure and manifests.
- Implement `audit:assets` for missing, unused, oversized, unlicensed, placeholder, and case-mismatch files.
- Add explicit production fallback counters.
- Ensure development fails loudly on missing required keys.
- Update `ASSET_LICENSES.md` template and coverage checks.
- Define atlas frames and animation key contracts.

### Acceptance

- [ ] Empty or temporary asset slots are reported as failures until final assets arrive.
- [ ] Linux case-sensitive path audit passes for available files.
- [ ] Normal load and forced single-file failure tests pass.
- [ ] No new runtime network dependency.

### Forbidden

- Do not silently mark missing assets as complete.
- Do not add asset pipeline dependencies without DECISIONS approval.

### Extra commands

```bash
npm run audit:assets
```

## KTM-022 — Integrate all production art

**Dependencies:** KTM-021

### Requirements

- Integrate player state animations, source device, 12 rewards, 5 obstacles, pursuer, exit, three backgrounds, UI icons, and VFX atlas.
- Align origins, pivots, scale, body-to-visual bounds, and parallax.
- Remove all visible placeholder references from the normal route.
- Preserve procedural fallback only for actual load failure.
- Verify grayscale and small-viewport readability.

### Acceptance

- [ ] Asset audit passes with visible placeholder count 0.
- [ ] Every player animation has the required minimum states.
- [ ] Obstacle visual/sensor error is at most 8px per side.
- [ ] Background seams are not visible in a full run.
- [ ] Total image budget is within hard limit.

### Forbidden

- No new rewards, obstacles, maps, or gameplay states.
- No physics body change just to match animation frames.

## KTM-023 — Final menu, HUD, result, pause, and copy

**Dependencies:** KTM-020, KTM-022

### Requirements

- Implement final MENU hierarchy and record display.
- Limit persistent RUN HUD to the specified elements.
- Implement final RESULT count-up, skip, button lock, upgrade recommendation, and run-again flow.
- Apply final copy keys and remove debug labels.
- Validate 1280×720 and 667×375 readability.
- Preserve keyboard-only navigation.

### Acceptance

- [ ] PLAY is immediately visible.
- [ ] RESULT success/fail is distinguishable within 300ms.
- [ ] Count-up completes within 700ms and can be skipped.
- [ ] One input cannot both skip and start the next run.
- [ ] UI buttons do not trigger gameplay input.

### Forbidden

- No separate shop, record, or credit scene.
- No long-form tutorial page.

## KTM-024 — Animation, VFX, shutter warning, and game-feel pass

**Dependencies:** KTM-022, KTM-023

### Requirements

- Implement the specified animation and VFX timings.
- Add perfect kick, collection rarity, stumble, proximity, success, and caught feedback.
- Add shutter warning hysteresis.
- Implement complete Reduced Motion branches.
- Keep all effects event-driven and independent of scoring/physics.

### Acceptance

- [ ] Effects never alter authoritative results.
- [ ] Particle, shake, flash, and hit-stop limits pass.
- [ ] Reduced Motion conveys the same state information.
- [ ] Input is not lost during hit-stop.
- [ ] Visual snapshot states can be frozen deterministically.

### Forbidden

- No shader or plugin requiring a new runtime dependency.
- No full-screen flash at prohibited frequency.

## KTM-025 — Final sound effects and mix

**Dependencies:** KTM-021, KTM-024

### Requirements

- Replace temporary sounds with final licensed SFX.
- Implement voice limits, rate limits, gain hierarchy, and loop lifecycle.
- Verify unlock, mute persistence, pause/resume, and file failure fallback.
- Record every audio asset in `ASSET_LICENSES.md`.
- Keep BGM absent.

### Acceptance

- [ ] Audio asset audit passes.
- [ ] No clipping or uncontrolled voice accumulation in rapid collection.
- [ ] Alarm loop cannot duplicate after pause/resume.
- [ ] iOS Safari and desktop Safari unlock tests pass.
- [ ] Muted play remains fully understandable.

### Forbidden

- No BGM.
- No remote streaming or audio CDN.

## KTM-026 — Input feel and first-three-run onboarding

**Dependencies:** KTM-023, KTM-024

### Requirements

- Measure primary input-to-feedback latency.
- Preserve semantic input, lock, coyote, and buffer contracts.
- Implement lifetime Run 0, 1, 2 onboarding profiles exactly.
- Add contextual messages with one-shot rules.
- Add tests for reset, blocked storage, reload, and multi-touch.

### Acceptance

- [ ] Repeated input visual response remains under 50ms in target environment.
- [ ] Charge release never becomes a jump.
- [ ] Run 0~2 profile and Run 3+ normal behavior are deterministic.
- [ ] No forced success or hidden score penalty.
- [ ] Onboarding never pauses gameplay.

### Forbidden

- No new mandatory input or movement mechanic.
- No separate tutorial scene.

## KTM-027 — Deterministic balance simulator and economy candidate

**Dependencies:** KTM-019, KTM-026

### Requirements

- Implement `simulate:balance` with CAUTIOUS, NORMAL, GREEDY policies.
- Use authoritative game formulas and seeded layouts.
- Run at least 2,000 seeds per Shift and profile.
- Produce JSON, CSV, distributions, and failing seed list.
- Tune one variable family per commit within allowed limits.
- Create `BALANCE_CHANGELOG.md`.

### Acceptance

- [ ] Shift success targets pass for NORMAL.
- [ ] Cautious/normal/greedy invariants pass.
- [ ] No unreachable mandatory path in 10,000-seed validation.
- [ ] Economy progression targets pass.
- [ ] All modified values are centralized and documented.

### Forbidden

- Do not weaken the simulator to fit desired results.
- Do not change failure payout or settlement formula without CR approval.
- Do not modify multiple variable families in one tuning commit.

### Extra commands

```bash
npm run simulate:balance -- --seeds 2000 --shifts 1,2,3,4,5
```

## KTM-028 — Local records and instant replay polish

**Dependencies:** KTM-023, KTM-027

### Requirements

- Display existing BEST and WINS on MENU and RESULT.
- Preserve SaveDataV1; do not add a save version.
- Implement result count-up skip and second-input run-again behavior.
- Ensure upgrade purchase and run-again remain mutually exclusive.
- Add keyboard and touch parity tests.

### Acceptance

- [ ] Save migration is unnecessary and existing saves remain unchanged.
- [ ] Record values match authoritative SaveSystem values.
- [ ] RESULT-to-next-input median is at most 2 seconds in test runs.
- [ ] Duplicate purchase or duplicate round start is impossible.

### Forbidden

- No online leaderboard, history list, achievements, or new currency.

## KTM-029 — Human playtest, issue triage, and validated fixes

**Dependencies:** KTM-025, KTM-027, KTM-028

### Requirements

- Run the minimum playtest protocol with non-team participants.
- Record observations without prompting during the first three runs.
- Create playtest report and issue register.
- Fix P0/P1 and approved P2 issues only.
- Re-run affected automation and targeted retest.
- Freeze a balance candidate after acceptance.

### Acceptance

- [ ] Minimum sample and device split achieved.
- [ ] Quantitative acceptance thresholds pass.
- [ ] Hard failure condition count is 0.
- [ ] Every fix references a playtest issue ID.
- [ ] No speculative feature added from a single comment.

### Forbidden

- Codex cannot fabricate participant data.
- Do not collect PII.
- Do not turn preferences into new scope without approval.

## KTM-030 — Mobile, safe-area, orientation, and accessibility final pass

**Dependencies:** KTM-026, KTM-029

### Requirements

- Verify target viewport, touch targets, safe areas, visualViewport resize, and orientation pause/resume.
- Complete keyboard focus and non-color cues.
- Verify reduced motion and mute states.
- Add E2E cases for pointercancel, multi-touch, UI propagation, orientation, and storage block.
- Run the browser/device matrix.

### Acceptance

- [ ] iPhone Safari and Android Chrome landscape are playable.
- [ ] No required control is under 64 logical px.
- [ ] Keyboard-only full loop passes.
- [ ] All critical states have non-color indication.
- [ ] Orientation change does not alter round timer or create duplicate audio/listeners.

### Forbidden

- No portrait gameplay mode.
- No platform-specific gameplay advantage.

## KTM-031 — Final performance, bundle, loading, and memory optimization

**Dependencies:** KTM-022 through KTM-030

### Requirements

- Measure final transfer, JS, image, audio, first PLAY, FPS, 1% low, memory, pools, and listeners.
- Optimize in the mandated order.
- Keep visual and gameplay contracts intact.
- Generate final performance report.
- Verify zero runtime external requests.

### Acceptance

- [ ] All hard budgets pass.
- [ ] 20-minute or 100-round run has no sustained leak.
- [ ] No feature or content removed without approval.
- [ ] Production source contains no debug-only instrumentation.

### Forbidden

- No lower physics frequency or hidden difficulty reduction for performance.
- No unapproved dependency or CDN.

### Extra commands

```bash
npm run audit:assets
npm run test:soak
```

## KTM-032 — Full regression, visual snapshots, soak, and RC QA

**Dependencies:** KTM-031

### Requirements

- Create and lock 25 golden seeds.
- Implement deterministic visual screenshot suite.
- Run full unit, integration, E2E, visual, balance, soak, and browser matrix.
- Classify every open issue P0~P3.
- Create `RELEASE_SIGNOFF.md` draft with exact results.
- Produce `v1.1.0-rc.1` candidate.

### Acceptance

- [ ] P0/P1 0.
- [ ] Unapproved P2 0.
- [ ] Visual diff stays within threshold or approved baseline update.
- [ ] All golden seeds remain within expected result ranges.
- [ ] Release candidate can be built from a clean clone.

### Forbidden

- No feature addition or balance tuning after the RC candidate except blocker fix.
- Do not auto-approve screenshot changes.

### Extra commands

```bash
npm run check
npm run test:e2e
npm run test:visual
npm run simulate:balance -- --seeds 2000 --shifts 1,2,3,4,5
npm run test:soak
npm run build
```

## KTM-033 — Final release, public deployment, rollback, and handoff

**Dependencies:** KTM-032

### Requirements

- Fix only approved release blockers.
- Build production `dist/` and optional local-only `dist-capture/`.
- Prove production bundle contains no test/capture hooks.
- Deploy to public URL and run incognito/mobile-data smoke.
- Complete release report, sign-off, README, changelog, licenses, and rollback instructions.
- Tag `v1.1.0` and archive previous deploy artifact.

### Acceptance

- [ ] Public URL opens without login, install, or permission request.
- [ ] PLAY appears within hard budget.
- [ ] One complete run and persistence test pass.
- [ ] Asset 404, console error, and external runtime request count are 0.
- [ ] All required documents and artifacts exist.
- [ ] Rollback procedure has been dry-run or technically verified.

### Forbidden

- No feature, refactor, dependency upgrade, or last-minute balance change.
- Never deploy `dist-capture/` as the submission build.

### Extra commands

```bash
npm run report:release
npm run build
```
