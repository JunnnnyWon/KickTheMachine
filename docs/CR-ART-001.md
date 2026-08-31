# CR-ART-001 — Art V2 생성형 에셋 전환

상태: **R1 REJECTED / R2 PILOT IMPLEMENTED / HUMAN APPROVAL PENDING**  
적용 버전: `1.3.0` (R2 local RC는 승인 후 `1.3.1`) / `art-v2-r2`  
작성일: 2026-08-21

## 결정

Phase 3 계약의 “생성형 재해석 금지” 문구는 게임 규칙과 런타임 계약을
보호하는 범위에서 Art V2에 한해 대체한다. Art V2는 Banli gpt-image-2를
기본 생성기로 사용하고, 기술 오류가 기록된 경우에만 내장 imagegen을
fallback으로 사용한다. 결과물은 승인된 마스터와 고정 프롬프트·입력 hash를
통해 재현 가능한 버전형 소스 드롭으로 보관한다.

## 변하지 않는 계약

- player 44, world 33, UI 12, VFX 6, background 3의 98개 필수 ID,
  Phaser frame key, 파일 경로를 유지한다.
- 게임 규칙, SeededRng 입력, 물리 상수, 점수 공식, 저장 스키마, 입력 이벤트,
  조작 hit area, HUD 좌표 계약은 변경하지 않는다.
- `v1.1.0`, `v1.2.0`, `grok-v1` 원본과 태그는 보존한다. Art V2 작업 브랜치는
  `codex/art-v2-rebuild`이다.
- 품질 게이트를 통과하지 못한 필수 이미지는 자동 선택하거나 placeholder로
  대체하지 않는다. 상업 사용과 시각 승인은 사람이 확인하기 전까지
  `PENDING`으로 유지한다.

## 생성·승인 규칙

1. Banli 초안을 생성하고, 필요하면 한 번의 겨냥 수정만 수행한다.
2. Banli 기술 오류는 한 번 재시도한다. 그래도 실패하면 같은 요구사항으로
   내장 imagegen을 사용하고 provider/model/attempt를 원장에 기록한다.
3. 품질 실패는 초안과 겨냥 수정 후 imagegen으로 전환한다. imagegen도 두
   단계에서 실패하면 해당 에셋을 `ASSET_BLOCKERS.md`에 차단한다.
4. 모든 마스터·selected PNG·프롬프트·입력/출력 hash와 승인 상태는
   `artifacts/asset-source/art-v2-r2/generation-ledger.json`과 manifest에 남긴다.
   R1의 `art-v2` ledger는 반려 기준선으로 보존한다.
5. 로컬 후처리는 resize, alpha cleanup, registration, encoding, atlas packing만
   허용한다. pose·상태·색상 합성은 `derivation: local-normalize`로도 허용하지
   않으며, 실제 provider output이 없는 frame은 BLOCKED로 남긴다.

## 롤백

검증 실패 시 `assets:publish`를 다시 실행하지 않고, 보존된
`artifacts/asset-source/grok-v1/` 및 기존 `v1.2.0` 빌드 산출물을 사용한다.
Art V2 staging은 `artifacts/asset-build/art-v2/`에 격리되어 있으며
`--publish`를 명시한 경우에만 런타임 파일을 교체한다.
