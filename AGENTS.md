# AGENTS.md

Read these files before changing gameplay code:

1. [`KICK_THE_MACHINE_Codex_Development_Spec_v1.0.md`](./KICK_THE_MACHINE_Codex_Development_Spec_v1.0.md) — v1.0 implementation contract
2. [`Spec2/KICK_THE_MACHINE_POST_MVP_DEVELOPMENT_SPEC_v1.1_KR.md`](./Spec2/KICK_THE_MACHINE_POST_MVP_DEVELOPMENT_SPEC_v1.1_KR.md) — Phase 2 contract
3. [`KICK_THE_MACHINE_CODEX_TASKS.md`](./KICK_THE_MACHINE_CODEX_TASKS.md) and [`Spec2/KICK_THE_MACHINE_POST_MVP_TASKS_v1.1.md`](./Spec2/KICK_THE_MACHINE_POST_MVP_TASKS_v1.1.md)
4. This file

Short aliases: [`KICK_THE_MACHINE_DEVELOPMENT_SPEC.md`](./KICK_THE_MACHINE_DEVELOPMENT_SPEC.md), [`CODEX_TASKS.md`](./CODEX_TASKS.md).

## Hard rules

- MUST numbers, data tables, and pinned versions are an implementation contract. Do not change balance by feel.
- Stack: Node 24.x, Phaser 3.90.0 (not 4), Vite 8.2.1, TypeScript 7.0.2, Vitest 4.1.10, Playwright 1.62.1, Prettier 3.9.6.
- No React/Vue/Svelte, no backend, no ads/payments, no CDN, no `Math.random()` for gameplay (`SeededRng` only).
- Follow spec section 17 directory layout.
- Work tickets in numerical order. Later tickets start only after prior acceptance checks pass.
- After each ticket: run that ticket's required commands; update `CODEX_LOG.md` and `CHANGELOG.md`.
- Ticket completion reports follow spec section 0.2.

## Quality commands

```bash
npm ci
npm run typecheck
npm run format:check
npm run test
npm run build
npm run check
npm run test:e2e
npm run test:e2e:prod
```
