---
title: "KICK THE MACHINE!"
subtitle: "Grok 에셋 생성 완료 이후 추가 개발 명세서"
version: "1.2.0"
date: "2026-08-19"
status: "READY FOR ASSET INTEGRATION"
lang: "ko-KR"
---

# KICK THE MACHINE! Grok 에셋 생성 완료 이후 추가 개발 명세서

> **문서 상태:** READY FOR ASSET INTEGRATION  
> **문서 버전:** 1.2.0  
> **대상:** Codex, 게임 개발자, 아트 검수자, QA, 배포 담당  
> **선행 조건:** KTM-001~033 완료, Grok 이미지 생성 작업 완료, 생성 원본과 선택본에 접근 가능  
> **기준 브랜치/태그:** 기존 `v1.1.0` 보존, 신규 브랜치 `phase3/grok-asset-integration`  
> **목표 태그:** `v1.2.0-rc.1` → `v1.2.0`  
> **핵심 원칙:** 에셋을 게임 규칙에 맞춘다. 게임 규칙과 물리를 에셋에 맞춰 바꾸지 않는다.

## 문서 사용 전 주의

이 문서는 Grok이 생성한 실제 이미지 파일을 직접 검수한 결과서가 아니다. 실제 생성본은 이 문서의 **KTM-034 접수 감사**에서 처음 검증한다. “생성이 끝났다”는 사실만으로 파일을 승인하거나 프로젝트에 복사하지 않는다.

이전에 대화상으로 제안했던 KTM-034 이후 번호가 저장소에 정식 등록되지 않았다면, 본 문서의 **KTM-034~048**을 공식 후속 번호로 사용한다. 이미 같은 번호가 저장소에 존재한다면 번호만 `KTM-ART-001~015`로 치환하고 내용과 순서는 유지한다.

# 0. 문서 효력과 실행 원칙

## 0.1 상속 문서

본 문서는 다음 문서를 폐기하지 않는다.

1. `KICK_THE_MACHINE_DEVELOPMENT_SPEC.md` v1.0.0
2. `KICK_THE_MACHINE_POST_MVP_DEVELOPMENT_SPEC.md` v1.1.0
3. `KICK_THE_MACHINE_POST_MVP_TASKS.md` KTM-019~033
4. Grok 에셋 생성 패키지의 `asset_manifest.json`, `atlas_plan.json`, QA 체크리스트

충돌 시 우선순위는 다음과 같다.

1. 본 문서의 RELEASE BLOCKER, 금지사항, 완료 기준
2. 본 문서에서 명시한 에셋 파일·아틀라스·통합 계약
3. v1.1.0의 게임 규칙, 성능, QA 계약
4. v1.0.0의 상태 머신, 입력, 물리, 저장, 밸런스 계약
5. 현재 코드의 동작
6. 생성 이미지의 외형

현재 코드 또는 생성 이미지가 상위 문서와 다르더라도 임의로 문서를 재해석하지 않는다. 차이는 보고서에 기록하고 사람 승인을 받는다.

## 0.2 규범 키워드

- **MUST / 반드시:** 미충족 시 다음 티켓 또는 출시로 진행할 수 없다.
- **SHOULD / 권장:** 특별한 근거가 없으면 수행한다. 보류 시 `DECISIONS.md`에 기록한다.
- **MAY / 선택:** 모든 필수 작업을 통과하고 일정 여유가 있을 때만 수행한다.
- **HUMAN APPROVAL:** Codex가 승인할 수 없다. 지정된 사람이 문서 또는 커밋으로 승인한다.
- **RELEASE BLOCKER:** 발견 즉시 통합 또는 배포를 중단한다.
- **SOURCE ASSET:** Grok이 출력한 원본 또는 사람이 선택한 고해상도 파일이다.
- **PROCESSED ASSET:** 결정론적 후처리를 거쳐 규격화된 파일이다.
- **RUNTIME ASSET:** `public/assets`에 들어가 실제 빌드가 로드하는 아틀라스·배경 파일이다.

## 0.3 Codex 작업 규칙

Codex는 KTM-034부터 순서대로 **한 요청당 한 티켓만** 수행한다.

각 티켓 시작 전 반드시 다음을 수행한다.

1. 기존 `AGENTS.md`, v1.0/v1.1 명세, 본 문서, 티켓 파일을 읽는다.
2. 현재 Git SHA, 브랜치, working tree 상태를 보고한다.
3. 선행 티켓 산출물과 HUMAN APPROVAL을 확인한다.
4. 예상 변경 파일을 먼저 제시한다.
5. 티켓 범위 밖 파일을 수정하지 않는다.
6. 완료 후 실행한 명령과 실제 결과를 기록한다.
7. 다음 티켓을 자동으로 시작하지 않는다.

Codex는 다음을 해서는 안 된다.

- 누락된 이미지를 코드 도형, 이모지, 임시 PNG로 채우고 완료 처리
- 실제로 확인하지 않은 이미지 품질·워터마크·라이선스를 통과 처리
- 사람이 승인하지 않은 스크린샷 baseline 갱신
- 실패 테스트를 삭제하거나 허용 오차를 늘려 통과 처리
- 에셋에 맞추기 위해 물리 센서, 점프, 속도, 셔터, 점수, 저장 구조 변경
- Grok 결과를 생성형 도구로 다시 바꾸거나 새로운 디자인으로 재해석
- `v1.1.0` 태그를 이동, 덮어쓰기 또는 삭제

# 1. Phase 3 목표와 비범위

## 1.1 목표

이번 단계의 결과는 “Grok 파일이 폴더에 존재한다”가 아니라 다음 상태다.

1. 모든 필수 에셋의 출처와 승인 상태가 기록되어 있다.
2. 생성 원본과 런타임 파일이 분리되어 있다.
3. 98개 필수 에셋이 manifest와 정확히 대응한다.
4. 플레이어 44프레임, 월드 33개, UI 12개, VFX 6개, 배경 3개가 규격화되어 있다.
5. 런타임 아틀라스가 결정론적으로 재생성된다.
6. 기존 게임 결과를 바꾸지 않고 새 아트가 동작한다.
7. 정상 플레이 경로의 placeholder, 워터마크, 브랜드, 404가 0개다.
8. 모바일·데스크톱 성능 예산과 시각 회귀 테스트를 통과한다.
9. `v1.2.0` 공개 빌드와 `v1.1.0` 롤백 빌드가 모두 보존된다.

