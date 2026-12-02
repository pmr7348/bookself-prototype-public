// 마이 요약 · 타일 링크 · 탭 표지 · 요약 오류 · 빈 서재
const { BASE, rec, newPage, shot, wait, pathOf, vis, txt, softGo, run } = require("./lib");
const NAV = (n) => `[data-testid="app-nav"] button:nth-child(${n})`;
const selectedTab = (page) => page.evaluate(() => [...document.querySelectorAll('[role="tab"][aria-selected="true"]')].map((e) => e.textContent.trim()).join("|"));
const nums = (page) => page.evaluate(() => [...document.querySelectorAll(".shelf-count__now")].map((e) => e.textContent));
const finals = (page) => page.evaluate(() => [...document.querySelectorAll('[data-testid="shelf-summary"] .sr-only')].map((e) => e.textContent).filter((s) => /^\d/.test(s)));

run("s2", async (browser) => {
  // QA-10 가입 직후(0권) 마이 — 실제 흐름으로 만든 빈 서재
  {
    const { ctx, page } = await newPage(browser, "mobile");
    const r = {};
    await page.goto(BASE + "/"); await page.waitForURL(/onboarding/); await wait(400); await page.click('[data-testid="skip-onboarding"]'); await wait(800);
    await page.click('button:has-text("카카오")'); await page.waitForSelector('[data-testid="terms-all"]');
    await page.click('[data-testid="terms-all"]'); await page.click('[data-testid="agree-and-signup"]'); await page.waitForURL(/books/); await wait(800);
    await page.click(NAV(5)); await wait(1200);
    r.summary = await txt(page, '[data-testid="shelf-summary"]');
    r.goRegister = await vis(page, '[data-testid="go-register"]');
    await page.click('[data-testid="reading-link"]'); await wait(1200);
    r.readingPath = pathOf(page); r.firstScan = await vis(page, '[data-testid="start-first-scan"]');
    rec("QA-10", r);
    await ctx.close();
  }
});
