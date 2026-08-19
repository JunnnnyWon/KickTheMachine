---
title: "KICK THE MACHINE!"
subtitle: "KTM-001~018 완료 이후 개발 명세서"
author: "Post-MVP / Release Candidate Development Specification"
date: "2026-08-18"
lang: ko-KR
---

> **문서 상태:** READY FOR PHASE 2  
> **문서 버전:** 1.1.0  
> **대상 제품 버전:** 1.1.0 Release Candidate  
> **대상:** Codex, 개발자, 아트·사운드 담당, QA, 제출 담당  
> **선행 조건:** KTM-001~018이 완료되고 `npm run check`, `npm run test:e2e`, 프로덕션 빌드 및 공개 URL 스모크 테스트가 통과한 상태  
> **상속 문서:** `KICK_THE_MACHINE_DEVELOPMENT_SPEC.md` v1.0.0 및 `CODEX_TASKS.md` KTM-001~018  
> **핵심 원칙:** 이 단계는 새 게임을 만드는 단계가 아니라, 코드 완료 빌드를 출시 후보로 끌어올리는 단계다.

# 문서 구성

| 장 | 내용 | 장 | 내용 |
| --- | --- | --- | --- |
| 0 | 문서 효력·Codex 실행 원칙 | 11 | 첫 3회 플레이 온보딩 |
| 1 | 완료 기준선과 선행 감사 | 12 | 밸런스·경제·시뮬레이션 |
| 2 | Phase 2 목표와 출시 게이트 | 13 | 반복 플레이·로컬 기록 |
| 3 | 범위·비범위·변경 통제 | 14 | 사람 플레이테스트 |
| 4 | 테마 확정 계약 | 15 | 모바일·접근성 최종화 |
| 5 | 최종 에셋 파이프라인 | 16 | 성능·로딩·메모리 |
| 6 | 프로덕션 아트 통합 | 17 | 회귀·시각·소크 QA |
| 7 | UI·카피·정보 구조 | 18 | 릴리스 후보·배포·롤백 |
| 8 | 애니메이션·VFX·게임 필 | 19 | Definition of Done |
| 9 | 오디오 제작·믹스 | 20 | KTM-019~033 티켓 요약 |
| 10 | 입력감·조작 반응 최종화 | 부록 | 스크립트·파일·카피·Codex 요청문 |

# 0. 문서 효력과 Codex 실행 원칙

## 0.1 기존 명세와의 관계

이 문서는 v1.0.0 명세를 폐기하지 않는다. 별도로 명시하지 않은 모든 게임 규칙, 고정 상수, 상태 머신, 저장 규칙, 성능 예산, 테스트 기준은 v1.0.0을 그대로 따른다.

충돌 시 우선순위는 다음과 같다.

1. 본 문서에서 `SUPERSEDES`로 표시한 항목
2. 본 문서의 Release Blocker와 Definition of Done
3. v1.0.0의 고정 상수와 테스트 계약
4. 구현 코드의 현재 동작
5. 예시 문구와 참고 설명

현재 코드가 문서와 다르면 코드를 기준으로 문서를 재해석하지 않는다. 차이를 `PHASE2_BASELINE_REPORT.md`에 기록하고 사람 승인을 받기 전까지 해당 영역을 수정하지 않는다.

## 0.2 규범 키워드

- **MUST / 반드시:** 미충족 시 다음 티켓 또는 릴리스로 진행할 수 없다.
- **SHOULD / 권장:** 특별한 기술적 이유가 없으면 구현한다. 보류 시 `DECISIONS.md`에 근거를 남긴다.
- **MAY / 선택:** 모든 MUST가 통과하고 일정 여유가 있을 때만 수행한다.
- **RELEASE BLOCKER:** 발견 즉시 릴리스 후보를 중단하는 결함이다.
- **HUMAN APPROVAL:** Codex가 임의 결정할 수 없고, 사람이 문서 또는 커밋으로 승인해야 하는 항목이다.
- **SUPERSEDES:** v1.0.0의 특정 요구사항을 명시적으로 대체한다.

## 0.3 Codex 작업 규칙

Codex는 `KICK_THE_MACHINE_POST_MVP_TASKS.md`의 KTM-019부터 순서대로 한 번에 한 티켓만 수행한다.

각 티켓 시작 전 반드시 다음을 수행한다.

1. 관련 기존 코드와 테스트를 읽는다.
2. 선행 티켓의 산출물과 승인 상태를 확인한다.
3. 티켓 범위와 무관한 파일을 수정하지 않는다.
4. 구현 전에 예상 변경 파일을 간단히 보고한다.
5. 완료 후 요구된 명령을 실행하고 실제 결과를 보고한다.

각 티켓 종료 응답은 다음 형식을 따른다.

1. 티켓 ID와 완료 여부
2. 변경 파일 목록
3. 구현 내용과 명세 대응표
4. 실행한 명령과 결과
5. 수치 측정 결과
6. 남은 위험·보류·사람 승인 필요 항목
7. 다음 티켓 착수 가능 여부

테스트 실패, 에셋 누락, 임시 파일, 가짜 수치, 미측정 성능을 남긴 채 완료라고 보고하면 안 된다.

## 0.4 Phase 2 절대 금지

- Phaser, TypeScript, Vite 또는 테스트 프레임워크의 메이저 버전 업그레이드
- React, Vue, Svelte, UI 프레임워크, 상태 관리 라이브러리 추가
- 백엔드, 로그인, 계정, 외부 분석 SDK, 광고, 결제, 멀티플레이 추가
- 두 번째 맵, 두 번째 게임 모드, 펫, 환생, 인벤토리, 도감, 일일 보상 추가
- HOLD → RELEASE → TAP 외의 필수 조작 추가
- 게임 플레이 중 외부 API 또는 CDN 요청 추가
- 사용자 승인 없이 테마, 제목, 핵심 보상물, 추격 위협 변경
- 정상 프로덕션 경로에서 placeholder 또는 procedural 임시 그래픽을 의도적으로 표시
- 밸런스 문제를 해결한다는 이유로 테스트 assertion을 약화하거나 제거
- 플레이테스트 결과 없이 대규모 수치 변경
- 프로덕션 빌드에 test hook, seed selector, invincibility, debug HUD, capture cheat 노출

# 1. 완료 기준선과 선행 감사

## 1.1 Phase 2 시작 가정

다음 항목은 KTM-019 시작 시 모두 참이어야 한다.

- MENU → ROUND_INTRO → READY → CHARGING → KICK_RESOLVE → RUN_ACTIVE → ROUND_SETTLE → RESULT 루프가 동작한다.
- 키보드, 마우스, 터치 입력이 동일한 의미 이벤트로 처리된다.
- Seed 기반 패턴, 간식, 장애물 배치가 재현된다.
- 무게, 속도, 셔터, 장애물, 정산, 업그레이드, Shift 1~5가 구현되어 있다.
- 저장 손상, 저장 차단, 이미지·오디오 실패 fallback이 존재한다.
- 단위·통합·E2E 테스트가 통과한다.
- 공개 URL 또는 로컬 프로덕션 preview에서 게임이 실행된다.

한 항목이라도 거짓이면 Phase 2 기능 작업을 시작하지 않는다. 해당 문제는 `KTM-019`의 baseline discrepancy로 처리한다.

## 1.2 기준선 태그와 브랜치

- 코드 완료 커밋에 `ktm-v1.0.0-code-complete` 태그를 생성한다.
- Phase 2 작업 브랜치는 `phase2/release-candidate`로 고정한다.
- 태그 생성 이후 원본 태그는 이동하거나 덮어쓰지 않는다.
- Phase 2에서 발생한 회귀가 해결되지 않으면 해당 태그로 즉시 롤백할 수 있어야 한다.

## 1.3 기준선 감사 산출물

`KTM-019`는 다음 파일을 생성한다.

