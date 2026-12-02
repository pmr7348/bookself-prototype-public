# QA 1회차 — 등록 · 검색 이슈 (2026-11-19)

모든 재현은 모의 모드(`VITE_DATA_SOURCE=mock`, 포트 5182)에서 두 번(첫 서버 · 모의 명시 재기동 서버) 같은 결과를 확인했다. 시나리오 상세는 scenarios-register.md.
심각도: Critical = 데이터 손실 · 잘못 저장 / Major = 정책 위반 · 흐름 막힘 · 숫자 불일치 / Minor.
「확인」 = 브라우저에서 직접 재현 · 「추측」 = 코드를 보고 추정.

| id | 심각도 | 요약 | 시나리오 | 관련 CC |
|---|---|---|---|---|
| IR-01 | **Critical** | 이미 등록 안내 화면의 책을 바꾼 뒤 다시 열면 옛 값으로 열리고, 다른 값을 바꿔 닫으면 앞서 저장한 값이 말없이 되돌아간다 | QR-12 | — |
| IR-02 | Major | 이미 등록 안내 화면에서 책을 삭제해도 「이미 서재에 있는 책이에요」와 카드가 그대로 남고, 그 창으로 편집하면 저장 실패가 반복된다 | QR-12 | — |
| IR-03 | Major | 일괄 등록의 행 체크박스가 터치 · 클릭으로 눌리지 않는다 — 「일부만 선택」 불가(키보드로만 가능) | QR-15 · QR-22 | — |
| IR-04 | Major | 태블릿 가로 · 이미 등록된 책의 가운데 창에서 X 가 눌리지 않는다 | QR-21 | — |
| IR-05 | Major | 일괄 등록 실패 시 아무 안내 없음 · 버튼 연타 시 등록 요청 두 번 | QR-25 | CC-09 |
| IR-06 | Minor | 검색 결과 「없지만 읽음」 카드에 같은 배지가 두 번 | QR-01 | — |
| IR-07 | Critical(조건부) | 서재 기록이 있는 책이 대기에 섞이면 일괄 등록이 기록을 덮어쓰고, 되돌리기가 그 책을 통째로 지운다 | QR-26 | CC-10 |
| IR-08 | Minor | 같은 ISBN 을 다시 스캔해 닫으면 「이미 대기에 있어요」 같은 안내가 없다 | QR-11 | — |
| IR-09 | Minor | 조회 오류 화면의 행동이 「다시 시도」 하나뿐 · 거부 화면 입력칸에 등록한 ISBN 이 남음 | QR-13 · QR-17 | — |
| IR-10 | Minor(정책 애매) | 첫 등록을 일괄 등록으로 하고 되돌리면 「첫 책 스캔」 안내가 아니라 「다시 채워 보세요」 빈 서재가 뜬다 | QR-20 | — |

---

## IR-01 · 이미 등록 안내 화면 — 옛 값으로 다시 열려 저장한 값을 덮어씀 (Critical · 확인)
- 재현 (mobile 375 · `/register?state=default`):
  1. ISBN `97911942100009`(밤의 도서관 · 내 책 · 읽는 중) 입력 → 「이미 서재에 있는 책이에요」
  2. 「상태 확인하기」 → 「읽음」 → X. 서버 `own/done` 저장됨 — **카드는 계속 「읽는 중」**
  3. 다시 「상태 확인하기」 → 창이 「내 책 · 읽는 중 · 종이책」으로 열림(옛 값)
  4. 형식 eBook 만 바꾸고 X → 서버 값 `own / reading / ebook` — **2에서 저장한 「읽음」이 「읽는 중」으로 되돌아감**. 토스트 · 안내 없음.
