// 태블릿 가로 1024×768 — 오른쪽 패널(고르는 즉시 확정) 시나리오
const L = require('./lib.cjs');
const { tid, dbBook, dbCounts, listCount, listTitles, cardMeta, tab, filt, sheetState, toastInfo, toastClick, mySummary, historyRow, sleep, ID, T } = L;
const fs = require('fs');

const pick = async (p, title) => { await p.locator('ul.books__list > li, ul.grid-list > li').filter({ hasText: title }).first().locator('button').first().click(); await sleep(600); };
const panelTitle = async (p) => ((await p.locator('.books__panel .manage__title').count()) ? (await p.locator('.books__panel .manage__title').innerText()).trim() : null);

const S = {};

// QB-30 패널 즉시 확정 — 독서 상태 · 형식 · 평가 · 해제
S['QB-30'] = async (p, log) => {
  log('panel-first', await panelTitle(p));
  await pick(p, T.city);
  log('panel', await panelTitle(p), await sheetState(p));
  await tid(p, 'status-reading').click(); await sleep(500);
  log('reading-immediate', await dbBook(p, ID.city), await cardMeta(p, T.city));
  await tid(p, 'status-done').click(); await sleep(700);
  log('done', await dbBook(p, ID.city), await sheetState(p));
  await tid(p, 'rating-good').click(); await sleep(400);
  log('rated', await dbBook(p, ID.city));
  await tid(p, 'rating-good').click(); await sleep(400);
  log('unrated', await dbBook(p, ID.city), await cardMeta(p, T.city));
  await tid(p, 'format-ebook').click(); await sleep(400);
  log('ebook', await dbBook(p, ID.city), await cardMeta(p, T.city));
  await L.shot(p, 'QB-30-panel');
  log('toast', await toastInfo(p));
};

// QB-31 패널에서 내 책 → 살 책 (즉시 확정 · 값 지워짐 토스트 · 패널 다음 책) → 되돌리기 / 왕복 보존 여부
S['QB-31'] = async (p, log) => {
  await pick(p, T.mind);
  await tid(p, 'ownership-wish').click(); await sleep(900);
  log('db', await dbBook(p, ID.mind));
  log('toast', await toastInfo(p));
  log('panel-now', await panelTitle(p), await listCount(p));
  await L.shot(p, 'QB-31-wish-immediate');
  await toastClick(p, 0);
  log('undo', await dbBook(p, ID.mind), await listCount(p), await panelTitle(p));
  // 살 책 탭에서 살 책 → 내 책 → 살 책 (패널 즉시) 왕복
  await tab(p, 'wish');
  await pick(p, T.money);
  await tid(p, 'ownership-own').click(); await sleep(900);
  log('wish->own', await dbBook(p, ID.money), await panelTitle(p), await toastInfo(p));
  // 내 책 → 빌린 책 → 내 책 (패널 그대로 같은 책일 때)
  await tab(p, 'reading');
  await pick(p, T.slow);
  await tid(p, 'ownership-borrowed').click(); await sleep(900);
  log('slow->borrowed', await dbBook(p, ID.slow), await panelTitle(p));
  if ((await panelTitle(p)) === T.slow) { await tid(p, 'ownership-own').click(); await sleep(900); log('slow->own back', await dbBook(p, ID.slow)); }
};

// QB-32 패널 반납 읽었어요 / 안 읽었어요 + 되돌리기
S['QB-32'] = async (p, log) => {
  await tab(p, 'borrowed');
  log('panel', await panelTitle(p));
  await pick(p, T.habit);
  await tid(p, 'return-button').click(); await sleep(500);
  await tid(p, 'return-read-button').click(); await sleep(1000);
  log('read', await dbBook(p, ID.habit), await toastInfo(p), await listTitles(p), await panelTitle(p));
  await L.shot(p, 'QB-32-return-read-panel');
  await toastClick(p, 0);
  log('read-undo', await dbBook(p, ID.habit), await listTitles(p), await panelTitle(p));
  await pick(p, T.summer);
  await tid(p, 'return-button').click(); await sleep(500);
  await tid(p, 'return-unread-button').click(); await sleep(1000);
  log('unread', await dbBook(p, ID.summer), await toastInfo(p), await listTitles(p), await panelTitle(p));
  await toastClick(p, 0);
  log('unread-undo', await dbBook(p, ID.summer), await listTitles(p), await panelTitle(p));
  log('counts', await dbCounts(p));
};

// QB-33 패널 삭제 → 다음 책 · 권수
S['QB-33'] = async (p, log) => {
  await pick(p, T.quiet);
  await tid(p, 'delete-button').click(); await sleep(500);
  await p.locator('[data-testid="delete-dialog"] button').filter({ hasText: '취소' }).click(); await sleep(400);
  log('cancel', await dbBook(p, ID.quiet), await panelTitle(p));
  await tid(p, 'delete-button').click(); await sleep(500);
  await tid(p, 'delete-confirm').click(); await sleep(1000);
  log('deleted', await dbBook(p, ID.quiet), await toastInfo(p), await listCount(p), await panelTitle(p));
  await L.shot(p, 'QB-33-after-delete');
};

