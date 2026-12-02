// 모바일 375×812 — 하단 시트(닫을 때 확정) 시나리오
const L = require('./lib.cjs');
const { tid, dbBook, dbCounts, listCount, listTitles, cardMeta, openCard, tab, filt, nav, sheetState, sheetOpen, done, toastInfo, toastClick, shot, mySummary, historyRow, sleep, ID, T } = L;
const fs = require('fs');

const S = {};

// QB-01 소유 왕복(창 안) — 내 책(읽음·좋아요) → 빌린 책 → 살 책 → 내 책 → 완료
S['QB-01'] = async (p, log) => {
  await openCard(p, T.mind);
  log('open', await sheetState(p));
  await tid(p, 'ownership-borrowed').click(); await sleep(500);
  log('->borrowed', await sheetState(p));
  await L.shot(p, 'QB-01-borrowed');
  await tid(p, 'ownership-wish').click(); await sleep(500);
  log('->wish', await sheetState(p));
  await tid(p, 'ownership-own').click(); await sleep(500);
  log('->own', await sheetState(p));
  await done(p);
  log('db', await dbBook(p, ID.mind));
  log('toast', await toastInfo(p));
  log('card', await cardMeta(p, T.mind));
};

// QB-02 내 책(읽음·좋아요) → 살 책 확정 → 값 지워짐 토스트 → 되돌리기
S['QB-02'] = async (p, log) => {
  log('before', await dbBook(p, ID.mind));
  await openCard(p, T.mind);
  await tid(p, 'ownership-wish').click(); await sleep(400);
  await done(p);
  log('db-after', await dbBook(p, ID.mind));
  log('toast', await toastInfo(p));
  log('listcount', await listCount(p));
  await L.shot(p, 'QB-02-erased-toast');
  await toastClick(p, 0); // 되돌리기
  await sleep(600);
  log('db-undo', await dbBook(p, ID.mind));
  log('listcount-undo', await listCount(p));
  log('card-undo', await cardMeta(p, T.mind));
  await tab(p, 'wish');
  log('wish-list', await listTitles(p));
};

// QB-03 내 책 · 읽는 중 · eBook → 빌린 책 (형식 · 독서 상태 처리)
S['QB-03'] = async (p, log) => {
  log('before', await dbBook(p, ID.slow));
  await openCard(p, T.slow);
  await tid(p, 'ownership-borrowed').click(); await sleep(500);
  log('sheet', await sheetState(p));
  await done(p);
  log('db', await dbBook(p, ID.slow));
  log('toast', await toastInfo(p));
  await tab(p, 'borrowed');
  log('borrowed-list', await listTitles(p), await listCount(p));
  log('card', await cardMeta(p, T.slow));
  await tab(p, 'reading');
  log('reading-list', await listTitles(p), await listCount(p));
};

// QB-04 살 책 → 내 책 / 살 책 → 빌린 책 (살 책 탭 권수 · 정가 합계)
S['QB-04'] = async (p, log) => {
  await tab(p, 'wish');
  log('wish-head', await listCount(p), (await tid(p, 'wish-summary').innerText()).replace(/\s+/g, ' '));
  await openCard(p, T.money);
  log('sheet', await sheetState(p));
  await tid(p, 'ownership-own').click(); await sleep(500);
  log('sheet->own', await sheetState(p));
  await done(p);
  log('db', await dbBook(p, ID.money));
  log('toast', await toastInfo(p));
  await sleep(500);
  log('wish-head2', await listCount(p), (await tid(p, 'wish-summary').innerText()).replace(/\s+/g, ' '));
  await openCard(p, T.space);
  await tid(p, 'ownership-borrowed').click(); await sleep(400);
  await done(p);
  log('db2', await dbBook(p, ID.space));
  await sleep(400);
  log('wish-head3', await listCount(p), (await tid(p, 'wish-summary').innerText()).replace(/\s+/g, ' '));
  await L.shot(p, 'QB-04-wish-after');
  log('counts', await dbCounts(p));
};

