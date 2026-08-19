---
title: "KICK THE MACHINE!"
subtitle: "Codex 실행용 상세·엄격 개발 명세서"
author: "OpenAI Game Builders Seoul 2026 / Development Specification"
date: "2026-08-17"
lang: ko-KR
---

> **문서 상태:** IMPLEMENTATION READY  
> **버전:** 1.0.0  
> **대상:** Codex, 개발자, QA, 발표 담당  
> **동반 문서:** `OpenAI_Game_Builders_2026_2D_Hypercasual_Benchmark_KR.docx`  
> **핵심 원칙:** 본 명세의 MUST 요구사항은 구현자가 임의로 변경할 수 없다.


![핵심 게임 루프](docs/diagrams/core_loop.png)

# 문서 구성

| 범위 | 주요 내용 | 범위 | 주요 내용 |
| --- | --- | --- | --- |
| 0 | Codex 실행 지시·금지·보고 형식 | 14 | HUD·결과·튜토리얼 |
| 1 | 제품 정의·MVP 범위 | 15 | 시각·연출·오디오 |
| 2 | 세션·라운드 상태 머신 | 16 | 기술 스택·패키지 버전 |
| 3 | 키보드·마우스·터치 입력 | 17 | 소프트웨어 아키텍처 |
| 4 | 좌표·카메라·물리 | 18 | 타입·이벤트·상태 계약 |
| 5 | 플레이어·점프·속도 | 19 | LocalStorage·마이그레이션 |
| 6 | 차지·발차기·자판기 | 20 | 반응형·브라우저·접근성 |
| 7 | 간식·희귀도·수집 | 21 | 성능 예산 |
| 8 | 무게·가방·감속 | 22 | 오류·보안·개인정보 |
| 9 | 셔터 추격·경고 | 23 | 단위·통합·E2E 테스트 |
| 10 | 장애물·충돌 페널티 | 24 | Definition of Done |
| 11 | Seed·패턴·fallback | 25 | Codex 18개 티켓 |
| 12 | 점수·콤보·정산 | 26 | 코드 품질·Git |
| 13 | 업그레이드·Shift 진행 | 27 | 배포·제출 빌드 |
| 부록 A–E | 고정 상수·불변 조건·Codex 최초 요청문·버전 참고 |  |  |

# 0. Codex에 대한 최상위 실행 지시


이 문서는 아이디어 제안서가 아니라 **구현 계약서**다. Codex는 본 문서를 읽고 기능을 재해석하거나 장르를 확장하지 말고, 명시된 범위 안에서 작동하는 브라우저 게임을 완성해야 한다.

규범 키워드는 다음과 같이 해석한다.

- **MUST / 반드시:** 미충족 시 빌드가 완성으로 간주되지 않는 출시 차단 조건.
- **SHOULD / 권장:** 특별한 기술적 사유가 없다면 구현해야 하며, 보류 시 `DECISIONS.md`에 이유를 기록한다.
- **MAY / 선택:** 시간 여유가 있을 때만 구현한다. MUST 일정을 침해하면 안 된다.

문서 간 충돌 시 우선순위는 다음과 같다.

1. 부록 A의 고정 상수 및 데이터 표
2. 24장의 Definition of Done과 23장의 테스트 기준
3. 각 시스템의 상세 요구사항
4. 피치·설명·연출 예시

Codex는 한 번에 전체 게임을 생성하지 않는다. `CODEX_TASKS.md`의 티켓을 순서대로 처리하고, 각 티켓 완료 후 품질 명령을 실행한 뒤 `CODEX_LOG.md`와 `CHANGELOG.md`를 갱신한다.


## 0.1 절대 금지

- React, Vue, Svelte, Next.js 등 별도 UI 프레임워크 추가. UI는 Phaser와 최소 DOM 오버레이만 사용한다.
- 백엔드, 로그인, 계정, 네트워크 저장, 멀티플레이, 광고, 결제, 분석 SDK 추가.
- Roblox 로고, Brainrot 캐릭터, 레퍼런스 게임의 UI·사운드·모델·텍스처 복제.
- 런타임 CDN 의존성, 외부 API 호출, 원격 폰트 로드.
- `Math.random()` 직접 호출. 모든 게임 랜덤은 `SeededRng`를 통한다.
- MUST 항목을 TODO, mock, 빈 함수, 주석으로 남기고 완료했다고 보고.
- 명세에 없는 펫, 환생, 인벤토리, 스킨 상점, 일일 보상 등 범위 확장.

## 0.2 구현 보고 형식


각 티켓 종료 시 Codex의 응답은 반드시 아래 순서를 따른다.

1. 구현한 티켓 ID와 한 문장 요약
2. 변경 파일 목록
3. 핵심 구현 결정 및 명세 준수 여부
4. 실행한 명령과 결과
5. 남은 위험 또는 실패한 테스트
6. 다음 티켓 시작 가능 여부

테스트가 실패하면 “완료”라고 보고하지 않는다. 실패 원인을 수정하거나, 외부 환경 문제임을 재현 절차와 함께 명시한다.


# 1. 제품 정의

## 1.1 게임 한 줄 정의

**자판기를 홀드로 차지해 걷어차고, 쏟아진 간식을 주우며 왼쪽 안전문으로 자동 질주한다. 간식을 많이 주울수록 점수는 커지지만 무게 때문에 느려지고, 뒤에서 닫히는 보안 셔터에 잡힐 위험이 커진다.**

## 1.2 장르와 플랫폼

| 항목 | 고정 결정 |
| --- | --- |
| 장르 | 2D 사이드뷰 하이퍼캐주얼 / 원버튼 자동 러너 |
| 플랫폼 | PC 및 모바일 브라우저 |
| 화면 | 16:9 Landscape 전용, 1280×720 논리 해상도 |
| 한 판 | 첫 입력부터 결과 패널까지 일반 18–22초 |
| 핵심 입력 | HOLD → RELEASE → TAP |
| 저장 | LocalStorage 단독 |
| 네트워크 | 런타임 네트워크 요청 0건 |
| 세션 | 로그인 없이 즉시 플레이 |

## 1.3 핵심 디자인 기둥

| 기둥 | 설계 규칙 | 검증 방식 |
| --- | --- | --- |
| 즉시 이해 | 첫 화면에서 PLAY, 첫 라운드에서 HOLD/RELEASE/TAP만 표시 | 신규 사용자가 설명 없이 10초 내 RUN_ACTIVE 진입 |
| 욕심의 비용 | 모든 간식은 가치와 무게를 동시에 가진다 | 수집량이 늘수록 속도가 단조 감소 |
| 보상→재난 인과 | 발차기가 간식과 셔터를 동시에 시작한다 | 릴리즈 후 850ms 안에 둘 다 보임 |
| 빠른 반복 | 결과에서 한 번 탭으로 강화 또는 재도전 | 결과 표시 후 2초 내 다음 라운드 가능 |
| 강한 피드백 | 킥, 수집, 셔터 접근, 탈출이 소리·모션·숫자로 읽힘 | 무음 상태에서도 시각 정보만으로 판정 가능 |

## 1.4 제품 성공 기준

- [ ] 시크릿 브라우저에서 URL을 열면 로그인 없이 3초 이내 PLAY가 보인다.
- [ ] 첫 플레이어 입력 후 22초 이내 반드시 성공 또는 실패 결과가 표시된다.
- [ ] 첫 3판 안에 완벽 발차기, 무게 감속, 장애물, 셔터 경고, 업그레이드를 모두 경험할 수 있다.
- [ ] 키보드와 터치의 게임 규칙이 동일하다.
- [ ] 실패 후 재시작까지 추가 로딩이나 씬 재다운로드가 없다.
- [ ] 프로덕션 콘솔에 uncaught error, asset 404, unhandled promise rejection이 없다.

## 1.5 MVP 범위와 비범위

| MVP에 포함 | 명시적으로 제외 |
| --- | --- |
| 자판기 1종, 배경 1개, 플레이어 1종 | 맵 선택 및 맵 2개 이상 |
| 간식 12종, 희귀도 4단계 | 인벤토리·도감·장비 장착 |
| 장애물 5종, 패턴 11종 | 보스·전투·NPC 대화 |
| 업그레이드 4종×5레벨 | 펫·환생·오프라인 수익 |
| Shift 1–5 자동 진행 | 스테이지 선택·월드 맵 |
| 영문 UI | 다국어 시스템 |
| LocalStorage 저장 | 클라우드 저장·계정 연동 |

# 2. 사용자 경험 및 게임 루프

## 2.1 세션 흐름

![라운드 상태 머신](docs/diagrams/round_state_machine.png)

| 상태 | 허용 입력 | 진입 동작 | 종료 조건 | 불변 조건 |
| --- | --- | --- | --- | --- |
| BOOT | 없음 | 게임 인스턴스 생성, 저장 로드, 최소 텍스처 생성 | 에셋 큐 준비 후 MENU | 입력 금지 |
| MENU | PLAY, Sound, Reduce Motion, Reset | 타이틀과 설정 표시 | PLAY → ROUND_INTRO | 게임 월드 미생성 |
| ROUND_INTRO | 없음 | Seed/Shift/업그레이드 스냅샷 고정, 풀 초기화 | 500 ms → READY | 이전 라운드 이벤트 제거 |
| READY | Primary Down | 플레이어·자판기·차지 안내 표시 | Down → CHARGING | 점프 입력 무시 |
| CHARGING | Hold / Release | 차지 게이지 계산, 1550 ms 자동 릴리즈 | Release → KICK_RESOLVE | Pause 시 차지 취소 |
| KICK_RESOLVE | 없음 | 킥 판정, 아이템 생성, 패턴 배치, 연출 | 850 ms → RUN_ACTIVE | 입력 잠금 |
| RUN_ACTIVE | Tap/Space, Pause | 자동 달리기, 점프, 수집, 충돌, 셔터 | 성공/실패/타임아웃 → ROUND_SETTLE | 종료 이벤트는 1회만 |
| PAUSED | Resume | 모든 타이머·물리 정지 | 3-2-1 후 이전 상태 | CHARGING 복귀는 READY |
| ROUND_SETTLE | 없음 | 성공/실패 연출, 점수 확정, 저장 | ≤1200 ms → RESULT | 추가 충돌 비활성 |
| RESULT | Upgrade / Run Again | 정산·업그레이드 2×2 카드 | 입력 → ROUND_INTRO | 구매는 라운드당 최대 1회 |

