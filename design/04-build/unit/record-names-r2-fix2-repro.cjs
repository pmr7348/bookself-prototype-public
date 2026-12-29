// record-names-r2 수정 2 — 겹침 순서 결함의 고치기 전 · 뒤 재현 (rv-289 · 문장 찍기 창). 서버는 5853 에 떠 있어야 한다.
// node design/04-build/unit/record-names-r2-fix2-repro.cjs <before|after>  → design/04-build/evidence/record-names-r2-fix2--repro-<phase>.json · png
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "../../..");
const { chromium } = require("module").createRequire(path.join(root, "package.json"))("playwright");
const BASE = "http://localhost:5853";
const OUT = path.join(root, "design/04-build/evidence");
const phase = process.argv[2] || "before";
const VPS = { "mobile-min": [360, 800], mobile: [375, 812] };
const tid = (p, id) => p.locator(`[data-testid="${id}"]:visible`).first();

async function probe(page, sel) {
  return page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return { found: false };
    const b = el.getBoundingClientRect();
    // elementFromPoint 는 inert 요소를 건너뛴다 — 잠깐 모두 풀어 「눈에 보이는 맨 위」를 읽고 되돌린다
    const held = [...document.querySelectorAll("[inert]")];
    held.forEach((n) => n.removeAttribute("inert"));
    const top = document.elementFromPoint(b.left + b.width / 2, b.top + Math.min(b.height / 2, 200));
    held.forEach((n) => n.setAttribute("inert", ""));
    const flow = document.querySelector('[data-testid="memo-flow"]');
    return {
      found: true,
      coveredByList: !!(flow && top && flow.contains(top) && !flow.contains(el)),
      topAtCenter: top ? top.getAttribute("data-testid") || top.className.toString().slice(0, 60) : null,
      inertAncestor: !!el.closest("[inert]"),
      listZ: flow ? getComputedStyle(flow).zIndex : null,
    };
  }, sel);
}
const tryTap = (loc) => loc.tap({ timeout: 2500 }).then(() => "눌림", (e) => "안 눌림: " + (/intercepts pointer events/.test(e.message) ? "다른 요소가 가림" : e.message.split("\n")[0]));

(async () => {
  const browser = await chromium.launch();
  const out = { phase, at: new Date().toISOString(), runs: [] };
  await Promise.all(
    Object.entries(VPS).map(async ([vp, [width, height]]) => {
      const run = { viewport: vp };
      out.runs.push(run);
      const open = async () => {
        const context = await browser.newContext({ viewport: { width, height }, hasTouch: true });
        const page = await context.newPage();
        await page.goto(BASE + "/history?state=memos");
        await tid(page, "memo-feed-card-first").tap();
        await tid(page, "memo-list-back").waitFor();
        await page.waitForTimeout(600);
        return { context, page };
      };
      {
        const { context, page } = await open();
        await tid(page, "memo-list-title-row").tap();
        await page.waitForTimeout(900);
        run.manage = await probe(page, '[data-testid="book-manage-sheet"]');
        await page.screenshot({ path: path.join(OUT, `record-names-r2-fix2--repro-${phase}-manage@${vp}.png`) });
        run.manage.xTap = await tryTap(tid(page, "sheet-x"));
        await context.close();
      }
      {
        const { context, page } = await open();
        await tid(page, "memo-write-button").tap();
        await tid(page, "memo-kind-quote").tap();
        await page.waitForTimeout(400);
        await tid(page, "quote-photo-button").tap();
        await page.waitForTimeout(1200);
        run.quoteWindow = await probe(page, '[data-testid="quote-window-root"]');
        await page.screenshot({ path: path.join(OUT, `record-names-r2-fix2--repro-${phase}-quote-window@${vp}.png`) });
        // 눈에 보이는 화면(목록 위 입력)의 저장 칸이 눌리는가
        run.quoteWindow.visibleInputTap = await tryTap(page.locator('[data-testid="memo-flow"] textarea').first());
        const btn = page.locator('[data-testid="quote-window-root"] button:visible').first();
        run.quoteWindow.firstButton = (await btn.count()) ? await btn.getAttribute("data-testid") : null;
        run.quoteWindow.firstButtonTap = (await btn.count()) ? await tryTap(btn) : "단추 없음";
        await context.close();
      }
    }),
  );
  await browser.close();
  fs.writeFileSync(path.join(OUT, `record-names-r2-fix2--repro-${phase}.json`), JSON.stringify(out, null, 2) + "\n");
  console.log(JSON.stringify(out.runs, null, 1));
})();
