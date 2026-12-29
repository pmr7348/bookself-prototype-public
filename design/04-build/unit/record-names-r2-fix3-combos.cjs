// 전체를 덮는 화면 위에서 여는 창 · 시트 · 확인 창 · 토스트 — 보이고(inert 아님 · 맨 위) 실제로 눌리는가
// node design/04-build/unit/record-names-r2-fix3-combos.cjs <크기> [화면,…]
const { kit, chromium } = require("./record-names-r2-fix3-lib.cjs");
const k = kit(process.argv[2] || "mobile");
const only = process.argv[3];
const { press, wait, probe, state, shot, panel, WIN, ctx } = k;
const T = (id) => `[data-testid="${id}"]`;
const loc = (p, s) => p.locator(`${s}:visible`).first();
const count = (p, s) => p.locator(`${s}:visible`).count();

/** 대상이 맨 위 · inert 아님 → 실제 누름 */
async function hit(p, r, name, sel, ms = 900) {
  if (!(await count(p, sel))) return ((r[name] = "없음"), false);
  await loc(p, sel).scrollIntoViewIfNeeded().catch(() => {});
  const pr = await probe(p, sel);
  const res = await press(loc(p, sel));
  r[name] = pr.onTop && !pr.inertAncestor && res === "눌림" ? "OK" : `이상 ${JSON.stringify(pr)} ${res}`;
  await wait(p, ms);
  return r[name] === "OK";
}
const toastBtn = '[class*="snackbar__root"] button';
const seen = async (p, r, name, sel) => {
  if (!(await count(p, sel))) return (r[name] = "없음");
  const pr = await probe(p, sel);
  r[name] = pr.onTop && !pr.inertAncestor ? "OK" : `이상 ${JSON.stringify(pr)}`;
};

async function quoteFlow(p, r, R, tag) {
  if (!(await count(p, `${R} ${T("quote-photo-button")}`))) await hit(p, r, `${tag}kindQuote`, `${R} ${T("memo-kind-quote")}`, 500);
  await loc(p, `${R} ${T("quote-input")}`).fill("already typed");
  if (!(await hit(p, r, `${tag}photo`, `${R} ${T("quote-photo-button")}`, 1200))) return;
  await seen(p, r, `${tag}captureWindow`, T("quote-window-root"));
  await seen(p, r, `${tag}privacyLink`, T("quote-privacy-link"));
  const png = await p.screenshot();
  await p.locator(T("quote-file-input")).first().setInputFiles({ name: "page.png", mimeType: "image/png", buffer: png });
  await loc(p, T("quote-pick-done")).waitFor({ timeout: 20000 });
  await wait(p, 800);
  await hit(p, r, `${tag}pickLine`, `${T("quote-lines")} button, ${T("quote-lines")} [role="checkbox"], ${T("quote-lines")} label`, 500);
  if (await hit(p, r, `${tag}pickBack`, T("quote-pick-back"))) await hit(p, r, `${tag}leaveStay`, T("quote-pick-leave-stay"));
  await hit(p, r, `${tag}pickDone`, T("quote-pick-done"), 1200);
  await seen(p, r, `${tag}mergeSheet`, T("quote-merge-sheet"));
  await hit(p, r, `${tag}mergeAppend`, T("quote-merge-append"), 1500);
}

