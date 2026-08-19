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

## KTM-019

- Audit-only instrumentation: extra `__KTM_TEST__.getSnapshot` fields (FPS, pools, listeners) behind `__KTM_ENABLE_TEST_HOOKS__`. Production bundle hash unchanged vs tagged `dist`.
- Playwright audio mute is test-only (`--mute-audio` + suspended `AudioContext`). Game default `soundEnabled` stays true.
- Live `https://kickthemachine.junnnny.kr` sha256 matches local production `dist`. Placeholder art and Phase 2 copy drift are recorded, not fixed.

## KTM-020

- Default vending-machine theme locked. Product owner (원준) instructed Spec2 completion in ticket order on 2026-08-19.

## KTM-021 / KTM-025

- Asset generation uses Node built-ins plus local `ffmpeg` (not an npm package). Oscillator SFX remain load-failure fallback only.

## KTM-027

- MUST speed/shutter/value tables were not changed. The headless 1D policy simulator (no jump physics) misses Spec 12.4 NORMAL bands; fitting them would be a CR, not a feel tweak. Failure payout stays 20%.

## KTM-029 / KTM-033

- Codex must not fabricate playtest rows. G5 blocks tagging `v1.1.0` and replacing the live v1.0.0 dist.