## 2.2 라운드 시간 예산

![라운드 시간 예산](docs/diagrams/round_timing.png)

| 구간 | 목표 | 하드 상한 | 비고 |
| --- | --- | --- | --- |
| ROUND_INTRO | 0.50초 | 0.70초 | 풀 초기화와 안내 전환 |
| CHARGING | 0.30–1.20초 | 1.55초 | 하드 상한에서 자동 과충전 릴리즈 |
| KICK_RESOLVE | 0.85초 | 0.90초 | 판정·버스트·패턴 활성화 |
| RUN_ACTIVE | 11–15초 | 18초 | 월드 3120px 이동 |
| ROUND_SETTLE | 0.65–1.00초 | 1.20초 | 충돌 비활성·결과 고정 |
| RESULT 입력 | 사용자 의존 | 제한 없음 | 한 번 입력으로 다음 라운드 |

## 2.3 한 라운드의 정상 시퀀스


1. `ROUND_INTRO`에서 이번 라운드의 `seed`, `shift`, 업그레이드 레벨을 스냅샷으로 고정한다.
2. `READY`에서 플레이어는 자판기 앞에 서고 화면 중앙에 `HOLD`가 표시된다.
3. Primary 입력을 누르면 `CHARGING`으로 전환하고 차지 게이지가 0에서 100%까지 1200ms 동안 선형 증가한다.
4. 입력을 놓거나 1550ms에 도달하면 `KICK_RESOLVE`로 전환한다.
5. 발차기 판정으로 생성 수, 희귀도, 완벽/과충전 여부를 확정한다. 이후에는 해당 라운드 중 재추첨하지 않는다.
6. 스낵을 세그먼트 슬롯에 배치하고 850ms 연출 후 `RUN_ACTIVE`를 시작한다.
7. 플레이어는 자동으로 왼쪽으로 이동한다. 탭/Space는 단일 점프만 발생시킨다.
8. 수집마다 잠재 보상과 무게가 증가하며, 속도가 즉시 재계산된다.
9. `player.x <= EXIT_X`이면 성공, `shutterGap <= 70` 또는 18초 타임아웃이면 실패한다.
10. `ROUND_SETTLE`에서 결과를 정확히 한 번 확정하고 저장한다.
11. `RESULT`에서 업그레이드 카드 또는 RUN AGAIN을 누르면 풀을 재사용해 다음 라운드를 시작한다.


## 2.4 종료 이벤트의 단일성

`endRound(reason)`는 **idempotent**여야 한다. 최초 호출만 상태를 `ROUND_SETTLE`로 변경하고 이후 호출은 무시한다. 출구와 셔터가 같은 프레임에 충돌한 경우 판정 우선순위는 `SUCCESS > SHUTTER > TIMEOUT > INTERNAL_ERROR`다. 성공 트리거가 먼저 충족되면 셔터 충돌 콜백이 뒤이어 호출되어도 결과가 바뀌면 안 된다.

# 3. 입력 명세

| 컨텍스트 | PC | 모바일 | 처리 규칙 |
| --- | --- | --- | --- |
| MENU | Enter / Space / PLAY 클릭 | PLAY 탭 | 한 입력당 1회 |
| READY/CHARGING | Space 또는 마우스 왼쪽 Hold/Release | 화면 비UI 영역 Hold/Release | 키 반복 무시 |
| RUN_ACTIVE | Space 또는 마우스 왼쪽 Down | 화면 비UI 영역 탭 | Down 이벤트만 점프; Up은 무시 |
| RESULT | Enter / R / 버튼 클릭 | 업그레이드 또는 RUN AGAIN 탭 | 구매는 1회 |
| 전역 | M 음소거, P/Esc 일시정지 | 상단 아이콘 | 브라우저 blur는 강제 일시정지 |

## 3.1 입력 통합 인터페이스

키보드, 마우스, 터치를 각각 게임 로직에 연결하지 않는다. `InputSystem`이 다음 의미 이벤트만 방출한다.

```ts
export interface GameInputEvents {
  primaryDown: { source: 'keyboard' | 'mouse' | 'touch'; atMs: number };
  primaryUp: { source: 'keyboard' | 'mouse' | 'touch'; atMs: number };
  pauseRequested: undefined;
  muteRequested: undefined;
}
```

- Space의 `keydown.repeat === true`는 무시한다.
- RUN_ACTIVE 전환 후 150ms 동안 점프 입력을 잠가 발차기 릴리즈/터치 종료가 점프로 연결되지 않게 한다.
- Pointer가 캔버스 밖에서 취소되면 `pointercancel`을 `primaryUp`으로 처리한다.
- 동시에 여러 터치가 발생하면 최초 활성 pointer만 소유권을 갖고, 나머지는 해당 상태가 끝날 때까지 무시한다.
- UI 버튼 영역의 pointer event는 게임플레이 primary 입력으로 전파하지 않는다.

## 3.2 점프 판정


- 지면 또는 `COYOTE_TIME=100ms` 이내이면 즉시 점프한다.
- 공중에서 점프 입력을 받으면 `JUMP_BUFFER=120ms` 동안 예약한다. 그 안에 착지하면 1회 점프한다.
- 이중 점프, 가변 점프 높이, 슬라이드, 대시는 MVP에 없다.
- 점프 중 추가 입력은 예약 1개만 유지하며 스택하지 않는다.
- 일시정지 진입 시 예약 입력과 활성 pointer를 모두 초기화한다.


# 4. 월드 좌표, 카메라, 물리

![월드 레이아웃](docs/diagrams/world_layout.png)

| 항목 | 고정값 | 구현 요구 |
| --- | --- | --- |
| APP_VERSION | 1.0.0 | 문서 및 빌드 버전 |
| LOGICAL_WIDTH | 1280 px | Phaser 논리 해상도 |
| LOGICAL_HEIGHT | 720 px | Phaser 논리 해상도 |
| GROUND_Y | 610 px | 플레이어 발 기준 지면 |
| WORLD_WIDTH | 3600 px | 단일 라운드 월드 폭 |
| EXIT_X | 180 px | 성공 트리거 중심 |
| PLAYER_START_X | 3300 px | 런 시작 위치 |
| MACHINE_X | 3460 px | 자판기 중심 |
| SHUTTER_START_X | 3580 px | 셔터 선두 위치 |
| PLAYER_BODY | 52×96 px | Arcade Body 크기 |
| BASE_RUN_SPEED | 260 px/s | Shoes 0, 무게 0 기준 |
| SHOES_SPEED_PER_LEVEL | +12 px/s | Shoes 레벨당 |
| RUN_SPEED_MIN | 180 px/s | 모든 페널티 적용 후 하한 |
| RUN_SPEED_MAX | 330 px/s | 모든 보너스 적용 후 상한 |
| GRAVITY_Y | 1800 px/s² | Arcade Physics 중력 |
| JUMP_VELOCITY | -640 px/s | 단일 점프 초기 속도 |
| COYOTE_TIME | 100 ms | 지면 이탈 후 점프 허용 |
| JUMP_BUFFER | 120 ms | 착지 직전 입력 예약 |

## 4.1 좌표계

- 모든 게임 수치는 1280×720 논리 픽셀을 기준으로 한다. CSS 실제 픽셀이나 devicePixelRatio로 밸런스를 계산하지 않는다.
- 플레이어와 셔터는 오른쪽에서 왼쪽으로 이동하므로 정상 속도는 코드에서 음수 X velocity로 적용한다. 문서의 속도 표는 절댓값을 표기한다.
- 세그먼트 데이터의 `d`는 세그먼트 오른쪽 경계에서 진행 방향(왼쪽)으로 증가하는 거리다. 변환은 `worldX = segmentRightX - d`다.
- Y 좌표는 화면 상단 0, 하단 720이다. `GROUND_Y=610`은 플레이어 발 위치다.

## 4.2 카메라


- `READY`와 `KICK_RESOLVE`에서는 고정 카메라가 자판기·플레이어·셔터를 한 화면에 보여준다.
- `RUN_ACTIVE` 시작 시 카메라가 플레이어를 추적한다. 플레이어 화면 X는 약 420px에 유지한다.
- 카메라 범위는 `0..WORLD_WIDTH`로 clamp한다.
- 패럴랙스 배경은 원경 0.15, 중경 0.35, 전경 0.65의 scroll factor를 사용한다.
- reduced motion이 꺼져 있을 때만 킥 0.008 강도/180ms, 셔터 임박 0.003 강도/100ms의 흔들림을 허용한다.
- 카메라 흔들림은 판정 좌표에 영향을 주지 않는다.


## 4.3 Arcade Physics 규칙

- 플레이어는 지면과만 물리 충돌한다. 장애물은 sensor overlap으로 처리하고 플레이어를 물리적으로 밀거나 정지시키지 않는다.
- 간식은 RUN_ACTIVE 전까지 collider를 비활성화하고, 활성화 후 플레이어 overlap으로 수집한다.
- 셔터와 출구는 sensor다. 종료 후 모든 sensor callback을 비활성화한다.
- 프레임 독립성을 위해 위치를 직접 `x += value`로 변경하지 않고 velocity와 delta 기반 타이머를 사용한다.
- 물리 업데이트 중 객체를 destroy하지 않는다. 풀로 반환 예약 후 프레임 끝에 비활성화한다.

# 5. 플레이어 시스템

## 5.1 플레이어 데이터

| 속성 | 값 | 비고 |
| --- | --- | --- |
| 스프라이트 기준 | 96×128 px | 최종 아트 또는 procedural texture |
| Arcade Body | 52×96 px | 발 중심 정렬, 좌우 여백 확보 |
| 시작 위치 | x=3300, feetY=610 | KICK_RESOLVE 종료 시 런 포즈 |
| 기본 속도 | 260 px/s | 왼쪽 방향으로 적용 |
| 중력 | 1800 px/s² | 월드 공통 |
| 점프 | -640 px/s | 약 0.71초 체공 |
| 최저/최고 속도 | 180 / 330 px/s | 최종 clamp |

## 5.2 속도 공식

```ts
const baseSpeed = 260 + 12 * shoesLevel;
const capacity = 9 + 2 * bagLevel;
const loadRatio = clamp(totalWeight / capacity, 0, 1);
const penaltyCoefficient = 0.28 - 0.015 * bagLevel;
const weightMultiplier = 1 - penaltyCoefficient * Math.pow(loadRatio, 1.35);
const speed = clamp(baseSpeed * weightMultiplier * stumbleMultiplier, 180, 330);
```