## 1.2 명시적 비범위

다음은 이번 단계에서 구현하지 않는다.

- 신규 맵, 신규 게임 모드, 신규 장애물, 신규 보상물
- 플레이어 스킨 선택, 테마 선택, 캐릭터 커스터마이징
- 이중 점프, 대시, 슬라이드, 공격, NPC 상호작용
- 온라인 리더보드, 로그인, 클라우드 저장, 분석 SDK
- BGM, 음성 대사, 컷신
- 새 통화, 별도 상점, 업적, 도감
- 런타임 이미지 생성 API 또는 외부 이미지 CDN
- 생성 이미지의 디자인을 이유로 상태 머신이나 밸런스 변경
- 선택 에셋인 가방 3상태의 필수 통합
- 마케팅 이미지를 실제 게임 화면처럼 위장하는 작업

# 2. 에셋 기준 수량과 승인 범위

## 2.1 필수 런타임 에셋

| 그룹 | 수량 | 규격 | 런타임 처리 |
| --- | ---: | --- | --- |
| 플레이어 | 44 | 프레임당 96×128, bottom-center | `player-atlas.webp/json` |
| 자판기 | 5 | 192×256, bottom-center | world atlas |
| 간식 | 12 | 48×48, center | world atlas |
| 장애물 | 10 | 5종 active/triggered | world atlas |
| 셔터 | 4 | 256×720, bottom-center | world atlas |
| 출구 | 2 | 240×320, bottom-center | world atlas |
| 배경 | 3 | 각 2048×720 | 별도 WebP |
| UI | 12 | 64×64, center | `ui-atlas.webp/json` |
| VFX | 6 | 256×256, center | `vfx-atlas.webp/json` |
| **합계** | **98** |  |  |

## 2.2 선택 에셋

| 그룹 | 수량 | 기본 결정 |
| --- | ---: | --- |
| 플레이어 가방 low/mid/full | 3 | v1.2.0 필수 범위에서 제외. 별도 승인 시에만 overlay로 사용 |
| 마케팅 이미지 | 4 | 런타임에 포함하지 않음. 제출·배포 페이지에만 사용 가능 |

선택 에셋이 미완성 또는 불합격이어도 v1.2.0 출시는 차단하지 않는다. 반대로 선택 에셋을 통합했다는 이유로 필수 일정이 지연되어서는 안 된다.

## 2.3 플레이어 프레임 계약

| 상태 | 프레임 | FPS | 루프 | 런타임 상태 |
| --- | ---: | ---: | --- | --- |
| idle | 4 | 8 | 예 | READY, 정지 상태 |
| charge | 6 | 10 | 예 | CHARGING |
| kick | 6 | 18 | 아니오 | KICK_RESOLVE |
| run | 8 | 14 | 예 | RUN_ACTIVE, 지상 |
| jump | 3 | 10 상당 | 아니오 | 상승/정점/하강 프레임 선택 |
| stumble | 5 | 16 | 아니오 | 장애물 피격 |
| win | 6 | 12 | 아니오 | 성공 정산 직전 |
| caught | 6 | 12 | 아니오 | 셔터 실패 |
| **합계** | **44** |  |  |  |

애니메이션 완료 이벤트는 게임 상태 전환의 권위 있는 조건이 아니다. 기존 상태 머신과 타이머가 게임 진행을 결정하며, 애니메이션은 해당 상태를 표현한다.

# 3. 저장소와 파일 구조

## 3.1 브랜치·버전

```text
기준 태그:       v1.1.0
작업 브랜치:     phase3/grok-asset-integration
첫 RC 태그:      v1.2.0-rc.1
최종 태그:       v1.2.0
롤백 대상:       v1.1.0 배포 산출물
```

브랜치 생성 전 working tree가 깨끗해야 한다. 기존 수정이 있다면 `PREEXISTING_CHANGES.md`에 파일별로 기록한다.

## 3.2 권장 폴더 구조

```text
artifacts/
  asset-source/
    grok-v1/
      raw/                    # Grok 원본. 수정 금지
      selected/               # 사람이 선택한 원본
      prompts/                # job ID·프롬프트·참조 기록
      metadata/               # 모델·생성일·승인자·출처
      reviews/                # contact sheet와 검수 결과
      checksums-source.sha256
  asset-build/
    processed/                # 규격화 PNG
    atlases/                  # 빌드 중간 산출물
    reports/                  # 감사·크기·품질 보고서
    asset-lock.json
    asset-build-manifest.json

public/assets/images/
  player/player-atlas.webp
  player/player-atlas.json
  world/world-atlas.webp
  world/world-atlas.json
  background/bg-far.webp
  background/bg-mid.webp
  background/bg-near.webp
  ui/ui-atlas.webp
  ui/ui-atlas.json
  vfx/vfx-atlas.webp
  vfx/vfx-atlas.json
```

`raw`, `selected`, 프롬프트, contact sheet, 마케팅 원본은 `public/` 또는 `dist/`에 들어가면 안 된다.

## 3.3 파일명과 키

- 파일명은 소문자 kebab-case만 사용한다.
- 공백, 한글, 괄호, `final-final`, 임의 버전 접미사를 금지한다.
- Phaser frame key는 기존 manifest의 값을 그대로 사용한다.
- 키를 보기 좋게 바꾸거나 그룹명을 새로 만들지 않는다.
- Linux 대소문자 구분 환경에서 동일하게 동작해야 한다.
- 중복 파일은 내용 hash가 같더라도 임의로 합치지 않는다. manifest의 논리 키를 유지한다.

# 4. 에셋 접수와 출처 감사

## 4.1 접수 전 동결

KTM-034 시작 시 생성본 폴더 전체를 읽기 전용 원본으로 복사하고 SHA-256 목록을 만든다. 이후 모든 수정은 `processed/` 또는 별도 수정본에서 수행한다.

원본에 대해 다음 행위를 금지한다.

- 덮어쓰기
- 파일명 일괄 변경
- 크롭·리사이즈·색 보정
- 워터마크 제거 또는 가림
- 메타데이터만 보고 내용 확인을 생략

## 4.2 파일별 필수 기록

각 에셋은 최소 다음 필드를 가져야 한다.

