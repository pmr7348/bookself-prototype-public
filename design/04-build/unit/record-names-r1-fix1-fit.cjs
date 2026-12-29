// record-names-r1 수정 1 — 바뀐 문구 자리의 줄 수 · 잘림을 네 크기에서 잰다 (라운드 99 rv-274 · rv-276 · 탈퇴 확인 창).
// node design/04-build/unit/record-names-r1-fix1-fit.cjs  (개발 서버를 스스로 5853 에 띄우고 끝나면 닫는다)
//   → design/04-build/evidence/record-names-fix1--fit.json + record-names-fix1--*.png
const { createRequire } = require("module");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const root = path.resolve(__dirname, "../../..");
const req = createRequire(path.join(root, "package.json"));
const { chromium } = req("playwright");
const BASE = "http://localhost:5853";
const OUT = path.join(root, "design/04-build/evidence");
const VPS = { "mobile-min": [360, 800], mobile: [375, 812], tablet: [768, 1024], "tablet-landscape": [1024, 768] };
const ALL = Object.keys(VPS);
const TAB = ["tablet", "tablet-landscape"];
const REASON = ['[data-testid="quote-save-reason"]'];
const quote = [{ click: "memo-kind-quote" }, { fill: "quote-thought-input" }];
const CASES = [
  { id: "reason-screen", url: "/memo-edit?state=quote-empty", vps: ALL, steps: [{ fill: "quote-thought-input" }], sel: REASON },
  { id: "reason-history-panel", url: "/history?state=memos-with-quotes", vps: TAB, steps: [{ click: "memo-feed-card-quote" }, { click: "memo-write-button" }, ...quote], sel: REASON },
  { id: "reason-books-panel", url: "/books?state=default", vps: TAB, steps: [{ click: "tab-own" }, { click: "book-card-memos" }, { click: "memo-row" }, { click: "memo-write-button" }, ...quote], sel: REASON },
  { id: "idle-memos", url: "/history?state=memos-filter-quote", vps: TAB, steps: [], sel: ['[data-testid="panel-idle"] p'] },
  { id: "withdraw-dialog", url: "/settings?state=default", vps: ALL, steps: [{ click: "withdraw-button" }], sel: ['[data-testid="withdraw-dialog"] h2', '[data-testid="withdraw-dialog"] p', '[data-testid="withdraw-dialog"] button'] },
];

function probe(sels) {
  const r1 = (n) => Math.round(n * 10) / 10;
  return sels.flatMap((sel) =>
    [...document.querySelectorAll(sel)]
      .filter((e) => e.getClientRects().length)
      .map((el) => {
        // 글자 상자를 세로 겹침으로 묶어 줄마다의 글을 만든다
        const rows = [];
        const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) {
          for (let i = 0; i < n.textContent.length; i++) {
            const r = document.createRange();
            r.setStart(n, i);
            r.setEnd(n, i + 1);
            const q = r.getClientRects()[0];
            if (!q || q.width <= 0) continue;
            const mid = q.top + q.height / 2;
            let row = rows.find((x) => Math.abs(x.mid - mid) < q.height / 2);
            if (!row) rows.push((row = { mid, text: "" }));
            row.text += n.textContent[i];
          }
        }
        const b = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return {
          sel,
          width: r1(b.width),
          height: r1(b.height),
          fontSize: cs.fontSize,
          lines: rows.length,
          rows: rows.map((x) => x.text.trim()),
          clipped: el.scrollWidth > el.clientWidth + 1 || (cs.overflowY !== "visible" && el.scrollHeight > el.clientHeight + 1),
          inViewport: b.left >= 0 && b.right <= innerWidth + 0.5 && b.top >= 0 && b.bottom <= innerHeight + 0.5,
        };
      }),
  );
}

(async () => {
  const vite = await import(pathToFileURL(req.resolve("vite")).href);
  const server = await vite.createServer({ root, server: { port: 5853, strictPort: true } });
  await server.listen();
  const browser = await chromium.launch();
  const results = [];
  const run = async (c, vp) => {
    const [width, height] = VPS[vp];
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
    const page = await context.newPage();
    const row = { case: c.id, viewport: vp, url: c.url };
    try {
      await page.goto(BASE + c.url, { waitUntil: "load", timeout: 60000 });
      await page.waitForTimeout(2000);
      for (const s of c.steps) {
        const el = page.locator(`[data-testid="${s.click || s.fill}"]:visible`).first();
        if (s.click) await el.click({ timeout: 8000 });
        else await el.fill("오래 남는 문장이었어요", { timeout: 8000 });
        await page.waitForTimeout(900);
      }
      await page.waitForTimeout(600);
      row.elements = await page.evaluate(probe, c.sel);
      row.shot = `record-names-fix1--${c.id}@${vp}.png`;
      await page.screenshot({ path: path.join(OUT, row.shot) });
    } catch (e) {
      row.error = e.message.split("\n")[0];
    }
    results.push(row);
    await context.close();
  };
  try {
    // 첫 요청의 의존성 사전 묶기가 끝나도록 한 번 연다
    const warm = await browser.newPage();
    await warm.goto(BASE + "/settings?state=default", { waitUntil: "load", timeout: 60000 });
    await warm.waitForTimeout(3000);
    await warm.close();
    const jobs = CASES.flatMap((c) => c.vps.map((vp) => () => run(c, vp)));
    await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await jobs.shift()(); }));
  } finally {
    await browser.close();
    await server.close();
  }
  results.sort((a, b) => a.case.localeCompare(b.case) || a.viewport.localeCompare(b.viewport));
  fs.writeFileSync(path.join(OUT, "record-names-fix1--fit.json"), JSON.stringify(results, null, 2));
  for (const r of results) console.log(`${r.case} ${r.viewport} :: ${r.error || (r.elements.length ? r.elements.map((e) => `${e.width}x${e.height} ${e.lines}L ${JSON.stringify(e.rows)}${e.clipped ? " CLIP" : ""}${e.inViewport ? "" : " OUT"}`).join(" ;; ") : "(none)")}`);
})();