// QB-05 읽기 전 → 읽는 중 → 읽음 + 평가 → 평가 해제 → 없지만 읽음
S['QB-05'] = async (p, log) => {
  await openCard(p, T.city);
  log('open', await sheetState(p));
  await tid(p, 'status-reading').click(); await sleep(300);
  log('reading', await sheetState(p));
  await done(p);
  log('db1', await dbBook(p, ID.city), await cardMeta(p, T.city));
  await openCard(p, T.city);
  await tid(p, 'status-done').click(); await sleep(700);
  log('done-sheet', await sheetState(p));
  await tid(p, 'rating-good').click(); await sleep(300);
  await done(p);
  log('db2', await dbBook(p, ID.city), await cardMeta(p, T.city));
  await openCard(p, T.city);
  await tid(p, 'rating-good').click(); await sleep(300); // 해제
  log('unrate-sheet', await sheetState(p));
  await done(p);
  log('db3', await dbBook(p, ID.city), await cardMeta(p, T.city));
  await openCard(p, T.city);
  await tid(p, 'rating-bad').click(); await sleep(200);
  await tid(p, 'status-reading').click(); await sleep(400);
  log('rated-then-reading-sheet', await sheetState(p));
  await done(p);
  log('db4', await dbBook(p, ID.city), await cardMeta(p, T.city));
  await openCard(p, T.city);
  await tid(p, 'status-read-not-owned').click(); await sleep(300);
  await done(p);
  log('db5', await dbBook(p, ID.city), await cardMeta(p, T.city));
  await L.shot(p, 'QB-05-card');
};

// QB-06 없지만 읽음(종이책) → eBook 으로 바꾸기 (eBook 에는 없지만 읽음 없음)
S['QB-06'] = async (p, log) => {
  log('before', await dbBook(p, ID.star));
  await openCard(p, T.star);
  log('open', await sheetState(p));
  await tid(p, 'format-ebook').click(); await sleep(500);
  log('ebook-sheet', await sheetState(p));
  await L.shot(p, 'QB-06-ebook-sheet');
  await done(p);
  log('db', await dbBook(p, ID.star));
  log('card', await cardMeta(p, T.star));
  await filt(p, 'read_not_owned');
  log('filter-rno', await listTitles(p));
  await L.shot(p, 'QB-06-filter');
};

// QB-07 시트 닫는 방법별 확정 — 바깥 탭 / X / Esc / 뒤로 / 하단 탭바 자리 누르기
S['QB-07'] = async (p, log) => {
  const tryClose = async (label, how, statusTid, expect) => {
    await openCard(p, T.forest);
    await tid(p, statusTid).click(); await sleep(250);
    await how();
    await sleep(800);
    log(label, { open: await sheetOpen(p), db: await dbBook(p, ID.forest), url: p.url(), expect });
  };
  await tryClose('backdrop', async () => p.mouse.click(187, 40), 'status-reading', 'reading');
  await tryClose('x', async () => tid(p, 'sheet-x').click(), 'status-done', 'done');
  await tryClose('esc', async () => p.keyboard.press('Escape'), 'status-before', 'before');
  await tryClose('back', async () => p.goBack(), 'status-reading', 'reading');
  // 하단 탭바(마이) 자리를 눌러 본다 — 시트가 열린 채 다른 탭 이동 시도
  await tryClose('navtap', async () => p.mouse.click(337, 790), 'status-done', 'done');
  log('url-after-navtap', p.url());
  // 시트를 열고 값을 바꾼 채 주소 이동(다른 화면 직접 이동 — 키보드 · 프로그램 이동 대용)
  await openCard(p, T.forest);
  await tid(p, 'status-before').click(); await sleep(250);
  await p.evaluate(async () => { const r = await import('/src/lib/router.ts'); r.navigate('/my'); });
  await sleep(1200);
  log('navigate-while-open', { url: p.url(), db: await dbBook(p, ID.forest), sheet: await sheetOpen(p) });
};

