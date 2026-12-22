// 문장 나누기(0-16b) · 이어지는 글(0-16d) · 500자 나눔 · 쪽 머리말 판별(0-16e) 단위 확인 — 글은 모두 지어낸 것이다(실제 책 글 아님).
// 무손실: 나눈 조각을 모두 같은 잇기 함수(joinParts — 보통 공백 하나 · 붙여 잇기 자리는 공백 없이)로 이으면 원문(공백 정리본)과 글자까지 같다. 프로젝트 루트에서: node design/04-build/unit/quote-split-run.mjs
import assert from "node:assert/strict";
import { endsWithEndMark, headerShape, joinParts, joinPicked, judgeItems, normalizeItemText, paragraphOf, partsOf, splitLong, splitLongPieces, textLen, QUOTE_SPLIT } from "/src/lib/quoteJudge.ts";

let pass = 0;
const ok = (name, fn) => {
  try {
    fn();
    pass += 1;
  } catch (e) {
    console.error(`FAIL ${name}\n  ${String(e.message).split("\n").slice(0, 6).join("\n  ")}`);
    process.exitCode = 1;
    throw e;
  }
};
const split = (text) => paragraphOf({ id: "t", text, top: 0, height: 0.1 }, 1).sentences;
const texts = (text) => split(text).map((s) => s.text);
const joined = (text) => joinParts(partsOf(split(text)));
const lossless = (text) => assert.equal(joined(text), normalizeItemText(text));

