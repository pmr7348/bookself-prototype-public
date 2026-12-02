# QA 1회차 시나리오 요약 (2026-11-19)

> 시나리오 상세(단계 · 기대 · 실제 · 증거)는 갈래별 파일에 있다. 이 파일은 어디를 보면 되는지와 숫자만 모은다.

| 갈래 | 파일 | 시나리오 | 통과 | 실패 | 확인 불가 | 증거 |
|---|---|---|---|---|---|---|
| 책 관리(소유 · 독서 상태 · 반납 · 삭제 · 일관성) | `scenarios-books.md` · `issues-books.md` | 32 | 23 | 8 | 1 | `evidence/books/` 28장 |
| 등록 · 검색(한 권 · 연속 스캔 · 일괄 · 되돌리기) | `scenarios-register.md` · `issues-register.md` | 26 | 17 | 7 | 2 | `evidence/register/` 48장 |
| 계정 · 기타(온보딩 · 로그인 · 마이 · 설정 · 의견 · 약관 · 히스토리 · 이동) | `scenarios-account.md` · `issues-account.md` | 28 | 20 | 5 | 3 | `evidence/account/` 48장 |
| 정책 · 코드 대조(정적) | `code-consistency.md` · `../policy-matrix.md` · `../policy-questions.md` | 정책표 84행 | — | 발견 16 | — | — |
| **합계** | | **86** | **60** | **20** | **6** | 124장 |

## 환경
- 모의 모드(msw) 개발 서버, 갈래마다 포트 5181 · 5182 · 5183. Playwright 크로미움(headless).
- 화면 크기: mobile 375×812 · tablet-landscape 1024×768 (계정 갈래는 768×1024 일부).
- 실제(Supabase) 모드 · 실제 계정은 쓰지 않았다 → 실제에서만 볼 수 있는 항목은 `real-mode-checklist.md`.
- 모의 DB 는 메모리라 새로고침하면 초기화 — 새로고침 유지 항목은 「확인 불가」로 두고 실제 확인으로 넘겼다.

## 다시 돌리기
시험 스크립트 사본: `scripts/qa-books/` (`*.cjs`) · `scripts/qa-register/` (`*.js`) · `scripts/qa-account/` (`*.js`). 결과 원본 `result-*.json` · `out-*.json` 도 같이 있다.
1. 프로젝트 루트에서 모의 서버: `VITE_DATA_SOURCE=mock npx vite --port 5181 --strictPort` (갈래별 포트는 각 스크립트의 `lib` 파일 참고)
2. `node design/06-qa/2026-11-19-r1/scripts/<갈래>/<스크립트>` — 스크립트 안의 출력 경로가 옛 스크래치 폴더를 가리키면 고쳐서 쓴다.