// QB-08 반납 · 읽었어요 → 내 책 · 없지만 읽음 / 빌린 책 탭에서 사라짐 / 「내 책에서 보기」 / 히스토리
S['QB-08'] = async (p, log) => {
  await tab(p, 'borrowed');
  log('borrowed-before', await listTitles(p), await listCount(p));
  await openCard(p, T.habit);
  log('sheet', await sheetState(p));
  await tid(p, 'return-button').click(); await sleep(500);
  await L.shot(p, 'QB-08-return-dialog');
  await tid(p, 'return-read-button').click(); await sleep(900);
  log('db', await dbBook(p, ID.habit));
  log('toast', await toastInfo(p));
  log('borrowed-after', await listTitles(p), await listCount(p));
  await L.shot(p, 'QB-08-return-toast');
  await toastClick(p, 1); // 내 책에서 보기
  await sleep(800);
  log('after-view', await listCount(p), await listTitles(p), await p.locator('[data-testid^="filter-"][aria-pressed="true"]').allInnerTexts());
  log('card', await cardMeta(p, T.habit));
  const b = await dbBook(p, ID.habit);
  log('history', await historyRow(p, T.habit, b && b.at));
  await L.shot(p, 'QB-08-history');
  log('my', await mySummary(p));
  log('counts', await dbCounts(p));
};

// QB-09 반납 · 읽었어요 → 토스트 되돌리기 → 빌린 책 · 대여중 복구
S['QB-09'] = async (p, log) => {
  await tab(p, 'borrowed');
  await openCard(p, T.habit);
  await tid(p, 'return-button').click(); await sleep(500);
  await tid(p, 'return-read-button').click(); await sleep(900);
  await toastClick(p, 0); // 되돌리기
  log('db-undo', await dbBook(p, ID.habit));
  log('borrowed-list', await listTitles(p), await listCount(p));
  await tab(p, 'own'); await filt(p, 'read_not_owned');
  log('own-rno', await listTitles(p));
};

// QB-10 빌린 책 eBook 으로 저장 → 반납 · 안 읽었어요 → 목록 · 히스토리에서 사라짐 → 되돌리기로 원래 값 복원
S['QB-10'] = async (p, log) => {
  await tab(p, 'borrowed');
  await openCard(p, T.summer);
  await tid(p, 'format-ebook').click(); await sleep(300);
  await done(p);
  log('db-before', await dbBook(p, ID.summer));
  const counts0 = await dbCounts(p);
  await openCard(p, T.summer);
  await tid(p, 'return-button').click(); await sleep(500);
  await tid(p, 'return-unread-button').click(); await sleep(900);
  log('db-removed', await dbBook(p, ID.summer));
  log('toast', await toastInfo(p));
  log('borrowed-list', await listTitles(p), await listCount(p));
  await L.shot(p, 'QB-10-unread-toast');
  await toastClick(p, 0);
  log('db-undo', await dbBook(p, ID.summer));
  log('borrowed-list-undo', await listTitles(p), await listCount(p), await cardMeta(p, T.summer));
  log('counts', counts0, await dbCounts(p));
  const b = await dbBook(p, ID.summer);
  log('history', await historyRow(p, T.summer, b && b.at));
};

// QB-11 안 읽었어요 → 토스트가 사라질 때까지 기다림 → 복구 수단 · 히스토리 · 마이
S['QB-11'] = async (p, log) => {
  const before = await dbBook(p, ID.summer);
  await tab(p, 'borrowed');
  await openCard(p, T.summer);
  await tid(p, 'return-button').click(); await sleep(500);
  await tid(p, 'return-unread-button').click(); await sleep(900);
  log('toast', await toastInfo(p));
  await sleep(9500);
  log('toast-after-9.5s', await toastInfo(p));
  log('db', await dbBook(p, ID.summer));
  log('history', await historyRow(p, T.summer, before.at));
  log('my', await mySummary(p));
  log('counts', await dbCounts(p));
};

