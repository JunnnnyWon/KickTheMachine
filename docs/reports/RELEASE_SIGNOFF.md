# RELEASE_SIGNOFF (v1.2.0)

Version: 1.2.0 (Grok production art)
Date: 2026-08-19

Public URL `https://kickthemachine.junnnny.kr` serves **v1.2.0** (`34f6551`, `index-C094jHdc.js`). Rollback artifact: `/opt/kickthemachine/releases/v1.1.0-20260819T041505Z`. Git tag `v1.1.0` stays on `1b68592` and is not moved.

## Gates

| Gate                 | Status                                                                                                      |
| -------------------- | ----------------------------------------------------------------------------------------------------------- |
| G0 Baseline Lock     | Pass (`v1.1.0` = `1b68592`)                                                                                 |
| G1 Theme Lock        | Pass (`docs/THEME_LOCK.md`)                                                                                 |
| G2 Asset Complete    | Engineering pass (`npm run audit:assets`, 98/98 mapped). Human contact-sheet / commercial-terms **PENDING** |
| G3 Feel Complete     | Engineering pass. Device Safari / phone matrix **PENDING**                                                  |
| G4 Balance Candidate | Unchanged vs v1.1.0. 1D simulator still misses Spec 12.4 NORMAL bands                                       |
| G5 Playtest Accepted | **Fail / blocked** — no T01–T05 sample. Codex did not fabricate rows                                        |
| G6 Release Candidate | Automation green. Human visual snapshot approval **PENDING**                                                |
| G7 Release           | Engineering deploy on owner instruction to finish Spec3. Human G-gates still open                           |

## Automation

- `npm run check` (typecheck, format, 62 unit tests, production build)
- `npm run audit:assets` ok; image gzip ~1.95 MB; 26 runtime files; no `__KTM_TEST__` in dist JS
- `npm run test:visual` 14 passed twice (Codex baselines, not human-approved)
- `npm run test:e2e` 30 passed (Chromium + WebKit)
- `npm run test:e2e:prod` 4 passed
- `npm run test:soak` 100 rounds / 358485ms / listeners 1→1
- JS gzip 341.57 kB

## P0 / P1

0 known engineering defects in the runtime path.

## Unapproved P2 / human

- Contact-sheet sign-off, commercial-use terms, visual snapshot approver name
- iPhone/Android landscape FPS and 20-minute memory
- Background tiling seam still visible at 2048 px (P3 if human accepts)
- `ui-load` is a backpack copy of the UI master

## Sign-off

Engineering: KTM-034–046 code complete. Tags `v1.2.0-rc.1` / `v1.2.0` do not move `v1.1.0`.
Product: G5 and human art/license approval remain PENDING. Codex did not stamp approver names.
