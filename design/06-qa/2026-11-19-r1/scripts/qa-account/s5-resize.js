// 히스토리 크기 전환 · 1024 첫 모습 확인
const { BASE, SIZES, rec, newPage, shot, wait, vis, run } = require("./lib");
const sel = (page) => page.locator('[data-testid="date-row"][aria-expanded="true"]').allInnerTexts().then((a) => a.map((s) => s.replace(/\n+/g, " ").slice(0, 30)));
run("s5", async (browser) => {
  const { ctx, page } = await newPage(browser, "tl");
  await ctx.addInitScript(() => localStorage.setItem("bookself.onboarding-seen", "1"));
  const r = {};
  await page.goto(BASE + "/history"); await wait(1800);
  r.initial1024 = { expanded: await sel(page), panelIdle: await vis(page, '[data-testid="panel-idle"]'), panel: (await page.locator(".hist__panel").innerText().catch(() => "")).replace(/\n+/g, " ").slice(0, 80) };
  await shot(page, "QA-24", "1-history-1024-initial");
  await page.setViewportSize(SIZES.mobile); await wait(1200);
  r.mobileAfterResize = await sel(page);
  r.rows = await page.locator('[data-testid="date-row"]').evaluateAll((els) => els.map((e) => { const b = e.getBoundingClientRect(); return Math.round(b.y) + ":" + Math.round(b.height); }));
  await shot(page, "QA-24", "2-375-after-resize");
  await page.locator('[data-testid="date-row"]').nth(1).click({ timeout: 4000 }).catch((e) => (r.clickErr = e.message.split("\n").slice(0, 8).join(" | ")));
  await wait(700);
  r.mobileSelected = await sel(page);
  await page.setViewportSize(SIZES.tl); await wait(1000);
  r.to1024 = await sel(page);
  await page.setViewportSize(SIZES.mobile); await wait(1000);
  r.back375 = await sel(page);
  // 새로 375 에서 시작해 날짜 선택 → 1024
  await page.goto(BASE + "/history"); await wait(1800);
  await page.locator('[data-testid="date-row"]').nth(1).click({ timeout: 4000 }).catch((e) => (r.clickErr2 = e.message.split("\n").slice(0, 8).join(" | ")));
  await wait(700);
  r.fresh375Selected = await sel(page);
  await page.setViewportSize(SIZES.tl); await wait(1000);
  r.fresh1024 = await sel(page);
  rec("QA-24", r);
  await ctx.close();
});