- `totalWeight`가 증가하면 `speed`가 절대로 증가하지 않아야 한다. 단조 감소를 단위 테스트한다.
- Bag이 가득 찬 상태에서도 무게 계수 적용 후 최저 속도 180px/s를 보장한다.
- stumble이 없을 때 `stumbleMultiplier=1`. 새 충돌은 기존보다 강한 페널티일 때만 남은 시간을 교체한다.
- 속도는 매 프레임 계산하지 않고 무게, 업그레이드, stumble 상태가 변할 때만 재계산해 캐시한다.

## 5.3 플레이어 상태

| 상태 | 애니메이션 | 속도 | 입력 |
| --- | --- | --- | --- |
| IDLE | idle | 0 | Hold 시작 가능 |
| CHARGE | charge | 0 | Release 가능 |
| KICK | kick | 0 | 입력 잠금 |
| RUN | run | 공식 결과 | 점프 가능 |
| JUMP | jump | 공식 결과 | 추가 점프 불가 |
| STUMBLE | stumble | 공식×페널티 | 점프 입력 버퍼 허용 |
| SUCCESS | success | 0 | 입력 잠금 |
| CAPTURED | fail | 0 | 입력 잠금 |

## 5.4 애니메이션 최소 프레임

| 애니메이션 | 최소 프레임 | FPS | Loop |
| --- | --- | --- | --- |
| idle | 4 | 6 | 예 |
| charge | 4 | 8 | 예 |
| kick | 6 | 18 | 아니오 |
| run | 6 | 12 | 예 |
| jump | 2 | 6 | 아니오 |
| stumble | 3 | 10 | 아니오 |
| success | 4 | 8 | 아니오 |
| fail | 4 | 8 | 아니오 |

최종 스프라이트가 준비되지 않았을 때 Codex는 Phaser Graphics로 동일한 hitbox와 상태 색을 가진 procedural placeholder를 생성해야 한다. Placeholder라도 모든 MUST 기능과 테스트가 동작해야 한다.

# 6. 발차기 차지 및 자판기 시스템

## 6.1 차지 판정

| 구간 | 정규화 값 | 판정 | 효과 |
| --- | --- | --- | --- |
| 초약 | 0.00–0.249 | WEAK_CLAMP | 유효값 0.25로 clamp |
| 약/보통 | 0.25–0.549 | WEAK | 기본 생성 |
| 좋음 | 0.55–0.849 | GOOD | 생성 수 증가 |
| 완벽 | 0.85–0.95 | PERFECT | 생성 +2, 희귀 보장, 보너스 +10 |
| 강함 | 0.951–1.00 | STRONG | 높은 생성 수, 완벽 보너스 없음 |
| 과충전 | 1.00 이후 350ms | OVERCHARGE | 자동 릴리즈, 유효값 0.70, 생성 -1, 초기 stumble 350ms |

차지 게이지는 선형 증가한다. ping-pong, 랜덤 속도, 가속 곡선은 사용하지 않는다. 완벽 구간은 색뿐 아니라 별 아이콘과 `PERFECT` 텍스트로 표시한다.

## 6.2 생성 수 공식

```ts
let count = 6 + Math.round(effectiveCharge * 4) + kickLevel;
if (rating === 'PERFECT') count += 2;
if (rating === 'OVERCHARGE') count -= 1;
count = clamp(count, 6, 14);
```

## 6.3 킥 연출 타임라인

| 릴리즈 기준 | 이벤트 |
| --- | --- |
| 0ms | KICK 상태 진입, 입력 잠금 |
| 80ms | 발-자판기 충돌 프레임 |
| 80–140ms | reduced motion이 아닐 때 hit-stop 60ms |
| 120ms | 킥 SFX, 자판기 recoil, 경광등 점등, 셔터 경보 준비 |
| 150ms | 스낵 burst particle 및 목표 슬롯 이동 tween 시작 |
| 650ms | 모든 스낵이 목표 위치에 도착; collider는 아직 비활성 |
| 700ms | 플레이어 run 준비 포즈, 카메라 follow 준비 |
| 850ms | RUN_ACTIVE, 스낵 collider/셔터/입력 활성 |

## 6.4 자판기 요구사항

- 상태는 `idle`, `charging`, `hit`, `empty` 네 가지다.
- 킥은 라운드당 정확히 1회다. KICK_RESOLVE 이후 자판기 입력을 제거한다.
- 자판기 외형 스킨은 MVP 로직과 무관하며 MAY다. 스킨 데이터가 없어도 기본 색상 1종으로 완성된다.
- 스낵 랜덤 결과는 impact 시점에 한 번 확정하고 애니메이션 중 다시 생성하지 않는다.

# 7. 스낵 생성·희귀도·수집

## 7.1 스낵 카탈로그

| ID | 표시명 | 희귀도 | 기본 가치 | 무게 | 허용 슬롯 | 역할 |
| --- | --- | --- | --- | --- | --- | --- |
| gum_pack | Gum Pack | COMMON | 4 | 0.3 | ground/low | 작고 가벼운 기본 보상 |
| cola_can | Cola Can | COMMON | 5 | 0.7 | ground/low | 표준 수집물 |
| chips_bag | Chips Bag | COMMON | 6 | 0.8 | ground/low | 표준 수집물 |
| choco_bar | Choco Bar | COMMON | 7 | 0.6 | ground/low | 가치 대비 가벼움 |
| cookie_box | Cookie Box | COMMON | 8 | 1.0 | ground | 일반 중 가장 무거움 |
| energy_can | Energy Can | RARE | 14 | 1.1 | low/high | 레어 시작점 |
| donut_box | Donut Box | RARE | 16 | 1.4 | low/high | 균형형 레어 |
| icecream_cup | Ice Cream Cup | RARE | 18 | 1.2 | high | 점프 유도 |
| golden_chips | Golden Chips | EPIC | 35 | 1.8 | high/premium | 고가치 위험 보상 |
| mystery_snack | Mystery Snack | EPIC | 45 | 2.2 | high/premium | 에픽 최고 가치 |
| diamond_soda | Diamond Soda | LEGENDARY | 90 | 3.0 | premium | 전설 기본 |
| jackpot_crate | Jackpot Crate | LEGENDARY | 120 | 4.0 | premium | 최대 가치·최대 무게 |

## 7.2 희귀도 가중치

| Luck 레벨 | COMMON | RARE | EPIC | LEGENDARY |
| --- | --- | --- | --- | --- |
| 0 | 82 | 16 | 2 | 0 |
| 1 | 75 | 21 | 4 | 0 |
| 2 | 68 | 24 | 7 | 1 |
| 3 | 60 | 28 | 10 | 2 |
| 4 | 52 | 32 | 13 | 3 |


가중치 추첨 뒤 Shift 게이트를 적용한다. 금지된 희귀도가 나오면 그 가중치를 바로 아래 허용 희귀도로 합산한 뒤 다시 추첨한다. 단순히 금지 결과를 COMMON으로 치환하면 Luck 업그레이드 가치가 왜곡되므로 금지한다.

- Shift 1: EPIC/LEGENDARY 금지, RARE 최대 2개.
- Shift 2: EPIC 최대 1개, LEGENDARY 금지.
- Shift 3: EPIC 최대 2개, LEGENDARY 금지.
- Shift 4: LEGENDARY 최대 1개.
- Shift 5: LEGENDARY 최대 1개. Luck 4에서만 최대 2개.
- PERFECT 보장: Shift 1–2는 최소 RARE 1개, Shift 3–5는 최소 EPIC 1개. 기존 결과 중 가장 낮은 희귀도 하나를 교체한다.


## 7.3 슬롯 배치 규칙

- 먼저 패턴이 제공하는 `premium`, `high`, `low`, `ground` 슬롯을 수집한다.
- LEGENDARY와 EPIC은 premium/high에 우선 배치한다. RARE는 high/low, COMMON은 모든 슬롯에 배치할 수 있다.
- 동일 X 좌표에 2개 이상 겹치지 않는다. 중심 간 최소 간격은 58px다.
- 모든 생성 아이템은 출구보다 오른쪽, 플레이어 시작점보다 왼쪽에 있어야 한다.
- 슬롯보다 생성 수가 많으면 CLEAR 세그먼트에 90px 이상 간격으로 ground 슬롯을 추가한다.
- 생성 수가 슬롯보다 적으면 낮은 우선순위 COMMON 슬롯부터 비운다.
- 첫 라운드는 첫 2세그먼트 안에 RARE 1개가 보이도록 강제한다.

## 7.4 수집 처리


수집 overlap 시 `Snack.collect()`는 상태를 `ACTIVE → COLLECTED`로 원자적으로 변경한다. 이미 COLLECTED/POOLED인 객체는 무시한다. Bag 용량을 초과하는 경우 수집하지 않고 400ms 동안 `BAG FULL` 팝업과 반발 tween을 표시한다. 용량 초과 아이템은 800ms 쿨다운 후 다시 시도할 수 있지만, 동일 프레임 반복 callback은 막는다.

수집 성공 시 다음 순서로 처리한다.

1. 현재 콤보를 계산한다.
2. `awardedValue = round(baseValue × comboMultiplier)`를 아이템 인스턴스에 저장한다.
3. 수집 목록에 인스턴스 ID, 무게, awardedValue를 push한다.
4. 잠재 가치와 총 무게를 갱신한다.
5. 플레이어 속도를 재계산한다.
6. HUD와 수집 팝업을 갱신한다.
7. 객체를 풀에 반환한다.


# 8. 무게·가방·욕심 리스크

## 8.1 가방 용량

| Bag 레벨 | 용량 | 무게 계수 | 가득 찬 상태의 무게 배율 |
| --- | --- | --- | --- |
| 0 | 9.0 | 0.280 | 0.720 |
| 1 | 11.0 | 0.265 | 0.735 |
| 2 | 13.0 | 0.250 | 0.750 |
| 3 | 15.0 | 0.235 | 0.765 |
| 4 | 17.0 | 0.220 | 0.780 |

## 8.2 UX 규칙

- 무게 바는 `현재 무게 / 용량`을 숫자와 막대로 동시에 표시한다.
- 0–59%는 일반, 60–84%는 주의, 85–100%는 위험 상태다. 색 외에도 가방 아이콘의 단계가 변한다.
- 60% 이상에서 가방 스프라이트가 커지고, 85% 이상에서 발소리 간격과 호흡 SFX가 변한다.
- 위험 상태 진입 시 한 번만 `HEAVY! SPEED DOWN`을 표시한다.
- 용량 초과는 실패가 아니라 수집 거절이다. MVP에는 가방 파손/과적 즉사 규칙이 없다.

