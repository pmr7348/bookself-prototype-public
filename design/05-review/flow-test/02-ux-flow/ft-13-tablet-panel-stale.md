# ft-13 · 태블릿 오른쪽 패널이 지금 목록에 없는 책을 계속 보여 준다

- 해당 질문: Q2 (Q2 유저플로우 중 혼동 요소가 없는가)
- 유형: UX 플로우 · 심각도: **Major** · 화면.상태: `books.default.book-manage-sheet` (768 오른쪽 책 관리 패널) · 담당: prototype-builder
- review.json 지적: `rv-57` · 근거 태그: `usability:일반화 가능성` · `usability:정확성` · `law:제이콥의 법칙` · `prd`

## 재현 순서
1. 768×1024 /books?state=default (패널 = 내 책 첫 책)
2. 「빌린 책」 탭 누르기
3. 빌린 책 「작은 습관의 과학」 → 패널에서 「읽고 반납」
4. (별도) 칩 「읽는 중」 → 패널에서 「읽음」

## 기대
패널은 늘 목록에서 선택된 책과 짝이다(design-rules 1-1b · flows F5a). 탭을 바꾸면 그 탭 첫 책, 목록에서 빠진 책은 다음 책 또는 idle 안내.

## 실제
빌린 책 탭으로 바꿔도 패널은 내 책 「바다가 보이는 부엌」(빌린 책 목록에 없음)을 그대로 보인다. 읽고 반납 뒤에도 패널은 이제 「내 책 · 없지만 읽음」이 된 책을 보이는데 목록(빌린 책 1권)에는 그 책이 없고 선택된 행도 없다. 필터에서 빠진 책도 같다. 안 읽고 반납만 idle 안내로 바뀐다.

## 왜 문제인지 (근거 문서 · 항목)
- usability:일반화 가능성 · usability:정확성 — 목록 선택과 패널이 어긋난다 (ux-principles §2.2 · §2.5)
- law:제이콥의 법칙 — 목록 + 상세 두 열은 「선택한 것을 오른쪽에서 본다」 관례 (ux-principles §3.3)
- prd — PRD 4장 「넓은 화면은 목록 + 오른쪽 책 관리 패널」

## 심각도
**Major** — 과업은 끝나지만 여러 사용자가 헤매거나 데이터가 혼동된다 (사용자 요청 기준 「과업 실패 · 데이터 혼동은 Major 이상」)

## 제안
탭 · 필터가 바뀌거나 패널 책이 목록에서 빠지면 패널을 그 목록의 첫 책(없으면 idle)으로 바꾼다. 빠진 직후에는 패널 위에 「내 책으로 옮겼어요 · 내 책에서 보기」 한 줄.

## 캡처
- 대표: [ft-13-tablet-panel-stale.png](ft-13-tablet-panel-stale.png) (원본 `tab-01-borrowed`)
- 추가 1: [ft-13-tablet-panel-stale-2.png](ft-13-tablet-panel-stale-2.png) (원본 `tab-02-returned-read`)
- 추가 2: [ft-13-tablet-panel-stale-3.png](ft-13-tablet-panel-stale-3.png) (원본 `tab-04-filter-done`)