```text
docs/reports/PHASE2_BASELINE_REPORT.md
artifacts/baseline/bundle-sizes.json
artifacts/baseline/test-summary.txt
artifacts/baseline/runtime-counters.json
artifacts/baseline/network-summary.json
```

보고서에는 다음을 실제 측정값으로 기록한다.

| 항목 | 기록값 |
| --- | --- |
| Git SHA / 태그 | 정확한 SHA와 태그 |
| Node / npm 버전 | `node -v`, `npm -v` |
| npm dependency tree | 직접 의존성 및 버전 |
| 단위 테스트 | 통과/실패/개수/소요 시간 |
| E2E | 브라우저별 통과/실패/개수 |
| 초기 전송량 | gzip 또는 brotli 기준 |
| JS 번들 | gzip 크기 |
| 이미지·오디오 총량 | 파일별·전체 크기 |
| 첫 PLAY 표시 | 최소 3회 측정의 중앙값 |
| 10분 런타임 | 평균 FPS, 1% low, pool/listener 증감 |
| 런타임 네트워크 | 초기 정적 파일 외 요청 유무 |
| placeholder 목록 | 정상 플레이 경로에서 보이는 임시 에셋 |
| 콘솔 | error/warning 종류와 재현 절차 |

가짜 수치, 추정치, “문제 없음” 같은 서술만으로 대체하면 안 된다.

# 2. Phase 2 목표와 출시 게이트

## 2.1 제품 목표

Phase 2의 목표는 다음 네 가지다.

1. **시각 완성:** 정상 플레이에서 임시 그래픽이 보이지 않고, 제목·테마·캐릭터·보상·위협이 한 화면에서 읽힌다.
2. **첫 30초 완성:** 신규 사용자가 설명 없이 시작하고, 한 라운드 안에 차지·발차기·수집·무게·추격을 경험한다.
3. **반복 완성:** 실패 또는 성공 뒤 2초 이내 다음 행동이 가능하고, 적어도 5회 반복할 이유가 보인다.
4. **출시 완성:** 모바일·데스크톱·스토리지 차단·시크릿 환경에서 안정적으로 실행되고, 재현 가능한 릴리스 산출물이 존재한다.

## 2.2 단계별 게이트

| 게이트 | 통과 조건 | 통과 전 금지 |
| --- | --- | --- |
| G0 Baseline Lock | KTM-019 완료, 기존 기능 회귀 0 | 테마·아트·밸런스 수정 |
| G1 Theme Lock | HUMAN APPROVAL된 `THEME_LOCK.md` | 최종 에셋 제작·대량 통합 |
| G2 Asset Complete | 필수 에셋 100%, 라이선스 100%, placeholder 0 | 밸런스 플레이테스트 |
| G3 Feel Complete | UI·VFX·오디오·입력감 기준 통과 | 경제 수치 동결 |
| G4 Balance Candidate | 시뮬레이션 목표 범위 통과 | 외부 플레이테스트 |
| G5 Playtest Accepted | 사람 플레이테스트 하드 기준 통과 | RC 태그 생성 |
| G6 Release Candidate | 전체 자동·수동 QA 및 성능 통과 | 최종 제출 배포 |
| G7 Release | 공개 URL·문서·롤백 검증 완료 | 추가 기능 병합 |

## 2.3 Phase 2 성공 지표

- 신규 테스터의 80% 이상이 10초 안에 첫 차지를 시작한다.
- 신규 테스터의 70% 이상이 세 번째 라운드 전에 “많이 주울수록 느려진다”는 규칙을 설명할 수 있다.
- 신규 테스터의 60% 이상이 세 번째 라운드 안에 보상물을 일부러 포기하는 선택을 한 번 이상 한다.
- 첫 입력부터 결과까지 일반 라운드 중앙값이 18~22초다.
- RESULT 진입 후 다음 라운드 입력까지 중앙값이 2초 이하다.
- Shift 1은 처음 5회 안에 적어도 한 번 성공할 수 있고, Shift 5는 긴장을 유지하되 불가능하지 않다.
- 프로덕션 정상 경로에서 placeholder 에셋 표시 0회, asset 404 0건, uncaught error 0건이다.
- 최종 압축 전송량은 목표 6MB 이하, 하드 상한 8MB 이하다.

# 3. 범위·비범위·변경 통제

## 3.1 Phase 2 필수 범위

- 테마 1개 최종 확정 및 사용자 노출 카피 분리
- 필수 프로덕션 이미지·애니메이션·오디오 통합
- MENU, HUD, RESULT, 튜토리얼의 최종 정보 구조
- 입력 반응, 차지, 킥, 수집, 충돌, 셔터 경고의 게임 필 개선
- 첫 3회 플레이 온보딩 프로파일
- Seed 기반 밸런스 시뮬레이션 및 경제 조정
- 로컬 기록 노출과 즉시 재시작 개선
- 최소 5명의 비개발자 플레이테스트
- 모바일 landscape, safe area, 접근성 최종화
- 성능, 시각 회귀, 소크, 공개 URL QA
- 릴리스 후보 태그, 배포 산출물, 롤백 절차

## 3.2 명시적 비범위

다음은 Phase 2 백로그가 아니라 **금지 범위**다.

- 신규 맵, 신규 조작, 전투, 보스, NPC 대화
- 새로운 통화, 별도 상점, 배틀패스, 광고 보상
- 클라우드 저장, 온라인 리더보드, 계정 시스템
- 여러 테마를 선택하거나 교체하는 스킨 시스템
- 실시간 LLM 또는 이미지 생성 API
- PWA 설치, 푸시 알림, 서비스 워커 캐시
- 다국어 시스템. 최종 빌드는 영어 UI 한 종류로 유지한다.
- BGM. v1.0.0의 “배경 음악 없음” 결정을 유지한다.

## 3.3 변경 허용 범위

코어 시스템 구조는 유지하고, 밸런스는 설정 데이터에서만 조정한다.

사람 승인 없이 허용되는 1회 조정 한도는 다음과 같다.

| 항목 | 허용 폭 |
| --- | ---: |
| 셔터 속도·가속도 | 기존 값 대비 ±10% |
| 플레이어 기본 속도 | ±8% |
| 간식 가치·무게 | 각 ±15% |
| 업그레이드 비용 | 각 ±20% |
| 이펙트 지속시간 | ±25%, 물리 판정 불변 |
| 오디오 볼륨 | ±6 dB 상당 |
| UI 위치·크기 | 논리 해상도 기준 ±32px |

한도를 넘기거나 상태 머신, 정산 공식, 스폰 알고리즘, 저장 스키마를 바꾸려면 `CHANGE_REQUEST.md`와 HUMAN APPROVAL이 필요하다.

## 3.4 변경 요청 양식

```md
# CR-XXX — 변경 제목
- 요청 이유:
- 영향 받는 명세 조항:
- 현재 동작:
- 제안 동작:
- 대안 검토:
- 테스트 영향:
- 저장/호환성 영향:
- 성능 영향:
- 롤백 방법:
- 승인자 / 날짜:
```

# 4. 테마 확정 계약

## 4.1 테마 확정 원칙

테마는 **명사와 연출**만 바꾼다. 플레이어의 동사는 유지한다.

```text
HOLD → RELEASE → 보상 방출과 위협 시작 → TAP으로 회피 →
보상을 더 주울수록 무거워짐 → 안전지대 탈출 → 정산·강화
```

최종 테마는 정확히 1개만 존재해야 한다. 테마 선택 UI, 다중 테마 데이터, 테마별 밸런스 분기는 만들지 않는다.

## 4.2 THEME_LOCK.md 필수 항목