## 8.3 단조성 테스트

동일 업그레이드에서 무게 0.0부터 capacity까지 0.1 간격으로 계산했을 때 속도가 한 번이라도 증가하면 테스트 실패다. Bag 레벨이 증가했을 때 동일 절대 무게에서 속도가 감소해도 실패다.

# 9. 셔터 위협 시스템

## 9.1 이동 공식

```ts
const elapsedSec = runElapsedMs / 1000;
const shutterSpeed = Math.min(shift.startSpeed + shift.acceleration * elapsedSec, shift.maxSpeed);
shutter.setVelocityX(-shutterSpeed);
const shutterGap = shutter.x - player.x;
```

## 9.2 Shift별 수치

| Shift | 시작 속도 | 가속도 px/s² | 최대 속도 | 패턴 난도 | 목표 장애물 수 | 희귀 제한 | 경험 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 190 | 4.0 | 265 | 0–1 | 4 | EPIC/LEGENDARY 금지 | 첫 성공 보장에 가까운 학습 |
| 2 | 205 | 4.5 | 280 | 0–2 | 5 | EPIC 최대 1 | 무게와 점프 타이밍 학습 |
| 3 | 215 | 5.0 | 295 | 0–2 | 6 | EPIC 최대 2, LEGENDARY 금지 | 중간 압박 |
| 4 | 225 | 5.5 | 310 | 0–3 | 7 | LEGENDARY 최대 1 | 업그레이드 필요 |
| 5 | 235 | 6.5 | 325 | 0–3 | 8 | LEGENDARY 최대 1(행운 4는 2) | 숙련·최고점 |

## 9.3 접근 경고

| Gap | 상태 | 시각 | 오디오 |
| --- | --- | --- | --- |
| >600 | SAFE | 일반 HUD | 기본 경보 저음 |
| 360–600 | CAUTION | 하단 바 노랑, 셔터 미세 확대 | 1.2초 간격 펄스 |
| 200–359 | DANGER | 주황 테두리, `MOVE!` 1회 | 0.7초 간격 펄스 |
| 71–199 | CRITICAL | 붉은 테두리, reduced motion 외 미세 흔들림 | 0.35초 간격 펄스 |
| ≤70 | CAPTURE | 즉시 실패 | 셔터 slam |

- 셔터 경고는 현재 카메라에 셔터가 보이지 않아도 하단 proximity bar로 항상 읽혀야 한다.
- 셔터의 sprite 폭과 collision threshold를 혼용하지 않는다. 실패 판정은 논리 gap 70px로 고정한다.
- 일시정지 중 elapsedSec는 증가하지 않는다.
- RUN_ACTIVE 시작 전 셔터는 정지한다. 킥 impact와 경광등은 보이지만 이동은 850ms 시점부터다.

# 10. 장애물 및 충돌 페널티

## 10.1 장애물 카탈로그

| ID | 표시명 | 센서 크기 | 등급 | 속도 페널티 | 수집물 드롭 | 비고 |
| --- | --- | --- | --- | --- | --- | --- |
| can | Can | 48×30 | MINOR | 220 ms × 0.75 | 드롭 없음 | 사용 후 비활성 |
| puddle | Puddle | 110×18 sensor | MINOR | 350 ms × 0.65 | 드롭 없음 | 공중이면 무시 |
| box | Box | 82×72 | MAJOR | 450 ms × 0.50 | 최근 수집물 1개 | 물리적으로 막지 않음 |
| sign | Wet Floor Sign | 64×96 | MAJOR | 500 ms × 0.45 | 최근 수집물 1개 | 물리적으로 막지 않음 |
| cart | Shopping Cart | 108×92 | MAJOR | 650 ms × 0.35 | 최근 수집물 최대 2개 | 가장 강한 페널티 |

## 10.2 충돌 공통 규칙


- 장애물은 플레이어를 밀어내거나 X 위치를 변경하지 않는다.
- 충돌 시 해당 obstacle 인스턴스를 즉시 `TRIGGERED`로 바꾸고 collider를 비활성화한다.
- 플레이어가 700ms 무적이면 새 충돌을 무시한다.
- MAJOR 충돌은 수집 목록의 마지막 항목부터 제거한다. 제거된 항목의 `awardedValue`와 무게를 정확히 차감한다.
- 드롭 연출용 스프라이트는 재수집할 수 없는 particle이다.
- 충돌은 콤보를 즉시 0으로 초기화한다.
- stumble 중에도 플레이어는 최소 180px/s로 계속 전진하며, 점프 버퍼 입력은 허용한다.


## 10.3 중복 콜백 방지

Arcade overlap 콜백이 한 프레임에 여러 번 발생할 수 있으므로 obstacle과 snack 모두 상태 플래그로 원자적 처리한다. 단순히 collider를 나중에 destroy하는 방식만 사용하면 안 된다.

# 11. 세그먼트 패턴 및 Seed 랜덤

## 11.1 세그먼트 구조


월드는 420px 길이의 플레이 구간 7개로 구성한다. 오른쪽에서 왼쪽 순서로 세그먼트의 오른쪽 경계는 3300, 2880, 2460, 2040, 1620, 1200, 780이다. 마지막 세그먼트의 왼쪽 경계 360에서 출구 180까지는 안전한 마감 구간이다.

첫 세그먼트는 항상 난도 0 또는 1이다. 마지막 220px에는 장애물을 두지 않는다. 모든 패턴은 최소 속도 180px/s와 최대 속도 330px/s에서 테스트해야 한다.


## 11.2 패턴 카탈로그

| 패턴 ID | 난도 | 장애물(d) | 수집 슬롯(d/y) | 허용 |
| --- | --- | --- | --- | --- |
| P00_CLEAR | 0 | 없음 | snack: d=120 ground; d=250 low | 첫 세그먼트 허용 |
| P01_SINGLE_CAN | 1 | can d=230 | snack d=110 ground; d=230 high; d=340 ground | Shift 1+ |
| P02_SINGLE_BOX | 1 | box d=240 | snack d=170 low; d=240 high; d=310 low | Shift 1+ |
| P03_PUDDLE_ARC | 1 | puddle d=190 | snack d=135 low; d=195 high; d=255 low | Shift 1+ |
| P04_SIGN_REWARD | 2 | sign d=245 | snack d=130 ground; d=245 premium; d=340 ground | Shift 2+ |
| P05_CART_JUMP | 2 | cart d=235 | snack d=165 low; d=235 premium; d=335 ground | Shift 2+ |
| P06_DOUBLE_CAN | 2 | can d=150, d=330 | snack d=150 high; d=240 ground; d=330 high | Shift 2+ |
| P07_BOX_PUDDLE | 3 | box d=110; puddle d=360 | snack d=110 high; d=235 ground; d=360 high | Shift 4+; 2회 점프 가능 간격 |
| P08_HIGH_VALUE_ARC | 2 | 없음 | common d=130 ground,d=220 ground,d=310 ground; premium d=220 high | 점프 시 고가치, 지상 시 다수 일반 |
| P09_PUDDLE_CART | 3 | puddle d=135; cart d=365 | snack d=135 high; d=250 ground; d=365 high | Shift 4+ |
| P10_GOLDEN_GATE | 3 | sign d=190 | premium d=190 high; snack d=320 ground | Shift 5 전용 보상 세그먼트 |

## 11.3 선택 알고리즘


1. 라운드 Seed로 `SeededRng`를 생성한다.
2. Shift가 허용하는 난도 상한과 목표 장애물 수를 읽는다.
3. 세그먼트 0은 P00/P01/P02/P03 중 선택한다.
4. 나머지 세그먼트는 허용 패턴을 seeded shuffle한 뒤 순서대로 선택한다.
5. 같은 패턴 연속 금지, 난도 3 연속 금지, 전체에 난도 0–1 패턴 최소 1개를 강제한다.
6. 목표 장애물 수 ±1 범위에 들어오지 않으면 최대 50회 재시도한다.
7. 50회 실패 시 Shift별 안전 fallback 배열을 사용한다.


## 11.4 Fallback 배열

| Shift | 패턴 순서 |
| --- | --- |
| 1 | P00, P01, P02, P03, P00, P01, P02 |
| 2 | P01, P04, P00, P03, P05, P01, P02 |
| 3 | P01, P05, P03, P06, P00, P04, P02 |
| 4 | P02, P07, P00, P05, P09, P01, P04 |
| 5 | P01, P07, P10, P03, P09, P08, P05 |

## 11.5 Seed 규칙

- `seed = hash32(`${installId}:${roundIndex}:${shift}`)`를 기본으로 한다.
- `installId`는 최초 실행 시 로컬에서 생성한 8자리 hex이며 외부로 전송하지 않는다.
- `?seed=12345`가 있으면 해당 라운드 Seed를 강제하고 roundIndex를 무시한다.
- 디버그 HUD에 Seed와 패턴 배열을 표시한다.
- 모든 랜덤 추첨, 셔플, 변형은 동일 RNG 인스턴스를 순서대로 사용한다.

# 12. 점수, 콤보, 정산

## 12.1 콤보

| 연속 수집 수 | 배율 |
| --- | --- |
| 1 | 1.00 |
| 2 | 1.10 |
| 3 | 1.20 |
| 4 | 1.30 |
| 5 이상 | 1.40 |

- 마지막 수집 후 900ms를 넘기면 콤보를 0으로 리셋한다.
- 장애물 충돌 시 즉시 0으로 리셋한다.
- 각 아이템은 수집 당시 배율을 적용한 `awardedValue`를 보존한다.
- HUD는 현재 콤보가 2 이상일 때만 `x1.1` 형식으로 표시한다.

## 12.2 탈출 배율

| 출구 도달 시 shutterGap | Escape 배율 |
| --- | --- |
| ≥600 | 1.25 |
| 350–599 | 1.15 |
| 150–349 | 1.05 |
| <150 | 1.00 |

## 12.3 정산 공식

```ts
const kickBonus = kickRating === 'PERFECT' ? 10 : 0;
const firstWinBonus = !save.stats.hasWonOnce && success ? 25 : 0;
const coinsEarned = success
  ? Math.floor(potentialValue * escapeMultiplier) + kickBonus + firstWinBonus
  : Math.floor(potentialValue * 0.20);
```

