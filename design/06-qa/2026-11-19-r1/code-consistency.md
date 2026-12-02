# 코드 대조 — 정책 기준표 × 화면 · 모의 · 실제 (QA 1회차 · 2026-11-19)

> 기준: `design/06-qa/policy-matrix.md`(표 A · B · C). 방법: **정적 코드 읽기만**(브라우저 실행 없음). 커밋 `a959f66` 기준.
> 세 곳: (a) 화면 = `src/screens/_shared/useBookManage.ts` · `src/components/custom/BookManagePanel/BookManagePanel.tsx` · 각 화면 · (b) 모의 = `src/mocks/handlers.ts` · (c) 실제 = `src/lib/dataReal.ts` + `supabase/migrations/20261117000000_init.sql` · `supabase/functions/*`.
> 확인 수준: **확인** = 코드 경로를 끝까지 따라가 동작이 정해짐 · **추측** = 코드상 가능하지만 타이밍 · 네트워크 실패 같은 실행 조건이 필요해 재현 미확인.
> 심각도: Critical = 데이터 손실 · 잘못 저장 / Major = 정책 위반 · 모의/실제 불일치 / Minor = 그 밖.

---

## 1. 발견 요약

| id | 심각도 | 확인 수준 | 한 줄 | 고칠 곳 |
|---|---|---|---|---|
| CC-01 | **Critical** | 추측 | 실제 모드 일괄 「되돌리기」를 두 번 누르거나 중간 실패 뒤 다시 누르면 **더 이전 묶음**의 책들이 서재에서 지워진다 | /build + PQ-13 |
| CC-02 | Major | 확인 | 「없지만 읽음」 책에 eBook 을 고를 수 있다 — 실제는 저장이 계속 실패, 모의는 규칙 위반 값 저장 | /build + PQ-02 |
| CC-03 | Major | 확인 | eBook 빌린 책 「읽었어요」 반납: 모의는 eBook 유지(규칙 위반), 실제는 말없이 종이책으로 바꿈 | /build + PQ-02 |
| CC-04 | Major | 확인 | 빌린 책에 평가 칸이 없다(PRD 표와 다름) + 내 책→빌린 책 때 형식 · 평가가 되돌리기 없이 사라진다 | PQ-03 · PQ-04 → PRD/structure, 그 뒤 /build |
| CC-05 | Major | 확인 | 「살 책으로 바꿔 값이 지워짐」 되돌리기 토스트가 책 화면에서만 나온다 — 검색 · 히스토리 · 등록 화면에서는 말없이 지워지고 복구 수단 없음 | /build |
| CC-06 | Major | 확인 | 되돌리기(반납 · 지워짐)가 실패하면 아무 안내 없이 삼킨다 | /build |
| CC-07 | Major | 확인 | 실제 검색은 카카오 제목 검색 첫 20권 안의 책만 「서재에 있는 책」으로 보인다 — 모의는 내 서재 전체를 제목 · 저자 · ISBN 으로 찾음 | /build(서버 함수) |
| CC-08 | Major | 추측 | 태블릿 패널(즉시 확정)에서 빠르게 연속으로 누르면 저장 순서 · 실패 롤백이 어긋날 수 있다 | /build |
| CC-09 | Major | 확인 | 일괄 등록 버튼에 오류 처리 · 중복 누름 방지가 없다 — 실패해도 무반응, 실제 부분 실패 뒤 다시 누르면 「0권 등록」 | /build |
| CC-10 | Major | 확인 | 이미 서재에 있는 책을 다시 등록 · 일괄 등록하면 모의는 기존 기록을 덮어쓰고(되돌리면 통째 삭제), 실제는 단건 오류 반복 · 일괄 건너뜀 | PQ-09 · PQ-10 → /build |
| CC-11 | Minor | 확인 | 이력(UserBookEvent): 「안 읽고 반납」이 일반 삭제와 구분 안 됨 · 되돌리기가 가짜 「등록」 이력을 남김 · 모의에는 이력 자체가 없음 | PQ-01 · PQ-08 |
| CC-12 | Minor | 확인 | 등록 대기 새로고침 유지: 실제만 됨(모의는 메모리) · 「빼기 되돌리기」 뒤 실제는 차례가 맨 뒤로 | /build(차례) · QA 안내 |
| CC-13 | Minor | 확인 | `dataSource.ts` 주석 「책 데이터는 다음 라운드까지 모의 응답」은 **사실이 아니다** · `mocks/browser.ts` 실제 모드 분기는 죽은 코드 | /build |
| CC-14 | Minor | 확인 | 단건 등록 실패 시 창은 이미 닫혀 대기에도 안 담긴다 · 실제 등록 뒤 대기 삭제 결과를 확인하지 않음 | /build |
| CC-15 | Minor | 확인 | 탈퇴 뒤 이 기기 저장소(보기 방식 · 의견 초안)가 남는다. 서버 기록 삭제는 완전 | /build |
| CC-16 | Minor | 확인 | `canRate` 가 저장되지 않는 상태 `returned_read` 를 본다(죽은 조건) · 평가 있는 책을 읽기 전으로 돌려도 평가 칸 유지 | PQ-05 → /build |