```yaml
assetId: "player-run-00"
jobId: "PLR-RUN-00"
sourceFile: ".../selected/player-run-00.png"
sourceSha256: "..."
model: "실제 사용 모델명"
generatedAt: "YYYY-MM-DD 또는 UNKNOWN"
promptRecord: "프롬프트 파일 경로"
referenceRecords: []
licenseBasis: "팀이 실제 확인한 생성·사용 근거"
humanApprovedBy: "이름 또는 팀 식별자"
humanApprovedAt: "YYYY-MM-DD"
qaStatus: "PENDING | APPROVED | REJECTED"
rejectionReason: ""
```

모델명, 생성일 또는 프롬프트 기록을 확인할 수 없으면 `UNKNOWN`으로 기록할 수 있으나 누락 사실을 숨기면 안 된다. 상업적 사용 근거가 확인되지 않으면 RELEASE BLOCKER다.

## 4.3 접수 하드 게이트

다음 중 하나라도 있으면 해당 에셋은 즉시 REJECTED다.

- 워터마크, 서명, 생성 서비스 로고
- 읽을 수 있는 브랜드명, 가격, 상품명, 임의 문구
- 타사 캐릭터·로고·UI를 식별할 수 있는 요소
- 잘린 머리·발·장치·아이콘
- 여분의 손·발·소품, 변형된 얼굴, 캐릭터 디자인 드리프트
- 필수 상태 누락 또는 중복
- 투명 대상에 제거할 수 없는 복잡한 배경
- 참고 이미지의 권리를 확인할 수 없음
- manifest와 매핑할 수 없는 파일

Codex는 REJECTED 이미지를 자동 보정해 승인하지 않는다. `ASSET_BLOCKERS.md`에 정확한 job ID와 재생성 요청 사유를 기록하고 해당 티켓을 중단한다.

# 5. 결정론적 후처리 계약

## 5.1 허용되는 후처리

- 크로마 배경 제거
- 투명 여백 정리
- 규격에 맞춘 비율 유지 리사이즈
- 고정 캔버스에 배치
- 색공간을 sRGB 8-bit로 통일
- 완전 투명 픽셀의 RGB 제거
- 미세한 크로마 색 번짐 제거
- WebP 변환과 아틀라스 패킹

## 5.2 금지되는 후처리

- 생성형 인페인팅 또는 아웃페인팅
- 눈, 얼굴, 손, 의상, 장치 구조를 새로 그리는 수정
- 상태별로 다른 색 보정을 적용해 디자인을 맞추는 작업
- 비율을 비균일하게 늘리거나 찌그러뜨리는 작업
- 모션 블러 추가
- 런타임 센서와 맞추기 위한 시각물 임의 축소·확대
- 텍스트나 로고를 덮어 가리는 방식의 제거

## 5.3 공통 이미지 규격

- 색공간: sRGB
- 채널: RGBA 8-bit. 배경만 RGB 8-bit 허용
- 투명 아틀라스: lossless WebP
- 배경: WebP quality 75~85 범위, 기본 82
- EXIF, 위치, 사용자 계정명 등 불필요한 메타데이터 제거
- atlas rotation 금지
- frame trimming 기본 금지
- frame 정렬 순서: `asset_id` 오름차순
- 동일 입력과 도구 버전으로 다시 실행했을 때 결과 hash가 동일해야 함

## 5.4 크로마 제거 품질

- 완전 투명 픽셀의 RGB는 `(0,0,0)`으로 정리한다.
- 피사체 외곽에 육안으로 보이는 녹색 halo가 없어야 한다.
- 반투명 경계 중 `G > max(R,B)+24`인 픽셀이 외곽 픽셀의 0.2%를 넘으면 실패다.
- 의도된 녹색 디자인 영역은 마스크 예외 목록으로 관리한다. 자동으로 지우지 않는다.
- 내부에 생긴 투명 구멍은 자동 메움하지 않고 사람 검수로 판정한다.

## 5.5 그룹별 배치 규칙

| 그룹 | 캔버스 | 기준점 | 최소 여백·배치 |
| --- | --- | --- | --- |
| 플레이어 | 96×128 | x=48, 바닥 y=126 | 발 baseline ±2px, 좌우 최소 4px |
| 자판기 | 192×256 | x=96, 바닥 y=252 | 5상태 외형 치수 편차 ±2px |
| 간식 | 48×48 | center | 피사체 주요 면적 32~42px 범위 |
| 장애물 | manifest 규격 | bottom-center | 지면 접점 y=height-2 ±2px |
| 셔터 | 256×720 | bottom-center | 4상태 폭·각도 동일 |
| 출구 | 240×320 | bottom-center | 구조물 높이 편차 ±2px |
| UI | 64×64 | center | 핵심 glyph 36~48px |
| VFX | 256×256 | center | 핵심 형태가 가장자리에서 12px 이상 이격 |

플레이어 발 baseline을 맞추기 위해 몸을 비균일 스케일링하지 않는다. 기준선을 맞출 수 없는 프레임은 REJECTED다.

# 6. 아틀라스와 빌드 산출물

## 6.1 아틀라스 규격

| 아틀라스 | 최대 크기 | padding | rotation | trim |
| --- | ---: | ---: | --- | --- |
| player | 2048×2048 | 2px | 금지 | 금지 |
| world | 2048×2048 | 2px | 금지 | 금지 |
| ui | 1024×1024 | 2px | 금지 | 금지 |
| vfx | 2048×2048 | 4px | 금지 | 금지 |

텍스처 bleeding 방지를 위해 각 frame 가장자리 색을 padding 영역에 extrude한다. transparent black만 padding하면 축소 렌더링에서 검은 테두리가 생길 수 있으므로 실패다.

## 6.2 배경 규격

- `bg-far.webp`, `bg-mid.webp`, `bg-near.webp` 각 2048×720
- 좌우 반복 시 seam이 보이지 않아야 한다.
- near 레이어가 플레이어, 간식, 장애물의 실루엣을 가리면 안 된다.
- 배경에 캔, 상자, 물웅덩이, 카트, 경고 표지처럼 실제 장애물과 혼동되는 오브젝트를 넣지 않는다.
- 배경의 평균 대비와 채도는 런타임 오브젝트보다 낮아야 한다.

## 6.3 빌드 manifest

`asset-build-manifest.json`은 다음을 기록한다.

```json
{
  "assetVersion": "grok-v1",
  "sourceLockSha256": "...",
  "tools": {
    "python": "실제 버전",
    "pillow": "실제 버전",
    "atlasBuilder": "실제 스크립트 SHA"
  },
  "outputs": [
    {
      "path": "public/assets/images/player/player-atlas.webp",
      "sha256": "...",
      "bytes": 0,
      "width": 0,
      "height": 0
    }
  ]
}
```

