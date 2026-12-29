// 반납(빌린 책) · 「보기」 길 · 첫 등록 성공 연출 · 창에서 바꾼 값이 뒤에 남는가
// node design/04-build/unit/record-names-r2-fix3-misc.cjs <크기> [case,…]
const { kit, chromium } = require("./record-names-r2-fix3-lib.cjs");
const k = kit(process.argv[2] || "mobile");
const only = process.argv[3];
const { press, wait, probe, state, panel, WIN, ctx } = k;
const T = (id) => `[data-testid="${id}"]`;
const loc = (p, s) => p.locator(`${s}:visible`).first();
const count = (p, s) => p.locator(`${s}:visible`).count();
async function hit(p, r, name, sel, ms = 900) {
  if (!(await count(p, sel))) return ((r[name] = "없음"), false);
  await loc(p, sel).scrollIntoViewIfNeeded().catch(() => {});
  const pr = await probe(p, sel);
  const res = await press(loc(p, sel));
  r[name] = pr.onTop && !pr.inertAncestor && res === "눌림" ? "OK" : `이상 ${JSON.stringify(pr)} ${res}`;
  await wait(p, ms);
  return r[name] === "OK";
}
const seen = async (p, r, name, sel) => {
  if (!(await count(p, sel))) return (r[name] = "없음");
  const pr = await probe(p, sel);
  r[name] = pr.onTop && !pr.inertAncestor ? "OK" : `이상 ${JSON.stringify(pr)}`;
};
const books = (p) => p.evaluate(async () => (await (await fetch("/api/books")).json()).books);
const QL = `.shell ${T("memo-flow")}`;

/** 빠른 담기(직접 입력) → 「보기」. pick: 담을 책 제목 */
async function quickManual(b, r, pick, view = true) {
  const c = await ctx(b, "/books?view=reading");
  const p = c.page;
  await press(loc(p, T("quote-quick-entry")));
  await wait(p, 1200);
  await press(loc(p, T("quote-manual")));
  await wait(p, 1200);
  await press(loc(p, `${T("quote-book-choose")}, ${T("quote-book-change")}`));
  await wait(p, 900);
  await press(p.locator(`${T("quote-book-sheet")} li`).filter({ hasText: pick }).locator("button").first());
  await wait(p, 900);
  await loc(p, T("quote-input")).fill("quick fixture line");
  await press(loc(p, T("memo-save")));
  await wait(p, 1200);
  if (view) {
    r.view = await press(loc(p, T("quote-quick-saved-view")));
    await wait(p, 1600);
  }
  return c;
}

