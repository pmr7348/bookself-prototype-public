// QR 검색 시나리오 — node search.js [id...]
const L = require("./lib");
const fs = require("fs");
const out = {};
const log = (id, k, v) => ((out[id] ??= {})[k] = v);

const cardsOf = async (page) => (await page.locator(".search__list li").allInnerTexts()).map((c) => c.replace(/\s+/g, " "));

const S = {
  // 검색 결과 구분 — 상태별로 어느 탭에 뜨는가
  async "QR-01"(browser, vp = "mobile", id = "QR-01") {
    const { page } = await L.open(browser, vp, "/search?state=default");
    await L.tid(page, "search-input").fill("979119421");
    await L.wait(page, 1200);
    log(id, "tabs", [await L.text(page, "search-tab-owned"), await L.text(page, "search-tab-not-owned")]);
    log(id, "selectedTab", await page.locator('[data-testid^="search-tab-"][aria-selected="true"]').getAttribute("data-testid"));
    log(id, "ownedCards", await cardsOf(page));
    log(id, "shot1", await L.shot(page, id, "owned-tab"));
    await L.tid(page, "search-tab-not-owned").click();
    await L.wait(page, 600);
    log(id, "notOwnedCards", await cardsOf(page));
    // 제목 검색
    await L.tid(page, "search-input").fill("오래된 별");
    await L.wait(page, 1200);
    log(id, "titleQuery", { tabs: [await L.text(page, "search-tab-owned"), await L.text(page, "search-tab-not-owned")], cards: await cardsOf(page) });
    log(id, "shot2", await L.shot(page, id, "read-not-owned-badge"));
    log(id, "errors", page._errors);
  },

  // 없는 책 → 살 책 즉시 등록 → 탭 이동 · 서재 · 마이 · 히스토리 반영 · 검색어 기억
  async "QR-02"(browser, vp = "mobile", id = "QR-02", pick = "status-wish") {
    const { page } = await L.open(browser, vp, "/search?state=default");
    log(id, "before", await L.api(page));
    await L.tid(page, "search-input").fill("979119421");
    await L.wait(page, 1200);
    await L.tid(page, "search-tab-not-owned").click();
    await L.wait(page, 500);
    const title = (await L.tid(page, "missing-book-first").innerText()).split("\n")[0];
    log(id, "picked", title);
    await L.tid(page, "missing-book-first").click();
    await L.wait(page, 700);
    log(id, "sheetShot", await L.shot(page, id, "sheet"));
    log(id, "sheetText", await L.text(page, "book-manage-sheet"));
    await L.tid(page, pick).click();
    log(id, "toast", await L.toastText(page, "register-toast"));
    log(id, "sheetClosed", !(await L.visible(page, "book-manage-sheet", 300)));
    await L.wait(page, 900);
    log(id, "tabsAfter", [await L.text(page, "search-tab-owned"), await L.text(page, "search-tab-not-owned")]);
    log(id, "selectedTabAfter", await page.locator('[data-testid^="search-tab-"][aria-selected="true"]').getAttribute("data-testid"));
    log(id, "notOwnedAfter", await cardsOf(page));
    await L.tid(page, "search-tab-owned").click();
    await L.wait(page, 600);
    log(id, "ownedFirst", (await cardsOf(page))[0]);
    log(id, "shotOwned", await L.shot(page, id, "moved-to-owned"));
    log(id, "after", await L.api(page));
    log(id, "booksUI", await L.booksUI(page));
    log(id, "myUI", await L.myUI(page));
    log(id, "historyUI", await L.historyUI(page));
    // 검색으로 돌아오면 검색어 · 결과 · 탭 유지
    await L.nav(page, "search");
    log(id, "memory", { query: await L.tid(page, "search-input").inputValue(), tabs: [await L.text(page, "search-tab-owned"), await L.text(page, "search-tab-not-owned")], selected: await page.locator('[data-testid^="search-tab-"][aria-selected="true"]').getAttribute("data-testid").catch(() => null) });
    log(id, "errors", page._errors);
  },

  // 없는 책을 열고 고르지 않고 X — 등록 없음
  async "QR-03"(browser, vp = "mobile", id = "QR-03") {
    const { page } = await L.open(browser, vp, "/search?state=default");
    await L.tid(page, "search-input").fill("979119421");
    await L.wait(page, 1200);
    await L.tid(page, "search-tab-not-owned").click();
    await L.wait(page, 400);
    await L.tid(page, "missing-book-first").click();
    await L.wait(page, 600);
    const xVisible = await L.visible(page, "sheet-x", 800);
    log(id, "xVisible", xVisible);
    if (xVisible) await L.tid(page, "sheet-x").click();
    else await page.keyboard.press("Escape");
    await L.wait(page, 900);
    log(id, "anyToast", await page.locator('[data-testid$="-toast"]').allInnerTexts());
    log(id, "tabs", [await L.text(page, "search-tab-owned"), await L.text(page, "search-tab-not-owned")]);
    log(id, "api", await L.api(page));
    // 브라우저 뒤로로 닫기
    await L.tid(page, "missing-book-first").click();
    await L.wait(page, 600);
    await page.goBack();
    await L.wait(page, 900);
    log(id, "afterBack", { url: page.url(), sheet: await L.visible(page, "book-manage-sheet", 300), counts: (await L.api(page)).counts, queue: (await L.api(page)).queue });
    log(id, "shot", await L.shot(page, id, "closed-no-register"));
    log(id, "errors", page._errors);
  },

  // 결과 없음 · 오류 · 다시 시도
  async "QR-04"(browser, vp = "mobile", id = "QR-04") {
    let { page, ctx } = await L.open(browser, vp, "/search?state=default");
    await L.tid(page, "search-input").fill("zzzz없는검색어");
    await L.wait(page, 1200);
    log(id, "empty", await L.text(page, "empty-state"));
    log(id, "shotEmpty", await L.shot(page, id, "empty"));
    await L.tid(page, "go-register-isbn").last().click();
    await L.wait(page, 900);
    log(id, "emptyCtaUrl", page.url());
    await ctx.close();
    ({ page, ctx } = await L.open(browser, vp, "/search?state=error"));
    log(id, "error", await L.text(page, "error-state"));
    log(id, "errorQuery", await L.tid(page, "search-input").inputValue());
    log(id, "shotError", await L.shot(page, id, "error"));
    await L.tid(page, "retry").click();
    await L.wait(page, 1000);
    log(id, "afterRetry", { error: await L.visible(page, "error-state", 300), tabs: await L.text(page, "search-tab-owned", 300) });
    // 다른 화면에 다녀와 기본 응답으로 바뀐 뒤 다시 시도
    await L.nav(page, "books");
    await L.nav(page, "search");
    log(id, "returnAfterError", { query: await L.tid(page, "search-input").inputValue(), error: await L.visible(page, "error-state", 300), idle: await L.visible(page, "search-start", 300) });
    await L.tid(page, "search-input").fill("고전");
    await L.wait(page, 1200);
    log(id, "recover", { error: await L.visible(page, "error-state", 300), empty: await L.visible(page, "empty-state", 300), tabs: await L.text(page, "search-tab-owned", 500) });
    log(id, "errors", page._errors);
  },

  // 검색에서 등록한 책을 같은 검색 안에서 삭제(등록 취소) → 없는 책으로 돌아가는가 · 히스토리
  async "QR-05"(browser, vp = "mobile", id = "QR-05") {
    const { page } = await L.open(browser, vp, "/search?state=default");
    await L.tid(page, "search-input").fill("979119421");
    await L.wait(page, 1200);
    await L.tid(page, "search-tab-not-owned").click();
    await L.wait(page, 400);
    await L.tid(page, "missing-book-first").click();
    await L.wait(page, 600);
    await L.tid(page, "status-own").click();
    await L.wait(page, 1500);
    await L.tid(page, "search-tab-owned").click();
    await L.wait(page, 500);
    await L.tid(page, "owned-book-first").click();
    await L.wait(page, 700);
    log(id, "sheetOfNew", await L.text(page, "book-manage-sheet"));
    await L.tid(page, "delete-button").click();
    await L.wait(page, 500);
    log(id, "dialog", await L.text(page, "delete-dialog"));
    await L.tid(page, "delete-confirm").click();
    await L.wait(page, 1200);
    log(id, "toast", await L.text(page, "delete-done-toast"));
    log(id, "tabs", [await L.text(page, "search-tab-owned"), await L.text(page, "search-tab-not-owned")]);
    log(id, "shot", await L.shot(page, id, "after-delete"));
    log(id, "api", await L.api(page));
    log(id, "errors", page._errors);
  },

  // 첫 등록(이력 없음)을 검색에서 — 연출 · 첫 스캔 안내 사라짐
  async "QR-06"(browser, vp = "mobile", id = "QR-06") {
    const { page } = await L.open(browser, vp, "/books?state=first-scan");
    log(id, "firstScan", await L.visible(page, "first-scan-state"));
    await L.nav(page, "search");
    await L.tid(page, "search-input").fill("979119421");
    await L.wait(page, 1200);
    log(id, "tabs", [await L.text(page, "search-tab-owned"), await L.text(page, "search-tab-not-owned")]);
    log(id, "selected", await page.locator('[data-testid^="search-tab-"][aria-selected="true"]').getAttribute("data-testid"));
    await L.tid(page, "missing-book-first").click();
    await L.wait(page, 600);
    await L.tid(page, "status-wish").click();
    log(id, "stage", await L.text(page, "first-success-stage", 3000));
    log(id, "toastToo", await L.visible(page, "register-toast", 500));
    log(id, "shot", await L.shot(page, id, "first-stage"));
    await page.getByRole("button", { name: /계속/ }).first().click();
    await L.wait(page, 900);
    log(id, "afterContinue", { tabs: [await L.text(page, "search-tab-owned"), await L.text(page, "search-tab-not-owned")], selected: await page.locator('[data-testid^="search-tab-"][aria-selected="true"]').getAttribute("data-testid"), cards: await cardsOf(page) });
    // 두 번째 등록은 토스트
    await L.tid(page, "search-tab-not-owned").click();
    await L.wait(page, 400);
    await L.tid(page, "missing-book-first").click();
    await L.wait(page, 600);
    await L.tid(page, "status-own").click();
    log(id, "secondToast", await L.toastText(page, "register-toast"));
    log(id, "secondStage", await L.visible(page, "first-success-stage", 300));
    log(id, "books", await L.booksUI(page));
    log(id, "my", await L.myUI(page));
    log(id, "errors", page._errors);
  },
};

(async () => {
  const ids = process.argv.slice(2);
  const browser = await L.chromium.launch({ args: ["--use-fake-device-for-media-stream"] });
  for (const [k, fn] of Object.entries(S)) {
    if (ids.length && !ids.includes(k)) continue;
    try {
      await fn(browser);
    } catch (e) {
      log(k, "EXCEPTION", String(e).slice(0, 400));
    }
  }
  // 태블릿 가로 반복
  if (!ids.length || ids.includes("QR-07")) {
    try {
      await S["QR-02"](browser, "tablet-landscape", "QR-07", "status-borrowed");
    } catch (e) {
      log("QR-07", "EXCEPTION", String(e).slice(0, 400));
    }
  }
  await browser.close();
  fs.writeFileSync(`out-search-${ids.join("_") || "all"}.json`, JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
})();