- 기대: 바꾼 값이 카드와 다음 창에 반영되고, 다른 항목만 바꾸면 그 항목만 바뀐다 (PRD 4장: 책 관리 창은 책 수정의 유일한 창구 · 닫는 순간 확정).
- 실제: 위와 같음. 사용자는 읽음으로 바꿨다고 믿지만 기록은 읽는 중으로 남는다(잘못 저장).
- 증거: evidence/register/QR-12-stale-after-change.png · QR-12-overwrite.png
- 고칠 곳 추정: `src/screens/register/RegisterScreen.tsx` — `onEvent` 가 `patched` / `committed` 를 처리하지 않아 `lookup.book`(already 상태의 책)이 갱신되지 않는다. 「상태 확인하기」 · 카드는 이 옛 `lookup.book` 으로 `manage.open` 한다. `patched` 때 `setLookup({ status: "already", book: e.book })` 로 바꾸면 해결될 것으로 추정. 덮어쓰기 자체는 `useBookManage.commit` 이 창의 모든 값을 한꺼번에 PATCH 하기 때문(설계상 정상)이라, 원인은 옛 값으로 창을 여는 쪽.

## IR-02 · 이미 등록 안내 화면 — 삭제 뒤에도 「이미 서재에 있는 책」 (Major · 확인)
- 재현 (mobile · `/register?state=default`): ISBN `97911942100009` → 「상태 확인하기」 → 삭제 → 확인 → 「밤의 도서관 책을 삭제했어요」
- 기대: 삭제(=등록 취소)하면 목록 · 히스토리에서 사라지고(PRD 4장), 등록 화면도 그 책을 서재 책으로 보이지 않는다(스캐너로 돌아가거나 미등록 상태로).
- 실제: 안내 「이미 서재에 있는 책이에요」 + 카드 「내 책 · 읽는 중」 + 「상태 확인하기」가 그대로. 다시 열면 지워진 책의 창이 열리고, 값을 바꿔 닫으면 「저장하지 못했어요 · 다시 시도」(서버 404) — 다시 시도도 같은 실패. 서버 서재에는 이미 없음(권수 12 · 히스토리 12 는 맞음).
- 증거: evidence/register/QR-12-after-delete.png · QR-12-ghost-edit.png
- 고칠 곳 추정: `RegisterScreen.tsx` `onEvent` 에 `removed` 처리 없음 — `removed` 때 `setLookup({ status: "idle" })`(스캐너로) 필요.

## IR-03 · 일괄 등록 행 체크박스가 눌리지 않음 (Major · 확인)
- 재현 (mobile · tablet-landscape · `/register?state=queue`): 「한 번에 등록」 → 첫 행 체크박스를 누름 / 책 제목 줄을 누름
- 기대: 여러 권을 골라(일부 선택) 상태를 한 번에 적용 (PRD 과업 2 · 8장 「일괄 등록: 선택 없음 / 일부 선택 / 전체 선택」)
- 실제: 「0권 선택」 그대로. 체크박스 중심점의 가장 위 요소가 `seed-list-item__content`(목록 항목 내용 영역)라 누름이 체크박스에 닿지 않는다. 「전체 선택」은 동작, 키보드(Tab → Space)로는 선택됨. → 터치 사용자는 전체 선택 또는 대기에서 하나씩 빼는 것밖에 못 한다.
- 증거: evidence/register/QR-15-checkbox-tap.png (3번째 행은 키보드로만 선택된 모습)
- 고칠 곳 추정: `src/screens/register/RegisterScreen.tsx` 일괄 선택 `List.Item` 안 `Checkbox.Root` 배치 · `src/screens/register/register.css` — List.Content 가 행 전체를 덮는(누름 영역 확장) 스타일로 보임. 행 전체를 체크박스 라벨로 만들거나 Content 의 누름 영역이 체크박스를 덮지 않게.

## IR-04 · 태블릿 가로 — 이미 등록된 책 창의 X 가 눌리지 않음 (Major · 확인)
- 재현 (tablet-landscape 1024 · `/register?state=default`): ISBN `97911942100009` → 「상태 확인하기」 → 가운데 창 오른쪽 위 X 클릭
- 기대: X = 닫기 = 확정 (PRD 4장 · flows 미등록 책 관리 창 규칙 「닫기는 X」)
- 실제: 창이 닫히지 않음. X 중심점(689,90)의 가장 위 요소가 창 머리 `manage__head manage__head--col`. 「완료」 버튼 · 바깥 누름으로는 닫힘. 같은 화면의 미등록 책 창 · 모바일 시트에서는 X 정상.
- 증거: evidence/register/QR-21-x-tablet-landscape-0009.png
- 고칠 곳 추정: `src/components/custom/BookManagePanel/BookManagePanel.tsx`(ResponsiveDialog 경로의 `manage__head--col`) · 관련 CSS — 머리가 X 위로 올라오는 쌓임 순서(z-index · position). 책 관리 창 담당 시험과 겹칠 수 있음.

