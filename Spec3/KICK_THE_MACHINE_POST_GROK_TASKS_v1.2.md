# KICK THE MACHINE! — KTM-034~048 Post-Grok Asset Integration Tasks

본 파일은 Grok 에셋 생성 완료 이후 수행하는 실행 티켓이다. 상세 규칙은 `KICK_THE_MACHINE_POST_GROK_ASSET_INTEGRATION_SPEC_v1.2_KR.md`가 우선한다.

## 공통 규칙

- 기존 `v1.1.0` 태그를 이동·삭제·덮어쓰지 않는다.
- 작업 브랜치는 `phase3/grok-asset-integration`이다.
- 한 요청에는 한 티켓만 수행한다.
- 티켓 시작 전 브랜치, SHA, working tree, 선행 산출물을 확인한다.
- 게임 규칙, 상태 머신, 밸런스, 저장 스키마, 물리 센서는 변경하지 않는다.
- 누락·불합격 에셋을 placeholder나 코드 도형으로 채우지 않는다.
- HUMAN APPROVAL을 Codex가 대신 기록하지 않는다.
- 각 티켓은 `CODEX_LOG.md`, `CHANGELOG.md`, 필요 시 `DECISIONS.md`를 갱신한다.

공통 품질 명령:

```bash
npm run typecheck
npm run format:check
npm run test
npm run build
```

---

## KTM-034 — Grok asset intake freeze and provenance audit

**Dependencies:** KTM-033, 실제 생성본 접근 가능

### Requirements

- Create/switch to `phase3/grok-asset-integration` from accepted `v1.1.0`.
- Copy raw, selected, prompts, metadata, and review files under `artifacts/asset-source/grok-v1/`.
- Generate immutable source SHA-256 list.
- Audit 98 required and 7 optional manifest entries.
- Check watermark, signature, brand, readable text, crop, duplicate, missing file, design drift, and provenance.
- Create `ASSET_INTAKE_REPORT.md` and `ASSET_BLOCKERS.md`.
- Do not modify game code or image content.

### Acceptance

- [ ] Required file count is exact or every gap is a blocker with job ID.
- [ ] Source files are frozen and checksummed.
- [ ] Required provenance/license gaps are zero.
- [ ] Human approver and date are recorded.
- [ ] Game source diff is zero.

### Blockers

- Watermark or unverified rights.
- Required file cannot be mapped to manifest.
- Actual asset folder is unavailable.

---

## KTM-035 — Manifest reconciliation and asset lock

**Dependencies:** KTM-034 PASS

### Requirements

- Reconcile source filename, job ID, asset ID, required flag, target dimensions, Phaser key, and atlas.
- Separate 98 required and 7 optional entries.
- Fill `ASSET_LICENSES.md` with actual records.
- Create `artifacts/asset-build/asset-lock.json`.
- Detect duplicates and case-sensitive path conflicts.

### Acceptance

- [ ] Required unmapped count is 0.
- [ ] Duplicate asset/job/frame key count is 0.
- [ ] Optional items do not block required build.
- [ ] Asset lock contains source SHA and human approval.

---

## KTM-036 — Deterministic normalization pipeline

**Dependencies:** KTM-035

### Requirements

- Review and adapt the existing deterministic post-process scripts.
- Produce exact-size RGBA processed images without mutating source files.
- Apply chroma removal, green-spill cleanup, sRGB conversion, metadata stripping, canvas alignment, and transparent RGB cleanup.
- Add `npm run assets:normalize` wrapper.
- Verify repeat-build SHA stability.

### Acceptance

- [ ] All required processed files have exact dimensions/channels.
- [ ] Visible green halo is 0; numeric edge threshold passes.
- [ ] Fully transparent RGB is normalized.
- [ ] Same input produces same hashes.
- [ ] Unfixable frames are rejected instead of hidden.

---

## KTM-037 — Player frame QA and player atlas

