// 첫 방문 · 온보딩 · 로그인 · 약관 · 첫 스캔 안내 · 재방문
const { BASE, rec, newPage, shot, wait, pathOf, vis, txt, softGo, run } = require("./lib");
const seen = (page) => page.evaluate(() => localStorage.getItem("bookself.onboarding-seen")).catch((e) => "ERR:" + String(e).slice(0, 40));

run("s1", async (browser) => {
  // QA-01 첫 방문 → 3장 넘기기 → 시작하기 → 로그인 → 약관 → 가입 → first-scan
  {
    const { ctx, page } = await newPage(browser, "mobile");
    await page.goto(BASE + "/");
    await page.waitForURL(/onboarding/, { timeout: 5000 }).catch(() => {});
    await wait(600);
    const r = { start: pathOf(page), seenBefore: await seen(page) };
    r.skip1 = await vis(page, '[data-testid="skip-onboarding"]');
    r.slide1 = await txt(page, '[data-testid="onboarding-slide-1"]');
    await shot(page, "QA-01", "1-slide1");
    await page.click('[data-testid="next-slide"]'); await wait(600);
    r.slide2cur = await page.locator('[data-testid="onboarding-slide-2"]').getAttribute("data-current");
    r.skip2 = await vis(page, '[data-testid="skip-onboarding"]');
    await page.click('[data-testid="next-slide"]'); await wait(600);
    r.skip3 = await vis(page, '[data-testid="skip-onboarding"]');
    r.start3 = await vis(page, '[data-testid="start-onboarding"]');
    r.startLabel = await txt(page, '[data-testid="start-onboarding"]');
    r.seenAtSlide3 = await seen(page);
    await shot(page, "QA-01", "2-slide3");
    await page.click('[data-testid="start-onboarding"]'); await wait(800);
    r.afterStart = pathOf(page);
    await shot(page, "QA-01", "3-login");
    // 로그인 화면에서 뒤로 → 온보딩으로 돌아오면 안 됨
    r.kakaoVisible = await vis(page, 'button:has-text("카카오")');
    r.googleDisabled = await page.locator('[data-testid="google-login-button"]').isDisabled().catch(() => null);
    await page.click('button:has-text("카카오")');
    await wait(100);
    r.loadingShown = await vis(page, 'text=계정을 확인하고 있어요') || (await page.locator('[role="status"]').count()) > 0;
    await page.waitForSelector('[data-testid="agree-and-signup"]', { timeout: 5000 });
    r.termsPath = pathOf(page);
    r.signupDisabled0 = await page.locator('[data-testid="agree-and-signup"]').isDisabled();
    await shot(page, "QA-01", "4-terms-none");
    await page.click('[data-testid="terms-service"]'); await wait(150);
    r.signupDisabled1 = await page.locator('[data-testid="agree-and-signup"]').isDisabled();
    await page.click('[data-testid="terms-privacy"]'); await wait(150);
    r.allChecked = await page.locator('[data-testid="terms-all"] input').isChecked().catch(() => null);
    r.signupDisabled2 = await page.locator('[data-testid="agree-and-signup"]').isDisabled();
    // 전체 해제 → 다시 전체
    await page.click('[data-testid="terms-all"]'); await wait(150);
    r.afterAllOff = await page.locator('[data-testid="agree-and-signup"]').isDisabled();
    await page.click('[data-testid="terms-all"]'); await wait(150);
    r.afterAllOn = await page.locator('[data-testid="agree-and-signup"]').isDisabled();
    // 보기 → 약관 → 뒤로 → 체크 유지
    await page.click('[data-testid="terms-view-privacy"]'); await wait(600);
    r.legalPath = pathOf(page);
    r.legalTabPrivacySelected = await page.locator('[data-testid="legal-tab-privacy"]').getAttribute("aria-selected");
    r.tabbarOnLegal = await vis(page, '[data-testid="app-nav"]');
    await shot(page, "QA-01", "5-legal-from-terms");
    await page.click('[data-testid="back"]'); await wait(900);
    r.backFromLegal = pathOf(page);
    r.termsAgain = await vis(page, '[data-testid="agree-and-signup"]');
    r.checksKept = r.termsAgain ? !(await page.locator('[data-testid="agree-and-signup"]').isDisabled()) : null;
    await shot(page, "QA-01", "6-terms-after-back");
    if (r.termsAgain) {
      await page.click('[data-testid="agree-and-signup"]');
      await page.waitForURL(/\/books/, { timeout: 5000 }).catch(() => {});
      await wait(1200);
      r.afterSignup = pathOf(page);
      r.firstScanCta = await vis(page, '[data-testid="start-first-scan"]');
      r.firstScanText = (await page.locator("main").innerText()).slice(0, 200);
      await shot(page, "QA-01", "7-first-scan");
      await page.goBack(); await wait(800);
      r.backAfterSignup = page.url(); if (!page.url().startsWith("http")) { await page.goForward(); await wait(800); }
      r.backShowsTerms = await vis(page, '[data-testid="agree-and-signup"]');
      await shot(page, "QA-01", "8-back-after-signup");
    }
    r.seenFinal = await seen(page);
    rec("QA-01", r);
    await ctx.close();
  }

  // QA-02 건너뛰기 1장 / 2장 · 뒤로가기 · 재방문
  {
    const { ctx, page } = await newPage(browser, "mobile");
    await page.goto(BASE + "/"); await page.waitForURL(/onboarding/).catch(() => {}); await wait(500);
    const r = {};
    await page.click('[data-testid="skip-onboarding"]'); await wait(700);
    r.afterSkip1 = pathOf(page); r.seen = await seen(page);
    await page.goBack(); await wait(700);
    r.backAfterSkip = page.url();
    // 재방문 (새 탭에서 / 열기 — 같은 컨텍스트 = 같은 localStorage)
    const p2 = await ctx.newPage(); await p2.goto(BASE + "/"); await wait(1500);
    r.revisitRoot = pathOf(p2);
    await p2.goto(BASE + "/login"); await wait(1200); r.revisitLogin = pathOf(p2);
    await shot(p2, "QA-02", "1-revisit");
    // 2장에서 건너뛰기 (새 컨텍스트)
    const c3 = await browser.newContext({ viewport: { width: 375, height: 812 } }); const p3 = await c3.newPage();
    await p3.goto(BASE + "/onboarding"); await wait(500);
    await p3.click('[data-testid="next-slide"]'); await wait(500);
    // 뒤로가기(첫 방문 모드)에서 앞 장으로? 기록 확인
    await p3.click('[data-testid="skip-onboarding"]'); await wait(700);
    r.afterSkip2 = pathOf(p3); r.seen2 = await seen(p3);
    // 스와이프(드래그)
    const c4 = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true }); const p4 = await c4.newPage();
    await p4.goto(BASE + "/onboarding"); await wait(600);
    const box = await p4.locator('[data-testid="onboarding-slide-1"]').boundingBox();
    await p4.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2);
    await p4.mouse.down();
    for (let i = 1; i <= 10; i++) await p4.mouse.move(box.x + box.width * (0.8 - 0.06 * i), box.y + box.height / 2);
    await p4.mouse.up(); await wait(700);
    r.dragToSlide2 = (await p4.locator('[data-testid="onboarding-slide-2"]').getAttribute("data-current")) !== null;
    // 키보드 →
    await p4.keyboard.press("ArrowRight").catch(() => {}); await wait(600);
    r.keyRightSlide = await p4.evaluate(() => [...document.querySelectorAll('[data-testid^="onboarding-slide-"]')].findIndex((e) => e.hasAttribute("data-current")) + 1);
    // 첫 방문 모드에서 브라우저 뒤로
    await p4.goBack(); await wait(600);
    r.browserBackInFirstVisit = p4.url();
    rec("QA-02", r);
    await c3.close(); await c4.close(); await ctx.close();
  }

  // QA-03 로그인 오류 · 로딩 상태
  {
    const { ctx, page } = await newPage(browser, "mobile");
    const r = {};
    await page.goto(BASE + "/login?state=loading"); await wait(1200);
    r.loadingText = await txt(page, "main");
    await shot(page, "QA-03", "1-loading");
    await page.goto(BASE + "/login?state=error"); await wait(1200);
    r.errorBanner = await vis(page, '[data-testid="login-error-banner"]');
    r.errorText = await txt(page, "main");
    await shot(page, "QA-03", "2-error");
    // 다시 시도 → 여전히 오류(시나리오 고정)인지, 요청이 다시 나가는지
    let reqs = 0; page.on("request", (q) => { if (q.url().includes("/api/auth/session")) reqs++; });
    await page.click('[data-testid="retry-login"]'); await wait(1200);
    r.retryRequests = reqs;
    r.afterRetry = await vis(page, '[data-testid="login-error-banner"]');
    rec("QA-03", r);
    await ctx.close();
  }

  // QA-04 로그아웃 · 탈퇴 뒤에도 온보딩 기억 유지 (+ 소개 다시 보기는 s3)
  {
    const { ctx, page } = await newPage(browser, "mobile");
    await page.goto(BASE + "/"); await page.waitForURL(/onboarding/).catch(() => {}); await wait(400);
    await page.click('[data-testid="skip-onboarding"]'); await wait(600);
    await page.click('button:has-text("카카오")');
    await page.waitForSelector('[data-testid="terms-all"]');
    await page.click('[data-testid="terms-all"]'); await page.click('[data-testid="agree-and-signup"]');
    await page.waitForURL(/books/); await wait(800);
    const r = {};
    await page.click('[data-testid="app-nav"] button:nth-child(5)'); await wait(900); await page.click('[data-testid="go-settings"]'); await wait(800);
    await page.click('[data-testid="logout-button"]'); await wait(1000);
    r.afterLogout = pathOf(page); r.seenAfterLogout = await seen(page);
    // 새로고침/재방문 첫 화면
    await page.goto(BASE + "/"); await wait(1500); r.rootAfterLogout = pathOf(page);
    rec("QA-04", r);
    await ctx.close();
  }
});
