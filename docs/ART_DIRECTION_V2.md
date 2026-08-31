# KICK THE MACHINE! — ART DIRECTION V2

상태: **ENGINEERING LOCKED / HUMAN VISUAL·COMMERCIAL APPROVAL PENDING**  
버전: `1.3.0` · 에셋 버전: `art-v2`

## 시각 마스터

- 장르: 편의점·자판기·간식·셔터·비상구 테마의 액션 코믹 2D
- 주인공: 성인 4등신 스트리트 스낵 러너, 짧은 재킷, 작은 크로스백,
  하이탑의 단순하고 고정된 실루엣
- 선/명암: 잉크 네이비 외곽선, 2–3단 셀 셰이딩, 상태 변화는 작은 색상
  신호와 glyph로만 표현
- 금지: 상품명, 가격, 브랜드 유사 문구, 워터마크, 임의의 읽을 수 있는
  텍스트, 게임플레이를 가리는 불투명 near 오브젝트

## 팔레트

| Token         | Hex       | 용도                 |
| ------------- | --------- | -------------------- |
| Ink Navy      | `#141B2D` | 배경·패널·외곽선     |
| Cobalt        | `#2F6BFF` | 인터랙션·프레임·진행 |
| Safety Yellow | `#FFD447` | charge·경고·주요 CTA |
| Coral         | `#FF5A5F` | 실패·위험·impact     |
| Mint          | `#4DE2C5` | 성공·보조 강조       |
| Warm Cream    | `#FFF3D6` | 본문·아이콘 대비     |

## 등록·레이어 계약

- 플레이어는 96×128 bottom-register, 물리 body는 고정 52×96이다.
- 자판기는 192×256, 장애물은 `OBSTACLE_BY_ID`의 기존 센서 크기와 bottom
  offset을 그대로 사용한다.
- 셔터는 trim하지 않은 256×720 preserve-full-canvas다.
- far는 RGB WebP q82, mid/near는 alpha를 보존한 RGBA WebP q82다.
- depth 순서는 far → mid → near → ground → world → player → shutter →
  VFX → HUD → overlay다. near는 천장 조명과 바닥 반사만 포함한다.
- VFX 표시 scale은 dust `.45`, spark `.35`, ring `.50`, star `.40`,
  crown `.40`, warning `.35`로 고정한다.

## 승인 상태

마스터, 98개 selected source, contact sheet, runtime 캡처와 14개 visual
baseline은 제출 가능한 상태다. 사람의 contact-sheet 검수, 상업 사용 약관
확인, 최종 시각 승인은 아직 완료되지 않았으며 이 문서에 approver를 자동으로
기입하지 않는다.