절대 경로, 사용자 홈 경로, API 키, 생성 계정 정보는 기록하지 않는다.

## 6.4 재현성

같은 source lock과 같은 도구 버전으로 두 번 빌드했을 때 다음 파일의 SHA-256이 동일해야 한다.

- 모든 processed PNG
- 4개 atlas 이미지
- 4개 atlas JSON
- 3개 배경 WebP

WebP 인코더가 비결정적이면 인코더 버전과 옵션을 고정하고, 그래도 동일하지 않으면 `DECISIONS.md`에 이유와 허용 범위를 기록한다. 내용이 동일하다는 주장만으로 hash 불일치를 무시하지 않는다.

# 7. 런타임 로더와 ThemeManifest 통합

## 7.1 로더 원칙

- 모든 필수 런타임 이미지는 첫 MENU 표시 전에 로드 완료한다.
- 라운드 도중 새 이미지 다운로드를 시작하지 않는다.
- 프로덕션 런타임은 외부 도메인에서 이미지를 요청하지 않는다.
- development/test에서는 필수 파일 또는 frame key가 없으면 명확히 실패한다.
- production에서는 실제 파일 로드 실패 시 기존 procedural fallback을 사용할 수 있으나 오류 카운터를 증가시킨다.
- 출시 빌드의 정상 스모크 테스트에서 fallback 카운터는 0이어야 한다.

## 7.2 ThemeManifest

기존 `src/config/theme.ts`를 유지하며, 게임 규칙 코드에 파일 경로를 직접 작성하지 않는다.

```ts
export interface ProductionAssetManifest {
  readonly version: string;
  readonly atlases: {
    readonly player: string;
    readonly world: string;
    readonly ui: string;
    readonly vfx: string;
  };
  readonly backgrounds: {
    readonly far: string;
    readonly mid: string;
    readonly near: string;
  };
}
```

- `version`은 캐시 무효화에 사용한다.
- 경로는 로컬 정적 파일만 허용한다.
- 기존 도메인 key와 신규 frame key의 매핑은 한 곳에서 관리한다.
- 임의의 파일명 fallback 또는 fuzzy matching을 금지한다.

## 7.3 캐시 무효화

정적 호스팅이 이전 WebP를 재사용하지 않도록 다음 중 하나를 사용한다.

1. 빌드 hash가 포함된 파일명
2. `assetVersion` query string
3. 배포 플랫폼의 immutable cache + 새 경로

어떤 방식을 선택하든 동일 URL이 다른 바이너리를 가리키는 상황을 피하고 롤백 시 `v1.1.0` 파일을 다시 받을 수 있어야 한다.

# 8. 플레이어 애니메이션 통합

## 8.1 스프라이트 계약

- frame: 96×128
- origin: `(0.5, 1.0)`
- scale: 모든 상태 동일
- 방향: manifest의 기준 방향을 유지하고 필요 시 runtime `flipX` 사용
- physics body: 기존 값 유지
- 상태별 임시 offset 하드코딩 금지
- frame별 physics body 변경 금지

## 8.2 상태 매핑

| 게임 상태·이벤트 | 시각 상태 |
| --- | --- |
| READY | idle loop |
| CHARGING | charge loop |
| KickResult 확정 | kick 1회 재생 |
| RUN_ACTIVE + grounded | run loop |
| RUN_ACTIVE + rising | jump frame 0 |
| RUN_ACTIVE + apex | jump frame 1 |
| RUN_ACTIVE + falling | jump frame 2 |
| obstacle hit | stumble 1회 후 현재 이동 상태 복귀 |
| success settle | win 1회 |
| caught settle | caught 1회 |

`animationcomplete`가 정산, 성공, 실패, 이동 해제 시점을 결정하면 안 된다. 기존 도메인 이벤트가 권위 소스다.

## 8.3 프레임 일관성 게이트

- 발 baseline 전 프레임 ±2px
- 머리 최상단 위치 상태 내 ±4px. 점프 동작 자체로 인한 차이는 예외
- 몸통 중심 x 상태 내 ±4px
- 캐릭터 의상, 얼굴, 머리, 가방, 신발 색상 불일치 0개
- run 7→0 루프에서 눈에 띄는 크기 점프 0개
- kick 프레임에서 발이 자판기와 접촉하는 시점이 기존 impact 타이밍과 시각적으로 일치
- 모션 블러, 잔상, 중복 팔다리 0개

프레임 일관성 문제를 런타임 offset 배열로 숨기지 않는다. source asset을 반려하거나 deterministic canvas 배치로 해결한다.

## 8.4 선택 가방 overlay

가방 3상태는 기본적으로 통합하지 않는다. 다음이 모두 참일 때만 HUMAN APPROVAL 후 사용한다.

- 3상태의 위치와 크기가 플레이어 44프레임에 모두 자연스럽게 맞음
- 별도 sprite가 collision 또는 animation 상태에 영향을 주지 않음
- draw call과 decoded texture 예산을 초과하지 않음
- 가방이 무게 정보를 더 명확하게 전달함
- 미사용 시에도 LOAD HUD가 완전한 정보 제공

# 9. 월드 오브젝트 통합

## 9.1 자판기

| 이벤트 | frame |
| --- | --- |
| 기본 | `machine:idle` |
| 차지 시작 | `machine:charging` |
| 발차기 impact | `machine:impact` |
| 보상 방출 후 | `machine:damaged` |
| 방출 종료 | `machine:empty` |

- 5상태의 origin과 scale은 동일하다.
- 자판기 상태가 kick power, loot 수량 또는 타이머를 결정하지 않는다.
- impact 시각 프레임과 실제 KickResult 확정은 기존 타임라인을 유지한다.

## 9.2 간식

- 12종은 기존 Snack ID와 1:1 매핑한다.
- frame은 48×48, origin `(0.5,0.5)`를 사용한다.
- 기존 센서, 가치, 무게, 희귀도, 허용 슬롯을 변경하지 않는다.
- LEGENDARY 표시 크기는 최대 1.15배이며 센서는 그대로다.
- `snack-jackpot-crate`가 `obstacle-box`와 혼동되면 간식 이미지를 반려한다. 장애물 센서를 바꾸지 않는다.

## 9.3 장애물