/** 목록에서 여는 것들: 정렬 메뉴 · 고치기 → 삭제 되돌리기 · 쓰기 → 보관 토스트 · 문장 찍기 · 저장 토스트 */
async function listCombos(p, r, R, tag = "") {
  await hit(p, r, `${tag}sortOpen`, `${R} ${T("memo-sort-button")}`, 700);
  await seen(p, r, `${tag}sortMenu`, T("memo-sort-sheet"));
  const items = p.locator(`${T("memo-sort-sheet")} [role^="menuitem"]:visible, ${T("memo-sort-sheet")} button:visible`);
  if (await items.count()) {
    r[`${tag}sortPick`] = (await press(items.last())) === "눌림" ? "OK" : "이상";
    await wait(p, 700);
  } else r[`${tag}sortPick`] = "항목 없음";
  if (await hit(p, r, `${tag}card`, `${R} .memo-flow__body [role="button"]:not([data-testid="memo-expand"])`)) {
    if (await hit(p, r, `${tag}deleteMemo`, `${R} ${T("memo-delete-button")}`, 1200)) await hit(p, r, `${tag}deleteUndoToast`, toastBtn, 1200);
  }
  if (await hit(p, r, `${tag}write`, `${R} ${T("memo-write-button")}`)) {
    if (!(await count(p, `${R} ${T("memo-input")}`))) await hit(p, r, `${tag}kindMemo`, `${R} ${T("memo-kind-memo")}`, 400);
    await loc(p, `${R} ${T("memo-input")}`).fill("draft text");
    await hit(p, r, `${tag}editBack`, `${R} ${T("memo-back-button")}`, 1200);
    await seen(p, r, `${tag}draftKeptToast`, '[class*="snackbar__root"]');
  }
  if (await hit(p, r, `${tag}write2`, `${R} ${T("memo-write-button")}`)) {
    await quoteFlow(p, r, R, tag);
    await hit(p, r, `${tag}save`, `${R} ${T("memo-save")}`, 1500);
    await seen(p, r, `${tag}savedToast`, '[class*="snackbar__root"]');
  }
}

/** 열린 책 관리 창 위: 삭제 확인 · 메모 줄 → 겹친 목록 → 그 목록의 조합 */
async function manageCombos(p, r, { nested = true } = {}) {
  await seen(p, r, "manageWindow", WIN);
  if (await hit(p, r, "deleteButton", `${WIN} ${T("delete-button")}`)) {
    await seen(p, r, "deleteDialog", T("delete-dialog"));
    await hit(p, r, "deleteCancel", `${T("delete-dialog")} button:not(${T("delete-confirm")})`);
  }
  if (nested && (await hit(p, r, "memoRow", `${WIN} ${T("memo-row")}`, 1300))) {
    await listCombos(p, r, `${WIN} ${T("memo-flow")}`, "nested.");
    await hit(p, r, "nestedTitle", `${WIN} ${T("memo-list-title-row")}`, 1200);
    r.nestedGone = (await count(p, `${WIN} ${T("memo-flow")}`)) === 0 ? "OK" : "이상";
  }
  await hit(p, r, "manageX", `${WIN} ${T("sheet-x")}`, 1200);
  r.manageClosed = (await count(p, WIN)) === 0 ? "OK" : "이상";
}

