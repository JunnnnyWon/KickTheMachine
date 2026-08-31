# Visual / accessibility pass (KTM-058 / KTM-046 baseline refresh)

Art V2 regenerated 14 Playwright snapshots in `e2e/visual.spec.ts` from the
`art-v2` runtime. **These baselines are not human-approved.** Kick impact is
frozen by pausing the Scene (not `game.pause()`), pinning `player:kick:3`,
clearing camera shake/VFX, and hiding the tutorial HOLD pulse.
Snapshot and atlas SHA-256 values are frozen in
`artifacts/baseline/art-v2/visual-baseline.json` for rollback comparison.

| Item                          | Status                                                                 |
| ----------------------------- | ---------------------------------------------------------------------- |
| Contact sheets                | Generated under `artifacts/asset-build/art-v2/reports/contact-sheets/` |
| Human contact-sheet sign-off  | PENDING                                                                |
| Snapshot diff vs previous art | Expected; do not treat Codex `--update-snapshots` as approval          |
| Grayscale MENU capture        | Automated filter only                                                  |
| 667×375 HUD                   | Automated snapshot                                                     |
| iPhone/Android landscape      | PENDING device QA                                                      |
| Near-layer occlusion/seam     | Automated capture reviewed; final human sign-off PENDING               |
| Silhouette confusion          | PENDING human; jackpot crate vs cardboard box are distinct in samples  |

Approver: —  
Date: —  
Codex must not fill this table with a fake name.