// QB-34 빠른 연타 — 패널 상태 타일 연속 · 평가 연타 / 탭 빠른 전환 → 패널 짝
S['QB-34'] = async (p, log) => {
  await pick(p, T.forest);
  for (const s of ['status-reading', 'status-done', 'status-reading', 'status-done', 'status-before', 'status-reading']) await tid(p, s).click({ delay: 0 });
  await sleep(1500);
  log('rapid-status', { db: await dbBook(p, ID.forest), pressed: (await sheetState(p)).pressed, card: await cardMeta(p, T.forest), panel: await panelTitle(p), toasts: await p.locator('[data-testid$="-toast"]').count() });
  await tid(p, 'status-done').click(); await sleep(600);
  for (let i = 0; i < 5; i++) await tid(p, 'rating-difficult').click({ delay: 0 }).catch(() => {});
  await sleep(1200);
  log('rapid-rating(5x)', { db: await dbBook(p, ID.forest), pressed: (await sheetState(p)).pressed, card: await cardMeta(p, T.forest) });
  // 읽는 책 필터에서 상태 연타로 필터 밖 → 안 → 밖
  await filt(p, 'reading');
  await pick(p, T.night);
  await tid(p, 'status-done').click(); await tid(p, 'status-reading').click({ force: true }).catch((e) => log('2nd', String(e).slice(0, 60)));
  await sleep(1500);
  log('filter-rapid', { db: await dbBook(p, ID.night), list: await listTitles(p), panel: await panelTitle(p), toast: await toastInfo(p) });
  await L.shot(p, 'QB-34-rapid');
  for (const t of ['reading', 'own', 'borrowed', 'wish', 'reading', 'borrowed']) { await tid(p, `tab-${t}`).click(); await sleep(30); }
  await sleep(1200);
  log('rapid-tabs', { tab: await p.locator('[role="tab"][aria-selected="true"]').allInnerTexts(), count: await listCount(p), list: await listTitles(p), panel: await panelTitle(p) });
};

// QB-35 태블릿 일관성 — 변경 뒤 마이 요약 · 링크
S['QB-35'] = async (p, log) => {
  await pick(p, T.sea); await tid(p, 'status-done').click(); await sleep(600);
  await tab(p, 'borrowed'); await pick(p, T.habit); await tid(p, 'return-button').click(); await sleep(400); await tid(p, 'return-read-button').click(); await sleep(900);
  await tab(p, 'wish'); await pick(p, T.garden); await tid(p, 'ownership-borrowed').click(); await sleep(900);
  const c = await dbCounts(p);
  const tabs = {};
  for (const t of ['reading', 'own', 'borrowed', 'wish']) { await tab(p, t); tabs[t] = await listCount(p); }
  log('db', c, 'tabs', tabs, (await tid(p, 'wish-summary').innerText()).replace(/\s+/g, ' '));
  const my = await mySummary(p);
  log('my', my);
  await L.shot(p, 'QB-35-my');
  await tid(p, 'reading-link').click(); await sleep(1300);
  log('reading-link', p.url(), await listCount(p), await panelTitle(p));
  const at = (await dbBook(p, ID.habit)).at;
  log('history', await historyRow(p, T.habit, at));
};


// QB-36 필터에서 빠지는 책을 같은 타일로 두 번 누르기 — 두 번째 누름이 다음 책에 저장되는가
S['QB-36'] = async (p, log) => {
  for (const gap of [0, 150, 400]) {
    await filt(p, 'reading');
    const first = await panelTitle(p);
    const list0 = await listTitles(p);
    const beforeAll = {}; for (const t of list0) { const k = Object.keys(T).find((k) => t.startsWith(T[k])); beforeAll[t] = await dbBook(p, ID[k]); }
    await tid(p, 'status-done').click();
    if (gap) await sleep(gap);
    await tid(p, 'status-done').click({ force: true, timeout: 1000 }).catch((e) => log('2nd-click-fail', String(e).slice(0, 60)));
    await sleep(1500);
    const after = {}; for (const t of list0) { const k = Object.keys(T).find((k) => t.startsWith(T[k])); after[t] = (await dbBook(p, ID[k])).s; }
    log('gap ' + gap, { first, list0, after, panel: await panelTitle(p), list: await listTitles(p) });
    if (gap === 150) await L.shot(p, 'QB-36-double-tap');
    await filt(p, 'reading'); // 필터 해제
    await sleep(300);
    // 원상복구는 하지 않고 다음 회차는 남은 읽는 중 책으로
  }
};

(async () => {
  const which = process.argv.slice(2);
  const ids = which.length ? which : Object.keys(S);
  const out = {};
  for (const id of ids) {
    const lines = [];
    const log = (...a) => lines.push(a);
    const { browser, page, errors } = await L.start('tablet', '/books?state=default');
    try { await S[id](page, log); } catch (e) { lines.push(['EXCEPTION', String(e).slice(0, 400)]); await page.screenshot({ path: __dirname + `/fail-${id}.png` }).catch(() => {}); }
    lines.push(['console-errors', errors.slice(0, 5)]);
    out[id] = lines;
    console.log('=== ' + id); for (const l of lines) console.log(JSON.stringify(l));
    await browser.close();
  }
  fs.writeFileSync(__dirname + '/result-tablet-' + (which.join('_') || 'all') + '.json', JSON.stringify(out, null, 1), 'utf8');
})();
