// 위치 순(챕터별로 모음) 단위 확인 — screens.json memo-list 「기대 순서(12개)」 와 구현 결과가 같은지 비교한다.
//   node design/04-build/unit/run-check.mjs   (프로젝트 루트에서 · 파이프 없이 — esbuild 로 src 의 .ts 를 묶어 돌린다)
// 결과는 design/04-build/unit/sort-position.result.json 에 남는다 (PASS 이면 종료 코드 0).
import { readFileSync, writeFileSync } from "node:fs";
import { positionOrder, chapterChips, lastChapter, liftMatchingChips, normChapter } from "../../../src/lib/memo.ts";
import { initialMemos, MEMO_BOOK } from "../../../src/mocks/data/db.ts";

const memos = initialMemos().filter((m) => m.bookId === MEMO_BOOK.memos);
const label = (m) => [normChapter(m.chapter) || null, m.page !== null ? `${m.page}쪽` : null].filter(Boolean).join(" · ") || "(위치 없음)";

// 기대 순서 — screens.json memo-list.purpose 「기대 순서(12개)」 (같은 4장 · 80쪽 둘은 최근 고친 순)
const expected = [
  "프롤로그 · 20쪽",
  "1장",
  "2장",
  "3장 · 45쪽",
  "3장",
  "60쪽",
  "4장 · 80쪽",
  "4장 · 80쪽",
  "7장 오래 남는 문장 모아 보기 노트 · 120쪽",
  "10장",
  "서문",
  "(위치 없음)",
];
const got = positionOrder(memos);
const gotLabels = got.map(label);
const checks = [];
const check = (name, ok, detail) => checks.push({ name, ok, detail });

check("모의 데이터가 12개", memos.length === 12, memos.length);
check("20자 챕터 카드가 정확히 20자", [...normChapter(memos.find((m) => m.page === 120)?.chapter)].length === 20, normChapter(memos.find((m) => m.page === 120)?.chapter));
check("위치 순 결과가 기대 순서 12개와 같다", JSON.stringify(gotLabels) === JSON.stringify(expected), { expected, got: gotLabels });
// 4장 · 80쪽 둘 — 최근 고친 순(m-031-10 이 m-031-11 보다 앞)
const four = got.filter((m) => normChapter(m.chapter) === "4장").map((m) => m.id);
check("같은 4장 · 80쪽 두 메모는 최근 고친 순", JSON.stringify(four) === JSON.stringify(["m-031-10", "m-031-11"]), four);
// 입력 순서가 달라도 같은 결과(안정성)
const shuffled = [...memos].reverse();
check("입력 순서와 상관없이 같은 순서", JSON.stringify(positionOrder(shuffled).map((m) => m.id)) === JSON.stringify(got.map((m) => m.id)));
// 같은 3장이 갈리지 않는다
const idx3 = got.map((m, i) => (normChapter(m.chapter) === "3장" ? i : -1)).filter((i) => i >= 0);
check("같은 챕터(3장)는 한곳에 모인다", idx3.length === 2 && idx3[1] - idx3[0] === 1, idx3);
// 「3장」 · 「제3장」 — 숫자가 같고 이름이 다르면 각자 묶이고 가장 앞 쪽수 순 → 쪽수 없는 쪽이 뒤 → 가나다
const mk = (id, chapter, page, at) => ({ id, bookId: "b", body: id, chapter, page, writtenAt: at });
const tie = positionOrder([mk("a", "3장", null, "2026-01-01"), mk("b", "제3장", 10, "2026-01-02"), mk("c", "3장", 5, "2026-01-03")]).map((m) => m.id);
check("숫자가 같고 이름이 다른 챕터는 가장 앞 쪽수 순", JSON.stringify(tie) === JSON.stringify(["c", "a", "b"]), tie);
// 한 챕터 안: 쪽수 순 → 쪽수 없는 메모 → 같은 값은 최근 고친 순
const within = positionOrder([mk("x1", "1장", null, "2026-01-01"), mk("x2", "1장", 30, "2026-01-01"), mk("x3", "1장", 10, "2026-01-01"), mk("x4", "1장", null, "2026-02-01")]).map((m) => m.id);
check("한 챕터 안: 쪽수 순 → 쪽수 없음(최근 고친 순)", JSON.stringify(within) === JSON.stringify(["x3", "x2", "x4", "x1"]), within);
// 숫자 있는 챕터는 쪽수 유무와 상관없이 숫자 순 (쪽수 없는 1장이 12장 · 300쪽 뒤로 밀리지 않는다) · 「2부 1장」은 2 → 1
const num = positionOrder([mk("n12", "12장", 300, "2026-01-01"), mk("n1", "1장", null, "2026-01-01"), mk("n21", "2부 1장", null, "2026-01-01"), mk("n3", "3장", 40, "2026-01-01")]).map((m) => m.id);
check("숫자 챕터는 숫자 순(쪽수 없는 1장이 앞)", JSON.stringify(num) === JSON.stringify(["n1", "n21", "n3", "n12"]), num);
// 숫자도 쪽수도 없는 챕터는 챕터 묶음 끝에 가나다순 · 위치 없는 메모는 맨 끝
const tail = positionOrder([mk("z", "후기", null, "2026-01-01"), mk("s", "서문", null, "2026-01-01"), mk("p", null, null, "2026-03-01"), mk("c1", "1장", null, "2026-01-01")]).map((m) => m.id);
check("쪽수 · 숫자 없는 챕터는 가나다순 · 위치 없음은 맨 끝", JSON.stringify(tail) === JSON.stringify(["c1", "s", "z", "p"]), tail);