// [이름, 글, 기대 조각]
const cases = [
  ["1 끝 부호 · 두 문장", "새벽 시장은 아직 졸고 있었다. 노인은 말없이 귤 상자를 옮겼다.", ["새벽 시장은 아직 졸고 있었다.", "노인은 말없이 귤 상자를 옮겼다."]],
  ["1 ?! 하나로", "정말?! 그럴 리가 없어요. 다시 말해 보세요.", ["정말?! 그럴 리가 없어요.", "다시 말해 보세요."]],
  ["1 마침표 셋 이상", "그는 한참 말이 없었다... 이윽고 입을 열었다.", ["그는 한참 말이 없었다...", "이윽고 입을 열었다."]],
  ["2 공백 없이 이어지면 나누지 않음", "누리집 www.a.com 에 접속한 뒤 a.b 를 입력했다.", ["누리집 www.a.com 에 접속한 뒤 a.b 를 입력했다."]],
  ["3 각주 숫자 두 자리", "바람이 불었다.2 아이는 돌아섰다.", ["바람이 불었다.2", "아이는 돌아섰다."]],
  ["3 위첨자 · 대괄호 각주", "길이 끝났다.¹ 우리는 쉬었다.[3] 그리고 다시 걸었다.", ["길이 끝났다.¹", "우리는 쉬었다.[3]", "그리고 다시 걸었다."]],
  ["3 닫는 괄호", "그는 웃었다.) 아무도 몰랐다.", ["그는 웃었다.)", "아무도 몰랐다."]],
  ["4 숫자 사이 마침표 · 번호", "온도는 3.14도였다. 그는 1.5배라고 했다.", ["온도는 3.14도였다.", "그는 1.5배라고 했다."]],
  ["4 번호 낱말", "2. 두 번째 장면은 짧았다.", ["2. 두 번째 장면은 짧았다."]],
  ["4 네 자리 숫자는 연도(문장 끝)", "그 일은 2024. 그해 겨울에 끝났다.", ["그 일은 2024.", "그해 겨울에 끝났다."]],
  ["4 버전 번호", "버전 2.6.1 을 설치했다. 문제는 없었다.", ["버전 2.6.1 을 설치했다.", "문제는 없었다."]],
  ["5 영문 약어", "J. K. 롤링의 책을 읽었다.", ["J. K. 롤링의 책을 읽었다."]],
  ["5 Mr. · Dr.", "Mr. 김과 Dr. 박이 만났다. 둘은 웃었다.", ["Mr. 김과 Dr. 박이 만났다.", "둘은 웃었다."]],
  ["6 따옴표 + 서술", "“오늘은 비가 올까요?” 아이가 물었다. 노인은 대답하지 않았다.", ["“오늘은 비가 올까요?” 아이가 물었다.", "노인은 대답하지 않았다."]],
  ["6 따옴표 연속", "“비가 와요.” “그래요?” 둘은 웃었다.", ["“비가 와요.”", "“그래요?” 둘은 웃었다."]],
  ["6 곧은 따옴표", '"비가 와요." "그래요?" 둘은 웃었다.', ['"비가 와요."', '"그래요?" 둘은 웃었다.']],
  ["6 서술 뒤 따옴표", "그가 말했다. “비가 와요.” 아이는 웃었다.", ["그가 말했다.", "“비가 와요.” 아이는 웃었다."]],
  ["6 「」 따옴표", "「곧 도착해요.」 「서두르지 마세요.」 둘은 웃었다.", ["「곧 도착해요.」", "「서두르지 마세요.」 둘은 웃었다."]],
  ["7 짝 안 맞음(열린 채)", "“그가 말했다. 그리고 문을 닫았다. 아이는 돌아섰다.", ["“그가 말했다.", "그리고 문을 닫았다.", "아이는 돌아섰다."]],
  ["7 짝 안 맞음(곧은 따옴표 홀수)", '그가 "말했다. 아이는 돌아섰다.', ['그가 "말했다.', "아이는 돌아섰다."]],
  ["8 말줄임표 뒤 공백 + 글", "그는 한참 말이 없었다… 이윽고 입을 열었다.", ["그는 한참 말이 없었다…", "이윽고 입을 열었다."]],
  ["8 말줄임표로 시작", "… 그리고 나서 길을 떠났다. 아무도 따라오지 않았다.", ["… 그리고 나서 길을 떠났다.", "아무도 따라오지 않았다."]],
  ["9 짧은 조각 붙임", "아! 네. 그랬다.", ["아! 네. 그랬다."]],
  ["9 n=4 는 그대로", "비가 왔다.", ["비가 왔다."]],
  ["9 짧은 둘째 조각은 앞에", "그는 문을 열었다. 네. 이제 가자.", ["그는 문을 열었다. 네.", "이제 가자."]],
  ["10 문장 하나뿐", "새벽 시장은 아직 졸고 있었다.", ["새벽 시장은 아직 졸고 있었다."]],
  ["줄바꿈 · 연속 공백 정리", "새벽 시장은   아직\n졸고 있었다.\n노인은 갔다.", ["새벽 시장은 아직 졸고 있었다.", "노인은 갔다."]],
  ["끝 부호 없음", "앞 쪽에서 이어진 글이 이렇게 끝나고,", ["앞 쪽에서 이어진 글이 이렇게 끝나고,"]],
];
for (const [name, text, want] of cases) {
  ok(`나누기 ${name}`, () => {
    assert.deepEqual(texts(text), want);
    lossless(text);
  });
}

// 이어지는 글(0-16d)
ok("이어지는 글 (a) 끝 부호 없는 마지막 문장", () => {
  const s = split("새벽 시장은 졸고 있었다. 노인은 귤 상자를 옮기며 천천히 걸었고");
  assert.deepEqual(s.map((x) => x.cut), [false, true]);
});
ok("이어지는 글 (a) 문장 하나뿐인 문단도", () => assert.deepEqual(split("끝 부호 없이 끝난 문단").map((x) => x.cut), [true]));
ok("이어지는 글 끝 부호 있으면 없음 · 닫는 따옴표 · 각주", () => {
  assert.deepEqual(split("아이는 돌아섰다.").map((x) => x.cut), [false]);
  assert.deepEqual(split("“비가 와요.”").map((x) => x.cut), [false]);
  assert.deepEqual(split("바람이 불었다.2").map((x) => x.cut), [false]);
});

