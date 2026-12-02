// QR 일괄 등록 시나리오 + 정책·코드 대조(CC) 확인 — node bulk.js [id...]
const L = require("./lib");
const fs = require("fs");
const out = {};
const log = (id, k, v) => ((out[id] ??= {})[k] = v);
const A = "9788912345678", B = "97911942117814", C = "97911942119184";
const rows = async (page) => (await page.locator(".reg__list li").allInnerTexts()).map((c) => c.replace(/\s+/g, " "));
const bar = async (page) => (await page.locator(".reg__bulkbar").innerText().catch(() => "")).replace(/\s+/g, " ");
const short = async (page) => {
  const a = await L.api(page);
  return { counts: a.counts, queue: a.queue, history: a.history };
};
/** 행 체크박스는 터치로 안 눌린다(IR) — 키보드로 고른다 */
const pickRow = async (page, i) => {
  await L.tid(page, "bulk-checkbox").nth(i).locator("input").focus();
  await page.keyboard.press("Space");
  await L.wait(page, 250);
};
async function toBulkDone(page, choice, { all = true, rowsIdx = [] } = {}) {
  await L.tid(page, "bulk-entry").click();
  await L.wait(page, 600);
  if (all) await L.tid(page, "select-all").click();
  for (const i of rowsIdx) await pickRow(page, i);
  await L.tid(page, "bulk-apply-button").click();
  await L.wait(page, 500);
  await L.tid(page, choice).click();
  await L.wait(page, 400);
}
/** 페이지 안 fetch 를 가로채 특정 요청만 실패시킨다 (앱 코드는 그대로 · 시험 훅) */
const failNext = (page, method, path) =>
  page.evaluate(([m, p]) => {
    const orig = window.__origFetch || (window.__origFetch = window.fetch);
    window.fetch = (u, init = {}) => {
      if (String(u).startsWith(p) && (init.method || "GET") === m) {
        window.fetch = orig;
        return Promise.resolve(new Response(null, { status: 500 }));
      }
      return orig(u, init);
    };
  }, [method, path]);

