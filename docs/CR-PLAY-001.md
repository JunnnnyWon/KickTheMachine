# CR-PLAY-001 — 중앙 판정선 장애물 교차

상태: **ENGINEERING VERIFIED / HUMAN DEVICE APPROVAL PENDING**  
범위: 장애물 판정 시점만 변경. 속도·셔터·점수·스폰·저장·물리 상수는 불변.

## 판정 계약

플레이어가 오른쪽에서 왼쪽으로 `obstacle.worldX`를 통과하는 프레임에서
이전/현재 X의 교차 비율을 구하고, 같은 비율로 발 Y를 선형 보간한다.
`clearance = GROUND_Y - footY`로 계산하며, puddle은 공중이면 회피한다.
그 외 장애물은 `clearance + 2px >= sensorHeight`이면 회피하고, 아니면 기존
`CollisionResolver`를 한 번만 호출한다. `sensorWidth/Height`와 바닥 offset은
`OBSTACLE_BY_ID` 정의를 그대로 사용한다.

Arcade full-AABB overlap은 등록하지 않는다. 개발 쿼리 `?debug-obstacles=1`에서는
기존 센서 전체 범위(산호)와 중앙 판정선(노랑)을 함께 그린다.

## 회귀 예외

중앙선에서 판정하므로 이전 버전과 충돌 프레임 및 회피 결과만 달라질 수 있다.
스폰 순서, 속도, 셔터 gap, 정산, 저장 공식은 회귀 예외가 아니다.

## 검증 증거

- 11개 패턴과 golden seed 25개를 180/260/330px/s의 실제 이산 점프 물리로
  분석해 `108/108` 해답 경로를 확인했다.
- Shift 2 seed 23의 puddle/cart를 실제 키보드 입력으로 Chromium `8/8`,
  WebKit `8/8`, `obstacleHits=0`으로 통과했다.
- 키보드·마우스·모바일 터치의 자연 성공/SHUTTER 실패를 포함한 전체 E2E는
  Chromium/WebKit 합계 `44/44`를 통과했다.
- 자연 입력 10라운드 soak는 저장 runs `10`, listeners `1→1`, 금지된 test
  mutator `[]`로 완료됐다.

실제 iPhone Safari와 Android Chrome의 열·메모리·50fps 검수는 제공되지 않아
device approval은 `PENDING`이다.
