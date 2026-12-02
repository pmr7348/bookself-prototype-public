// 공통 도우미 — Bookself QA r1 책 관리 상호작용 시험
const { chromium } = require('C:/Users/user/Downloads/book/node_modules/playwright');
const path = require('path');
const fs = require('fs');

const BASE = 'http://localhost:5181';
const EVID = 'C:/Users/user/Downloads/book/design/06-qa/2026-11-19-r1/evidence/books';
const VP = { mobile: { width: 375, height: 812 }, tablet: { width: 1024, height: 768 } };

const ID = {
  sea: '97911942102742', city: '97911942108223', mind: '97911942109596', night: '97911942100009',
  quiet: '97911942110963', slow: '97911942101372', star: '97911942112332', forest: '97911942106854',
  habit: '97911942104111', summer: '97911942105484', money: '97911942113702', space: '97911942115074', garden: '97911942116444',
};
const T = {
  sea: '바다가 보이는 부엌', city: '도시의 새벽', mind: '마음의 지도', night: '밤의 도서관', quiet: '고요한 시간에 대하여',
  slow: '느리게 걷는 법', star: '오래된 별의 노래', forest: '숲의 문장들', habit: '작은 습관의 과학', summer: '여름의 끝에서',
  money: '돈의 흐름을 읽는 법', space: '우주를 여행하는 아이', garden: '생각의 정원',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function start(size, url) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: VP[size], reducedMotion: 'no-preference' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  await page.goto(BASE + url);
  await page.waitForLoadState('networkidle').catch(() => {});
  await sleep(600);
  return { browser, page, errors, size };
}

const tid = (page, id) => page.locator(`[data-testid="${id}"]`);
const visible = async (page, id) => (await tid(page, id).count()) > 0 && (await tid(page, id).first().isVisible());

async function dbBook(page, id) {
  return page.evaluate(async (id) => {
    const m = await import('/src/mocks/data/db.ts');
    const b = m.db.library.find((x) => x.id === id);
    return b ? { o: b.ownership, s: b.status, f: b.format, r: b.rating, br: !!b.borrowReturned, at: b.registeredAt } : null;
  }, id);
}
async function dbCounts(page) {
  return page.evaluate(async () => {
    const m = await import('/src/mocks/data/db.ts');
    const l = await import('/src/lib/labels.ts');
    const c = l.shelfCountsOf(m.db.library);
    c.wishSum = m.db.library.filter((b) => b.ownership === 'wish').reduce((s, b) => s + b.price, 0);
    return c;
  });
}
/** msw 에 응답을 얹는다(실패 주입 · 복구) — 앱 코드는 건드리지 않고 같은 워커 인스턴스에 use() */
async function mswUse(page, kind) {
  return page.evaluate(async (kind) => {
    const entry = performance.getEntriesByType('resource').map((e) => e.name).find((n) => /\/deps\/msw\.js/.test(n));
    const msw = await import(entry);
    const br = await import('/src/mocks/browser.ts');
    const h = await import('/src/mocks/handlers.ts');
    if (kind === 'patch-fail') br.worker.use(msw.http.patch('/api/books/:id', () => new msw.HttpResponse(null, { status: 500 })));
    if (kind === 'return-fail') br.worker.use(msw.http.post('/api/books/:id/return', () => new msw.HttpResponse(null, { status: 500 })));
    if (kind === 'library-ok') br.worker.use(h.libraryOk);
    if (kind === 'reset') br.worker.resetHandlers();
    return entry;
  }, kind);
}

async function listCount(page) { return (await tid(page, 'list-count').count()) ? (await tid(page, 'list-count').first().innerText()).trim() : null; }
async function listTitles(page) {
  return page.locator('ul.books__list > li:not([data-leaving]) .book-card__title, ul.grid-list > li .grid-card__title').allInnerTexts();
}
async function cardMeta(page, title) {
  const li = page.locator('ul.books__list > li').filter({ hasText: title }).first();
  if (!(await li.count())) return null;
  return (await li.innerText()).replace(/\s+/g, ' ').trim();
}
async function openCard(page, title) {
  await page.locator('ul.books__list > li, ul.grid-list > li').filter({ hasText: title }).first().locator('button').first().click();
  await sleep(500);
}
async function tab(page, id) { await tid(page, `tab-${id}`).click(); await sleep(450); }
async function filt(page, id) { await tid(page, `filter-${id}`).click(); await sleep(400); }
async function nav(page, label) { await page.locator('[data-testid="app-nav"] button').filter({ hasText: label }).first().click(); await sleep(900); }

