// 겹친 목록에서 지우고 돌아온 뒤 앞 목록이 따라오는가 · 하단 바가 숨은 채 뜬 토스트 — node … <크기>
const { kit, chromium } = require("./record-names-r2-fix3-lib.cjs");
const k = kit(process.argv[2] || "mobile");
const { press, wait, ctx, WIN, panel } = k;
const T = (id) => `[data-testid="${id}"]`;
const loc = (p, s) => p.locator(`${s}:visible`).first();
const cards = (p, R) => p.locator(`${R} .memo-flow__body [role="button"]:not([data-testid="memo-expand"])`).count();
(async () => {
  const browser = await chromium.launch();
  const surfaces = [["route", "/memo-list?state=default", null, T("memo-screen")]];
  if (!panel) surfaces.push(["history", "/history?state=memos", "memo-feed-card-first", `body > ${T("memo-flow")}`]);
  for (const [name, url, open, R] of surfaces) {
    await k.run(name, async () => {
      const r = (k.out.cases[name] = {});
      const { page: p, context } = await ctx(browser, url);
      if (open) {
        await press(loc(p, T(open)));
        await wait(p, 1400);
      }
      r.before = await cards(p, R);
      const feed = () => p.locator('[data-testid="memo-feed-list"] [data-memo-id]').evaluateAll((l) => l.map((e) => e.getAttribute("data-memo-id")));
      if (open) r.feedBefore = await feed();
      await press(loc(p, `${R} ${T("memo-list-title-row")}`));
      await wait(p, 1300);
      await press(loc(p, `${WIN} ${T("memo-row")}`));
      await wait(p, 1400);
      const N = `${WIN} ${T("memo-flow")}`;
      await press(loc(p, `${N} .memo-flow__body [role="button"]:not([data-testid="memo-expand"])`));
      await wait(p, 900);
      r.deleteTap = await press(loc(p, `${N} ${T("memo-delete-button")}`));
      await wait(p, 1500);
      r.nestedAfter = await cards(p, N);
      await press(loc(p, `${N} ${T("memo-list-title-row")}`));
      await wait(p, 1200);
      await press(loc(p, `${WIN} ${T("sheet-x")}`));
      await wait(p, 1200);
      r.after = await cards(p, R);
      if (open) {
        await press(loc(p, `${R} ${T("memo-list-back")}`));
        await wait(p, 1800);
        const now = await feed();
        r.feedGone = r.feedBefore.filter((id) => !now.includes(id));
        r.feedNew = now.filter((id) => !r.feedBefore.includes(id));
        delete r.feedBefore;
      }
      await context.close();
    });
  }
  if (!panel)
    await k.run("navHiddenToast", async () => {
      const r = (k.out.cases.navHiddenToast = {});
      const { page: p, context } = await ctx(browser, "/history?state=memos");
      await p.mouse.move(180, 400);
      for (let i = 0; i < 8; i++) {
        await p.mouse.wheel(0, 120);
        await wait(p, 120);
      }
      await wait(p, 600);
      r.navHidden = await p.evaluate(() => document.documentElement.dataset.navHidden ?? "false");
      await loc(p, '[data-testid^="memo-feed-card"]').click();
      await wait(p, 1500);
      const R = `body > ${T("memo-flow")}`;
      await press(loc(p, `${R} .memo-flow__body [role="button"]:not([data-testid="memo-expand"])`));
      await wait(p, 900);
      await press(loc(p, `${R} ${T("memo-delete-button")}`));
      await wait(p, 1500);
      r.toast = await p.evaluate(() => {
        const s = document.querySelector(".seed-snackbar__root")?.getBoundingClientRect();
        const bar = [...document.querySelectorAll('[data-testid="memo-action-bar"]')].find((e) => e.getClientRects().length)?.getBoundingClientRect();
        return s && { toastBottom: Math.round(s.bottom), barTop: bar && Math.round(bar.top), vh: innerHeight };
      });
      r.undo = await press(loc(p, '[class*="snackbar__root"] button'));
      await k.shot(p, "nav-hidden-toast");
      await context.close();
    });
  await browser.close();
  k.save("stale");
  console.log(JSON.stringify(k.out.cases));
  console.log(k.out.errors.map((e) => e.slice(0, 300)).join("\n"));
})();
