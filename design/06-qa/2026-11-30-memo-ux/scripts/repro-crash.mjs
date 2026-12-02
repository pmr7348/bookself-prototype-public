// 재현: 히스토리 메모 피드에서 묶음을 펼치고 → 드러난 메모를 눌러 그 책 목록으로 → 뒤로 → 페이지가 멈추는지(crash)
// 실행: node design/06-qa/2026-11-30-memo-ux/scripts/repro-crash.mjs [variant]
//   variant a = 펼치고 드러난 메모 · b = 펼치지 않고 첫 메모 · c = 펼치기만 하고 다른 화면 안 감
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const v = process.argv[2] || "a";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2 });
const errs = []; let crashed = false;
page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errs.push(`${m.type()}: ${m.text().slice(0, 200)}`); });
page.on("pageerror", (e) => errs.push(`pageerror: ${String(e).slice(0, 200)}`));
page.on("crash", () => { crashed = true; });
const tid = (id) => page.getByTestId(id);
const heap = () => page.evaluate(() => (performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : -1)).catch(() => "?");
try {
  await page.goto("http://127.0.0.1:5853/history?state=memos", { waitUntil: "networkidle" });
  console.log("start heap MB", await heap());
  if (v === "d" || v === "e") { // 실제 순서: 휠로 10월까지 내린 뒤 다시 열기(d) / 다시 열지 않고 위로 돌아와 펼치기(e)
    for (let i = 0; i < 6; i++) { await page.mouse.move(200, 400); await page.mouse.wheel(0, 570); await page.waitForTimeout(250); }
    console.log("after wheel heap", await heap(), "stuck:", await page.evaluate(() => [...document.querySelectorAll("[data-testid=memo-feed-month-head][data-stuck]")].map(e=>e.textContent.trim()).join(",")));
    if (v === "d") await page.goto("http://127.0.0.1:5853/history?state=memos", { waitUntil: "networkidle" });
    else { for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, -570); await page.waitForTimeout(200); } }
  }
  if (v !== "b") { await tid("memo-feed-group-more").first().scrollIntoViewIfNeeded(); await tid("memo-feed-group-more").first().click(); await page.waitForTimeout(800); console.log("expanded heap", await heap()); }
  if (v === "c") { await page.waitForTimeout(3000); console.log("idle heap", await heap()); }
  else {
    const target = v === "a" ? page.getByText("친구에게 빌려주고", { exact: false }) : tid("memo-feed-card-first");
    await target.first().click(); await tid("memo-list-back").first().waitFor({ timeout: 5000 });
    console.log("in list heap", await heap());
    await tid("memo-list-back").first().click();
    for (let i = 0; i < 8; i++) { await page.waitForTimeout(500); console.log(`after back +${(i + 1) * 0.5}s heap`, await heap()); }
  }
} catch (e) { console.log("ERR", String(e.message).split("\n")[0]); }
console.log("crashed:", crashed);
console.log(errs.slice(0, 15).join("\n"));
await browser.close().catch(() => {});
