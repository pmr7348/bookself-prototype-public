const { createRequire } = require("module");
const req = createRequire("c:/Users/user/Downloads/book/package.json");
const { chromium } = req("playwright");

const BASE = "http://localhost:5853";
const T = (id) => `[data-testid="${id}"]`;

async function click(page, id) {
  await page.locator(T(id)).first().click({ timeout: 8000 });
}

// 4갈래 — 각 입구에서 창을 열고 「자세히」 → 뒤로 → 복원 순서(출발 화면 → 패널 → 찍기 창 → 포커스) 확인
const CASES = [
  { name: "books-panel (1024)", vp: [1024, 768], url: "/books?state=default", steps: ["tab-own", "book-card-memos", "memo-row", "memo-write-button", "memo-kind-quote", "quote-photo-button"], panel: ".books__panel" },
  { name: "history-panel (1024)", vp: [1024, 768], url: "/history?state=memos", steps: ["memo-feed-card-first", "memo-write-button", "memo-kind-quote", "quote-photo-button"], panel: ".hist__panel" },
  { name: "quick-entry (1024)", vp: [1024, 768], url: "/books?state=reading-now", steps: ["quote-quick-entry"], panel: null, quick: true },
  { name: "books-panel (768)", vp: [768, 1024], url: "/books?state=default", steps: ["tab-own", "book-card-memos", "memo-row", "memo-write-button", "memo-kind-quote", "quote-photo-button"], panel: ".books__panel" },
  { name: "history-panel (768)", vp: [768, 1024], url: "/history?state=memos", steps: ["memo-feed-card-first", "memo-write-button", "memo-kind-quote", "quote-photo-button"], panel: ".hist__panel" },
  { name: "quick-entry (768)", vp: [768, 1024], url: "/books?state=reading-now", steps: ["quote-quick-entry"], panel: null, quick: true },
  { name: "mobile quote-capture screen (375)", vp: [375, 812], url: "/quote-capture?state=first-use", steps: [], panel: null, screen: true },
  { name: "mobile books flow (375)", vp: [375, 812], url: "/books?state=default", steps: ["tab-own", "book-card-memos", "memo-row", "memo-write-button", "memo-kind-quote", "quote-photo-button"], panel: null },
  { name: "mobile quick (375)", vp: [375, 812], url: "/books?state=reading-now", steps: ["quote-quick-entry"], panel: null, quick: true },
];

(async () => {
  const only = process.argv[2];
  const browser = await chromium.launch();
  const results = [];
  for (const c of CASES) {
    if (only && !c.name.includes(only)) continue;
    const ctx = await browser.newContext({ viewport: { width: c.vp[0], height: c.vp[1] }, serviceWorkers: "allow" });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const r = { name: c.name };
    try {
      await page.goto(BASE + c.url, { waitUntil: "load" });
      await page.waitForTimeout(1500);
      if (!c.screen) await page.evaluate(async () => { const m = await import("/src/mocks/data/db.ts"); m.db.quote.firstUse = true; });
      for (const s of c.steps) {
        await click(page, s);
        await page.waitForTimeout(450);
      }
      if (!c.screen) await page.locator(T("quote-capture-window")).first().waitFor({ timeout: 8000 }).catch(() => {});
      await page.locator(T("quote-privacy-link")).first().waitFor({ timeout: 8000 });
      const before = {
        path: await page.evaluate(() => location.pathname + location.search),
        len: await page.evaluate(() => history.length),
        guide: await page.locator(T("quote-privacy-note")).first().textContent().catch(() => null),
      };
      await click(page, "quote-privacy-link");
      await page.locator(T("privacy-5")).first().waitFor({ timeout: 8000 });
      r.legalPath = await page.evaluate(() => location.pathname + location.hash);
      await page.goBack();
      await page.waitForTimeout(Number(process.env.WAIT || 1200));
      const after = await page.evaluate((panel) => {
        const win = document.querySelector('[data-testid="quote-capture-window"]');
        const link = document.querySelector('[data-testid="quote-privacy-link"]');
        const qd = document.querySelector(".quick-dim");
        const mf = document.querySelector('.memo-flow[data-quick]');
        return {
          path: location.pathname + location.search,
          len: history.length,
          panelPresent: panel ? !!document.querySelector(panel) : null,
          capturePresent: !!win || (window.innerWidth < 768 && !!link),
          linkPresent: !!link,
          focusIsLink: document.activeElement === link,
          focusTag: document.activeElement?.getAttribute("data-testid") || document.activeElement?.tagName,
          note: document.querySelector('[data-testid="quote-privacy-note"]')?.textContent ?? null,
          quickDim: !!qd,
          quickFlowHidden: mf ? getComputedStyle(mf).visibility : null,
          instantLeft: "instant" in document.documentElement.dataset,
        };
      }, c.panel);
      r.before = before;
      r.after = after;
      // 되살린 뒤 닫기 — 창 닫기 → 한 단계씩 (브라우저 뒤로도 그대로인지)
      r.ok = after.capturePresent && after.focusIsLink && (c.panel ? after.panelPresent : true);
    } catch (e) {
      r.error = String(e).slice(0, 300);
      r.ok = false;
    }
    r.pageErrors = errors;
    results.push(r);
    await page.screenshot({ path: `C:/Users/user/AppData/Local/Temp/claude/s/204579498906/scratchpad/rt-${c.name.replace(/[^a-z0-9]+/gi, "_")}.png` }).catch(() => {});
    await ctx.close();
  }
  await browser.close();
  console.log(JSON.stringify(results, null, 1));
})();