```yaml
productTitle: "KICK THE MACHINE!"
tagline: "HOLD. KICK. GRAB. RUN."
playerRole: "야간 편의점 침입자"
setting: "과장된 2D 편의점 통로"
sourceDevice: "자판기"
rewardSingular: "snack"
rewardPlural: "snacks"
pursuer: "보안 셔터"
safeZone: "비상구"
toneKeywords: ["fast", "comic", "greedy"]
forbiddenTone: ["gore", "realistic crime", "horror", "Roblox imitation"]
palette: ["#17365D", "#4F81BD", "#F2C811", "#EF4444", "#F8FAFC", "#1F2937"]
```

팀이 다른 주제를 선택했다면 같은 필드를 새 주제로 채우되, `sourceDevice`, `rewardPlural`, `pursuer`, `safeZone`의 역할은 유지한다.

## 4.3 코드 분리 규칙

- 사용자에게 보이는 문자열은 `src/config/copy.ts`에 둔다.
- 에셋 키와 테마 메타데이터는 `src/config/theme.ts`에 둔다.
- `KickSystem`, `SnackSystem`, `ShutterSystem` 같은 내부 도메인 클래스는 단순 테마 변경을 이유로 대량 rename하지 않는다.
- 테마 교체를 위해 조건문을 여러 곳에 분산하지 않는다.
- `ThemeManifest`가 없는 에셋 키는 빌드 전 감사에서 실패한다.

```ts
export interface ThemeManifest {
  productTitle: string;
  tagline: string;
  copy: Readonly<Record<UiCopyKey, string>>;
  assets: Readonly<Record<ThemeAssetKey, string>>;
  palette: readonly [string, string, string, string, string, string];
}
```

## 4.4 테마 승인 게이트

G1 통과에는 다음이 모두 필요하다.

- [ ] 제목과 한 줄 피치가 서로 모순되지 않는다.
- [ ] 장치·보상·무게·추격·안전지대가 한 문장으로 설명된다.
- [ ] 로블록스 특정 캐릭터, UI, 로고, 밈 자산을 복제하지 않는다.
- [ ] 아트 담당자가 필수 에셋 수량을 제작 가능하다고 승인한다.
- [ ] 개발자가 기존 도메인 로직을 바꾸지 않고 적용 가능하다고 승인한다.
- [ ] `THEME_LOCK.md`에 승인자와 날짜가 기록된다.

승인 전 Codex는 최종 아트 통합 티켓을 시작하지 않는다. 승인 지연 시 기본 자판기 테마를 사용한다.

# 5. 최종 에셋 파이프라인

## 5.1 필수 에셋 목록

| 그룹 | 필수 수량 | 상태/변형 |
| --- | ---: | --- |
| 플레이어 스프라이트시트 | 1 | idle, charge, kick, run, jump, stumble, win, caught |
| 원천 장치 | 1 | idle, charging, impact, damaged, empty |
| 보상물 | 12 | 기존 Snack ID와 1:1 매핑 |
| 장애물 | 5 | active, triggered 상태 |
| 추격 위협 | 1 | far, warning, danger, catch |
| 안전지대 | 1 | closed/idle, open/success |
| 배경 | 3레이어 | 원경·중경·전경 반복 가능 |
| UI 아이콘 | 최대 12 | sound, mute, motion, pause, value, load, danger 등 |
| VFX atlas | 1 | dust, spark, ring, star, crown, warning |
| 오디오 | 기존 큐 11종 | 파일명·라이선스 1:1 기록 |

새 보상물이나 장애물 수를 늘리지 않는다. 최종 아트는 기존 12개·5개 ID를 교체한다.

## 5.2 파일 규격

| 종류 | 규격 |
| --- | --- |
| 투명 스프라이트 | PNG 또는 lossless WebP |
| 배경·불투명 이미지 | WebP quality 75~85 |
| atlas 최대 크기 | 2048×2048 |
| 단일 텍스처 최대 | 2048×2048, 예외는 HUMAN APPROVAL |
| 오디오 | MP3 또는 M4A + 필요 시 OGG 대체본 |
| 오디오 peak | -1 dBFS 이하 |
| UI SVG | 런타임 직접 로드보다 빌드 전 raster 권장 |
| 파일명 | 소문자 kebab-case, 공백·한글 금지 |

## 5.3 에셋 경로와 키

```text
public/assets/
  images/player/player-atlas.webp
  images/player/player-atlas.json
  images/world/world-atlas.webp
  images/world/world-atlas.json
  images/background/bg-far.webp
  images/background/bg-mid.webp
  images/background/bg-near.webp
  images/ui/ui-atlas.webp
  images/ui/ui-atlas.json
  audio/*.mp3
```

- Phaser key는 `group:name:state` 형식을 사용한다. 예: `player:run`, `machine:impact`, `snack:cola`.
- 파일명과 Phaser key의 매핑은 `theme.ts` 한 곳에서 관리한다.
- 에셋 로더는 존재하지 않는 key를 묵시적으로 대체하지 않는다. 개발 빌드에서는 명확히 실패하고, 프로덕션에서는 procedural fallback 후 오류 카운터를 증가시킨다.

## 5.4 에셋 감사

새 스크립트 `npm run audit:assets`는 다음을 검사한다.

- manifest에 선언했으나 파일이 없는 항목
- 파일은 있으나 manifest에서 사용하지 않는 항목
- 정상 경로에서 placeholder key를 참조하는 항목
- 2048×2048을 초과하는 텍스처
- 총 압축 예산 초과
- 라이선스 기록이 없는 파일
- 대소문자 불일치로 Linux 배포에서 깨질 가능성

한 항목이라도 있으면 exit code 1로 종료한다.

## 5.5 라이선스

`ASSET_LICENSES.md`에는 모든 외부·생성·구매·직접 제작 에셋을 기록한다.

| 필드 | 필수 |
| --- | --- |
| 파일 경로 | 예 |
| 제작자 또는 생성 방식 | 예 |
| 원본 출처 | 외부 사용 시 예 |
| 라이선스 | 예 |
| 상업 사용 가능 여부 | 예 |
| 수정 여부 | 예 |
| 확인 날짜 | 예 |

출처가 불명확하거나 상업 사용 범위가 확인되지 않은 에셋은 빌드에 포함하지 않는다.

# 6. 프로덕션 아트 통합

## 6.1 화면 읽기 우선순위

플레이 중 한 프레임에서 다음 순서로 읽혀야 한다.

1. 플레이어 위치와 이동 방향
2. 추격 위협과 남은 간격
3. 장애물 충돌 영역
4. 획득 가능한 보상물
5. 배경 장식

배경 장식이 장애물과 같은 실루엣·밝기·테두리를 사용하면 안 된다.

## 6.2 플레이어 애니메이션 계약

| 상태 | 최소 프레임 | FPS | 루프 |
| --- | ---: | ---: | --- |
| idle | 4 | 8 | 예 |
| charge | 6 | 10 | 예 |
| kick | 6 | 18 | 아니오 |
| run | 8 | 14 | 예 |
| jump | 3 | 10 | 아니오 |
| stumble | 5 | 16 | 아니오 |
| win | 6 | 12 | 아니오 |
| caught | 6 | 12 | 아니오 |

- 애니메이션 프레임 수는 늘릴 수 있지만 상태 지속시간을 바꾸면 안 된다.
- physics body는 프레임별로 변형하지 않는다.
- pivot과 발 위치는 모든 프레임에서 동일해야 한다.
- flip, scale, origin 보정은 animation마다 임시 하드코딩하지 않는다.

## 6.3 보상물 가독성

- 12개 보상물은 48×48 논리 크기에서 서로 구분되어야 한다.
- 희귀도는 색상과 도형 아이콘을 동시에 사용한다.
- 공중 배치와 지상 배치 모두 배경과 명도 대비가 유지되어야 한다.
- LEGENDARY는 크기를 최대 1.15배까지만 키운다. 충돌 센서는 원래 슬롯 크기를 유지한다.
- 수집 직전·직후 100ms 동안 다른 이펙트가 보상물 실루엣을 가리지 않는다.

