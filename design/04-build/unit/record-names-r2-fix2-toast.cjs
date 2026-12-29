// record-names-r2 수정 2 — 목록 위 토스트의 누름 · 셸 안 빠른 담기 · 덮는 연출 · 닫힌 뒤 뒤로 (0-19e 5 · 7 · 8). 서버 5853.
// node design/04-build/unit/record-names-r2-fix2-toast.cjs <크기>  → design/04-build/evidence/record-names-r2-fix2--toast@<크기>.json · png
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
const out = { viewport: vp, at: new Date().toISOString(), errors: [] };
const press = (loc) => (panel ? loc.click({ timeout: 2500 }) : loc.tap({ timeout: 2500 })).then(() => "눌림", (e) => "안 눌림: " + e.message.split("\n").slice(0, 3).join(" "));
const wait = (p, ms = 900) => p.waitForTimeout(ms);
const snack = (page) =>
  page.evaluate(() => {
    const el = document.querySelector('[class*="snackbar__root"], [class*="snackbar__content"]');
    if (!el) return null;
    const b = el.getBoundingClientRect();
    const held = [...document.querySelectorAll("[inert]")];
    held.forEach((n) => n.removeAttribute("inert"));
    const top = document.elementFromPoint(b.left + 20, b.top + b.height / 2);
    held.forEach((n) => n.setAttribute("inert", ""));
    return { text: el.textContent, onTop: !!top && !!top.closest('[class*="snackbar"]'), inertAncestor: !!el.closest("[inert]"), inRoot: document.getElementById("root").contains(el) };
  });
async function ctx(browser, url) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: !panel });
  const page = await context.newPage();
  page.on("pageerror", (e) => out.errors.push(url + " · " + e.message));
  await page.goto(BASE + url);
  await page.waitForLoadState("networkidle");
  await wait(page, 700);
  return { context, page };
}
const listOpen = (page) => page.locator('[data-testid="memo-flow"]:visible').count();

