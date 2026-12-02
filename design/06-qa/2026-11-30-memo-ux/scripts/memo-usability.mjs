// 메모 기능 사용성 테스트 (코디네이터 직접 · 2026-11-30)
// 실행: 프로젝트 루트에서  node design/06-qa/2026-11-30-memo-ux/scripts/memo-usability.mjs
// 모의 모드 서버(http://127.0.0.1:5853)만 쓴다 — 실제 계정 · 데이터 미접촉. 모의 데이터는 새로고침하면 처음으로 돌아간다.
// 과업마다 사용자가 하는 순서대로 누르고, 누른 횟수 · 스크롤 횟수 · 막힌 지점 · 화면을 남긴다.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const HERE = dirname(fileURLToPath(import.meta.url));
const EV = join(HERE, "..", "evidence");
mkdirSync(EV, { recursive: true });
const BASE = "http://127.0.0.1:5853";
const log = [];
let cur = null;

function task(id, title, size) { cur = { id, title, size, steps: [], taps: 0, swipes: 0, notes: [], ok: null }; log.push(cur); }
async function shot(page, name) { const f = `${cur.id}-${cur.size}-${String(cur.steps.length).padStart(2, "0")}-${name}.png`; await page.screenshot({ path: join(EV, f) }); return f; }
async function step(page, name, fn) {
  const t0 = Date.now(); let err = null;
  try { await fn(); } catch (e) { err = String(e.message || e).split("\n")[0]; }
  let file = null;
  try { await page.waitForTimeout(450); file = await shot(page, name); } catch (e) { err = (err ? err + " / " : "") + "화면 기록 실패: " + String(e.message || e).split("\n")[0]; }
  cur.steps.push({ name, ms: Date.now() - t0, file, err });
  console.log(`[${cur.id}] ${name} ${err ? "✗ " + err : "✓"}`);
  writeFileSync(join(HERE, "..", "run-log.json"), JSON.stringify(log, null, 1));
  if (err) cur.notes.push(`막힘: ${name} — ${err}`);
}
const tap = async (page, loc) => { await loc.first().scrollIntoViewIfNeeded(); await loc.first().click(); cur.taps++; };
const tid = (page, id) => page.getByTestId(id);
const note = (s) => cur.notes.push(s);
const vis = async (loc) => { try { return await loc.first().isVisible(); } catch { return false; } };
// 사용자가 손가락으로 넘기듯 한 화면의 70%씩 내린다 — 대상이 보이면 멈춘다
async function swipeUntil(page, loc, max = 25) {
  for (let i = 0; i < max; i++) {
    const box = await loc.first().boundingBox().catch(() => null);
    const vh = page.viewportSize().height;
    if (box && box.y > 60 && box.y + box.height < vh - 90 && (await vis(loc))) return i;
    await page.mouse.move(200, vh / 2); await page.mouse.wheel(0, Math.round(vh * 0.7)); cur.swipes++;
    await page.waitForTimeout(250);
  }
  return -1;
}
const mainTop = (page) => page.evaluate(() => (document.querySelector(".shell__main") || document.scrollingElement).scrollTop);

const browser = await chromium.launch({ channel: "chrome" });

