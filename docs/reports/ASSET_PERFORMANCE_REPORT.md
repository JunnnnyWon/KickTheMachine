# ASSET_PERFORMANCE_REPORT

Measured 2026-08-19 after `npm run assets:build`.

| File              |        Bytes |   Hard cap |
| ----------------- | -----------: | ---------: |
| player-atlas.webp |     456.3 KB |     1.4 MB |
| world-atlas.webp  |     940.3 KB |     1.8 MB |
| ui-atlas.webp     |      50.0 KB |    0.40 MB |
| vfx-atlas.webp    |     274.0 KB |    0.80 MB |
| backgrounds 3     |     171.7 KB |     2.2 MB |
| **images total**  | **~1.89 MB** | **5.5 MB** |

Decoded RGBA estimate: player 4.0 MB + world 16.0 MB + UI 0.5 MB + VFX 4.0 MB + backgrounds 17.6 MB ≈ **42.1 MB** (cap 96 MB).

World atlas is 2048×2048 because pack order is `asset_id` ascending (spec). Bytes still under cap.

First PLAY / mid-tier FPS / 20-minute memory: not re-measured on a phone in this session. Soak 100-round listener check is the automated stand-in (100 rounds / 358485ms / listeners 1→1). HUMAN device matrix remains PENDING.

No marketing or bag files in `public/assets`.