// QB-12 반납 질문 닫기 / 뒤로가기(질문만 닫힘 → 한 번 더 뒤로 = 시트 닫힘)
S['QB-12'] = async (p, log) => {
  await tab(p, 'borrowed');
  await openCard(p, T.habit);
  await tid(p, 'return-button').click(); await sleep(500);
  await tid(p, 'return-cancel').click(); await sleep(500);
  log('after-cancel', { dialog: await L.visible(p, 'return-dialog'), sheet: await sheetOpen(p), db: await dbBook(p, ID.habit) });
  await tid(p, 'format-ebook').click(); await sleep(200);
  await tid(p, 'return-button').click(); await sleep(500);
  await p.goBack(); await sleep(700);
  log('after-back1', { dialog: await L.visible(p, 'return-dialog'), sheet: await sheetOpen(p), url: p.url(), db: await dbBook(p, ID.habit) });
  await p.goBack(); await sleep(800);
  log('after-back2', { dialog: await L.visible(p, 'return-dialog'), sheet: await sheetOpen(p), url: p.url(), db: await dbBook(p, ID.habit) });
  await p.goBack(); await sleep(800);
  log('after-back3', { url: p.url() });
};

// QB-13 삭제 — 취소 / 확인 → 목록 · 권수 · 히스토리 · 마이
S['QB-13'] = async (p, log) => {
  const c0 = await dbCounts(p);
  const head0 = (await p.locator('main').innerText()).match(/내 서재\s*(\d+)\s*권/);
  await openCard(p, T.quiet);
  await tid(p, 'delete-button').click(); await sleep(500);
  await L.shot(p, 'QB-13-delete-dialog');
  await p.locator('[data-testid="delete-dialog"] button').filter({ hasText: '취소' }).click(); await sleep(500);
  log('after-cancel', { sheet: await sheetOpen(p), db: await dbBook(p, ID.quiet) });
  const at = (await dbBook(p, ID.quiet)).at;
  await tid(p, 'delete-button').click(); await sleep(500);
  await tid(p, 'delete-confirm').click(); await sleep(900);
  log('after-confirm', { sheet: await sheetOpen(p), db: await dbBook(p, ID.quiet), toast: await toastInfo(p) });
  log('list', await listCount(p), (await listTitles(p)).some((x) => x.includes('고요한')));
  const head1 = (await p.locator('main').innerText()).match(/내 서재\s*(\d+)\s*권/);
  log('header-total', head0 && head0[1], head1 && head1[1]);
  log('counts', c0, await dbCounts(p));
  log('history', await historyRow(p, T.quiet, at));
  log('my', await mySummary(p));
};

// QB-14 일관성 — 몇 가지 변경 뒤 마이 요약 ↔ 책 탭 권수 · 요약 링크 이동
S['QB-14'] = async (p, log) => {
  // 변경: 밤의 도서관 읽는 중→읽음, 숲의 문장들 → 살 책, 작은 습관 반납 읽었어요
  await openCard(p, T.night); await tid(p, 'status-done').click(); await sleep(300); await done(p);
  await openCard(p, T.forest); await tid(p, 'ownership-wish').click(); await sleep(300); await done(p);
  await tab(p, 'borrowed'); await openCard(p, T.habit); await tid(p, 'return-button').click(); await sleep(400); await tid(p, 'return-read-button').click(); await sleep(900);
  const counts = await dbCounts(p);
  log('db-counts', counts);
  const tabCounts = {};
  for (const t of ['reading', 'own', 'borrowed', 'wish']) { await tab(p, t); tabCounts[t] = await listCount(p); }
  log('tab-counts', tabCounts, (await tid(p, 'wish-summary').innerText()).replace(/\s+/g, ' '));
  const my = await mySummary(p);
  log('my', my);
  await L.shot(p, 'QB-14-my');
  for (const id of ['shelf-own', 'shelf-borrowed', 'shelf-wish', 'reading-link']) {
    await tid(p, id).click(); await sleep(1300);
    log('link ' + id, p.url(), await listCount(p), await p.locator('[role="tab"][aria-selected="true"]').allInnerTexts());
    await nav(p, '마이'); await sleep(800);
  }
};

