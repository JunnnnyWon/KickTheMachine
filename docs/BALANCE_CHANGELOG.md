# Balance changelog

## 2026-08-19 — 1.1.0-rc.1 simulator snapshot

No MUST numbers changed. Formulas come from `src/data/constants.ts` (re-exported by `src/data/balance.ts`). Failure payout remains 20%.

Command:

```bash
npm run simulate:balance -- --seeds 2000 --shifts 1,2,3,4,5
```

Authoritative pieces used: `generateLayout`, `resolveKick`, `computeRunSpeed`, `shutterSpeed`, `ScoreWeightSystem`, `CollisionResolver`, `settleRound`.

This is a 1D policy model (no jump apex, no coyote). It is not a substitute for playtest.

### NORMAL success vs Spec 12.4

| Shift | Measured | Target    | Status      |
| ----: | -------: | --------- | ----------- |
|     1 |    1.000 | 0.65–0.85 | miss (high) |
|     2 |    0.998 | 0.55–0.75 | miss (high) |
|     3 |    0.970 | 0.45–0.65 | miss (high) |
|     4 |    0.808 | 0.30–0.50 | miss (high) |
|     5 |    0.036 | 0.20–0.40 | miss (low)  |

### Invariants from the same run

- CAUTIOUS success ≥ NORMAL on every shift: pass.
- GREEDY success ≤ NORMAL on every shift: pass.
- GREEDY win-round coins > NORMAL average coins on shifts 1–2: pass; later shifts GREEDY mostly fails so averages drop.
- Run-phase p95 time: 13184 ms (kick intro not included).
- Unreachable-path 10,000-seed scan: not run this session.

No shutter/speed family retune: a 1D model over-rewards auto-run on Shifts 1–4 and over-punishes load on Shift 5. Next step is G5 playtest, then at most one ±cap family with a new simulator dump.
