// QA r1 등록·검색 상호작용 시험 공용 도우미
const path = require("path");
const { chromium } = require("C:/Users/user/Downloads/book/node_modules/playwright");

const BASE = "http://localhost:5182";
const EVID = "C:/Users/user/Downloads/book/design/06-qa/2026-11-19-r1/evidence/register";
const VP = { mobile: { width: 375, height: 812 }, "tablet-landscape": { width: 1024, height: 768 } };
const NAV = ["books", "search", "register", "history", "my"];

async function open(browser, vp, url, { camera = "grant" } = {}) {
  const ctx = await browser.newContext({ viewport: VP[vp], reducedMotion: "reduce", locale: "ko-KR" });
  if (camera === "grant") await ctx.grantPermissions(["camera"], { origin: BASE });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => (page._errors = [...(page._errors || []), String(e)]));
  page.on("console", (m) => {
    if (m.type() === "error") page._errors = [...(page._errors || []), "console: " + m.text()];
  });
  await page.goto(BASE + url);
  await page.waitForTimeout(1200);
  return { ctx, page };
}

const tid = (page, id) => page.getByTestId(id);
const wait = (page, ms = 500) => page.waitForTimeout(ms);
async function nav(page, id) {
  await page.locator('[data-testid="app-nav"] .app-nav__item').nth(NAV.indexOf(id)).click();
  await wait(page, 900);
}
async function shot(page, id, step) {
  const f = `${EVID}/${id}-${step}.png`;
  await page.screenshot({ path: f });
  return `evidence/register/${id}-${step}.png`;
}
async function text(page, id, timeout = 3000) {
  try {
    const l = tid(page, id).first();
    await l.waitFor({ state: "visible", timeout });
    return (await l.innerText()).replace(/\s+/g, " ").trim();
  } catch {
    return null;
  }
}
async function visible(page, id, timeout = 2000) {
  try {
    await tid(page, id).first().waitFor({ state: "visible", timeout });
    return true;
  } catch {
    return false;
  }
}

/** 서버(msw) 쪽 상태 — 화면과 대조용 */
async function api(page) {
  return page.evaluate(async () => {
    const j = async (u) => {
      const r = await fetch(u);
      return r.ok ? r.json() : { httpStatus: r.status };
    };
    const books = await j("/api/books");
    const hist = await j("/api/history");
    const ses = await j("/api/register/session");
    return {
      counts: await j("/api/books/counts"),
      library: (books.books || []).map((b) => `${b.id}:${b.ownership}/${b.status}`),
      hadHistory: books.hadHistory,
      history: { total: hist.total, price: hist.price, years: (hist.years || []).map((y) => `${y.year}:${y.count}`) },
      queue: (ses.queue || []).map((b) => b.id),
    };
  });
}

/** 책 화면 4개 탭 머리 권수 (화면에서 읽음) */
async function booksUI(page) {
  await nav(page, "books");
  const out = {};
  if (await visible(page, "first-scan-state", 800)) return { firstScan: true };
  if (await visible(page, "empty-state", 300)) out.empty = await text(page, "empty-state");
  out.shelf = await text(page, "shelf-count", 1500);
  for (const tab of ["reading", "own", "borrowed", "wish"]) {
    if (!(await visible(page, `tab-${tab}`, 800))) continue;
    await tid(page, `tab-${tab}`).click();
    await wait(page, 600);
    out[tab] = (await text(page, "list-count", 800)) ?? ((await visible(page, "tab-empty-cta", 300)) ? "탭 빈 안내(0권)" : null);
  }
  return out;
}
async function myUI(page) {
  await nav(page, "my");
  await wait(page, 600);
  const out = {};
  for (const g of ["own", "borrowed", "wish"]) out[g] = await tid(page, `shelf-${g}`).getAttribute("aria-label").catch(() => null);
  out.reading = await tid(page, "reading-link").getAttribute("aria-label").catch(() => null);
  return out;
}
async function historyUI(page) {
  await nav(page, "history");
  await wait(page, 600);
  return { summary: await text(page, "history-summary", 2000), empty: await visible(page, "empty-state", 300) };
}
async function toastText(page, id, timeout = 3000) {
  return text(page, id, timeout);
}
async function isbn(page, value, { openEntry = true } = {}) {
  if (openEntry && (await visible(page, "isbn-entry-button", 800))) await tid(page, "isbn-entry-button").click();
  await tid(page, "isbn-input").fill(value);
  const submit = (await visible(page, "isbn-submit", 300)) ? "isbn-submit" : "enter-isbn";
  await tid(page, submit).click();
  await wait(page, 800);
}

module.exports = { chromium, BASE, open, tid, wait, nav, shot, text, visible, api, booksUI, myUI, historyUI, toastText, isbn };