// QB-15 빌린 책 탭 안내 줄 → 내 책 「없지만 읽음」 필터
S['QB-15'] = async (p, log) => {
  await tab(p, 'borrowed');
  log('guide', (await tid(p, 'borrowed-guide-link').innerText()).trim());
  await tid(p, 'borrowed-guide-link').click(); await sleep(700);
  log('after', await p.locator('[role="tab"][aria-selected="true"]').allInnerTexts(), await p.locator('[data-testid^="filter-"][aria-pressed="true"]').allInnerTexts(), await listCount(p), await listTitles(p));
  await L.shot(p, 'QB-15-guide-to-filter');
  await p.goBack(); await sleep(800);
  log('after-back', p.url(), await listCount(p));
};

// QB-17 빠른 연타 · 중복 클릭
S['QB-17'] = async (p, log) => {
  // 평가 칩 더블클릭 (on→off)
  await openCard(p, T.mind);
  await tid(p, 'rating-bad').dblclick(); await sleep(300);
  log('rating-dbl-sheet', await sheetState(p));
  await tid(p, 'sheet-close').dblclick().catch((e) => log('dbl-close-err', String(e).slice(0, 80)));
  await sleep(900);
  log('after-dbl-close', { sheet: await sheetOpen(p), db: await dbBook(p, ID.mind), url: p.url() });
  // 카드 빠른 이중 클릭 → 시트 하나만?
  await p.locator('ul.books__list > li').filter({ hasText: T.city }).first().locator('button').dblclick(); await sleep(600);
  log('card-dbl', { sheets: await tid(p, 'book-manage-sheet').count(), open: await sheetOpen(p) });
  await done(p);
  // 반납 · 읽었어요 연타
  await tab(p, 'borrowed');
  await openCard(p, T.summer);
  await tid(p, 'return-button').click(); await sleep(400);
  await tid(p, 'return-read-button').click({ clickCount: 1 });
  await tid(p, 'return-read-button').click({ timeout: 500, force: true }).catch(() => log('2nd-click', 'not clickable'));
  await sleep(1000);
  log('return-dbl', { db: await dbBook(p, ID.summer), toasts: await p.locator('[data-testid$="-toast"]').count(), url: p.url() });
  // 삭제 확인 연타
  await tab(p, 'own');
  await openCard(p, T.sea);
  await tid(p, 'delete-button').click(); await sleep(400);
  await tid(p, 'delete-confirm').dblclick({ force: true }).catch(() => {});
  await sleep(1000);
  log('delete-dbl', { db: await dbBook(p, ID.sea), toasts: await p.locator('[data-testid="delete-done-toast"]').count(), errors: L._errors && L._errors.slice(-3) });
  // 탭 빠른 전환
  for (const t of ['reading', 'own', 'borrowed', 'wish', 'own', 'reading', 'borrowed']) { await tid(p, `tab-${t}`).click(); await sleep(40); }
  await sleep(900);
  log('rapid-tabs', await p.locator('[role="tab"][aria-selected="true"]').allInnerTexts(), await listCount(p), await listTitles(p));
  const view = await p.evaluate(async () => (await import('/src/mocks/data/db.ts')).db.view);
  log('saved-view', view);
  await L.shot(p, 'QB-17-rapid-tabs');
};