// 500자 나눔
const longParts = (s) => splitLong(s);
const mk = (n, unit) => unit.repeat(Math.ceil(n / unit.length)).slice(0, n);
ok("500자 이하는 그대로", () => assert.deepEqual(longParts(mk(500, "가나다 ")), [mk(500, "가나다 ")]));
ok("500자 나눔 · 쉼표 우선 · 균형 · 무손실", () => {
  const sentence = `${mk(240, "가나다라 마바사 ").trim()}, ${mk(230, "아자차카 타파하 ").trim()}, ${mk(60, "마바 ").trim()}.`;
  assert.ok(textLen(sentence) > 500);
  const parts = splitLong(sentence);
  assert.equal(parts.length, 2);
  parts.forEach((p) => assert.ok(textLen(p) <= QUOTE_SPLIT.maxLen));
  assert.ok(parts[0].endsWith(","), `쉼표에서 나눔: ${parts[0].slice(-8)}`);
  assert.equal(joinParts(splitLongPieces(sentence).map((p, i) => ({ ...p, itemId: "x", idx: i }))), sentence);
  // 고르게: 520자 근처를 500 + 20 으로 치우쳐 자르지 않는다
  assert.ok(Math.abs(textLen(parts[0]) - textLen(parts[1])) < 200);
});
ok("500자 나눔 · 쉼표 없으면 띄어쓰기", () => {
  const sentence = `${mk(300, "가나다라 마바사 ").trim()} ${mk(260, "아자차카 타파하 ").trim()}.`;
  const parts = splitLong(sentence);
  assert.equal(parts.length, 2);
  parts.forEach((p) => assert.ok(textLen(p) <= 500 && !p.startsWith(" ") && !p.endsWith(" ")));
  assert.equal(joinParts(splitLongPieces(sentence).map((p, i) => ({ ...p, itemId: "x", idx: i }))), sentence);
});
ok("500자 나눔 · 공백도 쉼표도 없으면 목표 위치에서 자름", () => {
  const sentence = mk(620, "가나다라");
  const parts = splitLong(sentence);
  assert.equal(parts.length, 2);
  parts.forEach((p) => assert.ok(textLen(p) <= 500));
  assert.equal(parts.join(""), sentence);
  assert.equal(joinParts(splitLongPieces(sentence).map((p, i) => ({ ...p, itemId: "x", idx: i }))), sentence);
});
ok("1100자 → 3조각 · 이어지는 글은 마지막 조각만 빼고 모두", () => {
  const body = Array.from({ length: 28 }, (_, i) => `${mk(38, "가나다라 마바사 ").trim()}${i % 3 === 2 ? "," : ""}`).join(" ");
  const para = paragraphOf({ id: "L", text: `${body}.`, top: 0, height: 0.2 }, 1);
  assert.ok(textLen(`${body}.`) > 1000);
  assert.equal(para.sentences.length, 3);
  assert.deepEqual(para.sentences.map((s) => s.cut), [true, true, false]);
  para.sentences.forEach((s) => assert.ok(textLen(s.text) <= 500));
  assert.equal(joinParts(partsOf(para.sentences)), `${body}.`);
});
ok("500자 나눔 마지막 조각이 끝 부호 없으면 (a) 로 표시", () => {
  const para = paragraphOf({ id: "L", text: mk(620, "가나다라 마바사 ").trim(), top: 0, height: 0.2 }, 1);
  assert.deepEqual(para.sentences.map((s) => s.cut), [true, true]);
});

