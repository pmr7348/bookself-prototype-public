// QR 등록 시나리오 — node register.js [id...]
const L = require("./lib");
const fs = require("fs");
const out = {};
const log = (id, k, v) => ((out[id] ??= {})[k] = v);
const A = "9788912345678"; // 새벽 세 시의 서점 (미등록)
const B = "97911942117814"; // 조용한 아침의 식탁 (미등록)
const C = "97911942119184"; // 바람이 지나간 자리 (미등록)
const OWN_READING = "97911942100009"; // 밤의 도서관 내 책·읽는 중
const RNO = "97911942112332"; // 오래된 별의 노래 없지만 읽음
const WISH = "97911942113702"; // 돈의 흐름 살 책
const queueTitles = async (page) => (await page.locator(".reg__list li").allInnerTexts()).map((c) => c.replace(/\s+/g, " "));
const short = async (page) => {
  const a = await L.api(page);
  return { counts: a.counts, queue: a.queue, history: a.history, hadHistory: a.hadHistory };
};

const S = {
  // 한 권 등록 — ISBN → 창 → 소유 선택 = 등록 → 토스트 → 목록에서 보기
  async "QR-10"(browser, vp = "mobile", id = "QR-10", pick = "status-own") {
    const { page } = await L.open(browser, vp, "/register?state=default");
    log(id, "scanner", await L.visible(page, "barcode-scanner"));
    log(id, "cameraDenied", await L.visible(page, "camera-denied-banner", 300));
    log(id, "before", await short(page));
    await L.isbn(page, A);
    log(id, "sheet", await L.text(page, "book-manage-sheet"));
    log(id, "shotSheet", await L.shot(page, id, "sheet"));
    await L.tid(page, pick).click();
    log(id, "toast", await L.toastText(page, "register-toast"));
    log(id, "sheetClosed", !(await L.visible(page, "book-manage-sheet", 300)));
    log(id, "stayOnRegister", page.url());
    log(id, "after", await short(page));
    log(id, "shotToast", await L.shot(page, id, "toast"));
    await L.tid(page, "register-toast").getByRole("button").first().click();
    await L.wait(page, 1200);
    log(id, "viewInBooks", { url: page.url(), count: await L.text(page, "list-count"), selected: await page.locator('[data-testid^="tab-"][aria-selected="true"]').getAttribute("data-testid").catch(() => null), first: (await page.locator(".books li, .book-card").first().innerText().catch(() => "")).replace(/\s+/g, " ") });
    log(id, "shotBooks", await L.shot(page, id, "books"));
    log(id, "books", await L.booksUI(page));
    log(id, "my", await L.myUI(page));
    log(id, "history", await L.historyUI(page));
    log(id, "errors", page._errors);
  },

  // 고르지 않고 닫기 → 등록 대기 · 같은 ISBN 다시 · 대기에서 소유 지정
  async "QR-11"(browser, vp = "mobile", id = "QR-11") {
    const { page } = await L.open(browser, vp, "/register?state=default");
    await L.isbn(page, A);
    await L.tid(page, "sheet-x").click();
    log(id, "toast1", await L.toastText(page, "queue-added-toast"));
    await L.wait(page, 600);
    log(id, "queueEntry1", await L.text(page, "queue-entry"));
    log(id, "api1", await short(page));
    // 같은 ISBN 두 번째
    await L.isbn(page, A);
    log(id, "secondSheetOpens", await L.visible(page, "book-manage-sheet", 1500));
    log(id, "secondSheet", await L.text(page, "book-manage-sheet", 500));
    await L.tid(page, "sheet-x").click();
    await L.wait(page, 600);
    log(id, "toast2", await L.visible(page, "queue-added-toast", 1200) ? await L.text(page, "queue-added-toast") : "(새 토스트 없음 또는 이전 토스트)");
    log(id, "queueEntry2", await L.text(page, "queue-entry"));
    log(id, "api2", await short(page));
    log(id, "shot", await L.shot(page, id, "dup-isbn"));
    // 대기 열기 → 소유 지정
    await L.tid(page, "queue-entry").click();
    await L.wait(page, 700);
    log(id, "queueList", await queueTitles(page));
    await L.tid(page, "queue-item-first").click();
    await L.wait(page, 600);
    log(id, "queueSheet", await L.text(page, "book-manage-sheet"));
    await L.tid(page, "status-borrowed").click();
    log(id, "toast3", await L.toastText(page, "register-toast"));
    await L.wait(page, 800);
    log(id, "afterAssign", { url: page.url(), queueVisible: await L.visible(page, "queue-item-first", 400), scanner: await L.visible(page, "barcode-scanner", 400), entry: await L.text(page, "queue-entry", 400) });
    log(id, "shotAfter", await L.shot(page, id, "after-assign"));
    log(id, "api3", await short(page));
    log(id, "errors", page._errors);
  },

  // 이미 등록된 책 ISBN — 안내 · 상태 확인 · 다른 책 스캔 · 삭제(등록 취소) 뒤 다시 입력
  async "QR-12"(browser, vp = "mobile", id = "QR-12") {
    const { page } = await L.open(browser, vp, "/register?state=default");
    await L.isbn(page, OWN_READING);
    log(id, "banner", await L.text(page, "already-banner"));
    log(id, "card", await L.text(page, "registered-card"));
    log(id, "shot", await L.shot(page, id, "already"));
    await L.tid(page, "open-book-manage").click();
    await L.wait(page, 700);
    log(id, "sheet", await L.text(page, "book-manage-sheet"));
    // 상태 바꾸고 닫기 → 저장
    await L.tid(page, "book-manage-sheet").getByText("읽음", { exact: true }).click();
    await L.wait(page, 300);
    await L.tid(page, "sheet-x").click();
    await L.wait(page, 1000);
    log(id, "afterChangeCard", await L.text(page, "registered-card", 800));
    log(id, "afterChangeApi", (await L.api(page)).library.find((x) => x.startsWith(OWN_READING)));
    log(id, "anyToast", await page.locator('[data-testid$="-toast"]').allInnerTexts());
    // 삭제(등록 취소)
    await L.tid(page, "open-book-manage").click();
    await L.wait(page, 700);
    await L.tid(page, "delete-button").click();
    await L.wait(page, 400);
    await L.tid(page, "delete-confirm").click();
    await L.wait(page, 1200);
    log(id, "afterDelete", { banner: await L.visible(page, "already-banner", 400), card: await L.text(page, "registered-card", 400), scanner: await L.visible(page, "barcode-scanner", 400), toast: await L.text(page, "delete-done-toast", 800) });
    log(id, "shotDelete", await L.shot(page, id, "after-delete"));
    log(id, "apiDelete", await short(page));
    // 다시 같은 ISBN — 이제 미등록 창이어야
    if (await L.visible(page, "scan-next", 400)) await L.tid(page, "scan-next").click();
    await L.wait(page, 400);
    await L.isbn(page, OWN_READING);
    log(id, "reenter", { already: await L.visible(page, "already-banner", 500), sheet: await L.text(page, "book-manage-sheet", 1500) });
    if (await L.visible(page, "sheet-x", 300)) await L.tid(page, "sheet-x").click();
    await L.wait(page, 600);
    // 다른 ISBN 들: 없지만 읽음 · 살 책 배지
    for (const [k, v] of [["rno", RNO], ["wish", WISH]]) {
      if (await L.visible(page, "scan-next", 300)) await L.tid(page, "scan-next").click();
      if (await L.visible(page, "queue-back", 300)) await L.tid(page, "queue-back").click();
      await L.wait(page, 300);
      await L.isbn(page, v);
      log(id, `already-${k}`, await L.text(page, "registered-card", 1500));
      if (k === "rno") log(id, "shotRno", await L.shot(page, id, "already-read-not-owned"));
    }
    await L.tid(page, "scan-next").click();
    await L.wait(page, 600);
    log(id, "scanNext", { scanner: await L.visible(page, "barcode-scanner", 800), entryBtn: await L.visible(page, "isbn-entry-button", 300) });
    log(id, "errors", page._errors);
  },

  // 없는 ISBN · 형식 오류 · 하이픈 · 조회 오류 · 다시 시도
  async "QR-13"(browser, vp = "mobile", id = "QR-13") {
    let { page, ctx } = await L.open(browser, vp, "/register?state=default");
    await L.isbn(page, "9780000000000");
    log(id, "notFound", await L.text(page, "not-found-banner"));
    log(id, "shot", await L.shot(page, id, "not-found"));
    await L.isbn(page, "abc-123", { openEntry: false });
    log(id, "garbage", { nf: await L.visible(page, "not-found-banner", 500), err: await L.visible(page, "lookup-error-banner", 300) });
    await L.isbn(page, "978-89123-4567-8", { openEntry: false });
    log(id, "hyphen", { sheet: await L.text(page, "book-manage-sheet", 1500) });
    if (await L.visible(page, "sheet-x", 300)) await L.tid(page, "sheet-x").click();
    await L.wait(page, 600);
    log(id, "afterHyphenClose", await short(page));
    await ctx.close();
    ({ page, ctx } = await L.open(browser, vp, "/register?state=error"));
    log(id, "error", await L.text(page, "lookup-error-banner"));
    log(id, "shotErr", await L.shot(page, id, "lookup-error"));
    await L.tid(page, "retry-lookup").click();
    await L.wait(page, 1000);
    log(id, "afterRetry", { err: await L.visible(page, "lookup-error-banner", 400), sheet: await L.visible(page, "book-manage-sheet", 300) });
    // 다른 길: 오류 화면에서 스캔으로 돌아갈 길이 있는가
    log(id, "errorExits", await page.locator(".reg button, .reg a").allInnerTexts());
    await L.nav(page, "register");
    log(id, "afterRegisterTab", { err: await L.visible(page, "lookup-error-banner", 400), scanner: await L.visible(page, "barcode-scanner", 400) });
    await L.nav(page, "books");
    await L.nav(page, "register");
    await L.isbn(page, A);
    log(id, "recoverAfterNav", { sheet: await L.visible(page, "book-manage-sheet", 1500), err: await L.visible(page, "lookup-error-banner", 300) });
    log(id, "errors", page._errors);
  },

  // 연속 스캔 → 등록 대기 쌓기 · 이미 서재 책 섞임 · 목록에서 빼기 · 빼기 되돌리기
  async "QR-14"(browser, vp = "mobile", id = "QR-14") {
    const { page } = await L.open(browser, vp, "/register?state=default");
    for (const v of [A, B, A, OWN_READING, C]) {
      if (await L.visible(page, "scan-next", 300)) await L.tid(page, "scan-next").click();
      await L.isbn(page, v);
      if (await L.visible(page, "already-banner", 400)) {
        log(id, `scan-${v}`, "already-registered 안내");
        continue;
      }
      if (await L.visible(page, "sheet-x", 1000)) await L.tid(page, "sheet-x").click();
      await L.wait(page, 700);
      log(id, `scan-${v}`, await L.text(page, "queue-entry", 600));
    }
    if (await L.visible(page, "scan-next", 300)) await L.tid(page, "scan-next").click();
    await L.wait(page, 400);
    await L.tid(page, "queue-entry").click();
    await L.wait(page, 700);
    log(id, "queue", await queueTitles(page));
    log(id, "remaining", await L.text(page, "queue-head") ?? (await page.locator(".reg__remaining").innerText().catch(() => null)));
    log(id, "shotQueue", await L.shot(page, id, "queue"));
    await page.locator('[data-testid^="queue-remove"]').nth(1).click();
    log(id, "removeToast", await L.toastText(page, "queue-removed-toast"));
    await L.wait(page, 700);
    log(id, "afterRemove", { list: await queueTitles(page), api: (await L.api(page)).queue });
    await L.tid(page, "queue-removed-toast").getByRole("button").first().click();
    await L.wait(page, 700);
    log(id, "afterUndoRemove", { list: await queueTitles(page), api: (await L.api(page)).queue });
    // 전부 빼기 → 빈 대기
    for (let i = 0; i < 3; i++) {
      if (!(await L.visible(page, "queue-remove-first", 500))) break;
      await L.tid(page, "queue-remove-first").click();
      await L.wait(page, 800);
    }
    log(id, "allRemoved", { url: page.url(), scanner: await L.visible(page, "barcode-scanner", 600), entry: await L.visible(page, "queue-entry", 300), api: (await L.api(page)).queue });
    log(id, "shotEmpty", await L.shot(page, id, "all-removed"));
    // 다른 화면에서 대기 책을 등록하면 대기에서 빠지는가
    await L.isbn(page, B);
    await L.tid(page, "sheet-x").click();
    await L.wait(page, 700);
    await L.nav(page, "search");
    await L.tid(page, "search-input").fill(B);
    await L.wait(page, 1200);
    await L.tid(page, "missing-book-first").click();
    await L.wait(page, 600);
    await L.tid(page, "status-own").click();
    await L.wait(page, 1200);
    await L.nav(page, "register");
    log(id, "queueAfterSearchRegister", { entry: await L.text(page, "queue-entry", 600), api: (await L.api(page)).queue });
    log(id, "errors", page._errors);
  },

  // 일괄 등록 — 선택 없음 · 일부 선택 · 상태 선택지 · 등록 · 결과
  async "QR-15"(browser, vp = "mobile", id = "QR-15") {
    const { page } = await L.open(browser, vp, "/register?state=queue");
    log(id, "before", await short(page));
    log(id, "queue", await queueTitles(page));
    await L.tid(page, "bulk-entry").click();
    await L.wait(page, 700);
    log(id, "noneSelected", { applyDisabled: await L.tid(page, "bulk-apply-button").isDisabled(), count: await page.locator(".reg__bulkbar").innerText() });
    await L.tid(page, "bulk-checkbox").nth(0).click();
    await L.tid(page, "bulk-checkbox").nth(2).click();
    await L.wait(page, 300);
    log(id, "partial", { count: (await page.locator(".reg__bulkbar").innerText()).replace(/\s+/g, " "), selectAll: await L.tid(page, "select-all").getAttribute("data-state").catch(() => null) });
    await L.tid(page, "bulk-apply-button").click();
    await L.wait(page, 600);
    log(id, "choices", await page.locator('[data-testid^="bulk-status-"]').evaluateAll((els) => els.map((e) => `${e.getAttribute("data-testid")}=${e.innerText}`)));
    log(id, "shotChoices", await L.shot(page, id, "choices"));
    await L.tid(page, "bulk-status-own-done").click();
    await L.wait(page, 600);
    log(id, "rows", await queueTitles(page));
    log(id, "registerBtn", await L.text(page, "bulk-register-button"));
    log(id, "shotReady", await L.shot(page, id, "ready"));
    // 상태 바꾸기 → 살 책
    await L.tid(page, "bulk-change-status").click();
    await L.wait(page, 500);
    await L.tid(page, "bulk-status-wish").click();
    await L.wait(page, 400);
    log(id, "rowsWish", await queueTitles(page));
    await L.tid(page, "bulk-change-status").click();
    await L.wait(page, 500);
    await L.tid(page, "bulk-status-own-done").click();
    await L.wait(page, 400);
    await L.tid(page, "bulk-register-button").click();
    await L.wait(page, 1200);
    log(id, "done", await L.text(page, "bulk-done-stage"));
    log(id, "anyToastOnDone", await page.locator('[data-testid$="-toast"]:not([data-testid="undo-toast"])').allInnerTexts());
    log(id, "shotDone", await L.shot(page, id, "done"));
    log(id, "after", await short(page));
    log(id, "lib", (await L.api(page)).library.slice(0, 3));
    await page.getByRole("button", { name: /목록에서 보기/ }).click();
    await L.wait(page, 1200);
    log(id, "viewInBooks", { url: page.url(), count: await L.text(page, "list-count"), selected: await page.locator('[data-testid^="tab-"][aria-selected="true"]').getAttribute("data-testid").catch(() => null) });
    log(id, "books", await L.booksUI(page));
    log(id, "my", await L.myUI(page));
    log(id, "history", await L.historyUI(page));
    await L.nav(page, "register");
    log(id, "registerAfter", { entry: await L.text(page, "queue-entry", 800), scanner: await L.visible(page, "barcode-scanner", 300) });
    log(id, "errors", page._errors);
  },

  // 일괄 등록 전체 선택 → 등록 → 되돌리기 → 원상 복구 확인
  async "QR-16"(browser, vp = "mobile", id = "QR-16", choiceId = "bulk-status-borrowed") {
    const { page } = await L.open(browser, vp, "/register?state=queue");
    const before = await short(page);
    log(id, "before", before);
    await L.tid(page, "bulk-entry").click();
    await L.wait(page, 600);
    await L.tid(page, "select-all").click();
    await L.wait(page, 300);
    log(id, "allCount", (await page.locator(".reg__bulkbar").innerText()).replace(/\s+/g, " "));
    await L.tid(page, "bulk-apply-button").click();
    await L.wait(page, 500);
    await L.tid(page, choiceId).click();
    await L.wait(page, 400);
    await L.tid(page, "bulk-register-button").click();
    await L.wait(page, 1200);
    log(id, "done", await L.text(page, "bulk-done-stage"));
    const mid = await short(page);
    log(id, "mid", mid);
    log(id, "midBooks", await L.booksUI(page));
    // 완료 화면을 떠나면 되돌리기를 다시 찾을 수 있는가
    await L.nav(page, "register");
    log(id, "registerAfterLeave", { stage: await L.visible(page, "bulk-done-stage", 500), undo: await L.visible(page, "undo-toast", 300), scanner: await L.visible(page, "barcode-scanner", 300) });
    await page.context().close();
    // 같은 흐름 — 이번엔 바로 되돌리기
    const { page: p2 } = await L.open(browser, vp, "/register?state=queue");
    await L.tid(p2, "bulk-entry").click();
    await L.wait(p2, 600);
    await L.tid(p2, "select-all").click();
    await L.tid(p2, "bulk-apply-button").click();
    await L.wait(p2, 500);
    await L.tid(p2, choiceId).click();
    await L.wait(p2, 400);
    await L.tid(p2, "bulk-register-button").click();
    await L.wait(p2, 1200);
    log(id, "shotDone", await L.shot(p2, id, "done"));
    await L.tid(p2, "undo-toast").click();
    log(id, "undoToast", await L.toastText(p2, "bulk-undone-toast"));
    await L.wait(p2, 700);
    log(id, "afterUndoScreen", { bulkSelect: await L.visible(p2, "select-all", 500), rows: await queueTitles(p2), count: (await p2.locator(".reg__bulkbar").innerText().catch(() => "")).replace(/\s+/g, " "), registerBtn: await L.text(p2, "bulk-register-button", 300) });
    log(id, "shotUndo", await L.shot(p2, id, "after-undo"));
    const after = await short(p2);
    log(id, "afterUndoApi", after);
    log(id, "restored", JSON.stringify(after.counts) === JSON.stringify(before.counts) && after.history.total === before.history.total);
    await L.tid(p2, "bulk-back").click();
    await L.wait(p2, 600);
    log(id, "queueAfterUndo", await queueTitles(p2));
    log(id, "books", await L.booksUI(p2));
    log(id, "my", await L.myUI(p2));
    log(id, "history", await L.historyUI(p2));
    // 되돌린 뒤 다시 일괄 등록 → 되돌리기 한 번 더 (직전 묶음만)
    await L.nav(p2, "register");
    log(id, "registerAfterUndoNav", { entry: await L.text(p2, "queue-entry", 600) });
    log(id, "errors", p2._errors);
  },

  // 카메라 거부 상태(시나리오) → ISBN 직접 입력 → 등록 · 대기 · 도움말
  async "QR-17"(browser, vp = "mobile", id = "QR-17") {
    const { page } = await L.open(browser, vp, "/register?state=permission-denied");
    log(id, "banner", await L.text(page, "camera-denied-banner"));
    log(id, "shot", await L.shot(page, id, "denied"));
    await L.isbn(page, A, { openEntry: false });
    log(id, "sheet", await L.visible(page, "book-manage-sheet", 1500));
    await L.tid(page, "status-own").click();
    log(id, "toast", await L.toastText(page, "register-toast"));
    await L.wait(page, 800);
    log(id, "afterRegister", { banner: await L.visible(page, "camera-denied-banner", 400), inputValue: await L.tid(page, "isbn-input").inputValue().catch(() => null) });
    await L.isbn(page, B, { openEntry: false });
    await L.tid(page, "sheet-x").click();
    log(id, "queueToast", await L.toastText(page, "queue-added-toast"));
    await L.wait(page, 600);
    log(id, "queueEntry", await L.text(page, "queue-entry", 600));
    await L.tid(page, "camera-help-button").click();
    log(id, "help", await L.text(page, "camera-help-popover"));
    log(id, "shotHelp", await L.shot(page, id, "help"));
    await page.keyboard.press("Escape");
    // 이미 등록된 책
    await L.isbn(page, OWN_READING, { openEntry: false });
    log(id, "already", await L.visible(page, "already-banner", 1000));
    await L.tid(page, "scan-next").click();
    await L.wait(page, 500);
    log(id, "afterScanNext", { denied: await L.visible(page, "camera-denied-banner", 500), scanner: await L.visible(page, "barcode-scanner", 300) });
    log(id, "api", await short(page));
    log(id, "errors", page._errors);
  },

  // 실제 브라우저 권한 거부(카메라 허용 안 함) → 거부 화면으로 넘어가는가
  async "QR-18"(browser, vp = "mobile", id = "QR-18") {
    const { page } = await L.open(browser, vp, "/register?state=default", { camera: "deny" });
    await L.wait(page, 1500);
    log(id, "denied", await L.visible(page, "camera-denied-banner", 1500));
    log(id, "scanner", await L.visible(page, "barcode-scanner", 300));
    log(id, "shot", await L.shot(page, id, "browser-denied"));
    log(id, "errors", page._errors);
  },

  // 첫 스캔 안내 → 스캐너 → 첫 등록 → 연출 → 안내 사라짐
  async "QR-19"(browser, vp = "mobile", id = "QR-19") {
    const { page } = await L.open(browser, vp, "/books?state=first-scan");
    log(id, "firstScan", await L.text(page, "first-scan-state"));
    await L.tid(page, "start-first-scan").click();
    await L.wait(page, 1200);
    log(id, "onRegister", { url: page.url(), scanner: await L.visible(page, "barcode-scanner", 800) });
    await L.isbn(page, A);
    await L.tid(page, "status-own").click();
    log(id, "stage", await L.text(page, "first-success-stage", 3000));
    log(id, "toastToo", await L.visible(page, "register-toast", 400));
    log(id, "shot", await L.shot(page, id, "first-success"));
    await page.getByRole("button", { name: /계속 등록/ }).click();
    await L.wait(page, 800);
    log(id, "afterContinue", { scanner: await L.visible(page, "barcode-scanner", 600) });
    await L.isbn(page, B);
    await L.tid(page, "status-wish").click();
    log(id, "secondToast", await L.toastText(page, "register-toast"));
    log(id, "secondStage", await L.visible(page, "first-success-stage", 300));
    log(id, "books", await L.booksUI(page));
    log(id, "shotBooks", await L.shot(page, id, "books-after"));
    log(id, "my", await L.myUI(page));
    log(id, "history", await L.historyUI(page));
    log(id, "errors", page._errors);
  },

  // 첫 등록이 일괄 등록으로 일어나는 경우 + 되돌리기 → 서재 0권은 first-scan 인가 empty 인가
  async "QR-20"(browser, vp = "mobile", id = "QR-20") {
    const { page } = await L.open(browser, vp, "/books?state=first-scan");
    await L.tid(page, "start-first-scan").click();
    await L.wait(page, 1000);
    for (const v of [A, B]) {
      await L.isbn(page, v);
      await L.tid(page, "sheet-x").click();
      await L.wait(page, 700);
    }
    await L.tid(page, "queue-entry").click();
    await L.wait(page, 600);
    await L.tid(page, "bulk-entry").click();
    await L.wait(page, 500);
    await L.tid(page, "select-all").click();
    await L.tid(page, "bulk-apply-button").click();
    await L.wait(page, 500);
    await L.tid(page, "bulk-status-own-before").click();
    await L.wait(page, 400);
    await L.tid(page, "bulk-register-button").click();
    await L.wait(page, 1200);
    log(id, "done", await L.text(page, "bulk-done-stage"));
    log(id, "firstStageToo", await L.visible(page, "first-success-stage", 300));
    log(id, "mid", await short(page));
    await L.tid(page, "undo-toast").click();
    await L.wait(page, 900);
    log(id, "afterUndo", await short(page));
    log(id, "books", await L.booksUI(page));
    log(id, "booksEmptyText", await L.text(page, "empty-state", 500));
    log(id, "shot", await L.shot(page, id, "books-after-undo"));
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
      log(k, "EXCEPTION", String(e).slice(0, 500));
    }
  }
  // 태블릿 가로 반복: 한 권 등록 · 일괄 되돌리기
  const T = [
    ["QR-21", () => S["QR-10"](browser, "tablet-landscape", "QR-21", "status-borrowed")],
    ["QR-22", () => S["QR-16"](browser, "tablet-landscape", "QR-22", "bulk-status-own-done")],
  ];
  for (const [k, fn] of T) {
    if (ids.length && !ids.includes(k)) continue;
    try {
      await fn();
    } catch (e) {
      log(k, "EXCEPTION", String(e).slice(0, 500));
    }
  }
  await browser.close();
  fs.writeFileSync(`out-register-${ids.join("_") || "all"}.json`, JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out, null, 1));
})();