const SURFACES = {
  async history(b, r) {
    const { page: p, context } = await ctx(b, "/history?state=memos");
    await hit(p, r, "openList", T("memo-feed-card-first"), 1500);
    const R = panel ? `.hist__panel ${T("memo-flow")}` : `body > ${T("memo-flow")}`;
    r.title = await loc(p, `${R} ${T("memo-list-title-row")}`).innerText();
    r.rowCountBefore = await loc(p, R).locator('.memo-flow__body [data-testid^="memo-card-"], .memo-flow__body [data-testid^="quote-card-"]').count();
    await hit(p, r, "titleRow", `${R} ${T("memo-list-title-row")}`, 1300);
    if (panel) {
      await seen(p, r, "panelManage", `.hist__panel ${T("book-manage-back-to-memo-list")}`);
      await hit(p, r, "panelDeleteButton", `.hist__panel ${T("delete-button")}`);
      await seen(p, r, "deleteDialog", T("delete-dialog"));
      await hit(p, r, "deleteCancel", `${T("delete-dialog")} button:not(${T("delete-confirm")})`);
      await hit(p, r, "backRow", `.hist__panel ${T("book-manage-back-to-memo-list")}`, 1300);
      r.focusBack = (await state(p)).focus;
    } else {
      r.memoRowText = await loc(p, `${WIN} ${T("memo-row")}`).innerText().catch(() => null);
      await manageCombos(p, r);
      const s = await state(p);
      r.focusBack = s.focus;
    }
    await listCombos(p, r, R);
    await context.close();
  },
  async quick(b, r) {
    const { page: p, context } = await k.quickList(b, (r.path = {}));
    const R = `.shell ${T("memo-flow")}`;
    await hit(p, r, "titleRow", `${R} ${T("memo-list-title-row")}`, 1300);
    await manageCombos(p, r);
    r.focusBack = (await state(p)).focus;
    await listCombos(p, r, R);
    await context.close();
  },
  async window(b, r) {
    // 기록이 여러 개인 책이어야 정렬 · 카드가 있다
    const { page: p, context } = await ctx(b, "/books?state=filter-record");
    const title = await p.evaluate(async () => (await (await fetch("/api/books")).json()).books.filter((x) => x.ownership === "own").sort((a, c) => (c.memoCount ?? 0) - (a.memoCount ?? 0))[0].title);
    r.book = title;
    await press(p.locator(".books__list > li").filter({ hasText: title }).locator("button").first());
    await wait(p, 1200);
    const host = panel ? ".books__panel" : WIN;
    await hit(p, r, "memoRow", `${host} ${T("memo-row")}, ${host} ${T("memo-row-empty")}`, 1400);
    const R = panel ? `.books__panel ${T("memo-flow")}` : `${WIN} ${T("memo-flow")}`;
    await listCombos(p, r, R);
    await hit(p, r, "titleRow", `${R} ${T("memo-list-title-row")}`, 1300);
    r.listGone = (await count(p, R)) === 0 && (await count(p, host)) > 0 ? "OK" : "이상";
    await context.close();
  },
  async route(b, r) {
    const { page: p, context } = await ctx(b, "/memo-list?state=default");
    const R = T("memo-screen");
    await hit(p, r, "titleRow", `${R} ${T("memo-list-title-row")}`, 1300);
    await manageCombos(p, r);
    r.focusBack = (await state(p)).focus;
    await listCombos(p, r, R);
    await context.close();
  },
  async quickWindow(b, r) {
    const { page: p, context } = await ctx(b, "/books?view=reading");
    await hit(p, r, "entry", T("quote-quick-entry"), 1200);
    await seen(p, r, "captureWindow", T("quote-window-root"));
    await seen(p, r, "privacyLink", T("quote-privacy-link"));
    await hit(p, r, "manual", T("quote-manual"), 1200);
    const R = T("quick-quote");
    await seen(p, r, "quickInput", R);
    if (await count(p, T("quote-book-choose"))) {
      await hit(p, r, "bookChoose", T("quote-book-choose"));
      await seen(p, r, "bookSheet", T("quote-book-sheet"));
      await hit(p, r, "bookOption", T("quote-book-option-first"));
    }
    await hit(p, r, "bookChange", T("quote-book-change"));
    await seen(p, r, "bookSheet2", T("quote-book-sheet"));
    await hit(p, r, "bookOption2", T("quote-book-option-first"));
    await quoteFlow(p, r, R, "");
    await hit(p, r, "back", `${R} ${T("memo-back-button")}, ${R} ${T("memo-close-button")}`, 1300);
    if (await count(p, R)) r.stillOpen = "열려 있음";
    await seen(p, r, "keptToast", T("quote-quick-draft-kept-toast"));
    await hit(p, r, "keptAction", T("quote-quick-draft-kept-action"), 1300);
    await seen(p, r, "resumed", R);
    await hit(p, r, "save", `${R} ${T("memo-save")}`, 1500);
    await hit(p, r, "savedToastView", T("quote-quick-saved-view"), 1500);
    await seen(p, r, "savedList", `.shell ${T("memo-flow")}`);
    await context.close();
  },
  async success(b, r) {
    const { page: p, context } = await ctx(b, "/search?state=default");
    r.note = "검색 위 첫 등록 연출은 아래 routes 조작으로 확인";
    await context.close();
  },
};

(async () => {
  const browser = await chromium.launch();
  await Promise.all(Object.entries(SURFACES).filter(([n]) => n !== "success" && (!only || only.split(",").includes(n))).map(([n, fn]) => k.run(n, () => fn(browser, (k.out.cases[n] = {})))));
  await browser.close();
  k.save(only ? `combos-${only.replace(/,/g, "-")}` : "combos");
  for (const [n, c] of Object.entries(k.out.cases)) {
    const bad = Object.entries(c).filter(([key, v]) => typeof v === "string" && /이상|없음|안 눌림/.test(v) && key !== "path");
    console.log(n, Object.values(c).filter((v) => v === "OK").length, "OK ·", JSON.stringify(Object.fromEntries(bad)).slice(0, 700), JSON.stringify({ focusBack: c.focusBack, memoRowText: c.memoRowText, rows: c.rowCountBefore }));
  }
  console.log(k.out.errors.map((e) => e.slice(0, 400)).join("\n"));
})();