- 실패 시에도 20%를 지급해 완전한 정체를 방지한다.
- bestScore는 성공 라운드의 coinsEarned로만 갱신한다.
- 코인은 0 미만이 될 수 없고 정수다.
- 결과가 확정된 뒤 화면 연출이 진행되더라도 값이 다시 계산되면 안 된다.

# 13. 업그레이드 및 진행

## 13.1 업그레이드 표

| 표시명 | ID | 비용 | 효과 | 레벨 |
| --- | --- | --- | --- | --- |
| Kick Power | kick | 0→1: 40 / 1→2: 90 / 2→3: 190 / 3→4: 380 | 발차기 생성 수 +1/레벨 | 최대 4 |
| Shoes | shoes | 45 / 100 / 210 / 420 | 기본 속도 +12 px/s/레벨 | 최대 4 |
| Luck | luck | 55 / 120 / 250 / 500 | 희귀도 가중치 테이블 변경 | 최대 4 |
| Bag | bag | 40 / 95 / 200 / 400 | 용량 +2.0, 무게 계수 -0.015/레벨 | 최대 4 |

## 13.2 구매 규칙


- 레벨은 0–4다. 4에서 MAX이며 추가 구매를 거부한다.
- 결과 화면에서 라운드당 최대 1개만 구매할 수 있다.
- 카드 탭 시 코인 검증 → 차감 → 레벨 증가 → 저장 → 400ms 후 다음 라운드 자동 시작 순서다.
- 코인이 부족한 카드는 disabled 상태이며 탭 이벤트를 발생시키지 않는다.
- RUN AGAIN을 누르면 구매 없이 다음 라운드로 간다.
- 구매 중복 방지를 위해 최초 유효 입력 후 모든 결과 버튼을 즉시 잠근다.


## 13.3 추천 카드


추천은 밸런스에 영향을 주지 않는 UI 강조다. 다음 우선순위를 사용한다.

1. 셔터 실패이고 Shoes가 MAX가 아니면 Shoes.
2. 해당 라운드 `bagFullCount >= 1`이고 Bag이 MAX가 아니면 Bag.
3. PERFECT가 아니었고 Kick Power가 MAX가 아니면 Kick Power.
4. RARE 이상 수집이 0개이고 Luck이 MAX가 아니면 Luck.
5. 위 조건이 없으면 구매 가능한 카드 중 가장 싼 항목.

추천 항목이 구매 불가하면 다음 구매 가능한 항목으로 넘어간다.


## 13.4 Shift 진행

`currentShift = min(5, 1 + totalWins)`로 계산한다. 첫 성공 후 Shift 2, 네 번째 성공 후 Shift 5다. 실패는 Shift를 낮추지 않는다. Shift 5 도달 후에는 5에서 계속 새 Seed를 사용한다.

# 14. HUD, 결과 화면, 튜토리얼

![HUD 와이어프레임](docs/diagrams/hud_wireframe.png)

## 14.1 HUD 우선순위

| 우선순위 | 요소 | 위치 | 갱신 |
| --- | --- | --- | --- |
| 1 | Potential Value | 좌상단 | 수집/드롭 시 |
| 1 | Load bar 및 수치 | 상단 중앙 | 무게 변동 시 |
| 1 | Shutter proximity bar | 하단 중앙 | 매 프레임 |
| 2 | Shift / Best | 우상단 | 라운드 시작 |
| 2 | Combo | 플레이어 위 | 콤보 2+일 때 |
| 3 | Tutorial text | 상황 오브젝트 근처 | 첫 세션만 |

## 14.2 레이아웃 수치

| 요소 | 논리 좌표/크기 |
| --- | --- |
| Potential panel | x=40,y=30,w=250,h=80 |
| Load panel | x=390,y=30,w=500,h=90 |
| Shift/Best panel | x=990,y=30,w=250,h=80 |
| Proximity bar | x=260,y=640,w=760,h=50 |
| Pause/Mute buttons | 우상단 safe area, 각 64×64 |
| Result overlay | 중앙 w=1040,h=610, 2×2 업그레이드 카드 |

## 14.3 결과 화면

| 성공 | 실패 |
| --- | --- |
| 문구 `ESCAPED!` | 문구 `CAUGHT!` 또는 `TOO SLOW!` |
| Potential→배율→Banked 순서 카운트업 | 20% consolation 표시 |
| 새 기록이면 `NEW BEST` | bestScore 변경 없음 |
| 업그레이드 4카드 + RUN AGAIN | 동일 |

## 14.4 첫 세션 튜토리얼


튜토리얼은 별도 씬이 아니다.

1. READY: 자판기 위 `HOLD` 펄스.
2. CHARGING 300ms 후: 게이지 위 `RELEASE IN GREEN`.
3. RUN_ACTIVE 첫 150ms 입력 잠금 종료 후: 플레이어 앞 `TAP TO JUMP`.
4. 세 번째 수집 후: Load bar 아래 `MORE SNACKS = MORE WEIGHT` 1.8초.
5. 첫 결과: 추천 카드에 `UPGRADE` 화살표.
6. 성공/실패와 무관하게 첫 RESULT 진입 시 `tutorial.completed=true`로 저장.

튜토리얼 문구는 게임 진행을 멈추지 않는다. 첫 Shift의 셔터와 패턴이 충분히 쉬워야 한다.


## 14.5 일시정지와 화면 회전

- 브라우저 blur, visibility hidden, P/Esc, 세로 화면 진입 시 PAUSED.
- CHARGING 중 pause되면 charge를 취소하고 resume 시 READY로 돌아간다.
- RUN_ACTIVE 중 resume은 3-2-1 카운트다운 후 같은 물리 상태에서 재개한다.
- 세로 화면에서는 `ROTATE DEVICE` DOM 오버레이를 표시하고 게임 타이머를 정지한다.
- PAUSED 중 오디오 루프는 pause하고 resume 시 재개한다.

# 15. 시각, 연출, 오디오

## 15.1 아트 방향

- 밝고 과장된 편의점 색면, 굵은 실루엣, 읽기 쉬운 사각 패키지.
- Roblox 캐릭터 비율과 UI 프레임을 모사하지 않는다.
- 배경은 원경/중경/전경 3단 패럴랙스. 플레이 장애물과 유사한 대비의 장식물은 금지한다.
- 희귀도는 색 + 아이콘 형태를 함께 사용한다: COMMON 원, RARE 다이아몬드, EPIC 별, LEGENDARY 왕관.

| 희귀도 | 권장 색 | 테두리 | 수집 연출 |
| --- | --- | --- | --- |
| COMMON | #A6A6A6 | 1px | 작은 pop |
| RARE | #4F81BD | 2px glow | 파란 링 |
| EPIC | #7030A0 | 3px glow | 별 particle |
| LEGENDARY | #F2C811 | 4px + crown | 짧은 hit-stop·금빛 burst |

## 15.2 에셋 최소 규격

| 에셋 | 권장 크기 | 형식 | 수량 |
| --- | --- | --- | --- |
| Player sheet | 768×1024 이하 | PNG/WebP alpha | 1 |
| Vending machine | 192×256 | PNG/WebP | 1 |
| Snack | 48×48 | atlas 또는 개별 WebP | 12 |
| Obstacle | 64–128px 범위 | atlas | 5 |
| Background layer | 2048×720 tileable | WebP | 3 |
| UI icon | 64×64 | SVG 또는 PNG | 10 이하 |

## 15.3 오디오 큐

| ID | 시점 | 길이/루프 | 볼륨 |
| --- | --- | --- | --- |
| charge_loop | CHARGING | loop, pitch 0.9→1.25 | 0.35 |
| perfect_ding | PERFECT 판정 | ≤0.5s | 0.65 |
| kick_hit | impact 120ms | ≤0.4s | 0.85 |
| alarm_loop | RUN_ACTIVE | loop | 0.25 |
| jump | 점프 | ≤0.25s | 0.45 |
| collect_common/rare/epic/legendary | 수집 | ≤0.45s | 0.45–0.75 |
| stumble | 장애물 | ≤0.5s | 0.60 |
| shutter_pulse | 경고 | one-shot | 0.40 |
| success | 탈출 | ≤0.8s | 0.70 |
| fail_slam | 포획 | ≤0.8s | 0.85 |
| ui_click | 버튼 | ≤0.2s | 0.35 |

- 오디오는 첫 사용자 gesture 이후 unlock한다.
- 배경 음악은 MVP에 없다. 경보 루프와 효과음만 사용한다.
- 동시 재생 voice는 12개 이하. COMMON 수집음은 60ms rate limit을 둔다.
- 모든 오디오는 직접 제작 또는 상업 사용 가능 라이선스만 사용하고 출처를 `ASSET_LICENSES.md`에 기록한다.

## 15.4 Reduced Motion

설정이 켜지면 카메라 흔들림, 화면 flash, 60ms hit-stop을 비활성화하고 particle 수를 50%로 줄인다. 판정 시간과 물리 수치는 바꾸지 않는다.

# 16. 기술 스택 및 의존성

## 16.1 고정 스택

| 도구 | 버전 | 결정 |
| --- | --- | --- |
| Node.js | 24.19.0 LTS | 개발·CI 런타임 |
| Phaser | 3.90.0 | 성숙한 Scene/Arcade Physics 예제 호환성을 위해 고정 |
| Vite | 8.2.1 | 정적 웹 빌드 |
| TypeScript | 7.0.2 | strict 모드 |
| Vitest | 4.1.10 | 순수 로직 단위 테스트 |
| Playwright Test | 1.62.1 | 브라우저 스모크/E2E |
| Prettier | 3.9.6 | 포맷 검사 |

최신 Phaser 4가 아닌 3.90.0을 선택하는 것은 의도된 결정이다. 대회용 단기 구현에서는 신규 렌더러 기능보다 기존 Arcade Physics 자료와 Codex의 코드 패턴 호환성을 우선한다. Codex는 임의로 Phaser 4로 업그레이드하지 않는다.

## 16.2 package.json 기준

```json
{
  "name": "kick-the-machine",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "engines": { "node": "24.x" },
  "scripts": {
    "dev": "vite --host 0.0.0.0",
    "typecheck": "tsc --noEmit",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "build": "npm run typecheck && vite build",
    "preview": "vite preview --host 0.0.0.0",
    "check": "npm run typecheck && npm run format:check && npm run test && npm run build"
  },
  "dependencies": { "phaser": "3.90.0" },
  "devDependencies": {
    "@playwright/test": "1.62.1",
    "prettier": "3.9.6",
    "typescript": "7.0.2",
    "vite": "8.2.1",
    "vitest": "4.1.10"
  }
}
```