**Dependencies:** KTM-036

### Requirements

- Generate state contact sheets for 44 required player frames.
- Measure foot baseline, center alignment, size, character identity, and run-loop continuity.
- Verify kick contact and jump rising/apex/falling readability.
- Build deterministic player atlas/JSON with no rotation or trim.
- Add frame count/FPS/key tests.

### Acceptance

- [ ] 44 frames approved.
- [ ] Foot baseline ±2 px and center limits pass.
- [ ] Extra limbs, blur, and design drift count is 0.
- [ ] Atlas keys match manifest exactly.
- [ ] Human contact-sheet approval exists.

### Forbidden

- Per-frame runtime offsets.
- Physics body changes.
- Optional bag overlay integration.

---

## KTM-038 — World atlas and backgrounds

**Dependencies:** KTM-036

### Requirements

- Process machine 5, snacks 12, obstacles 10, shutter 4, exit 2.
- Build world atlas/JSON.
- Convert three 2048×720 backgrounds.
- Verify background seams and object confusion.
- Prepare debug-only visual/sensor overlay capture.

### Acceptance

- [ ] World frame count is 33.
- [ ] State dimensions/origins are stable.
- [ ] All snacks are distinguishable at 48×48.
- [ ] Background seam and foreground occlusion count is 0.
- [ ] Human approval exists.

---

## KTM-039 — UI/VFX atlas and marketing separation

**Dependencies:** KTM-036

### Requirements

- Build UI atlas with 12 keys and VFX atlas with 6 keys.
- Verify 24 px readability and grayscale status differentiation.
- Keep marketing 4 and optional bag 3 outside runtime imports.
- Add build test that optional/marketing source cannot enter `dist/`.

### Acceptance

- [ ] UI/VFX keys match manifest.
- [ ] SAFE/WARNING/DANGER remain distinguishable in grayscale.
- [ ] Transparent edge defects are 0.
- [ ] Runtime marketing imports are 0.

---

## KTM-040 — ThemeManifest and loader integration

**Dependencies:** KTM-037, KTM-038, KTM-039

### Requirements

- Map all production atlas/background paths in existing theme config.
- Add asset version/cache busting.
- Load all required runtime images before MENU.
- Fail loudly in development/test on missing files/keys.
- Preserve production fallback counter for actual load failure.
- Ensure raw/selected/prompt files are excluded from build.

### Acceptance

- [ ] Asset 404 and frame lookup failure count is 0.
- [ ] Normal boot fallback count is 0.
- [ ] Round-time image network requests are 0.
- [ ] External image requests are 0.

---

## KTM-041 — Player animation runtime integration

**Dependencies:** KTM-040

### Requirements

- Register idle, charge, kick, run, jump, stumble, win, caught animations.
- Apply exact frame counts, FPS, and loop contracts.
- Map game states/events without making animation completion authoritative.
- Select jump frames by existing vertical state.
- Preserve physics, timing, scoring, and save behavior.

### Acceptance

- [ ] No wrong-frame flash during transitions.
- [ ] Origin/scale is identical across states.
- [ ] `animationcomplete` does not control game result.
- [ ] Same seed/input produces identical gameplay outputs to v1.1.0.

---

## KTM-042 — World object and sensor alignment integration

**Dependencies:** KTM-040

### Requirements

- Connect machine states to existing events.
- Map all 12 snack IDs.
- Connect obstacle active/triggered states.
- Connect shutter proximity states and exit states.
- Measure visual/sensor alignment with debug-only overlay.

### Acceptance

- [ ] Obstacle visual/sensor side error is at most 8 px.
- [ ] Ground contact error is at most ±2 px.
- [ ] Triggered state reads within 100 ms.
- [ ] Shutter visual state matches authoritative distance stage.
- [ ] Physics/balance diff is zero.

---

## KTM-043 — Background, UI, and VFX integration

