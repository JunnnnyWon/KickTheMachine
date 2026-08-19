# Asset licenses

Runtime files under `public/assets/` are original to this project.

- **Images (v1.2.0):** Grok Imagine outputs from original team prompts (session 2026-08-19), deterministically processed by `scripts/asset-pipeline/`. Commercial-use confirmation of xAI terms is **PENDING HUMAN APPROVAL**. No third-party packs. Optional bag overlays and marketing stills are not in the runtime bundle.
- **Audio:** `scripts/generate-assets.mjs` synthesized tones. Commercial use: yes.

| File                            | Maker                             | Source                     | License                    | Commercial | Modified              | Date       |
| ------------------------------- | --------------------------------- | -------------------------- | -------------------------- | ---------- | --------------------- | ---------- |
| images/player/player-atlas.webp | xAI Grok Imagine + asset-pipeline | grok-v1 selected player 44 | generated-xai-grok-imagine | PENDING    | chroma, canvas, atlas | 2026-08-19 |
| images/player/player-atlas.json | asset-pipeline                    | same                       | Original                   | yes        | generated             | 2026-08-19 |
| images/world/world-atlas.webp   | xAI Grok Imagine + asset-pipeline | grok-v1 world 33           | generated-xai-grok-imagine | PENDING    | chroma, canvas, atlas | 2026-08-19 |
| images/world/world-atlas.json   | asset-pipeline                    | same                       | Original                   | yes        | generated             | 2026-08-19 |
| images/ui/ui-atlas.webp         | xAI Grok Imagine + asset-pipeline | grok-v1 UI 12              | generated-xai-grok-imagine | PENDING    | chroma, canvas, atlas | 2026-08-19 |
| images/ui/ui-atlas.json         | asset-pipeline                    | same                       | Original                   | yes        | generated             | 2026-08-19 |
| images/vfx/vfx-atlas.webp       | xAI Grok Imagine + asset-pipeline | grok-v1 VFX 6              | generated-xai-grok-imagine | PENDING    | chroma, canvas, atlas | 2026-08-19 |
| images/vfx/vfx-atlas.json       | asset-pipeline                    | same                       | Original                   | yes        | generated             | 2026-08-19 |
| images/background/bg-far.webp   | xAI Grok Imagine + asset-pipeline | grok-v1 background-far     | generated-xai-grok-imagine | PENDING    | crop, seam blend, q82 | 2026-08-19 |
| images/background/bg-mid.webp   | xAI Grok Imagine + asset-pipeline | grok-v1 background-mid     | generated-xai-grok-imagine | PENDING    | crop, seam blend, q82 | 2026-08-19 |
| images/background/bg-near.webp  | xAI Grok Imagine + asset-pipeline | grok-v1 background-near    | generated-xai-grok-imagine | PENDING    | crop, seam blend, q82 | 2026-08-19 |
| audio/charge-loop.mp3           | generate-assets.mjs               | original sine              | Original                   | yes        | generated             | 2026-08-19 |
| audio/perfect-ding.mp3          | generate-assets.mjs               | original sine              | Original                   | yes        | generated             | 2026-08-19 |
| audio/kick-hit.mp3              | generate-assets.mjs               | original sine              | Original                   | yes        | generated             | 2026-08-19 |
| audio/alarm-loop.mp3            | generate-assets.mjs               | original sine              | Original                   | yes        | generated             | 2026-08-19 |
| audio/jump.mp3                  | generate-assets.mjs               | original sine              | Original                   | yes        | generated             | 2026-08-19 |
| audio/collect-common.mp3        | generate-assets.mjs               | original sine              | Original                   | yes        | generated             | 2026-08-19 |
| audio/collect-rare.mp3          | generate-assets.mjs               | original sine              | Original                   | yes        | generated             | 2026-08-19 |
| audio/collect-epic.mp3          | generate-assets.mjs               | original sine              | Original                   | yes        | generated             | 2026-08-19 |
| audio/collect-legendary.mp3     | generate-assets.mjs               | original sine              | Original                   | yes        | generated             | 2026-08-19 |
| audio/stumble.mp3               | generate-assets.mjs               | original sine              | Original                   | yes        | generated             | 2026-08-19 |
| audio/shutter-pulse.mp3         | generate-assets.mjs               | original sine              | Original                   | yes        | generated             | 2026-08-19 |
| audio/success.mp3               | generate-assets.mjs               | original sine              | Original                   | yes        | generated             | 2026-08-19 |
| audio/fail-slam.mp3             | generate-assets.mjs               | original sine              | Original                   | yes        | generated             | 2026-08-19 |
| audio/ui-click.mp3              | generate-assets.mjs               | original sine              | Original                   | yes        | generated             | 2026-08-19 |

Source freeze and SHA-256: `artifacts/asset-source/grok-v1/checksums-source.sha256`. Asset lock: `artifacts/asset-build/asset-lock.json`. Procedural WebAudio oscillators remain a load-failure fallback only. There is no BGM.