심각도별: Critical 1 · Major 9 · Minor 6 (총 16).

---

## 2. 발견 상세

### CC-01 · Critical · 추측 — 일괄 되돌리기가 이전 묶음을 지울 수 있다 (실제 모드)
- 근거
  - 실제 `bulkUndo` 는 되돌릴 묶음을 「`undone_at` 이 비어 있는 가장 최근 묶음」으로 고른다 — 이번 완료 화면의 묶음 id 를 받지 않는다. `src/lib/dataReal.ts:335-344` (`.is("undone_at", null).order("created_at", { ascending: false }).limit(1)`)
  - 처리 순서가 원자적이지 않다: ① 기록 삭제(340) → ② `undone_at` 채움(341) → ③ 대기로 되돌림 upsert(343). 각각 따로 요청.
  - 화면 `undoBulk` 는 중복 누름 방지 · try/catch 가 없다 — `src/screens/register/RegisterScreen.tsx:161-177`. 첫 호출이 끝난 뒤 `registerSession()` 을 기다리는 동안(163) 완료 화면과 「되돌리기」 버튼(235)이 그대로 남는다.
  - 모의는 `db.lastBulk = []`(handlers.ts:179)로 두 번째 호출이 아무것도 안 한다 → **모의/실제 불일치**.
- 재현 조건(실제 모드)
  1. 예전에 일괄 등록한 묶음 B1 이 있고(그 뒤 상태 · 평가를 고쳤어도 됨), 오늘 묶음 B2 를 일괄 등록.
  2. 완료 화면에서 「되돌리기」를 빠르게 두 번 누르거나, 첫 호출이 ③에서 실패(네트워크)해 화면이 완료 화면에 머문 채 다시 누름.
  3. 두 번째 호출은 B2 가 이미 `undone_at` 이라 **B1** 을 고른다 → B1 의 책들이 서재 · 히스토리에서 지워지고 대기로 이동. 상태 · 평가 · 등록일이 사라진다(데이터 손실).
  - ③ 실패만으로도: B2 기록은 지워졌는데 대기에도 없다 → 스캔 목록 손실.
- 정책: 표 A-44 「방금 묶음 하나만 · 이전 묶음은 절대 건드리지 않는다」(PRD:176).
- 고칠 곳(/build): `bulkRegister` 가 묶음 id 를 돌려주고 `bulkUndo(batchId)` 로 그 묶음만 · 이미 `undone_at` 이면 아무것도 안 함. 화면 버튼 처리 중 잠금 + 실패 토스트. 가능하면 ①~③을 DB 함수(RPC) 하나로 묶어 원자 처리.

### CC-02 · Major · 확인 — 「없지만 읽음」 + eBook 조합을 화면이 막지 않는다
- 근거
  - 독서 칩은 eBook 일 때 「없지만 읽음」을 숨기지만(`BookManagePanel.tsx:121`), **형식 칩은 늘 eBook 을 고를 수 있다**(`BookManagePanel.tsx:128`). 지금 상태가 없지만 읽음이면 eBook 을 누르는 순간 조합이 생기고, 독서 칩에서는 선택 표시가 사라진다(값은 남음).
  - 실제: DB 제약 `user_books_ebook_not_read_not_owned`(`init.sql:122-124`) 위반 → `patchBook`(dataReal.ts:214-223) 실패 → `save-error-toast` 「다시 시도」 — 같은 값으로 다시 보내므로 **영원히 실패**. 모바일 시트는 이미 닫혀서 사용자가 값을 고칠 창도 없다.
  - 모의: `bookPatch`(handlers.ts:49-57)는 검사 없이 저장 → PRD:84 위반 값이 서재에 남음.
- 재현: 내 책 · 없지만 읽음 · 종이책 → 책 관리 창 → 형식 「eBook」 → 닫기.
- 정책: 표 A-25(미정 PQ-02), PRD:84.
- 고칠 곳: 정책 결정(PQ-02) 뒤 /build — 추천안은 「없지만 읽음일 때 eBook 칩 비활성(이유 한 줄)」, 모의 `bookPatch` 에도 같은 검사.

