# PHASE2 performance report (KTM-031)

Measured 2026-08-19 on the 1.1.0-rc.1 working tree after `npm run build`.

| Item                          | Value                 | Cap                  |
| ----------------------------- | --------------------- | -------------------- |
| JS gzip (`index-D67c135Y.js`) | 340.72 kB             | 1.5 MB               |
| CSS gzip                      | 0.48 kB               | —                    |
| `audit:assets` gzip           | ~23764 B              | 8 MB assets          |
| Runtime external requests     | 0 (prod e2e)          | 0                    |
| `__KTM_TEST__` in `dist/`     | absent                | must be absent       |
| Soak                          | 100 rounds, 287604 ms | 100 rounds or 20 min |
| Listeners                     | 1 → 1                 | no growth            |
| Visual                        | MENU snapshot pass    | —                    |

First-PLAY median was 393 ms on the KTM-019 baseline (dev). Not re-sampled this ticket.

Vite warns that the raw JS chunk is >500 kB; gzip is the hard budget and passes. Phaser is not code-split.

P0/P1 from this pass: none.