// QB-18 스크롤 중 탭 · 필터 막대
S['QB-18'] = async (p, log) => {
  const main = p.locator('main').first();
  const bar0 = await tid(p, 'book-filter-bar').boundingBox();
  await main.evaluate((el) => el.scrollBy(0, 500)); await sleep(600);
  const bar1 = await tid(p, 'book-filter-bar').boundingBox();
  const st = await main.evaluate((el) => el.scrollTop);
  const headVisible = await p.evaluate(() => { const h = [...document.querySelectorAll('main *')].find((e) => /내 서재/.test(e.textContent) && e.children.length === 0); if (!h) return null; const r = h.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight ? r.top : 'offscreen'; });
  log('bar', { before: bar0, after: bar1, scrollTop: st, header: headVisible });
  await L.shot(p, 'QB-18-scrolled');
  await filt(p, 'done');
  log('filter-while-scrolled', { scrollTop: await main.evaluate((el) => el.scrollTop), count: await listCount(p), bar: await tid(p, 'book-filter-bar').boundingBox() });
  // 스크롤된 채 시트 열고 닫기 → 스크롤 위치 유지?
  await filt(p, 'done');
  await main.evaluate((el) => el.scrollTo(0, 400)); await sleep(400);
  const before = await main.evaluate((el) => el.scrollTop);
  const cards = p.locator('ul.books__list > li button.book-card');
  await cards.nth(5).click(); await sleep(600);
  await done(p);
  log('scroll-keep-after-sheet', before, await main.evaluate((el) => el.scrollTop));
};

// QB-19 오류 상태 · 다시 시도 / 저장 실패 → 다시 시도
S['QB-19'] = async (p, log) => {
  log('error-state', await L.visible(p, 'error-state'));
  await tid(p, 'retry').click(); await sleep(1200);
  log('retry-while-failing', await L.visible(p, 'error-state'));
  await L.mswUse(p, 'library-ok');
  await tid(p, 'retry').click(); await sleep(1500);
  log('retry-after-recover', { error: await L.visible(p, 'error-state'), count: await listCount(p) });
  // 저장 실패
  await L.mswUse(p, 'patch-fail');
  await openCard(p, T.city);
  await tid(p, 'status-reading').click(); await sleep(200);
  await done(p);
  log('save-fail', { db: await dbBook(p, ID.city), toast: await toastInfo(p), card: await cardMeta(p, T.city) });
  await L.shot(p, 'QB-19-save-error');
  await L.mswUse(p, 'reset');
  await toastClick(p, 0);
  await sleep(800);
  log('save-retry', { db: await dbBook(p, ID.city), card: await cardMeta(p, T.city), toast: await toastInfo(p) });
  // 반납 실패
  await L.mswUse(p, 'return-fail');
  await tab(p, 'borrowed');
  await openCard(p, T.habit);
  await tid(p, 'return-button').click(); await sleep(400);
  await tid(p, 'return-read-button').click(); await sleep(900);
  log('return-fail', { db: await dbBook(p, ID.habit), toast: await toastInfo(p), list: await listTitles(p), sheet: await sheetOpen(p) });
  await L.mswUse(p, 'reset');
  await toastClick(p, 0); await sleep(900);
  log('return-retry', { db: await dbBook(p, ID.habit), list: await listTitles(p), toast: await toastInfo(p) });
};

// QB-20 필터에서 빠지는 책 — 내 책 · 읽는 중 필터에서 읽음으로 → moved-out 토스트 「보기」
S['QB-20'] = async (p, log) => {
  await filt(p, 'reading');
  log('before', await listCount(p), await listTitles(p));
  await openCard(p, T.night);
  await tid(p, 'status-done').click(); await sleep(300);
  await done(p);
  log('toast', await toastInfo(p));
  await sleep(400);
  log('after', await listCount(p), await listTitles(p));
  await L.shot(p, 'QB-20-moved-out');
  await toastClick(p, 0);
  log('after-view', await p.locator('[data-testid^="filter-"][aria-pressed="true"]').allInnerTexts(), await listCount(p));
  // 읽는 책 탭에서 내 책 읽는 중 → 읽음 : 탭 밖으로
  await tab(p, 'reading');
  log('reading-before', await listCount(p));
  await openCard(p, T.sea);
  await tid(p, 'status-done').click(); await sleep(300);
  await done(p);
  log('reading-toast', await toastInfo(p));
  log('reading-after', await listCount(p), await listTitles(p));
};