### CC-03 · Major · 확인 — eBook 빌린 책 「읽었어요」 반납의 형식 처리가 모의/실제 다르다
- 근거: 모의 `bookReturn` 은 `format: format ?? cur.format` → eBook + 없지만 읽음 저장(handlers.ts:70). 실제는 eBook 이면 **말없이 종이책으로 바꿈**(dataReal.ts:231-235). 화면 토스트는 형식 변경을 알리지 않는다(useBookManage.ts:233-242).
- 재현: 빌린 책 · eBook → 반납하기 → 읽었어요. 모의: 「eBook」 배지 + 없지만 읽음 / 실제: 배지 없음(종이책).
- 정책: 표 A-32(미정 PQ-02). 되돌리기(A-35)는 두 쪽 모두 원래 eBook 으로 복원됨(확인).
- 고칠 곳: PQ-02 결정 뒤 모의 · 실제를 같은 규칙으로(/build).

### CC-04 · Major · 확인 — 빌린 책 평가 없음 · 소유 변경 때 형식 · 평가가 조용히 사라짐
- 근거
  - 평가 칸은 `bOwn === "own"` 일 때만 그린다(`BookManagePanel.tsx:129`). PRD:73 표는 빌린 책에도 평가가 있다. (design-rules 10절 30(a)는 빌린 책 독서 상태만 바꿨고 평가는 언급 없음 → PRD · 규칙 공백.)
  - 소유를 바꿀 때 그 소유의 기억이 없으면 기본값으로 **덮는다**: 빌린 책 기본 = 대여중 · 종이책 · 평가 없음(`useBookManage.ts:34`, `149`). 그래서 「내 책 · 읽음 · eBook · 좋아요」 → 빌린 책으로 닫으면 eBook · 좋아요가 지워진다.
  - 값이 지워졌다고 알리고 되돌리기를 붙이는 판정(`erased`)은 **살 책으로 갈 때만**(`useBookManage.ts:93`). 내 책↔빌린 책 사이 손실에는 되돌리기가 없다. 모의 · 실제 서버는 받은 값을 그대로 저장(둘이 같음).
- 재현: 내 책 · 읽음 · eBook · 좋아요 → 빌린 책 → 닫기 → (빌린 책 탭) 다시 열어 내 책 → 닫기 ⇒ 읽기 전 · 종이책 · 평가 없음.
- 정책: 표 A-10 · A-12 · A-29(미정 PQ-03 · PQ-04). DR 1-3b 「지워짐은 … 되돌리기 달림」의 정신과 어긋남.
- 고칠 곳: 정책 결정(PRD/structure) → /build.

### CC-05 · Major · 확인 — 지워짐 되돌리기 토스트가 책 화면에만 있다
- 근거: `useBookManage.ts:93-96` 주석 「값이 지워진 확정(erased)의 알림 · 되돌리기는 목록 화면의 moved-out-toast 가 낸다」. 그 토스트를 내는 곳은 `BooksScreen.tsx:149-165` 뿐.
  - 검색: `committed` 를 무시(`SearchScreen.tsx:154`).
  - 히스토리: `committed` 처리 없음(`HistoryScreen.tsx:83-87`) — 태블릿 패널(즉시 확정)도 같음.
  - 등록(이미 등록한 책 창): `committed` 처리 없음(`RegisterScreen.tsx:95-113`).
- 재현: 검색에서 「서재에 있는 책」의 내 책 · 읽음 · 좋아요 → 살 책 → 닫기 ⇒ 독서 · 형식 · 평가가 지워지고 알림 · 되돌리기 없음. 히스토리 · 등록(재스캔)에서도 같음.
- 정책: 표 A-11 · A-13 · A-37, DR 1-3b(「패널(즉시 확정)도 같은 토스트」).
- 고칠 곳(/build): erased 토스트(되돌리기)를 `useBookManage` 공통으로 올리거나 네 화면 모두에서 처리.

### CC-06 · Major · 확인 — 되돌리기 실패를 삼킨다
- 근거: `undoTo` 의 `catch { /* 되돌리지 못해도 화면은 지금 값을 그대로 보인다 */ }`(`useBookManage.ts:107-114`). 반납 두 갈래 · 지워짐 되돌리기가 모두 이 함수를 쓴다(241 · 251 · `BooksScreen.tsx:162`).
- 영향: 「안 읽었어요」 반납 뒤 되돌리기가 실패(실제 모드 네트워크 · 세션 만료)하면 사용자는 복구됐다고 믿지만 기록은 삭제된 채 — 실질적 데이터 손실로 이어질 수 있음.
- 정책: 표 A-38.
- 고칠 곳(/build): 실패 시 오류 토스트 + 「다시 시도」(되돌릴 값 `prev` 를 붙잡아 둔 채).

