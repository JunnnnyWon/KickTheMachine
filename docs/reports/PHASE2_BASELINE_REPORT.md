# PHASE2_BASELINE_REPORT — KTM-019

측정일: 2026-08-18 ~ 2026-08-19 (KST)
기준 커밋: `4177b813618f6fd9ba4d7322c32434141a5a9998`
태그: `ktm-v1.0.0-code-complete` (annotated, HEAD exact match)
브랜치: `phase2/release-candidate`
이 티켓에서 게임플레이·밸런스·에셋·카피는 수정하지 않았다.

## 1. Git / 배포

| 항목       | 값                                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------- |
| HEAD       | `4177b813618f6fd9ba4d7322c32434141a5a9998`                                                              |
| 메시지     | `feat: ship Kick the Machine MVP with browser e2e`                                                      |
| 태그       | `ktm-v1.0.0-code-complete` — 생성 후 이동하지 않음                                                      |
| 작업 트리  | 태그 시점에는 clean. 현재 브랜치는 KTM-019 감사 파일만 dirty                                            |
| stash      | `stash@{0}` `pre-ktm-019 working tree: Spec1/Spec2 move + soak harness` (이 브랜치에 unstash 하지 않음) |
| Node / npm | v24.14.0 / 11.9.0                                                                                       |
| 공개 URL   | https://kickthemachine.junnnny.kr                                                                       |
| 배포 파일  | `/opt/kickthemachine/html` on `oracle-vm`                                                               |

배포 JS/HTML sha256가 로컬 `dist/`와 일치한다.

- `assets/index-B1b13YPp.js` `d83b62a16175025b0d9477552435004517435bfaefe3b9deb8098091d88245cb`
- `index.html` `0ac6b0f894038a12205d67fbfbca348328789f58393917bfc038ea7431cc6225`
- 프로덕션 JS에 `__KTM_TEST__` 문자열 0회
- HTML `Last-Modified: Tue, 18 Aug 2026 14:00:24 GMT`

배포 빌드의 소스 커밋은 태그된 `4177b81` 프로덕션 `dist`와 동일하다. 누락 없음.

## 2. 직접 의존성

| 패키지           | 버전   |
| ---------------- | ------ |
| phaser           | 3.90.0 |
| @playwright/test | 1.62.1 |
| prettier         | 3.9.6  |
| typescript       | 7.0.2  |
| vite             | 8.2.1  |
| vitest           | 4.1.10 |

`package.json` `engines.node` = `24.x`. 추가 런타임 의존성 없음.

## 3. 품질 명령과 실제 결과

| 명령                     | 결과                                                                                                                        |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `npm ci`                 | exit 0                                                                                                                      |
| `npm run check`          | exit 0. typecheck / format:check / **51 tests / 10 files / 224ms** / production build                                       |
| `npm run test:e2e`       | **24 passed (56.9s)** Chromium 12 + WebKit 12                                                                               |
| `npm run test:e2e:prod`  | **4 passed (21.0s)** Chromium 2 + WebKit 2                                                                                  |
| `npm run audit:baseline` | 첫 실행 exit 1 (네트워크 하니스 TypeError). first PLAY·10분 soak는 통과. 하니스 수정 후 네트워크 테스트 **1 passed (2.9s)** |

로그: `artifacts/baseline/check-log.txt`, `e2e-log.txt`, `e2e-prod-log.txt`, `test-summary.txt`.

테스트 브라우저 음소거는 Playwright `--mute-audio`(Chromium)와 WebAudio `suspend`(WebKit)만 사용했다. 프로덕션 기본 `soundEnabled: true`는 유지한다.

## 4. 번들·에셋

Vite build reporter (`npm run build`):

```
dist/index.html                     0.61 kB │ gzip:   0.35 kB
dist/assets/index-D6NFvpv0.css      0.73 kB │ gzip:   0.41 kB
dist/assets/index-B1b13YPp.js   1,255.97 kB │ gzip: 337.79 kB
```

`artifacts/baseline/bundle-sizes.json` (`zlib.gzipSync`):

| 파일                        | bytes         | gzipBytes   |
| --------------------------- | ------------- | ----------- |
| `assets/index-B1b13YPp.js`  | 1,255,970     | 336,108     |
| `assets/index-D6NFvpv0.css` | 733           | 410         |
| `index.html`                | 617           | 358         |
| **합계 (파일 3개)**         | **1,257,320** | **336,876** |