// ───────────────── 모바일 375 ─────────────────
{
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();

  task("T1", "읽는 중인 책에 첫 메모 남기기", "mobile");
  await step(page, "서재", async () => { await page.goto(`${BASE}/books?state=default`, { waitUntil: "networkidle" }); });
  await step(page, "메모 없는 읽는 중 책 열기", async () => { await tap(page, tid(page, "book-card-reading-no-memo")); await tid(page, "book-manage-sheet").first().waitFor(); });
  await step(page, "책 관리 창에서 메모 줄 찾기", async () => {
    const row = page.locator('[data-testid="memo-row"], [data-testid="memo-row-empty"]');
    const n = await swipeUntil(page, row); note(`책 관리 창에서 메모 줄까지 넘긴 횟수 ${n}`);
    await tap(page, row);
  });
  await step(page, "메모 쓰기 화면", async () => {
    if (await vis(tid(page, "memo-write-button"))) await tap(page, tid(page, "memo-write-button"));
    await tid(page, "memo-input").first().waitFor();
    note(`챕터 칸 처음 값: 「${await tid(page, "memo-chapter-input").first().inputValue()}」`);
  });
  await step(page, "챕터 · 쪽수 · 본문 입력", async () => {
    await tid(page, "memo-chapter-input").first().fill("1장"); cur.taps++;
    await tid(page, "memo-page-input").first().fill("12"); cur.taps++;
    await tid(page, "memo-input").first().fill("첫 장부터 문장이 짧고 단단하다"); cur.taps++;
  });
  await step(page, "저장", async () => { await tap(page, tid(page, "memo-save")); await tid(page, "memo-saved-toast").first().waitFor({ timeout: 4000 }); });
  cur.ok = cur.notes.every((n) => !n.startsWith("막힘"));

  task("T2", "같은 책 다음 장 이어 쓰기 (미리 채움 · 칩)", "mobile");
  await step(page, "책 관리 창 메모 줄 → 목록", async () => { note("첫 메모 저장 뒤 돌아온 곳: 책 관리 창(메모 1)"); await tap(page, tid(page, "memo-row")); await tid(page, "memo-write-button").first().waitFor({ timeout: 5000 }); });
  await step(page, "다시 메모 쓰기", async () => { await tap(page, tid(page, "memo-write-button")); await tid(page, "memo-input").first().waitFor(); });
  await step(page, "미리 채운 챕터 · 칩 확인", async () => {
    note(`미리 채운 챕터: 「${await tid(page, "memo-chapter-input").first().inputValue()}」 · 보조 줄 보임 ${await vis(tid(page, "memo-chapter-prefill-note"))}`);
    const chips = await tid(page, "memo-chapter-chips").first().innerText().catch(() => "");
    note(`칩: ${chips.replace(/\s+/g, " ").trim() || "(없음)"}`);
  });
  await step(page, "2장으로 바꿔 쓰고 저장", async () => {
    await tid(page, "memo-chapter-input").first().fill("2장"); cur.taps++;
    await tid(page, "memo-input").first().fill("2장은 대화가 많아 속도가 빨라진다"); cur.taps++;
    await tap(page, tid(page, "memo-save")); await tid(page, "memo-saved-toast").first().waitFor({ timeout: 4000 });
  });
  cur.ok = cur.notes.every((n) => !n.startsWith("막힘"));

  task("T3", "한 책 메모를 장 순서대로 다시 읽기", "mobile");
  await step(page, "메모가 많은 책 목록", async () => { await page.goto(`${BASE}/memo-list?state=default`, { waitUntil: "networkidle" }); });
  await step(page, "정렬 열기", async () => { await tap(page, tid(page, "memo-sort-button")); });
  await step(page, "위치 순 고르기", async () => { await tap(page, page.locator("[role=menu] >> text=위치 순, [role=listbox] >> text=위치 순, [role=menuitemradio] >> text=위치 순")); });
  await step(page, "위치 순 목록 확인", async () => {
    const metas = await tid(page, "memo-card-meta").allInnerTexts();
    note(`위치 순 첫 6개 메타: ${metas.slice(0, 6).join(" | ")}`);
  });
  cur.ok = cur.notes.every((n) => !n.startsWith("막힘"));

  task("T5", "메모 고치기 · 지우기 · 되돌리기", "mobile");
  await step(page, "목록 다시", async () => { await page.goto(`${BASE}/memo-list?state=default`, { waitUntil: "networkidle" }); });
  await step(page, "첫 메모 누르기", async () => { await tap(page, tid(page, "memo-card-body")); await page.waitForTimeout(400); note(`메모 카드를 누르면 열리는 것: ${(await vis(tid(page, "memo-input"))) ? "고치기 화면" : "다른 화면"}`); });
  await step(page, "본문 고쳐 저장", async () => {
    const before = await tid(page, "memo-input").first().inputValue();
    await tid(page, "memo-input").first().fill(before + " (고침)"); cur.taps++;
    await tap(page, tid(page, "memo-save")); await page.waitForTimeout(600);
    const first = await tid(page, "memo-card-body").first().innerText().catch(() => "");
    note(`고친 뒤 목록 맨 위 메모: 「${first.slice(0, 24)}」 (처음 쓴 순이라 제자리여야 함)`);
  });
  await step(page, "지우기 찾기", async () => {
    await tap(page, tid(page, "memo-card-body"));
    const del = tid(page, "memo-delete-button"); const n = await swipeUntil(page, del, 6);
    note(`고치기 화면에서 지우기 버튼까지 넘긴 횟수 ${n}`);
    await tap(page, del);
  });
  await step(page, "지우기 확인 · 되돌리기 토스트", async () => {
    if (await vis(tid(page, "delete-dialog"))) { note("지우기 확인 창이 뜸"); await tap(page, tid(page, "delete-confirm")); }
    else note("확인 창 없이 바로 지움 · 되돌리기 토스트로 복구");
    await tid(page, "memo-delete-undo-toast").first().waitFor({ timeout: 4000 });
  });
  await step(page, "되돌리기", async () => { await tap(page, tid(page, "memo-delete-undo")); });
  cur.ok = cur.notes.every((n) => !n.startsWith("막힘"));

  task("T4", "지난 기록에서 특정 메모 찾기 (히스토리 · 메모)", "mobile");
  await step(page, "히스토리 메모 피드", async () => { await page.goto(`${BASE}/history?state=memos`, { waitUntil: "networkidle" }); });
  // 4a — 최근 메모 · 첫 화면에 있음
  await step(page, "4a 「인물 관계도」 메모 (최근)", async () => {
    const t = page.getByText("인물 관계도", { exact: false }); const n = await swipeUntil(page, t, 10);
    note(`4a 넘긴 횟수 ${n} (첫 화면에 있음 = 0)`);
  });
  // 4b — 지난달(10월) 메모
  await step(page, "4b 10월 「결말을 알고 다시」 메모", async () => {
    const s0 = cur.swipes; const t = page.getByText("결말을 알고 다시", { exact: false }); const n = await swipeUntil(page, t, 25);
    const stuck = await page.evaluate(() => [...document.querySelectorAll("[data-testid=memo-feed-month-head][data-stuck]")].map((e) => e.textContent.trim()));
    note(`4b 넘긴 횟수 ${n === -1 ? "못 찾음" : cur.swipes - s0} · 그때 붙은 월 머리: ${stuck.join(",") || "(없음)"}`);
  });
  // 4c — 접힌 묶음 안의 메모 (「n개 더 보기」 뒤)
  await step(page, "4c 접힌 묶음 속 「친구에게 빌려주고」 메모", async () => {
    await page.goto(`${BASE}/history?state=memos`, { waitUntil: "networkidle" });
    const t = page.getByText("친구에게 빌려주고", { exact: false });
    note(`4c 접힌 상태에서 화면에 보임: ${await vis(t)} (문서 안 존재 ${await t.count()})`);
    const more = tid(page, "memo-feed-group-more"); const n = await swipeUntil(page, more, 10);
    note(`4c 「더 보기」까지 넘긴 횟수 ${n} · 버튼 글: 「${(await more.first().innerText().catch(() => "")).trim()}」`);
    await tap(page, more); await page.waitForTimeout(500);
    note(`4c 펼친 뒤 보임: ${await vis(t)}`);
  });
  // 4d — 메모를 눌러 들어갔다 돌아오기 · 자리 유지
  await step(page, "4d 메모 눌러 그 책 목록으로", async () => {
    const before = await mainTop(page); cur.scrollBefore = before;
    await tap(page, page.getByText("친구에게 빌려주고", { exact: false })); await tid(page, "memo-list-back").first().waitFor({ timeout: 4000 });
    note(`4d 들어간 화면 강조 카드 있음: ${await vis(tid(page, "memo-card-highlight"))}`);
  });
  await step(page, "4d 뒤로 · 자리 · 펼침 유지", async () => {
    await tap(page, tid(page, "memo-list-back")); await tid(page, "memo-feed").first().waitFor();
    await page.waitForTimeout(500);
    const after = await mainTop(page);
    note(`4d 스크롤 자리 전 ${cur.scrollBefore} → 후 ${after} · 「접기」 보임 ${await vis(page.getByText("접기", { exact: true }))}`);
  });
  // 4e — 내용으로 찾기: 검색 입력이 있는지
  await step(page, "4e 단어로 찾기 시도", async () => {
    const search = page.locator('input[type=search], [role=searchbox], [data-testid*=search]');
    note(`4e 메모 피드 안 검색 입력: ${await search.count()}개 · 앱 검색 탭은 책 검색 전용`);
  });
  // 4f — 맨 끝까지 · 먼 달로
  await step(page, "4f 맨 끝(2025년 12월)까지", async () => {
    await page.goto(`${BASE}/history?state=memos`, { waitUntil: "networkidle" });
    const s0 = cur.swipes; const t = page.getByText("2025년 12월", { exact: true }); const n = await swipeUntil(page, t, 30);
    note(`4f 2025년 12월까지 넘긴 횟수 ${n === -1 ? "못 찾음" : cur.swipes - s0} · 월 머리를 눌러 달 이동: 기능 없음`);
  });
  await step(page, "4g 탭 다시 눌러 맨 위", async () => {
    await tap(page, page.getByRole("link", { name: /히스토리/ }).or(page.getByText("히스토리", { exact: true })).last());
    await page.waitForTimeout(900); note(`4g 탭 다시 누른 뒤 스크롤 ${await mainTop(page)}`);
  });
  cur.ok = cur.notes.every((n) => !n.startsWith("막힘"));

  task("T6", "기록 남긴 책만 골라 보기", "mobile");
  await step(page, "서재", async () => { await page.goto(`${BASE}/books?state=default`, { waitUntil: "networkidle" }); });
  await step(page, "기록 토글", async () => { await tap(page, tid(page, "record-toggle")); await page.waitForTimeout(400); note(`머리: 「${(await page.locator("h2, [data-testid=list-head]").first().innerText().catch(() => "")).trim()}」`); });
  cur.ok = cur.notes.every((n) => !n.startsWith("막힘"));
  await ctx.close();
}