// 붙여 잇기 (rv-266 · 0-16a · 0-16d 5 · 6 · 측정 ⓞ)
const NOSPACE = mk(1100, "가나다라");
const noSpacePara = () => paragraphOf({ id: "N", text: NOSPACE, top: 0, height: 0.2 }, 1);
const judgedOf = (para) => ({ ordered: [para.item], paras: [para], headers: [], faints: [] });
ok("붙여 잇기 · 공백 · 쉼표 없는 긴 글 — 자름 자리마다 joinNext", () => {
  const p = noSpacePara();
  assert.equal(p.sentences.length, 3);
  assert.deepEqual(p.sentences.map((s) => s.joinNext), [true, true, false]);
  p.sentences.forEach((s) => assert.ok(textLen(s.text) <= 500));
});
ok("붙여 잇기 · 조각을 모두 고르면 원문과 글자까지 같다 · 상태 줄 m자 = 원문 글자 수", () => {
  const p = noSpacePara();
  const all = new Set(p.sentences.map((s) => s.id));
  const text = joinPicked(judgedOf(p), all);
  assert.equal(text, NOSPACE);
  assert.equal(textLen(text), textLen(NOSPACE));
  assert.equal(text.includes(" "), false);
});
ok("붙여 잇기 · 바로 이어진 둘만 고르면 공백 없이 · 떨어진 둘(사이 빠짐)은 공백 하나 · 하나만 고르면 그 글", () => {
  const p = noSpacePara();
  const [a, b, c] = p.sentences;
  assert.equal(joinPicked(judgedOf(p), new Set([a.id, b.id])), a.text + b.text);
  assert.equal(joinPicked(judgedOf(p), new Set([b.id, c.id])), b.text + c.text);
  assert.equal(joinPicked(judgedOf(p), new Set([a.id, c.id])), `${a.text} ${c.text}`);
  assert.equal(joinPicked(judgedOf(p), new Set([b.id])), b.text);
});
ok("붙여 잇기 · 띄어쓰기 · 쉼표 + 공백에서 자른 조각은 표지 없음(공백 하나가 원문과 같다)", () => {
  const sp = `${mk(300, "가나다라 마바사 ").trim()} ${mk(260, "아자차카 타파하 ").trim()}.`;
  assert.deepEqual(splitLongPieces(sp).map((x) => x.joinNext), [false, false]);
  const cm = `${mk(240, "가나다라 마바사 ").trim()}, ${mk(230, "아자차카 타파하 ").trim()}, ${mk(60, "마바 ").trim()}.`;
  assert.deepEqual(splitLongPieces(cm).map((x) => x.joinNext), [false, false]);
});
ok("붙여 잇기 · 공백 없이 이어진 쉼표(가,나)에서 자르면 표지", () => {
  const sentence = `${mk(300, "가나다라").trim()},${mk(320, "마바사아")}`;
  const parts = splitLongPieces(sentence);
  assert.equal(parts.length, 2);
  assert.ok(parts[0].text.endsWith(","));
  assert.equal(parts[0].joinNext, true);
  assert.equal(joinParts(parts.map((x, i) => ({ ...x, itemId: "x", idx: i }))), sentence);
});
ok("붙여 잇기 · 다른 문장(끝 부호에서 나눈) 사이는 늘 공백 하나", () => {
  const para = paragraphOf({ id: "M", text: `첫 문장은 짧았다. ${NOSPACE}`, top: 0, height: 0.2 }, 1);
  assert.equal(para.sentences[0].joinNext, false);
  assert.equal(joinPicked(judgedOf(para), new Set(para.sentences.map((s) => s.id))), `첫 문장은 짧았다. ${NOSPACE}`);
});