## IR-05 · 일괄 등록 실패 무반응 · 연타 이중 요청 (Major · 확인 · CC-09)
- 재현 (mobile · `/register?state=queue` → 전체 선택 → 「내 책 · 읽음」):
  - 실패: 등록 요청 한 번을 500 으로 만들고 「3권 등록」 → 아무 일도 안 일어남(토스트 · 오류 문구 없음, 일괄 선택 화면 · 버튼 활성 그대로), 페이지에 처리 안 된 오류 `ApiError: HTTP 500`.
  - 연타: 「3권 등록」 더블클릭 → `POST /api/register/bulk` 2번. 모의는 같은 책을 덮어써 13권(중복 없음), 묶음 기록은 두 번째 요청으로 바뀜.
- 기대: 실패하면 알리고 다시 시도, 한 번 누르면 한 번만 등록 (PRD 과업 2 · 성공 기준 「일괄 등록 한 번으로」).
- 증거: evidence/register/QR-25-bulk-fail.png
- 고칠 곳 추정: `RegisterScreen.tsx` `registerBulk` — try/catch 없음 · 진행 중 막기 없음. 실제 모드의 중복 행 · 「0권 등록」은 실제 모드 확인 항목(CC-09).

## IR-06 · 검색 결과 「없지만 읽음」 배지 중복 (Minor · 확인)
- 재현 (mobile · `/search?state=default`): 「오래된 별」 검색
- 기대: 카드마다 소유 상태 배지(내 책 · 빌린 책 · 살 책 · 없지만 읽음) 하나 + 표시 규칙에 맞는 상태 배지 (flows 검색 결과 탭 규칙 · PRD 4장 표시 규칙)
- 실제: 「없지만 읽음 · 없지만 읽음 · 좋아요」 — 소유 배지 자리에 「없지만 읽음」, 상태 배지에 또 「없지만 읽음」. (등록 화면 이미 등록 카드는 「내 책 · 없지만 읽음」으로 다르게 보임 — 화면 사이 표기도 어긋남.)
- 증거: evidence/register/QR-01-read-not-owned-badge.png
- 고칠 곳 추정: `src/screens/search/SearchScreen.tsx` `badgeOf` + `BookCard` 의 상태 배지(`badgesOf`) — 없지만 읽음이면 둘 중 하나만.

## IR-07 · 서재 책이 대기에 섞이면 일괄 등록이 기록을 덮어쓰고 되돌리기가 지움 (Critical · 조건부 · 모의 확인 · CC-10)
- 재현 (mobile · `/register?state=queue`): 시험 스크립트로 서재 책 「마음의 지도」(내 책 · 읽음 · 좋아요 · 2024-12-08)를 `/api/register/queue` 에 넣음 → 등록 화면 대기 4권 → 전체 선택 → 「살 책」 → 4권 등록 → 되돌리기
- 실제: 대기 목록에 그 책이 「상태 고르기」로 섞여 보임(이미 등록 표시 없음). 등록 뒤 `wish / 상태 없음 / 평가 없음 / 등록일 2026-11-09` 로 덮어써짐, 되돌리기 뒤 서재에서 통째로 사라짐.
- 조건: 모의 UI 로는 서재 책이 대기에 들어가는 길을 찾지 못했다(대기 담기는 미등록 책만 · 다른 화면 등록 시 대기에서 빠짐 — QR-14 확인). 실제 모드에서 들어갈 경로가 있으면 데이터 손실.
- 고칠 곳 추정: 모의 `src/mocks/handlers.ts` `bulkRegister` · `bulkUndo`(이미 서재에 있던 책도 등록 · 삭제 대상으로 처리), 실제 쪽 `src/lib/dataReal.ts` 의 일괄 등록 · 되돌리기 — 이미 서재에 있는 책은 제외하거나 되돌리기에서 이전 기록으로 복원.

