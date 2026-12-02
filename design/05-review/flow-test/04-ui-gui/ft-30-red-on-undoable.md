# ft-30 · 되돌릴 수 있는 「안 읽었어요」에 빨강 — 색 규칙 두 문서가 다르다

- 해당 질문: Q2 (유저플로우 중 혼동 요소가 없는가) · 고정 점검 qb-02
- 유형: UI/GUI · 심각도: **Minor** · 화면.상태: `books.default.return-dialog` · 담당: rules-builder (결정은 사용자)
- review.json 지적: `rv-74` · 근거 태그: `prd` · `law:폰 레스토르프 효과` · `ui-detail:F`
- 발견: 라운드 10 (2026-11-12 · 캡처 + 규칙 대조)

## 재현 순서
1. /books → 빌린 책 탭 → 책 → 「반납하기」 → 질문 다이얼로그

## 기대
design/rules/quality-bar.md 1장 「빨강은 되돌릴 수 없는 동작에만」 — 또는 그 예외가 규칙에 적혀 있다.

## 실제
되돌리기 토스트로 복구되는 「안 읽었어요」가 빨간 글자 · 빨간 테두리 · 휴지통(DangerChoiceButton)이다. 같은 빨강이 되돌릴 수 없는 삭제 · 회원탈퇴 확정(빨강 채움)에도 쓰인다. design-rules 580줄 30(c)가 이 충돌을 알고 「삭제와 같은 무게(ft-09)」를 택했다고 적었고 G3 이 재승인됐지만, quality-bar 1장은 그대로라 두 규칙 문서가 다르다.

## 왜 문제인지 (근거 문서 · 항목)
- prd — 프로젝트 규칙 quality-bar.md 1장 색 규칙 · audit-checks qb-02
- law:폰 레스토르프 효과 · ui-detail:F — 강조 색의 뜻이 하나여야 구별이 산다

## 심각도
**Minor** — 시각 신호 정리. ft-09(칩 하나에 삭제가 묶임)를 푼 결정이라 과업은 더 안전해졌다

## 제안
사용자 결정 하나로 맞춘다: ① quality-bar 1장에 「기록이 지워지는 선택은 되돌리기가 있어도 빨간 글자 · 테두리까지 허용, 빨강 채움은 되돌릴 수 없는 확정에만」 예외를 적는다 ② 또는 「안 읽었어요」를 중립 버튼 + 아래 빨간 안내 글만으로 바꾼다.

## 캡처
- 대표: [ft-30-red-on-undoable.png](ft-30-red-on-undoable.png) (캡처 `books--default--return-dialog@mobile`)
- 추가 1: [ft-30-red-on-undoable-2.png](ft-30-red-on-undoable-2.png) (캡처 `books--default--delete-confirm@mobile` — 되돌릴 수 없는 삭제의 빨강 채움)