**Dependencies:** KTM-040, KTM-042

### Requirements

- Apply parallax 0.15/0.35/0.60 and looping backgrounds.
- Replace HUD/settings icons without changing hit areas.
- Connect VFX only to existing domain events.
- Implement Reduced Motion branches.
- Verify 1280×720 and 667×375 layouts.

### Acceptance

- [ ] Background seam/occlusion count is 0.
- [ ] UI interaction hit areas are unchanged.
- [ ] Particle active cap remains 40.
- [ ] Reduced Motion has no information loss.

---

## KTM-044 — Visual readability and accessibility pass

**Dependencies:** KTM-041, KTM-042, KTM-043

### Requirements

- Review grayscale, small viewport, safe area, muted, and Reduced Motion states.
- Tune only non-gameplay visual parameters within approved bounds.
- Ensure player/reward/obstacle/shutter hierarchy.
- Produce human visual approval report.

### Acceptance

- [ ] Critical silhouette confusion count is 0.
- [ ] Required HUD elements are readable at 667×375.
- [ ] Critical status has non-color cues.
- [ ] iPhone/Android landscape safe area passes.

---

## KTM-045 — Asset performance and memory optimization

**Dependencies:** KTM-044

### Requirements

- Measure atlas/background bytes, total transfer, decoded texture memory, first PLAY, FPS, 1% low, and long-run memory.
- Optimize in mandated order without changing gameplay or content count.
- Produce `ASSET_PERFORMANCE_REPORT.md`.

### Acceptance

- [ ] Images ≤ 5.5 MB.
- [ ] Initial compressed transfer ≤ 8 MB.
- [ ] Decoded texture memory ≤ 96 MB.
- [ ] First PLAY ≤ 3.0 s.
- [ ] Mid-tier mobile average FPS ≥ 50.
- [ ] 20-minute/100-run sustained memory growth < 10%.

---

## KTM-046 — Visual regression, gameplay invariants, and device QA

**Dependencies:** KTM-045

### Requirements

- Create at least 14 deterministic visual snapshots.
- Compare authoritative gameplay outputs against v1.1.0.
- Run unit, integration, E2E, visual, soak, browser, and mobile matrix.
- Classify every open issue P0–P3.
- Require human approval for snapshot baselines.

### Acceptance

- [ ] P0/P1 count is 0.
- [ ] Unapproved P2 count is 0.
- [ ] Gameplay invariant diff is 0.
- [ ] Asset 404/decode/fallback count is 0.
- [ ] Clean-clone RC build is reproducible.

---

## KTM-047 — Submission media and v1.2.0 RC

**Dependencies:** KTM-046

### Requirements

- Tag `v1.2.0-rc.1`.
- Capture real gameplay screenshots from the RC.
- Use optional marketing assets only when they do not misrepresent gameplay.
- Keep all marketing files outside runtime bundle.
- Verify production contains no capture/test/debug hooks.

### Acceptance

- [ ] Marketing runtime import count is 0.
- [ ] Gameplay screenshots are from the actual RC.
- [ ] Misleading feature/character depiction count is 0.
- [ ] Production test/capture hook count is 0.

---

## KTM-048 — v1.2.0 release, rollback, and handoff

**Dependencies:** KTM-047

### Requirements

- Fix approved release blockers only.
- Build and deploy production.
- Run incognito and mobile-data smoke tests.
- Complete release sign-off, changelog, README, licenses, asset reports, and rollback instructions.
- Tag `v1.2.0` without changing `v1.1.0`.

### Acceptance

- [ ] Public URL opens without login/install/permission.
- [ ] One success, one failure, replay, and persistence smoke pass.
- [ ] 404, console error, and external runtime request count is 0.
- [ ] P0/P1 and unapproved P2 count is 0.
- [ ] Deployed SHA equals `v1.2.0` tag.
- [ ] Rollback to preserved v1.1.0 artifact is technically verified.