- active/triggered는 동일 위치와 scale을 사용한다.
- 실제 센서와 시각적 위험 범위 오차는 좌우 각 8px 이하이다.
- 지면 접점 오차는 ±2px 이하이다.
- 충돌 후 100ms 이내 triggered 상태로 읽혀야 한다.
- triggered 이미지가 센서 비활성화를 결정하지 않는다. 기존 로직을 따른다.
- 장애물마다 별도 physics body를 새로 튜닝하지 않는다.

## 9.4 셔터

- frame 4개는 동일한 256×720 캔버스와 origin을 사용한다.
- SAFE/NOTICE 구간은 `far`, WARNING은 `warning`, DANGER는 `danger`, 포획은 `catch`를 사용한다.
- 셔터 이미지의 닫힘 정도가 실제 x 위치를 속여서는 안 된다.
- 시각 프레임 교체가 셔터 속도·가속도·충돌 위치에 영향을 주지 않는다.

## 9.5 출구

- idle/success는 240×320, bottom-center를 유지한다.
- 성공 시 300ms 안에 상태 차이가 읽혀야 한다.
- 문이 열린 것처럼 보여도 실제 성공 판정 이전에는 통과 판정을 만들지 않는다.

# 10. 배경·UI·VFX 통합

## 10.1 배경 패럴랙스

- far: 카메라 속도 0.15
- mid: 0.35
- near: 0.60
- Reduced Motion: near 패럴랙스 50% 감소
- 배경 layer는 collision, spawn, score에 관여하지 않는다.
- 반복 seam 검사는 카메라 x가 0, 2048, 4096 경계를 지나는 캡처로 수행한다.

## 10.2 UI 아이콘

- 원본 frame 64×64
- 런타임 표시 크기 24~40 logical px
- PLAY, RUN AGAIN 등 텍스트 CTA를 아이콘만으로 대체하지 않는다.
- SAFE/WARNING/DANGER는 색상 외에 형태 차이를 유지한다.
- Sound와 Reduced Motion 토글은 on/off 아이콘을 정확히 대응한다.
- 아이콘의 투명 여백 차이로 버튼 hit area가 바뀌면 안 된다.

## 10.3 VFX

- VFX 6종은 기존 이벤트에만 연결한다.
- VFX가 score, collision, timer를 변경하지 않는다.
- particle 활성 상한 40개를 유지한다.
- common collect는 핵심 실루엣을 100ms 이상 가리지 않는다.
- Reduced Motion에서는 particle 수를 줄이고 단일 형태 피드백을 남긴다.
- 화면 전체 섬광은 80ms 이하, 초당 3회 미만이다.

# 11. 시각 가독성과 접근성

## 11.1 한 프레임에서의 우선순위

1. 플레이어 위치와 이동 방향
2. 셔터와 남은 간격
3. 장애물의 실제 위험 영역
4. 수집 가능한 보상물
5. HUD의 VALUE, LOAD, SHUTTER
6. 배경 장식

배경 또는 VFX가 상위 항목보다 밝거나 선명하면 실패다.

## 11.2 검수 해상도

반드시 다음에서 검수한다.

- 논리 해상도 1280×720
- CSS viewport 667×375
- iPhone Safari landscape safe area
- Android Chrome landscape
- 100% grayscale 캡처
- Reduced Motion ON
- Sound OFF

## 11.3 접근성 게이트

- 핵심 상태는 색 + 형태 또는 색 + 텍스트로 표현한다.
- UI 아이콘만으로 성공·실패를 전달하지 않는다.
- 플레이어·장애물·간식·셔터는 grayscale에서도 실루엣이 구분된다.
- focus indicator와 버튼 hit area는 이미지 투명 영역에 영향을 받지 않는다.
- Reduced Motion에서도 PERFECT, 장애물 피격, 셔터 DANGER, 성공·실패가 읽힌다.

# 12. 성능·로딩·메모리 예산

## 12.1 파일 예산

| 항목 | 목표 | 하드 상한 |
| --- | ---: | ---: |
| player atlas | 1.1MB | 1.4MB |
| world atlas | 1.4MB | 1.8MB |
| UI atlas | 0.25MB | 0.40MB |
| VFX atlas | 0.55MB | 0.80MB |
| 배경 3개 합계 | 1.8MB | 2.2MB |
| 전체 이미지 | 4.5MB | 5.5MB |
| 전체 초기 압축 전송 | 6MB | 8MB |
| decoded texture memory | 72MB | 96MB |

하드 상한 초과는 RELEASE BLOCKER다. 목표 초과·하드 상한 이하는 측정값과 사람 승인이 필요하다.

## 12.2 런타임 성능

- 첫 PLAY 표시: 목표 2.5초, 하드 3.0초
- 중급 모바일 평균 FPS: 목표 55, 하드 50
- 1% low: 목표 30, 하드 24
- 20분 또는 100라운드 메모리 지속 증가: 10% 미만
- asset 404: 0
- decode error: 0
- 정상 경로 fallback: 0
- 라운드 시작 후 이미지 네트워크 요청: 0

## 12.3 최적화 순서

1. 미사용 선택·마케팅 에셋 빌드 제외
2. 투명 여백과 atlas packing 효율 개선
3. 배경 WebP quality 조정
4. 중복 frame 또는 잘못된 큰 캔버스 확인
5. VFX alpha 면적과 texture 크기 검토
6. update loop나 draw order 개선
7. 마지막 수단으로만 사람 승인 후 시각 품질 축소

게임 규칙, 물리 주기, 장애물 수, 보상 수를 줄여 성능을 맞추지 않는다.

# 13. 자동 검사와 회귀 테스트

## 13.1 필수 명령

프로젝트에 다음 명령을 제공하거나 기존 Python 스크립트를 npm wrapper로 연결한다.

```bash
npm run assets:intake -- --source artifacts/asset-source/grok-v1/selected
npm run assets:normalize
npm run assets:build
npm run assets:contact-sheets
npm run test:asset-contract
npm run audit:assets
npm run test:visual
npm run test:e2e
npm run test:soak
npm run build
```

새 대형 runtime dependency를 추가하지 않는다. 에셋 빌드 도구는 개발 의존성 또는 Python/Pillow로 제한한다.

## 13.2 asset-contract 자동 검사

