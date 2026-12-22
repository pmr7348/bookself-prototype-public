// 「자세히」 왕복 — 복원하지 않는 입구 두 곳 + 보관 토스트 시험 (design-rules 0-15a · rv-261)
// 개발 서버(모의 모드)를 띄운 뒤: node design/04-build/unit/privacy-norestore.cjs
// 두 입구 각각 ① 되돌아오면 출발 화면만(패널 · 찍기 창 없음 · 복원 정보 없음) ② 쓰던 글이 있을 때만 「쓰던 글 보관」 토스트 한 번(처리방침 위에는 없음) · 글이 없으면 토스트 없음
const { createRequire } = require("module");
const req = createRequire("c:/Users/user/Downloads/book/package.json");
const { chromium } = req("playwright");
const BASE = "http://localhost:5853";
const T = (id) => `[data-testid="${id}"]`;

async function toPhoto(page, entrance, withText) {
  if (entrance === "history-records") {
    for (const s of [["date-row", 1], ["memo-row-empty", 0], ["memo-kind-quote", 0]]) {
      await page.locator(T(s[0])).nth(s[1]).click({ timeout: 8000 });
      await page.waitForTimeout(500);
    }
  } else {
    // 빠른 담기에서 문장을 저장 → 「보기」 → 목록 위 입력
    await page.locator(T("quote-quick-entry")).click();
    await page.waitForTimeout(900);
    await page.locator(T("quote-manual")).first().click();
    await page.waitForTimeout(900);
    await page.locator(T("quote-book-row")).click();
    await page.waitForTimeout(700);
    await page.locator(T("quote-book-option-first")).click();
    await page.waitForTimeout(700);
    await page.locator("textarea").first().fill("보관 시험 문장입니다");
    await page.waitForTimeout(400);
    await page.locator(T("memo-save")).click();
    await page.waitForTimeout(900);
    await page.locator(T("quote-quick-saved-view")).click();
    await page.waitForTimeout(900);
    for (const id of ["memo-write-button", "memo-kind-quote"]) {
      await page.locator(T(id)).first().click();
      await page.waitForTimeout(600);
    }
  }
  if (withText) {
    await page.locator("textarea").first().fill("복원 시험 문장");
    await page.waitForTimeout(500);
  }
  await page.locator(T("quote-photo-button")).first().click();
}

(async () => {
  const browser = await chromium.launch();
  const rows = [];
  for (const [entrance, url] of [["history-records", "/history?state=default"], ["quick-saved-list", "/books?state=reading-now"]]) {
    for (const vp of [[1024, 768], [768, 1024]]) {
      for (const withText of [true, false]) {
        const page = await (await browser.newContext({ viewport: { width: vp[0], height: vp[1] } })).newPage();
        const errors = [];
        page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
        const r = { entrance, vp: vp[0], withText };
        try {
          await page.goto(BASE + url, { waitUntil: "load" });
          await page.waitForTimeout(1500);
          await page.evaluate(async () => { const m = await import("/src/mocks/data/db.ts"); m.db.quote.firstUse = true; });
          await toPhoto(page, entrance, withText);
          await page.locator(T("quote-privacy-link")).first().waitFor({ timeout: 8000 });
          await page.locator(T("quote-privacy-link")).first().click();
          await page.locator(T("privacy-5")).first().waitFor({ timeout: 8000 });
          await page.waitForTimeout(400);
          const want = "memo-draft-kept-toast";
          const other = "quote-quick-draft-kept-toast";
          r.toastOnLegal = await page.locator(T(want)).count();
          await page.goBack();
          await page.waitForTimeout(1200);
          Object.assign(r, await page.evaluate(([want, other]) => {
            const pr = history.state?.photoReturn;
            return {
              path: location.pathname + location.search,
              captureWindow: !!document.querySelector('[data-testid="quote-capture-window"]'),
              memoFlow: !!document.querySelector(".memo-flow"),
              toast: document.querySelectorAll(`[data-testid="${want}"]`).length,
              otherToast: document.querySelectorAll(`[data-testid="${other}"]`).length + document.querySelectorAll('[data-testid="quote-draft-kept-toast"]').length,
              restoreInfo: !!(pr && (pr.flow || pr.books || pr.history || pr.quick)),
            };
          }, [want, other]));
          r.ok = !r.captureWindow && !r.memoFlow && !r.restoreInfo && r.toastOnLegal === 0 && r.toast === (withText ? 1 : 0) && r.otherToast === 0;
        } catch (e) {
          r.ok = false;
          r.error = String(e).slice(0, 160);
        }
        r.pageErrors = errors;
        rows.push(r);
        await page.close();
      }
    }
  }
  await browser.close();
  console.log(JSON.stringify(rows, null, 1));
  console.log(rows.every((r) => r.ok && !r.pageErrors.length) ? `통과 ${rows.length}/${rows.length}` : "실패 있음");
  process.exitCode = rows.every((r) => r.ok && !r.pageErrors.length) ? 0 : 1;
})();
