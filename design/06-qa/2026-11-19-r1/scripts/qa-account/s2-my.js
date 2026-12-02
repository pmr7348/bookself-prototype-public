// 마이 요약 · 타일 링크 · 탭 표지 · 요약 오류 · 빈 서재
const { BASE, rec, newPage, shot, wait, pathOf, vis, txt, softGo, run } = require("./lib");
const NAV = (n) => `[data-testid="app-nav"] button:nth-child(${n})`;
const selectedTab = (page) => page.evaluate(() => [...document.querySelectorAll('[role="tab"][aria-selected="true"]')].map((e) => e.textContent.trim()).join("|"));
const nums = (page) => page.evaluate(() => [...document.querySelectorAll(".shelf-count__now")].map((e) => e.textContent));
const finals = (page) => page.evaluate(() => [...document.querySelectorAll('[data-testid="shelf-summary"] .sr-only')].map((e) => e.textContent).filter((s) => /^\d/.test(s)));

run("s2", async (browser) => {
  // QA-05 카운트업 · 최종값 = books 탭 머리 권수 · 재방문 시 즉시
  {
    const { ctx, page } = await newPage(browser, "mobile");
    const r = { frames: [] };
    await page.goto(BASE + "/my");
    await page.waitForSelector('[data-testid="shelf-summary"]');
    for (let i = 0; i < 8; i++) { r.frames.push((await nums(page)).join(",")); await wait(120); }
    await wait(1200);
    r.final = (await nums(page)).join(",");
    r.finalSr = (await finals(page)).join(",");
    r.readingLink = await txt(page, '[data-testid="reading-link"]');
    await shot(page, "QA-05", "1-my-final");
    // 각 타일 → 해당 탭, 머리 권수 비교
    r.tiles = {};
    for (const g of ["own", "borrowed", "wish", "reading"]) {
      const sel = g === "reading" ? '[data-testid="reading-link"]' : `[data-testid="shelf-${g}"]`;
      await page.click(sel);
      await page.waitForURL(/\/books/); await wait(1200);
      r.tiles[g] = { path: pathOf(page), tab: await selectedTab(page), head: await txt(page, '[data-testid="list-count"]') };
      if (g === "borrowed") await shot(page, "QA-05", "2-books-borrowed");
      await page.goBack(); await wait(1000);
      if (g === "own") { r.backPath = pathOf(page); r.secondVisitFrames = []; for (let i = 0; i < 3; i++) { r.secondVisitFrames.push((await nums(page)).join(",")); await wait(100); } }
    }
    rec("QA-05", r);

    // QA-06 저장 탭 덮어쓰지 않음: books 에서 살 책 탭 선택(저장) → 마이 → 빌린 책 타일 → 탭바로 책 → 저장된 살 책?
    const q = {};
    await page.click(NAV(1)); await page.waitForURL(/\/books$/); await wait(1000);
    q.tabViaNav0 = await selectedTab(page);
    await page.click('[role="tab"]:has-text("살 책")'); await wait(700);
    q.afterPickWish = await selectedTab(page);
    await page.click(NAV(5)); await wait(900);
    await page.click('[data-testid="shelf-borrowed"]'); await page.waitForURL(/tab=borrowed/); await wait(1000);
    q.viaTile = await selectedTab(page);
    await page.click(NAV(5)); await wait(800);
    await page.click(NAV(1)); await wait(1200);
    q.viaNavAfterTile = await selectedTab(page);
    q.navPath = pathOf(page);
    await shot(page, "QA-06", "1-books-after-tile-then-nav");
    // 표지로 들어온 뒤 탭을 직접 바꾸면 저장 · 새 탭으로
    await page.click(NAV(5)); await wait(800);
    await page.click('[data-testid="shelf-own"]'); await wait(1000);
    await page.click('[role="tab"]:has-text("빌린 책")'); await wait(600);
    await page.click(NAV(5)); await wait(800); await page.click(NAV(1)); await wait(1000);
    q.afterManualChangeFromMark = await selectedTab(page);
    rec("QA-06", q);
    await ctx.close();
  }

  // QA-07 알 수 없는 tab 값 · 대소문자 · 깊은 주소
  {
    const { ctx, page } = await newPage(browser, "mobile");
    const r = {};
    for (const v of ["foo", "BORROWED", "", "wish"]) {
      await page.goto(BASE + "/books?tab=" + v); await wait(1500);
      r[v || "(empty)"] = { tab: await selectedTab(page), path: pathOf(page) };
    }
    await shot(page, "QA-07", "1-unknown-tab");
    rec("QA-07", r);
    await ctx.close();
  }

  // QA-08 요약 오류 → 다시 시도 · 메뉴는 그대로
  {
    const { ctx, page } = await newPage(browser, "mobile");
    const r = {};
    await page.goto(BASE + "/my?state=summary-error"); await wait(1200);
    r.err = await vis(page, '[data-testid="summary-error"]');
    r.errText = await txt(page, '[data-testid="summary-error"]');
    r.profileShown = (await page.locator(".my__left").innerText()).slice(0, 80);
    await shot(page, "QA-08", "1-summary-error");
    let n = 0; page.on("request", (q) => { if (q.url().includes("/api/books/counts")) n++; });
    await page.click('[data-testid="retry-summary"]'); await wait(1000);
    r.retryRequests = n;
    r.stillErr = await vis(page, '[data-testid="summary-error"]');
    await page.click('[data-testid="go-settings"]'); await wait(800);
    r.menuWorks = pathOf(page);
    // 전체 마이 오류
    await page.goto(BASE + "/my?state=error"); await wait(1200);
    r.fullErr = await txt(page, '[data-testid="error-state"]');
    await shot(page, "QA-08", "2-my-error");
    // 로딩
    await page.goto(BASE + "/my?state=loading"); await wait(1000);
    r.loadingSkeleton = await page.locator('[aria-busy="true"]').count();
    rec("QA-08", r);
    await ctx.close();
  }

  // QA-09 빈 서재 마이 · 책 등록하기 · 0권 칸 → books 전체 빈 상태
  {
    const { ctx, page } = await newPage(browser, "mobile");
    const r = {};
    await page.goto(BASE + "/my?state=shelf-empty"); await wait(1200);
    r.summary = await txt(page, '[data-testid="shelf-summary"]');
    await shot(page, "QA-09", "1-shelf-empty");
    await page.click('[data-testid="shelf-wish"]'); await wait(1300);
    r.tilePath = pathOf(page);
    r.firstScan = await vis(page, '[data-testid="start-first-scan"]');
    await shot(page, "QA-09", "2-tile-to-first-scan");
    await page.goBack(); await wait(1000);
    await page.click('[data-testid="go-register"]'); await wait(1200);
    r.registerPath = pathOf(page);
    rec("QA-09", r);
    await ctx.close();
  }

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