- manifest 항목 총 105개
- 필수 항목 98개 존재
- optional 항목은 누락 허용, 존재 시 규격 검사
- 모든 processed 파일의 크기와 채널 정확
- file name, `asset_id`, job ID, frame key 중복 0
- player 필수 frame 44개
- world 필수 frame 33개
- UI 12개, VFX 6개, background 3개
- atlas JSON의 모든 frame key가 manifest와 일치
- atlas frame rotation/trim 0
- production 경로에서 raw/selected/prompts 파일 0
- license/provenance 미기록 필수 에셋 0
- source lock과 build manifest hash 일치

## 13.3 게임플레이 불변 회귀

v1.1.0과 v1.2.0에서 같은 seed와 같은 입력 스크립트를 실행해 다음 값이 동일해야 한다.

- KickResult 등급
- 생성된 Snack ID와 위치
- 충돌 발생 순서
- 수집 수, 가치, 무게
- 플레이어 속도 계산 결과
- 셔터 거리와 종료 원인
- 성공/실패
- 최종 코인
- 저장 데이터 변화

시각 이미지 hash는 달라져도 되지만 게임 결과가 하나라도 달라지면 RELEASE BLOCKER다.

## 13.4 시각 snapshot

최소 다음 상태를 고정한다.

1. MENU 기본
2. READY + idle
3. CHARGING 중간
4. PERFECT kick impact
5. RUN SAFE + 낮은 LOAD
6. RUN + 높은 LOAD
7. obstacle active/triggered
8. SHUTTER WARNING
9. SHUTTER DANGER
10. RESULT SUCCESS
11. RESULT FAIL
12. Reduced Motion DANGER
13. 667×375 HUD
14. background seam 경계

새 baseline은 Codex가 자동 승인할 수 없다. 사람은 이전 이미지와 diff를 확인하고 승인자·날짜·사유를 기록한다.

## 13.5 수동 디바이스 QA

| 환경 | 필수 확인 |
| --- | --- |
| Desktop Chrome | 로드, 키보드/마우스, resize, screenshot |
| Desktop Edge | WebP/atlas, 오디오와 UI |
| Desktop Safari | alpha edge, WebGL texture, audio unlock |
| Desktop Firefox | canvas scale, cache, reload |
| iPhone Safari landscape | safe area, 주소창 resize, FPS |
| Android Chrome landscape | touch, decode, FPS, orientation |
| 시크릿/저장 차단 | asset load와 memory save fallback |

# 14. 이슈 심각도와 변경 통제

## 14.1 심각도

| 등급 | 예시 | 처리 |
| --- | --- | --- |
| P0 | 게임 실행 불가, atlas 파싱 실패, 전 화면 투명 | 즉시 중단, 반드시 수정 |
| P1 | 필수 에셋 누락, 워터마크, 라이선스 불명, gameplay 결과 변화, 모바일 조작 불가 | 출시 차단, 반드시 수정 |
| P2 | 반복 seam, baseline 흔들림, 센서 오차, 목표 예산 초과, 중요한 가독성 저하 | 승인된 해결 전 출시 금지 |
| P3 | 작은 장식 어색함, 1px 이하 비핵심 정렬, 선택 마케팅 이미지 문제 | 기록 후 보류 가능 |

## 14.2 변경 요청이 필요한 항목

다음은 `CHANGE_REQUEST.md`와 HUMAN APPROVAL 없이는 변경할 수 없다.

- manifest의 필수 수량 또는 key
- player frame 크기와 애니메이션 프레임 수
- atlas 최대 크기 또는 신규 atlas 추가
- physics body, sensor 크기, origin의 게임플레이 의미
- 기존 animation FPS가 체감 타이밍을 바꿀 정도의 변경
- 파일 하드 상한 초과 승인
- 선택 가방 overlay의 v1.2.0 통합
- 로더의 lazy loading 또는 새로운 캐시 전략

# 15. 개발 티켓 KTM-034~048

## KTM-034 — Grok 에셋 접수 동결 및 출처 감사

**Dependencies:** KTM-033, 생성본 접근 가능

### 작업

- `phase3/grok-asset-integration` 브랜치 생성
- `v1.1.0` 태그와 배포 산출물 보존 확인
- Grok 원본·selected·프롬프트·메타데이터를 `artifacts/asset-source/grok-v1/`에 복사
- 원본 SHA-256 생성
- 98개 필수 에셋 존재 여부 확인
- 워터마크, 브랜드, 읽을 수 있는 글자, 잘림, 중복, 누락, 권리 문제 감사
- `ASSET_INTAKE_REPORT.md`, `ASSET_BLOCKERS.md`, `checksums-source.sha256` 생성

### 완료 기준

- [ ] source 원본이 읽기 전용으로 동결됨
- [ ] 필수 98개가 모두 매핑되거나 차단 목록에 정확히 기록됨
- [ ] 실제 사람 승인자와 날짜가 기록됨
- [ ] 라이선스·출처 불명 필수 항목 0
- [ ] 게임 코드 변경 0

### 금지

- 후처리, atlas, 코드 통합 시작 금지
- 누락 파일을 placeholder로 대체 금지

## KTM-035 — Manifest reconciliation 및 asset lock

**Dependencies:** KTM-034 PASS

### 작업

- 생성 파일과 `asset_manifest.json` 1:1 대응
- file name, job ID, asset ID, frame key 검증
- optional 7개를 명확히 분리
- `asset-lock.json`과 승인 상태 생성
- `ASSET_LICENSES.md` 실제 값으로 채움
- manifest 불일치에 대한 인간 승인 또는 재생성 차단 처리

### 완료 기준

- [ ] 필수 manifest 미매핑 0
- [ ] duplicate asset ID, job ID, frame key 0
- [ ] optional이 required로 잘못 분류된 항목 0
- [ ] asset lock SHA 기록

## KTM-036 — 결정론적 이미지 정규화 파이프라인

**Dependencies:** KTM-035

### 작업

- 기존 `postprocess_assets.py`를 실제 입력에 맞게 검토·보완
- chroma 제거, alpha edge, canvas 배치, sRGB, metadata 제거 구현
- `assets:normalize` 명령 제공
- 동일 입력 재실행 hash 검증
- source 파일을 직접 수정하지 않음

### 완료 기준

- [ ] 모든 필수 processed 파일이 정확한 크기와 채널을 가짐
- [ ] 녹색 halo 하드 기준 통과
- [ ] 완전 투명 픽셀 RGB 정리
- [ ] 두 번 실행한 processed hash 동일
- [ ] 불합격 이미지는 자동 수정 대신 차단 목록으로 이동

## KTM-037 — 플레이어 44프레임 검수 및 player atlas

**Dependencies:** KTM-036