| 항목                      | 측정값                     | Phase 2 목표 / 하드 |
| ------------------------- | -------------------------- | ------------------- |
| JS gzip                   | 336,108 B (Vite 337.79 kB) | 1.5 MB / 1.8 MB     |
| 이미지 합계               | **0 B** (이미지 파일 없음) | 4.5 MB / 5.5 MB     |
| 오디오 합계               | **0 B** (오디오 파일 없음) | 1.2 MB / 1.8 MB     |
| 초기 압축 전송            | 336,876 B                  | 6 MB / 8 MB         |
| `__KTM_TEST__` in dist JS | false                      | 프로덕션 금지       |

Vite 경고: minify 후 청크 > 500 kB. gzip 예산은 통과.

## 5. 첫 PLAY 표시

환경: Playwright Chromium, Vite dev `http://127.0.0.1:4176`, 뷰포트 1280×720, 콜드 컨텍스트 3회.
측정: `goto` commit 이후 canvas가 존재하고 `canvas.width > 0 && canvas.height > 0`가 될 때까지.

| 시행       | ms      |
| ---------- | ------- |
| 1          | 536     |
| 2          | 393     |
| 3          | 353     |
| **중앙값** | **393** |

Phase 2 목표 2.5s / 하드 3.0s 대비 중앙값 0.393s. 원본: `artifacts/baseline/first-play.json`.

## 6. 런타임 네트워크

측정 1 — Vite dev MENU 로드 (`e2e/baseline-runtime.spec.ts`, 포트 4176):

- 요청 51건, 전부 `127.0.0.1:4176` (Vite 모듈 그래프)
- HTTP ≥400: **0**
- `data:`/`blob:` 제외 외부 호스트: **0**
- 원본: `artifacts/baseline/network-summary.json`

측정 2 — production preview E2E (`npm run test:e2e:prod`, 포트 4174):

- 외부 호스트 요청 0, HTTP ≥400 0 (assertion 통과)
- `dist/`는 html/js/css 3파일만 존재. 런타임 이미지·오디오·XHR 없음

라이브 사이트 HTML CSP: `connect-src 'none'`.

## 7. 10분 soak (FPS / pool / listener)

환경: Playwright Chromium, 음소거 세이브, 자동 HOLD 900ms → 런 → RESULT → Enter. 벽시계 10분.

| 항목                        | 값                          |
| --------------------------- | --------------------------- |
| durationMs                  | 609,906                     |
| rounds                      | 43                          |
| console/page errors         | `[]`                        |
| listeners start/end/max     | 1 / 1 / 1                   |
| snackTotal start/end/max    | 0 / 9 / 9 (cap 24)          |
| obstacleTotal start/end/max | 0 / 8 / 8 (cap 16)          |
| particlePool                | `null` (파티클 시스템 없음) |
| fps samples                 | 2,194                       |
| fps average                 | 62.396244755280385          |
| fps 1% low                  | 57.88578414916992           |
| fps min                     | 57.18104553222656           |
| timersEnd                   | 1                           |
| soundEnabled                | false → false               |

원본: `artifacts/baseline/runtime-counters.json`.
Phase 2 중급 모바일 목표 평균 55 / 하드 50은 데스크톱 Chromium 측정이라 기종 비교용이 아니다. 이 환경에서 평균 62.4, 1% low 57.9.

## 8. Placeholder (정상 플레이 경로)

`BootScene`이 `createAllPlaceholderTextures()`로 Phaser Graphics 사각형 텍스처만 생성한다. `dist/`에 png/webp/jpg/svg/mp3/ogg 없음.

소스 스캔 히트: 14 (`createPlaceholder` / `placeholderSpecs` / `createAllPlaceholderTextures` / `procedural`). 목록은 `bundle-sizes.json` `placeholderScan`.

정상 MENU→RUN에서 보이는 키 (`allPlaceholderSpecs()`, 28개 생성):

| key                                                  | 크기      | 색         | 화면                              |
| ---------------------------------------------------- | --------- | ---------- | --------------------------------- |
| `player`                                             | 96×128    | `0xe8d4b0` | 플레이어                          |
| `machine`                                            | 192×256   | `0xc45c26` | 자판기                            |
| `shutter`                                            | 80×720    | `0x6b1d1d` | 셔터                              |
| `ground`                                             | 64×64     | `0x3a2a1c` | 바닥 타일                         |
| `exit`                                               | 48×160    | `0x2e8b57` | 출구                              |
| `bg_far`                                             | 256×720   | `0x2a3344` | 원경                              |
| `bg_mid`                                             | 256×720   | `0x3d2c22` | 중경                              |
| `bg_near`                                            | 256×720   | `0x4a3828` | 근경                              |
| `snack_*` ×12                                        | 48×48     | rarity 색  | 간식                              |
| `obstacle_*` ×5 (`can`,`puddle`,`box`,`sign`,`cart`) | 센서 크기 | `0x8a8a8a` | 장애물                            |
| `icon_pause`,`icon_mute`,`icon_sound`                | 64×64     | `0xf4f0e6` | 텍스처만 생성, 현재 씬에서 미사용 |

