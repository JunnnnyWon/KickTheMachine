# KICK THE MACHINE! Art V2 개발 명세 v1.3

상태: **LOCAL RC / HUMAN APPROVAL PENDING**  
범위: KTM-049–059  
런타임 버전: `1.3.0` · 캐시 버전: `art-v2`

## 1. 목적과 범위

v1.2의 시각 결함을 고정된 Art V2 마스터와 버전형 asset pipeline으로
교체한다. 필수 런타임 이미지 98개와 Menu/HUD/Charge/Pause/Result/Rotate/
Error의 코드 기반 시각 통합만 포함한다. 선택 bag 3개, marketing 4개,
오디오, 게임 규칙·밸런스·저장·상태 머신은 범위 밖이다.

## 2. 필수 수량 및 ID 불변

| 영역       | 수량 | 캔버스/등록                    |
| ---------- | ---: | ------------------------------ |
| Player     |   44 | 96×128, bottom-register        |
| World      |   33 | manifest 고정 크기             |
| UI         |   12 | 64×64, center-register         |
| VFX        |    6 | 256×256, center-register       |
| Background |    3 | 2048×720, preserve-full-canvas |

기존 `asset_id`, Phaser frame key, production path는 바꾸지 않는다.

## 3. 소스·빌드 계약

- 소스: `artifacts/asset-source/art-v2/`
- staging: `artifacts/asset-build/art-v2/`
- 기본 빌드는 staging만 만든다. `--publish` 없이는 `public/assets`를 교체하지
  않는다.
- CLI: `--asset-version`, `--build-root`, `--publish`
- manifest 필수 provenance: `normalizeMode`, `stateFamily`,
  `registrationReference`, `provider`, `model`, `promptHash`, `inputHashes`,
  `outputHash`, `attempt`, `qaStatus`
- 반복 빌드에서 selected checksum과 atlas hash가 일치해야 한다.

## 4. 시각·런타임 규칙

- 팔레트와 폰트, depth, panel 색상, VFX scale은 `VISUAL_THEME`에서 관리한다.
- far/mid/near는 동시에 보이며, 2048 단위 반복 경계에서 seam과 foreground
  occlusion이 없어야 한다.
- 장애물 spawn마다 기존 `OBSTACLE_BY_ID` 센서 크기와 바닥 offset을 적용한다.
- 플레이어 물리 스프라이트에는 squash scale tween을 적용하지 않는다.
- UI 텍스트는 런타임 코드로 그리며 이미지에 상품명·가격·브랜드 문구를
  굽지 않는다.

## 5. 승인·완료 게이트

자동 검증이 통과해도 사람의 마스터/컨택트시트/런타임 캡처 검수와 generated
image 상업 사용 확인 전에는 `HUMAN APPROVAL`을 완료로 표시하지 않는다.
실패한 필수 에셋은 placeholder로 대체하지 않고 `docs/reports/ASSET_BLOCKERS.md`
에 기록한다. 공개 태그 생성과 외부 배포는 별도 요청 없이는 수행하지 않는다.
