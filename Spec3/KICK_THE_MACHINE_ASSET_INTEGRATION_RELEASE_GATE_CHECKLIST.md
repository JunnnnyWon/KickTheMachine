# KICK THE MACHINE! — Post-Grok Asset Integration Release Gate

## A. Source and provenance

- [ ] v1.1.0 tag and rollback artifact preserved
- [ ] Raw/selected source frozen with SHA-256
- [ ] Required asset count 98
- [ ] Optional asset count classified as 7
- [ ] Watermark/signature/brand/readable package text count 0
- [ ] Required provenance and license gaps 0
- [ ] Human approval names and dates recorded

## B. Processed assets

- [ ] Player frames 44
- [ ] World frames 33
- [ ] UI frames 12
- [ ] VFX frames 6
- [ ] Backgrounds 3
- [ ] Exact dimensions/channels pass
- [ ] Green halo and transparent RGB checks pass
- [ ] Repeat build hashes match

## C. Atlases and runtime

- [ ] Player/world/UI/VFX atlas key sets match manifest
- [ ] Rotation and trim disabled
- [ ] Padding/extrude correct
- [ ] Raw/selected/prompts/marketing absent from dist
- [ ] Asset 404 count 0
- [ ] Frame lookup failure count 0
- [ ] Normal-route fallback count 0
- [ ] Round-time image requests 0
- [ ] External runtime image requests 0

## D. Visual and gameplay invariants

- [ ] Player foot baseline ±2 px
- [ ] Character design drift/extra limb/motion blur count 0
- [ ] Obstacle visual-sensor side error ≤ 8 px
- [ ] Background seam/foreground occlusion count 0
- [ ] 667×375 HUD readable
- [ ] Grayscale and Reduced Motion pass
- [ ] Same seed/input gameplay result diff vs v1.1.0 is 0
- [ ] Human visual snapshot approval recorded

## E. Performance

- [ ] Image bytes ≤ 5.5 MB
- [ ] Initial compressed transfer ≤ 8 MB
- [ ] Decoded texture memory ≤ 96 MB
- [ ] First PLAY ≤ 3.0 s
- [ ] Mid-tier mobile average FPS ≥ 50
- [ ] 20-minute/100-run sustained memory growth < 10%

## F. Release

- [ ] P0/P1 count 0
- [ ] Unapproved P2 count 0
- [ ] Clean clone build passes
- [ ] Production has no test/capture/debug hooks
- [ ] Public URL smoke passes in incognito and mobile data
- [ ] Deployed SHA equals v1.2.0 tag
- [ ] Rollback to v1.1.0 technically verified
