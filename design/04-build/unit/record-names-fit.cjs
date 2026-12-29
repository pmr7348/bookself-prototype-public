// record-names-r1 — 종류 이름(「책 속 문장」 · 「내 메모」)이 칩 줄 · 입력 구분에 들어가는지 잰다 (design-rules 0-14e 「종류 이름이 들어가는 폭」).
// 개발 서버(모의 모드 · 5853)를 띄운 뒤: node design/04-build/unit/record-names-fit.cjs
//   → design/04-build/evidence/record-names--fit.json + record-names--fit--*.png
const { createRequire } = require("module");
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "../../..");
const req = createRequire(path.join(root, "package.json"));
const { chromium } = req("playwright");
const BASE = "http://localhost:5853";
const OUT = path.join(root, "design/04-build/evidence");
const VPS = { "mobile-min": [360, 800], mobile: [375, 812], tablet: [768, 1024], "tablet-landscape": [1024, 768] };
const CASES = [
  { id: "history-feed", url: "/history?state=memos-with-quotes", steps: [] },
  { id: "memo-list", url: "/memo-list?state=with-quotes", steps: [] },
  { id: "history-panel-list", url: "/history?state=memos-with-quotes", steps: ["memo-feed-card-quote"] },
  { id: "history-panel-edit", url: "/history?state=memos-with-quotes", steps: ["memo-feed-card-quote", "memo-write-button"] },
  { id: "books-panel-list", url: "/books?state=default", steps: ["tab-own", "book-card-memos", "memo-row"] },
  { id: "books-panel-edit", url: "/books?state=default", steps: ["tab-own", "book-card-memos", "memo-row", "memo-write-button"] },
  { id: "edit-quote", url: "/memo-edit?state=quote-empty", steps: [] },
  { id: "edit-quick", url: "/memo-edit?state=quote-quick-manual", steps: [] },
];

function probe() {
  const r1 = (n) => Math.round(n * 10) / 10;
  const vis = (e) => e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden";
  const lines = (el) => {
    const tops = [];
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!n.textContent.trim()) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      for (const q of r.getClientRects()) if (q.width > 0 && !tops.some((t) => Math.abs(t - q.top) < 3)) tops.push(q.top);
    }
    return tops.length;
  };
  const textWidth = (el) => {
    const r = document.createRange();
    r.selectNodeContents(el);
    return r1(r.getBoundingClientRect().width);
  };
  const chips = [...document.querySelectorAll('[data-testid="record-kind-chips"]')].filter(vis).map((row) => {
    const box = row.getBoundingClientRect();
    const kids = [...row.querySelectorAll(":scope > button")];
    return {
      clientWidth: row.clientWidth,
      scrollWidth: row.scrollWidth,
      needed: r1(kids.at(-1).getBoundingClientRect().right - kids[0].getBoundingClientRect().left),
      oneRow: new Set(kids.map((k) => Math.round(k.getBoundingClientRect().top))).size === 1,
      allInside: kids.every((k) => k.getBoundingClientRect().right <= box.right + 0.5),
      chips: kids.map((k) => ({
        text: k.textContent.trim(),
        width: r1(k.getBoundingClientRect().width),
        height: r1(k.getBoundingClientRect().height),
        lines: lines(k),
        clipped: [k, ...k.querySelectorAll("*")].some((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== "visible"),
        fontSize: getComputedStyle(k.querySelector("span") || k).fontSize,
      })),
    };
  });
  const segments = [...document.querySelectorAll('[data-testid="memo-kind-segment"]')].filter(vis).map((root) => ({
    width: r1(root.getBoundingClientRect().width),
    height: r1(root.getBoundingClientRect().height),
    items: [...root.querySelectorAll(".seed-segmented-control__item")].map((it) => {
      const cs = getComputedStyle(it);
      return {
        text: it.textContent.trim(),
        width: r1(it.getBoundingClientRect().width),
        height: r1(it.getBoundingClientRect().height),
        textWidth: textWidth(it),
        lines: lines(it),
        clipped: it.scrollWidth > it.clientWidth + 1 || it.scrollHeight > it.clientHeight + 1,
        paddingInline: `${cs.paddingLeft} ${cs.paddingRight}`,
        fontSize: cs.fontSize,
      };
    }),
  }));
  return { chips, segments };
}

(async () => {
  const browser = await chromium.launch();
  const results = [];
  for (const scale of [1, 1.5]) {
    for (const [vp, [width, height]] of Object.entries(VPS)) {
      await Promise.all(
        CASES.map(async (c) => {
          const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
          const page = await context.newPage();
          const row = { case: c.id, viewport: vp, scale, url: c.url, steps: c.steps };
          try {
            if (scale !== 1) {
              // 브라우저 글자 크기 설정(기본 16 → 24)을 흉내 낸다
              const cdp = await context.newCDPSession(page);
              await cdp.send("Page.enable");
              await cdp.send("Page.setFontSizes", { fontSizes: { standard: 16 * scale } });
            }
            await page.goto(BASE + c.url, { waitUntil: "load" });
            await page.waitForTimeout(1500);
            for (const s of c.steps) {
              await page.locator(`[data-testid="${s}"]:visible`).first().click({ timeout: 6000 });
              await page.waitForTimeout(900);
            }
            row.rootFontSize = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
            Object.assign(row, await page.evaluate(probe));
            await page.screenshot({ path: path.join(OUT, `record-names--fit--${c.id}@${vp}${scale === 1 ? "" : "--text150"}.png`) });
          } catch (e) {
            row.error = e.message.split("\n")[0];
          }
          results.push(row);
          await context.close();
        }),
      );
    }
  }
  await browser.close();
  results.sort((a, b) => a.case.localeCompare(b.case) || a.scale - b.scale || a.viewport.localeCompare(b.viewport));
  fs.writeFileSync(path.join(OUT, "record-names--fit.json"), JSON.stringify(results, null, 2));
  for (const r of results) {
    const ch = (r.chips || []).map((c) => `chips row ${c.clientWidth} need ${c.needed} scroll ${c.scrollWidth} oneRow ${c.oneRow} inside ${c.allInside} [${c.chips.map((k) => `${k.width}x${k.height}/${k.lines}L${k.clipped ? "/CLIP" : ""}`).join(" ")}] ${c.chips[0].fontSize}`);
    const sg = (r.segments || []).map((s) => `seg ${s.width}x${s.height} [${s.items.map((i) => `${i.width}x${i.height} text ${i.textWidth} ${i.lines}L${i.clipped ? "/CLIP" : ""} pad ${i.paddingInline}`).join(" | ")}] ${s.items[0].fontSize}`);
    console.log(`${r.case} ${r.viewport} x${r.scale} :: ${r.error || [...ch, ...sg].join(" ;; ") || "(none)"}`);
  }
})();