### CC-07 · Major · 확인 — 실제 검색이 내 서재를 먼저 찾지 않는다
- 근거: 실제 `search` → 서버 함수 `book-search`(`dataReal.ts:290-293`). 함수는 **카카오 제목 검색 1쪽 20권**을 받아 그중 내 기록이 있는 책만 「서재에 있는 책」으로 나눈다(`supabase/functions/book-search/index.ts:20` · `31-39`). 내 서재(`user_books ⨝ books`)를 검색어로 먼저 찾는 단계가 없다.
  - 모의: 내 서재 전체를 제목 · 저자 · ISBN 으로 찾는다(`handlers.ts:107-118`).
- 영향: 흔한 제목 · 시리즈 · 오래된 책은 카카오 상위 20권 밖이면 「서재에 있는 책」에도 「서재에 없는 책」에도 안 보인다 → 핵심 과업 1(중복 구매 확인 5초)이 실패할 수 있다. 저자명으로 찾으면 모의는 나오고 실제는 안 나옴.
- 정책: 표 C-11 · C-12 · A-47, PRD:42 · PRD:91(「Bookself DB → 없으면 카카오」).
- 고칠 곳(/build · 서버 함수): 내 서재를 먼저 검색(제목 · 저자 · ISBN)해 「서재에 있는 책」을 채우고, 카카오 결과는 미등록만.

### CC-08 · Major · 추측 — 패널 즉시 확정의 연속 누름 경합
- 근거: `commit` 은 요청을 줄 세우지 않는다(`useBookManage.ts:84-104`). `before = base.current` 는 직전 요청 응답 전이면 옛 값이고, 응답마다 `base.current = after` 로 덮는다(91). 실패하면 `setBook(before)`(99)로 **옛 값**에 되돌린다 — 그 사이 다른 요청이 성공했어도.
- 재현 조건(실제 모드 · 태블릿 책/히스토리 패널): 읽기 전 → 읽는 중 → 읽음을 빠르게 누름 + 응답 순서 뒤바뀜 또는 중간 하나 실패. 결과: 패널 · 목록 · 서버 값 불일치, 잘못된 `moved-out-toast`.
- 모의는 지연이 거의 없어 재현 어려움(차이 미확인).
- 정책: 표 B 「연속으로 빠르게 여러 값 누름 → 마지막 값이 남아야 한다」.
- 고칠 곳(/build): 저장 직렬화(앞 요청 끝난 뒤 최신 값만 보냄) 또는 요청 순번 비교.

### CC-09 · Major · 확인 — 일괄 등록 오류 처리 · 중복 누름 방지 없음
- 근거: `registerBulk`(`RegisterScreen.tsx:247-254`)에 try/catch · 처리 중 잠금이 없다. 실패하면 처리되지 않은 Promise 오류만 남고 화면은 무반응.
  - 실제 부분 실패: 묶음 · 기록 삽입(dataReal.ts:324-329) 뒤 대기 삭제(331)가 실패하면 서재엔 들어갔는데 화면 대기엔 남는다. 다시 누르면 `ignoreDuplicates` 로 0권 삽입 → 빈 묶음 삭제 → `count: 0` → 완료 화면 「0권 등록」(추측: 문구 확인 안 함). 이때 되돌리기는 CC-01 경로로 실제 묶음을 되돌림.
  - 두 번 누름도 같은 결과(실제). 모의는 같은 책을 다시 덮어써 `count` 그대로.
- 정책: 표 A-43 · A-39.
- 고칠 곳(/build): 처리 중 잠금 · 실패 토스트 · 서버 원자 처리.

### CC-10 · Major · 확인 — 이미 있는 책을 다시 등록할 때 모의/실제가 다르다
- 근거
  - 모의 `register()` 는 기존 기록을 지우고 기본값으로 다시 넣는다(`handlers.ts:14-28` — 상태 · 형식 · 평가 · 등록일 초기화). 일괄도 같은 함수(161-173). 그리고 `bulkUndo` 는 그 책을 서재에서 **통째로** 지운다(174-181) — 원래 있던 책까지.
  - 실제 단건 `registerBook` 은 insert(`dataReal.ts:252-258`) → 유니크 제약(`init.sql:112`) 위반 → 오류 토스트 「다시 시도」 반복 실패. 일괄은 `ignoreDuplicates` 로 건너뛰고 되돌리기도 그 묶음 행만 지워 기존 기록은 안전(확인).
- 도달 조건: 대기 목록 · 검색 결과가 오래됨(다른 기기에서 등록, 또는 한 화면에서 대기에 담은 뒤 다른 경로로 등록하고 등록 화면 상태가 남은 경우). 같은 기기 단일 흐름에서는 대기에서 빠지므로 드묾.
- 정책: 표 A-45 · A-48(미정 PQ-09 · PQ-10, 최소 기준 「기존 기록을 덮어쓰지 않는다」 — 모의가 위반).
- 고칠 곳: PQ 결정 → /build(모의는 덮어쓰지 않게, 실제 단건은 「이미 서재에 있어요」로 현재 값 창 열기).