const CASES = {
  // 빌린 책: 「보기」 목록 → 제목 → 반납 질문 → 「읽었어요」 → 기록 단계 → 반납 토스트(되돌리기 · 내 책에서 보기)
  async returnFlow(b, r) {
    for (const act of ["undo", "view"]) {
      const s = (r[act] = {});
      const { page: p, context } = await quickManual(b, s, "작은 습관의 과학");
      await hit(p, s, "title", `${QL} ${T("memo-list-title-row")}`, 1300);
      await hit(p, s, "returnButton", `${WIN} ${T("return-button")}`);
      await seen(p, s, "returnDialog", T("return-dialog"));
      await hit(p, s, "read", T("return-read-button"), 1500);
      await hit(p, s, "recordClose", `${WIN} ${T("record-skip-button")}, ${WIN} ${T("sheet-x")}, ${WIN} ${T("sheet-close")}`, 1600);
      s.afterRecord = await state(p);
      await seen(p, s, "returnToast", T("return-toast"));
      await hit(p, s, "toastAction", act === "view" ? T("toast-view-button") : `${T("return-toast")} button:not(${T("toast-view-button")})`, 1800);
      s.end = await state(p);
      await context.close();
    }
    const s = (r.unread = {});
    const { page: p, context } = await quickManual(b, s, "작은 습관의 과학");
    await hit(p, s, "title", `${QL} ${T("memo-list-title-row")}`, 1300);
    await hit(p, s, "returnButton", `${WIN} ${T("return-button")}`);
    await hit(p, s, "unread", T("return-unread-button"), 1800);
    s.after = await state(p);
    await seen(p, s, "toast", T("unread-return-toast"));
    await hit(p, s, "toastUndo", `${T("unread-return-toast")} button`, 1500);
    await context.close();
  },
  // 「보기」 목록의 정렬 메뉴 (기록이 여럿인 책) · 빠른 담기를 마친 뒤 목록 · 책 관리의 개수
  async quickSortAndCount(b, r) {
    const { page: p, context } = await quickManual(b, r, "밑줄 긋는 오후");
    const api = (await books(p)).find((x) => x.title === "밑줄 긋는 오후");
    r.apiCount = api?.memoCount;
    await hit(p, r, "sortOpen", `${QL} ${T("memo-sort-button")}`, 700);
    await seen(p, r, "sortMenu", T("memo-sort-sheet"));
    const items = p.locator(`${T("memo-sort-sheet")} [role^="menuitem"]:visible`);
    if (await items.count()) r.sortPick = (await press(items.last())) === "눌림" ? "OK" : "이상";
    await wait(p, 700);
    await hit(p, r, "title", `${QL} ${T("memo-list-title-row")}`, 1300);
    r.manageRow = (await loc(p, `${WIN} ${T("memo-row")}`).innerText().catch(() => "")).replace(/\s+/g, " ");
    await context.close();
    // 「보기」를 누르지 않고 책 카드로 책 관리를 열면
    const s = (r.noView = {});
    const d = await quickManual(b, s, "바다가 보이는 부엌", false);
    s.apiCount = (await books(d.page)).find((x) => x.title === "바다가 보이는 부엌")?.memoCount;
    await press(d.page.locator(".books__list > li").filter({ hasText: "바다가 보이는 부엌" }).locator("button").first());
    await wait(d.page, 1300);
    const host = panel ? ".books__panel" : WIN;
    s.manageRow = (await loc(d.page, `${host} [data-testid^="memo-row"]`).innerText().catch(() => "")).replace(/\s+/g, " ");
    await d.context.close();
  },
  // 첫 메모 저장 토스트 「보기」 · 첫 문장 저장 토스트 「보기」 → 목록 → 제목 = 책 관리로 한 걸음
  async firstSavedView(b, r) {
    for (const kind of ["memo", "quote"]) {
      const s = (r[kind] = {});
      const { page: p, context } = await ctx(b, "/books");
      await press(loc(p, T("tab-own")));
      await wait(p, 600);
      await press(loc(p, T("book-card-reading-no-memo")));
      await wait(p, 1200);
      const host = panel ? ".books__panel" : WIN;
      await hit(p, s, "writeRow", `${host} ${T("memo-row-empty")}`, 1400);
      const R = `${host} ${T("memo-flow")}`;
      if (kind === "quote") {
        await hit(p, s, "kind", `${R} ${T("memo-kind-quote")}`, 500);
        await loc(p, `${R} ${T("quote-input")}`).fill("first quote");
      } else await loc(p, `${R} ${T("memo-input")}`).fill("first memo");
      await hit(p, s, "save", `${R} ${T("memo-save")}`, 1400);
      await hit(p, s, "view", T(kind === "quote" ? "quote-saved-view" : "memo-saved-view"), 1500);
      await hit(p, s, "title", `${R} ${T("memo-list-title-row")}`, 1400);
      s.result = (await count(p, R)) === 0 && (await count(p, `${host} [data-testid^="memo-row"]`)) > 0 ? "OK" : "이상";
      s.focus = (await state(p)).focus;
      await context.close();
    }
  },
  // 검색 위 첫 등록 성공 연출 — 버튼이 눌리는가
  async success(b, r) {
    for (const which of ["stage-primary", "stage-secondary"]) {
      const s = (r[which] = {});
      const { page: p, context } = await ctx(b, "/search?state=results-first-register");
      await loc(p, T("search-input")).fill("첫등록");
      await wait(p, 1500);
      await press(loc(p, T("missing-book-first")));
      await wait(p, 1200);
      await press(loc(p, T("status-wish")));
      await wait(p, 2500);
      await seen(p, s, "stage", T("first-success-stage"));
      await hit(p, s, "button", T(which), 1500);
      s.gone = (await count(p, T("first-success-stage"))) === 0 ? "OK" : "이상";
      s.inertLeft = (await state(p)).inertLeft.filter((x) => !String(x).includes("seed-"));
      await context.close();
    }
  },
  // 히스토리 「메모」: 목록에서 한 건 쓰고 → 제목 → 책 관리의 개수
  async historyCount(b, r) {
    if (panel) return;
    const { page: p, context } = await ctx(b, "/history?state=memos");
    await press(loc(p, T("memo-feed-card-first")));
    await wait(p, 1400);
    const R = `body > ${T("memo-flow")}`;
    r.title = await loc(p, `${R} ${T("memo-list-title-row")}`).innerText();
    await hit(p, r, "titleBefore", `${R} ${T("memo-list-title-row")}`, 1300);
    r.rowBefore = (await loc(p, `${WIN} ${T("memo-row")}`).innerText()).replace(/\s+/g, " ");
    await press(loc(p, `${WIN} ${T("sheet-x")}`));
    await wait(p, 1000);
    await press(loc(p, `${R} ${T("memo-write-button")}`));
    await wait(p, 800);
    if (!(await count(p, `${R} ${T("memo-input")}`))) await press(loc(p, `${R} ${T("memo-kind-memo")}`));
    await loc(p, `${R} ${T("memo-input")}`).fill("count check");
    await press(loc(p, `${R} ${T("memo-save")}`));
    await wait(p, 1500);
    await hit(p, r, "titleAfter", `${R} ${T("memo-list-title-row")}`, 1300);
    r.rowAfter = (await loc(p, `${WIN} ${T("memo-row")}`).innerText()).replace(/\s+/g, " ");
    await context.close();
  },
  // 주소로 연 기록 목록: 창에서 값 바꾸고 닫은 뒤 다시 열기 · 삭제
  async routeStale(b, r) {
    const { page: p, context } = await ctx(b, "/memo-list?state=default");
    const R = T("memo-screen");
    await press(loc(p, `${R} ${T("memo-list-title-row")}`));
    await wait(p, 1300);
    await press(loc(p, `${WIN} ${T("format-ebook")}`));
    await wait(p, 500);
    await press(loc(p, `${WIN} ${T("sheet-x")}`));
    await wait(p, 1200);
    await press(loc(p, `${R} ${T("memo-list-title-row")}`));
    await wait(p, 1300);
    r.ebookKept = await p.locator(`${WIN} ${T("format-ebook")}`).first().getAttribute("aria-pressed");
    await press(loc(p, `${WIN} ${T("delete-button")}`));
    await wait(p, 900);
    await press(loc(p, T("delete-confirm")));
    await wait(p, 1800);
    r.afterDelete = await state(p);
    await context.close();
  },
};
(async () => {
  const browser = await chromium.launch();
  for (const [n, fn] of Object.entries(CASES)) if (!only || only.split(",").includes(n)) await k.run(n, () => fn(browser, (k.out.cases[n] = {})));
  await browser.close();
  k.save(only ? `misc-${only.replace(/,/g, "-")}` : "misc");
  const short = (o) => (o && typeof o === "object" && !Array.isArray(o) ? ("inertLeft" in o && "lists" in o ? `lists=${o.lists} sheet=${o.sheet} focus=${o.focus} url=${o.url}` : Object.fromEntries(Object.entries(o).map(([a, v]) => [a, short(v)]))) : typeof o === "string" ? o.slice(0, 200) : o);
  for (const [n, c] of Object.entries(k.out.cases)) console.log(n, JSON.stringify(short(c)));
  console.log(k.out.errors.map((e) => e.slice(0, 300)).join("\n"));
})();
