# Decisions

Record deviations from SHOULD items, extra dependencies, and balance changes here. Codex must not change MUST numbers by feel.

## KTM-001

- Kept the spec 16.2 dependency set exactly. No extra npm packages.
- Vite `base` is `'./'` so subdirectory static hosting works (spec 27.1).
- Authoritative spec/task files keep their on-disk names; aliases point at them from `AGENTS.md`.

## KTM-002

- Added `src/data/obstacles.ts` and `src/data/strings.ts` so section 10 and 14 tables live as typed data, not Phaser entities.
- Slot center Y values are derived from jump apex (~114px) and 48px snack size, not appendix A. They do not change scoring.

## KTM-003

- `installId` uses `crypto.getRandomValues`, not `Math.random()`.

## KTM-004

- Phaser 3.90 `GameConfig` has no `resolution` field. FIT scale plus `autoRound` is used; DPR is not forced to 2 in config.

## KTM-008

- If 50 pattern retries fail, fallback arrays are repaired when they would violate consecutive difficulty-3. Shift 5 catalog fallback lists P07 then P10.

## KTM-014

- Kick hit-stop is a 60ms white flash, not `timeScale`, so the 850ms kick timeline stays wall-clock accurate.
- Audio is procedural WebAudio oscillators. There is no BGM. Failure disables sound and play continues.

## KTM-017

- JS bundle gzip is about 338KB (under 1.5MB). Snack/obstacle pools are capped at 24/16.
- A full 10-minute device memory session was not run in this environment. Listener/pool reuse is enforced in code and covered by 10-round e2e.

## KTM-018

- Submission static `dist/` is produced by `npm run build`. A public URL was not deployed from this machine (hosting login/credentials are environment-only). Serve `dist/` with any static file server for incognito smoke tests.
