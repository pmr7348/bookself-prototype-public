// 흐린 줄 판정 단위 확인 — design-rules 0-15b ① 표 · 실제 사례 대조. 프로젝트 루트에서: node design/04-build/unit/quote-faint-run.mjs
import assert from "node:assert/strict";
import { isFaintLine, lineCharCount, QUOTE_FAINT } from "/src/lib/quote.ts";

// [글, 확신도(없으면 undefined), 기대 흐림 여부, 표의 어느 줄]
const cases = [
  ["$", 0.99, true, "① n=0"],
  ["— …", 1, true, "① 기호만"],
  ["G", 0.99, true, "② 한 글자 낱자(확신도 무관)"],
  ["A", undefined, true, "② 확신도 없어도"],
  ["02", 0.97, false, "③ 쪽수 · 확신도 충분"],
  ["02", 0.59, true, "③ 쪽수 · 확신도 낮음"],
  ["3", 0.6, false, "③ 한 자리 숫자 · 경계(미만 비교)"],
  ["128", 0.6, false, "③ 세 자리"],
  ["1280", 0.7, true, "⑤ 숫자만이지만 n=4 는 ③ 밖 → 짧은 줄 기준(0.75 미만)"],
  ["1280", 0.8, false, "⑤ 같은 줄 · 확신도 충분"],
  ["AN", 0.89, true, "④ n=2 · 0.90 미만"],
  ["AN", 0.9, false, "④ 경계"],
  ["AN", undefined, false, "④ 확신도 없음 → 1"],
  ["En Of", 0.74, true, "⑤ n=4 · 0.75 미만"],
  ["En Of", 0.75, false, "⑤ 경계"],
  ["거기는 별", 0.6, true, "⑤ n=4"],
  ["여섯글자글자", 0.74, true, "⑤ n=6 경계"],
  ["일곱글자글자글", 0.6, false, "⑥ n=7 · 0.60 경계"],
  ["vas is se pa", 0.44, true, "⑥ n=9"],
  ["정량 데이터를 정제해보자", 0.95, false, "⑥ 보통"],
  ["정량 데이터를 정제해보자", undefined, false, "⑥ 확신도 없음"],
];
for (const [text, confidence, want, why] of cases) assert.equal(isFaintLine({ text, confidence }), want, `${JSON.stringify(text)} c=${confidence} — ${why}`);
assert.deepEqual(lineCharCount("$ 12 가나 — A"), { n: 5, digitsOnly: false });
assert.deepEqual(lineCharCount(" 3 "), { n: 1, digitsOnly: true });
assert.equal(Object.keys(QUOTE_FAINT).length, 7);
console.log(`quote-faint: ${cases.length}건 통과`);