- `package-lock.json`을 MUST 커밋한다.
- 새 dependency는 명세에 없는 기능에 필요하다는 이유로 추가하면 안 된다. 추가 시 `DECISIONS.md`에 필요성과 대안 검토를 기록한다.
- CSS/HTML은 부트, canvas container, rotate/error overlay에만 사용한다.

# 17. 소프트웨어 아키텍처

![시스템 아키텍처](docs/diagrams/system_architecture.png)

## 17.1 원칙

- ECS, DI 컨테이너, Redux, 복잡한 플러그인 시스템을 도입하지 않는다.
- Phaser Scene은 orchestration을 담당하고 계산 로직은 순수 TypeScript 모듈로 분리한다.
- RoundStateMachine이 상태 전이의 단일 소유자다. 각 시스템이 직접 Scene을 전환하면 안 된다.
- 데이터는 `.ts` 상수와 `satisfies`로 타입 검증한다. 런타임 JSON fetch는 사용하지 않는다.
- 게임플레이 random은 SeededRng, 시간은 Scene clock을 주입받아 테스트 가능하게 한다.

## 17.2 디렉터리 구조

```text
src/
  main.ts
  app/
    createGame.ts
    GameSession.ts
    buildInfo.ts
  scenes/
    BootScene.ts
    MenuScene.ts
    GameScene.ts
  core/
    RoundStateMachine.ts
    SeededRng.ts
    TypedEventBus.ts
    clock.ts
    invariant.ts
  entities/
    Player.ts
    VendingMachine.ts
    Shutter.ts
    Snack.ts
    Obstacle.ts
  systems/
    InputSystem.ts
    KickSystem.ts
    PlayerController.ts
    PatternSpawner.ts
    CollisionResolver.ts
    ScoreWeightSystem.ts
    ShutterSystem.ts
    UpgradeSystem.ts
    SaveSystem.ts
    AudioJuiceSystem.ts
    TutorialSystem.ts
  data/
    constants.ts
    snacks.ts
    upgrades.ts
    shifts.ts
    patterns.ts
  ui/
    Hud.ts
    ChargeMeter.ts
    ResultOverlay.ts
    PauseOverlay.ts
    RotateOverlay.ts
  types/
    game.ts
    save.ts
    events.ts
  utils/
    math.ts
    hash.ts
    collections.ts
  styles/
    main.css
  tests/
    unit/
    integration/
e2e/
  round.spec.ts
scripts/
  balance-sim.ts
public/assets/
AGENTS.md
CODEX_TASKS.md
CODEX_LOG.md
CHANGELOG.md
DECISIONS.md
ASSET_LICENSES.md
```

## 17.3 책임 경계

| 모듈 | 책임 | 하면 안 되는 일 |
| --- | --- | --- |
| GameScene | 시스템 생성, state enter/exit 연결, update 호출 | 점수·희귀도 수식 직접 구현 |
| RoundStateMachine | 허용 전이, enter/exit hook, 종료 단일성 | Phaser 객체 생성 |
| KickSystem | 차지, 판정, 생성 수 | 패턴 선택·저장 |
| PatternSpawner | Seed 패턴/슬롯/풀 활성화 | 점수 계산 |
| PlayerController | 이동·점프·stumble·속도 캐시 | 코인 저장 |
| ScoreWeightSystem | 수집 목록, 무게, 콤보, 정산 | 물리 body 조작 |
| ShutterSystem | 속도·gap·경고 단계 | 결과 UI |
| SaveSystem | 검증·마이그레이션·쓰기 | 게임 밸런스 결정 |
| UI classes | 표시와 입력 전달 | 도메인 상태 직접 변경 |

# 18. 타입 및 계약

## 18.1 핵심 타입

```ts
export type RoundState =
  | 'BOOT' | 'MENU' | 'ROUND_INTRO' | 'READY' | 'CHARGING'
  | 'KICK_RESOLVE' | 'RUN_ACTIVE' | 'PAUSED' | 'ROUND_SETTLE' | 'RESULT';

export type EndReason = 'SUCCESS' | 'SHUTTER' | 'TIMEOUT' | 'INTERNAL_ERROR';
export type Rarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
export type KickRating = 'WEAK' | 'GOOD' | 'PERFECT' | 'STRONG' | 'OVERCHARGE';

export interface RoundSnapshot {
  roundIndex: number;
  seed: number;
  shift: 1 | 2 | 3 | 4 | 5;
  upgrades: Readonly<UpgradeLevels>;
  tutorialEnabled: boolean;
}

export interface CollectedSnackRecord {
  instanceId: string;
  snackId: SnackId;
  rarity: Rarity;
  weight: number;
  awardedValue: number;
  collectedAtMs: number;
}

export interface RoundResult {
  reason: EndReason;
  success: boolean;
  seed: number;
  shift: number;
  kickRating: KickRating;
  runTimeMs: number;
  potentialValue: number;
  escapeMultiplier: number;
  coinsEarned: number;
  totalWeight: number;
  collectedCount: number;
  rarityCounts: Record<Rarity, number>;
  obstacleHits: number;
  bagFullCount: number;
  shutterGapAtEnd: number;
}
```

## 18.2 이벤트 맵

| 이벤트 | Payload | 발행자 | 구독자 |
| --- | --- | --- | --- |
| ROUND_STATE_CHANGED | {from,to} | RoundStateMachine | GameScene, UI, Audio |
| CHARGE_UPDATED | {normalized,ratingPreview} | KickSystem | ChargeMeter, Audio |
| KICK_RESOLVED | {rating,count,seed} | KickSystem | Spawner, Audio |
| RUN_STARTED | {atMs} | GameScene | Player, Shutter, HUD |
| SNACK_COLLECTED | {record,totalWeight,potentialValue} | ScoreWeightSystem | HUD, Audio |
| BAG_FULL | {snackId,count} | ScoreWeightSystem | HUD, Tutorial |
| PLAYER_HIT | {obstacleId,severity,dropped} | CollisionResolver | Player, HUD, Audio |
| SHUTTER_PROXIMITY | {gap,stage} | ShutterSystem | HUD, Audio, Juice |
| ROUND_ENDED | RoundResult | GameScene | ResultOverlay, SaveSystem |
| UPGRADE_PURCHASED | {id,from,to,cost} | UpgradeSystem | SaveSystem, ResultOverlay |
| SETTINGS_CHANGED | Settings | GameSession | Audio, Juice, UI |

이벤트 payload는 immutable로 취급한다. 이벤트 구독은 Scene shutdown에서 반드시 해제한다. 동일 Scene 재시작 후 listener 수가 증가하면 메모리 누수 테스트 실패다.

## 18.3 상태 전이 가드

```ts
const allowed: Record<RoundState, readonly RoundState[]> = {
  BOOT: ['MENU'],
  MENU: ['ROUND_INTRO'],
  ROUND_INTRO: ['READY'],
  READY: ['CHARGING', 'PAUSED'],
  CHARGING: ['KICK_RESOLVE', 'PAUSED'],
  KICK_RESOLVE: ['RUN_ACTIVE', 'PAUSED'],
  RUN_ACTIVE: ['ROUND_SETTLE', 'PAUSED'],
  PAUSED: ['READY', 'KICK_RESOLVE', 'RUN_ACTIVE'],
  ROUND_SETTLE: ['RESULT'],
  RESULT: ['ROUND_INTRO'],
};
```

허용되지 않은 전이는 개발 빌드에서 throw, 프로덕션에서 오류 로그 후 무시한다. 프로덕션 오류가 사용자 진행을 막으면 `INTERNAL_ERROR` 결과와 Reload 버튼을 표시한다.

# 19. 저장, 마이그레이션, 통계

## 19.1 LocalStorage 키와 스키마

키는 `ktm.save.v1`로 고정한다.

```ts
export interface SaveDataV1 {
  version: 1;
  installId: string;
  coins: number;
  upgrades: { kick: number; shoes: number; luck: number; bag: number };
  stats: {
    runs: number; wins: number; failures: number;
    bestScore: number; bestCoins: number; totalCollected: number;
    totalPlayMs: number; hasWonOnce: boolean; lastSeed: number | null;
  };
  settings: { soundEnabled: boolean; reducedMotion: boolean };
  tutorial: { completed: boolean };
}
```

## 19.2 검증 규칙

- coins와 통계는 finite, 정수, 0 이상으로 clamp한다.
- 업그레이드는 정수 0–4로 clamp한다.
- installId가 `[0-9a-f]{8}`를 만족하지 않으면 새로 생성한다.
- 알 수 없는 필드는 무시한다. 필수 필드가 없으면 기본값을 채운다.
- JSON parse 실패 시 원문을 `ktm.save.corrupt.latest`에 한 번 보관하고 기본 저장으로 복구한다.
- 쓰기 실패(스토리지 차단/용량)는 메모리 저장으로 계속 플레이하고 비차단 toast를 1회 표시한다.

## 19.3 저장 시점

| 시점 | 저장 항목 |
| --- | --- |
| ROUND_SETTLE 결과 확정 | coins, stats, lastSeed, tutorial |
| 업그레이드 구매 | coins, upgrades |
| 설정 변경 | settings |
| Reset 확인 | 전체 기본값으로 교체 |

쓰기 debounce는 설정 변경에만 200ms 사용한다. 결과와 구매는 즉시 저장한다.

# 20. 반응형, 브라우저, 접근성

## 20.1 Scale 설정

```ts
scale: {
  mode: Phaser.Scale.FIT,
  autoCenter: Phaser.Scale.CENTER_BOTH,
  width: 1280,
  height: 720,
}
```

- canvas는 viewport 안에 letterbox로 표시한다. 논리 해상도는 변경하지 않는다.
- devicePixelRatio는 렌더링 비용을 위해 최대 2로 제한한다.
- 세로 비율에서는 플레이하지 않고 rotate overlay를 표시한다.
- 최소 지원 viewport는 1024×576 desktop, 모바일 landscape 667×375 CSS px다.
- 터치 버튼은 최소 64×64 논리 px, 중요 텍스트는 최소 20px다.

## 20.2 브라우저 목표