// ───────────────── 태블릿 가로 1024 ─────────────────
{
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  task("T7", "태블릿에서 지난 메모 훑고 고치기", "tablet");
  await step(page, "히스토리 메모", async () => { await page.goto(`${BASE}/history?state=memos`, { waitUntil: "networkidle" }); });
  await step(page, "첫 메모 누르기 → 오른쪽 패널", async () => {
    await tap(page, tid(page, "memo-feed-card-first")); await page.waitForTimeout(700);
    const feedRows = await page.locator("[data-testid=memo-feed] [data-testid=memo-feed-card-body]").allInnerTexts().catch(() => []);
    const panelRows = await tid(page, "memo-card-body").allInnerTexts().catch(() => []);
    const dup = panelRows.filter((p) => feedRows.some((f) => f.slice(0, 12) === p.slice(0, 12))).length;
    note(`피드 줄 ${feedRows.length} · 패널 카드 ${panelRows.length} · 같은 글이 양쪽에 ${dup}개`);
    const metas = await tid(page, "memo-card-meta").allInnerTexts().catch(() => []);
    note(`패널 메타 예: ${metas.slice(0, 2).join(" | ")} (피드는 묶음 머리 「월.일」)`);
  });
  await step(page, "패널에서 메모 고치기", async () => {
    await tap(page, tid(page, "memo-card-body")); await tid(page, "memo-input").first().waitFor({ timeout: 4000 });
    note(`패널 안 고치기 화면 열림 · 피드는 왼쪽에 그대로 보임 ${await vis(tid(page, "memo-feed"))}`);
  });
  await step(page, "묶음 머리 누르기", async () => {
    await page.goto(`${BASE}/history?state=memos`, { waitUntil: "networkidle" });
    await tap(page, tid(page, "memo-feed-group-head")); await page.waitForTimeout(700);
    note(`머리 누름 → 패널 강조 카드 ${await vis(tid(page, "memo-card-highlight"))} (맨 위 · 강조 없음이 계약)`);
  });
  cur.ok = cur.notes.every((n) => !n.startsWith("막힘"));
  await ctx.close();
}

await browser.close();
writeFileSync(join(HERE, "..", "run-log.json"), JSON.stringify(log, null, 1));
for (const t of log) console.log(`${t.id} ${t.size} · ${t.title} · 누름 ${t.taps} · 넘김 ${t.swipes} · ${t.ok ? "완료" : "막힘 있음"}\n  - ${t.notes.join("\n  - ")}`);
