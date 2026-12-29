// record-names-r2 수정 3(rv-290) 측정 공용 — 서버는 5853 에 떠 있어야 한다
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "../../..");
const { chromium } = require("module").createRequire(path.join(root, "package.json"))("playwright");
const BASE = "http://localhost:5853";
const OUT = path.join(root, "design/04-build/evidence");
const SIZES = { "mobile-min": [360, 800], mobile: [375, 812], tablet: [768, 1024], "tablet-landscape": [1024, 768] };

function kit(vp) {
  const [width, height] = SIZES[vp];
  const panel = width >= 768;
  const out = { viewport: vp, at: new Date().toISOString(), cases: {}, errors: [] };
  // 책 관리 「창」 — 768~ 의 오른쪽 패널도 같은 testid 를 쓰므로 뺀다
  const WIN = '[data-testid="book-manage-sheet"]:not(.manage--panel)';
  const INWIN = ["memo-row", "delete-button", "sheet-close", "sheet-x", "status-wish", "status-done", "status-reading", "format-ebook", "return-button"];
  const tid = (p, id) => p.locator(INWIN.includes(id) && manageOpen.has(p) ? `${WIN} [data-testid="${id}"]:visible` : `[data-testid="${id}"]:visible`).first();
  const manageOpen = new WeakSet();
  const shot = (p, name) => p.screenshot({ path: path.join(OUT, `record-names-r2-fix3--${name}@${vp}.png`) });
  // 실제 누름(터치 · 마우스) — 가려졌거나 inert 면 시간 초과로 「안 눌림」
  const press = (loc) => (panel ? loc.click({ timeout: 5000 }) : loc.tap({ timeout: 5000 })).then(() => "눌림", (e) => "안 눌림: " + e.message.split("\n").slice(0, 6).join(" ").slice(0, 300));
  const wait = (p, ms = 900) => p.waitForTimeout(ms);
  /** 그 요소가 눈에 보이는 맨 위인가(inert 를 잠깐 풀고 읽는다) · inert 조상 */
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
      const vis = (s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length);
      const flows = vis('[data-testid="memo-flow"], [data-testid="memo-screen"]');
      const flow = flows[0];
      const a = document.activeElement;
      return {
        url: location.pathname + location.search,
        lists: flows.length,
        title: flow?.querySelector('[data-testid="memo-list-title-row"]')?.textContent ?? null,
        listScroll: flow ? Math.round(flow.querySelector(".memo-flow__body")?.scrollTop ?? -1) : null,
        expanded: flow ? flow.querySelectorAll('[aria-expanded="true"]').length : null,
        cards: flow ? flow.querySelectorAll('[data-testid^="memo-card-"], [data-testid^="quote-card-"]').length : null,
        sheet: vis('[data-testid="book-manage-sheet"]:not(.manage--panel)').length,
        focus: a === document.body ? "BODY" : a.getAttribute("data-testid") || a.getAttribute("data-memo-id") || String(a.getAttribute("class")).slice(0, 60),
        inertLeft: [...document.querySelectorAll("[inert]")].map((e) => e.getAttribute("class") || e.tagName).slice(0, 8),
      };
    });
  async function ctx(browser, url) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: !panel });
    const page = await context.newPage();
    page.on("pageerror", (e) => out.errors.push(url + " · " + e.message));
    page.on("console", async (m) => m.type() === "error" && out.errors.push(url + " · " + (await Promise.all(m.args().map((a) => a.jsonValue().catch(() => "")))).map(String).join(" ¦ ").slice(0, 700)));
    await page.goto(BASE + url);
    await page.waitForLoadState("networkidle");
    await wait(page, 700);
    return { context, page };
  }
  /** 책 탭 「지금 읽는 중」 → 「사진으로 문장 담기」 → 고르기 → 저장 → 토스트 「보기」 */
  async function quickList(browser, log = {}, before) {
    const c = await ctx(browser, "/books?view=reading");
    const p = c.page;
    if (before) await before(p);
    log.entry = await press(tid(p, "quote-quick-entry"));
    await wait(p, 1000);
    const png = await p.screenshot();
    await p.locator('[data-testid="quote-file-input"]').first().setInputFiles({ name: "page.png", mimeType: "image/png", buffer: png });
    await tid(p, "quote-pick-done").waitFor({ timeout: 15000 });
    await wait(p, 800);
    const line = p.locator('[data-testid="quote-lines"] button:visible, [data-testid="quote-lines"] [role="checkbox"]:visible, [data-testid="quote-lines"] label:visible').first();
    log.line = await press(line);
    await wait(p, 500);
    log.done = await press(tid(p, "quote-pick-done"));
    await wait(p, 1300);
    if (await p.locator('[data-testid="quote-book-choose"]:visible').count()) {
      log.choose = await press(tid(p, "quote-book-choose"));
      await wait(p, 900);
      log.option = await press(tid(p, "quote-book-option-first"));
      await wait(p, 900);
    }
    log.save = await press(tid(p, "memo-save"));
    await wait(p, 1200);
    log.view = await press(tid(p, "quote-quick-saved-view"));
    await tid(p, "memo-list-title-row").waitFor();
    await wait(p, 1500);
    return { ...c, log };
  }
  const run = (name, fn) => fn().catch((e) => out.errors.push(`${name} · ${e.message.split("\n").slice(0, 6).join(" ").slice(0, 500)}`));
  const save = (name) => {
    fs.writeFileSync(path.join(OUT, `record-names-r2-fix3--${name}@${vp}.json`), JSON.stringify(out, null, 1) + "\n");
    console.log(vp, name, "errors", out.errors.length);
  };
  return { WIN, manageOpen, vp, width, height, panel, out, tid, shot, press, wait, probe, state, ctx, quickList, run, save };
}
module.exports = { kit, chromium, OUT, BASE, path, fs };