// 쪽 머리말 판별(0-16e)
const item = (id, text, top, confidence) => ({ id, text, top, height: 0.05, ...(confidence === undefined ? {} : { confidence }) });
const verdict = (items) => {
  const j = judgeItems(items);
  return { body: j.paras.map((p) => p.item.id), header: j.headers.map((l) => l.id), faint: j.faints.map((l) => l.id) };
};
const BODY = "새벽 시장은 아직 졸고 있었다. 노인은 말없이 귤 상자를 옮겼다.";
ok("머리말 · 첫 항목과 마지막 항목", () => {
  const v = verdict([item("a", "38 가상의 책 제목", 0.05), item("b", BODY, 0.2), item("c", "49", 0.9)]);
  assert.deepEqual(v, { body: ["b"], header: ["a", "c"], faint: [] });
});
ok("머리말 · 숫자 + 제목 · 제목 + 숫자 꼴", () => {
  const v = verdict([item("a", "1부_ 마을의 아침 49", 0.05), item("b", BODY, 0.2)]);
  assert.deepEqual(v.header, ["a"]);
});
ok("머리말 아님 · 끝 부호 문장(3시에 왔다.)", () => assert.deepEqual(verdict([item("a", "3시에 왔다.", 0.05), item("b", BODY, 0.2)]).header, []));
ok("머리말 아님 · 가운데 낀 각주 숫자 2 는 본문", () => {
  const v = verdict([item("a", BODY, 0.1), item("m", "2", 0.4, 0.98), item("c", "노인은 대답하지 않고 하늘 한쪽을 올려다보았다.", 0.8)]);
  assert.deepEqual(v, { body: ["a", "m", "c"], header: [], faint: [] });
});
ok("머리말 아님 · 숫자 없는 짧은 항목 · 24자 초과 · 긴 문단", () => {
  assert.deepEqual(verdict([item("a", "느리게 걷는 사람들", 0.05), item("b", BODY, 0.2)]).header, []);
  assert.deepEqual(verdict([item("a", "가나다라마바사아자차카타파하가나다라마바사아자 12", 0.05), item("b", BODY, 0.2)]).header, []);
  assert.deepEqual(verdict([item("a", BODY, 0.05), item("b", `${BODY} 1`.repeat(3), 0.2)]).header, []);
});
ok("머리말 · 흐림 판정이 먼저 — 흐린 조각은 첫 항목 자리를 비켜 준다", () => {
  const v = verdict([item("f", "$", 0.02, 0.4), item("a", "38 가상의 책 제목", 0.05), item("b", BODY, 0.2)]);
  assert.deepEqual(v, { body: ["b"], header: ["a"], faint: ["f"] });
});
ok("머리말 · 항목이 하나뿐이면 첫이자 마지막", () => assert.deepEqual(verdict([item("a", "128", 0.5)]).header, ["a"]));
ok("머리말 · 위치 순으로 읽은 순서를 세운다(서버 순서가 어긋나도)", () => {
  const v = verdict([item("b", BODY, 0.2), item("c", "49", 0.9), item("a", "38 가상의 책 제목", 0.05)]);
  assert.deepEqual(v.header, ["a", "c"]);
});
ok("headerShape ② ~ ④ 표", () => {
  assert.deepEqual(headerShape("38 가상의 책 제목"), { n: 8, digit: true, endMark: false, ok: true });
  assert.equal(headerShape("1부_ 마을의 아침 49").n, 9);
  assert.equal(headerShape("3시에 왔다.").ok, false);
  assert.equal(headerShape("제목만 있는 쪽").ok, false);
});
ok("endsWithEndMark", () => {
  assert.equal(endsWithEndMark("끝났다."), true);
  assert.equal(endsWithEndMark("“끝났다.”"), true);
  assert.equal(endsWithEndMark("끝났다.2"), true);
  assert.equal(endsWithEndMark("끝났다.[3]"), true);
  assert.equal(endsWithEndMark("끝났다…"), true);
  assert.equal(endsWithEndMark("제 3.14"), false);
  assert.equal(endsWithEndMark("쪽 128"), false);
  assert.equal(endsWithEndMark("이렇게 끝나고,"), false);
});
ok("본문 판정 문단 번호 · 문장 id · 읽은 순서", () => {
  const j = judgeItems([item("a", BODY, 0.1), item("b", "아이는 돌아섰다.", 0.3)]);
  assert.deepEqual(j.paras.map((p) => [p.index, p.sentences.map((s) => s.id)]), [[1, ["a#0", "a#1"]], [2, ["b#0"]]]);
});

console.log(`quote-split 단위 확인 ${pass}건 통과`);
