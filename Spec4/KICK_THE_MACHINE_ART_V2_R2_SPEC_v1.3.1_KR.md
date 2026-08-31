# KICK THE MACHINE! Art V2 R2 개발 명세 v1.3.1

상태: **R1 REJECTED / R2 PILOT ONLY / HUMAN APPROVAL PENDING**  
범위: KTM-060–067  
현재 앱 버전: `1.3.0` · 승인 후 로컬 RC: `1.3.1`  
현재 asset cache: `art-v2-r2` (dev staging preview only)

## 격리

- R1 원본은 `artifacts/asset-source/art-v2/`와
  `artifacts/asset-build/art-v2/`에 보존하고 `REJECTED`로 기록한다.
- R2 소스/빌드는 각각 `artifacts/asset-source/art-v2-r2/`,
  `artifacts/asset-build/art-v2-r2/`에만 기록한다.
- 승인 전 `public/assets` publish, visual baseline 갱신, Git tag/배포를 금지한다.
- R2는 provider generate/edit 결과가 없는 필수 frame을 placeholder나 로컬
  합성으로 대체하지 않는다.

## 생성 원장

manifest는 `operation`, `rawOutputHash`, `normalizedOutputHash`,
`poseSpecHash`, `inputHashes`, `provider`, `model`, `attempt`,
`failureReason`, `qaStatus`를 기록한다. 로컬 처리는
`derivation: local-normalize`(resize/alpha cleanup/registration/encoding/packing)
만 허용하고 pose·상태·색상 합성은 금지한다.

## 런타임 불변과 교정

`OBSTACLE_BY_ID` 센서, player body 52×96, `JUMP_VELOCITY=-640`, gravity 1800,
속도/셔터/점수/저장/입력 계약은 유지한다. CR-PLAY-001 중앙 clearance 판정과
test-only diagnostics만 추가한다. production bundle에는 test hooks/diagnostics가
포함되지 않는다.

## 승인 게이트

Banli 월드/플레이어 마스터 → run 8/kick 6 pilot → 배경 pilot → 나머지 81개
순서로 사람 승인을 받는다. 승인 전 양산을 시작하지 않는다. 상업 사용과
실제 iPhone Safari/Android Chrome 검수는 사람이 확인할 때까지 `PENDING`이다.