// 칩 — 최근 고친 순 · 같은 글 합침 · 최대 4 · 첫 숫자가 같은 칩이 앞으로
const chipMemos = [mk("1", "3장", null, "2026-01-05"), mk("2", " 제2장 ", null, "2026-01-04"), mk("3", "3장", null, "2026-01-03"), mk("4", "2부 1장", null, "2026-01-02"), mk("5", "7장 오래 남는 문장 모아 보기 노트", null, "2026-01-01"), mk("6", "프롤로그", null, "2025-12-01")];
check("칩: 같은 글은 합치고 최근 고친 순으로 최대 4개", JSON.stringify(chapterChips(chipMemos)) === JSON.stringify(["3장", "제2장", "2부 1장", "7장 오래 남는 문장 모아 보기 노트"]), chapterChips(chipMemos));
check("미리 채움: 마지막 고친 메모의 챕터", lastChapter(chipMemos) === "3장", lastChapter(chipMemos));
check("미리 채움: 지운 메모(목록에서 빠진 메모)는 건너뛴다", lastChapter(chipMemos.slice(1)) === "제2장", lastChapter(chipMemos.slice(1)));
const afterPageOnly = [mk("p2", null, 12, "2026-01-09"), mk("c3", "3장", null, "2026-01-05"), mk("c2", "제2장", null, "2026-01-04")];
check("미리 채움: 3장 메모 뒤 쪽수만 메모가 있어도 3장", lastChapter(afterPageOnly) === "3장", lastChapter(afterPageOnly));
check("미리 채움: 챕터가 적힌 메모가 하나도 없으면 빈 칸", lastChapter([mk("q", null, 5, "2026-01-01"), mk("r", "  ", null, "2026-01-02")]) === "" && lastChapter([]) === "");
const lifted = liftMatchingChips(["프롤로그", "2장", "제3장", "3장"], "3");
check("입력 「3」 → 첫 숫자가 같은 「제3장」 · 「3장」이 앞(최근 순 유지)", JSON.stringify(lifted) === JSON.stringify(["제3장", "3장", "프롤로그", "2장"]), lifted);
check("입력을 지우면 원래 순서", JSON.stringify(liftMatchingChips(["프롤로그", "2장", "제3장", "3장"], "")) === JSON.stringify(["프롤로그", "2장", "제3장", "3장"]));
check("「13」은 「3장」과 다른 숫자", JSON.stringify(liftMatchingChips(["1장", "3장"], "13")) === JSON.stringify(["1장", "3장"]));

const pass = checks.every((c) => c.ok);
const result = { verdict: pass ? "PASS" : "FAIL", ranAt: new Date().toISOString(), total: checks.length, passed: checks.filter((c) => c.ok).length, checks };
writeFileSync("design/04-build/unit/sort-position.result.json", JSON.stringify(result, null, 2) + "\n");
console.log(`${result.verdict} ${result.passed}/${result.total}`);
for (const c of checks.filter((x) => !x.ok)) console.log("FAIL", c.name, JSON.stringify(c.detail));
process.exit(pass ? 0 : 1);
