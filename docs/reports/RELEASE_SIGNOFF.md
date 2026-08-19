# RELEASE_SIGNOFF (draft)

Version: 1.1.0-rc.1 (technical candidate)
Date: 2026-08-19

Public URL `https://kickthemachine.junnnny.kr` still serves **v1.0.0**. Do not tag `v1.1.0` or replace `/opt/kickthemachine/html` until G5.

## Gates

| Gate                 | Status                                                                                |
| -------------------- | ------------------------------------------------------------------------------------- |
| G0 Baseline Lock     | Pass (KTM-019, tag `ktm-v1.0.0-code-complete`)                                        |
| G1 Theme Lock        | Pass (`docs/THEME_LOCK.md`, 원준 2026-08-19)                                          |
| G2 Asset Complete    | Technical pass (`npm run audit:assets`)                                               |
| G3 Feel Complete     | Technical pass (VFX/copy/SFX in-repo; no device Safari unlock retest)                 |
| G4 Balance Candidate | Simulator ran; §12.4 NORMAL bands **not** met in the 1D model; MUST numbers unchanged |
| G5 Playtest Accepted | **Fail / blocked** — no T01–T05 sample                                                |
| G6 Release Candidate | Partial — automation green, G4/G5 open                                                |
| G7 Release           | **Not started**                                                                       |

## Automation

- `npm run typecheck` / `test` (58) / `build` pass
- `npm run test:e2e` 28 passed (Chromium + WebKit)
- `npm run test:e2e:prod` 4 passed
- `npm run test:visual` 1 passed
- `npm run test:soak` 100 rounds, listeners 1→1
- JS gzip 340.72 kB; asset gzip ~23.8 kB; prod hook absent

## P0 / P1

0 known.

## Unapproved P2

- Human playtest not run
- Generated block silhouettes rather than illustrated frames
- Simulator NORMAL bands miss Spec 12.4

## Sign-off

Engineering: code complete for KTM-020–028 and KTM-030–033 automation.
Product: pending G5.