### 작업

- 상태별 contact sheet 생성
- 발 baseline, 중심, 디자인 일관성 측정
- run loop, kick contact, jump 3상태 육안 검수
- player atlas와 JSON 생성
- animation frame 계약 자동 테스트 추가

### 완료 기준

- [ ] 필수 44프레임 모두 승인
- [ ] baseline ±2px, 중심 편차 기준 통과
- [ ] extra limb, blur, design drift 0
- [ ] atlas key 44개 정확
- [ ] atlas 2048×2048 이하, padding/extrude 정상
- [ ] 사람의 contact sheet 승인 기록

### 금지

- frame별 runtime offset 보정
- physics body 변경
- 선택 bag overlay 통합

## KTM-038 — 월드 atlas와 배경 빌드

**Dependencies:** KTM-036

### 작업

- 자판기 5, 간식 12, 장애물 10, 셔터 4, 출구 2 처리
- world atlas 생성
- 배경 3개 WebP 변환과 seam 검사
- obstacle sensor overlay 검수용 캡처 도구 준비

### 완료 기준

- [ ] world frame 33개 정확
- [ ] 자판기·셔터·출구 상태별 치수 편차 기준 통과
- [ ] 간식 12종 48×48 구분 가능
- [ ] background seam 0
- [ ] 배경 오인 요소 0
- [ ] 사람 승인 기록

## KTM-039 — UI/VFX atlas 및 마케팅 분리

**Dependencies:** KTM-036

### 작업

- UI 12개와 VFX 6개 atlas 생성
- 24px UI 판독성, grayscale 상태 차이 확인
- marketing 4종을 runtime 경로 밖으로 분리
- optional 파일이 production bundle에 들어가지 않는 테스트 추가

### 완료 기준

- [ ] UI key 12, VFX key 6 정확
- [ ] SAFE/WARNING/DANGER grayscale 구분
- [ ] VFX transparent edge 문제 0
- [ ] marketing asset runtime import 0

## KTM-040 — ThemeManifest와 로더 통합

**Dependencies:** KTM-037, KTM-038, KTM-039

### 작업

- 기존 `theme.ts`에 atlas와 배경 경로 매핑
- asset version/cache busting 적용
- Boot preload와 progress/failure 처리
- development strict failure, production fallback counter 유지
- raw/selected 파일이 dist에 들어가지 않는 감사 추가

### 완료 기준

- [ ] 필수 파일 404 0
- [ ] frame key lookup 실패 0
- [ ] 정상 부팅 fallback counter 0
- [ ] 라운드 중 이미지 네트워크 요청 0
- [ ] 외부 이미지 요청 0

## KTM-041 — 플레이어 애니메이션 런타임 통합

**Dependencies:** KTM-040

### 작업

- 8개 animation 등록
- 게임 상태와 animation mapping 적용
- grounded/rising/apex/falling 표시 적용
- stumble 후 기존 상태 복귀
- win/caught 정산 연출 연결
- 기존 physics와 결과 불변 테스트

### 완료 기준

- [ ] 프레임 수, FPS, loop 계약 일치
- [ ] animationcomplete가 게임 결과를 결정하지 않음
- [ ] 상태 전환에서 1-frame 잘못된 sprite 0
- [ ] v1.1.0 대비 gameplay 결과 diff 0
- [ ] origin/scale 상태별 편차 0

## KTM-042 — 월드 오브젝트와 센서 정렬 통합

**Dependencies:** KTM-040

### 작업

- 자판기 5상태 이벤트 연결
- 12개 간식 ID 매핑
- 장애물 active/triggered 전환
- 셔터 거리 단계와 4상태 연결
- 출구 idle/success 연결
- debug-only visual/sensor overlay로 오차 측정

### 완료 기준

- [ ] 장애물 시각/센서 좌우 오차 각 8px 이하
- [ ] 지면 접점 오차 ±2px 이하
- [ ] triggered가 100ms 이내 읽힘
- [ ] 셔터 시각 상태가 실제 거리 단계와 일치
- [ ] 물리·밸런스 변경 0

## KTM-043 — 배경, UI, VFX 통합

**Dependencies:** KTM-040, KTM-042

### 작업

- 3레이어 패럴랙스와 반복 적용
- HUD 아이콘 교체
- VFX를 기존 이벤트에 연결
- Reduced Motion 분기 적용
- 1280×720 및 667×375 화면 정렬

### 완료 기준

- [ ] seam 캡처 0
- [ ] foreground occlusion 0
- [ ] UI hit area 변화 0
- [ ] particle 상한 40 유지
- [ ] Reduced Motion 정보 손실 0

## KTM-044 — 시각 가독성·접근성 최종 패스

**Dependencies:** KTM-041, KTM-042, KTM-043

### 작업

- grayscale, small viewport, safe area 검수
- player/reward/obstacle/shutter 대비 조정
- 배경 채도·밝기만 허용 범위 내 조정
- 모든 핵심 상태의 비색상 단서 확인
- 사람 시각 승인 보고서 작성

### 완료 기준

- [ ] 핵심 실루엣 오인 0
- [ ] HUD 필수 5요소 판독 가능
- [ ] SAFE/WARNING/DANGER 비색상 구분
- [ ] iPhone/Android landscape safe area 통과
- [ ] 승인되지 않은 생성 이미지 수정 0

## KTM-045 — 이미지·번들·로딩·메모리 최적화

**Dependencies:** KTM-044

### 작업

- 각 atlas·배경과 전체 전송 크기 측정
- decoded texture memory 측정
- first PLAY, FPS, 1% low, 메모리 측정
- 정해진 순서로 최적화
- `ASSET_PERFORMANCE_REPORT.md` 생성

### 완료 기준

- [ ] 전체 이미지 5.5MB 이하
- [ ] 전체 초기 전송 8MB 이하
- [ ] decoded texture 96MB 이하
- [ ] first PLAY 3.0초 이하
- [ ] 중급 모바일 평균 FPS 50 이상
- [ ] 20분/100라운드 지속 메모리 증가 10% 미만

## KTM-046 — 시각 회귀·Golden Seed·디바이스 QA

**Dependencies:** KTM-045

### 작업

- 14개 이상 visual snapshot 생성
- v1.1.0과 gameplay invariant 비교
- 전체 unit/integration/E2E/visual/soak 실행
- 브라우저·모바일 행렬 수동 검수
- 이슈를 P0~P3로 분류

### 완료 기준