### CC-11 · Minor · 확인 — 이력(UserBookEvent) 기록의 빈 곳
- 실제 트리거(`init.sql:153-176`)는 소유 · 독서 상태 변경만 `register / update / delete` 로 남긴다.
  - 「읽었어요」 반납 = `update(borrowed/renting → own/read_not_owned)` — 대여 기록(`borrow_returned`)은 이력에 없음.
  - 「안 읽었어요」 반납 = `delete` — 일반 삭제와 구분 불가(PRD:167 의 `returned_unread` 는 어디에도 안 남음).
  - 안 읽었어요 되돌리기 = upsert 삽입 → **새 `register` 이력**(실제로는 등록이 아님). 읽었어요 되돌리기 = `update` 이력(정상).
  - 형식 · 평가 변경은 이력 없음(PRD:175 「상태」 기준이면 정상).
- 모의(`handlers.ts`)에는 이력 저장이 아예 없다 — 이력 관련 정책은 모의로 시험 불가.
- 정책: 표 A-30 · A-33 · A-36 · C-17(미정 PQ-01 · PQ-08).
- 고칠 곳: PQ 결정 → (필요하면) 이력에 `kind` 값 추가(/build · DB).

### CC-12 · Minor · 확인 — 등록 대기 새로고침 유지
- 실제: `register_queue` 테이블(`init.sql:179-188`) · `registerSession` 이 `added_at` 순으로 읽음(`dataReal.ts:296-299`) → 새로고침 유지 ✓. 상태를 고른 책은 등록 때 대기에서 지움(259 · 331) ✓.
- 모의: `db` 는 메모리(`src/mocks/data/db.ts:116`) → 새로고침하면 처음 데이터 — **모의 모드에서 표 A-40 실패는 버그로 판정하지 않는다**(시험 담당 안내).
- 차이: 「목록에서 빼기」 되돌리기는 화면에서 원래 자리로 넣지만(`RegisterScreen.tsx:193-194`), 실제 `queueAdd` 는 `added_at` = 지금(`dataReal.ts:312-315`) → 새로고침 뒤 맨 뒤로 이동.
- 고칠 곳(/build): 되돌릴 때 원래 `added_at` 유지(선택).

### CC-13 · Minor · 확인 — `dataSource.ts` 주석은 사실이 아니다
- 주석(`src/lib/dataSource.ts:3-4`): 「VITE_DATA_SOURCE=supabase: 로그인 · 계정은 실제 Supabase. 책 데이터는 다음 라운드까지 모의 응답을 쓴다(개발 서버에서만)」.
- 실제: `api.ts:25-71` 이 `useSupabase` 이면 서재 · 검색 · 등록 · 히스토리 · 의견을 모두 `dataReal` 로 보낸다(라운드 23). `main.tsx:17` 은 실제 모드에서 msw 를 켜지 않는다. 그래서 `src/mocks/browser.ts:45-49` 의 「실제 모드(개발 서버): 책 데이터만 모의 응답」 분기는 **도달 불가(죽은 코드)**.
- 영향: 다음 작업자가 실제 모드 책 데이터를 모의로 오해할 수 있음.
- 고칠 곳(/build): 주석 갱신 · 죽은 분기 정리.

### CC-14 · Minor · 확인 — 단건 등록 실패 시 책이 어디에도 남지 않음
- `register()`(`useBookManage.ts:163-190`)는 요청 전에 창을 닫는다(168, `close()` 가 아니라 `setBook(null)` 이라 `dismissed` 도 안 감). 실패하면 「다시 시도」 토스트뿐 — 놓치면 스캔한 책이 대기에도 서재에도 없다.
- 실제 `registerBook` 의 대기 삭제 결과는 확인하지 않는다(`dataReal.ts:259` — `must` 없음) → 실패하면 등록된 책이 대기에 남음(일괄 시 건너뛰므로 손실은 없음).
- 고칠 곳(/build): 등록 화면에서는 실패 시 대기에 담기(선택).

