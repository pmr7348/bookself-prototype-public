// record-names-r2 수정 2 — design-rules 0-19e 확인. 서버는 5853 에 떠 있어야 한다. 크기 하나씩:
// node design/04-build/unit/record-names-r2-fix2-flow.cjs <mobile-min|mobile|tablet|tablet-landscape>  → design/04-build/evidence/record-names-r2-fix2--flow@<크기>.json · png
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "../../..");
const { chromium } = require("module").createRequire(path.join(root, "package.json"))("playwright");
const BASE = "http://localhost:5853";
const OUT = path.join(root, "design/04-build/evidence");
const vp = process.argv[2] || "mobile";
const [width, height] = { "mobile-min": [360, 800], mobile: [375, 812], tablet: [768, 1024], "tablet-landscape": [1024, 768] }[vp];
const panel = width >= 768;
const tid = (p, id) => p.locator(`[data-testid="${id}"]:visible`).first();
const shot = (p, name) => p.screenshot({ path: path.join(OUT, `record-names-r2-fix2--${name}@${vp}.png`) });
const out = { viewport: vp, at: new Date().toISOString(), paths: {}, extra: {}, errors: [] };
const press = (loc) => (panel ? loc.click({ timeout: 2500 }) : loc.tap({ timeout: 2500 })).then(() => "눌림", (e) => "안 눌림: " + e.message.split("\n").slice(0, 3).join(" "));
const wait = (p, ms = 900) => p.waitForTimeout(ms);

/** 눈에 보이는 맨 위가 그 요소 안인가(inert 를 잠깐 풀고 읽는다) · inert 조상 · 층 */
const probe = (page, sel) =>
  page.evaluate((s) => {
    const el = [...document.querySelectorAll(s)].find((e) => e.getClientRects().length);
    if (!el) return { found: false };
    const b = el.getBoundingClientRect();
    const held = [...document.querySelectorAll("[inert]")];
    held.forEach((n) => n.removeAttribute("inert"));
    const top = document.elementFromPoint(Math.min(b.left + b.width / 2, innerWidth - 1), Math.max(0, Math.min(b.top + b.height / 2, innerHeight - 1)));
    held.forEach((n) => n.setAttribute("inert", ""));
    return { found: true, onTop: !!top && (el === top || el.contains(top)), inertAncestor: !!el.closest("[inert]") };
  }, sel);

const state = (page) =>
  page.evaluate(() => {
    const flow = [...document.querySelectorAll('[data-testid="memo-flow"]')].find((e) => e.getClientRects().length);
    const a = document.activeElement;
    const main = document.querySelector(".shell__main");
    return {
      list: !!flow,
      listScroll: flow ? Math.round(flow.querySelector(".memo-flow__body")?.scrollTop ?? -1) : null,
      expanded: flow ? flow.querySelectorAll('[aria-expanded="true"]').length : null,
      highlight: flow ? flow.querySelectorAll('[data-testid="memo-card-highlight"], [data-testid="quote-card-highlight"]').length : null,
      feedScroll: main ? Math.round(main.scrollTop) : null,
      appInert: !!document.querySelector(".shell")?.closest("[inert]"),
      focus: a === document.body ? "BODY" : a.getAttribute("data-testid") || a.getAttribute("data-memo-id") || a.getAttribute("data-group-head") || String(a.className).slice(0, 50),
    };
  });

async function ctx(browser, url) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: !panel });
  const page = await context.newPage();
  page.on("pageerror", (e) => out.errors.push(url + " · " + e.message));
  page.on("console", (m) => m.type() === "error" && out.errors.push(url + " · " + m.text().slice(0, 200)));
  await page.goto(BASE + url);
  await page.waitForLoadState("networkidle");
  await wait(page, 700);
  return { context, page };
}