재현: `npm run dev` → PLAY. 모든 스프라이트가 단색 사각형+검정 외곽선이다.

## 9. 콘솔

| 종류    | 내용                                                    | 재현                          |
| ------- | ------------------------------------------------------- | ----------------------------- |
| error   | soak `errors: []`. prod e2e console error 0             | `npm run test:e2e:prod`, soak |
| warning | Vite: chunk > 500 kB after minification                 | `npm run build`               |
| warning | Playwright `NO_COLOR` ignored because `FORCE_COLOR` set | 이 환경의 Playwright 실행     |

## 10. 결함 목록 (이 티켓에서 수정하지 않음)

### P0

없음.

### P1

없음.

### P2

1. **정상 경로 전부 procedural placeholder.** 최종 아트 0. G2는 placeholder 0을 요구하지만 G0 기준선에서는 예상 상태다.  
   재현: MENU/RUN에서 단색 사각형. `src/ui/placeholders.ts` `createAllPlaceholderTextures`.

2. **파티클/VFX 시스템 없음.** soak `particlePool: null`. `src`에 Particle/VFX 식별자 0건.  
   재현: 킥/수집/셔터 시 스프라이트·플래시만 있고 emitter 없음.

### P3

1. **Phase 2 부록 B 카피와 불일치** (`src/data/strings.ts`, `MenuScene`, `Hud`). 게임플레이 문자열은 v1.0 구현을 따른다.

   | 위치           | 현재                                                                     | 부록 B                        |
   | -------------- | ------------------------------------------------------------------------ | ----------------------------- |
   | 메뉴 태그라인  | `HOLD. KICK. RUN.`                                                       | `HOLD. KICK. GRAB. RUN.`      |
   | `hold`         | `HOLD`                                                                   | `HOLD TO CHARGE`              |
   | `moreSnacks`   | `MORE SNACKS = MORE WEIGHT`                                              | `MORE LOOT = MORE WEIGHT`     |
   | 근접 라벨      | `SAFE` / `CAUTION` / `DANGER`→`MOVE!` / `CRITICAL`→`SHUTTER` / `CAPTURE` | `SAFE` / `WARNING` / `DANGER` |
   | `rotateDevice` | `ROTATE DEVICE`                                                          | `ROTATE YOUR DEVICE`          |
   | `reset`        | `RESET`                                                                  | `RESET PROGRESS`              |

   재현: 메뉴와 런 HUD를 연다.

2. **MENU에 BEST/WINS 없음.** Phase 2는 MENU·RESULT에 로컬 BEST/WINS를 요구. `MenuScene`은 타이틀·PLAY·설정만 표시. HUD 런 중 `SHIFT n  BEST k`만 있다.

3. **RESULT에 BEST / WINS / NEW BEST 미표시.** `UI_STRINGS.newBest`는 정의만 있고 `ResultOverlay`가 쓰지 않는다. 점수 줄은 `potential x multiplier +BANKED` 또는 `20% consolation`.

4. **`scripts/balance-sim.ts`는 빈 stub** (`export {}`). Phase 2 `simulate:balance`는 이후 티켓.

5. **Vite chunk-size warning** (gzip 예산은 통과).

## 11. G0 / 다음 티켓

| 게이트           | 판정                                                       |
| ---------------- | ---------------------------------------------------------- |
| 기존 기능 회귀   | 단위 51, e2e 24, prod 4 재현 통과                          |
| P0 / P1          | 0                                                          |
| 배포 소스 커밋   | 로컬 `dist` sha256 = 라이브                                |
| 테스트 재현 불가 | 해당 없음 (네트워크 실패는 감사 하니스 버그, 수정 후 통과) |

**KTM-020 착수 가능: 예.** G0 Baseline Lock 조건(KTM-019 완료, P0/P1 0)을 충족한다. placeholder·카피·VFX는 G1–G3 / KTM-020+ 범위로 남긴다.
