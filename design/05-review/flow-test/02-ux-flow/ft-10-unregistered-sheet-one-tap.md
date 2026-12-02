# ft-10 · 미등록 책 시트는 「고르고 → 완료」로 보이지만 칩 하나를 누르는 순간 등록되고 닫힌다

- 해당 질문: Q2 (Q2 유저플로우 중 혼동 요소가 없는가)
- 유형: UX 플로우 · 심각도: **Major** · 화면.상태: `search.results-not-owned.book-manage-sheet` (미등록 책 시트 소유 상태 타일 + 하단 비활성 「완료」) · 담당: prototype-builder · ux-writer
- review.json 지적: `rv-54` · 근거 태그: `law:멘탈 모델` · `usability:예측가능성` · `usability:이해가능성` · `law:테슬러의 법칙`

## 재현 순서
1. /search?state=default → 「새벽 세 시」 입력 → 서재에 없는 책 탭 첫 카드
2. 소유 상태 「살 책」 누르기

## 기대
「고르면 바로 등록돼요」가 시트 안에서 보인다. 아래 버튼은 고르는 순간 등록된다는 모델과 맞는다.

## 실제
시트 안에는 「소유 상태」 제목과 세 칩, 맨 아래 회색 비활성 「완료」 — 「먼저 고르고 완료를 누른다」는 두 단계로 읽힌다. 「살 책」을 누르는 순간 시트가 닫히고 등록된다. 카드 힌트 「눌러서 등록」은 시트를 여는 것까지만 말한다. 잘못 고르면 등록 취소는 「삭제」로만 가능(PRD).

## 왜 문제인지 (근거 문서 · 항목)
- law:멘탈 모델 · usability:예측가능성 — 비활성 완료가 확인 단계를 약속한다 (ux-principles §3.3 · §2.5)
- usability:이해가능성 — 고르면 등록된다는 정보가 시트에 없다 (ux-principles §2.3)
- law:테슬러의 법칙 — 「고르기 = 등록」 자체는 맞는 결정(ux-laws.project 1장 과업 3). 문제는 화면이 그 결정을 말하지 않는 것

## 심각도
**Major** — 과업은 끝나지만 여러 사용자가 헤매거나 데이터가 혼동된다 (사용자 요청 기준 「과업 실패 · 데이터 혼동은 Major 이상」)

## 제안
미등록 책 시트에서는 「완료」를 빼고(닫기는 X) 제목 아래 한 줄 「소유 상태를 고르면 바로 서재에 등록돼요」. 등록 토스트에 되돌리기 추가도 검토(현재 「목록에서 보기」만).

## 캡처
- 대표: [ft-10-unregistered-sheet-one-tap.png](ft-10-unregistered-sheet-one-tap.png) (원본 `f1-04-sheet-unregistered`)
- 추가 1: [ft-10-unregistered-sheet-one-tap-2.png](ft-10-unregistered-sheet-one-tap-2.png) (원본 `f1-05-after-wish`)