/** 시트/패널 안 선택 상태 읽기 */
async function sheetState(page) {
  return page.evaluate(() => {
    const root = document.querySelector('[data-testid="book-manage-sheet"]');
    if (!root) return null;
    const pressed = [...root.querySelectorAll('[aria-pressed="true"]')].map((e) => e.getAttribute('data-testid'));
    const ids = [...root.querySelectorAll('[data-testid]')].map((e) => e.getAttribute('data-testid'));
    return { pressed, options: ids.filter((i) => /^(status|format|rating|ownership)-/.test(i)), renting: ids.includes('renting-badge'), returnBtn: ids.includes('return-button') };
  });
}
async function sheetOpen(page) { return visible(page, 'book-manage-sheet'); }
async function done(page) { await tid(page, 'sheet-close').first().click(); await sleep(700); }

async function toastInfo(page) {
  const t = page.locator('[data-testid$="-toast"]');
  if (!(await t.count())) return null;
  const el = t.last();
  return { id: await el.getAttribute('data-testid'), text: (await el.innerText()).replace(/\s+/g, ' ').trim(), buttons: await el.locator('button').allInnerTexts() };
}
async function toastClick(page, i) { await page.locator('[data-testid$="-toast"]').last().locator('button').nth(i).click(); await sleep(800); }

async function shot(page, name) { const f = path.join(EVID, name + '.png'); await page.screenshot({ path: f }); return 'evidence/books/' + name + '.png'; }

async function mySummary(page) {
  await nav(page, '마이');
  await tid(page, 'shelf-summary').waitFor({ timeout: 8000 }).catch(() => {});
  await sleep(1200);
  const g = async (id) => ((await tid(page, id).count()) ? (await tid(page, id).innerText()).replace(/\s+/g, ' ').trim() : null);
  return { own: await g('shelf-own'), borrowed: await g('shelf-borrowed'), wish: await g('shelf-wish'), reading: await g('reading-link') };
}
/** 히스토리에서 책 행 텍스트 찾기 — 그 책 등록일(YYYY-MM-DD)의 해를 펼치고 날짜 줄을 연다 */
async function historyRow(page, title, date) {
  await nav(page, '히스토리');
  await sleep(1300);
  const summary = (await tid(page, 'history-summary').count()) ? (await tid(page, 'history-summary').innerText()).replace(/\s+/g, ' ') : null;
  if (!date) return { hit: [], summary, note: 'no date (not in library)' };
  const year = date.slice(0, 4), md = `${date.slice(5, 7)}.${date.slice(8, 10)}`;
  const tg = page.locator('[data-testid="year-shelf-toggle"]').filter({ hasText: year }).first();
  if ((await tg.count()) && (await tg.getAttribute('aria-expanded')) === 'false') { await tg.click(); await sleep(900); }
  const more = page.locator('[data-testid="year-days-more"]');
  for (const b of await more.all()) if (await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); await sleep(500); }
  const row = page.locator('[data-testid="date-row"]').filter({ hasText: md }).first();
  if (!(await row.count())) return { hit: [], summary, note: 'date row not found ' + md };
  if ((await row.getAttribute('aria-expanded')) !== 'true') { await row.click(); await sleep(900); }
  const books = await page.locator('button.day-book').allInnerTexts();
  const hit = books.map((s) => s.replace(/\s+/g, ' ').trim()).filter((s) => s.includes(title));
  return { hit, summary };
}

module.exports = { start, tid, visible, dbBook, dbCounts, mswUse, listCount, listTitles, cardMeta, openCard, tab, filt, nav, sheetState, sheetOpen, done, toastInfo, toastClick, shot, mySummary, historyRow, sleep, ID, T, BASE };
