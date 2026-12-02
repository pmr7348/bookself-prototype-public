// 설정 · 로그아웃 · 탈퇴 · 의견 · 소개 · 약관 · 소개 다시 보기
const { BASE, rec, newPage, shot, wait, pathOf, vis, txt, softGo, run } = require("./lib");
const NAV = (n) => `[data-testid="app-nav"] button:nth-child(${n})`;
const seen = (page) => page.evaluate(() => localStorage.getItem("bookself.onboarding-seen")).catch(() => "ERR");
const bg = (loc) => loc.evaluate((e) => getComputedStyle(e).backgroundColor + " / " + getComputedStyle(e).color);
async function seededPage(browser, size = "mobile") {
  const r = await newPage(browser, size);
  await r.ctx.addInitScript(() => { try { localStorage.setItem("bookself.onboarding-seen", "1"); } catch {} });
  return r;
}

run("s3", async (browser) => {
  // QA-11 설정 · 연동 표시 · 로그아웃 · 뒤로
  {
    const { ctx, page } = await seededPage(browser);
    const r = {};
    await page.goto(BASE + "/books"); await wait(1000);
    await page.click(NAV(5)); await wait(900);
    await page.click('[data-testid="go-settings"]'); await wait(800);
    r.path = pathOf(page);
    r.row = await txt(page, '[data-testid="kakao-linked-row"]');
    r.tabbarVisible = await vis(page, '[data-testid="app-nav"]');
    await shot(page, "QA-11", "1-settings");
    // 뒤로 아이콘 → 마이
    await page.click('[data-testid="back"]'); await wait(800);
    r.backIcon = pathOf(page);
    await page.click('[data-testid="go-settings"]'); await wait(800);
    let dialogs = 0; page.on("dialog", (d) => { dialogs++; d.dismiss(); });
    await page.click('[data-testid="logout-button"]'); await wait(1000);
    r.confirmShown = dialogs > 0 || (await vis(page, '[role="dialog"], [role="alertdialog"]'));
    r.afterLogout = pathOf(page);
    r.loginShows = await vis(page, 'button:has-text("카카오")');
    await shot(page, "QA-11", "2-after-logout");
    await page.goBack(); await wait(1000);
    r.backAfterLogout = page.url();
    r.backAfterLogoutScreen = (await page.locator("main").innerText().catch(() => "")).slice(0, 60);
    await shot(page, "QA-11", "3-back-after-logout");
    // 로그아웃 뒤 보호 화면 주소로 앱 안 이동 → 로그인으로
    await softGo(page, "/my"); await wait(1200);
    r.protectedAfterLogout = pathOf(page);
    await softGo(page, "/history"); await wait(1200);
    r.protectedHistory = pathOf(page);
    await softGo(page, "/settings"); await wait(1200);
    r.protectedSettings = pathOf(page);
    r.settingsBody = (await page.locator("main").innerText().catch(() => "")).slice(0, 60);
    await shot(page, "QA-11", "4-settings-after-logout");
    await softGo(page, "/feedback"); await wait(1200);
    r.protectedFeedback = pathOf(page);
    rec("QA-11", r);
    await ctx.close();
  }

  // QA-12 회원탈퇴 확인 · 취소 · 뒤로로 닫기 · 확정 → 로그인 + 토스트 · 재가입 = 빈 서재
  {
    const { ctx, page } = await seededPage(browser);
    const r = {};
    await page.goto(BASE + "/my"); await wait(1000);
    await page.click('[data-testid="go-settings"]'); await wait(800);
    await page.click('[data-testid="withdraw-button"]'); await wait(700);
    r.dialog = await txt(page, '[data-testid="withdraw-dialog"]');
    const btns = page.locator('[data-testid="withdraw-dialog"] button');
    r.btnCount = await btns.count();
    r.cancelStyle = await bg(btns.nth(0));
    r.confirmStyle = await bg(page.locator('[data-testid="withdraw-confirm"]'));
    r.withdrawBtnStyle = await bg(page.locator('[data-testid="withdraw-button"]'));
    await shot(page, "QA-12", "1-dialog");
    await btns.nth(0).click(); await wait(600);
    r.afterCancel = { open: await vis(page, '[data-testid="withdraw-dialog"]'), path: pathOf(page) };
    // 브라우저 뒤로로 닫기
    await page.click('[data-testid="withdraw-button"]'); await wait(600);
    await page.goBack(); await wait(700);
    r.afterBack = { open: await vis(page, '[data-testid="withdraw-dialog"]'), path: pathOf(page) };
    // Esc
    await page.click('[data-testid="withdraw-button"]'); await wait(600);
    await page.keyboard.press("Escape"); await wait(600);
    r.afterEsc = await vis(page, '[data-testid="withdraw-dialog"]');
    // 취소 뒤 화면 뒤로 → 마이 (겹침 항목이 남지 않았는지)
    await page.click('[data-testid="back"]'); await wait(800);
    r.subBackAfterDialogs = pathOf(page);
    await page.click('[data-testid="go-settings"]'); await wait(800);
    // 확정
    await page.click('[data-testid="withdraw-button"]'); await wait(600);
    await page.click('[data-testid="withdraw-confirm"]');
    await page.waitForURL(/login/, { timeout: 5000 }).catch(() => {});
    await wait(500);
    r.afterConfirm = pathOf(page);
    r.toast = await txt(page, '[data-testid="withdrawn-toast"]');
    await shot(page, "QA-12", "2-withdrawn-toast");
    r.seen = await seen(page);
    await page.goBack(); await wait(900);
    r.backAfterWithdraw = page.url();
    r.backAfterWithdrawScreen = (await page.locator("body").innerText().catch(() => "")).slice(0, 80);
    await shot(page, "QA-12", "3-back-after-withdraw");
    await page.goBack(); await wait(1200);
    r.back2AfterWithdraw = pathOf(page);
    if (!pathOf(page).startsWith("/login")) { await softGo(page, "/login"); await wait(1200); }
    // 재가입
    await page.click('button:has-text("카카오")').catch(() => {});
    await page.waitForSelector('[data-testid="terms-all"]', { timeout: 5000 }).catch(() => {});
    r.termsUncheckedAgain = await page.locator('[data-testid="agree-and-signup"]').isDisabled().catch(() => null);
    await page.click('[data-testid="terms-all"]'); await page.click('[data-testid="agree-and-signup"]');
    await page.waitForURL(/books/).catch(() => {}); await wait(1200);
    r.rejoin = { path: pathOf(page), firstScan: await vis(page, '[data-testid="start-first-scan"]') };
    await page.goto(BASE + "/"); await wait(1500);
    r.rootAfterWithdraw = pathOf(page);
    rec("QA-12", r);
    await ctx.close();
  }

  // QA-13 탈퇴 실패 변형
  {
    const { ctx, page } = await seededPage(browser);
    const r = {};
    await page.goto(BASE + "/settings?state=default&variant=withdraw-error"); await wait(1000);
    await page.click('[data-testid="withdraw-button"]'); await wait(600);
    await page.click('[data-testid="withdraw-confirm"]'); await wait(1200);
    r.path = pathOf(page);
    r.dialogOpen = await vis(page, '[data-testid="withdraw-dialog"]');
    r.toast = await txt(page, '[data-testid="withdraw-error-toast"]');
    await shot(page, "QA-13", "1-withdraw-error");
    // 다시 시도 가능
    await page.click('[data-testid="withdraw-button"]'); await wait(600);
    r.retryDialog = await vis(page, '[data-testid="withdraw-dialog"]');
    r.confirmEnabled = !(await page.locator('[data-testid="withdraw-confirm"]').isDisabled());
    rec("QA-13", r);
    await ctx.close();
  }

  // QA-14 의견 남기기
  {
    const { ctx, page } = await seededPage(browser);
    const r = {};
    await page.goto(BASE + "/my"); await wait(1000);
    await page.click('[data-testid="go-feedback"]'); await wait(900);
    const btn = page.locator('[data-testid="submit-feedback"]');
    r.empty = { disabled: await btn.isDisabled(), label: await btn.innerText(), tabbar: await vis(page, '[data-testid="app-nav"]') };
    await shot(page, "QA-14", "1-empty");
    await page.fill('[data-testid="feedback-field"]', "    \n  ");
    r.spaces = { disabled: await btn.isDisabled(), label: await btn.innerText() };
    await page.fill('[data-testid="feedback-field"]', "  검색 기록을 지우는 기능이 있으면 좋겠어요  ");
    r.filled = { disabled: await btn.isDisabled(), label: await btn.innerText() };
    await shot(page, "QA-14", "2-filled");
    // 초안 유지: 뒤로 → 다시 열기
    await page.click('[data-testid="back"]'); await wait(800);
    await page.click('[data-testid="go-feedback"]'); await wait(900);
    r.draftAfterReturn = await page.inputValue('[data-testid="feedback-field"]');
    await shot(page, "QA-14", "3-draft-after-return");
    // 새로고침 뒤
    await page.fill('[data-testid="feedback-field"]', "초안 테스트");
    await page.reload(); await wait(1200);
    r.draftAfterReload = await page.inputValue('[data-testid="feedback-field"]').catch(() => null);
    r.lsDraft = await page.evaluate(() => localStorage.getItem("bookself.feedback-draft"));
    // 보내기
    await page.fill('[data-testid="feedback-field"]', "  앞뒤 공백 확인  ");
    let body = null; page.on("request", (q) => { if (q.url().endsWith("/api/feedback") && q.method() === "POST") body = q.postData(); });
    await btn.click(); await wait(150);
    r.sendingDisabled = await btn.isDisabled().catch(() => "gone");
    await page.waitForSelector('[data-testid="sent-state"]', { timeout: 5000 }).catch(() => {});
    r.sentBody = body;
    r.sent = await txt(page, '[data-testid="sent-state"]');
    await shot(page, "QA-14", "4-sent");
    // 브라우저 뒤로 (완료 화면에서)
    await page.goBack(); await wait(900);
    r.backFromSent = pathOf(page);
    await page.click('[data-testid="go-feedback"]'); await wait(900);
    r.reopenAfterSent = { sentState: await vis(page, '[data-testid="sent-state"]'), value: await page.inputValue('[data-testid="feedback-field"]').catch(() => null) };
    // 의견 하나 더
    await page.fill('[data-testid="feedback-field"]', "두 번째"); await btn.click();
    await page.waitForSelector('[data-testid="write-another"]', { timeout: 5000 });
    await page.click('[data-testid="write-another"]'); await wait(600);
    r.writeAnother = { path: pathOf(page), value: await page.inputValue('[data-testid="feedback-field"]').catch(() => null), disabled: await btn.isDisabled() };
    await page.fill('[data-testid="feedback-field"]', "세 번째"); await btn.click();
    await page.waitForSelector('[data-testid="back-to-my"]');
    await page.click('[data-testid="back-to-my"]'); await wait(800);
    r.backToMy = pathOf(page);
    await page.goBack(); await wait(900);
    r.browserBackAfterBackToMy = { path: pathOf(page), sent: await vis(page, '[data-testid="sent-state"]') };
    await shot(page, "QA-14", "5-back-after-back-to-my");
    rec("QA-14", r);
    await ctx.close();
  }

  // QA-15 서비스 소개 · 약관 탭 · 뒤로
  {
    const { ctx, page } = await seededPage(browser);
    const r = {};
    await page.goto(BASE + "/my"); await wait(1000);
    await page.click('[data-testid="go-about"]'); await wait(800);
    r.about = { path: pathOf(page), text: (await txt(page, '[data-testid="about-article"]'))?.slice(0, 40), replayBtn: await vis(page, '[data-testid="replay-onboarding"]') };
    await page.goBack(); await wait(700); r.aboutBrowserBack = pathOf(page);
    await page.click('[data-testid="go-terms"]'); await wait(800);
    r.terms = { path: pathOf(page), sel: await page.locator('[data-testid="legal-tab-terms"]').getAttribute("aria-selected"), first: (await txt(page, '[data-testid="legal-article"]'))?.slice(0, 30) };
    await page.click('[data-testid="legal-tab-privacy"]'); await wait(500);
    r.switched = { path: pathOf(page), sel: await page.locator('[data-testid="legal-tab-privacy"]').getAttribute("aria-selected"), first: (await txt(page, '[data-testid="legal-article"]'))?.slice(0, 30) };
    await shot(page, "QA-15", "1-legal-privacy");
    await page.click('[data-testid="back"]'); await wait(700);
    r.backFromLegal = pathOf(page);
    await page.click('[data-testid="go-privacy"]'); await wait(800);
    r.privacy = { path: pathOf(page), sel: await page.locator('[data-testid="legal-tab-privacy"]').getAttribute("aria-selected") };
    // 탭 바꾼 뒤 새로고침 — 탭 유지?
    await page.click('[data-testid="legal-tab-terms"]'); await wait(400);
    await page.reload(); await wait(1200);
    r.reloadAfterSwitch = { path: pathOf(page), terms: await page.locator('[data-testid="legal-tab-terms"]').getAttribute("aria-selected") };
    rec("QA-15", r);
    await ctx.close();
  }

  // QA-16 소개 다시 보기 (F7a)
  {
    const { ctx, page } = await seededPage(browser);
    const r = {};
    await page.goto(BASE + "/my"); await wait(1000);
    await page.click('[data-testid="go-about"]'); await wait(800);
    await page.click('[data-testid="replay-onboarding"]'); await wait(800);
    r.path = pathOf(page);
    r.skipLabel = await txt(page, '[data-testid="replay-skip-onboarding"]');
    await page.click('[data-testid="next-slide"]'); await wait(500);
    await page.click('[data-testid="next-slide"]'); await wait(500);
    r.closeLabel = await txt(page, '[data-testid="close-replay"]');
    await shot(page, "QA-16", "1-replay-slide3");
    await page.goBack(); await wait(600);
    r.back1 = { path: pathOf(page), slide: await page.evaluate(() => [...document.querySelectorAll('[data-testid^="onboarding-slide-"]')].findIndex((e) => e.hasAttribute("data-current")) + 1) };
    await page.goBack(); await wait(600);
    r.back2 = { path: pathOf(page), slide: await page.evaluate(() => [...document.querySelectorAll('[data-testid^="onboarding-slide-"]')].findIndex((e) => e.hasAttribute("data-current")) + 1) };
    await page.goBack(); await wait(800);
    r.back3 = pathOf(page);
    // 다시: 끝까지 → 다 봤어요 → about, 이후 뒤로 → my
    await page.click('[data-testid="replay-onboarding"]'); await wait(700);
    await page.click('[data-testid="next-slide"]'); await wait(400);
    await page.click('[data-testid="next-slide"]'); await wait(400);
    await page.click('[data-testid="close-replay"]'); await wait(900);
    r.afterClose = pathOf(page);
    await page.goBack(); await wait(800);
    r.backAfterClose = pathOf(page);
    // 건너뛰기(닫기)
    await page.click('[data-testid="go-about"]'); await wait(700);
    await page.click('[data-testid="replay-onboarding"]'); await wait(700);
    await page.click('[data-testid="next-slide"]'); await wait(400);
    await page.click('[data-testid="replay-skip-onboarding"]'); await wait(900);
    r.afterSkip = pathOf(page);
    await page.click('[data-testid="back"]'); await wait(800);
    r.aboutBackAfterSkip = pathOf(page);
    r.seen = await seen(page);
    rec("QA-16", r);
    await ctx.close();
  }
  // QA-16b 다시 보기 · 본 기록 없는 기기에서 (replay 가 본 기록을 바꾸지 않는지)
  {
    const { ctx, page } = await newPage(browser);
    const r = {};
    await page.goto(BASE + "/onboarding?replay=1"); await wait(700);
    await page.click('[data-testid="next-slide"]'); await wait(400);
    await page.click('[data-testid="next-slide"]'); await wait(400);
    r.seenAfterReplayEnd = await seen(page);
    await page.click('[data-testid="close-replay"]'); await wait(800);
    r.afterClose = pathOf(page);
    rec("QA-16b", r);
    await ctx.close();
  }
});