const S = {
  async "QR-15"(browser, vp = "mobile", id = "QR-15") {
    const { page } = await L.open(browser, vp, "/register?state=queue");
    log(id, "before", await short(page));
    await L.tid(page, "bulk-entry").click();
    await L.wait(page, 600);
    log(id, "none", { applyDisabled: await L.tid(page, "bulk-apply-button").isDisabled(), bar: await bar(page) });
    await pickRow(page, 0);
    await pickRow(page, 2);
    log(id, "partial", await bar(page));
    await L.tid(page, "bulk-apply-button").click();
    await L.wait(page, 500);
    log(id, "choices", await page.locator('[data-testid^="bulk-status-"]').evaluateAll((els) => els.filter((e) => e.getAttribute("data-testid") !== "bulk-status-sheet").map((e) => e.innerText)));
    log(id, "shotChoices", await L.shot(page, id, "choices"));
    await L.tid(page, "bulk-status-own-done").click();
    await L.wait(page, 500);
    log(id, "rows", await rows(page));
    log(id, "btn", await L.text(page, "bulk-register-button"));
    // 고른 뒤 선택을 풀면?
    await pickRow(page, 2);
    log(id, "afterUnpick", { rows: await rows(page), btn: await L.text(page, "bulk-register-button") });
    await pickRow(page, 2);
    await L.tid(page, "bulk-register-button").click();
    await L.wait(page, 1200);
    log(id, "done", await L.text(page, "bulk-done-stage"));
    log(id, "after", await short(page));
    log(id, "lib", (await L.api(page)).library.slice(0, 3));
    await page.getByRole("button", { name: /목록에서 보기/ }).click();
    await L.wait(page, 1200);
    log(id, "view", { url: page.url(), count: await L.text(page, "list-count"), tab: await page.locator('[data-testid^="tab-"][aria-selected="true"]').getAttribute("data-testid").catch(() => null) });
    log(id, "books", await L.booksUI(page));
    log(id, "my", await L.myUI(page));
    log(id, "history", await L.historyUI(page));
    await L.nav(page, "register");
    log(id, "registerAfter", { entry: await L.text(page, "queue-entry", 800), queueScreen: await rows(page) });
    log(id, "errors", page._errors);
  },

  async "QR-16"(browser, vp = "mobile", id = "QR-16", choice = "bulk-status-borrowed") {
    const { page } = await L.open(browser, vp, "/register?state=queue");
    const before = await short(page);
    log(id, "before", before);
    await toBulkDone(page, choice);
    log(id, "readyRows", await rows(page));
    await L.tid(page, "bulk-register-button").click();
    await L.wait(page, 1200);
    log(id, "done", await L.text(page, "bulk-done-stage"));
    log(id, "navOnDone", await L.visible(page, "app-nav", 300));
    log(id, "shotDone", await L.shot(page, id, "done"));
    log(id, "mid", await short(page));
    await L.tid(page, "undo-toast").click();
    log(id, "undoToast", await L.toastText(page, "bulk-undone-toast"));
    await L.wait(page, 700);
    log(id, "afterUndo", { rows: await rows(page), bar: await bar(page), btn: await L.text(page, "bulk-register-button", 300) });
    log(id, "shotUndo", await L.shot(page, id, "after-undo"));
    const after = await short(page);
    log(id, "afterApi", after);
    log(id, "restored", JSON.stringify(after.counts) === JSON.stringify(before.counts) && after.history.total === before.history.total);
    await L.tid(page, "bulk-back").click();
    await L.wait(page, 600);
    log(id, "queueAfterUndo", await rows(page));
    log(id, "books", await L.booksUI(page));
    log(id, "my", await L.myUI(page));
    log(id, "history", await L.historyUI(page));
    log(id, "errors", page._errors);
  },

  // 완료 화면을 떠난 뒤 되돌리기를 다시 찾을 수 있는가
  async "QR-23"(browser, vp = "mobile", id = "QR-23") {
    const { page } = await L.open(browser, vp, "/register?state=queue");
    await toBulkDone(page, "bulk-status-own-done");
    await L.tid(page, "bulk-register-button").click();
    await L.wait(page, 1200);
    await page.getByRole("button", { name: /목록에서 보기/ }).click();
    await L.wait(page, 1200);
    await L.nav(page, "register");
    log(id, "back", { stage: await L.visible(page, "bulk-done-stage", 500), undo: await L.visible(page, "undo-toast", 300), scanner: await L.visible(page, "barcode-scanner", 500) });
    // 기기 뒤로
    await page.goBack();
    await L.wait(page, 900);
    log(id, "browserBack", { url: page.url(), stage: await L.visible(page, "bulk-done-stage", 500) });
  },

  // CC-01 / PQ-13: 되돌리기 연타 · 묶음 두 개 뒤 되돌리기 범위
  async "QR-24"(browser, vp = "mobile", id = "QR-24") {
    let { page, ctx } = await L.open(browser, vp, "/register?state=queue");
    const before = await short(page);
    await toBulkDone(page, "bulk-status-own-done");
    await L.tid(page, "bulk-register-button").click();
    await L.wait(page, 1200);
    await L.tid(page, "undo-toast").dblclick();
    await L.wait(page, 1200);
    log(id, "doubleUndo", { before: before.counts, after: (await short(page)).counts, queue: (await short(page)).queue, rows: await rows(page), toasts: await page.locator('[data-testid$="-toast"]').allInnerTexts() });
    await ctx.close();
    // 묶음 1(2권) → 대기로 돌아가 묶음 2(1권) → 되돌리기
    ({ page, ctx } = await L.open(browser, vp, "/register?state=queue"));
    await toBulkDone(page, "bulk-status-own-done", { all: false, rowsIdx: [0, 1] });
    await L.tid(page, "bulk-register-button").click();
    await L.wait(page, 1200);
    const b1 = await short(page);
    await page.getByRole("button", { name: /목록에서 보기/ }).click();
    await L.wait(page, 1000);
    await L.nav(page, "register");
    if (!(await L.visible(page, "bulk-entry", 800))) await L.tid(page, "queue-entry").click();
    await L.wait(page, 600);
    await toBulkDone(page, "bulk-status-wish");
    await L.tid(page, "bulk-register-button").click();
    await L.wait(page, 1200);
    const b2 = await short(page);
    await L.tid(page, "undo-toast").click();
    await L.wait(page, 1000);
    const u = await short(page);
    log(id, "twoBatches", { afterBatch1: b1.counts, afterBatch2: b2.counts, afterUndo: u.counts, queue: u.queue, rows: await rows(page) });
    log(id, "errors", page._errors);
  },

  // CC-09: 일괄 등록 버튼 연타 · 일괄 등록 실패 안내
  async "QR-25"(browser, vp = "mobile", id = "QR-25") {
    let { page, ctx } = await L.open(browser, vp, "/register?state=queue");
    let posts = 0;
    page.on("request", (r) => r.url().includes("/api/register/bulk") && r.method() === "POST" && !r.url().includes("undo") && posts++);
    await toBulkDone(page, "bulk-status-own-done");
    await L.tid(page, "bulk-register-button").dblclick();
    await L.wait(page, 1500);
    const s = await short(page);
    log(id, "doubleClick", { bulkPosts: posts, done: await L.text(page, "bulk-done-stage", 800), counts: s.counts, history: s.history.total, lib: (await L.api(page)).library.length });
    await ctx.close();
    ({ page, ctx } = await L.open(browser, vp, "/register?state=queue"));
    await toBulkDone(page, "bulk-status-own-done");
    await failNext(page, "POST", "/api/register/bulk");
    await L.tid(page, "bulk-register-button").click();
    await L.wait(page, 1500);
    log(id, "failure", { toasts: await page.locator('[data-testid$="-toast"]').allInnerTexts(), done: await L.visible(page, "bulk-done-stage", 300), stillSelect: await L.visible(page, "bulk-register-button", 300), btnDisabled: await L.tid(page, "bulk-register-button").isDisabled().catch(() => null), api: await short(page) });
    log(id, "shotFail", await L.shot(page, id, "bulk-fail"));
    log(id, "errors", page._errors);
  },

  // CC-10: 서재 기록이 있는 책이 대기에 들어간 채 일괄 등록 · 일괄 등록 뒤 편집한 책을 되돌리기
  async "QR-26"(browser, vp = "mobile", id = "QR-26") {
    let { page, ctx } = await L.open(browser, vp, "/register?state=queue");
    // (가) 인위 주입: 서재 책(마음의 지도 · 내 책 · 읽음 · 좋아요)을 대기에 넣는다 — 실제 모드에서 생길 수 있는 상태를 흉내
    await page.evaluate(async () => {
      const b = (await (await fetch("/api/books")).json()).books.find((x) => x.id === "97911942109596");
      await fetch("/api/register/queue", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
    });
    await L.nav(page, "books");
    await L.nav(page, "register");
    if (!(await L.visible(page, "bulk-entry", 800))) await L.tid(page, "queue-entry").click();
    await L.wait(page, 600);
    log(id, "queueWithOwned", await rows(page));
    await toBulkDone(page, "bulk-status-wish");
    await L.tid(page, "bulk-register-button").click();
    await L.wait(page, 1200);
    const lib = await page.evaluate(async () => (await (await fetch("/api/books")).json()).books.find((x) => x.id === "97911942109596"));
    log(id, "injectedAfterBulk", lib && { ownership: lib.ownership, status: lib.status, format: lib.format, rating: lib.rating, registeredAt: lib.registeredAt });
    await L.tid(page, "undo-toast").click();
    await L.wait(page, 1000);
    const lib2 = await page.evaluate(async () => (await (await fetch("/api/books")).json()).books.find((x) => x.id === "97911942109596") ?? null);
    log(id, "injectedAfterUndo", lib2 && { ownership: lib2.ownership, status: lib2.status, rating: lib2.rating });
    await ctx.close();
    // (나) 자연 경로: 일괄 등록(내 책·읽음) → 책 화면에서 평가 좋아요 → 등록 화면 완료 화면은 이미 떠남 … 되돌리기는 완료 화면 안에서만 → 완료 화면에서 바로 되돌리기 전 다른 탭에서 편집은 불가
    ({ page, ctx } = await L.open(browser, vp, "/register?state=queue"));
    await toBulkDone(page, "bulk-status-own-done");
    await L.tid(page, "bulk-register-button").click();
    await L.wait(page, 1200);
    log(id, "doneHasNav", await L.visible(page, "app-nav", 300));
    log(id, "errors", page._errors);
  },

  // CC-14: 한 권 등록 실패 — 대기에도 서재에도 안 남는가 · 안내 · 다시 시도
  async "QR-27"(browser, vp = "mobile", id = "QR-27") {
    const { page } = await L.open(browser, vp, "/register?state=default");
    await L.isbn(page, A);
    await failNext(page, "POST", "/api/books");
    await L.tid(page, "status-own").click();
    await L.wait(page, 1200);
    log(id, "failure", { toasts: await page.locator('[data-testid$="-toast"]').allInnerTexts(), sheet: await L.visible(page, "book-manage-sheet", 300), entry: await L.text(page, "queue-entry", 300), api: await short(page) });
    log(id, "shot", await L.shot(page, id, "register-fail"));
    // 토스트의 다시 시도
    if (await L.visible(page, "action-error-toast", 300)) {
      await L.tid(page, "action-error-toast").getByRole("button").first().click();
      await L.wait(page, 1200);
      log(id, "retry", { toasts: await page.locator('[data-testid$="-toast"]').allInnerTexts(), api: await short(page) });
    }
    log(id, "errors", page._errors);
  },
};

(async () => {
  const ids = process.argv.slice(2);
  const browser = await L.chromium.launch({ args: ["--use-fake-device-for-media-stream"] });
  const all = { ...S, "QR-22": (b) => S["QR-16"](b, "tablet-landscape", "QR-22", "bulk-status-own-done") };
  for (const [k, fn] of Object.entries(all)) {
    if (ids.length && !ids.includes(k)) continue;
    try {
      await fn(browser);
    } catch (e) {
      log(k, "EXCEPTION", String(e).slice(0, 500));
    }
  }
  await browser.close();
  fs.writeFileSync(`out-bulk-${ids.join("_") || "all"}.json`, JSON.stringify(out, null, 1));
  for (const k in out) for (const f in out[k]) if (out[k][f]?.library) delete out[k][f].library;
  console.log(JSON.stringify(out, null, 0).replace(/\],"/g, '],\n"').replace(/\},"/g, '},\n"'));
})();
