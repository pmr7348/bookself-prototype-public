// 히스토리 · 내비게이션 · 깊은 주소 · 화면 크기 전환
const { BASE, SIZES, rec, newPage, shot, wait, pathOf, vis, txt, softGo, run } = require("./lib");
const NAV = (n) => `[data-testid="app-nav"] button:nth-child(${n})`;
const selectedTab = (page) => page.evaluate(() => [...document.querySelectorAll('[role="tab"][aria-selected="true"]')].map((e) => e.textContent.trim()).join("|"));
async function seededPage(browser, size = "mobile") {
  const r = await newPage(browser, size);
  await r.ctx.addInitScript(() => { try { localStorage.setItem("bookself.onboarding-seen", "1"); } catch {} });
  return r;
}

run("s4", async (browser) => {
  // QA-17 히스토리 기본 · 연도 펼침 · 날짜 선택 · 책 열기 (mobile)
  {
    const { ctx, page } = await seededPage(browser);
    const r = {};
    await page.goto(BASE + "/history"); await wait(1800);
    r.summary = (await txt(page, '[data-testid="history-summary"]'))?.replace(/\n+/g, " ").slice(0, 120);
    r.years = await page.locator('[data-testid="year-row"]').allInnerTexts().then((a) => a.map((s) => s.replace(/\n+/g, " ")));
    r.expanded = await page.locator('[data-testid="year-shelf-toggle"]').evaluateAll((els) => els.map((e) => e.getAttribute("aria-expanded")));
    await shot(page, "QA-17", "1-history");
    const dates = page.locator('[data-testid="date-row"]');
    r.dateCount = await dates.count();
    if (r.dateCount) {
      await dates.first().click(); await wait(700);
      r.dateExpanded = await dates.first().getAttribute("aria-expanded");
      r.firstDayText = (await page.locator(".day-group").first().innerText()).replace(/\n+/g, " ").slice(0, 160);
      await page.locator('[data-testid="history-book-first"]').first().click(); await wait(900);
      r.manageOpen = await vis(page, '[role="dialog"]');
      await shot(page, "QA-17", "2-book-manage");
      await page.goBack(); await wait(700);
      r.afterBack = { path: pathOf(page), dialog: await vis(page, '[role="dialog"]') };
    }
    // 접힌 해 펼치기
    const toggles = page.locator('[data-testid="year-shelf-toggle"]');
    const n = await toggles.count();
    if (n > 1) { await toggles.nth(1).click(); await wait(800); r.secondYearExpanded = await toggles.nth(1).getAttribute("aria-expanded"); }
    rec("QA-17", r);
    await ctx.close();
  }

  // QA-18 히스토리 빈 · 오류 · 로딩 · 날짜 선택 상태
  {
    const { ctx, page } = await seededPage(browser);
    const r = {};
    await page.goto(BASE + "/history?state=empty"); await wait(1200);
    r.empty = (await txt(page, '[data-testid="empty-state"]'))?.replace(/\n+/g, " ");
    await shot(page, "QA-18", "1-empty");
    await page.click('[data-testid="go-register"]'); await wait(1000); r.emptyCta = pathOf(page);
    await page.goto(BASE + "/history?state=error"); await wait(1200);
    r.error = (await txt(page, '[data-testid="error-state"]'))?.replace(/\n+/g, " ");
    let k = 0; page.on("request", (q) => { if (q.url().includes("/api/history")) k++; });
    await page.click('[data-testid="retry"]'); await wait(1000); r.retryReq = k;
    await page.goto(BASE + "/history?state=loading"); await wait(900);
    r.loadingBusy = await page.locator('[aria-busy="true"]').count();
    await page.goto(BASE + "/history?state=date-selected"); await wait(1500);
    r.dateSel = await page.locator('[data-testid="date-row"][aria-expanded="true"]').allInnerTexts().then((a) => a.map((s) => s.replace(/\n+/g, " ").slice(0, 60)));
    await shot(page, "QA-18", "2-date-selected");
    rec("QA-18", r);
    await ctx.close();
  }

  // QA-19 히스토리 1024 가로 — 패널 · 날짜 선택
  {
    const { ctx, page } = await seededPage(browser, "tl");
    const r = {};
    await page.goto(BASE + "/history"); await wait(1800);
    r.panelIdle = await vis(page, '[data-testid="panel-idle"]');
    await page.click('[data-testid="panel-idle-cta"]').catch(() => {}); await wait(900);
    r.afterCta = { expandedDate: await page.locator('[data-testid="date-row"][aria-expanded="true"]').count() };
    await page.locator('[data-testid="history-book-first"]').first().click().catch(() => {}); await wait(900);
    r.panelText = (await page.locator(".hist__panel").innerText().catch(() => "")).replace(/\n+/g, " ").slice(0, 120);
    await shot(page, "QA-19", "1-history-1024-panel");
    rec("QA-19", r);
    await ctx.close();
  }

  // QA-20 하단 탭바 이동 · 뒤로/앞으로 (mobile)
  {
    const { ctx, page } = await seededPage(browser);
    const r = { seq: [] };
    await page.goto(BASE + "/books"); await wait(1200);
    for (const n of [2, 4, 5, 3, 1]) {
      await page.click(NAV(n)); await wait(1000);
      r.seq.push({ n, path: pathOf(page), cur: await page.locator('[data-testid="app-nav"] [aria-current="page"]').innerText().catch(() => null) });
    }
    r.back = [];
    for (let i = 0; i < 4; i++) { await page.goBack(); await wait(900); r.back.push({ path: pathOf(page), cur: await page.locator('[data-testid="app-nav"] [aria-current="page"]').innerText().catch(() => null) }); }
    await page.goForward(); await wait(900); r.forward = pathOf(page);
    // 같은 탭 다시 누르기
    const before = pathOf(page);
    await page.click(NAV(4)); await wait(800); const p1 = pathOf(page); const len1 = await page.evaluate(() => history.length);
    await page.click(NAV(4)); await wait(800); const len2 = await page.evaluate(() => history.length);
    r.sameTabTwice = { before, p1, historyGrew: len2 > len1 };
    // 탭바 위치 · 하위 화면에서 숨김
    r.navBox = await page.locator('[data-testid="app-nav"]').boundingBox();
    await shot(page, "QA-20", "1-mobile-tabbar");
    rec("QA-20", r);
    await ctx.close();
  }

  // QA-21 사이드바(1024) 이동 · 하위 화면에서도 유지 · 현재 항목
  {
    const { ctx, page } = await seededPage(browser, "tl");
    const r = { seq: [] };
    await page.goto(BASE + "/books"); await wait(1200);
    r.navBox = await page.locator('[data-testid="app-nav"]').boundingBox();
    for (const n of [2, 4, 5, 1]) {
      await page.click(NAV(n)); await wait(1000);
      r.seq.push({ path: pathOf(page), cur: await page.locator('[data-testid="app-nav"] [aria-current="page"]').innerText().catch(() => null) });
    }
    await page.click(NAV(5)); await wait(900);
    await shot(page, "QA-21", "1-my-1024");
    for (const id of ["go-settings", "go-feedback", "go-about", "go-terms"]) {
      await page.click(`[data-testid="${id}"]`); await wait(900);
      r[id] = { path: pathOf(page), nav: await vis(page, '[data-testid="app-nav"]'), cur: await page.locator('[data-testid="app-nav"] [aria-current="page"]').innerText().catch(() => null) };
      if (id === "go-settings") await shot(page, "QA-21", "2-settings-1024");
      await page.click('[data-testid="back"]'); await wait(800);
    }
    // 하위 화면에서 사이드바로 다른 화면
    await page.click('[data-testid="go-settings"]'); await wait(800);
    await page.click(NAV(4)); await wait(1000);
    r.subToSidebar = pathOf(page);
    await page.goBack(); await wait(900); r.subToSidebarBack = pathOf(page);
    // 탈퇴 다이얼로그 1024
    await page.click('[data-testid="withdraw-button"]'); await wait(700);
    await shot(page, "QA-21", "3-withdraw-dialog-1024");
    await page.keyboard.press("Escape"); await wait(400);
    rec("QA-21", r);
    await ctx.close();
  }

  // QA-22 깊은 주소 직접 열기 · 하위 화면 뒤로 아이콘
  {
    const r = {};
    for (const to of ["/settings", "/feedback", "/about", "/legal?tab=privacy", "/my", "/history", "/books?tab=wish", "/nope", "/onboarding?replay=1"]) {
      const { ctx, page } = await seededPage(browser);
      await page.goto(BASE + to); await wait(1500);
      const o = { landed: pathOf(page), title: (await page.locator("h1").first().innerText().catch(() => null)) };
      if (await vis(page, '[data-testid="back"]')) {
        await page.click('[data-testid="back"]'); await wait(1000);
        o.afterBackIcon = page.url();
        if (to === "/settings") await shot(page, "QA-22", "1-settings-deeplink-back").catch(() => {});
      }
      if (to === "/onboarding?replay=1") {
        await page.click('[data-testid="close-replay"], [data-testid="replay-skip-onboarding"]').catch(() => {});
        await wait(800); o.replayClose = pathOf(page);
        await page.click('[data-testid="back"]').catch(() => {}); await wait(800); o.thenBack = page.url();
      }
      r[to] = o;
      await ctx.close();
    }
    rec("QA-22", r);
  }

  // QA-23 화면 크기 바꿀 때 상태 유지 (375 → 1024 → 768 → 375)
  {
    const { ctx, page } = await seededPage(browser);
    const r = {};
    await page.goto(BASE + "/my"); await wait(1200);
    await page.click('[data-testid="go-feedback"]'); await wait(800);
    await page.fill('[data-testid="feedback-field"]', "크기 바꿔도 남아야 하는 의견");
    await page.setViewportSize(SIZES.tl); await wait(800);
    r.feedback1024 = { value: await page.inputValue('[data-testid="feedback-field"]'), nav: await vis(page, '[data-testid="app-nav"]') };
    await shot(page, "QA-23", "1-feedback-1024");
    await page.setViewportSize(SIZES.mobile); await wait(800);
    r.feedback375 = { value: await page.inputValue('[data-testid="feedback-field"]'), nav: await vis(page, '[data-testid="app-nav"]') };
    // 설정 · 탈퇴 다이얼로그 열린 채 크기 변경
    await page.click('[data-testid="back"]'); await wait(700);
    await page.click('[data-testid="go-settings"]'); await wait(700);
    await page.click('[data-testid="withdraw-button"]'); await wait(600);
    await page.setViewportSize(SIZES.tl); await wait(800);
    r.dialogAfterResize = await vis(page, '[data-testid="withdraw-dialog"]');
    await page.keyboard.press("Escape"); await wait(400);
    await page.setViewportSize(SIZES.mobile); await wait(600);
    // 책 화면 탭 상태 + 크기
    await page.click('[data-testid="back"]'); await wait(700);
    await page.click('[data-testid="shelf-borrowed"]'); await wait(1200);
    r.tab375 = await selectedTab(page);
    await page.setViewportSize(SIZES.tl); await wait(1000);
    r.tab1024 = await selectedTab(page);
    await page.setViewportSize(SIZES.tablet); await wait(1000);
    r.tab768 = await selectedTab(page);
    await shot(page, "QA-23", "2-books-768-after-resize");
    // 히스토리 날짜 선택 후 크기 변경
    await page.click(NAV(4)); await wait(1500);
    await page.locator('[data-testid="date-row"]').first().click(); await wait(700);
    await page.setViewportSize(SIZES.mobile); await wait(900);
    r.histDateAfterResize = await page.locator('[data-testid="date-row"][aria-expanded="true"]').count();
    rec("QA-23", r);
    await ctx.close();
  }
});