## 6.4 장애물 가독성

- 장애물의 실제 센서와 시각적 위험 영역의 오차는 좌우 각 8px 이하다.
- 같은 센서 규칙을 가진 장애물은 동일한 바닥 접점과 경고 형태를 사용한다.
- 이미 발동한 장애물은 100ms 이내에 비활성 상태로 보이도록 변한다.
- 장식물에는 장애물과 같은 빨간 경고 테두리를 사용하지 않는다.

## 6.5 배경과 패럴랙스

- 배경 3레이어는 플레이 진행에 영향을 주지 않는다.
- 원경은 카메라 속도의 0.15, 중경 0.35, 전경 0.60 배율을 기준으로 한다.
- 전경이 플레이어·보상물·장애물을 가리면 안 된다.
- 반복 seam은 1280×720 캡처에서 보이지 않아야 한다.
- 모션 감소 설정에서는 전경 패럴랙스를 50% 줄인다.

# 7. UI·카피·정보 구조

## 7.1 최종 화면 수

프로덕션 사용자 흐름은 다음 5개 화면·오버레이로 제한한다.

1. MENU
2. GAME HUD
3. PAUSE
4. RESULT
5. ROTATE / FATAL ERROR DOM overlay

별도 Shop, Records, Credits Scene을 추가하지 않는다. 기록과 업그레이드는 MENU·RESULT 안에서 처리한다.

## 7.2 MENU

필수 표시 요소는 다음과 같다.

- 게임 제목
- 한 줄 태그라인
- `PLAY` 버튼
- `BEST`와 `WINS` 로컬 기록
- Sound 토글
- Reduced Motion 토글
- Reset Progress 진입 버튼
- 버전 문자열

PLAY는 가장 큰 단일 CTA여야 한다. MENU 최초 표시 후 10초 동안 설정이나 설명을 읽지 않아도 PLAY가 가려지면 안 된다.

## 7.3 HUD

지속 표시 요소는 5개 이하로 제한한다.

| 요소 | 표시 규칙 |
| --- | --- |
| VALUE | 항상 표시, 수집·드롭 때만 애니메이션 |
| LOAD | 항상 표시, `current / capacity`와 게이지 동시 표시 |
| SHUTTER | 항상 표시, SAFE/WARN/DANGER 형태·문구 병행 |
| SHIFT | 항상 표시 |
| COMBO | 2 이상일 때만 플레이어 근처 표시 |

Best Score는 MENU와 RESULT에서만 보이고 RUN_ACTIVE HUD에서는 제거할 수 있다. HUD가 플레이 공간을 가리는 경우 Best를 우선 제거한다.

## 7.4 RESULT

성공과 실패는 첫 300ms 안에 구분되어야 한다.

성공 결과 순서:

1. `ESCAPED!`
2. 수집 가치
3. 탈출 배율
4. 최종 코인
5. NEW BEST 여부
6. 추천 업그레이드
7. RUN AGAIN

실패 결과 순서:

1. `CAUGHT!` 또는 `TOO SLOW!`
2. 잃은 비율과 유지한 20%
3. 최종 코인
4. 추천 업그레이드
5. RUN AGAIN

- 결과 카운트업은 700ms 이내에 끝난다.
- 사용자가 탭하면 카운트업을 즉시 완료한다.
- 업그레이드 구매와 RUN AGAIN은 서로 다른 영역이어야 한다.
- 첫 유효 입력 후 모든 결과 버튼을 즉시 잠가 중복 전환을 막는다.

## 7.5 카피 원칙

- 플레이 중 문구는 한 줄, 최대 24자 영문을 목표로 한다.
- 동사부터 시작한다.
- 게임 규칙을 설명하는 장문 문단을 넣지 않는다.
- 이모지는 사용하지 않는다.
- 사용자 노출 문자열을 코드 여러 곳에 직접 작성하지 않는다.

최종 영문 카피는 부록 B를 기준으로 한다.

# 8. 애니메이션·VFX·게임 필

## 8.1 원칙

게임 필은 판정을 숨기거나 지연시키면 안 된다. 시각 연출은 도메인 이벤트의 결과를 표현할 뿐, 게임 결과를 결정하지 않는다.

## 8.2 주요 피드백 수치

| 이벤트 | 기본 연출 | Reduced Motion |
| --- | --- | --- |
| charge start | 게이지 pulse 120ms | alpha 변화만 |
| perfect window | 링 2회, 160ms | 링 1회 |
| kick impact | hit-stop 60ms, shake 6px/120ms | hit-stop·shake 없음 |
| perfect kick | 추가 flash 80ms, shake 10px/160ms | border pulse |
| common collect | scale 1.0→1.18→0, 100ms | scale 1.0→1.08 |
| rare+ collect | ring/별/crown, 최대 240ms | particle 50% |
| obstacle hit | tint 180ms, stumble | tint 120ms, shake 없음 |
| shutter danger | HUD pulse 400ms 간격 | 굵은 border 상태 변화 |
| success | exit burst 500ms | 단일 링 |
| caught | slam 250ms | 정적 danger frame |

- 전체 화면 flash는 80ms를 넘기지 않는다.
- 초당 3회 이상의 전체 화면 섬광을 금지한다.
- particle 활성 상한은 기존 40개를 유지한다.
- 카메라 shake는 X/Y 합성 진폭 기준 10px를 넘지 않는다.
- hit-stop 중 입력 이벤트를 버리지 않는다. 입력은 다음 physics step에 처리하거나 명시적으로 잠근다.

## 8.3 셔터 접근 표현

거리 단계는 기존 SAFE, NOTICE, WARNING, DANGER를 유지한다.

- SAFE: 일반 HUD, 추가 화면 효과 없음
- NOTICE: proximity bar가 한 번 pulse
- WARNING: 화면 오른쪽 edge indicator와 700ms 간격 pulse
- DANGER: edge indicator 고정, 400ms 간격 pulse, alarm pitch 상승

경고 단계가 내려갈 때 250ms hysteresis를 적용해 경계에서 깜빡이지 않게 한다. 물리 거리 판정은 변경하지 않는다.

## 8.4 시각 QA 기준

- 1280×720 캡처에서 작은 텍스트가 흐려지지 않는다.
- 667×375 CSS viewport에서 PLAY, LOAD, SHUTTER, RESULT CTA가 읽힌다.
- grayscale 캡처에서도 플레이어·장애물·보상·위협의 실루엣이 구분된다.
- Reduced Motion 캡처에서 정보 손실이 없다.

# 9. 오디오 제작·믹스

## 9.1 기존 오디오 큐 유지

v1.0.0의 11개 큐를 유지한다. BGM은 추가하지 않는다.

| 큐 | 핵심 역할 |
| --- | --- |
| charge_loop | 차지 상승과 위험 예고 |
| perfect_ding | PERFECT 타이밍 확인 |
| kick_hit | 보상 방출과 재난 시작 |
| alarm_loop | 셔터 추격 상태 |
| jump | 입력 피드백 |
| collect_common/rare/epic/legendary | 가치 구분 |
| stumble | 장애물 페널티 |
| shutter_pulse | 접근 단계 변화 |
| success | 탈출 확정 |
| fail_slam | 실패 확정 |
| ui_click | UI 입력 확정 |

## 9.2 믹스 기준

- `kick_hit`, `fail_slam`을 제외한 일반 one-shot peak는 -3 dBFS 이하를 권장한다.
- 전체 파일 peak는 -1 dBFS를 넘지 않는다.
- alarm_loop는 수집음과 점프음을 가리지 않도록 기본 gain 0.25를 유지한다.
- COMMON 수집음은 60ms rate limit, voice 3개 상한을 둔다.
- 전체 동시 voice는 12개 이하다.
- 같은 이벤트를 여러 시스템이 중복 재생하면 테스트 실패다.

