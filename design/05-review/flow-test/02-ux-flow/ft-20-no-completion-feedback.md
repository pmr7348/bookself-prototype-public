# ft-20 · 계정 바꾸기 성공 · 책 삭제 · 대기에서 빼기에 완료 피드백이 없다

- 해당 질문: Q3 (Q3 부족한 UX 경험이 없는가)
- 유형: UX 플로우 · 심각도: **Minor** · 화면.상태: `settings.default` (연동 계정 행 · 삭제 뒤 목록 · 대기 목록) · 담당: prototype-builder · ux-writer
- review.json 지적: `rv-64` · 근거 태그: `usability:반응성` · `usability:변화제시성` · `law:피크엔드 법칙`

## 재현 순서
1. 설정 → 연동 계정 바꾸기 → Apple → 실패 토스트 「다시 시도」 → 성공
2. 책 → 시트 → 삭제 → 확정
3. 등록 대기 → X(목록에서 빼기)

## 기대
실패에는 토스트가 있으니 성공에도 「Apple 계정으로 바꿨어요」 · 「삭제했어요」 · 「대기에서 뺐어요 · 되돌리기」.

## 실제
행 글자만 Google → Apple 로 바뀜 · 시트가 닫히고 목록이 한 권 줄어듦 · 행이 사라지고 「n권 남음」만 줄어듦. 모두 말이 없다. 대기 빼기는 되돌리기도 없다.

## 왜 문제인지 (근거 문서 · 항목)
- usability:반응성 · usability:변화제시성 (ux-principles §2.1 · §2.3)
- law:피크엔드 법칙 — 행동의 끝이 비어 있다 (ux-principles §3.4)

## 심각도
**Minor** — 과업과 데이터에는 영향이 없는 다듬기

## 제안
성공 토스트를 공통으로 둔다. 대기 빼기는 되돌리기 포함.

## 캡처
- 대표: [ft-20-no-completion-feedback.png](ft-20-no-completion-feedback.png) (원본 `f8-05-after-retry`)
- 추가 1: [ft-20-no-completion-feedback-2.png](ft-20-no-completion-feedback-2.png) (원본 `f5-06-after-delete`)
- 추가 2: [ft-20-no-completion-feedback-3.png](ft-20-no-completion-feedback-3.png) (원본 `f2-02-after-remove`)
