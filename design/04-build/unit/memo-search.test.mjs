// 메모 찾기 순수 함수 단위 검사 — `node design/04-build/unit/memo-search.test.mjs` (프로젝트 루트에서)
import assert from "node:assert/strict";
import { termsOf, matchesAll, segments, bodySnippet, lineClip, countMonths, groupYears, pushRecent, sameQuery, clipFrom, monthsFromRpc } from "../../../src/lib/memoSearch.ts";

const F = (body, chapter = null, bookTitle = "책") => ({ body, chapter, bookTitle });

// 낱말: 앞뒤 공백 · 대소문자 · 여러 낱말 · 중복
assert.deepEqual(termsOf("  밑줄  "), ["밑줄"]);
assert.deepEqual(termsOf("Moon  LIGHT"), ["moon", "light"]);
assert.deepEqual(termsOf("a A a"), ["a"]);
assert.deepEqual(termsOf("   "), []);

// 한 글자부터 · 본문 · 책 제목 · 챕터
assert.equal(matchesAll(F("바다 장면"), termsOf("바")), true);
assert.equal(matchesAll(F("바다 장면", "3장"), termsOf("3장")), true);
assert.equal(matchesAll(F("바다", null, "달빛 서점"), termsOf("서점")), true);
assert.equal(matchesAll(F("바다"), termsOf("하늘")), false);
assert.equal(matchesAll(F("바다"), []), false);
// 대소문자 · 앞뒤 공백 무시
assert.equal(matchesAll(F("Moon Light"), termsOf(" moon ")), true);
assert.equal(matchesAll(F("moon"), termsOf("MOON")), true);
// AND — 흩어져 있어도 모두 있으면 · 하나라도 없으면 아니다 · 본문 · 제목 · 챕터에 나뉘어도 된다
assert.equal(matchesAll(F("밑줄 친 문장", "3장", "느린 책"), termsOf("밑줄 느린 3장")), true);
assert.equal(matchesAll(F("밑줄 친 문장"), termsOf("밑줄 하늘")), false);

// 강조 조각
assert.deepEqual(segments("밑줄 친 밑줄", ["밑줄"]), [
  { text: "밑줄", mark: true },
  { text: " 친 ", mark: false },
  { text: "밑줄", mark: true },
]);
assert.deepEqual(segments("Moon", ["moon"]), [{ text: "Moon", mark: true }]);
assert.deepEqual(segments("가나다", ["나", "나다"]), [{ text: "가", mark: false }, { text: "나다", mark: true }]); // 겹침 합치기
assert.deepEqual(segments("없음", ["밑줄"]), [{ text: "없음", mark: false }]);

// 조각 — 본문 낱말 앞 약 20자 · 공백 경계 · 앞 「…」
const long = "하나 둘 셋 넷 다섯 여섯 일곱 여덟 아홉 열 열하나 열둘 열셋 밑줄 친 문장은 따로 옮겨 적는다";
const sn = bodySnippet(long, ["밑줄"]);
assert.equal(sn.leading, true);
assert.ok(sn.text.includes("밑줄"));
assert.ok(long.includes(sn.text));
assert.ok(!/^\S*$/.test(sn.text) || sn.text.startsWith("밑줄"));
const idx = sn.text.indexOf("밑줄");
assert.ok(idx <= 21 && idx >= 12, `낱말 앞 글자 수 ${idx}`);
// 낱말이 앞쪽이면 조각 없이 그대로
assert.equal(bodySnippet("밑줄 친 문장", ["밑줄"]).leading, false);
// 본문에 낱말이 없으면(제목 · 챕터에서만 걸림) 조각 없음 → 본문은 앞 3줄 그대로
assert.equal(bodySnippet("바다 이야기", ["서점"]), null);
// 여러 낱말은 본문에서 처음 나오는 낱말 기준
const two = bodySnippet("앞 글 아주 길게 이어지는 문장이 계속 나오다가 둘째 낱말이 먼저 나오고 한참 뒤에야 첫째 낱말이 나온다", ["첫째", "둘째"]);
assert.ok(two.text.includes("둘째"));
// 공백이 없는 긴 글은 글자 수대로 자른다
assert.equal(clipFrom("가".repeat(50) + "밑줄", 50, 20).text.startsWith("가"), true);

// 챕터 · 제목 줄임
const ch = lineClip("1부 느리게 읽는 사람들의 첫 번째 장 밑줄 노트", ["밑줄"]);
assert.equal(ch.leading, true);
assert.ok(ch.text.indexOf("밑줄") <= 5);
assert.equal(lineClip("3장", ["밑줄"]), null);

// 달 세기 · 연도 머리
const times = ["2026-11-30T10:00:00", "2026-11-02T10:00:00", "2026-10-30T10:00:00", "2025-03-05T10:00:00"].map((s) => new Date(s).toISOString());
const months = countMonths(times);
assert.deepEqual(months.map((m) => [m.key, m.count]), [["2026-11", 2], ["2026-10", 1], ["2025-03", 1]]);
assert.deepEqual(groupYears(months).map((g) => g.year), [2026, 2025]); // 해가 둘 이상이면 연도 머리
assert.equal(groupYears(months.slice(0, 2))[0].year, null); // 한 해뿐이면 없음
const many = Array.from({ length: 13 }, (_, i) => ({ key: `${2026 - Math.floor(i / 12)}-${String(12 - (i % 12)).padStart(2, "0")}`, year: 2026 - Math.floor(i / 12), month: 12 - (i % 12), count: 1 }));
const grouped = groupYears(many);
assert.deepEqual(grouped.map((g) => g.year), [2026, 2025]);
assert.equal(groupYears(many.slice(0, 12))[0].year, null); // 한 해뿐이면 연도 머리 없음(줄 수 무관)
assert.deepEqual(groupYears(many.slice(11, 13)).map((g) => g.year), [2026, 2025]); // 해가 둘이면 줄이 둘뿐이어도 묶는다

// 최근 검색어 — 같은 말 맨 위 · 최대 5 · 낱말 순서만 달라도 다른 말
let r = [];
for (const q of ["a", "b", "c", "d", "e", "f"]) r = pushRecent(r, q);
assert.deepEqual(r, ["f", "e", "d", "c", "b"]);
assert.deepEqual(pushRecent(r, "d"), ["d", "f", "e", "c", "b"]);
assert.deepEqual(pushRecent(r, "  D  "), ["D", "f", "e", "c", "b"]);
assert.deepEqual(pushRecent(r, "   "), r);
assert.equal(sameQuery("밑줄  친", " 밑줄 친"), true);

// 서버 함수 결과 → 달 줄 (bigint 문자열 · 순서 · 잘못된 줄 건너뜀) · countMonths 와 같은 모양
const rpc = monthsFromRpc([{ ym: "2025-03", n: "3" }, { ym: "2026-11", n: 14 }, { ym: "bad", n: 1 }, { ym: "2026-10", n: 0 }]);
assert.deepEqual(rpc, [{ key: "2026-11", year: 2026, month: 11, count: 14 }, { key: "2025-03", year: 2025, month: 3, count: 3 }]);
assert.deepEqual(monthsFromRpc([]), []);
assert.deepEqual(Object.keys(rpc[0]).sort(), Object.keys(countMonths([new Date().toISOString()])[0]).sort());

console.log("memo-search 단위 검사 통과");