const PATHS = {
  memos: ["/history?state=memos", "memo-feed-card-first"],
  "memos-long": ["/history?state=memos-long", "memo-feed-card-first"],
  search: ["/history?state=memo-search-results", "memo-search-card-first"],
};
async function openList(browser, key) {
  const [url, card] = PATHS[key];
  const c = await ctx(browser, url);
  await press(tid(c.page, card));
  await tid(c.page, "memo-list-title-row").waitFor();
  await wait(c.page);
  return { ...c, card };
}

async function roundTrip(browser, key) {
  const r = (out.paths[key] = {});
  const { context, page } = await openList(browser, key);
  const more = page.locator('[data-testid="memo-flow"] [data-testid="memo-expand"]:visible').first();
  if (await more.count()) await press(more);
  await wait(page, 500);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('[data-testid="memo-flow"] .memo-flow__body')].find((e) => e.getClientRects().length);
    if (b) b.scrollTop = Math.min(150, b.scrollHeight - b.clientHeight);
  });
  await wait(page, 300);
  const before = await state(page);
  r.before = before;
  for (const how of panel ? ["back-row", "browser-back"] : ["x", "done", "browser-back"]) {
    const c = (r[how] = {});
    c.titleTap = await press(tid(page, "memo-list-title-row"));
    await wait(page, 1100);
    if (panel) c.manage = await probe(page, '[data-testid="book-manage-back-to-memo-list"]');
    else {
      c.manage = await probe(page, '[data-testid="book-manage-sheet"]');
      c.x = await probe(page, '[data-testid="sheet-x"]');
      if (how === "x") await shot(page, `${key}-manage`);
    }
    if (how === "x") c.close = await press(tid(page, "sheet-x"));
    else if (how === "back-row") c.close = await press(tid(page, "book-manage-back-to-memo-list"));
    else if (how === "done") {
      // 「완료」(sheet-close) 는 화면 낭독 · 키보드용으로 숨겨 둔 단추 — 포커스를 주면 나타난다
      const done = page.locator('[data-testid="book-manage-sheet"] [data-testid="sheet-close"]').first();
      await done.focus();
      c.doneVisible = await done.boundingBox();
      c.close = await press(done);
    } else await page.goBack().then(() => (c.close = "뒤로"));
    await wait(page, 1100);
    const after = await state(page);
    c.after = after;
    c.sheetGone = (await page.locator('[data-testid="book-manage-sheet"]:visible').count()) === 0;
    c.same = { list: after.list, scrollDiff: after.listScroll - before.listScroll, expanded: after.expanded === before.expanded, highlight: after.highlight === before.highlight, focus: after.focus };
  }
  r.backToFeed = await press(tid(page, "memo-list-back"));
  await wait(page, 1100);
  r.feed = await state(page);
  r.feedScrollDiff = r.feed.feedScroll - before.feedScroll;
  await context.close();
}

