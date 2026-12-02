# ft-14 · 검색에서 등록하면 카드가 눈앞에서 사라지고 「서재에 없는 책이 없어요」만 남는다

- 해당 질문: Q2 · Q3 (Q2 유저플로우 중 혼동 요소가 없는가 / Q3 부족한 UX 경험이 없는가)
- 유형: UX 플로우 · 심각도: **Major** · 화면.상태: `search.results-not-owned.register-toast` (서재에 없는 책 탭 본문) · 담당: prototype-builder
- review.json 지적: `rv-58` · 근거 태그: `usability:변화제시성` · `law:피크엔드 법칙` · `prd`

## 재현 순서
1. /search?state=default → 「새벽 세 시」 → 서재에 없는 책 탭 → 카드 → 「살 책」

## 기대
flows F1 2a 「카드가 「서재에 있는 책」 탭으로 옮겨 가 살 책 배지가 붙고 두 탭 권수가 갱신된다」 — 사용자가 그 이동을 볼 수 있다.

## 실제
탭 권수는 1/0 으로 바뀌지만 선택 탭은 「서재에 없는 책 0」에 머물고 본문은 빈 안내 「서재에 없는 책이 없어요 · 검색된 책이 모두 서재에 있어요」. 방금 등록한 책 · 살 책 배지는 다른 탭을 눌러야 보인다. 토스트 「살 책으로 등록했어요 · 목록에서 보기」는 검색 화면을 떠나는 길만 준다. 첫 등록 연출(search.results-first-register)의 「계속 등록」 뒤에도 같은 모습.

## 왜 문제인지 (근거 문서 · 항목)
- usability:변화제시성 — 저장 후 반영을 그 자리에서 보이지 않는다 (ux-principles §2.3)
- law:피크엔드 법칙 — 등록 완료 순간이 빈 화면으로 끝난다 (ux-principles §3.4 · ux-laws.project 1장)
- prd — flows F1 2a

## 심각도
**Major** — 과업은 끝나지만 여러 사용자가 헤매거나 데이터가 혼동된다 (사용자 요청 기준 「과업 실패 · 데이터 혼동은 Major 이상」)

## 제안
등록한 탭이 0권이 되면 「서재에 있는 책」 탭으로 넘기고 방금 카드를 강조(배지 pop), 또는 카드를 그 자리에 「살 책」 배지와 함께 잠시 남겼다가 옮긴다.

## 캡처
- 대표: [ft-14-search-card-vanish.png](ft-14-search-card-vanish.png) (원본 `f1-03-not-owned`)
- 추가 1: [ft-14-search-card-vanish-2.png](ft-14-search-card-vanish-2.png) (원본 `f1-05-after-wish`)