### CC-15 · Minor · 확인 — 탈퇴 뒤 기기 저장소 잔존
- 서버: `delete-account` 가 카카오 연결 끊기 + `auth.admin.deleteUser`(`supabase/functions/delete-account/index.ts:15-33`). `profiles · user_books · user_book_events · register_queue · bulk_batches` 모두 `on delete cascade`(`init.sql:44 · 89 · 102 · 137 · 180`) → 기록 완전 삭제 ✓. 삭제 트리거는 탈퇴 중 이력을 다시 쓰지 않게 막혀 있음(168-171) ✓. `feedback` 은 `on delete set null`(193) — 내용은 익명으로 남음(개인정보 처리방침 표기 확인 필요). 카카오 직접 해제 웹훅도 같은 삭제(`kakao-unlink-webhook/index.ts:22-27`) ✓.
- 기기: `authReal.withdraw` 는 메모리 캐시만 비움(`src/lib/authReal.ts:94-101`). `localStorage` 의 `bookself.books.view`(`BooksScreen.tsx:29`) · `bookself.feedback-draft`(`dataReal.ts:139`)가 남는다 — 같은 기기 새 계정에 이전 사람의 보기 방식 · 쓰던 의견이 보일 수 있음.
- 모의 탈퇴(`handlers.ts:248-252`)는 서재 · 대기 · 히스토리 · 검색어를 비움 ✓(실제와 같은 범위).
- 고칠 곳(/build): 탈퇴 · 로그아웃 시 앱 저장소 키 정리.

### CC-16 · Minor · 확인 — 평가 표시 조건
- `canRate`(`src/lib/labels.ts:30`)의 `returned_read` 는 저장되지 않는 값(DB enum `init.sql:7` 에 없음) — 죽은 조건.
- 평가가 있으면 독서 상태를 읽기 전 · 읽는 중으로 돌려도 평가 칸과 값이 남는다(`!!b.rating`). 정책 공백 PQ-05.

---

## 3. 표 A 행별 대조

표기: ✓ = 정책과 같음 · ✗ = 다름(→ CC) · ? = 정책 미정(→ PQ) · — = 해당 없음.