async function extras(browser) {
  const x = out.extra;
  // 5 덮기 — 목록 위에 탭바가 비치지 않고 Tab 이 #root 에 들어가지 않는다 · 정렬 메뉴
  {
    const { context, page } = await openList(browser, "memos");
    if (!panel) {
      x.cover = await page.evaluate(() => {
        const held = [...document.querySelectorAll("[inert]")];
        held.forEach((n) => n.removeAttribute("inert"));
        const flow = document.querySelector('body > [data-testid="memo-flow"]');
        const pts = [[innerWidth / 2, innerHeight - 20], [30, innerHeight - 20], [innerWidth / 2, 20], [innerWidth / 2, 130]];
        const r = pts.map(([a, b]) => flow.contains(document.elementFromPoint(a, b)));
        held.forEach((n) => n.setAttribute("inert", ""));
        return { listOnTopAtPoints: r, z: getComputedStyle(flow).zIndex };
      });
      let inRoot = 0;
      for (let i = 0; i < 30; i++) {
        await page.keyboard.press("Tab");
        inRoot += await page.evaluate(() => (document.querySelector(".shell").contains(document.activeElement) ? 1 : 0));
      }
      x.tabIntoRoot = inRoot;
    }
    x.sortTap = await press(tid(page, "memo-sort-current"));
    await wait(page, 700);
    await shot(page, "sort-menu");
    const items = page.locator('[role="menuitem"]:visible, [role="menuitemradio"]:visible, [role="option"]:visible, .memo-sort__item:visible');
    x.sortItems = await items.count();
    if (x.sortItems) x.sortItemTap = await press(items.nth(x.sortItems - 1));
    await wait(page, 700);
    x.sortAfter = await tid(page, "memo-sort-current").innerText();
    await context.close();
  }
  // 3 창 위의 확인 창
  {
    const { context, page } = await openList(browser, "memos");
    await press(tid(page, "memo-list-title-row"));
    await wait(page, 1100);
    await tid(page, "delete-button").scrollIntoViewIfNeeded();
    x.deleteTap = await press(tid(page, "delete-button"));
    await wait(page, 900);
    x.confirm = await probe(page, '[data-testid="delete-dialog"]');
    await shot(page, "delete-dialog-over-manage");
    const cancel = page.locator('[data-testid="delete-dialog"] button:not([data-testid="delete-confirm"])').first();
    x.cancelTap = await press(cancel);
    await wait(page, 800);
    x.dialogGone = (await page.locator('[data-testid="delete-dialog"]:visible').count()) === 0;
    // 8 삭제 뒤
    await press(tid(page, "delete-button"));
    await wait(page, 900);
    x.confirmDeleteTap = await press(tid(page, "delete-confirm"));
    await wait(page, 1500);
    x.afterDelete = await state(page);
    x.afterDelete.sheet = await page.locator('[data-testid="book-manage-sheet"]:visible').count();
    x.afterDelete.cards = await page.locator(".memo-feed").count();
    await shot(page, "after-delete");
    await context.close();
  }
  // 6 · 8 상태 바꾸기 → 닫기 (사고 싶은 책 = 메모 숨김 + 되돌리기 토스트 · 읽는 상태 바꾸기 = 목록 유지)
  for (const [name, id] of [["status-change", "status-"], ["to-wish", "status-wish"]]) {
    const r = (x[name] = {});
    const { context, page } = await openList(browser, "memos");
    await press(tid(page, "memo-list-title-row"));
    await wait(page, 1100);
    r.chips = await page.locator('[data-testid^="status-"]:visible').evaluateAll((l) => l.map((e) => `${e.getAttribute("data-testid")}:${e.getAttribute("aria-checked") ?? e.getAttribute("aria-pressed") ?? e.getAttribute("data-checked")}`));
    const target = name === "to-wish" ? tid(page, id) : page.locator('[data-testid="status-done"]:visible, [data-testid="status-reading"]:visible').first();
    r.chipTap = (await target.count()) ? await press(target) : "칩 없음";
    await wait(page, 500);
    r.close = panel ? await press(tid(page, "book-manage-back-to-memo-list")) : await press(tid(page, "sheet-x"));
    await wait(page, 1500);
    r.after = await state(page);
    await shot(page, `after-${name}`);
    const undo = page.locator('[class*="snackbar"] button:visible').first();
    if (await undo.count()) {
      r.toast = await probe(page, '[class*="snackbar__root"], [class*="snackbar__content"]');
      r.toastActionTap = await press(undo);
      await wait(page, 1500);
      r.afterUndo = await state(page);
    }
    await context.close();
  }
  // 4 문장 찍기 → 닫기 · 문장 고르기 → 입력
  {
    const r = (x.quote = {});
    const { context, page } = await openList(browser, "memos");
    await press(tid(page, "memo-write-button"));
    await press(tid(page, "memo-kind-quote"));
    await wait(page, 500);
    r.open1 = await press(tid(page, "quote-photo-button"));
    await wait(page, 1200);
    r.window = await probe(page, '[data-testid="quote-window-root"]');
    await shot(page, "quote-capture");
    r.closeTap = await press(tid(page, "quote-capture-back"));
    await wait(page, 1200);
    r.afterClose = await state(page);
    r.afterCloseInput = await probe(page, '[data-testid="quote-input"]');
    r.open2 = await press(tid(page, "quote-photo-button"));
    await wait(page, 1200);
    const png = await page.screenshot();
    await page.locator('[data-testid="quote-file-input"]').first().setInputFiles({ name: "page.png", mimeType: "image/png", buffer: png });
    await wait(page, 4000);
    r.pick = await probe(page, '[data-testid="quote-pick-done"]');
    await shot(page, "quote-pick");
    const line = page.locator('[data-testid="quote-lines"] button:visible, [data-testid="quote-lines"] [role="checkbox"]:visible, [data-testid="quote-lines"] label:visible').first();
    r.lineTap = (await line.count()) ? await press(line) : "줄 없음";
    await wait(page, 600);
    r.doneTap = await press(tid(page, "quote-pick-done"));
    await wait(page, 1500);
    r.afterPick = await state(page);
    r.inputValue = await page.locator('[data-testid="quote-input"]:visible').first().inputValue().catch(() => null);
    await shot(page, "quote-after-pick");
    r.saveTap = await press(tid(page, "memo-save"));
    await wait(page, 1200);
    r.afterSave = await state(page);
    r.savedToast = await probe(page, '[class*="snackbar__root"], [class*="snackbar__content"]');
    await shot(page, "quote-saved-toast");
    await context.close();
  }
  // 달 고르기 시트(피드)
  {
    const r = (x.monthSheet = {});
    const { context, page } = await ctx(browser, "/history?state=memos");
    r.open = await press(tid(page, "memo-month-open"));
    await wait(page, 900);
    r.sheet = await probe(page, '[data-testid="memo-month-sheet"]');
    await shot(page, "month-sheet");
    r.rowTap = await press(tid(page, "memo-month-row-near"));
    await wait(page, 1500);
    r.after = await state(page);
    await context.close();
  }
  // 0-19c 주소로 연 빠른 담기 (셸 밖)
  for (const st of ["quote-quick-manual", "quote-quick-from-photo"]) {
    const r = (x[`route-${st}`] = {});
    const { context, page } = await ctx(browser, `/memo-edit?state=${st}`);
    r.quick = await page.evaluate(() => { const e = document.querySelector('[data-testid="quick-quote"]'); return e && { z: getComputedStyle(e).zIndex, inShell: !!e.closest(".shell"), parent: e.parentElement.id }; });
    r.dim = await page.evaluate(() => { const e = document.querySelector(".quick-dim"); return e && { z: getComputedStyle(e).zIndex, display: getComputedStyle(e).display }; });
    r.quickProbe = await probe(page, '[data-testid="quick-quote"]');
    r.changeTap = await press(tid(page, "quote-book-change"));
    await wait(page, 1000);
    r.sheet = await probe(page, '[data-testid="quote-book-sheet"]');
    await shot(page, `route-${st}-sheet`);
    r.optionTap = await press(tid(page, "quote-book-option-first"));
    await wait(page, 1000);
    r.photoTap = await press(tid(page, "quote-photo-button"));
    await wait(page, 1200);
    r.window = await probe(page, '[data-testid="quote-window-root"]');
    await shot(page, `route-${st}-window`);
    r.windowClose = await press(tid(page, "quote-capture-back"));
    await wait(page, 1200);
    r.afterClose = await probe(page, '[data-testid="quote-input"]');
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch();
  const run = async (name, fn) => fn().catch((e) => out.errors.push(`${name} · ${e.message.split("\n").slice(0, 4).join(" ")}`));
  for (const key of Object.keys(PATHS)) await run(key, () => roundTrip(browser, key));
  await run("extras", () => extras(browser));
  await browser.close();
  fs.writeFileSync(path.join(OUT, `record-names-r2-fix2--flow@${vp}.json`), JSON.stringify(out, null, 1) + "\n");
  console.log(vp, "errors", out.errors.length);
})();