## IR-08 · 같은 ISBN 재스캔 시 안내 없음 (Minor · 확인)
- 재현 (mobile · `/register?state=default`): ISBN A → X(「등록 대기에 담았어요」) → 토스트가 사라진 뒤 A 다시 → 미등록 창이 다시 열림 → X
- 기대: 연속 스캔 중 같은 책을 또 찍었음을 알 수 있어야 함
- 실제: 대기 1권 그대로(중복은 막힘 — 통과), 그러나 두 번째에는 아무 토스트도 없다. 창은 「소유 상태를 고르면 바로 등록돼요」로 다시 열려 이미 대기에 있다는 표시가 없다.
- 증거: evidence/register/QR-11-second-same-isbn.png
- 고칠 곳 추정: `RegisterScreen.tsx` `onEvent` `dismissed` 의 `already` 분기(현재 말없이 넘김) — ux-writer 문구 필요.

## IR-09 · 조회 오류 화면의 출구 · 입력칸 잔여값 (Minor · 확인)
- 조회 오류(`/register?state=error`): 「책 정보를 가져오지 못했어요 · 다시 시도」 — 이 화면의 행동이 다시 시도 하나뿐. 계속 실패하면 하단 「등록」 탭을 다시 눌러야 스캐너로 돌아간다(이미 등록 화면에는 「다른 책 스캔」이 있음).
- 카메라 거부 화면: 등록이 끝난 뒤에도 입력칸에 방금 ISBN 이 남는다 — 연속 입력 때 매번 지워야 함.
- 증거: evidence/register/QR-13-lookup-error.png · QR-17-denied.png
- 고칠 곳 추정: `RegisterScreen.tsx` 오류 본문(보조 「다른 책 스캔」) · `IsbnForm` 제출 성공 뒤 값 비우기.

## IR-10 · 일괄로 한 첫 등록을 되돌리면 「다시 채워 보세요」 (Minor · 정책 애매 · 확인)
- 재현 (mobile · `/books?state=first-scan` → 첫 책 스캔하기 → 두 권 대기 → 일괄 등록 → 되돌리기 → 책 탭)
- 실제: 서재 0 · 히스토리 0 이지만 등록 이력 있음으로 남아 「서재가 비어 있어요 · 책장 앞에서 바코드를 스캔해 다시 채워 보세요」(books.empty). 첫 스캔 안내는 다시 안 나옴.
- 정책: flows 는 「등록했다가 모두 지워 0권이 된 사용자는 이력이 있다」고만 적고, 되돌리기(등록 자체를 없던 일로)도 이력으로 볼지는 정하지 않았다. 되돌리기는 「없던 일」이므로 이력 없음(first-scan)으로 돌리는 편이 자연스러워 보이나 사용자 결정 필요.
- 증거: evidence/register/QR-20-books-after-undo.png
- 고칠 곳 추정: `src/mocks/handlers.ts` `bulkUndo`(hadHistory 유지) · 실제 쪽 이력 판정(user_book_events).

---

## 정책상 애매한 점 (사용자 결정 필요)
1. 검색 「서재에 없는 책」 탭에서 등록하면 보던 탭에 머문다(남은 책이 있을 때). flows F1 2a 「카드는 사라지지 않고 서재에 있는 책 탭으로 넘어가」를 탭 이동으로 볼지 데이터 이동으로 볼지.
2. 일괄 완료 화면을 떠나면 되돌리기를 다시 찾을 수 없다(QR-23) — PRD 「방금 한 일괄 등록을 되돌린다」의 유효 범위.
3. 한 권 등록이 실패하면 책이 대기에도 서재에도 없다(QR-27 · CC-14) — 실패한 책을 대기에 담을지.
4. 첫 등록을 되돌린 뒤의 「등록 이력」(IR-10).
5. 등록 화면의 이미 등록 안내에서 책 관리 창을 닫을 때 상태 변경 결과 토스트가 없다(검색 · 책 화면과 다를 수 있음) — 책 관리 창 담당과 대조 필요.