- [ ] P0/P1 0
- [ ] 승인되지 않은 P2 0
- [ ] gameplay 결과 diff 0
- [ ] asset 404/decode/fallback 0
- [ ] 사람 승인된 visual baseline
- [ ] RC를 clean clone에서 재생성 가능

## KTM-047 — 제출 미디어와 v1.2.0 RC

**Dependencies:** KTM-046

### 작업

- `v1.2.0-rc.1` 태그 생성
- 실제 게임 화면 기준 스크린샷 촬영
- optional marketing 이미지를 실제 게임과 모순되지 않는 범위에서만 사용
- 썸네일, 배너, 앱 아이콘 분리 저장
- capture/debug 빌드가 production에 포함되지 않는지 확인

### 완료 기준

- [ ] 마케팅 이미지가 런타임 bundle에 없음
- [ ] 스크린샷은 실제 RC 빌드에서 촬영
- [ ] 과장된 기능·캐릭터·화면 표현 0
- [ ] production에 seed selector/capture hook/debug HUD 0

## KTM-048 — v1.2.0 재배포·롤백·인계

**Dependencies:** KTM-047

### 작업

- 승인된 blocker만 수정
- production build 생성
- 공개 URL 배포와 incognito/mobile-data smoke
- `ASSET_RELEASE_SIGNOFF.md`, README, changelog, licenses, rollback 문서 완료
- `v1.2.0` 태그 생성
- `v1.1.0` 배포 산출물과 rollback 경로 검증

### 완료 기준

- [ ] 공개 URL 로그인·설치·권한 요구 없이 실행
- [ ] PLAY hard budget 통과
- [ ] 성공 1회, 실패 1회, 재시작, 저장 테스트 통과
- [ ] 404, console error, external runtime request 0
- [ ] P0/P1 0, 승인되지 않은 P2 0
- [ ] 롤백 기술 검증 완료
- [ ] 태그와 실제 배포 SHA 일치

# 16. 필수 산출물

```text
docs/reports/ASSET_INTAKE_REPORT.md
docs/reports/ASSET_QA_REPORT.md
docs/reports/PLAYER_ATLAS_APPROVAL.md
docs/reports/WORLD_UI_VFX_APPROVAL.md
docs/reports/ASSET_INTEGRATION_REPORT.md
docs/reports/ASSET_PERFORMANCE_REPORT.md
docs/reports/ASSET_DEVICE_QA_REPORT.md
docs/reports/ASSET_RELEASE_SIGNOFF.md
docs/ASSET_LICENSES.md
docs/ASSET_BLOCKERS.md
artifacts/asset-build/asset-lock.json
artifacts/asset-build/asset-build-manifest.json
artifacts/asset-build/reports/contact-sheets/
artifacts/asset-build/reports/size-report.json
artifacts/asset-build/reports/texture-memory.json
```

보고서는 실제 수치와 파일 경로를 포함한다. “문제 없음”, “대체로 통과”, “육안상 괜찮음”만으로 완료 처리하지 않는다.

# 17. Definition of Done

다음이 모두 참일 때만 Grok 에셋 통합 개발이 완료다.

- [ ] `v1.1.0` 태그와 이전 배포 산출물이 보존되어 있다.
- [ ] source 원본과 production 파일이 분리되어 있다.
- [ ] 필수 98개 에셋의 출처·승인·license 기록이 있다.
- [ ] player 44, world 33, UI 12, VFX 6, background 3이 manifest와 일치한다.
- [ ] 선택 7개는 필수 빌드와 분리되어 있다.
- [ ] player baseline·디자인·루프 검수가 통과했다.
- [ ] 장애물 센서와 시각 범위 오차가 기준 이하이다.
- [ ] background seam과 foreground occlusion이 없다.
- [ ] 정상 경로 placeholder, watermark, brand, text, 404, fallback이 0이다.
- [ ] v1.1.0과 동일 seed/input에서 gameplay 결과가 동일하다.
- [ ] 이미지, 전송, decoded texture, FPS, 메모리 하드 예산을 통과한다.
- [ ] visual baseline은 사람이 승인했다.
- [ ] 필수 브라우저·모바일 행렬을 통과했다.
- [ ] clean clone에서 동일 production build를 생성할 수 있다.
- [ ] `v1.2.0` 공개 URL과 Git 태그·SHA가 일치한다.
- [ ] `v1.1.0`으로 롤백할 수 있다.

# 부록 A. Codex 최초 요청문

```text
프로젝트 루트의 AGENTS.md, KICK_THE_MACHINE_DEVELOPMENT_SPEC.md v1.0,
KICK_THE_MACHINE_POST_MVP_DEVELOPMENT_SPEC.md v1.1,
KICK_THE_MACHINE_POST_GROK_ASSET_INTEGRATION_SPEC_v1.2_KR.md,
KICK_THE_MACHINE_POST_GROK_TASKS_v1.2.md를 읽어라.

기존 v1.1.0 태그를 이동하거나 덮어쓰지 마라.
phase3/grok-asset-integration 브랜치에서 KTM-034만 수행하라.

Grok 생성본을 승인된 것으로 가정하지 말고 실제 파일을 읽어
필수 98개, optional 7개, job ID, manifest, 워터마크, 브랜드,
잘림, 중복, 라이선스·출처를 감사하라.

이번 티켓에서는 게임 코드, 상태 머신, 밸런스, 물리 센서,
저장 스키마, dependency, 후처리 스크립트를 변경하지 마라.
누락 또는 불합격 파일을 placeholder로 채우지 마라.

완료 후 다음을 보고하라.
1. 현재 브랜치와 SHA
2. 변경 파일
3. 필수/선택 에셋 집계
4. 실행 명령과 실제 결과
5. 차단 문제와 job ID
6. HUMAN APPROVAL 필요 항목
7. KTM-035 착수 가능 여부

다음 티켓은 시작하지 마라.
```

# 부록 B. 출시 직전 명령

```bash
npm ci
npm run typecheck
npm run format:check
npm run test
npm run assets:intake -- --source artifacts/asset-source/grok-v1/selected
npm run assets:normalize
npm run assets:build
npm run test:asset-contract
npm run audit:assets
npm run test:e2e
npm run test:visual
npm run test:soak
npm run build
```

모든 명령의 실제 exit code, 테스트 수, 파일 크기, 소요 시간, 환경 버전을 `ASSET_RELEASE_SIGNOFF.md`에 기록한다.
