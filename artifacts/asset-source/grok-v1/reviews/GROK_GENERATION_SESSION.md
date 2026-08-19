# KICK THE MACHINE! Grok generation session

Date: 2026-08-19
Tool: Grok Imagine (`image_gen` / `image_edit`)
Selected count: **109 / 109**
Location: `07_OUTPUT_FOLDERS/selected/`

## Masters used

| Asset | Source session image | Notes |
|---|---|---|
| environment-master | images/20.jpg | Best unlabeled aisle. Residual keypad digits and roof lamp remain. |
| player-master | images/13.jpg | Left-facing snack raider, yellow hoodie / blue vest. Closer to 3.5 heads than earlier tall variants. |
| machine-master | images/8.jpg | Blue body, yellow trim, 3x3 color blocks, one red lamp. |
| ui-icon-master | images/21.jpg | Single yellow backpack, thick navy outline, 1:1 chroma. |

## Known defects (do not treat as final engine-ready)

- Isolated sprites use approximate chroma green, not guaranteed exact `#00FF00`. Run `postprocess_assets.py` before atlas.
- Player frames are pose-edits of one master; gait/kick arcs will drift and need a flip-test pass.
- Environment master still has a roof siren and tiny keypad marks.
- Background tile seams were not 2×2 verified.
- Exit sprite includes surrounding wall, not a pure doorway cutout.
- Shutter-far is a hanging panel, not a raised-only lower edge.
- Some snack emblems are more detailed than 48px; cola COMMON emblem used a star inside the circle.
- Marketing keyart/banner may still invent package marks; reject any readable text before ship.
- `ui-load.png` is a copy of `ui-icon-master.png`.

## Postprocess (GA5)

Ran `postprocess_assets.py`, `build_atlases.py`, `make_contact_sheets.py`, `validate_assets.py`.

- Processed: 105 PNG (chroma keyed, resized to manifest sizes)
- Validate: `ok=true`, errors=0, warnings=14 (8×8 snack ahash collisions; silhouettes are visually distinct on the contact sheet)
- Chroma: generator greens were not exact `#00FF00`. Postprocess samples each image’s corner green and keys that color.

### Atlas build (`07_OUTPUT_FOLDERS/reports/atlas-build/`)

| Atlas | Size | Frames |
|---|---|---|
| player-atlas.webp | 2048×512 | 47 |
| world-atlas.webp | 2048×1024 | 33 |
| ui-atlas.webp | 1024×128 | 12 |
| vfx-atlas.webp | 2048×512 | 6 |
| background/bg-*.webp | 2048×720 | 3 |

Contact sheets: `07_OUTPUT_FOLDERS/reports/contact-sheets/`
Validation: `07_OUTPUT_FOLDERS/reports/asset-validation.json`
