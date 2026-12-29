// record-names-r2 수정 2 — 펼침 유지(0-19e 2) · 처리방침 1 · 4항 줄 머리 · 줄 끝 「·」 · 시행일 · 검색 결과에서 ‹ 뒤 포커스. 서버 5853.
// node design/04-build/unit/record-names-r2-fix2-misc.cjs  → design/04-build/evidence/record-names-r2-fix2--misc.json · png
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "../../..");
const { chromium } = require("module").createRequire(path.join(root, "package.json"))("playwright");
const BASE = "http://localhost:5853";
const OUT = path.join(root, "design/04-build/evidence");
const VPS = { "mobile-min": [360, 800], mobile: [375, 812], tablet: [768, 1024], "tablet-landscape": [1024, 768] };
const out = { at: new Date().toISOString(), viewports: {} };
const tid = (p, id) => p.locator(`[data-testid="${id}"]:visible`).first();

(async () => {
  const browser = await chromium.launch();
  await Promise.all(
    Object.entries(VPS).map(async ([vp, [width, height]]) => {
      const r = (out.viewports[vp] = {});
      const context = await browser.newContext({ viewport: { width, height } });
      const page = await context.newPage();
      // 처리방침
      await page.goto(BASE + "/legal?state=default");
      await tid(page, "legal-tab-privacy").click();
      await tid(page, "privacy-addendum").waitFor();
      await page.waitForTimeout(800);
      r.legal = await page.evaluate(() => {
        const rowsOf = (el) => {
          const rows = [];
          const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          for (let n = w.nextNode(); n; n = w.nextNode())
            for (let i = 0; i < n.textContent.length; i++) {
              const g = document.createRange();
              g.setStart(n, i);
              g.setEnd(n, i + 1);
              const q = g.getClientRects()[0];
              if (!q || q.width <= 0) continue;
              const mid = q.top + q.height / 2;
              let row = rows.find((x) => Math.abs(x.mid - mid) < q.height / 2);
              if (!row) rows.push((row = { mid, text: "" }));
              row.text += n.textContent[i];
            }
          return rows.map((x) => x.text.trim());
        };
        const res = {};
        for (const id of ["privacy-1", "privacy-4"]) {
          const blocks = [...document.getElementById(id).querySelectorAll("h2, p, li")];
          const rows = blocks.flatMap(rowsOf);
          res[id] = { blocks: blocks.length, lines: rows.length, dots: rows.filter((t) => t.includes("·")).length, bad: rows.filter((t) => t.startsWith("·") || t.endsWith("·")) };
        }
        res.addendum = document.querySelector('[data-testid="privacy-addendum"]').innerText;
        res.has1228 = res.addendum.includes("2026.12.28.");
        return res;
      });
      for (const id of ["privacy-4", "privacy-7"]) {
        await page.locator(`[id="${id}"]`).evaluate((e) => e.scrollIntoView({ block: "start" }));
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(OUT, `record-names-r2-fix2--legal-${id}@${vp}.png`) });
      }
      // 펼침 유지 — memos-long 의 긴 메모를 펼친 상태로 책 관리를 열고 닫는다
      if (width < 768) {
        await page.goto(BASE + "/history?state=memos-long");
        await tid(page, "memo-feed-card-first").click();
        await tid(page, "memo-list-title-row").waitFor();
        await page.waitForTimeout(900);
        const read = () => page.evaluate(() => [...document.querySelectorAll('[data-testid="memo-flow"] [data-testid="memo-expand"]')].map((e) => e.getAttribute("aria-expanded")));
        if ((await read())[0] === "false") await tid(page, "memo-expand").click();
        await page.waitForTimeout(500);
        r.expandBefore = await read();
        await tid(page, "memo-list-title-row").click();
        await page.waitForTimeout(1100);
        await tid(page, "sheet-x").click();
        await page.waitForTimeout(1100);
        r.expandAfter = await read();
      }
      // 검색 결과에서 연 목록 → ‹ 뒤의 포커스 (참고)
      await page.goto(BASE + "/history?state=memo-search-results");
      await page.waitForTimeout(1500);
      await tid(page, "memo-search-card-first").click();
      await page.waitForTimeout(1200);
      r.searchCard = await page.evaluate(() => {
        const c = document.querySelector('[data-testid="memo-search-card-first"]');
        const id = c?.getAttribute("data-memo-id");
        return { id, matches: id ? [...document.querySelectorAll(`[data-memo-id="${id}"]`)].map((e) => ({ testid: e.getAttribute("data-testid"), visible: e.getClientRects().length > 0 })) : [] };
      });
      await context.close();
    }),
  );
  await browser.close();
  fs.writeFileSync(path.join(OUT, "record-names-r2-fix2--misc.json"), JSON.stringify(out, null, 1) + "\n");
  console.log(JSON.stringify(out.viewports));
})();