## 9.3 오디오 fallback

- 첫 사용자 gesture 전에는 재생 요청을 큐에 쌓지 않는다.
- unlock 실패 시 한 번만 재시도하고, 실패하면 muted mode로 계속한다.
- 오디오 파일 한 개 실패는 게임 시작을 막지 않는다.
- muted mode에서도 모든 판정은 시각적으로 읽혀야 한다.

## 9.4 오디오 감사

`npm run audit:assets`는 오디오 manifest와 실제 파일을 비교한다. `KTM-025` 완료 시 다음을 수동 확인한다.

- iOS Safari 첫 입력 후 오디오 unlock
- 탭 연타 시 수집음 clipping 없음
- pause/blur에서 loop 정지
- resume 시 alarm_loop 중복 0
- mute 토글 저장 및 새로고침 유지

# 10. 입력감·조작 반응 최종화

## 10.1 반응 시간 기준

| 입력 | 시각 반응 | 게임 로직 적용 |
| --- | --- | --- |
| Primary Down / READY | 같은 animation frame에 charge 시작 표시 | 같은 update tick 상태 전환 |
| Primary Up / CHARGING | 1 frame 이내 게이지 고정 | 1회 KickResult 생성 |
| Tap / RUN_ACTIVE | 1 frame 이내 플레이어 squash 또는 jump cue | 다음 physics step 이내 velocity 적용 |
| Pause | 1 frame 이내 overlay | 타이머·physics 즉시 정지 |
| RESULT action | 1 frame 이내 버튼 lock | 구매 또는 전환 1회 |

60fps 환경에서 pointer event부터 시각 반응까지 50ms를 넘기는 사례가 반복되면 RELEASE BLOCKER다.

## 10.2 입력 버퍼와 중복 방지

v1.0.0의 150ms run input lock, 100ms coyote time, 120ms jump buffer를 유지한다.

- charge release가 jump로 전달되면 안 된다.
- UI 버튼 pointer는 gameplay primary 이벤트로 전파되지 않는다.
- multi-touch는 최초 pointer만 소유한다.
- 브라우저 blur·visibility hidden은 즉시 PAUSED를 요청한다.
- resume countdown 중 gameplay 입력은 무시한다.

## 10.3 조작감 변경 금지선

Phase 2에서 이중 점프, 대시, 슬라이드, 가변 점프 높이, 공중 제어를 추가하지 않는다. 점프 궤적이 불편하면 중력·점프 속도를 별도 승인 범위 내에서 조정하고 시뮬레이션과 golden seed를 재실행한다.

# 11. 첫 3회 플레이 온보딩

> **SUPERSEDES:** v1.0.0 14.4의 “첫 결과에서 튜토리얼 완료”는 유지하되, `stats.runs < 3` 동안의 난이도 보조 규칙을 추가한다.

## 11.1 목적

튜토리얼 화면을 늘리지 않고 첫 3회 라운드의 패턴과 메시지를 통제해 규칙을 단계적으로 경험시킨다.

## 11.2 온보딩 프로파일

| Lifetime Run | 목표 경험 | 규칙 |
| ---: | --- | --- |
| 0 | HOLD/RELEASE/TAP과 탈출 | 쉬운 fallback pattern, 장애물 1개 이하, 셔터 속도 -12%, Bag Full 금지 |
| 1 | 무게로 인한 감속 | 지상 보상 cluster, 장애물 2개 이하, Load 안내 1회 |
| 2 | 욕심과 안전 선택 | 위험한 RARE 이상 cluster 1개 보장, 기본 Shift 1 셔터, 정상 Bag 규칙 |
| 3+ | 정상 게임 | v1.0.0 규칙만 사용 |

- 모든 온보딩 라운드는 정상 코인·통계·업그레이드를 지급한다.
- 첫 라운드를 강제 성공시키지 않는다.
- 첫 라운드에서도 셔터에 잡힐 수 있어야 하지만, 점프 1회와 과도한 수집을 하지 않은 플레이는 성공 가능해야 한다.
- 패턴 Seed는 기록되며 동일 저장·동일 seed에서 재현되어야 한다.

## 11.3 문구 노출

- READY: `HOLD TO CHARGE`
- PERFECT 구간 최초 진입: `RELEASE!`
- RUN_ACTIVE 최초 입력 가능 시점: `TAP TO JUMP`
- 3번째 수집 후: `MORE LOOT = MORE WEIGHT`
- 셔터 WARNING 최초 진입: `DON'T GET GREEDY`

각 문구는 한 라운드에 한 번만 표시하고, 게임을 멈추지 않으며 1.8초 이내에 사라진다.

## 11.4 온보딩 테스트

- 새 저장에서 Run 0~2 프로파일이 정확히 적용된다.
- 기존 저장에서 `stats.runs >= 3`이면 보조가 다시 나오지 않는다.
- Reset Progress 후 Run 0으로 돌아간다.
- 저장 차단 메모리 모드에서도 같은 세션 동안 순서가 유지된다.
- Run 0~2를 반복 새로고침해 쉬운 seed를 악용할 수 있어도 출시 차단 문제로 보지 않는다.

# 12. 밸런스·경제·시뮬레이션

## 12.1 설정 단일화

Phase 2의 변경 가능한 수치는 `src/data/balance.ts` 또는 동등한 단일 모듈에 둔다.

- 컴포넌트·Scene에 밸런스 magic number를 추가하지 않는다.
- 각 값에는 단위가 포함된 이름을 사용한다.
- 변경 전후 수치를 `BALANCE_CHANGELOG.md`에 기록한다.
- 시뮬레이션 보고서 없이 밸런스 커밋을 병합하지 않는다.

## 12.2 결정론적 시뮬레이션

새 명령을 제공한다.

```bash
npm run simulate:balance -- --seeds 2000 --shifts 1,2,3,4,5
```

시뮬레이션은 최소 세 프로파일을 실행한다.

| 프로파일 | 행동 |
| --- | --- |
| CAUTIOUS | 안전 경로 우선, 고위험 cluster 포기, 장애물 성공률 95% |
| NORMAL | 진행 경로의 보상 수집, RARE 이상 일부 시도, 장애물 성공률 85% |
| GREEDY | 보상 cluster 최대 시도, Bag 한계 근접, 장애물 성공률 75% |

실제 physics를 완전히 대체하는 수학 모델만 사용하면 안 된다. 가능한 경우 test hook을 통해 실제 게임 상태 전이·속도·셔터 공식을 사용한다. 렌더링만 생략한다.

## 12.3 시뮬레이션 출력

```text
artifacts/balance/balance-summary.json
artifacts/balance/balance-summary.csv
artifacts/balance/failing-seeds.json
artifacts/balance/distributions/
```

각 Shift·프로파일별로 다음을 기록한다.

- 성공률
- 평균·중앙 라운드 시간
- 평균 수집 수·무게·가치
- 장애물 충돌 수
- 셔터 종료 간격
- 평균 코인과 분산
- Bag Full 발생률
- PERFECT 여부별 결과
- 도달 불가·비정상 seed 목록

## 12.4 목표 범위

NORMAL 프로파일 기준 목표는 다음과 같다.

| Shift | 성공률 목표 |
| ---: | ---: |
| 1 | 65~85% |
| 2 | 55~75% |
| 3 | 45~65% |
| 4 | 30~50% |
| 5 | 20~40% |

추가 불변 조건:

- CAUTIOUS 성공률은 같은 Shift의 NORMAL보다 낮으면 안 된다.
- GREEDY의 성공 라운드 평균 코인은 NORMAL보다 높아야 한다.
- GREEDY의 실패율은 NORMAL보다 낮으면 안 된다.
- Shift가 올라갈수록 NORMAL 성공률이 단조 증가하면 안 된다.
- 10,000 seed 전체에서 도달 불가 필수 경로 0개다.
- 첫 입력부터 결과까지 95% 라운드가 15~24초 안에 끝난다.