| 행 | (a) 화면 | (b) 모의 handlers.ts | (c) 실제 dataReal.ts · DB | 판정 |
|---|---|---|---|---|
| A-01~03 등록 | 칩 → 창 닫고 `registerBook`(useBookManage.ts:163-190) · 토스트 · 첫 등록이면 토스트 없음 | `register()` 기본값 · 대기에서 뺌 · `hadHistory=true`(14-28 · 80-87) | insert 기본값 · 대기 삭제 · `first` = 이력 0건(249-261) | ✓ (실패 시 CC-14) |
| A-04 첫 등록 | register: `first-success`(RegisterScreen.tsx:99) · search: stage(SearchScreen.tsx:150) | `first = !hadHistory`(85) | `countHistory()===0`(251) · 이력은 삭제해도 남음 | ✓ 두 경로 같은 기준 |
| A-05 X → 대기 | `dismissed` → `queueAdd` + 토스트(이미 있으면 토스트 없음 · RegisterScreen.tsx:101-110) | 중복 없이 추가(152-156) | upsert ignoreDuplicates(312-315) | ✓ |
| A-06 search X | `dismissed` 무시(SearchScreen.tsx:154) | — | — | ✓ |
| A-07 다른 닫기 | 시트 `onOpenChange`(바깥 · 끌기 · Esc) · 뒤로 모두 `close()` → `dismissed`(BookManagePanel.tsx:325 · 319) | — | — | ? PQ-14 (현재 X 와 같게 동작) |
| A-10 내 책→빌린 책 | 대여중 강제 · 기억 없으면 종이책 · 평가 없음(useBookManage.ts:34 · 149) | 받은 값 저장(49-57) | 받은 값 저장 · DB 제약이 borrowed=renting 보장(init.sql:114-118) | ✗ CC-04 · ? PQ-04 |
| A-11 내 책→살 책 | 값 모두 비움 · `erased` → 책 화면만 되돌리기 토스트 | 저장 | 저장 · DB 제약 wish=값 없음(119-121) | 책 화면 ✓ / 그 밖 ✗ CC-05 |
| A-12 빌린 책→내 책 | 읽기 전 · 종이책(기억 없으면) | 저장 | 저장 | ✓ (형식 이어받기 ? PQ-04) |
| A-13 빌린 책→살 책 | `erased` true(대여중 값 있음) | 저장 | 저장 | 책 화면 ✓ / 그 밖 ✗ CC-05 |
| A-14 · A-15 살 책→내 책/빌린 책 | 기본값 | 저장 | 저장 | ✓ |
| A-16 창 안 왕복 | `stash` 로 보존 · 닫을 때 한 번 확정(useBookManage.ts:47 · 72 · 144-154) · 같으면 저장 안 함(87) | — | — | ✓ |
| A-17 패널 왕복 | 누를 때마다 `commit` · stash 유지 | 저장 2회 | update 2회 · 이력 2건 | ✓ (경합 CC-08) |
| A-20~23 독서 상태 | 시트 초안 → 닫을 때 / 패널 즉시 | 저장 | 저장 · 이력 update | ✓ |
| A-22 평가 유지 | 평가 유지 · 칸 계속 보임(labels.ts:30) | 저장 | 저장 | ? PQ-05 |
| A-24 형식 | 저장 | 저장 | 저장 · 이력 없음 | ✓ |
| A-25 없지만 읽음+eBook | eBook 고를 수 있음(BookManagePanel.tsx:128) | **저장(규칙 위반)** | **DB 거부 → 무한 실패** | ✗ CC-02 · ? PQ-02 |
| A-26 eBook 일 때 상태 칩 | 없지만 읽음 숨김(121) | — | — | ✓ |
| A-27 평가 · 해제 | 같은 칩 다시 누르면 해제(TileRow · BookManagePanel.tsx:37) | 저장 | 저장 | ✓ |
| A-28 빌린 책 형식 | 형식 칩 있음 | 저장 | 저장 | ✓ |
| A-29 빌린 책 평가 | **칸 없음**(129) | — | DB 는 허용 | ✗ CC-04 · ? PQ-03 |
| A-30 삭제 | 확인 → `deleteBook` · 시트 바로 닫힘 · 토스트(useBookManage.ts:193-211) | 서재에서 뺌(75-78) | delete · 이력 `delete` 남음 | ✓ (이력 ? PQ-08) |
| A-31 삭제 취소 | `DeleteConfirm` 취소 · 뒤로(BookManagePanel.tsx:162-188) | — | — | ✓ |
| A-32 읽었어요 | 형식 초안 반영(useBookManage.ts:221) · 토스트 2행동 | own · read_not_owned · **형식 유지** · borrowReturned(70) | own · read_not_owned · **eBook→종이책** · borrow_returned(231-241) | ✗ CC-03 · ? PQ-02 |
| A-33 안 읽었어요 | removed + 토스트(243-255) | 서재에서 뺌 · `removed` 보관(65-69) | delete(227-230) · 이력 `delete` | ✓ (이력 구분 ✗ CC-11) |
| A-34 질문 닫기 | 변화 없음(BookManagePanel.tsx:190-206) | — | — | ✓ |
| A-35 읽었어요 되돌리기 | `undoTo(b0)` — b0 = 반납 전 확정 값 | 제자리에서 값 교체(89-95) | upsert(onConflict) · 원래 `registered_at` · `borrow_returned=false`(264-278) | ✓ (실패 무음 ✗ CC-06) |
| A-36 안 읽었어요 되돌리기 | 같음 · 목록 · 검색 · 히스토리에 다시 넣음 | 맨 위로 다시 넣음 · 등록일 유지 | upsert 삽입 · 원래 등록일(`registeredAtOf` 20 · 27 · 271) · 이력 `register` 새로 생김 | ✓ (이력 ✗ CC-11 · 실패 ✗ CC-06) |
| A-37 지워짐 되돌리기 | 책 화면만(BooksScreen.tsx:162) | 값 교체 | upsert | 책 화면 ✓ / 그 밖 ✗ CC-05 |
| A-38 되돌리기 실패 | **무음**(useBookManage.ts:111-113) | — | — | ✗ CC-06 |
| A-39 저장 실패 | 패널은 값 되돌림 + 오류 토스트 · 시트는 이미 닫힘 + 오류 토스트(97-101) · 목록은 성공 때만 갱신(낙관적 갱신 없음) | — | `must` → ApiError | ✓ (패널 경합 ✗ CC-08) |
| A-40 대기 새로고침 | 진입 때 `registerSession`(RegisterScreen.tsx:135-147) | **메모리 — 새로고침 초기화** | 테이블 유지 | 실제 ✓ / 모의는 시험 대상 아님(CC-12) |
| A-41 대기 빼기 · 되돌리기 | 자리 복원(180-197) | 맨 뒤 추가 | 맨 뒤(added_at 지금) | 화면 ✓ / 새로고침 뒤 차례 ✗ CC-12 |
| A-42 대기 한 권 등록 | `registered` → 대기에서 뺌(97-98) | 대기에서 뺌(26) | 대기 delete(259 · 결과 미확인 CC-14) | ✓ |
| A-43 일괄 등록 | 선택 · 상태 · `preBulk` 기억(247-254) · 오류 처리 없음 | 각 책 `register` + 상태 덮기 · `lastBulk`(161-173) | 묶음 생성 · 차례대로 1ms 간격 · `statusFor` 보정 · 대기 삭제(320-333) | ✓ (오류 · 중복 ✗ CC-09) |
| A-44 일괄 되돌리기 | 선택 · 상태 · 차례 복원(161-177) · 잠금 · 오류 처리 없음 | 직전 묶음 한 번만(174-181) | **가장 최근 안 되돌린 묶음**(335-344) · 비원자 | ✗ CC-01 |
| A-45 일괄에 기존 책 | — | **덮어씀 · 되돌리면 통째 삭제** | 건너뜀 · 묶음 행만 되돌림 | ? PQ-09 · ✗ CC-10(모의) |
| A-46 재스캔 | `alreadyRegistered` → already 상태(RegisterScreen.tsx:123) | 서재 먼저 찾음(139-145) | `book-lookup` + 내 기록 조회(300-311) | ✓ |
| A-47 재검색 | 「서재에 있는 책」 + 배지 | 서재 전체 매칭 | 카카오 20권 안만 | ✗ CC-07 |
| A-48 오래된 화면에서 재등록 | `registerBook` | **기본값으로 덮어씀** | 유니크 위반 → 오류 반복 | ? PQ-10 · ✗ CC-10 |
| A-49 탈퇴 | 이중 클릭 방지 · 실패 알림(SettingsScreen.tsx:14-16 · flows F8-3a) | 계정 비움(248-252) | 서버 함수 · cascade 완전 삭제 | ✓ (기기 저장소 ✗ CC-15) |
| A-50 카카오 해제 웹훅 | — | — | `kakao-unlink-webhook` → deleteUser | ✓ |

