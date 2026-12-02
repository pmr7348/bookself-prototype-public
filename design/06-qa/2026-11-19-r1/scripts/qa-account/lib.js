// QA 1회차 계정·기타 — 공통 도우미
const { chromium } = require("C:/Users/user/Downloads/book/node_modules/playwright");
const fs = require("fs");
const path = require("path");

const BASE = "http://localhost:5183";
const EVID = "C:/Users/user/Downloads/book/design/06-qa/2026-11-19-r1/evidence/account";
fs.mkdirSync(EVID, { recursive: true });
const SIZES = { mobile: { width: 375, height: 812 }, tablet: { width: 768, height: 1024 }, tl: { width: 1024, height: 768 } };

const results = [];
function rec(id, data) {
  results.push({ id, ...data });
  console.log(`[${id}]`, JSON.stringify(data));
}

async function newPage(browser, size = "mobile", opts = {}) {
  const ctx = await browser.newContext({ viewport: SIZES[size], ...opts });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("  pageerror:", e.message));
  page.on("console", (m) => { if (m.type() === "error") console.log("  console.error:", m.text().slice(0, 200)); });
  return { ctx, page };
}

const shot = (page, id, step) => page.screenshot({ path: path.join(EVID, `${id}-${step}.png`) });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pathOf = (page) => { const u = new URL(page.url()); return u.pathname + u.search; };
const vis = (page, sel) => page.locator(sel).first().isVisible().catch(() => false);
const txt = (page, sel) => page.locator(sel).first().innerText().catch(() => null);
/** 앱 안 이동처럼 주소만 바꾼다 (새로고침 없음 — msw 메모리 DB 유지) */
const softGo = (page, to) => page.evaluate((to) => { history.pushState(null, "", to); dispatchEvent(new PopStateEvent("popstate")); }, to);

async function run(name, fn) {
  const browser = await chromium.launch();
  try { await fn(browser); } catch (e) { console.log("FATAL", name, e.stack); rec(name + "-fatal", { error: String(e) }); }
  finally { await browser.close(); }
  fs.writeFileSync(path.join(__dirname, `out-${name}.json`), JSON.stringify(results, null, 2));
}

module.exports = { BASE, SIZES, rec, newPage, shot, wait, pathOf, vis, txt, softGo, run };