데스크톱 Chrome/Edge/Safari/Firefox의 현재 및 직전 주요 버전, iOS Safari와 Android Chrome의 현재 및 직전 주요 버전을 대상으로 한다. WebGL이 불가하면 Phaser Canvas fallback을 허용하며, 둘 다 실패하면 정적 오류 화면을 표시한다.

## 20.3 접근성

- [ ] 희귀도, 위험 단계, 성공/실패는 색만으로 구분하지 않는다.
- [ ] 음소거 상태에서도 셔터 접근과 수집 결과가 시각적으로 전달된다.
- [ ] Reduced Motion 설정이 타이틀에서 접근 가능하고 저장된다.
- [ ] 초당 3회 이상의 전체 화면 섬광이 없다.
- [ ] 버튼 텍스트는 배경 대비가 충분하고 disabled/selected 상태가 형태로도 구분된다.
- [ ] 키보드만으로 PLAY, 게임플레이, 결과, 재시작이 가능하다.

# 21. 성능 예산

| 항목 | MUST 기준 | 측정 |
| --- | --- | --- |
| 첫 PLAY 표시 | 캐시 없는 일반 광대역에서 3초 이내 | Performance trace |
| 초기 전송량 | 압축 후 8MB 이하 | Network panel |
| JS 번들 | gzip 1.5MB 이하 권장 | Vite report |
| 프레임 | 중급 모바일에서 평균 55fps+, 1% low 30fps+ | 디버그 HUD 3분 |
| 활성 객체 | Snack 24, obstacle 16, particle 40 이하 | pool counters |
| 메모리 | 10분 반복 후 지속 상승 없음 | Performance memory |
| 네트워크 | 초기 정적 파일 외 런타임 요청 0 | Network panel |

- Snack, obstacle, popup, particle는 객체 풀을 사용한다.
- `update()` 안에서 배열 spread, JSON stringify, 새 Vector 생성 등 반복 allocation을 피한다.
- 배경은 반복 가능한 WebP를 사용하고 4096px 초과 텍스처를 만들지 않는다.
- 오디오는 필요할 때 전체를 동시에 decode하지 말고 짧은 파일로 유지한다.
- Scene restart를 사용하지 않고 라운드 reset으로 객체를 재사용한다.

# 22. 오류 처리, 보안, 개인정보

## 22.1 복구 가능한 오류

| 오류 | 동작 |
| --- | --- |
| 개별 이미지 로드 실패 | 해당 key의 procedural placeholder texture 생성 후 계속 |
| 오디오 로드/재생 실패 | soundEnabled=false로 전환, 게임 계속 |
| 저장 parse 실패 | corrupt 백업 후 기본값 복구 |
| LocalStorage 쓰기 실패 | 메모리 모드로 계속, 1회 toast |
| WebGL 컨텍스트 손실 | Phaser 복구 시도, 실패 시 Reload overlay |
| 예상 불가 게임 오류 | 물리 정지, 버전·Reload 버튼이 있는 error overlay |

## 22.2 보안·개인정보

- PII를 수집하지 않는다. installId는 로컬 Seed 재현용이며 외부 전송하지 않는다.
- 사용자 입력을 innerHTML로 삽입하지 않는다.
- eval, new Function, 동적 script 삽입을 사용하지 않는다.
- 프로덕션에서 source map 공개 여부는 호스팅 정책에 따르되 민감 정보는 번들에 포함하지 않는다.
- 권장 CSP: `default-src 'self'; script-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'none'; style-src 'self' 'unsafe-inline'`.

# 23. 테스트 전략

## 23.1 품질 명령

모든 티켓 완료 전 최소 `npm run typecheck`, `npm run format:check`, 관련 `npm test`를 실행한다. 릴리스 후보에서는 아래 명령이 모두 성공해야 한다.

```bash
npm ci
npm run check
npm run test:e2e
```

## 23.2 단위 테스트 MUST

| ID | 대상 | 합격 조건 |
| --- | --- | --- |
| UT-001 | SeededRng | 같은 seed와 호출 순서가 같은 결과 배열을 반환 |
| UT-002 | SeededRng | 다른 seed 100개에서 동일 패턴 배열 비율이 비정상적으로 고정되지 않음 |
| UT-003 | Charge | 경계 0.25/0.55/0.85/0.95/1.0/1.55초 판정 |
| UT-004 | SpawnCount | 모든 charge·kick level에서 6–14 범위 |
| UT-005 | Rarity | 가중치 합 100, Shift 금지 희귀도 미생성 |
| UT-006 | Perfect Guarantee | Shift별 최소 보장 충족 |
| UT-007 | Speed | 무게 증가 시 단조 감소, 180–330 clamp |
| UT-008 | Bag | 레벨 증가 시 동일 무게의 속도가 감소하지 않음 |
| UT-009 | Combo | 900ms 경계와 장애물 리셋 |
| UT-010 | Settlement | 성공/실패 공식, first win 보너스 1회 |
| UT-011 | Upgrade | 비용·MAX·중복 구매 차단 |
| UT-012 | Shift | wins 0–10에서 1–5 계산 |
| UT-013 | Save | 정상 로드, 누락 필드 기본값, corrupt 복구 |
| UT-014 | StateMachine | 허용 전이 성공, 금지 전이 실패 |
| UT-015 | EndRound | 동일 프레임 다중 호출에서도 1회 확정 |
| UT-016 | PatternSelector | 50 seed×5 shift에서 제약 충족 |

## 23.3 통합 및 E2E MUST

| ID | 시나리오 | 합격 조건 |
| --- | --- | --- |
| E2E-001 | 새 저장 | PLAY → HOLD → RELEASE → RUN_ACTIVE |
| E2E-002 | 키보드 | Space hold/release, Space jump |
| E2E-003 | 포인터 | pointer hold/release, tap jump |
| E2E-004 | 성공 seed | 출구 도달 후 SUCCESS 결과 1회 |
| E2E-005 | 실패 seed | 셔터 포획 후 실패 및 20% 지급 |
| E2E-006 | 업그레이드 | 코인 지급→구매→다음 라운드 수치 반영 |
| E2E-007 | 재시작 | 10라운드 반복 후 listener/pool 증가 없음 |
| E2E-008 | 저장 | reload 후 coins/upgrades/settings 유지 |
| E2E-009 | corrupt save | 잘못된 JSON에서도 MENU 진입 |
| E2E-010 | portrait | rotate overlay와 타이머 정지 |
| E2E-011 | blur/resume | RUN_ACTIVE 정지와 3-2-1 재개 |
| E2E-012 | mute/reduced motion | 설정 저장 및 연출 차이 |
| E2E-013 | build | dist를 정적 서버에서 직접 열어 모든 asset 200 |
| E2E-014 | console | 전체 플로우에 console error 없음 |

## 23.4 E2E 테스트 훅

Canvas 내부 상태를 안정적으로 검사하기 위해 dev/test 빌드에서만 다음 API를 노출한다.

```ts
declare global {
  interface Window {
    __KTM_TEST__?: {
      getSnapshot(): Readonly<{ state: RoundState; seed: number; playerX: number; shutterGap: number; weight: number; coins: number }>;
      forceEnd(reason: 'SUCCESS' | 'SHUTTER'): void;
      grantCoins(amount: number): void;
      setSeed(seed: number): void;
    };
  }
}
```

프로덕션 빌드에서는 `window.__KTM_TEST__`가 존재하면 안 된다.

## 23.5 수동 QA 행렬

| 환경 | 필수 확인 |
| --- | --- |
| Desktop Chrome | 키보드, 마우스, resize, blur |
| Desktop Safari | 오디오 unlock, LocalStorage, canvas scale |
| iPhone Safari landscape | 터치 hold/release, rotate, safe area |
| Android Chrome landscape | 터치, FPS, address bar resize |
| 저사양 모드 | reduced motion, particle 감소 |
| 시크릿/스토리지 차단 | 메모리 저장 fallback |

# 24. Definition of Done

## 24.1 기능 완료

- [ ] MENU부터 RESULT까지 정상 루프가 구현되고 한 번 탭으로 반복된다.
- [ ] 차지 6구간 판정과 과충전 자동 릴리즈가 수치대로 동작한다.
- [ ] 간식 12종·희귀도·Shift 게이트·완벽 보장이 구현된다.
- [ ] 무게 공식, Bag 용량, 속도 하한/상한이 정확하다.
- [ ] 장애물 5종과 드롭 규칙, 무적 시간이 정확하다.
- [ ] 패턴 11종, Seed 재현, fallback이 구현된다.
- [ ] 셔터 Shift 수치, 경고 단계, 종료 우선순위가 구현된다.
- [ ] 정산, 코인, 4업그레이드×5레벨, Shift 진행이 구현된다.
- [ ] 첫 세션 튜토리얼, pause, rotate, mute, reduced motion이 구현된다.

## 24.2 품질 완료

- [ ] `npm ci`, `npm run check`, `npm run test:e2e`가 성공한다.
- [ ] 프로덕션 빌드에서 test hook과 debug cheat가 노출되지 않는다.
- [ ] 10분 연속 플레이에서 눈에 띄는 메모리 증가나 listener 중복이 없다.
- [ ] 시크릿 브라우저와 스토리지 차단 환경에서도 플레이가 가능하다.
- [ ] 모든 asset 라이선스가 ASSET_LICENSES.md에 기록된다.
- [ ] CHANGELOG, CODEX_LOG, DECISIONS, README가 최신이다.
- [ ] 공개 URL에서 설치·로그인·승인 없이 게임이 열린다.

## 24.3 완료로 인정하지 않는 상태

- 플레이는 되지만 수치가 명세와 다름.
- 키보드만 되거나 터치만 됨.
- 결과 화면마다 Scene/페이지가 새로 로드됨.
- 테스트가 flaky하거나 seed에 따라 도달 불가 패턴이 생성됨.
- 저장 데이터가 corrupt되면 흰 화면이 됨.
- 외부 CDN이 차단되면 폰트/에셋/게임이 깨짐.
- MUST 기능이 TODO 또는 placeholder 로직임.

# 25. Codex 구현 티켓 요약

상세 티켓은 동봉된 `CODEX_TASKS.md`가 규범 문서다. 다음 순서를 바꾸지 않는다.