// QB-21 히스토리에서 책 관리 → 상태 변경 → 히스토리 마지막 상태 · 책 화면 반영
S['QB-21'] = async (p, log) => {
  const at = (await dbBook(p, ID.city)).at;
  let h = await historyRow(p, T.city, at);
  log('history-before', h);
  await p.locator('button.day-book').filter({ hasText: T.city }).first().click(); await sleep(700);
  log('sheet', await sheetState(p));
  await tid(p, 'status-done').click(); await sleep(500);
  await tid(p, 'rating-difficult').click(); await sleep(200);
  await done(p);
  log('db', await dbBook(p, ID.city), await toastInfo(p));
  log('row-after', (await p.locator('button.day-book').filter({ hasText: T.city }).allInnerTexts()).map((s) => s.replace(/\s+/g, ' ')));
  await L.shot(p, 'QB-21-history-after');
  // 히스토리에서 살 책으로
  await p.locator('button.day-book').filter({ hasText: T.city }).first().click(); await sleep(700);
  await tid(p, 'ownership-wish').click(); await sleep(300);
  await done(p);
  log('wish-from-history', await dbBook(p, ID.city), await toastInfo(p), (await p.locator('button.day-book').filter({ hasText: T.city }).allInnerTexts()).map((s) => s.replace(/\s+/g, ' ')));
  await nav(p, '책');
  log('books-after', await listCount(p), await L.cardMeta(p, T.city));
};

// QB-27 내 책(읽음 · 좋아요) → 빌린 책 확정 — 평가 · 독서 상태가 경고 없이 지워지는가 → 반납 읽었어요
S['QB-27'] = async (p, log) => {
  log('before', await dbBook(p, ID.mind));
  await openCard(p, T.mind);
  await tid(p, 'ownership-borrowed').click(); await sleep(400);
  await done(p);
  log('db', await dbBook(p, ID.mind), await toastInfo(p));
  await tab(p, 'borrowed');
  await openCard(p, T.mind);
  await tid(p, 'return-button').click(); await sleep(400);
  await tid(p, 'return-read-button').click(); await sleep(900);
  log('after-return', await dbBook(p, ID.mind));
};

// QB-28 빌린 책 eBook → 반납 · 읽었어요 → 내 책 · 없지만 읽음 · eBook ?
S['QB-28'] = async (p, log) => {
  await tab(p, 'borrowed');
  await openCard(p, T.habit);
  await tid(p, 'format-ebook').click(); await sleep(300);
  await tid(p, 'return-button').click(); await sleep(400);
  await tid(p, 'return-read-button').click(); await sleep(900);
  log('db', await dbBook(p, ID.habit));
  await tab(p, 'own');
  log('card', await cardMeta(p, T.habit));
  await openCard(p, T.habit);
  log('sheet', await sheetState(p));
  await L.shot(p, 'QB-28-ebook-rno-sheet');
  await done(p);
  await filt(p, 'read_not_owned');
  log('filter-rno', await listTitles(p));
};


