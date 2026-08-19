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

- Codex must not fabricate playtest rows. G5 was still pending when Phase 2 shipped to production on owner instruction. Spec3 created annotated tag `v1.1.0` on `1b68592` and does not move it.

## KTM-034 / KTM-035

- Source freeze lives in `artifacts/asset-source/grok-v1/`. The original drop folder `KICK_THE_MACHINE_Grok_Asset_Package_v1.0/` is gitignored so it is not stored twice.
- Snack domain IDs stay `gum_pack`; Phaser keys are `snack:gum-pack`. Mapping is underscore→hyphen in `theme.ts` only.
- Commercial use of xAI Grok Imagine outputs is recorded as PENDING human confirmation of current xAI terms. Codex did not stamp APPROVED.
- `ui-load` is a backpack copy of the UI master. It is mapped, not regenerated.

## KTM-036

- Asset normalize/build uses Python 3.12 + Pillow 12.x as a local tool, like ffmpeg. Not an npm dependency.
- Halo check uses silhouette pixels that neighbor transparency, not canvas-border pixels. Intended interior greens are not auto-erased.
- Repeat-build SHA-256 of processed PNG matched for sampled player and background files.

## KTM-037–039

- Atlas pack order is `asset_id` ascending (spec), so world atlas is 2048×2048. File bytes still under the 1.8 MB hard cap.
- Optional bag frames are processed but not packed into the runtime player atlas.
- Marketing WebP is not copied to `public/` or `dist/`.

## KTM-041–043

- Charge/kick facing uses `flipX` because canonical frames face left while the machine is to the player's right. Run stays unflipped.
- Jump uses velocity-selected frames; `animationcomplete` does not end the round.
- Machine damaged/empty and exit success are visual-only timers/state mirrors. Sensors unchanged.

## KTM-046

- Visual freeze uses Scene pause plus a pinned kick frame, not `game.pause()`. `game.pause()` stopped rendering, so Playwright captured a random in-flight canvas (camera shake / VFX / tutorial HOLD text). Kick snapshot is still Codex-generated, not human-approved.

## KTM-048

- Live Caddy CSP on `kickthemachine.junnnny.kr` originally had `connect-src 'none'`. Phaser loads atlas JSON/WebP over XHR, so production looked like a black boot. Changed to `connect-src 'self'` in `/opt/edge-proxy/Caddyfile` (backup `Caddyfile.bak-ktm-csp-20260819T041800Z`) without allowing CDN hosts. Cloudflare insights still injects a beacon; that is host telemetry, not game code.