| 티켓 | 목표 | 의존 |
| --- | --- | --- |
| KTM-001 | 프로젝트 스캐폴드·품질 명령 | 없음 |
| KTM-002 | 고정 데이터·타입·SeededRng | 001 |
| KTM-003 | SaveSystem·GameSession | 002 |
| KTM-004 | Boot/Menu/Scale/오류 fallback | 001,003 |
| KTM-005 | RoundStateMachine·GameScene skeleton | 002,004 |
| KTM-006 | InputSystem·차지·KickSystem | 005 |
| KTM-007 | PlayerController·점프·카메라 | 005,006 |
| KTM-008 | PatternSpawner·오브젝트 풀 | 002,005 |
| KTM-009 | Snack·무게·콤보·HUD | 007,008 |
| KTM-010 | Obstacle·CollisionResolver | 007,008,009 |
| KTM-011 | ShutterSystem·종료 처리 | 007,010 |
| KTM-012 | 정산·Result·Upgrade·Shift | 003,009,011 |
| KTM-013 | 튜토리얼·Pause·Rotate·Settings | 004,006,012 |
| KTM-014 | Audio·Juice·Reduced Motion | 006,009,011,013 |
| KTM-015 | Unit/Integration tests | 002–014 |
| KTM-016 | Playwright E2E·test hook | 015 |
| KTM-017 | 성능·메모리·브라우저 QA | 016 |
| KTM-018 | 배포·문서·제출 빌드 | 017 |

## 25.1 티켓 수행 규칙

- 한 요청에는 티켓 하나만 수행한다.
- 기존 파일을 먼저 읽고, 명세와 충돌하는 코드가 있으면 구현 전에 보고한다.
- 티켓 범위 밖 refactor는 금지한다. 반드시 필요하면 최소 변경과 이유를 기록한다.
- 각 티켓은 테스트 또는 명시된 수동 재현 절차 없이 완료되지 않는다.
- 완료 후 `CODEX_LOG.md`에 목적, Codex 구현, 사람 결정, 발견 문제, 테스트 결과를 남긴다.

# 26. 코드 품질 및 Git 규칙

## 26.1 TypeScript 규칙

- `strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`를 사용한다.
- 게임 코드에서 `any` 사용 금지. 외부 API 경계에서 불가피하면 `unknown` 후 type guard를 사용한다.
- magic number는 `data/constants.ts` 또는 해당 데이터 표로 이동한다.
- 단위는 이름에 포함한다: `runTimeMs`, `speedPxPerSec`, `weightUnits`.
- public 함수와 이벤트 payload에는 명시적 반환/필드 타입을 사용한다.
- non-null assertion은 Phaser lifecycle상 보장되는 private field 초기화 외에는 금지한다.
- 업데이트 루프에서 throw하지 않는다. 개발 invariant는 상태 진입/데이터 로드 시 검증한다.

## 26.2 파일·함수 규칙

- 클래스는 한 책임을 갖는다. 300줄을 넘으면 분리를 검토하되 의미 없는 파일 쪼개기는 금지한다.
- 함수는 50줄 이하를 SHOULD로 한다. 상태 enter/exit orchestration은 예외 가능하다.
- 파일명은 PascalCase(클래스) 또는 camelCase(유틸/데이터)로 일관한다.
- export barrel을 남용하지 않는다. 순환 의존성을 만들지 않는다.
- 주석은 “무엇”보다 “왜”와 명세의 비직관적 경계를 설명한다.

## 26.3 커밋

권장 커밋 제목은 `feat(KTM-006): implement deterministic kick charge` 형식이다. 한 티켓에 여러 커밋은 가능하지만 다른 티켓의 기능을 섞지 않는다. 생성 파일, dist, 테스트 비디오/스크린샷은 저장소 정책에 따라 제외한다.

# 27. 배포 및 제출 빌드

## 27.1 Vite

- `base: './'`를 사용해 서브경로 정적 호스팅에서도 asset 경로가 작동하게 한다.
- 프로덕션 빌드에 version과 git SHA를 주입한다.
- dist는 순수 정적 파일이어야 하며 서버 라우팅이 필요 없어야 한다.
- 초기 HTML에 PLAY 전까지 긴 설명을 넣지 않는다.

## 27.2 릴리스 체크

- [ ] 깨끗한 clone에서 Node 24.x로 `npm ci && npm run build` 성공.
- [ ] `dist`를 단순 정적 서버에서 열어 asset 404 없음.
- [ ] 시크릿 브라우저와 모바일 데이터망에서 공개 URL 테스트.
- [ ] 페이지 새로고침, 뒤로가기 후 복구 동작 확인.
- [ ] 프로덕션 network panel에 외부 요청 없음.
- [ ] 첫 PLAY까지 3초, 첫 결과까지 22초 목표 확인.
- [ ] 타이틀·결과 화면에 버전 표기.
- [ ] README에 실행/빌드/테스트/배포 명령 기록.

## 27.3 제출용 빌드의 최소 파일

```text
dist/                  # 공개 정적 빌드
README.md              # 실행·조작·기술 설명
CODEX_LOG.md           # Codex 협업 증빙
CHANGELOG.md            # 기능 이력
ASSET_LICENSES.md       # 에셋 출처
```

# 부록 A. 고정 상수 전체표

| 상수 | 값 | 설명 |
| --- | --- | --- |
| APP_VERSION | 1.0.0 | 문서 및 빌드 버전 |
| LOGICAL_WIDTH | 1280 px | Phaser 논리 해상도 |
| LOGICAL_HEIGHT | 720 px | Phaser 논리 해상도 |
| GROUND_Y | 610 px | 플레이어 발 기준 지면 |
| WORLD_WIDTH | 3600 px | 단일 라운드 월드 폭 |
| EXIT_X | 180 px | 성공 트리거 중심 |
| PLAYER_START_X | 3300 px | 런 시작 위치 |
| MACHINE_X | 3460 px | 자판기 중심 |
| SHUTTER_START_X | 3580 px | 셔터 선두 위치 |
| PLAYER_BODY | 52×96 px | Arcade Body 크기 |
| BASE_RUN_SPEED | 260 px/s | Shoes 0, 무게 0 기준 |
| SHOES_SPEED_PER_LEVEL | +12 px/s | Shoes 레벨당 |
| RUN_SPEED_MIN | 180 px/s | 모든 페널티 적용 후 하한 |
| RUN_SPEED_MAX | 330 px/s | 모든 보너스 적용 후 상한 |
| GRAVITY_Y | 1800 px/s² | Arcade Physics 중력 |
| JUMP_VELOCITY | -640 px/s | 단일 점프 초기 속도 |
| COYOTE_TIME | 100 ms | 지면 이탈 후 점프 허용 |
| JUMP_BUFFER | 120 ms | 착지 직전 입력 예약 |
| RUN_INPUT_LOCK | 150 ms | 발차기 릴리즈가 점프로 오인되는 것 방지 |
| CHARGE_FULL | 1200 ms | 게이지 100% 도달 |
| OVERCHARGE_GRACE | 350 ms | 100% 이후 자동 릴리즈까지 |
| PERFECT_WINDOW | 85–95% | 완벽 발차기 판정 |
| KICK_RESOLVE | 850 ms | 릴리즈부터 RUN_ACTIVE까지 |
| RUN_TIMEOUT | 18000 ms | 비정상 정체 방지 하드 타임아웃 |
| SETTLE_MAX | 1200 ms | 성공/실패부터 결과 UI까지 상한 |
| HIT_INVULNERABILITY | 700 ms | 연속 충돌 방지 |
| COMBO_WINDOW | 900 ms | 연속 수집 콤보 유지 시간 |
| BAG_BASE_CAPACITY | 9.0 | 무게 단위 |
| BAG_CAPACITY_PER_LEVEL | +2.0 | Bag 레벨당 |

이 표의 값은 밸런스 플레이테스트 결과로 변경할 수 있지만, 변경 시 `DECISIONS.md`에 이전 값·새 값·근거·테스트 결과를 기록하고 관련 테스트를 수정한다. Codex가 임의로 “느낌상” 변경하면 안 된다.

# 부록 B. 데이터 불변 조건

- [ ] Snack ID는 중복되지 않는다.
- [ ] 모든 baseValue는 양의 정수, weight는 0보다 큰 finite number다.
- [ ] 희귀도 가중치의 합은 각 Luck 레벨에서 100이다.
- [ ] 업그레이드 비용 배열 길이는 4이고 모두 양의 정수다.
- [ ] Shift startSpeed ≤ maxSpeed이며 가속도는 양수다.
- [ ] 패턴 d는 0–420 범위, 객체 중심 간 최소 간격은 규칙을 만족한다.
- [ ] Fallback 배열은 존재하는 pattern ID만 사용한다.
- [ ] 모든 텍스트 key와 asset key는 빌드 시 검증한다.

# 부록 C. 권장 AGENTS.md 적용 방법

이 패키지의 `AGENTS.md`를 프로젝트 루트에 둔다. Codex는 작업 전 이 파일과 `KICK_THE_MACHINE_DEVELOPMENT_SPEC.md`, `CODEX_TASKS.md`를 읽어야 한다. 기존 AGENTS.md가 있다면 상위 지침을 유지한 채 본 프로젝트 섹션을 병합한다.

# 부록 D. Codex 최초 요청문

```text
프로젝트 루트의 AGENTS.md, KICK_THE_MACHINE_DEVELOPMENT_SPEC.md, CODEX_TASKS.md를 모두 읽어라.
먼저 저장소 구조와 현재 상태를 검사하고 KTM-001만 수행하라.
명세의 MUST 수치와 범위를 변경하지 말고, 새 dependency를 임의로 추가하지 마라.
완료 후 변경 파일, 실행 명령과 결과, 미해결 위험을 지정된 형식으로 보고하고 CODEX_LOG.md와 CHANGELOG.md를 갱신하라.
다음 티켓은 시작하지 마라.
```

# 부록 E. 버전 선정 참고


문서 작성 시점의 패키지 페이지와 공식 릴리스 정보를 확인해 개발 도구 버전을 고정했다. Phaser는 최신 4.x가 존재하지만 본 프로젝트는 3.90.0을 의도적으로 사용한다.

- Node.js releases: https://nodejs.org/en/about/previous-releases
- Phaser 3 releases: https://phaser.io/download/phaser3
- Phaser 4.2.1 release: https://phaser.io/download/release/v4.2.1
- Vite package: https://www.npmjs.com/package/vite
- TypeScript package: https://www.npmjs.com/package/typescript
- Vitest package: https://www.npmjs.com/package/vitest
- Playwright package: https://www.npmjs.com/package/@playwright/test
- Prettier package: https://www.npmjs.com/package/prettier

