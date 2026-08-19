# KICK THE MACHINE! Phase 2 Release Gate Checklist

## G0 Baseline Lock
- [ ] KTM-019 완료
- [ ] code-complete tag 생성
- [ ] 기존 자동 테스트·빌드 통과
- [ ] baseline 수치 기록
- [ ] P0/P1 기존 결함 0

## G1 Theme Lock
- [ ] THEME_LOCK.md 완성
- [ ] 제목·장치·보상·위협·안전지대 확정
- [ ] HUMAN APPROVAL 기록
- [ ] 다중 테마 기능 없음

## G2 Asset Complete
- [ ] 필수 이미지·오디오 100%
- [ ] visible placeholder 0
- [ ] audit:assets 통과
- [ ] 라이선스 100%

## G3 Feel Complete
- [ ] MENU/HUD/RESULT 최종화
- [ ] 입력 반응 기준 통과
- [ ] VFX/Reduced Motion 통과
- [ ] 오디오 unlock·mute·loop 통과

## G4 Balance Candidate
- [ ] 2,000 seed × 5 Shift × 3 profile 통과
- [ ] 10,000 seed 도달 불가 0
- [ ] 경제 목표 통과
- [ ] BALANCE_CHANGELOG.md 최신

## G5 Playtest Accepted
- [ ] 최소 5명, 모바일 2명 이상
- [ ] 정량 기준 통과
- [ ] 하드 실패 조건 0
- [ ] P0/P1 0, 미승인 P2 0

## G6 Release Candidate
- [ ] 성능 hard budget 통과
- [ ] visual/golden seed/soak 통과
- [ ] 브라우저 행렬 통과
- [ ] v1.1.0-rc.N 태그

## G7 Release
- [ ] production bundle에 test/capture hook 없음
- [ ] 공개 URL 시크릿·모바일 데이터망 통과
- [ ] asset 404·console error·runtime external request 0
- [ ] 문서·라이선스·release report 완성
- [ ] rollback artifact와 절차 확인
- [ ] v1.1.0 태그
