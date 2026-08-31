# ASSET_PERFORMANCE_REPORT — Art V2

Measured 2026-08-21 after the versioned Art V2 staging build and local publish.

| File              |           Bytes |   Hard cap |
| ----------------- | --------------: | ---------: |
| player-atlas.webp |       417,782 B |     1.4 MB |
| world-atlas.webp  |       853,284 B |     1.8 MB |
| ui-atlas.webp     |        56,232 B |    0.40 MB |
| vfx-atlas.webp    |       267,804 B |    0.80 MB |
| backgrounds 3     |       237,572 B |     2.2 MB |
| **images total**  | **1,832,674 B** | **5.5 MB** |

Decoded RGBA estimate: player 4.0 MB + world 16.0 MB + UI 0.5 MB + VFX 4.0 MB + backgrounds 17.6 MB ≈ **42.1 MB** (cap 96 MB).

World atlas is 2048×2048 because pack order is `asset_id` ascending (spec). Bytes still under cap.

Three Chromium cold loads measured first visible canvas at 387/417/429ms,
median **417ms** (3s cap). Initial compressed assets plus JS are below the 8MB
cap. The 100-round soak passed in **370205ms**, listeners **1→1**. Mid-tier
mobile 50fps and physical iPhone/Android thermal/memory checks remain **PENDING
HUMAN DEVICE QA**; the desktop automation is not presented as a phone result.

No marketing or bag files in `public/assets`.