## 12.5 경제 목표

- 신규 저장 NORMAL 프로파일의 첫 업그레이드 구매 중앙값은 1~3라운드다.
- 5라운드 안에 구매 가능한 업그레이드가 최소 2회 나타난다.
- 단일 업그레이드 4레벨 도달 중앙값은 성공 12~20회다.
- 모든 업그레이드 MAX는 성공 35~55회 범위를 목표로 한다.
- 실패 보상 20%는 유지한다. 변경하려면 CHANGE_REQUEST가 필요하다.
- 업그레이드가 없을 때와 MAX일 때의 성공률 차이가 Shift별 30%p를 넘지 않도록 검토한다.

## 12.6 조정 절차

1. baseline 시뮬레이션 실행
2. 실패 seed와 분포 확인
3. 한 번에 한 범주의 수치만 변경
4. 전체 2,000 seed 재실행
5. 목표 범위·부작용 확인
6. `BALANCE_CHANGELOG.md` 기록
7. 사람 플레이테스트 전 balance candidate 태그 생성

한 커밋에서 셔터, 플레이어 속도, 아이템 무게, 경제를 동시에 바꾸지 않는다.

# 13. 반복 플레이·로컬 기록

## 13.1 목표

새 메타 시스템을 만들지 않고 기존 저장 통계를 노출해 “한 판 더”의 이유를 제공한다.

## 13.2 노출 기록

기존 SaveDataV1에서 다음만 사용한다.

- BEST: `stats.bestScore`
- WINS: `stats.wins`
- TOTAL GRABBED: `stats.totalCollected`
- RUNS: `stats.runs`

새 저장 버전을 만들지 않는다. 추가 기록이 필요하면 Phase 2 이후 backlog로 넘긴다.

## 13.3 표시 위치

- MENU: BEST, WINS
- RESULT: 현재 점수, BEST, NEW BEST
- Reset Progress 확인: RUNS와 BEST가 지워진다는 문구

별도 기록 화면을 만들지 않는다.

## 13.4 즉시 재시작

- RESULT 표시 후 RUN AGAIN은 항상 한 번의 click/tap으로 실행된다.
- 키보드 `R` 또는 Enter는 focus가 업그레이드 카드에 있지 않을 때 RUN AGAIN으로 동작한다.
- 결과 숫자 카운트업 중 입력하면 카운트업만 즉시 완료하고, 같은 입력으로 라운드까지 시작하지 않는다.
- 두 번째 입력이 다음 라운드를 시작한다.
- 라운드 전환 중 새 Scene 다운로드·페이지 reload가 발생하면 실패다.

# 14. 사람 플레이테스트

## 14.1 최소 표본과 조건

- 최소 5명, 권장 8명
- 핵심 개발·기획에 참여하지 않은 사람
- 각 세션 5~8분
- 데스크톱 최소 3명, 모바일 landscape 최소 2명
- 처음 3라운드까지 설명·힌트 제공 금지
- 개인 식별 정보 수집 금지. `T01`, `T02` 식별자만 사용

## 14.2 관찰 항목

| 항목 | 기록 방식 |
| --- | --- |
| PLAY 발견 시간 | 페이지 표시부터 클릭까지 초 |
| 첫 차지 시작 시간 | PLAY 후 Primary Down까지 초 |
| 첫 라운드 결과 | 성공/실패와 이유 |
| 점프 이해 | 첫 유효 점프까지 시간 |
| 무게 이해 | 설명 전 발언 또는 행동 |
| 의도적 포기 | 수집 가능한 보상을 지나쳤는지 |
| 결과 화면 행동 | 업그레이드/재시작/이탈 |
| 오류 | 입력, 화면, 오디오, 성능 문제 |

## 14.3 사후 질문

질문은 플레이 종료 후에만 한다.

1. 이 게임에서 무엇을 해야 한다고 이해했는가?
2. 보상을 많이 주우면 어떤 일이 생겼는가?
3. 실패한 가장 큰 이유는 무엇이었는가?
4. 다음 판에서 바꾸고 싶은 행동은 무엇인가?
5. 한 판 더 하고 싶은가? 이유는 무엇인가?

## 14.4 합격 기준

- 80% 이상이 10초 안에 PLAY를 누른다.
- 80% 이상이 첫 라운드에서 최소 1회 유효 점프한다.
- 70% 이상이 세 번째 라운드 전 무게·속도 관계를 설명한다.
- 60% 이상이 세 번째 라운드까지 의도적으로 보상 하나 이상을 포기한다.
- 60% 이상이 자발적으로 4라운드 이상 플레이한다.
- 같은 오해가 2명 이상에게 발생하면 UI 또는 온보딩 문제로 등록한다.

## 14.5 하드 실패 조건

다음 중 하나라도 발생하면 G5를 통과하지 못한다.

- 20% 이상이 PLAY를 찾지 못하거나 시작하지 못함
- 모바일 테스터 1명 이상이 조작 불가 상태에 빠짐
- 장애물 센서와 시각물 불일치가 반복됨
- 무게 증가가 보상인지 페널티인지 반대로 이해됨
- RESULT에서 다음 행동을 찾지 못하는 사람이 2명 이상
- 5분 안에 동일한 uncaught error가 2회 이상 재현됨

## 14.6 플레이테스트 산출물

```text
docs/reports/PLAYTEST_REPORT.md
docs/reports/PLAYTEST_ISSUES.md
```

각 문제는 `P0/P1/P2/P3`, 재현 절차, 영향 사용자 수, 수정 여부, 재검증 결과를 포함한다.

# 15. 모바일·접근성 최종화

## 15.1 모바일 landscape

- 최소 viewport 667×375 CSS px를 유지한다.
- `touch-action: none`을 canvas 영역에 적용해 스크롤·더블탭 확대를 막는다.
- iOS safe area를 고려해 상단 UI를 `env(safe-area-inset-*)` 밖으로 배치한다.
- 주소창 높이 변화와 `visualViewport` resize에서 canvas가 튀지 않아야 한다.
- orientation 변경은 즉시 PAUSED 후 rotate overlay를 표시한다.
- landscape 복귀 후 3-2-1 countdown을 거쳐 같은 상태로 복귀한다.

## 15.2 터치 목표

- 주요 UI 목표는 최소 64×64 논리 px다.
- PLAY와 RUN AGAIN은 최소 240×72 논리 px다.
- 버튼 사이 최소 간격은 16px다.
- UI와 gameplay input 영역이 겹치지 않는다.
- pointercancel, 두 손가락, 화면 밖 release를 E2E로 검증한다.

## 15.3 접근성

- 모든 핵심 상태는 색 + 모양 + 텍스트 중 두 가지 이상으로 표현한다.
- Sound와 Reduced Motion은 MENU에서 바로 접근 가능하다.
- 키보드만으로 MENU → 게임 → RESULT → 재시작이 가능하다.
- focus indicator가 배경과 구분되어야 한다.
- 전체 화면 섬광은 초당 3회 미만이다.
- 최소 본문 20px, 주요 CTA 28px 이상을 권장한다.
- Reduced Motion에서 물리·판정·난이도는 동일하다.

## 15.4 브라우저 행렬

| 환경 | 필수 |
| --- | --- |
| Desktop Chrome 최신 | 키보드·마우스·resize·blur |
| Desktop Edge 최신 | 키보드·오디오·저장 |
| Desktop Safari 최신 | 오디오 unlock·WebKit 렌더링 |
| Desktop Firefox 최신 | canvas scale·storage |
| iPhone Safari landscape | touch·safe area·orientation |
| Android Chrome landscape | touch·FPS·주소창 resize |
| 시크릿/저장 차단 | memory fallback |

# 16. 성능·로딩·메모리

## 16.1 최종 성능 예산