(async () => {
  const browser = await chromium.launch();
  const run = async (name, fn) => fn((out[name] = {})).catch((e) => out.errors.push(`${name} · ${e.message.split("\n").slice(0, 4).join(" ")}`));
  // 목록에서 메모 삭제 → 되돌리기 토스트
  await run("listUndoToast", async (r) => {
    const { context, page } = await ctx(browser, "/history?state=memos");
    await press(tid(page, "memo-feed-card-first"));
    await tid(page, "memo-list-title-row").waitFor();
    await wait(page);
    r.cardTap = await press(page.locator('[data-testid="memo-flow"] [data-testid^="memo-card-"]:visible').first());
    await wait(page);
    r.deleteTap = await press(tid(page, "memo-delete-button"));
    await wait(page, 800);
    const confirm = page.locator('[role="alertdialog"]:visible button, [role="dialog"][class*="dialog"]:visible button').last();
    if (await confirm.count()) r.confirmTap = await press(confirm);
    await wait(page, 900);
    r.toast = await snack(page);
    await shot(page, "list-undo-toast");
    const action = page.locator('[data-testid="memo-delete-undo"], [data-testid="quote-delete-undo"]').first();
    r.actionCount = await action.count();
    if (r.actionCount) r.actionTap = await press(action);
    await context.close();
  });
  // 책 관리 창에서 상태를 바꾸고 닫은 토스트의 「되돌리기」 (사고 싶은 책)
  await run("wishUndo", async (r) => {
    const { context, page } = await ctx(browser, "/history?state=memos");
    await press(tid(page, "memo-feed-card-first"));
    await tid(page, "memo-list-title-row").waitFor();
    await wait(page);
    await press(tid(page, "memo-list-title-row"));
    await wait(page, 1100);
    await press(tid(page, "status-wish"));
    await wait(page, 500);
    r.close = panel ? await press(tid(page, "book-manage-back-to-memo-list")) : await press(tid(page, "sheet-x"));
    await wait(page, 1000);
    r.listOpen = await listOpen(page);
    r.toast = await snack(page);
    await shot(page, "wish-undo-toast");
    r.actionTap = await press(page.locator('[class*="snackbar"] button:visible').first());
    await wait(page, 1500);
    r.booksBack = await page.locator(".memo-feed").innerText().then((t) => t.includes("밑줄 긋는 오후"));
    await context.close();
  });
  // 삭제 뒤 · 사고 싶은 책 뒤에 브라우저 뒤로 — 남은 겹침 기록이 있는지
  await run("backAfterDelete", async (r) => {
    const { context, page } = await ctx(browser, "/history?state=memos");
    r.historyBefore = await page.evaluate(() => history.length);
    await press(tid(page, "memo-feed-card-first"));
    await tid(page, "memo-list-title-row").waitFor();
    await wait(page);
    await press(tid(page, "memo-list-title-row"));
    await wait(page, 1100);
    await tid(page, "delete-button").scrollIntoViewIfNeeded();
    await press(tid(page, "delete-button"));
    await wait(page);
    await press(tid(page, "delete-confirm"));
    await wait(page, 1500);
    r.url = page.url();
    r.feedCardTap = await press(page.locator(".memo-feed [data-memo-id]:visible").first());
    await wait(page);
    r.listOpensAgain = await listOpen(page);
    await page.goBack();
    await wait(page);
    r.listAfterBack = await listOpen(page);
    r.urlAfterBack = page.url();
    await context.close();
  });
  // 셸 안 빠른 담기 → 책 고르기 → 저장 → 「보기」 목록
  await run("shellQuick", async (r) => {
    const { context, page } = await ctx(browser, "/books?view=reading&quick=1");
    const z = (s) => page.evaluate((q) => { const e = document.querySelector(q); return e ? { z: getComputedStyle(e).zIndex, display: getComputedStyle(e).display, inShell: !!e.closest(".shell") } : null; }, s);
    r.quick = await z('[data-testid="quick-quote"]');
    r.dim = await z(".quick-dim");
    await shot(page, "shell-quick");
    r.choose = await press(tid(page, "quote-book-choose"));
    await wait(page, 1000);
    await shot(page, "shell-quick-book-sheet");
    r.option = await press(tid(page, "quote-book-option-first"));
    await wait(page, 1000);
    await tid(page, "quote-input").fill("직접 쓴 문장");
    r.photo = await press(tid(page, "quote-photo-button"));
    await wait(page, 1200);
    await shot(page, "shell-quick-capture");
    r.photoClose = await press(tid(page, "quote-capture-back"));
    await wait(page, 1200);
    r.save = await press(tid(page, "memo-save"));
    await wait(page, 1200);
    r.toast = await snack(page);
    r.view = await press(tid(page, "quote-quick-saved-view"));
    await wait(page, 1500);
    r.savedList = await z('[data-testid="memo-flow"][data-variant="feed"]');
    r.navCovered = panel ? null : await page.evaluate(() => {
      const flow = document.querySelector('[data-testid="memo-flow"]');
      const held = [...document.querySelectorAll("[inert]")];
      held.forEach((n) => n.removeAttribute("inert"));
      const v = flow.contains(document.elementFromPoint(innerWidth / 2, innerHeight - 20));
      held.forEach((n) => n.setAttribute("inert", ""));
      return v;
    });
    await shot(page, "shell-saved-list");
    await context.close();
  });
  // 덮는 첫 등록 성공 연출 (셸 안 · 10)
  await run("firstSuccessOverlay", async (r) => {
    const { context, page } = await ctx(browser, "/search?state=results-first-register");
    await tid(page, "search-input").fill("첫등록");
    await wait(page);
    await press(tid(page, "missing-book-first"));
    await wait(page);
    await press(tid(page, "status-wish"));
    await tid(page, "first-success-stage").waitFor();
    await wait(page, 1500);
    Object.assign(r, await page.evaluate(() => {
      const e = document.querySelector('[data-testid="first-success-stage"]');
      const held = [...document.querySelectorAll("[inert]")];
      const who = held.map((n) => n.tagName + "#" + n.id + "." + String(n.getAttribute("class")).slice(0, 30));
      held.forEach((n) => n.removeAttribute("inert"));
      const onTop = [[innerWidth / 2, 20], [innerWidth / 2, innerHeight - 20], [innerWidth / 2, innerHeight / 2]].map(([a, b]) => e.contains(document.elementFromPoint(a, b)));
      held.forEach((n) => n.setAttribute("inert", ""));
      return { z: getComputedStyle(e).zIndex, overlay: e.hasAttribute("data-overlay"), inShell: !!e.closest(".shell"), onTop, inert: who };
    }));
    await shot(page, "first-success-overlay");
    await context.close();
  });
  await browser.close();
  fs.writeFileSync(path.join(OUT, `record-names-r2-fix2--toast@${vp}.json`), JSON.stringify(out, null, 1) + "\n");
  console.log(vp, JSON.stringify(out));
})();
