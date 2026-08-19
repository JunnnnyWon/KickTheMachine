# ASSET_LICENSES.md — Grok 생성 에셋 기록

모든 선택된 출력마다 한 행을 작성한다.

| Production path | Asset ID | Creator / generator | Model | Source references | Generated date | Edited | Commercial use checked | Reviewer | Notes |
|---|---|---|---|---|---|---|---|---|---|
| public/assets/... | player-idle-00 | xAI Grok Imagine API | grok-imagine-image-quality | player-master.png | YYYY-MM-DD | chroma removal, crop, resize | YES |  |  |

## 고정 원칙
- Grok 웹·앱 산출물에 워터마크가 있으면 게임 빌드에 사용하지 않는다.
- 워터마크나 provenance 표시를 제거·가리거나 잘라내는 작업을 하지 않는다.
- 생산용으로 선택한 파일은 원본 응답 메타데이터와 프롬프트 해시를 함께 보관한다.
- 타사 이미지가 참조에 포함된 경우 해당 이미지의 사용 권한을 별도로 기록한다.
