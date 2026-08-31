# README

**KICK THE MACHINE!** is a one-button 2D hypercasual browser game: hold to charge a vending-machine kick, then auto-run left collecting snacks before a security shutter closes.

## Play

Open `npm run dev` or serve `dist/` as static files. Landscape 16:9, logical 1280×720.

- Keyboard: Space / Enter hold-release and jump; P or Esc pause; M mute; R run again on the result screen.
- Pointer: hold, release, tap on the non-UI canvas.
- LocalStorage only. No account and no network after the page loads.

## Commands

```bash
npm ci
npm run dev
npm run check
npm run test:e2e
npm run test:e2e:prod
npm run audit:assets
npm run simulate:balance -- --seeds 2000 --shifts 1,2,3,4,5
npm run test:visual
npm run test:soak
npm run assets:v2       # Art V2 source → staging build only
npm run assets:publish  # explicit public/assets replacement
npm run build
npm run preview
```

Requires Node.js 24.x. Asset atlases are rebuilt with Python 3 + Pillow (`npm run assets:normalize` / `assets:build`), not an npm dependency.
The Art V2 worktree is a local RC: human visual/commercial approval is still
required before any external/public deployment. `assets:publish` is an explicit
local file operation and is not a deployment command.

## Rollback

Production static files live on `oracle-vm` at `/opt/kickthemachine/html`.

- Roll back from the local Art V2 RC to **v1.2.0**: build the preserved
  `v1.2.0` tag in a separate worktree or publish from the preserved
  `artifacts/asset-source/grok-v1/` path. Do not move either tag. Save data
  remains SaveDataV1.
- Roll back to **v1.1.0**: restore `/opt/kickthemachine/releases/v1.1.0-20260819T041505Z` over `/opt/kickthemachine/html` (tag `v1.1.0` = `1b68592`). Save data remains SaveDataV1. Live Caddy CSP must keep `connect-src 'self'` so Phaser can XHR atlases.
- Roll back to **v1.0.0**: check out `ktm-v1.0.0-code-complete`, `npm ci && npm run build`, replace html.

Keep a copy of the previous `dist/` before overwriting.

## Phase specs

- v1.0: `KICK_THE_MACHINE_Codex_Development_Spec_v1.0.md`
- v1.1: `Spec2/KICK_THE_MACHINE_POST_MVP_DEVELOPMENT_SPEC_v1.1_KR.md`
- v1.2: `Spec3/KICK_THE_MACHINE_POST_GROK_ASSET_INTEGRATION_SPEC_v1.2_KR.md`
- v1.3: `Spec4/KICK_THE_MACHINE_ART_V2_SPEC_v1.3_KR.md`

## Stack

Phaser 3.90.0, Vite 8.2.1, TypeScript 7.0.2, Vitest 4.1.10, Playwright 1.62.1, Prettier 3.9.6.

Authoritative spec: `KICK_THE_MACHINE_Codex_Development_Spec_v1.0.md`. Tickets: `KICK_THE_MACHINE_CODEX_TASKS.md`.