// QB-22 토스트가 떠 있는 동안 다른 책 시트를 열고 값을 바꾼 뒤 토스트 행동을 누른다 (책 화면 · 히스토리 화면)
S['QB-22'] = async (p, log) => {
  // 책 화면: 밤의 도서관 → 읽음 (moved-out 아님: 필터 없음) / 숲의 문장들 → 살 책 → moved-out-toast(되돌리기 · 살 책에서 보기)
  await openCard(p, T.forest); await tid(p, 'ownership-wish').click(); await sleep(300); await done(p);
  log('toast1', await toastInfo(p));
  await openCard(p, T.city); await tid(p, 'status-done').click(); await sleep(300);
  const clickable = await p.evaluate(() => { const t = document.querySelector('[data-testid="moved-out-toast"] button'); if (!t) return 'no-toast'; const r = t.getBoundingClientRect(); const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return t.contains(el) ? 'clickable' : 'covered by ' + (el && el.className); });
  log('toast-clickable-over-sheet', clickable);
  await L.shot(p, 'QB-22-toast-over-sheet');
  if (clickable === 'clickable') {
    await p.locator('[data-testid="moved-out-toast"] button').nth(1).click(); await sleep(900);
    log('after-toast-view', { sheet: await sheetOpen(p), tab: await p.locator('[role="tab"][aria-selected="true"]').allInnerTexts(), cityDb: await dbBook(p, ID.city) });
    if (await sheetOpen(p)) { await done(p); log('after-close', await dbBook(p, ID.city)); }
  } else { await done(p); }
  // 히스토리 화면: 빌린 책 반납 읽었어요 → return-toast(내 책에서 보기 = 화면 이동) → 다른 책 시트 열어 바꾸고 → 토스트 「내 책에서 보기」
  const at = (await dbBook(p, ID.summer)).at;
  await historyRow(p, T.summer, at);
  await p.locator('button.day-book').filter({ hasText: T.summer }).first().click(); await sleep(700);
  await tid(p, 'return-button').click(); await sleep(400);
  await tid(p, 'return-read-button').click(); await sleep(900);
  log('hist-toast', await toastInfo(p));
  const other = p.locator('button.day-book').filter({ hasNotText: T.summer }).first();
  const otherTxt = (await other.innerText()).split('\n')[0];
  await other.click(); await sleep(700);
  log('other', otherTxt, await sheetState(p));
  const st = await sheetState(p);
  const target = st.options.includes('status-reading') && !st.pressed.includes('status-reading') ? 'status-reading' : 'status-before';
  if (st.options.includes(target)) { await tid(p, target).click(); await sleep(300); }
  const clickable2 = await p.evaluate(() => { const t = document.querySelector('[data-testid="return-toast"] button:last-of-type'); if (!t) return 'no-toast'; const r = t.getBoundingClientRect(); const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return t.contains(el) ? 'clickable' : 'covered by ' + (el && el.className); });
  log('hist-toast-clickable', clickable2, target);
  if (clickable2 === 'clickable') {
    await p.locator('[data-testid="return-toast"] button').nth(1).click(); await sleep(1500);
    const ids = await p.evaluate(async (title) => { const m = await import('/src/mocks/data/db.ts'); const b = m.db.library.find((x) => x.title.startsWith(title)); return b && { o: b.ownership, s: b.status }; }, otherTxt.trim());
    log('after-hist-toast', { url: p.url(), sheet: await sheetOpen(p), otherDb: ids });
  }
};

const START = {
  'QB-19': '/books?state=error',
};

(async () => {
  const which = process.argv.slice(2);
  const ids = which.length ? which : Object.keys(S);
  const out = {};
  for (const id of ids) {
    const lines = [];
    const log = (...a) => lines.push(a);
    const { browser, page, errors } = await L.start('mobile', START[id] || '/books?state=default');
    L._errors = errors;
    try { await S[id](page, log); } catch (e) { lines.push(['EXCEPTION', String(e).slice(0, 400)]); await page.screenshot({ path: `C:/Users/user/AppData/Local/Temp/claude/c3a7c4e00a9bccbe/63098862-8328-41ed-8f8d-1c86d4784918/scratchpad/qa-books/fail-${id}.png` }).catch(() => {}); }
    lines.push(['console-errors', errors.filter((e) => !/favicon/.test(e)).slice(0, 5)]);
    out[id] = lines;
    console.log('=== ' + id); for (const l of lines) console.log(JSON.stringify(l));
    await browser.close();
  }
  fs.writeFileSync(__dirname + '/result-mobile-' + (which.join('_') || 'all') + '.json', JSON.stringify(out, null, 1), 'utf8');
})();