## 4. 표 C 집계 두 경로 일치 확인

| 항목 | 화면 | 모의 | 실제 | 판정 |
|---|---|---|---|---|
| 탭 포함 조건 | `inTab`(labels.ts:33-37) · 내 책 필터는 own 탭만(BooksScreen.tsx:112-115 · 180-181) | — | — | ✓ C-01~C-04 |
| 마이 요약 | `api.shelfCounts` | `shelfCountsOf(db.library)`(handlers.ts:39) | `shelfCountsOf((await library()).books)`(dataReal.ts:204-206) | ✓ **같은 함수 · 같은 목록**. 칸 숫자 = `?tab=` 도착 탭 머리 권수(진입 때 필터 null · BooksScreen.tsx:93-95) |
| 첫 등록 · first-scan | `hadHistory`(BooksScreen.tsx:90) | `db.hadHistory`(삭제해도 true 유지) | 기록 > 0 또는 이력 > 0(dataReal.ts:200) | ✓ |
| 히스토리 묶음 · 합계 | `groupByYear`(HistoryScreen) | 서재 전부(살 책 포함) · `registeredAt` 날짜(184-205) | 서재 전부(살 책 포함) · 한국 시간 날짜(170-192) | ✓ 두 경로 같음 (살 책 포함 여부 ? PQ-11) |
| 히스토리 행 상태 | `borrowReturned && read_not_owned` → 「빌린 책 · 읽고 반납」, 그 밖 현재 상태(DayGroup.tsx:14-17) | borrowReturned 필드 | borrow_returned 컬럼 | ✓ (반납 뒤 상태를 바꾸면 표기가 사라짐 ? PQ-15) |
| 배지 | `badgesOf`(labels.ts:22-27) | — | — | ✓ C-10 |
| 검색 두 탭 | 서재에 있는 책 = `registered` | 서재 전체 매칭 | 카카오 20권 중 내 것 | ✗ CC-07 |

## 5. 실제 모드 오류 · 동시성 정리

- 낙관적 갱신: 시트 · 목록 · 검색 · 히스토리는 **서버 성공 뒤에만** 목록을 바꾼다(`patched` 는 성공 응답 뒤) → 롤백이 필요 없는 구조 ✓. 예외는 태블릿 패널 창 안 값(즉시 표시 → 실패 시 `setBook(before)`) — CC-08.
- 원자성 없는 다단계: 일괄 등록(CC-09) · 일괄 되돌리기(CC-01) · 단건 등록 뒤 대기 삭제(CC-14).
- 무음 실패: 되돌리기(CC-06) · 일괄 등록 · 일괄 되돌리기(CC-01 · CC-09).
- 세션 만료: `must` · `uid` 가 401 이면 로그인으로(dataReal.ts:64-80) ✓.

## 6. 브라우저 시험 담당에게 넘길 확인 포인트

1. (책 관리) 내 책 · 없지만 읽음 → 형식 eBook → 닫기: 모의는 저장되는지 / 실제는 오류 토스트가 반복되는지 — CC-02.
2. (책 관리) 검색 · 히스토리 · 등록(재스캔) 창에서 내 책(값 있음) → 살 책: 되돌리기 토스트 유무 — CC-05.
3. (책 관리) 내 책 · eBook · 좋아요 → 빌린 책 → 닫기 → 다시 내 책: 형식 · 평가 남는지 — CC-04.
4. (등록) 일괄 완료 화면 「되돌리기」 빠르게 두 번(실제 모드, 이전 묶음이 있는 계정) — CC-01. **실제 계정 데이터가 지워질 수 있으니 시험용 계정에서만.**
5. (등록) 모의 모드 대기 목록 새로고침 손실은 버그로 판정하지 않음 — CC-12.
6. (검색, 실제 모드) 서재에 있는 책을 저자명 · 흔한 제목으로 검색 — CC-07.