| 항목 | 목표 | 하드 상한 |
| --- | ---: | ---: |
| 첫 PLAY 표시 | 2.5초 | 3.0초 |
| 초기 압축 전송량 | 6MB | 8MB |
| JS gzip | 1.5MB | 1.8MB |
| 이미지 압축 총량 | 4.5MB | 5.5MB |
| 오디오 총량 | 1.2MB | 1.8MB |
| 평균 FPS 중급 모바일 | 55 | 50 |
| 1% low | 30 | 24 |
| active snack | 24 | 24 |
| active obstacle | 16 | 16 |
| active particle | 40 | 40 |
| 20분 메모리 증가 | 안정 | 지속 증가 10% 미만 |

하드 상한 초과는 RELEASE BLOCKER다. 목표 초과·하드 상한 이하는 사람 승인과 근거가 있어야 한다.

## 16.2 최적화 순서

1. 미사용 에셋 제거
2. 배경·불투명 이미지 WebP 압축
3. atlas 중복·투명 여백 축소
4. 오디오 길이·bitrate 조정
5. update loop allocation 제거
6. particle·popup pool 재사용
7. draw order와 overdraw 감소
8. 마지막으로만 시각 품질 축소 검토

게임 규칙을 단순화하거나 판정 주기를 낮춰 성능을 맞추지 않는다.

## 16.3 측정 방식

- 캐시 비우기 후 동일 환경에서 최소 3회 측정하고 중앙값을 기록한다.
- 모바일은 실제 기기 또는 동일 성능 등급의 원격 디버깅을 사용한다.
- FPS는 3분 이상 RUN_ACTIVE 반복으로 측정한다.
- 메모리는 20분 또는 100라운드 중 더 긴 조건으로 측정한다.
- pool과 listener count를 시작·종료 시 JSON으로 저장한다.

# 17. 회귀·시각·소크 QA

## 17.1 품질 명령

Phase 2 완료 시 다음 명령이 모두 존재하고 통과해야 한다.

```bash
npm run check
npm run test:e2e
npm run audit:baseline
npm run audit:assets
npm run simulate:balance -- --seeds 2000 --shifts 1,2,3,4,5
npm run test:visual
npm run test:soak
npm run build
```

새 스크립트는 Node built-in 또는 기존 dependency로 구현한다. 단순 보고를 위해 새 대형 dependency를 추가하지 않는다.

## 17.2 Golden Seed 세트

각 Shift당 최소 5개, 총 25개 seed를 고정한다.

- 성공 여유 seed 1개
- 성공 근접 seed 1개
- 실패 셔터 seed 1개
- 장애물 연속 seed 1개
- 희귀 보상 고위험 seed 1개

`tests/fixtures/golden-seeds.json`에는 seed, Shift, 입력 스크립트, 기대 결과 범위를 기록한다. 정확한 픽셀 위치보다 결과·수집 수·셔터 간격의 허용 범위를 검증한다.

## 17.3 시각 회귀

Chromium 한 환경에서 다음 상태를 screenshot baseline으로 유지한다.

- MENU 기본
- MENU Reduced Motion
- READY
- PERFECT kick impact
- RUN SAFE
- RUN DANGER
- RESULT SUCCESS
- RESULT FAIL
- PAUSED
- ROTATE overlay

- 애니메이션과 랜덤 seed를 고정한다.
- antialias 차이를 고려한 픽셀 threshold를 사용하되, 전체 차이 0.5% 초과 시 실패한다.
- baseline 변경은 이미지와 이유를 사람이 검토해야 한다.

## 17.4 소크 테스트

`npm run test:soak`는 test 환경에서 최소 100라운드를 연속 실행한다.

검증 항목:

- Scene 수 증가 0
- listener count 순증가 0
- snack·obstacle·particle pool 상한 유지
- 저장 쓰기 오류 0 또는 의도된 memory fallback
- round end 중복 0
- 이벤트 큐 미처리 잔여 0
- uncaught error 0
- 평균 round duration 비정상 이탈 0

## 17.5 버그 등급

| 등급 | 정의 | 릴리스 |
| --- | --- | --- |
| P0 | 실행 불가, 데이터 손상, 보안 문제 | 즉시 중단 |
| P1 | 주요 입력·라운드·정산·저장 실패 | 0건이어야 함 |
| P2 | 반복 가능한 시각·오디오·밸런스 문제 | 승인 없는 미해결 금지 |
| P3 | 경미한 미관·문구 | 릴리스 노트에 기록 가능 |

# 18. 릴리스 후보·배포·롤백

## 18.1 버전과 태그

- 첫 통합 후보: `v1.1.0-rc.1`
- 수정 후보: `v1.1.0-rc.N`
- 최종: `v1.1.0`
- 각 태그는 정확한 `package-lock.json`, 테스트 결과, release report와 연결되어야 한다.

## 18.2 코드 동결

G6 이후에는 다음만 허용한다.

- P0/P1 수정
- 승인된 P2 수정
- 문구 오타·라이선스 문서 수정
- 제출 URL·버전 문자열 수정

신규 기능, 새 에셋, 경제 재설계, 리팩터링은 금지한다.

## 18.3 프로덕션·캡처 빌드 분리

- `dist/`: 공개 프로덕션 빌드. test hook, seed selector, debug HUD 없음.
- `dist-capture/`: 선택적인 로컬 캡처 빌드. 제출 URL에 배포하지 않는다.
- 캡처 빌드의 seed·상태 제어는 production compile flag에서 tree-shake되어야 한다.
- 프로덕션 번들 문자열 검색으로 `__KTM_TEST__`, `captureMode`, `godMode`가 없음을 확인한다.

## 18.4 공개 URL 스모크

시크릿 브라우저와 모바일 데이터망에서 다음을 검증한다.

- 로그인·설치·권한 요청 없이 열린다.
- PLAY가 3초 이내 표시된다.
- 첫 라운드를 완료할 수 있다.
- 새로고침 후 저장이 유지된다.
- 저장 차단 환경에서도 플레이할 수 있다.
- asset 404, 외부 runtime request, console error가 없다.
- 서브경로 호스팅에서 상대 asset 경로가 작동한다.

## 18.5 릴리스 산출물

```text
dist/
README.md
KICK_THE_MACHINE_DEVELOPMENT_SPEC.md
KICK_THE_MACHINE_POST_MVP_DEVELOPMENT_SPEC.md
CODEX_TASKS.md
KICK_THE_MACHINE_POST_MVP_TASKS.md
CODEX_LOG.md
CHANGELOG.md
DECISIONS.md
ASSET_LICENSES.md
docs/THEME_LOCK.md
docs/reports/PHASE2_BASELINE_REPORT.md
docs/reports/PLAYTEST_REPORT.md
docs/reports/RELEASE_SIGNOFF.md
artifacts/release/release-report.json
```

## 18.6 롤백

- 배포 전 현재 프로덕션 artifact를 보관한다.
- 새 배포 후 P0/P1이 확인되면 15분 내 기술적으로 이전 artifact로 되돌릴 수 있는 절차를 README에 기록한다.
- 롤백 후 저장 데이터는 v1.0.0에서 읽을 수 있어야 한다. Phase 2는 SaveDataV1을 유지하므로 별도 다운마이그레이션이 없어야 한다.
- 롤백 원인과 재배포 조건을 `CHANGELOG.md`에 기록한다.

# 19. Phase 2 Definition of Done

## 19.1 기능·콘텐츠

- [ ] HUMAN APPROVAL된 테마 1개가 적용되어 있다.
- [ ] 정상 프로덕션 경로의 visible placeholder가 0개다.
- [ ] 플레이어, 장치, 보상 12종, 장애물 5종, 추격 위협, 안전지대, 배경 3레이어가 최종 에셋이다.
- [ ] MENU, HUD, PAUSE, RESULT, ROTATE/FATAL 화면이 최종 카피와 레이아웃을 사용한다.
- [ ] 첫 3회 온보딩 프로파일이 저장 상태에 맞게 작동한다.
- [ ] 로컬 BEST와 WINS가 MENU·RESULT에 표시된다.
- [ ] 기존 HOLD → RELEASE → TAP 루프와 정산·업그레이드 규칙이 보존된다.

