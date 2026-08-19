# Visual / accessibility pass (KTM-044 / KTM-046)

Codex generated 14 Playwright snapshots in `e2e/visual.spec.ts`. **These baselines are not human-approved.** Kick impact is frozen by pausing the Scene (not `game.pause()`), pinning `player:kick:3`, clearing camera shake/VFX, and hiding the tutorial HOLD pulse.

| Item                              | Status                                                                |
| --------------------------------- | --------------------------------------------------------------------- |
| Contact sheets                    | Generated under `artifacts/asset-build/reports/contact-sheets/`       |
| Human contact-sheet sign-off      | PENDING                                                               |
| Snapshot diff vs previous PNG art | Expected; do not treat Codex `--update-snapshots` as approval         |
| Grayscale MENU capture            | Automated filter only                                                 |
| 667×375 HUD                       | Automated snapshot                                                    |
| iPhone/Android landscape          | PENDING device QA                                                     |
| Silhouette confusion              | PENDING human; jackpot crate vs cardboard box are distinct in samples |

Approver: —  
Date: —  
Codex must not fill this table with a fake name.
