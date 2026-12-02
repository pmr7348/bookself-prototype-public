# ft-18 · 다른 탭에 다녀오거나 뒤로 오면 검색어와 결과가 사라진다

- 해당 질문: Q2 · Q3 (Q2 유저플로우 중 혼동 요소가 없는가 / Q3 부족한 UX 경험이 없는가)
- 유형: UX 플로우 · 심각도: **Minor** · 화면.상태: `search.results` (검색창) · 담당: prototype-builder
- review.json 지적: `rv-62` · 근거 태그: `usability:기억성` · `law:작업 기억`

## 재현 순서
1. /search?state=default → 「마음」 검색
2. 하단 「책」 → 하단 「검색」 (또는 토스트 「목록에서 보기」 → 브라우저 뒤로)

## 기대
마지막 검색어와 결과가 남는다(SearchScreen 주석 「마지막으로 찾던 검색어를 되살린다」).

## 실제
검색창이 비고 시작 안내로 돌아간다. 목 lastQuery 가 검색 때 저장되지 않는다.

## 왜 문제인지 (근거 문서 · 항목)
- usability:기억성 — 잠시 떠났다 와도 진행 상태를 복원 (ux-principles §2.3)
- law:작업 기억 — 사용자가 다시 외워 입력해야 한다 (ux-principles §3.1)

## 심각도
**Minor** — 과업과 데이터에는 영향이 없는 다듬기

## 제안
검색 때 lastQuery 를 저장해 돌아오면 같은 결과 · 탭을 연다.

## 캡처
- 대표: [ft-18-search-query-lost.png](ft-18-search-query-lost.png) (원본 `x-03-search-lost-query`)
- 추가 1: [ft-18-search-query-lost-2.png](ft-18-search-query-lost-2.png) (원본 `f1-08-back-to-search`)