## 19.2 게임 필·접근성

- [ ] Primary 입력의 시각 반응이 반복적으로 50ms를 넘지 않는다.
- [ ] 무음 상태에서 수집, 충돌, 셔터 접근, 성공·실패가 읽힌다.
- [ ] Reduced Motion에서 정보와 판정 손실이 없다.
- [ ] 색만으로 희귀도·위험·성공·실패를 구분하지 않는다.
- [ ] 모바일 touch, pointercancel, orientation, safe area가 검증된다.

## 19.3 밸런스·플레이테스트

- [ ] 2,000 seed × 5 Shift × 3 프로파일 시뮬레이션이 목표 범위를 통과한다.
- [ ] 도달 불가 필수 경로와 비정상 종료 seed가 0개다.
- [ ] 최소 5명 플레이테스트가 수행되고 하드 실패 조건이 없다.
- [ ] P0/P1 0건, 승인 없는 P2 0건이다.
- [ ] 밸런스 변경 이력이 `BALANCE_CHANGELOG.md`에 있다.

## 19.4 기술·릴리스

- [ ] 모든 품질 명령이 깨끗한 clone에서 통과한다.
- [ ] 초기 전송량 8MB 이하, asset 404 0건, runtime 외부 요청 0건이다.
- [ ] 20분 또는 100라운드 소크에서 지속 메모리·listener·pool 증가가 없다.
- [ ] 프로덕션 번들에 test/capture hook이 없다.
- [ ] 시크릿·스토리지 차단·모바일 환경에서 공개 URL이 작동한다.
- [ ] 라이선스와 release sign-off 문서가 완성되어 있다.
- [ ] `v1.1.0` 태그와 롤백 artifact가 존재한다.

## 19.5 완료로 인정하지 않는 상태

- 코드 테스트는 통과하지만 정상 플레이에서 임시 에셋이 보임
- 플레이테스트 없이 “재미있다”고 판단함
- 수치 목표 대신 체감만으로 밸런스를 변경함
- 모바일에서 버튼이 작거나 UI가 safe area에 가림
- visual baseline을 검토 없이 갱신함
- 에셋 라이선스가 누락되거나 출처가 불명확함
- release report에 실제 측정값이 없음
- 프로덕션 빌드에 디버그 기능이 남아 있음

# 20. KTM-019~033 티켓 요약

| 티켓 | 목표 | 의존 |
| --- | --- | --- |
| KTM-019 | 코드 완료 기준선 감사·태그·브랜치 | KTM-018 |
| KTM-020 | 테마·카피·에셋 키 확정 | 019 |
| KTM-021 | 에셋 manifest·감사·로딩 파이프라인 | 020 |
| KTM-022 | 프로덕션 아트 전체 통합 | 021 |
| KTM-023 | MENU·HUD·RESULT·카피 최종화 | 020,022 |
| KTM-024 | 애니메이션·VFX·경고 연출 | 022,023 |
| KTM-025 | 최종 SFX·오디오 믹스 | 021,024 |
| KTM-026 | 입력감·첫 3회 온보딩 | 023,024 |
| KTM-027 | 시뮬레이터·밸런스·경제 후보 | 019,026 |
| KTM-028 | 로컬 기록 노출·즉시 재시작 | 023,027 |
| KTM-029 | 사람 플레이테스트·수정 | 025,027,028 |
| KTM-030 | 모바일·접근성 최종화 | 026,029 |
| KTM-031 | 성능·번들·로딩·메모리 최적화 | 022~030 |
| KTM-032 | 회귀·시각·소크·브라우저 RC QA | 031 |
| KTM-033 | 릴리스 후보·공개 배포·롤백·인계 | 032 |

상세 요구사항과 명령은 `KICK_THE_MACHINE_POST_MVP_TASKS.md`가 규범 문서다.

# 부록 A. 추가 파일과 npm scripts

## A.1 추가 파일

```text
src/config/theme.ts
src/config/copy.ts
scripts/audit-baseline.mjs
scripts/audit-assets.mjs
scripts/simulate-balance.mjs
scripts/soak-rounds.mjs
scripts/release-report.mjs
tests/fixtures/golden-seeds.json
tests/visual/*.spec.ts
docs/THEME_LOCK.md
docs/BALANCE_CHANGELOG.md
docs/reports/PHASE2_BASELINE_REPORT.md
docs/reports/PLAYTEST_REPORT.md
docs/reports/PLAYTEST_ISSUES.md
docs/reports/RELEASE_SIGNOFF.md
```

## A.2 package.json scripts

```json
{
  "scripts": {
    "audit:baseline": "node scripts/audit-baseline.mjs",
    "audit:assets": "node scripts/audit-assets.mjs",
    "simulate:balance": "node scripts/simulate-balance.mjs",
    "test:visual": "playwright test tests/visual",
    "test:soak": "node scripts/soak-rounds.mjs",
    "report:release": "node scripts/release-report.mjs"
  }
}
```

기존 `check`, `test:e2e`, `build` 명령을 변경하거나 약화하지 않는다.

# 부록 B. 최종 영문 카피

| Key | Text |
| --- | --- |
| title | KICK THE MACHINE! |
| tagline | HOLD. KICK. GRAB. RUN. |
| play | PLAY |
| hold | HOLD TO CHARGE |
| release | RELEASE! |
| overcharge | TOO MUCH! |
| jump | TAP TO JUMP |
| weightHint | MORE LOOT = MORE WEIGHT |
| greedHint | DON'T GET GREEDY |
| value | VALUE |
| load | LOAD |
| shutterSafe | SAFE |
| shutterWarn | WARNING |
| shutterDanger | DANGER |
| escaped | ESCAPED! |
| caught | CAUGHT! |
| tooSlow | TOO SLOW! |
| newBest | NEW BEST |
| upgrade | UPGRADE |
| runAgain | RUN AGAIN |
| best | BEST |
| wins | WINS |
| sound | SOUND |
| reducedMotion | REDUCE MOTION |
| pause | PAUSED |
| resume | RESUME |
| reset | RESET PROGRESS |
| resetConfirm | RESET ALL PROGRESS? |
| rotate | ROTATE YOUR DEVICE |
| storageFallback | PROGRESS WON'T BE SAVED |
| reload | RELOAD |

테마 변경이 승인되면 `LOOT`처럼 맥락에 맞는 명사만 교체할 수 있다. 문장 길이와 동사 구조는 유지한다.

# 부록 C. Phase 2 Codex 최초 요청문

```text
저장소의 KICK_THE_MACHINE_DEVELOPMENT_SPEC.md,
KICK_THE_MACHINE_POST_MVP_DEVELOPMENT_SPEC.md,
CODEX_TASKS.md, KICK_THE_MACHINE_POST_MVP_TASKS.md,
AGENTS.md를 먼저 읽어라.

KTM-001~018은 완료된 것으로 가정하지만 신뢰하지 말고,
KTM-019의 기준선 감사만 수행하라. 다른 티켓 기능은 구현하지 마라.

시작 전에 현재 Git 상태, package scripts, 테스트 결과,
프로덕션 빌드, placeholder 사용 위치, runtime network 요청을 확인하라.
명세 불일치는 PHASE2_BASELINE_REPORT.md에 기록하고,
사람 승인 없이 코어 수치나 구조를 수정하지 마라.

완료 시 변경 파일, 실행 명령과 실제 결과, 측정 수치,
발견한 회귀, 다음 티켓 착수 가능 여부를 보고하라.
```
